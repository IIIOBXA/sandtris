import { SPRINT_DURATION_SEC, LEVEL_STEP_SCORE } from './config.js';
import { getBestScore, saveBestScore } from './core/storage.js';

const scoreEl = document.getElementById('score');
const bestScoreEl = document.getElementById('best-score');
const levelEl = document.getElementById('level');
const linesEl = document.getElementById('lines-count');
const levelBarEl = document.getElementById('level-bar');
const maxComboEl = document.getElementById('max-combo');
const timerBox = document.getElementById('timer-box');
const timerEl = document.getElementById('timer');

export const state = {
    mode: 'classic',
    timeLeft: SPRINT_DURATION_SEC,
    score: 0,
    bestScore: getBestScore(),
    level: 1,
    linesCleared: 0,
    combo: 0,
    maxCombo: 1,
    comboTimer: 0,
    gameOver: false,
    timeUp: false,
    paused: false
};

export function formatTime(seconds) {
    const sec = Math.max(0, Math.ceil(seconds));
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

export function resetState() {
    state.score = 0;
    state.level = 1;
    state.linesCleared = 0;
    state.combo = 0;
    state.maxCombo = 1;
    state.comboTimer = 0;
    state.timeLeft = SPRINT_DURATION_SEC;
    state.gameOver = false;
    state.timeUp = false;
    state.paused = false;

    if (state.mode === 'sprint') {
        timerBox.classList.remove('hidden');
    } else {
        timerBox.classList.add('hidden');
    }
    syncHUD();
}

export function addScore(points, comboCount = 1) {
    state.score += points;
    state.linesCleared += 1;
    if (comboCount > state.maxCombo) {
        state.maxCombo = comboCount;
    }
    state.bestScore = saveBestScore(state.score);
    state.level = Math.floor(state.score / LEVEL_STEP_SCORE) + 1;
    syncHUD();
}

export function syncHUD() {
    scoreEl.textContent = state.score;
    bestScoreEl.textContent = state.bestScore;
    levelEl.textContent = state.level;
    linesEl.textContent = `Линий: ${state.linesCleared}`;
    maxComboEl.textContent = `x${state.maxCombo}`;
    timerEl.textContent = formatTime(state.timeLeft);

    const progress = ((state.score % LEVEL_STEP_SCORE) / LEVEL_STEP_SCORE) * 100;
    levelBarEl.style.width = `${progress}%`;
}
