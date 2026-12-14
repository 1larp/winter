export const defaults = {
    autoStart: true,            // start immediately when createWinter() is called
    respectReducedMotion: true, // stay off if the OS asks for reduced motion

    cursor: {
        enabled: true,
        type: 'snowflake',        // 'snowflake' | 'star' | 'circle' | 'text'
        text: '❄️',               // used when type is 'text' (emoji or any character)
        size: 24,                 // px
        color: '#ffffff',
        glowColor: 'rgba(160, 210, 255, 0.9)',
        glowBlur: 16,             // px, 0 disables the glow
        smoothing: 18,            // higher = snappier, lower = floatier
        hideSystemCursor: true,   // false keeps the normal arrow
    },

    particles: {
        enabled: true,
        shapes: ['snowflake', 'circle'], // 'snowflake' | 'star' | 'circle' | any text/emoji
        colors: ['#ffffff', '#e3f2ff', '#c4e2ff'],
        size: [5, 14],
        opacity: [0.5, 1],
        density: 6,               // flakes per 100px of cursor travel
        spread: 8,
        fallSpeed: [40, 110],     // px/second
        drift: [-12, 12],         // px/second
        swayAmount: [6, 22],      // px
        swaySpeed: [1, 2.5],      // radians/second
        lifetime: [2.5, 4.5],     // seconds
        rotate: true,
        glowColor: 'rgba(170, 215, 255, 0.8)',
        glowBlur: 8,
        maxParticles: 800,
    },
    pile: {
        enabled: true,
        maxHeight: 120,       // px: the tallest the snow can get
        columnWidth: 4,       // px: resolution of the pile (smaller = smoother but slightly more work)
        growth: 0.4,          // how much height each landed flake adds, relative to its size
        slope: 0.6,           // how steep drifts can get before they slump (higher = steeper)
        color: '#ffffff',
        opacity: 0.95,
        glowColor: 'rgba(170, 215, 255, 0.7)',
        glowBlur: 12,         // 0 disables the glow
    },
};