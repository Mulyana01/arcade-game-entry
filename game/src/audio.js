// Lumen Rush — tiny WebAudio synth. No audio files: every sound is an
// oscillator envelope built at play time, so the game stays fully offline.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  // Browsers only allow audio after a user gesture; call from one.
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Audio is decoration; never let it break the game.
    }
  }

  // Collect ping climbs with the combo, so long streaks sound rewarding.
  collect(combo) {
    const base = 520 * Math.pow(1.059, Math.min(combo, 24));
    this.tone(base, 0.12, 'sine', 0.16);
    this.tone(base * 2, 0.08, 'triangle', 0.06);
  }

  golden() {
    this.tone(660, 0.1, 'sine', 0.16);
    this.tone(880, 0.14, 'sine', 0.16, 1320);
  }

  hit() {
    this.tone(160, 0.28, 'sawtooth', 0.2, 55);
    this.tone(90, 0.2, 'square', 0.1, 40);
  }

  dash() {
    this.tone(300, 0.16, 'sine', 0.1, 900);
  }

  waveClear() {
    [523, 659, 784].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.16, 'triangle', 0.14), i * 70);
    });
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.3, 'triangle', 0.14), i * 140);
    });
  }
}
