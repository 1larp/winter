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
    ambient: {
        enabled: false,          // off by default; ambient: true turns it on
        density: 6,              // specks spawned per second per 1000px of screen width
        size: [1, 3],            // px
        opacity: [0.25, 0.6],
        colors: ['#ffffff', '#dcecff'],
        fallSpeed: [20, 50],     // px/second
        drift: [-8, 8],          // px/second
        swayAmount: [2, 10],     // px
        swaySpeed: [0.5, 1.5],   // radians/second
        growth: 0.7,             // how much height each speck adds to the pile
        maxHeight: 8,            // px: the dust layer never builds higher than this on its own
        maxParticles: 600,
    },
    wind: {
        enabled: true,           // false disables gusts entirely, including winter.gust()
        gust: {
            auto: true,            // false = only gust when you call winter.gust()
            interval: [20, 40],    // [min, max] seconds between automatic gusts
            strength: 1,           // 0.1 to 5: wind speed, how much snow lifts, how fast it flies
            direction: 'random',   // 'left' | 'right' | 'random'
            duration: 4,           // seconds the gust lasts
        },
    },

    scroll: {
        enabled: true,           // false = snow ignores page scrolling entirely
        inertia: [0.2, 0.7],     // [min, max] how far airborne snow follows the page when you scroll (0 = stuck to screen, 1 = stuck to page)
        kick: 1,                 // 0 to 5: how much a fast scroll shakes snow off the pile (0 = never)
        threshold: 400,          // px/s: scroll speed below this never disturbs the pile
    },
};