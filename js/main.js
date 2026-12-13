import { state } from './state.js';
import { createGrid } from './core/grid.js';
import { getGhostY } from './core/piece.js';
import { GameEngine } from './core/engine.js';
import { ParticleSystem } from './ui/particles.js';
import { Renderer } from './ui/renderer.js';
import { initBackground } from './ui/bg-particles.js';
import { setupSandbox } from './ui/sandbox-tools.js';
import { sound } from './audio/sound.js';
import { bindControls } from './input/controls.js';

const bgCanvas = document.getElementById('bg-canvas');
const gameCanvas = document.getElementById('game');
const nextCanvas = document.getElementById('next-piece');
const modeBtn = document.getElementById('mode-btn');

const renderBackground = initBackground(bgCanvas);
const renderer = new Renderer(gameCanvas, nextCanvas);
const particles = new ParticleSystem();

function updateModePanels() {
    const isSandbox = state.mode === 'sandbox';
    document.getElementById('arcade-left').classList.toggle('hidden', isSandbox);
    document.getElementById('arcade-rules').classList.toggle('hidden', isSandbox);
    document.getElementById('sandbox-left').classList.toggle('hidden', !isSandbox);

    document.getElementById('next-panel').classList.toggle('hidden', isSandbox);
    document.getElementById('stats-panel').classList.toggle('hidden', isSandbox);
    document.getElementById('sandbox-right').classList.toggle('hidden', !isSandbox);
    document.getElementById('mobile-controls').classList.toggle('hidden', isSandbox);

    gameCanvas.classList.toggle('sandbox-cursor', isSandbox);
}

const engine = new GameEngine(renderer, particles, updateModePanels);

const applySandboxBrush = setupSandbox(
    gameCanvas,
    () => engine.grid,
    () => { engine.grid = createGrid(); },
    state,
    { onBomb: (r, c, destroyed) => engine.triggerExplosionFX(r, c, destroyed) }
);

const heldKeys = bindControls({
    move: (dir) => engine.move(dir),
    softDrop: () => engine.softDrop(),
    hardDrop: () => engine.hardDrop(),
    rotate: () => engine.rotate(),
    togglePause: () => { if (!state.gameOver) state.paused = !state.paused; },
    toggleSound: () => sound.toggle(),
    restart: () => engine.init()
});

const MODES = [
    { id: 'classic', label: 'Режим: Классика' },
    { id: 'sprint', label: 'Режим: Спринт 2:00' },
    { id: 'sandbox', label: 'Режим: Песочница' }
];

modeBtn.addEventListener('click', () => {
    const idx = MODES.findIndex(m => m.id === state.mode);
    const next = MODES[(idx + 1) % MODES.length];
    state.mode = next.id;
    modeBtn.textContent = next.label;
    engine.init();
});

let lastTime = 0;

function loop(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;

    renderBackground();
    engine.update(deltaTime, heldKeys, applySandboxBrush);

    if (engine.nextPiece && engine.nextPiece.isBomb && state.mode !== 'sandbox') {
        renderer.renderNextPiece(engine.nextPiece);
    }

    const ghostY = engine.activePiece ? getGhostY(engine.grid, engine.activePiece) : 0;
    renderer.render(engine.grid, engine.activePiece, ghostY, particles, state, deltaTime);

    requestAnimationFrame(loop);
}

engine.init();
requestAnimationFrame(loop);
