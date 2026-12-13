const TAU = Math.PI * 2;

function drawSnowflake(ctx, size, color) {
    const arm = size / 2;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, size / 14);
    ctx.lineCap = 'round';

    for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 3) * i);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -arm);
        ctx.moveTo(0, -arm * 0.55);
        ctx.lineTo(-arm * 0.28, -arm * 0.8);
        ctx.moveTo(0, -arm * 0.55);
        ctx.lineTo(arm * 0.28, -arm * 0.8);
        ctx.stroke();
        ctx.restore();
    }
}

function drawStar(ctx, size, color) {
    const outer = size / 2;
    const inner = outer * 0.45;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? outer : inner;
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
}

function drawCircle(ctx, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, size / 2, 0, TAU);
    ctx.fill();
}

function drawText(ctx, size, color, text) {
    ctx.fillStyle = color;
    ctx.font = `${size}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);
}

/**
 * Draws a shape centered on the current origin.
 * Known names are drawn as paths; any other string is drawn as text/emoji.
 */
export function drawShape(ctx, shape, size, color) {
    switch (shape) {
        case 'snowflake': return drawSnowflake(ctx, size, color);
        case 'star': return drawStar(ctx, size, color);
        case 'circle': return drawCircle(ctx, size, color);
        default: return drawText(ctx, size, color, shape);
    }
}