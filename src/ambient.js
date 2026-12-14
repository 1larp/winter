import { getSprite } from './sprites.js';
import { windProps, applyWind } from './world.js';

const TAU = Math.PI * 2;
const MAX_SPAWN_PER_FRAME = 20;
const MAX_AGE = 180; // safety: seconds before a speck is discarded

const rand = (min, max) => min + Math.random() * (max - min);
const inRange = ([min, max]) => rand(min, max);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function createAmbient(options, world, onLand) {
    const list = [];
    let carry = 0;
    let seeded = false;

    const avgFall = (options.fallSpeed[0] + options.fallSpeed[1]) / 2;

    function spawn(x, y) {
        if (list.length >= options.maxParticles) return;
        list.push({
            x,
            y,
            vx: inRange(options.drift),
            vy: inRange(options.fallSpeed),
            size: inRange(options.size),
            color: pick(options.colors),
            opacity: inRange(options.opacity),
            age: 0,
            swayAmount: inRange(options.swayAmount),
            swaySpeed: inRange(options.swaySpeed),
            phase: Math.random() * TAU,
            ...windProps(0.2, 2),
            scrollFactor: rand(world.scroll.inertia[0], world.scroll.inertia[1]),
            sprite: null,
            spriteDpr: 0,

        });
    }

    /** Fill the screen with a steady-state amount of dust so it doesn't start empty. */
    function seed() {
        const { width, height } = world.size;
        const perSecond = options.density * (width / 1000);
        const count = Math.min(options.maxParticles, Math.round(perSecond * (height / avgFall)));
        for (let i = 0; i < count; i++) spawn(rand(0, width), rand(0, height));
    }

    return {
        update(dt) {
            if (!options.enabled) return;
            const { width } = world.size;

            if (!seeded) {
                seeded = true;
                seed();
            }

            carry += options.density * (width / 1000) * dt;
            const whole = Math.floor(carry);
            carry -= whole;
            const count = Math.min(whole, MAX_SPAWN_PER_FRAME);
            for (let i = 0; i < count; i++) spawn(rand(-20, width + 20), -4);

            // Iterate backwards so swap-and-pop removal is safe.
            for (let i = list.length - 1; i >= 0; i--) {
                const p = list[i];
                p.age += dt;
                p.x += p.vx * dt;
                applyWind(p, world.wind.x, dt);
                p.y -= world.scroll.delta * p.scrollFactor;
                p.y += p.vy * dt;

                const drawX = p.x + Math.sin(p.age * p.swaySpeed + p.phase) * p.swayAmount;
                let remove = false;

                if (p.y >= world.surfaceAt(drawX)) {
                    if (world.landing && onLand) onLand(drawX, p);
                    remove = true;
                } else if (p.age > MAX_AGE || p.x < -100 || p.x > width + 100) {
                    remove = true;
                }

                if (remove) {
                    list[i] = list[list.length - 1];
                    list.pop();
                }
            }
        },

        draw(ctx, dpr) {
            if (!options.enabled) return;
            for (const p of list) {
                if (p.spriteDpr !== dpr) {
                    p.sprite = getSprite('circle', p.size, p.color, '', 0, dpr);
                    p.spriteDpr = dpr;
                }
                const { canvas, box } = p.sprite;
                const x = p.x + Math.sin(p.age * p.swaySpeed + p.phase) * p.swayAmount;
                ctx.globalAlpha = p.opacity;
                ctx.drawImage(canvas, x - box / 2, p.y - box / 2, box, box);
            }
            ctx.globalAlpha = 1;
        },

        clear() {
            list.length = 0;
            carry = 0;
            seeded = false;
        },

        get count() {
            return list.length;
        },
    };
}