import { ROWS, COLS } from '../config.js';

export function clearConnectedLines(grid) {
    const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const clearedCells = [];
    let earnedScore = 0;
    let sumR = 0;
    let sumC = 0;
    let clearedColorId = 1;

    // Сбрасываем подсветку перед новым проходом
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (grid[r][c]) grid[r][c].highlight = false;
        }
    }

    // Проверяем все кластеры, начинающиеся у левой или правой стенки
    const startCols = [0, COLS - 1];

    for (const startC of startCols) {
        for (let startR = 0; startR < ROWS; startR++) {
            const startCell = grid[startR][startC];
            if (!startCell || visited[startR][startC]) continue;

            const targetColor = startCell.colorId;
            const queue = [[startR, startC]];
            const cluster = [];
            let minC = startC;
            let maxC = startC;

            visited[startR][startC] = true;

            while (queue.length > 0) {
                const [r, c] = queue.shift();
                cluster.push([r, c]);

                if (c < minC) minC = c;
                if (c > maxC) maxC = c;

                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        const nr = r + dr;
                        const nc = c + dc;
                        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !visited[nr][nc]) {
                            const neighbor = grid[nr][nc];
                            if (neighbor && neighbor.colorId === targetColor) {
                                visited[nr][nc] = true;
                                queue.push([nr, nc]);
                            }
                        }
                    }
                }
            }

            // Если дотянулись от левой стенки до правой — сжигаем!
            if (minC === 0 && maxC === COLS - 1) {
                clearedColorId = targetColor;
                for (const [r, c] of cluster) {
                    clearedCells.push({ r, c, cell: grid[r][c] });
                    sumR += r;
                    sumC += c;
                    grid[r][c] = null;
                }
                earnedScore += Math.floor(cluster.length / 2);
            } else if (maxC - minC >= Math.floor(COLS * 0.55)) {
                // Если жила уже прошла больше 55% поля — подсвечиваем её!
                for (const [r, c] of cluster) {
                    if (grid[r][c]) grid[r][c].highlight = true;
                }
            }
        }
    }

    const center = clearedCells.length > 0
        ? { r: Math.floor(sumR / clearedCells.length), c: Math.floor(sumC / clearedCells.length) }
        : null;

    return { earnedScore, clearedCells, center, clearedColorId };
}
