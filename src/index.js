import { createOverlayCanvas } from './canvas.js';
import { createLoop } from './loop.js';
import { createCursor } from './cursor.js';
import { createParticles } from './particles.js';
import { createPile } from './pile.js';
import { createWorld } from './world.js';
import { clearSpriteCache } from './sprites.js';
import { resolveOptions } from './options.js';
import { createAmbient } from './ambient.js';
import { createWind } from './wind.js';
import { createScroll } from './scroll.js';

export { defaults } from './defaults.js';

/** Inert controller returned when there is no DOM (server-side rendering). */
function createInertController() {
    const api = {
        start: () => api,
        stop: () => api,
        gust: () => api,
        destroy() { },
        get isRunning() { return false; },
        get isDestroyed() { return false; },
    };
    return api;
}

/**
 * Creates a winter effect controller.
 * @param {object} [userOptions] - Partial options, merged over the defaults.
 */
export function createWinter(userOptions = {}) {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return createInertController();
    }

    const options = resolveOptions(userOptions);
    const overlay = createOverlayCanvas();
    const world = createWorld(overlay.size);
    world.scroll.inertia = options.scroll.enabled ? options.scroll.inertia : [0, 0];
    const cursor = createCursor(options.cursor);
    const pile = createPile(options.pile, world);
    const particles = createParticles(options.particles, world);
    const wind = createWind(options.wind, world, pile, options.pile.color);
    const scroll = createScroll(options.scroll, world, pile, options.pile.color);
    const ambient = createAmbient(options.ambient, world, (x, p) =>
        pile.add(x, p.size, {
            growth: options.ambient.growth,
            cap: options.ambient.maxHeight,
        })
    );

    // Wire the pile into the world: flakes now land on the snow surface.
    if (options.pile.enabled) {
        world.landing = true;
        world.surfaceAt = (x) => world.floor - pile.heightAt(x);
        world.onLand = (x, p) => pile.add(x, p.size);
    }

    let running = false;
    let destroyed = false;

    const loop = createLoop((dt) => {
        const { ctx, size } = overlay;
        ctx.clearRect(0, 0, size.width, size.height);

        cursor.update(dt);
        scroll.update(dt);
        wind.update(dt);
        ambient.update(dt);
        particles.update(dt, cursor.position);
        pile.update(dt);

        ambient.draw(ctx, size.dpr);   // dust furthest back...
        particles.draw(ctx, size.dpr); // ...falling flakes...
        pile.draw(ctx);                // ...tucked into the snow...
        wind.draw(ctx, size.dpr);      // ...blown snow in front of the pile...
        scroll.draw(ctx, size.dpr);    // ...kicked-up snow...
        cursor.draw(ctx);              // ...cursor always on top
    });

    function motionAllowed() {
        if (!options.respectReducedMotion) return true;
        return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    const api = {
        start() {
            if (destroyed || running) return api;
            if (!motionAllowed()) {
                console.info(
                    '[winter] not started: the OS requests reduced motion. ' +
                    'Pass { respectReducedMotion: false } to override.'
                );
                return api;
            }
            overlay.mount();
            cursor.attach();
            loop.start();
            running = true;
            return api;
        },

        stop() {
            if (!running) return api;
            loop.stop();
            cursor.detach();
            particles.clear(); wind.clear(); scroll.clear(); ambient.clear();
            pile.clear();
            overlay.unmount();
            running = false;
            return api;
        },

        /** Trigger one gust now. Optional: { direction: 'left' | 'right', strength: 0.1-5 } */
        gust(overrides) {
            if (running) wind.gust(overrides);
            return api;
        },

        destroy() {
            if (destroyed) return;
            api.stop();
            pile.destroy();
            clearSpriteCache();
            destroyed = true;
        },

        get isRunning() { return running; },
        get isDestroyed() { return destroyed; },
    };

    if (options.autoStart) api.start();

    return api;
}