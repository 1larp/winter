import { defaults } from './defaults.js';

const CURSOR_TYPES = ['snowflake', 'star', 'circle', 'text'];
const DIRECTIONS = ['left', 'right', 'random'];

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function merge(base, override) {
    const result = { ...base };
    for (const key of Object.keys(override || {})) {
        const value = override[key];
        if (value === undefined) continue;
        result[key] =
            isPlainObject(value) && isPlainObject(base[key])
                ? merge(base[key], value)
                : value;
    }
    return result;
}

// --- sanitizers: bad input falls back to the default instead of crashing ---

function num(value, fallback, min = -Infinity, max = Infinity) {
    const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
    return Math.min(max, Math.max(min, n));
}

function str(value, fallback) {
    return typeof value === 'string' && value !== '' ? value : fallback;
}

/** Accepts a number (-> [n, n]) or a [min, max] pair, clamps it and sorts it. */
function range(value, fallback, min, max) {
    let lo;
    let hi;
    if (typeof value === 'number') {
        lo = hi = value;
    } else if (Array.isArray(value) && value.length >= 2) {
        [lo, hi] = value;
    } else {
        [lo, hi] = fallback;
    }
    lo = num(lo, fallback[0], min, max);
    hi = num(hi, fallback[1], min, max);
    return lo <= hi ? [lo, hi] : [hi, lo];
}

/** Accepts an array or a single string; drops empty/non-string items. */
function list(value, fallback) {
    const raw = typeof value === 'string' ? [value] : value;
    const items = Array.isArray(raw) ? raw.filter((v) => typeof v === 'string' && v !== '') : [];
    return items.length ? items : [...fallback];
}

/** Merges the user's options over the defaults, then validates every value. */
export function resolveOptions(userOptions) {
    const input = isPlainObject(userOptions) ? { ...userOptions } : {};

    // Shorthand: `cursor: false` / `particles: false` switch a part off.
    for (const key of ['cursor', 'particles', 'pile', 'ambient', 'wind', 'scroll']) {
        if (input[key] === false) input[key] = { enabled: false };
        else if (input[key] === true) input[key] = key === 'ambient' ? { enabled: true } : {};
    }

    const m = merge(defaults, input);
    const dc = defaults.cursor;
    const dp = defaults.particles;
    const c = isPlainObject(m.cursor) ? m.cursor : dc;
    const p = isPlainObject(m.particles) ? m.particles : dp;
    const dpl = defaults.pile;
    const pl = isPlainObject(m.pile) ? m.pile : dpl;
    const da = defaults.ambient;
    const a = isPlainObject(m.ambient) ? m.ambient : da;
    const dw = defaults.wind;
    const w = isPlainObject(m.wind) ? m.wind : dw;
    const dg = dw.gust;
    const g = isPlainObject(w.gust) ? w.gust : dg;
    const ds = defaults.scroll;
    const s = isPlainObject(m.scroll) ? m.scroll : ds;

    return {
        autoStart: m.autoStart !== false,
        respectReducedMotion: m.respectReducedMotion !== false,

        cursor: {
            enabled: c.enabled !== false,
            type: CURSOR_TYPES.includes(c.type) ? c.type : dc.type,
            text: str(c.text, dc.text),
            size: num(c.size, dc.size, 4, 200),
            color: str(c.color, dc.color),
            glowColor: str(c.glowColor, dc.glowColor),
            glowBlur: num(c.glowBlur, dc.glowBlur, 0, 60),
            smoothing: num(c.smoothing, dc.smoothing, 0.1, 200),
            hideSystemCursor: c.hideSystemCursor !== false,
        },

        particles: {
            enabled: p.enabled !== false,
            shapes: list(p.shapes, dp.shapes),
            colors: list(p.colors, dp.colors),
            size: range(p.size, dp.size, 1, 200),
            opacity: range(p.opacity, dp.opacity, 0, 1),
            density: num(p.density, dp.density, 0, 100),
            spread: num(p.spread, dp.spread, 0, 200),
            fallSpeed: range(p.fallSpeed, dp.fallSpeed, -2000, 2000),
            drift: range(p.drift, dp.drift, -2000, 2000),
            swayAmount: range(p.swayAmount, dp.swayAmount, 0, 200),
            swaySpeed: range(p.swaySpeed, dp.swaySpeed, 0, 20),
            lifetime: range(p.lifetime, dp.lifetime, 0.1, 60),
            rotate: p.rotate !== false,
            glowColor: str(p.glowColor, dp.glowColor),
            glowBlur: num(p.glowBlur, dp.glowBlur, 0, 60),
            maxParticles: Math.floor(num(p.maxParticles, dp.maxParticles, 0, 5000)),
        },

        pile: {
            enabled: pl.enabled !== false,
            maxHeight: num(pl.maxHeight, dpl.maxHeight, 0, 600),
            columnWidth: num(pl.columnWidth, dpl.columnWidth, 2, 20),
            growth: num(pl.growth, dpl.growth, 0, 5),
            slope: num(pl.slope, dpl.slope, 0.1, 3),
            color: str(pl.color, dpl.color),
            opacity: num(pl.opacity, dpl.opacity, 0, 1),
            glowColor: str(pl.glowColor, dpl.glowColor),
            glowBlur: num(pl.glowBlur, dpl.glowBlur, 0, 60),
        },
        ambient: {
            enabled: a.enabled === true,
            density: num(a.density, da.density, 0, 200),
            size: range(a.size, da.size, 0.5, 8),
            opacity: range(a.opacity, da.opacity, 0, 1),
            colors: list(a.colors, da.colors),
            fallSpeed: range(a.fallSpeed, da.fallSpeed, 1, 500),
            drift: range(a.drift, da.drift, -500, 500),
            swayAmount: range(a.swayAmount, da.swayAmount, 0, 50),
            swaySpeed: range(a.swaySpeed, da.swaySpeed, 0, 10),
            growth: num(a.growth, da.growth, 0, 5),
            maxHeight: num(a.maxHeight, da.maxHeight, 0, 100),
            maxParticles: Math.floor(num(a.maxParticles, da.maxParticles, 0, 3000)),
        },
        wind: {
            enabled: w.enabled !== false,
            gust: {
                auto: w.gust !== false && g.auto !== false, // gust: false also disables the timer
                interval: range(g.interval, dg.interval, 2, 3600),
                strength: num(g.strength, dg.strength, 0.1, 5),
                direction: DIRECTIONS.includes(g.direction) ? g.direction : dg.direction,
                duration: num(g.duration, dg.duration, 1, 20),
            },
        },
        scroll: {
            enabled: s.enabled !== false,
            inertia: range(s.inertia, ds.inertia, 0, 1),
            kick: num(s.kick, ds.kick, 0, 5),
            threshold: num(s.threshold, ds.threshold, 0, 5000),
        },
    };
}