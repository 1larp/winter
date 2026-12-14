/** A [min, max] pair, or a single number meaning [n, n]. */
export type Range = number | [number, number];

export interface CursorOptions {
    /** Draw the custom cursor. Default: true */
    enabled?: boolean;
    /** Default: 'snowflake'. Use 'text' to draw `text` (any emoji or character). */
    type?: 'snowflake' | 'star' | 'circle' | 'text';
    /** Character or emoji drawn when type is 'text'. Default: '❄️' */
    text?: string;
    /** Size in px (4 to 200). Default: 24 */
    size?: number;
    /** Any CSS color. Default: '#ffffff' */
    color?: string;
    /** Any CSS color. Default: 'rgba(160, 210, 255, 0.9)' */
    glowColor?: string;
    /** Glow radius in px; 0 disables it (0 to 60). Default: 16 */
    glowBlur?: number;
    /** Higher = snappier, lower = floatier (0.1 to 200). Default: 18 */
    smoothing?: number;
    /** Hide the normal system cursor. Default: true */
    hideSystemCursor?: boolean;
}

export interface ParticleOptions {
    /** Spawn flakes from cursor movement. Default: true */
    enabled?: boolean;
    /** 'snowflake' | 'star' | 'circle', or any other string drawn as text/emoji. */
    shapes?: string | string[];
    /** Any CSS colors. */
    colors?: string | string[];
    /** Flake size in px. Default: [5, 14] */
    size?: Range;
    /** 0 to 1. Default: [0.5, 1] */
    opacity?: Range;
    /** Flakes spawned per 100px of cursor travel. Default: 6 */
    density?: number;
    /** Random offset in px around the cursor path. Default: 8 */
    spread?: number;
    /** px/second. Default: [40, 110] */
    fallSpeed?: Range;
    /** Constant horizontal px/second. Default: [-12, 12] */
    drift?: Range;
    /** Side-to-side sway in px. Default: [6, 22] */
    swayAmount?: Range;
    /** Sway speed in radians/second. Default: [1, 2.5] */
    swaySpeed?: Range;
    /** Seconds before a flake fades. Only used when the pile is off. Default: [2.5, 4.5] */
    lifetime?: Range;
    /** Spin flakes as they fall. Default: true */
    rotate?: boolean;
    glowColor?: string;
    /** 0 disables the glow. Default: 8 */
    glowBlur?: number;
    /** Cap on simultaneous flakes. Default: 800 */
    maxParticles?: number;
}

export interface PileOptions {
    /** Snow accumulates at the bottom of the viewport. Default: true */
    enabled?: boolean;
    /** Tallest the snow can get, in px. Default: 120 */
    maxHeight?: number;
    /** Resolution of the pile in px (2 to 20). Default: 4 */
    columnWidth?: number;
    /** Height each landed flake adds, relative to its size. Default: 0.4 */
    growth?: number;
    /** How steep drifts can get before they slump (0.1 to 3). Default: 0.6 */
    slope?: number;
    color?: string;
    /** 0 to 1. Default: 0.95 */
    opacity?: number;
    glowColor?: string;
    /** 0 disables the glow. Default: 12 */
    glowBlur?: number;
}

export interface AmbientOptions {
    /** Subtle dust that falls by itself. Default: false */
    enabled?: boolean;
    /** Specks per second per 1000px of screen width. Default: 6 */
    density?: number;
    /** Default: [1, 3] */
    size?: Range;
    /** Default: [0.25, 0.6] */
    opacity?: Range;
    colors?: string | string[];
    /** px/second. Default: [20, 50] */
    fallSpeed?: Range;
    drift?: Range;
    swayAmount?: Range;
    swaySpeed?: Range;
    /** Height each speck adds to the pile. Default: 0.7 */
    growth?: number;
    /** Dust never builds the pile higher than this on its own, in px. Default: 8 */
    maxHeight?: number;
    /** Default: 600 */
    maxParticles?: number;
}

export interface GustOptions {
    /** false = gust only when you call winter.gust(). Default: true */
    auto?: boolean;
    /** Seconds between automatic gusts. Default: [20, 40] */
    interval?: Range;
    /** 0.1 to 5. Default: 1 */
    strength?: number;
    /** 'random' picks a side. Defaults to the configured wind.gust.direction    . */
    direction?: 'left' | 'right' | 'random';
    /** Seconds a gust lasts (1 to 20). Default: 4 */
    duration?: number;
}

export interface WindOptions {
    /** false disables gusts entirely, including winter.gust(). Default: true */
    enabled?: boolean;
    /** Pass false to disable automatic gusts. */
    gust?: boolean | GustOptions;
}

export interface ScrollOptions {
    /** false = snow ignores page scrolling entirely. Default: true */
    enabled?: boolean;
    /** 0 = stuck to the screen, 1 = stuck to the page. Default: [0.2, 0.7] */
    inertia?: Range;
    /** 0 to 5: how much fast scrolling shakes snow off the pile. Default: 1 */
    kick?: number;
    /** px/second: slower scrolling never disturbs the pile. Default: 400 */
    threshold?: number;
}

export interface WinterOptions {
    /** Start immediately on creation. Default: true */
    autoStart?: boolean;
    /** Stay off if the OS requests reduced motion. Default: true */
    respectReducedMotion?: boolean;
    /** Pass false to disable the custom cursor (the trail still follows the mouse). */
    cursor?: boolean | CursorOptions;
    /** Pass false to disable the cursor trail. */
    particles?: boolean | ParticleOptions;
    /** Pass false to make snow fall away instead of piling up. */
    pile?: boolean | PileOptions;
    /** Pass true to enable ambient dust with defaults. */
    ambient?: boolean | AmbientOptions;
    /** Pass false to disable all wind. */
    wind?: boolean | WindOptions;
    /** Pass false to disable scroll reaction. */
    scroll?: boolean | ScrollOptions;
}

export interface GustOverrides {
    direction?: 'left' | 'right';
    /** 0.1 to 5 */
    strength?: number;
}

export interface WinterController {
    /** Mounts the canvas and starts the effect. Safe to call repeatedly. */
    start(): WinterController;
    /** Stops the effect and removes the canvas. Can be started again. */
    stop(): WinterController;
    /** Triggers one gust now (ignored if a gust is already in progress or wind is off). */
    gust(overrides?: GustOverrides): WinterController;
    /** Stops and frees everything. The controller cannot be used afterwards. */
    destroy(): void;
    readonly isRunning: boolean;
    readonly isDestroyed: boolean;
}

/** Creates a winter effect. Starts automatically unless autoStart is false. */
export function createWinter(options?: WinterOptions): WinterController;

/** The default option values. */
export const defaults: Readonly<Record<string, unknown>>;