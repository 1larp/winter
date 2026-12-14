import { getSprite } from './sprites.js';

const TAU = Math.PI * 2;
const PEAK_WIND = 500;          // px/s of push on airborne flakes at strength 1
const ERODE_RATE = 9;           // how fast the wind band strips deep snow (per second)
const SWEEP_FRACTION = 0.8;     // the band crosses the screen in this fraction of the gust
const DEBRIS_PER_AREA = 0.008;  // debris specks per px² of lifted snow
const MAX_DEBRIS = 600;
const MAX_SPAWN_PER_FRAME = 60;
const GRAVITY = 110;

const rand = (min, max) => min + Math.random() * (max - min);
const inRange = ([min, max]) => rand(min, max);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createWind(options, world, pile, debrisColor) {
    const debris = [];
    let current = null; // the gust in progress, or null
    let timer = 0;      // seconds until the next automatic gust
    let spawned = 0;    // debris spawned this frame

    function scheduleNext() {
        timer = inRange(options.gust.interval);
    }
    scheduleNext();

    function startGust(overrides = {}) {
        if (!options.enabled || current) return false;

        let direction = overrides.direction ?? options.gust.direction;
        if (direction !== 'left' && direction !== 'right') {
            direction = Math.random() < 0.5 ? 'left' : 'right';
        }
        const strength =
            typeof overrides.strength === 'number' && Number.isFinite(overrides.strength)
                ? clamp(overrides.strength, 0.1, 5)
                : options.gust.strength;

        current = {
            dir: direction === 'right' ? 1 : -1,
            strength,
            duration: options.gust.duration,
            t: 0,
        };
        return true;
    }

    function emit(x, area, top, gust) {
        let n = area * DEBRIS_PER_AREA;
        let count = Math.floor(n);
        if (Math.random() < n - count) count++; // probabilistic rounding keeps thin layers sparse

        for (let i = 0; i < count; i++) {
            if (debris.length >= MAX_DEBRIS || spawned >= MAX_SPAWN_PER_FRAME) return;
            spawned++;
            debris.push({
                x: x + rand(-3, 3),
                y: world.floor - top - rand(0, 6),
                vx: gust.dir * rand(250, 650) * gust.strength,
                vy: -rand(20, 150),
                size: rand(1.5, 4.5),
                opacity: rand(0.5, 0.95),
                life: rand(1.4, 3),
                age: 0,
                sprite: null,
                spriteDpr: 0,
            });
        }
    }

    return {
        update(dt) {
            spawned = 0;

            if (options.enabled && options.gust.auto && !current) {
                timer -= dt;
                if (timer <= 0) startGust();
            }

            if (current) {
                const g = current;
                g.t += dt;
                const k = g.t / g.duration;

                if (k >= 1) {
                    current = null;
                    world.wind.x = 0;
                    scheduleNext();
                } else {
                    // Wind pushes falling flakes, easing in and out.
                    world.wind.x = g.dir * PEAK_WIND * g.strength * Math.sin(Math.PI * k) ** 2;

                    // The band that strips the pile sweeps across the screen.
                    const sweep = g.t / (g.duration * SWEEP_FRACTION);
                    if (sweep < 1) {
                        const { width } = world.size;
                        const band = Math.max(180, width * 0.15);
                        const travel = (width + band) * sweep;
                        let x0;
                        let x1;
                        if (g.dir > 0) {
                            x1 = travel;
                            x0 = x1 - band;
                        } else {
                            x0 = width - travel;
                            x1 = x0 + band;
                        }
                        pile.erode(x0, x1, ERODE_RATE * g.strength * dt, (x, area, top) =>
                            emit(x, area, top, g)
                        );
                    }
                }
            }

            const { width, height } = world.size;
            for (let i = debris.length - 1; i >= 0; i--) {
                const p = debris[i];
                p.age += dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += GRAVITY * dt;

                if (p.age >= p.life || p.x < -50 || p.x > width + 50 || p.y > height + 10) {
                    debris[i] = debris[debris.length - 1];
                    debris.pop();
                }
            }
        },

        draw(ctx, dpr) {
            for (const p of debris) {
                if (p.spriteDpr !== dpr) {
                    p.sprite = getSprite('circle', p.size, debrisColor, '', 0, dpr);
                    p.spriteDpr = dpr;
                }
                const { canvas, box } = p.sprite;
                ctx.globalAlpha = p.opacity * (1 - p.age / p.life);
                ctx.drawImage(canvas, p.x - box / 2, p.y - box / 2, box, box);
            }
            ctx.globalAlpha = 1;
        },

        gust: startGust,

        clear() {
            debris.length = 0;
            current = null;
            world.wind.x = 0;
            scheduleNext();
        },

        get active() {
            return current !== null;
        },

        get count() {
            return debris.length;
        },
    };
}