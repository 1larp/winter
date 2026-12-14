import { getSprite } from './sprites.js';
import { windProps, applyWind } from './world.js';

const GRAVITY = 750;      // px/s² on kicked snow
const KICK_RATE = 400;    // column lifts per second at full intensity and kick: 1
const FULL_INTENSITY = 2500; // px/s above the threshold that counts as a full-strength flick
const MAX_DEBRIS = 350;
const MAX_SPAWN_PER_FRAME = 40;
const MAX_DELTA = 300;    // px: per-frame scroll jump we react to
const MAX_AGE = 8;

const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createScroll(options, world, pile, color) {
    const debris = [];
    let lastY = null;
    let carry = 0;

    function currentY() {
        return window.scrollY || window.pageYOffset || 0;
    }

    function launch(x, lift, intensity) {
        if (debris.length >= MAX_DEBRIS) return;
        debris.push({
            x: x + rand(-2, 2),
            y: world.floor - pile.heightAt(x) - rand(0, 4),
            vx: rand(-70, 70),
            vy: -rand(80, 300) * (0.5 + intensity * 0.8),
            carry: lift,                              // the snow height it will give back
            size: Math.min(4, 1.5 + Math.sqrt(lift)), // bigger chunks look bigger
            opacity: rand(0.6, 1),
            age: 0,
            scrollFactor: rand(world.scroll.inertia[0], world.scroll.inertia[1]),
            ...windProps(0.5, 1.5),
            sprite: null,
            spriteDpr: 0,
        });
    }

    return {
        update(dt) {
            if (!options.enabled) {
                world.scroll.delta = 0;
                return;
            }

            const y = currentY();
            const raw = lastY === null ? 0 : y - lastY;
            lastY = y;

            world.scroll.delta = clamp(raw, -MAX_DELTA, MAX_DELTA);
            if (dt > 0) {
                // Smoothed so a single wheel notch doesn't register as a flick.
                world.scroll.velocity += (raw / dt - world.scroll.velocity) * (1 - Math.exp(-12 * dt));
            }

            // Kick snow loose when scrolling fast enough.
            const speed = Math.abs(world.scroll.velocity);
            if (options.kick > 0 && speed > options.threshold) {
                const intensity = clamp((speed - options.threshold) / FULL_INTENSITY, 0, 1);
                carry += intensity * KICK_RATE * options.kick * dt;
                const whole = Math.floor(carry);
                carry -= whole;
                const count = Math.min(whole, MAX_SPAWN_PER_FRAME);
                if (count > 0) {
                    pile.scatter(count, 0.05 + 0.1 * intensity, (x, lift) => launch(x, lift, intensity));
                }
            } else {
                carry = 0;
            }

            const { width, height } = world.size;
            for (let i = debris.length - 1; i >= 0; i--) {
                const p = debris[i];
                p.age += dt;
                p.vy += GRAVITY * dt;
                p.vx *= Math.exp(-1.2 * dt); // a little air drag
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                applyWind(p, world.wind.x, dt);
                p.y -= world.scroll.delta * p.scrollFactor;

                let remove = false;
                if (p.vy > 0 && p.y >= world.surfaceAt(p.x)) {
                    pile.add(p.x, p.carry, { growth: 1 }); // give the snow back
                    remove = true;
                } else if (p.age > MAX_AGE || p.x < -50 || p.x > width + 50 || p.y > height + 50) {
                    remove = true;
                }

                if (remove) {
                    debris[i] = debris[debris.length - 1];
                    debris.pop();
                }
            }
        },

        draw(ctx, dpr) {
            for (const p of debris) {
                if (p.spriteDpr !== dpr) {
                    p.sprite = getSprite('circle', p.size, color, '', 0, dpr);
                    p.spriteDpr = dpr;
                }
                const { canvas, box } = p.sprite;
                ctx.globalAlpha = p.opacity;
                ctx.drawImage(canvas, p.x - box / 2, p.y - box / 2, box, box);
            }
            ctx.globalAlpha = 1;
        },

        clear() {
            debris.length = 0;
            lastY = null;
            carry = 0;
            world.scroll.delta = 0;
            world.scroll.velocity = 0;
        },

        get count() {
            return debris.length;
        },
    };
}