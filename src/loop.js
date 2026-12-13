/**
 * A small requestAnimationFrame loop that reports delta time in seconds.
 */
export function createLoop(onFrame) {
    let rafId = null;
    let lastTime = 0;

    function tick(now) {
        // Clamp dt so a long pause (e.g. switching tabs) doesn't cause a huge jump.
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        onFrame(dt);
        rafId = requestAnimationFrame(tick);
    }

    return {
        start() {
            if (rafId !== null) return; // already running
            lastTime = performance.now();
            rafId = requestAnimationFrame(tick);
        },
        stop() {
            if (rafId === null) return;
            cancelAnimationFrame(rafId);
            rafId = null;
        },
        get running() {
            return rafId !== null;
        },
    };
}