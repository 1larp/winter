const REDRAW_INTERVAL = 1 / 30; // max pile redraws per second
const RELAX_STEP = 1 / 60;      // fixed timestep for settling
const DEEP_SNOW = 30;    // px: at this height or above, snow lifts at full strength
const DUST_RESIST = 0.35; // thin layers lift at 35% of the rate

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createPile(options, world) {
    const colW = options.columnWidth;
    const pad = Math.ceil(options.glowBlur * 1.5) + 4;      // room for the glow above the pile
    const layerCssHeight = Math.ceil(options.maxHeight + pad);

    let heights = new Float32Array(0);
    let cols = 0;
    let hasSnow = false;
    let dirty = false;
    let settling = false;
    let flip = false;
    let relaxClock = 0;
    let sinceRedraw = 0;

    let layer = null;
    let lctx = null;

    function resizeColumns(width) {
        const next = Math.ceil(width / colW) + 1;
        if (next === cols) return;
        const old = heights;
        heights = new Float32Array(next);
        heights.set(old.subarray(0, Math.min(cols, next))); // keep existing snow in place
        cols = next;
        dirty = true;
    }

    function ensureLayer(width, dpr) {
        if (!layer) {
            layer = document.createElement('canvas');
            lctx = layer.getContext('2d');
        }
        const w = Math.round(width * dpr);
        const h = Math.round(layerCssHeight * dpr);
        if (layer.width !== w || layer.height !== h) {
            layer.width = w;
            layer.height = h;
            dirty = true;
        }
    }

    /** One settling pass: slides snow from steep spots to lower neighbors. */
    function relax() {
        const maxDiff = options.slope * colW;
        let moved = false;
        flip = !flip; // alternate direction so drifts don't lean one way
        for (let n = 0; n < cols - 1; n++) {
            const i = flip ? cols - 2 - n : n;
            const diff = heights[i] - heights[i + 1];
            const excess = Math.abs(diff) - maxDiff;
            if (excess > 0.01) {
                const move = excess * 0.25 * Math.sign(diff);
                heights[i] -= move;
                heights[i + 1] += move;
                moved = true;
            }
        }
        return moved;
    }

    function redraw() {
        const { width, dpr } = world.size;

        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, layer.width, layer.height);
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        lctx.beginPath();
        lctx.moveTo(0, layerCssHeight);
        lctx.lineTo(0, layerCssHeight - heights[0]);
        for (let i = 0; i < cols; i++) {
            lctx.lineTo(i * colW + colW / 2, layerCssHeight - heights[i]);
        }
        lctx.lineTo(width, layerCssHeight - heights[cols - 1]);
        lctx.lineTo(width, layerCssHeight);
        lctx.closePath();

        lctx.globalAlpha = options.opacity;
        lctx.fillStyle = options.color;
        if (options.glowBlur > 0) {
            lctx.shadowColor = options.glowColor;
            lctx.shadowBlur = options.glowBlur * dpr; // shadowBlur ignores transforms
        }
        lctx.fill();
    }

    return {
        /** Snow surface height (px above the floor) at an x position. */
        heightAt(x) {
            if (!options.enabled || !cols) return 0;
            const f = x / colW - 0.5; // columns are drawn at their centers
            const i = Math.floor(f);
            const t = f - i;
            const a = heights[clamp(i, 0, cols - 1)];
            const b = heights[clamp(i + 1, 0, cols - 1)];
            return a + (b - a) * t;
        },

        /** A flake landed at x: add its snow to nearby columns. */
        /** A flake landed at x: add its snow to nearby columns. */
        add(x, size, opts = {}) {
            const growth = opts.growth ?? options.growth;
            const cap = Math.min(opts.cap ?? options.maxHeight, options.maxHeight);
            if (!options.enabled || !cols || cap <= 0) return;

            const amount = size * growth;
            const center = clamp(Math.floor(x / colW), 0, cols - 1);
            const r = Math.max(1, Math.round(size / colW)); // half-width in columns

            let sum = 0;
            for (let k = -r; k <= r; k++) sum += 1 - Math.abs(k) / (r + 1);

            for (let k = -r; k <= r; k++) {
                const i = center + k;
                if (i < 0 || i >= cols) continue;
                const h = heights[i];
                if (h >= cap) continue; // already at or above this cap: leave it alone
                const weight = (1 - Math.abs(k) / (r + 1)) / sum;
                const room = 1 - h / cap; // soft cap
                heights[i] = Math.min(cap, h + amount * weight * room);
            }

            hasSnow = true;
            dirty = true;
            settling = true;
        },

        /**
 * Wind lifts snow from columns inside [x0, x1].
 * rate is the fraction removed this frame; onLift(x, area, topHeight) lets the wind spawn debris.
 */
        erode(x0, x1, rate, onLift) {
            if (!options.enabled || !hasSnow || !cols) return;

            const span = Math.max(1, x1 - x0);
            const i0 = clamp(Math.floor(x0 / colW), 0, cols - 1);
            const i1 = clamp(Math.ceil(x1 / colW), 0, cols - 1);

            for (let i = i0; i <= i1; i++) {
                const h = heights[i];
                if (h <= 0) continue;

                const cx = i * colW + colW / 2;
                const u = (cx - x0) / span; // 0..1 across the wind band
                if (u <= 0 || u >= 1) continue;

                // Strongest in the middle of the band, weaker for thin layers.
                const resist = DUST_RESIST + (1 - DUST_RESIST) * Math.min(1, h / DEEP_SNOW);
                let lift = h * Math.min(1, rate * Math.sin(Math.PI * u) * resist);
                if (h - lift < 0.4) lift = h; // don't leave invisible slivers behind
                if (lift <= 0) continue;

                heights[i] = h - lift;
                if (onLift) onLift(cx, lift * colW, heights[i]);
            }

            let any = false;
            for (let i = 0; i < cols; i++) {
                if (heights[i] > 0) { any = true; break; }
            }
            hasSnow = any;
            dirty = true;
            settling = true; // the edges of a cleared patch slump
        },

        /**
         * Randomly lifts a fraction of snow from `count` columns (used by scroll kick).
         * onLift(x, lift) receives the height removed, so the caller can return it later.
         */
        scatter(count, fraction, onLift) {
            if (!options.enabled || !hasSnow || !cols) return;
            let any = false;
            for (let n = 0; n < count; n++) {
                const i = Math.floor(Math.random() * cols);
                const h = heights[i];
                if (h < 0.8) continue;
                const lift = Math.min(h, h * fraction * (0.5 + Math.random()));
                heights[i] = h - lift;
                any = true;
                if (onLift) onLift(i * colW + colW / 2, lift);
            }
            if (any) {
                dirty = true;
                settling = true; // the notches slump into smooth dips
            }
        },

        update(dt) {
            if (!options.enabled) return;
            const { width, dpr } = world.size;
            resizeColumns(width);
            ensureLayer(width, dpr);

            if (settling) {
                relaxClock += dt;
                let steps = 0;
                let movedAny = false;
                while (relaxClock >= RELAX_STEP && steps < 4) {
                    relaxClock -= RELAX_STEP;
                    steps++;
                    if (relax()) movedAny = true;
                }
                relaxClock = Math.min(relaxClock, RELAX_STEP);
                if (steps > 0) {
                    settling = movedAny;
                    if (movedAny) dirty = true;
                }
            }

            sinceRedraw += dt;
            if (dirty && hasSnow && sinceRedraw >= REDRAW_INTERVAL) {
                redraw();
                dirty = false;
                sinceRedraw = 0;
            }
        },

        draw(ctx) {
            if (!options.enabled || !hasSnow || !layer) return;
            ctx.drawImage(
                layer,
                0,
                world.size.height - layerCssHeight,
                world.size.width,
                layerCssHeight
            );
        },

        clear() {
            heights.fill(0);
            hasSnow = false;
            dirty = false;
            settling = false;
            if (layer) {
                lctx.setTransform(1, 0, 0, 1, 0, 0);
                lctx.clearRect(0, 0, layer.width, layer.height);
            }
        },

        destroy() {
            this.clear();
            layer = null;
            lctx = null;
            heights = new Float32Array(0);
            cols = 0;
        },
    };
}