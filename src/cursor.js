import { drawShape } from './shapes.js';

const STYLE_ID = 'aanid-winter-cursor-style';

export function createCursor(options) {
    const state = {
        x: 0,
        y: 0,
        targetX: 0,
        targetY: 0,
        visible: false,
        initialized: false,
    };

    function onPointerMove(event) {
        if (event.pointerType === 'touch') return;
        state.targetX = event.clientX;
        state.targetY = event.clientY;
        if (!state.initialized) {
            state.x = state.targetX;
            state.y = state.targetY;
            state.initialized = true;
        }
        state.visible = true;
    }

    function onMouseLeave() {
        state.visible = false;
    }

    function hideSystemCursor() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = '*, *::before, *::after { cursor: none !important; }';
        document.head.appendChild(style);
    }

    function showSystemCursor() {
        document.getElementById(STYLE_ID)?.remove();
    }

    return {
        attach() {
            // Always track the pointer: the particle trail needs it even if the cursor is hidden.
            window.addEventListener('pointermove', onPointerMove, { passive: true });
            document.documentElement.addEventListener('mouseleave', onMouseLeave);
            if (options.enabled && options.hideSystemCursor) hideSystemCursor();
        },

        detach() {
            window.removeEventListener('pointermove', onPointerMove);
            document.documentElement.removeEventListener('mouseleave', onMouseLeave);
            showSystemCursor();
            state.visible = false;
            state.initialized = false;
        },

        update(dt) {
            if (!state.initialized) return;
            const t = 1 - Math.exp(-options.smoothing * dt);
            state.x += (state.targetX - state.x) * t;
            state.y += (state.targetY - state.y) * t;
        },

        draw(ctx) {
            if (!options.enabled || !state.visible) return;

            ctx.save();
            ctx.translate(state.x, state.y);

            if (options.glowBlur > 0) {
                ctx.shadowColor = options.glowColor;
                ctx.shadowBlur = options.glowBlur;
            }

            const shape = options.type === 'text' ? options.text : options.type;
            drawShape(ctx, shape, options.size, options.color);

            ctx.restore();
        },

        /** Smoothed position, used by the particle system. */
        get position() {
            return { x: state.x, y: state.y, visible: state.visible };
        },
    };
}