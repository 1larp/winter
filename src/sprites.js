import { drawShape } from './shapes.js';

const cache = new Map();

/**
 * Returns a pre-rendered offscreen canvas for a shape, with its glow baked in.
 * Rendered once per unique look, then reused every frame.
 */
export function getSprite(shape, size, color, glowColor, glowBlur, dpr) {
    const s = Math.max(1, Math.round(size));
    const key = `${shape}|${s}|${color}|${glowColor}|${glowBlur}|${dpr}`;

    let sprite = cache.get(key);
    if (sprite) return sprite;

    // Leave room for the glow and for text glyphs that overflow their nominal size.
    const pad = Math.ceil(glowBlur * 1.5) + 2;
    const box = Math.ceil(s * 1.5) + pad * 2; // CSS pixels

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(box * dpr);
    canvas.height = Math.round(box * dpr);

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.translate(box / 2, box / 2);

    if (glowBlur > 0) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = glowBlur * dpr; // shadowBlur ignores transforms, so scale it manually
    }

    drawShape(ctx, shape, s, color);

    sprite = { canvas, box };
    cache.set(key, sprite);
    return sprite;
}

export function clearSpriteCache() {
    cache.clear();
}