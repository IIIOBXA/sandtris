export const SCALE = 6;
export const COLS = 64;
export const ROWS = 100;
export const BLOCK_SIZE = 5;
export const DANGER_ROW = 16;

export const MOVE_STEP = 2;
export const MOVE_REPEAT_MS = 45;

export const LEVEL_STEP_SCORE = 500;
export const BASE_DROP_INTERVAL = 32;
export const MIN_DROP_INTERVAL = 9;

export const SPRINT_DURATION_SEC = 120;
export const COMBO_WINDOW_MS = 1800;
export const BOMB_CHANCE = 0.11;
export const BOMB_RADIUS = 11;

export const GAME_COLORS_COUNT = 4; // В режиме тетриса используются первые 4 цвета

export const PALETTES = [
    null,
    // Ряд 1: Основные игровые цвета
    ['#ff4b5c', '#e03e4e', '#ff7582'], // 1: Алый
    ['#38b6ff', '#2596d9', '#66c7ff'], // 2: Небесно-синий
    ['#ffcf24', '#e0b214', '#ffe066'], // 3: Солнечно-жёлтый
    ['#3be875', '#28c75e', '#6bf599'], // 4: Изумрудный
    // Ряд 2: Тёплые оттенки для закатов и дюн
    ['#ff7b3a', '#e06224', '#ff9c6b'], // 5: Мандариновый
    ['#ff5e99', '#de437c', '#ff8ab5'], // 6: Малиново-розовый
    ['#e6b87d', '#c99b61', '#f5cfa0'], // 7: Натуральный песок (охра)
    ['#8d5b4c', '#704437', '#a87465'], // 8: Терракотовый / Коричневый
    // Ряд 3: Холодные оттенки для неба, моря и космоса
    ['#1d3557', '#142640', '#2b4c7a'], // 9: Глубокий ночной синий
    ['#00b4d8', '#0096b5', '#33c9e8'], // 10: Бирюзовый
    ['#9b5de5', '#7f42c9', '#b580f2'], // 11: Аметистовый
    ['#52b788', '#3d996e', '#74cf9f'], // 12: Хвойный
    // Ряд 4: Контрастные оттенки
    ['#f8f9fa', '#dee2e6', '#ffffff'], // 13: Белый кварц
    ['#adb5bd', '#8d959e', '#ced4da'], // 14: Светло-серый
    ['#495057', '#343a40', '#6c757d'], // 15: Графитовый
    ['#1c1e26', '#121318', '#2a2d38']  // 16: Угольно-чёрный
];

export const STONE_PALETTE = ['#6c757d', '#5a6268', '#868e96'];

export const SHAPES = [
    [[1, 1, 1, 1]],
    [[1, 1], [1, 1]],
    [[0, 1, 0], [1, 1, 1]],
    [[1, 0, 0], [1, 1, 1]],
    [[0, 0, 1], [1, 1, 1]],
    [[0, 1, 1], [1, 1, 0]],
    [[1, 1, 0], [0, 1, 1]]
];
