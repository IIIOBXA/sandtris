import {
    BASE_DROP_INTERVAL,
    MIN_DROP_INTERVAL,
    MOVE_STEP,
    MOVE_REPEAT_MS,
    COMBO_WINDOW_MS
} from '../config.js';
import { state, resetState, addScore, syncHUD } from '../state.js';
import { createGrid, updateSand, detonateBomb, isOverflowed } from './grid.js';
import { createPiece, checkCollision, getGhostY, lockPiece, rotateMatrix } from './piece.js';
import { clearConnectedLines } from './matcher.js';
import { sound } from '../audio/sound.js';

export class GameEngine {
    constructor(renderer, particles, onModeUIUpdate) {
        this.renderer = renderer;
        this.particles = particles;
        this.onModeUIUpdate = onModeUIUpdate;

        this.grid = [];
        this.activePiece = null;
        this.nextPiece = null;
        this.dropCounter = 0;
        this.moveCounter = 0;
    }

    init() {
        this.grid = createGrid();
        resetState();
        this.onModeUIUpdate();

        if (state.mode !== 'sandbox') {
            this.nextPiece = createPiece();
            this.spawnNext();
        } else {
            this.activePiece = null;
        }
    }

    triggerExplosionFX(centerR, centerC, destroyed) {
        this.particles.spawnFromCleared(destroyed, true);
        this.particles.spawnShockwave(centerR, centerC, '#ff9966');
        this.particles.spawnFloatingText(centerR, centerC, 'BOOM!', '#ff6b35');
        this.renderer.triggerShake(7, 260);
        sound.playExplosion();
    }

    settleActivePiece() {
        if (this.activePiece.isBomb) {
            const half = Math.floor(this.activePiece.matrix.length / 2);
            const centerR = this.activePiece.y + half;
            const centerC = this.activePiece.x + half;
            const destroyed = detonateBomb(this.grid, centerR, centerC);
            this.triggerExplosionFX(centerR, centerC, destroyed);
        } else {
            lockPiece(this.grid, this.activePiece);
            sound.playLand();
        }
        this.spawnNext();
    }

    spawnNext() {
        this.activePiece = this.nextPiece || createPiece();
        this.nextPiece = createPiece();
        this.renderer.renderNextPiece(this.nextPiece);

        if (!this.activePiece.isBomb && checkCollision(this.grid, this.activePiece.x, this.activePiece.y, this.activePiece.matrix)) {
            state.gameOver = true;
            sound.playGameOver();
        }
    }

    move(dir) {
        if (state.mode === 'sandbox' || state.gameOver || state.paused || !this.activePiece) return;
        for (let s = MOVE_STEP; s >= 1; s--) {
            if (!checkCollision(this.grid, this.activePiece.x + dir * s, this.activePiece.y, this.activePiece.matrix)) {
                this.activePiece.x += dir * s;
                sound.playMove();
                break;
            }
        }
    }

    softDrop() {
        if (state.mode === 'sandbox' || state.gameOver || state.paused || !this.activePiece) return;
        if (!checkCollision(this.grid, this.activePiece.x, this.activePiece.y + 3, this.activePiece.matrix)) {
            this.activePiece.y += 3;
        } else if (!checkCollision(this.grid, this.activePiece.x, this.activePiece.y + 1, this.activePiece.matrix)) {
            this.activePiece.y += 1;
        } else {
            this.settleActivePiece();
        }
    }

    hardDrop() {
        if (state.mode === 'sandbox' || state.gameOver || state.paused || !this.activePiece) return;
        this.activePiece.y = getGhostY(this.grid, this.activePiece);
        this.settleActivePiece();
    }

    rotate() {
        if (state.mode === 'sandbox' || state.gameOver || state.paused || !this.activePiece || this.activePiece.isBomb) return;
        const rotated = rotateMatrix(this.activePiece.matrix);
        if (!checkCollision(this.grid, this.activePiece.x, this.activePiece.y, rotated)) {
            this.activePiece.matrix = rotated;
            sound.playRotate();
        }
    }

    update(deltaTime, heldKeys, applySandboxBrush) {
        if (state.gameOver || state.paused) return;

        if (state.mode === 'sandbox') {
            applySandboxBrush();
            updateSand(this.grid);
            this.particles.update();
            return;
        }

        if (state.mode === 'sprint') {
            state.timeLeft -= deltaTime / 1000;
            syncHUD();
            if (state.timeLeft <= 0) {
                state.timeLeft = 0;
                state.timeUp = true;
                state.gameOver = true;
                sound.playGameOver();
                return;
            }
        }

        if (state.comboTimer > 0) {
            state.comboTimer -= deltaTime;
            if (state.comboTimer <= 0) state.combo = 0;
        }

        if (this.activePiece && this.activePiece.isBomb) {
            const sparkC = this.activePiece.x + Math.floor(this.activePiece.matrix[0].length / 2);
            this.particles.spawnBombSparks(this.activePiece.y, sparkC);
        }

        updateSand(this.grid);
        this.particles.update();

        this.moveCounter += deltaTime;
        if (this.moveCounter >= MOVE_REPEAT_MS) {
            if (heldKeys.ArrowLeft) this.move(-1);
            if (heldKeys.ArrowRight) this.move(1);
            if (heldKeys.ArrowDown) this.softDrop();
            this.moveCounter = 0;
        }

        const { earnedScore, clearedCells, center, clearedColorId } = clearConnectedLines(this.grid);
        if (earnedScore > 0) {
            state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
            state.comboTimer = COMBO_WINDOW_MS;

            const totalPoints = earnedScore * state.combo;
            addScore(totalPoints, state.combo);

            this.renderer.triggerBorderFlash(clearedColorId);
            this.particles.spawnFromCleared(clearedCells, false);
            if (center) {
                this.particles.spawnShockwave(center.r, center.c, '#4facfe');
                const label = state.combo > 1 ? `+${totalPoints} COMBO x${state.combo}!` : `+${totalPoints}`;
                this.particles.spawnFloatingText(center.r, center.c, label);
            }

            if (state.combo > 1) this.renderer.triggerShake(4, 150);
            sound.playClear(state.combo);
        }

        if (isOverflowed(this.grid)) {
            state.gameOver = true;
            sound.playGameOver();
        }

        const dropInterval = Math.max(MIN_DROP_INTERVAL, BASE_DROP_INTERVAL - (state.level - 1) * 2);
        this.dropCounter += deltaTime;
        if (this.dropCounter > dropInterval) {
            if (!checkCollision(this.grid, this.activePiece.x, this.activePiece.y + 1, this.activePiece.matrix)) {
                this.activePiece.y++;
            } else {
                this.settleActivePiece();
            }
            this.dropCounter = 0;
        }
    }
}
