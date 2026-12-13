import { ROWS, COLS, DANGER_ROW, BOMB_RADIUS } from '../config.js';

export function createGrid() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

export function updateSand(grid) {
    for (let r = ROWS - 2; r >= 0; r--) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        const startC = dir === 1 ? 0 : COLS - 1;

        for (let i = 0; i < COLS; i++) {
            const c = startC + i * dir;
            const cell = grid[r][c];
            // Камень не падает и не осыпается
            if (!cell || cell.isStone) continue;

            if (grid[r + 1][c] === null) {
                cell.settled = 0;
                if (r + 2 < ROWS && grid[r + 2][c] === null && cell.falling) {
                    grid[r + 2][c] = cell;
                    grid[r][c] = null;
                } else {
                    cell.falling = true;
                    grid[r + 1][c] = cell;
                    grid[r][c] = null;
                }
                continue;
            }

            const wasFalling = cell.falling;
            cell.falling = false;

            if (cell.settled > 7) continue;

            const leftFree = c > 0 && grid[r + 1][c - 1] === null && grid[r][c - 1] === null;
            const rightFree = c < COLS - 1 && grid[r + 1][c + 1] === null && grid[r][c + 1] === null;

            if (!leftFree && !rightFree) {
                cell.settled = (cell.settled || 0) + 1;
                continue;
            }

            const steepLeft = leftFree && r + 2 < ROWS && grid[r + 2][c - 1] === null;
            const steepRight = rightFree && r + 2 < ROWS && grid[r + 2][c + 1] === null;

            const slideChance = (wasFalling || steepLeft || steepRight) ? 0.92 : 0.45;
            if (Math.random() > slideChance) {
                cell.settled = (cell.settled || 0) + 1;
                continue;
            }

            if (leftFree && rightFree) {
                const targetC = steepLeft && !steepRight ? c - 1 :
                                steepRight && !steepLeft ? c + 1 :
                                (Math.random() < 0.5 ? c - 1 : c + 1);
                grid[r + 1][targetC] = cell;
                grid[r][c] = null;
                cell.settled = 0;
            } else if (leftFree) {
                grid[r + 1][c - 1] = cell;
                grid[r][c] = null;
                cell.settled = 0;
            } else if (rightFree) {
                grid[r + 1][c + 1] = cell;
                grid[r][c] = null;
                cell.settled = 0;
            }
        }
    }
}

export function detonateBomb(grid, centerR, centerC) {
    const destroyed = [];
    const rMin = Math.max(0, centerR - BOMB_RADIUS);
    const rMax = Math.min(ROWS - 1, centerR + BOMB_RADIUS);
    const cMin = Math.max(0, centerC - BOMB_RADIUS);
    const cMax = Math.min(COLS - 1, centerC + BOMB_RADIUS);

    for (let r = rMin; r <= rMax; r++) {
        for (let c = cMin; c <= cMax; c++) {
            const dist = Math.hypot(r - centerR, c - centerC);
            if (dist <= BOMB_RADIUS && grid[r][c]) {
                destroyed.push({ r, c, cell: grid[r][c] });
                grid[r][c] = null;
            }
        }
    }

    for (let r = Math.max(0, rMin - 20); r <= rMax; r++) {
        for (let c = Math.max(0, cMin - 4); c <= Math.min(COLS - 1, cMax + 4); c++) {
            if (grid[r][c] && !grid[r][c].isStone) {
                grid[r][c].settled = 0;
            }
        }
    }

    return destroyed;
}

export function isOverflowed(grid) {
    for (let r = 0; r < DANGER_ROW; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = grid[r][c];
            if (cell && !cell.falling && cell.settled > 3) {
                return true;
            }
        }
    }
    return false;
}
