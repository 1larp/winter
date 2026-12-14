import { getSprite } from './sprites.js';

const TAU = Math.PI * 2;
const MAX_SPAWN_PER_FRAME = 10;
const FADE_START = 0.7; // fraction of lifetime at which a flake starts fading out

const rand = (min, max) => min + Math.random() * (max - min);
const inRange = ([min, max]) => rand(min, max);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function createParticles(options) {
    const list = [];
    let lastX = null;
    let lastY = null;
    let carry = 0; // fractional flakes owed from previous frames

    function spawn(x, y) {
        if (list.length >= options.maxParticles) return;
        list.push({
            x: x + rand(-options.spread, options.spread),
            y: y + rand(-options.spread, options.spread),
            vx: inRange(options.drift),
            vy: inRange(options.fallSpeed),
            size: inRange(options.size),
            shape: pick(options.shapes),
            color: pick(options.colors),
            opacity: inRange(options.opacity),
            life: inRange(options.lifetime),
            age: 0,
            swayAmount: inRange(options.swayAmount),
            swaySpeed: inRange(options.swaySpeed),
            phase: Math.random() * TAU,
            rotation: Math.random() * TAU,
            spin: options.rotate ? rand(-1.5, 1.5) : 0,
            sprite: null,     // filled in on first draw
            spriteDpr: 0,
        });
    }

    function emitFromMovement(pointer) {
        if (!options.enabled || !pointer.visible) {
            lastX = lastY = null;
            return;
        }
        if (lastX !== null) {
            const distance = Math.hypot(pointer.x - lastX, pointer.y - lastY);
            carry += (distance / 100) * options.density;
            const whole = Math.floor(carry);
            carry -= whole;
            const count = Math.min(whole, MAX_SPAWN_PER_FRAME);
            for (let i = 0; i < count; i++) {
                const t = Math.random();
                spawn(lastX + (pointer.x - lastX) * t, lastY + (pointer.y - lastY) * t);
            }
        }
        lastX = pointer.x;
        lastY = pointer.y;
    }

    return {
        update(dt, pointer, world) {
            emitFromMovement(pointer);

            const floor = world.floor;

            // Iterate backwards so swap-and-pop removal is safe.
            for (let i = list.length - 1; i >= 0; i--) {
                const p = list[i];
                p.age += dt;
                p.x += (p.vx + world.wind.x) * dt;
                p.y += p.vy * dt;
                p.rotation += p.spin * dt;

                const offScreen = p.y - p.size > floor;
                if (p.age >= p.life || offScreen) {
                    if (offScreen && world.onLand) world.onLand(p);
                    list[i] = list[list.length - 1];
                    list.pop();
                }
            }
        },

        draw(ctx, dpr) {
            for (const p of list) {
                // Look the sprite up once per flake (again only if the DPR changes, e.g. on zoom).
                if (p.spriteDpr !== dpr) {
                    p.sprite = getSprite(p.shape, p.size, p.color, options.glowColor, options.glowBlur, dpr);
                    p.spriteDpr = dpr;
                }

                const progress = p.age / p.life;
                const fade = progress > FADE_START ? (1 - progress) / (1 - FADE_START) : 1;
                const swayX = Math.sin(p.age * p.swaySpeed + p.phase) * p.swayAmount;

                const cos = Math.cos(p.rotation) * dpr;
                const sin = Math.sin(p.rotation) * dpr;
                const { canvas, box } = p.sprite;

                ctx.globalAlpha = p.opacity * fade;
                // One matrix = translate + rotate + DPR scale, with no save()/restore().
                ctx.setTransform(cos, sin, -sin, cos, (p.x + swayX) * dpr, p.y * dpr);
                ctx.drawImage(canvas, -box / 2, -box / 2, box, box);
            }

            // Restore the canvas's normal state for whatever draws next (the cursor).
            ctx.globalAlpha = 1;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        },

        clear() {
            list.length = 0;
            lastX = lastY = null;
            carry = 0;
        },

        get count() {
            return list.length;
        },
    };
}