import { SCALE } from '../config.js';

export function drawBomb(ctx, x, y, size) {
    const cx = x + size / 2;
    const cy = y + size / 2;
    const r = size * 0.44;
    const pulse = (Math.sin(performance.now() / 100) + 1) * 0.5;

    ctx.save();

    // Пульсирующее свечение
    const glow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.45);
    glow.addColorStop(0, `rgba(255, 107, 53, ${0.45 + pulse * 0.25})`);
    glow.addColorStop(1, 'rgba(255, 107, 53, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Колпачок фитиля
    ctx.fillStyle = '#6c728a';
    ctx.fillRect(cx - r * 0.28, cy - r * 1.18, r * 0.56, r * 0.35);

    // Сферический корпус
    const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#54586e');
    grad.addColorStop(0.5, '#252734');
    grad.addColorStop(1, '#111218');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ff7b47';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Блик
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.32, cy - r * 0.32, r * 0.22, r * 0.12, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    // Индикатор детонатора
    ctx.fillStyle = pulse > 0.5 ? '#ff5e62' : '#f9d423';
    ctx.beginPath();
    ctx.arc(cx, cy + 1, r * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

export function drawBombGhost(ctx, gridX, gridY, gridSize) {
    const size = gridSize * SCALE;
    const cx = gridX * SCALE + size / 2;
    const cy = gridY * SCALE + size / 2;
    const r = size * 0.44;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 107, 53, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
}
