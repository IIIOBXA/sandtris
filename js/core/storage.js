const STORAGE_KEY = 'sandtris_best_score_v1';

export function getBestScore() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? parseInt(saved, 10) : 0;
}

export function saveBestScore(score) {
    const currentBest = getBestScore();
    if (score > currentBest) {
        localStorage.setItem(STORAGE_KEY, String(score));
        return score;
    }
    return currentBest;
}
