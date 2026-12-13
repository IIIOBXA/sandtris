import { COLS, ROWS, BLOCK_SIZE, SHAPES, GAME_COLORS_COUNT, BOMB_CHANCE } from '../config.js';

export function createPiece() {
    if (Math.random() < BOMB_CHANCE) {
        const size = 6;
        const center = (size - 1) / 2;
        const matrix = [];

        for (let r = 0; r < size; r++) {
            const row = [];
            for (let c = 0; c < size; c++) {
                const dist = Math.hypot(r - center, c - center);
                row.push(dist <= size / 2 ? { isBombCell: true } : null);
            }
            matrix.push(row);
        }

        return {
            x: Math.floor((COLS - size) / 2),
            y: 0,
            isBomb: true,
            matrix
        };
    }

    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const colorId = Math.floor(Math.random() * GAME_COLORS_COUNT) + 1;
    const rowsCount = shape.length * BLOCK_SIZE;
    const colsCount = shape[0].length * BLOCK_SIZE;
    const matrix = [];

    for (let r = 0; r < rowsCount; r++) {
        const row = [];
        for (let c = 0; c < colsCount; c++) {
            const sr = Math.floor(r / BLOCK_SIZE);
            const sc = Math.floor(c / BLOCK_SIZE);
            if (shape[sr][sc]) {
                row.push({ colorId, shade: Math.floor(Math.random() * 3) });
            } else {
                row.push(null);
            }
        }
        matrix.push(row);
    }

    return {
        x: Math.floor((COLS - colsCount) / 2),
        y: 0,
        isBomb: false,
        matrix
    };
}

export function checkCollision(grid, nx, ny, matrix) {
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (!matrix[r][c]) continue;
            const gx = nx + c;
            const gy = ny + r;
            if (gx < 0 || gx >= COLS || gy >= ROWS) return true;
            if (gy >= 0 && grid[gy][gx] !== null) return true;
        }
    }
    return false;
}

export function getGhostY(grid, piece) {
    let ghostY = piece.y;
    while (!checkCollision(grid, piece.x, ghostY + 1, piece.matrix)) {
        ghostY++;
    }
    return ghostY;
}

export function lockPiece(grid, piece) {
    const { x, y, matrix } = piece;
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] && y + r >= 0 && y + r < ROWS) {
                grid[y + r][x + c] = matrix[r][c];
            }
        }
    }
}

export function rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const rotated = Array.from({ length: cols }, () => Array(rows).fill(null));

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            rotated[c][rows - 1 - r] = matrix[r][c];
        }
    }
    return rotated;
}

