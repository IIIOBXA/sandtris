import { SCALE, PALETTES } from '../config.js';

export class ParticleSystem {
    constructor() {
        this.particles = [];
        this.floatingTexts = [];
        this.shockwaves = [];
    }

    spawnFromCleared(clearedCells, isExplosion = false) {
        const step = isExplosion ? 2 : 3;
        const speedMult = isExplosion ? 2.3 : 1.1;

        for (let i = 0; i < clearedCells.length; i += step) {
            const { r, c, cell } = clearedCells[i];
            const color = isExplosion && Math.random() < 0.45
                ? '#ff9966'
                : PALETTES[cell.colorId][cell.shade];

            this.particles.push({
                x: c * SCALE + SCALE / 2,
                y: r * SCALE + SCALE / 2,
                vx: (Math.random() - 0.5) * 4.5 * speedMult,
                vy: (Math.random() - 0.85) * 4.5 * speedMult,
                life: 1.0,
                size: isExplosion ? SCALE : SCALE * 0.85,
                color
            });
        }
    }

    spawnBombSparks(gridR, gridC) {
        if (Math.random() > 0.45) return;
        this.particles.push({
            x: gridC * SCALE + SCALE / 2,
            y: gridR * SCALE,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -Math.random() * 2.5 - 0.5,
            life: 0.7,
            size: 3,
            color: Math.random() < 0.5 ? '#f9d423' : '#ff6b35'
        });
    }

    spawnShockwave(gridR, gridC, color = '#ff9966') {
        this.shockwaves.push({
            x: gridC * SCALE + SCALE / 2,
            y: gridR * SCALE + SCALE / 2,
            radius: 6,
            maxRadius: 95,
            life: 1.0,
            color
        });
    }

    spawnFloatingText(gridR, gridC, text, color = '#f9d423') {
        this.floatingTexts.push({
            x: Math.min(Math.max(gridC * SCALE, 80), 360),
            y: Math.max(gridR * SCALE, 45),
            vy: -1.1,
            life: 1.0,
            text,
            color
        });
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.14;
            p.life -= 0.032;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const sw = this.shockwaves[i];
            sw.radius += 4.5;
            sw.life -= 0.045;
            if (sw.life <= 0) {
                this.shockwaves.splice(i, 1);
            }
        }

        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy;
            ft.life -= 0.018;
            if (ft.life <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        // Ударные волны
        for (const sw of this.shockwaves) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, sw.life);
            ctx.strokeStyle = sw.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Частицы
        for (const p of this.particles) {
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
        }

        // Всплывающий текст очков
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        for (const ft of this.floatingTexts) {
            ctx.globalAlpha = Math.max(0, ft.life);
            ctx.fillStyle = '#0d0e14';
            ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y);
        }

        ctx.globalAlpha = 1.0;
    }
}
