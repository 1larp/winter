/**
 * Creates a full-screen, fixed, click-through canvas overlay.
 * Returns the canvas, its 2D context, and helpers to resize/remove it.
 */
export function createOverlayCanvas() {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');

    Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '2147483647',
    });

    const ctx = canvas.getContext('2d');
    const size = { width: 0, height: 0, dpr: 1 };

    function resize() {
        const dpr = window.devicePixelRatio || 1;
        const width = window.innerWidth;
        const height = window.innerHeight;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);

        // Draw in CSS pixels; the transform handles the DPR scaling.
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        size.width = width;
        size.height = height;
        size.dpr = dpr;
    }

    function mount() {
        document.body.appendChild(canvas);
        resize();
        window.addEventListener('resize', resize);
    }

    function unmount() {
        window.removeEventListener('resize', resize);
        canvas.remove();
    }

    return { canvas, ctx, size, mount, unmount };
}