/**
 * Shared state that the particles, pile, wind and scroll code read from.
 */
const TAU = Math.PI * 2;

/** Per-particle wind traits: how strongly wind grabs it, and its own flutter. */
export function windProps(min = 0.4, max = 1.6) {
    return {
        windFactor: min + Math.random() * (max - min),
        turbPhase: Math.random() * TAU,
        turbSpeed: 2 + Math.random() * 3,
    };
}

/** Moves a particle with the wind: uneven strength, flutter, and gentle up/down swirl. */
export function applyWind(p, windX, dt) {
    if (windX === 0) return;
    const gustiness = 1 + 0.6 * Math.sin(p.age * p.turbSpeed + p.turbPhase);
    p.x += windX * p.windFactor * gustiness * dt;
    p.y += Math.abs(windX) * 0.25 * p.windFactor *
        Math.sin(p.age * p.turbSpeed * 1.7 + p.turbPhase * 2) * dt;
}





export function createWorld(size) {
    return {
        size,                    // live reference to the canvas size: { width, height, dpr }
        wind: { x: 0 },          // px/s of sideways push on airborne particles
        scroll: { velocity: 0, delta: 0, inertia: [0, 0] }, // velocity px/s, delta px this frame, inertia range// px/s of page scroll speed
        landing: false,          // true when a pile exists: flakes fall until they land
        onLand: null,            // function(x, particle) called when a flake lands

        get floor() {
            return size.height;
        },

        /** y position of the snow surface at x. The pile replaces this when enabled. */
        surfaceAt() {
            return size.height;
        },
    };
}