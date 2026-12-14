/**
 * Shared state that the particles (and later the pile, wind and scroll code) read from.
 */
export function createWorld(size) {
    return {
        size,                    // live reference to the canvas size: { width, height, dpr }
        wind: { x: 0 },          // px/s of sideways push on airborne particles (gusts will set this)
        scroll: { velocity: 0 }, // px/s of page scroll speed (scroll reaction will set this)
        onLand: null,            // function(particle) called when a flake reaches the floor (the pile will set this)

        get floor() {
            return size.height;
        },
    };
}