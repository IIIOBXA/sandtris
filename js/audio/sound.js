class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    playTone(freq, type, duration, vol = 0.08, endFreq = null) {
        if (!this.enabled) return;
        this.init();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        if (endFreq) {
            osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + duration);
        }

        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playMove() {
        this.playTone(220, 'triangle', 0.04, 0.04);
    }

    playRotate() {
        this.playTone(360, 'sine', 0.07, 0.06, 520);
    }

    playLand() {
        this.playTone(130, 'triangle', 0.09, 0.08, 60);
    }

    playClear(combo = 1) {
        const mult = Math.min(2.0, 1 + (combo - 1) * 0.2);
        this.playTone(440 * mult, 'sine', 0.12, 0.09, 880 * mult);
        setTimeout(() => this.playTone(660 * mult, 'sine', 0.18, 0.09, 1100 * mult), 75);
    }

    playExplosion() {
        this.playTone(150, 'sawtooth', 0.35, 0.14, 32);
        this.playTone(90, 'square', 0.28, 0.12, 25);
    }

    playGameOver() {
        this.playTone(300, 'sawtooth', 0.4, 0.08, 70);
    }
}

export const sound = new SoundEngine();
