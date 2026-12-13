import { ROWS, COLS, SCALE, BLOCK_SIZE, PALETTES, STONE_PALETTE, DANGER_ROW } from '../config.js';
import { drawBomb, drawBombGhost } from './bomb-art.js';

export class Renderer {
    constructor(gameCanvas, nextCanvas) {
        this.canvas = gameCanvas;
        this.ctx = gameCanvas.getContext('2d');
        this.nextCanvas = nextCanvas;
        this.nextCtx = nextCanvas.getContext('2d');
        this.shakeTime = 0;
        this.shakeIntensity = 0;
        this.flashColor = null;
        this.flashAlpha = 0;
    }

    triggerShake(intensity = 5, durationMs = 180) {
        this.shakeIntensity = intensity;
        this.shakeTime = durationMs;
    }

    triggerBorderFlash(colorId) {
        if (!PALETTES[colorId]) return;
        this.flashColor = PALETTES[colorId][0];
        this.flashAlpha = 0.85;
    }

    render(grid, activePiece, ghostY, particleSystem, state, deltaTime = 16) {
        this.ctx.save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.shakeTime > 0) {
            this.shakeTime -= deltaTime;
            const dx = (Math.random() - 0.5) * this.shakeIntensity * 2;
            const dy = (Math.random() - 0.5) * this.shakeIntensity * 2;
            this.ctx.translate(dx, dy);
        }

        if (state.mode !== 'sandbox') {
            this.drawBackgroundGrid();
            this.drawDangerLine();
        }

        this.drawSandGrid(grid, state.mode === 'sandbox');

        if (state.mode !== 'sandbox' && activePiece && !state.gameOver) {
            if (activePiece.isBomb) {
                const size = activePiece.matrix.length;
                drawBombGhost(this.ctx, activePiece.x, ghostY, size);
                drawBomb(this.ctx, activePiece.x * SCALE, activePiece.y * SCALE, size * SCALE);
            } else {
                this.drawPieceOutline(activePiece.matrix, activePiece.x, ghostY);
                this.drawActivePiece(activePiece.matrix, activePiece.x, activePiece.y);
            }
        }

        if (this.flashAlpha > 0 && this.flashColor) {
            this.ctx.save();
            this.ctx.strokeStyle = this.flashColor;
            this.ctx.globalAlpha = this.flashAlpha;
            this.ctx.lineWidth = 6;
            this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.restore();
            this.flashAlpha -= deltaTime * 0.0025;
        }

        particleSystem.draw(this.ctx);
        this.ctx.restore();

        if (state.gameOver && state.mode !== 'sandbox') {
            const title = state.timeUp ? 'ВРЕМЯ ВЫШЛО!' : 'ИГРА ОКОНЧЕНА';
            this.drawOverlay(title, `Ваш счёт: ${state.score}`);
        } else if (state.paused) {
            this.drawOverlay('ПАУЗА', 'Нажмите P чтобы продолжить');
        }
    }

    drawSandGrid(grid, isSandbox) {
        const pulse = (Math.sin(performance.now() / 140) + 1) * 0.5;
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cell = grid[r][c];
                if (!cell) continue;

                const px = c * SCALE;
                const py = r * SCALE;

                if (cell.isStone) {
                    this.ctx.fillStyle = STONE_PALETTE[cell.shade];
                    this.ctx.fillRect(px, py, SCALE, SCALE);
                    continue;
                }

                if (!PALETTES[cell.colorId]) continue;
                this.ctx.fillStyle = PALETTES[cell.colorId][cell.shade];
                this.ctx.fillRect(px, py, SCALE, SCALE);

                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                this.ctx.fillRect(px, py, SCALE, 1.5);

                if (!isSandbox && cell.highlight) {
                    this.ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + pulse * 0.25})`;
                    this.ctx.fillRect(px, py, SCALE, SCALE);
                }
            }
        }
    }

    drawBackgroundGrid() {
        const step = BLOCK_SIZE * SCALE;
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();

        for (let x = step; x < this.canvas.width; x += step) {
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
        }
        for (let y = step; y < this.canvas.height; y += step) {
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
        }
        this.ctx.stroke();
    }

    drawDangerLine() {
        const y = DANGER_ROW * SCALE;
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(255, 75, 92, 0.55)';
        this.ctx.lineWidth = 1.5;
        this.ctx.setLineDash([8, 6]);
        this.ctx.beginPath();
        this.ctx.moveTo(0, y);
        this.ctx.lineTo(this.canvas.width, y);
        this.ctx.stroke();
        this.ctx.restore();
    }

    drawPieceOutline(matrix, startX, startY) {
        let color = '#ffffff';
        for (let r = 0; r < matrix.length; r++) {
            for (let c = 0; c < matrix[r].length; c++) {
                if (matrix[r][c] && PALETTES[matrix[r][c].colorId]) {
                    color = PALETTES[matrix[r][c].colorId][0];
                    break;
                }
            }
        }

        this.ctx.save();
        this.ctx.strokeStyle = color;
        this.ctx.globalAlpha = 0.5;
        this.ctx.lineWidth = 1.5;
        this.ctx.setLineDash([4, 3]);
        this.ctx.beginPath();

        for (let r = 0; r < matrix.length; r++) {
            for (let c = 0; c < matrix[r].length; c++) {
                if (!matrix[r][c]) continue;
                const px = (startX + c) * SCALE;
                const py = (startY + r) * SCALE;

                if (r === 0 || !matrix[r - 1][c]) {
                    this.ctx.moveTo(px, py);
                    this.ctx.lineTo(px + SCALE, py);
                }
                if (r === matrix.length - 1 || !matrix[r + 1][c]) {
                    this.ctx.moveTo(px, py + SCALE);
                    this.ctx.lineTo(px + SCALE, py + SCALE);
                }
                if (c === 0 || !matrix[r][c - 1]) {
                    this.ctx.moveTo(px, py);
                    this.ctx.lineTo(px, py + SCALE);
                }
                if (c === matrix[r].length - 1 || !matrix[r][c + 1]) {
                    this.ctx.moveTo(px + SCALE, py);
                    this.ctx.lineTo(px + SCALE, py + SCALE);
                }
            }
        }
        this.ctx.stroke();
        this.ctx.restore();
    }

    drawActivePiece(matrix, startX, startY) {
        for (let r = 0; r < matrix.length; r++) {
            for (let c = 0; c < matrix[r].length; c++) {
                const cell = matrix[r][c];
                if (!cell || !PALETTES[cell.colorId]) continue;
                const px = (startX + c) * SCALE;
                const py = (startY + r) * SCALE;

                this.ctx.fillStyle = PALETTES[cell.colorId][cell.shade];
                this.ctx.fillRect(px, py, SCALE, SCALE);

                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
                if (r === 0 || !matrix[r - 1][c]) this.ctx.fillRect(px, py, SCALE, 1.5);
                if (r === matrix.length - 1 || !matrix[r + 1][c]) this.ctx.fillRect(px, py + SCALE - 1.5, SCALE, 1.5);
                if (c === 0 || !matrix[r][c - 1]) this.ctx.fillRect(px, py, 1.5, SCALE);
                if (c === matrix[r].length - 1 || !matrix[r][c + 1]) this.ctx.fillRect(px + SCALE - 1.5, py, 1.5, SCALE);
            }
        }
    }

    renderNextPiece(nextPiece) {
        this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        if (!nextPiece) return;

        if (nextPiece.isBomb) {
            const size = 44;
            const ox = (this.nextCanvas.width - size) / 2;
            const oy = (this.nextCanvas.height - size) / 2 + 2;
            drawBomb(this.nextCtx, ox, oy, size);
            return;
        }

        const previewScale = 4;
        const m = nextPiece.matrix;
        const pieceW = m[0].length * previewScale;
        const pieceH = m.length * previewScale;
        const offsetX = Math.floor((this.nextCanvas.width - pieceW) / 2);
        const offsetY = Math.floor((this.nextCanvas.height - pieceH) / 2);

        for (let r = 0; r < m.length; r++) {
            for (let c = 0; c < m[r].length; c++) {
                const cell = m[r][c];
                if (cell && PALETTES[cell.colorId]) {
                    this.nextCtx.fillStyle = PALETTES[cell.colorId][cell.shade];
                    this.nextCtx.fillRect(
                        offsetX + c * previewScale,
                        offsetY + r * previewScale,
                        previewScale,
                        previewScale
                    );
                }
            }
        }
    }

    drawOverlay(title, subtitle) {
        this.ctx.fillStyle = 'rgba(14, 16, 23, 0.86)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 26px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(title, this.canvas.width / 2, this.canvas.height / 2 - 12);
        this.ctx.font = '15px sans-serif';
        this.ctx.fillStyle = '#f9d423';
        this.ctx.fillText(subtitle, this.canvas.width / 2, this.canvas.height / 2 + 22);
    }
}
