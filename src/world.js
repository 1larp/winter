/**
 * Shared state that the particles, pile, wind and scroll code read from.
 */
export function createWorld(size) {
    return {
        size,                    // live reference to the canvas size: { width, height, dpr }
        wind: { x: 0 },          // px/s of sideways push on airborne particles
        scroll: { velocity: 0 }, // px/s of page scroll speed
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