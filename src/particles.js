import { getSprite } from './sprites.js';
import { windProps, applyWind } from './world.js';

const TAU = Math.PI * 2;
const MAX_SPAWN_PER_FRAME = 10;
const FADE_START = 0.7;
const MAX_AGE = 60; // safety: seconds before a landing-mode flake is discarded

const rand = (min, max) => min + Math.random() * (max - min);
const inRange = ([min, max]) => rand(min, max);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function createParticles(options, world) {
    const list = [];
    let lastX = null;
    let lastY = null;
    let carry = 0;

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
            // With a pile, flakes live until they land, so they never fade by age.
            life: world.landing ? Infinity : inRange(options.lifetime),
            age: 0,
            swayAmount: inRange(options.swayAmount),
            swaySpeed: inRange(options.swaySpeed),
            phase: Math.random() * TAU,
            ...windProps(0.5, 1.5),
            scrollFactor: rand(world.scroll.inertia[0], world.scroll.inertia[1]),
            rotation: Math.random() * TAU,
            spin: options.rotate ? rand(-1.5, 1.5) : 0,
            sprite: null,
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
        update(dt, pointer) {
            emitFromMovement(pointer);

            const { width, height } = world.size;

            // Iterate backwards so swap-and-pop removal is safe.
            for (let i = list.length - 1; i >= 0; i--) {
                const p = list[i];
                p.age += dt;
                p.x += p.vx * dt;
                applyWind(p, world.wind.x, dt);
                p.y -= world.scroll.delta * p.scrollFactor;
                p.y += p.vy * dt;
                p.rotation += p.spin * dt;

                let remove = false;

                if (world.landing) {
                    const drawX = p.x + Math.sin(p.age * p.swaySpeed + p.phase) * p.swayAmount;
                    if (p.vy > 0 && p.y + p.size * 0.3 >= world.surfaceAt(drawX)) {
                        if (world.onLand) world.onLand(drawX, p);
                        remove = true;
                    } else if (
                        p.age > MAX_AGE ||
                        p.x < -100 || p.x > width + 100 ||
                        p.y < -200 || p.y > height + 100
                    ) {
                        remove = true;
                    }
                } else if (p.age >= p.life || p.y - p.size > height) {
                    remove = true;
                }

                if (remove) {
                    list[i] = list[list.length - 1];
                    list.pop();
                }
            }
        },

        draw(ctx, dpr) {
            for (const p of list) {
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
                ctx.setTransform(cos, sin, -sin, cos, (p.x + swayX) * dpr, p.y * dpr);
                ctx.drawImage(canvas, -box / 2, -box / 2, box, box);
            }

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