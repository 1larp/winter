# ❄️ winter-cursor

A zero-dependency vanilla JavaScript winter effect with a custom cursor, snowflake trail, snow that piles up at the bottom of the viewport, wind gusts that blow it away, and scroll physics.

## Features

- **Custom cursor**: Renders a smoothed `snowflake`, `star`, `circle`, or custom `text`/emoji cursor with optional glow and system cursor hiding.
- **Snowflake trail**: Spawns falling, swaying, rotating particles along pointer movement.
- **Accumulating snow pile**: Flakes land at the bottom of the viewport, build up drifts, and slump naturally based on `slope`.
- **Ambient snow dust**: Optional background snowfall across the viewport width with its own height cap.
- **Wind gusts**: Automatic or manual gusts that push airborne snow sideways and sweep across the pile, lifting snow into the air.
- **Scroll physics**: Reacts to `window` scrolling with configurable particle inertia and high-speed scroll kicks that shake snow loose from the pile.
- **Zero dependencies & SSR-safe**: Pure ES module with TypeScript declarations and an inert controller when `window` or `document` is unavailable.

## Install

```bash
npm i winter-cursor
```

## Quick start

```js
import { createWinter } from 'winter-cursor';

const winter = createWinter();
```

By default, `createWinter()` mounts the overlay canvas and starts immediately.

## Usage with options

```js
import { createWinter } from 'winter-cursor';

const winter = createWinter({
    cursor: {
        type: 'snowflake',
        size: 28,
        glowBlur: 16,
    },
    particles: {
        fallSpeed: [80, 160],
        density: 8,
    },
    pile: {
        maxHeight: 120,
    },
    ambient: true,
    wind: {
        gust: {
            interval: [15, 30],
            strength: 1.2,
        },
    },
    scroll: {
        kick: 1.5,
    },
});
```

## Options reference

All options are optional and merged over `defaults`. Out-of-range numbers are clamped to their valid bounds, and invalid values fall back to defaults.

### Top-level

| option | type | default | description |
| --- | --- | --- | --- |
| `autoStart` | `boolean` | `true` | Start the effect immediately when `createWinter()` is called. |
| `respectReducedMotion` | `boolean` | `true` | Do not start if `(prefers-reduced-motion: reduce)` matches. |
| `cursor` | `boolean \| CursorOptions` | `{ ... }` | Custom cursor configuration, or `false` to disable. |
| `particles` | `boolean \| ParticleOptions` | `{ ... }` | Cursor trail configuration, or `false` to disable. |
| `pile` | `boolean \| PileOptions` | `{ ... }` | Bottom snow pile configuration, or `false` to disable. |
| `ambient` | `boolean \| AmbientOptions` | `{ enabled: false, ... }` | Background snow dust configuration, or `true` to enable with defaults. |
| `wind` | `boolean \| WindOptions` | `{ ... }` | Wind and gust configuration, or `false` to disable all wind. |
| `scroll` | `boolean \| ScrollOptions` | `{ ... }` | Scroll reaction configuration, or `false` to disable. |

### `cursor`

| option | type | default | description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Draw the custom cursor. Pointer tracking stays active for the trail even when `false`. |
| `type` | `'snowflake' \| 'star' \| 'circle' \| 'text'` | `'snowflake'` | Shape drawn for the cursor. Use `'text'` to render `cursor.text`. |
| `text` | `string` | `'❄️'` | Character or emoji drawn when `type` is `'text'`. |
| `size` | `number` | `24` | Cursor size in px (`4` to `200`). |
| `color` | `string` | `'#ffffff'` | Any non-empty CSS color string. |
| `glowColor` | `string` | `'rgba(160, 210, 255, 0.9)'` | CSS color for the cursor shadow glow. |
| `glowBlur` | `number` | `16` | Glow blur radius in px (`0` to `60`). `0` disables the glow. |
| `smoothing` | `number` | `18` | Pointer follow speed (`0.1` to `200`). Higher is snappier; lower is floatier. |
| `hideSystemCursor` | `boolean` | `true` | Injects a `<style>` rule hiding the system cursor while running. Ignored if `cursor.enabled` is `false`. |

### `particles`

| option | type | default | description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Spawn trail flakes from cursor movement. |
| `shapes` | `string \| string[]` | `['snowflake', 'circle']` | `'snowflake'`, `'star'`, `'circle'`, or any text/emoji string. |
| `colors` | `string \| string[]` | `['#ffffff', '#e3f2ff', '#c4e2ff']` | CSS color strings chosen randomly per flake. |
| `size` | `number \| [number, number]` | `[5, 14]` | Flake size range in px (`1` to `200`). |
| `opacity` | `number \| [number, number]` | `[0.5, 1]` | Flake opacity range (`0` to `1`). |
| `density` | `number` | `6` | Flakes spawned per `100` px of cursor travel (`0` to `100`). |
| `spread` | `number` | `8` | Random spawn offset in px around the cursor path (`0` to `200`). |
| `fallSpeed` | `number \| [number, number]` | `[40, 110]` | Vertical fall speed range in px/s (`-2000` to `2000`). |
| `drift` | `number \| [number, number]` | `[-12, 12]` | Constant horizontal drift range in px/s (`-2000` to `2000`). |
| `swayAmount` | `number \| [number, number]` | `[6, 22]` | Horizontal sinusoidal sway amplitude in px (`0` to `200`). |
| `swaySpeed` | `number \| [number, number]` | `[1, 2.5]` | Sway angular speed in radians/s (`0` to `20`). |
| `lifetime` | `number \| [number, number]` | `[2.5, 4.5]` | Seconds before a flake fades out (`0.1` to `60`). Only used when `pile` is disabled. |
| `rotate` | `boolean` | `true` | Spin flakes as they fall. |
| `glowColor` | `string` | `'rgba(170, 215, 255, 0.8)'` | CSS color for flake shadow glow. |
| `glowBlur` | `number` | `8` | Glow blur radius in px (`0` to `60`). `0` disables the glow. |
| `maxParticles` | `number` | `800` | Maximum simultaneous trail flakes (`0` to `5000`, floored). |

### `pile`

| option | type | default | description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Accumulate landed flakes at the bottom of the viewport. |
| `maxHeight` | `number` | `120` | Maximum pile height in px (`0` to `600`). |
| `columnWidth` | `number` | `4` | Width of each height column in px (`2` to `20`). Smaller is smoother. |
| `growth` | `number` | `0.4` | Height added per landed flake relative to its size (`0` to `5`). |
| `slope` | `number` | `0.6` | Maximum steepness before snow slumps to neighbors (`0.1` to `3`). |
| `color` | `string` | `'#ffffff'` | CSS fill color of the pile and blown/kicked snow debris. |
| `opacity` | `number` | `0.95` | Pile opacity (`0` to `1`). |
| `glowColor` | `string` | `'rgba(170, 215, 255, 0.7)'` | CSS color for the pile glow. |
| `glowBlur` | `number` | `12` | Glow blur radius in px (`0` to `60`). `0` disables the glow. |

### `ambient`

| option | type | default | description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `false` | Enable background snow dust falling across the viewport. |
| `density` | `number` | `6` | Specks spawned per second per `1000` px of viewport width (`0` to `200`). |
| `size` | `number \| [number, number]` | `[1, 3]` | Speck size range in px (`0.5` to `8`). |
| `opacity` | `number \| [number, number]` | `[0.25, 0.6]` | Speck opacity range (`0` to `1`). |
| `colors` | `string \| string[]` | `['#ffffff', '#dcecff']` | CSS color strings chosen randomly per speck. |
| `fallSpeed` | `number \| [number, number]` | `[20, 50]` | Vertical fall speed range in px/s (`1` to `500`). |
| `drift` | `number \| [number, number]` | `[-8, 8]` | Constant horizontal drift range in px/s (`-500` to `500`). |
| `swayAmount` | `number \| [number, number]` | `[2, 10]` | Horizontal sway amplitude in px (`0` to `50`). |
| `swaySpeed` | `number \| [number, number]` | `[0.5, 1.5]` | Sway angular speed in radians/s (`0` to `10`). |
| `growth` | `number` | `0.7` | Height added to the pile when a speck lands (`0` to `5`). |
| `maxHeight` | `number` | `8` | Maximum pile height in px that ambient dust can build on its own (`0` to `100`). |
| `maxParticles` | `number` | `600` | Maximum simultaneous ambient specks (`0` to `3000`, floored). |

### `wind` and `wind.gust`

| option | type | default | description |
| --- | --- | --- | --- |
| `wind.enabled` | `boolean` | `true` | Enable wind gusts. `false` disables all gusts, including `winter.gust()`. |
| `wind.gust` | `boolean \| GustOptions` | `{ ... }` | Gust configuration, or `false` to disable automatic gusts while keeping `winter.gust()`. |
| `wind.gust.auto` | `boolean` | `true` | Automatically trigger gusts on an interval. `false` allows manual `winter.gust()` only. |
| `wind.gust.interval` | `number \| [number, number]` | `[20, 40]` | Seconds between automatic gusts (`2` to `3600`). |
| `wind.gust.strength` | `number` | `1` | Gust intensity (`0.1` to `5`): controls wind push, pile erosion, and debris speed. |
| `wind.gust.direction` | `'left' \| 'right' \| 'random'` | `'random'` | Direction the gust blows. |
| `wind.gust.duration` | `number` | `4` | Seconds each gust lasts (`1` to `20`). |

### `scroll`

| option | type | default | description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | React to `window` vertical scrolling. |
| `inertia` | `number \| [number, number]` | `[0.2, 0.7]` | How much airborne snow follows page scroll (`0` = fixed to viewport, `1` = fixed to page). |
| `kick` | `number` | `1` | How much fast scrolling shakes snow loose from the pile (`0` to `5`). `0` disables kicks. |
| `threshold` | `number` | `400` | Minimum smoothed scroll speed in px/s required to disturb the pile (`0` to `5000`). |

## Shorthands

- **Disable a module**: Pass `false` for `cursor`, `particles`, `pile`, `wind`, or `scroll` (equivalent to `{ enabled: false }`).
- **Enable ambient snow**: Pass `ambient: true` (equivalent to `{ enabled: true }`). Passing `true` for the other modules keeps their default `enabled: true` state.
- **Disable automatic gusts only**: Pass `wind: { gust: false }` (equivalent to `wind: { gust: { auto: false } }`).
- **Single number as a range**: Any `[min, max]` range option accepts a single number `n`, which expands to `[n, n]` (for example, `size: 10` becomes `[10, 10]`).
- **Single string as a list**: `particles.shapes`, `particles.colors`, and `ambient.colors` accept a single non-empty string instead of an array (for example, `colors: '#ffd700'` becomes `['#ffd700']`).

## API

`createWinter(options?)` returns a controller object. `start()`, `stop()`, and `gust()` all return the controller so calls can be chained.

- **`start()`**: Mounts the canvas, attaches pointer listeners, and starts the animation loop. Ignored if already running, destroyed, or blocked by `respectReducedMotion`. Returns the controller.
- **`stop()`**: Stops the animation loop, detaches listeners, clears all particles and the pile, and unmounts the canvas. Can be started again later with `start()`. Returns the controller.
- **`gust(overrides?)`**: Immediately triggers a wind gust if running, wind is enabled, and no gust is already active. Optional `overrides`: `{ direction?: 'left' | 'right' | 'random' strength?: number }` (`strength` clamped to `0.1`–`5`). Returns the controller.
- **`destroy()`**: Calls `stop()`, frees the pile canvas and sprite cache, and marks the controller as destroyed. Cannot be restarted afterwards. Returns `undefined`.
- **`isRunning`**: Read-only boolean indicating whether the loop is currently active.
- **`isDestroyed`**: Read-only boolean indicating whether `destroy()` has been called.

## Customization recipes

### Golden sparks

```js
createWinter({
    cursor: {
        type: 'star',
        color: '#ffd86b',
        glowColor: 'rgba(255, 190, 60, 0.9)',
    },
    particles: {
        shapes: 'star',
        colors: ['#fff2a6', '#ffd86b', '#ff9f43'],
        glowColor: 'rgba(255, 190, 60, 0.85)',
    },
    pile: false,
});
```

### Emoji flakes

```js
createWinter({
    cursor: { type: 'text', text: '❄️', size: 26 },
    particles: {
        shapes: ['❄️', '✨'],
        size: [10, 18],
        glowBlur: 0,
    },
});
```

### Blizzard

```js
createWinter({
    particles: {
        density: 16,
        fallSpeed: [140, 260],
        drift: [30, 80],
        maxParticles: 1500,
    },
    ambient: {
        enabled: true,
        density: 45,
        fallSpeed: [80, 160],
        drift: [20, 60],
        maxParticles: 1200,
    },
    wind: {
        gust: { interval: [6, 12], strength: 2.5 },
    },
});
```

### Heavy dust

```js
createWinter({
    ambient: {
        enabled: true,
        density: 30,
        size: [1.5, 4],
        opacity: [0.4, 0.8],
        maxHeight: 24,
    },
});
```

### Violent gusts

```js
createWinter({
    wind: {
        gust: {
            interval: [8, 15],
            strength: 4.5,
            duration: 5,
        },
    },
});
```

### Manual-only gusts

```js
const winter = createWinter({
    wind: {
        gust: { auto: false, strength: 2 },
    },
});

// Trigger on demand:
winter.gust({ direction: 'right' });
```

### Trail only with no custom cursor

```js
createWinter({
    cursor: false,
});
```

## TypeScript

Type definitions are included in `src/index.d.ts` and exported via `package.json`:

```ts
import { createWinter, type WinterOptions, type WinterController } from 'winter-cursor';

const options: WinterOptions = {
    ambient: true,
    cursor: { type: 'snowflake', size: 24 },
};

const winter: WinterController = createWinter(options);
```

## Framework notes

- **React / Vue**: Call `createWinter()` inside `useEffect` (React) or `onMounted` (Vue), and call `winter.destroy()` in the cleanup / `onUnmounted` hook so the canvas, event listeners, and system cursor style are removed cleanly.
- **Server-side rendering (SSR)**: Safe to call in Node/SSR environments. When `window` or `document` is undefined, `createWinter()` returns an inert controller whose methods are no-ops and whose `isRunning` and `isDestroyed` getters return `false`.

## Accessibility

- **Reduced motion**: `respectReducedMotion` defaults to `true`. If the user's OS/browser has `prefers-reduced-motion: reduce` enabled, `start()` logs an informational message and does not mount the canvas. Pass `{ respectReducedMotion: false }` to override.
- **Screen readers & pointer events**: The overlay `<canvas>` is created with `aria-hidden="true"` and `pointer-events: none`, so it is ignored by assistive technologies and never blocks clicks or interactions with page elements.

## Browser support

Works in modern browsers that support ES modules, HTML5 Canvas 2D, `PointerEvent`, and `window.matchMedia` (Chrome, Edge, Firefox, and Safari).

## Known limitations

- **Desktop / mouse only**: Touch input (`pointerType === 'touch'`) is ignored.
- **Window scrolling only**: Scroll reaction reads `window.scrollY` / `window.pageYOffset`, so it follows document scrolling and does not react to inner scrollable containers (`overflow: auto` / `scroll`).
- **Viewport-pinned pile**: The snow pile sits at the bottom of the visible viewport, not at the bottom of the full scrollable document.
- **`particles.lifetime` requires `pile: false`**: When the pile is enabled, flakes stay alive until they land on the snow surface (or leave the viewport bounds), so `lifetime` is only used when `pile` is disabled.

## License

MIT
