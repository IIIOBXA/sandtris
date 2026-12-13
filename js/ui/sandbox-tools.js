import { SCALE, COLS, ROWS, PALETTES } from '../config.js';
import { detonateBomb } from '../core/grid.js';

export function setupSandbox(canvas, getGrid, resetGrid, state, effects) {
    const paletteEl = document.getElementById('color-palette');
    const sandCountEl = document.getElementById('sand-count');
    const saveBtn = document.getElementById('save-art-btn');
    const brushBtns = document.querySelectorAll('.brush-btn');
    const toolBtns = document.querySelectorAll('.tool-btn');
    const presetBtns = document.querySelectorAll('.preset-btn');

    let selectedColor = 3;
    let brushRadius = 2;
    let tool = 'sand'; // 'sand' | 'stone' | 'rainbow' | 'picker' | 'eraser' | 'bomb'
    let rainbowHueIndex = 1;
    let isDrawing = false;
    let pointerPos = { r: 0, c: 0 };

    // Генерация 16 кнопок палитры
    const swatches = [];
    for (let i = 1; i < PALETTES.length; i++) {
        const swatch = document.createElement('button');
        swatch.className = 'swatch' + (i === selectedColor ? ' active' : '');
        swatch.style.backgroundColor = PALETTES[i][0];
        swatch.addEventListener('click', () => {
            selectColor(i);
            selectTool('sand');
        });
        paletteEl.appendChild(swatch);
        swatches[i] = swatch;
    }

    function selectColor(colorId) {
        selectedColor = colorId;
        swatches.forEach(s => s && s.classList.remove('active'));
        if (swatches[colorId]) swatches[colorId].classList.add('active');
    }

    function selectTool(newTool) {
        tool = newTool;
        toolBtns.forEach(b => b.classList.toggle('active', b.dataset.tool === tool));
    }

    brushBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            brushBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            brushRadius = parseInt(btn.dataset.size, 10);
        });
    });

    toolBtns.forEach(btn => {
        btn.addEventListener('click', () => selectTool(btn.dataset.tool));
    });

    // Готовые шаблоны сцен
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            resetGrid();
            loadPreset(getGrid(), btn.dataset.preset);
        });
    });

    saveBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = `sand-art-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    });

    function updatePointer(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        pointerPos.c = Math.floor((clientX - rect.left) / SCALE);
        pointerPos.r = Math.floor((clientY - rect.top) / SCALE);
    }

    function applyBrush() {
        if (state.mode !== 'sandbox') return;
        const grid = getGrid();

        // Раз в несколько кадров обновляем счётчик песчинок
        if (Math.random() < 0.25) {
            let count = 0;
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    if (grid[r][c]) count++;
                }
            }
            sandCountEl.textContent = count;
        }

        if (!isDrawing) return;
        const { r: cr, c: cc } = pointerPos;

        if (tool === 'picker') {
            if (cr >= 0 && cr < ROWS && cc >= 0 && cc < COLS) {
                const cell = grid[cr][cc];
                if (cell && !cell.isStone && cell.colorId) {
                    selectColor(cell.colorId);
                    selectTool('sand');
                }
            }
            isDrawing = false;
            return;
        }

        if (tool === 'bomb') {
            const destroyed = detonateBomb(grid, cr, cc);
            effects.onBomb(cr, cc, destroyed);
            isDrawing = false;
            return;
        }

        if (tool === 'rainbow') {
            rainbowHueIndex = (rainbowHueIndex % 12) + 1;
        }

        for (let dr = -brushRadius; dr <= brushRadius; dr++) {
            for (let dc = -brushRadius; dc <= brushRadius; dc++) {
                if (dr * dr + dc * dc > brushRadius * brushRadius) continue;
                const nr = cr + dr;
                const nc = cc + dc;
                if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;

                if (tool === 'eraser') {
                    grid[nr][nc] = null;
                } else if (tool === 'stone') {
                    grid[nr][nc] = { isStone: true, shade: Math.floor(Math.random() * 3) };
                } else if (grid[nr][nc] === null && Math.random() < 0.78) {
                    const colorToUse = tool === 'rainbow' ? rainbowHueIndex : selectedColor;
                    grid[nr][nc] = {
                        colorId: colorToUse,
                        shade: Math.floor(Math.random() * 3)
                    };
                }
            }
        }
    }

    canvas.addEventListener('mousedown', (e) => {
        if (state.mode !== 'sandbox') return;
        isDrawing = true;
        updatePointer(e.clientX, e.clientY);
        applyBrush();
    });

    window.addEventListener('mousemove', (e) => {
        if (isDrawing) updatePointer(e.clientX, e.clientY);
    });

    window.addEventListener('mouseup', () => {
        isDrawing = false;
    });

    canvas.addEventListener('touchstart', (e) => {
        if (state.mode !== 'sandbox') return;
        e.preventDefault();
        isDrawing = true;
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        applyBrush();
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        if (state.mode !== 'sandbox' || !isDrawing) return;
        e.preventDefault();
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });

    window.addEventListener('touchend', () => {
        isDrawing = false;
    });

    return applyBrush;
}

function loadPreset(grid, type) {
    if (type === 'dunes') {
        // Каменная чаша снизу и слои заката
        const layers = [
            { rStart: 85, rEnd: 99, color: 8 },
            { rStart: 70, rEnd: 84, color: 7 },
            { rStart: 55, rEnd: 69, color: 5 },
            { rStart: 42, rEnd: 54, color: 3 },
            { rStart: 30, rEnd: 41, color: 1 }
        ];
        for (const l of layers) {
            for (let r = l.rStart; r <= l.rEnd; r++) {
                for (let c = 0; c < COLS; c++) {
                    const wave = Math.sin(c * 0.12 + l.color) * 3;
                    if (r + wave >= l.rStart) {
                        grid[r][c] = { colorId: l.color, shade: Math.floor(Math.random() * 3) };
                    }
                }
            }
        }
    } else if (type === 'mountains') {
        // Каменные горные хребты и бирюзовое озеро
        for (let c = 0; c < COLS; c++) {
            const h = Math.floor(55 + Math.sin(c * 0.15) * 14 + Math.cos(c * 0.07) * 10);
            for (let r = h; r < ROWS; r++) {
                grid[r][c] = { isStone: true, shade: Math.floor(Math.random() * 3) };
            }
            for (let r = 25; r < h - 4; r++) {
                if (Math.random() < 0.65) {
                    grid[r][c] = { colorId: r < 40 ? 13 : 10, shade: Math.floor(Math.random() * 3) };
                }
            }
        }
    } else if (type === 'waves') {
        for (let band = 0; band < 8; band++) {
            const colorId = (band % 12) + 1;
            const rTop = 20 + band * 9;
            for (let r = rTop; r < rTop + 8; r++) {
                for (let c = 0; c < COLS; c++) {
                    grid[r][c] = { colorId, shade: Math.floor(Math.random() * 3) };
                }
            }
        }
    }
}
