// Ember Clash — tiny synthesized sound effects with the Web Audio API.
// No audio files: every sound is an oscillator burst, so the game loads
// nothing over the network. Audio starts only after the first user gesture.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  swing() { this.tone(320, 0.08, 'square', 0.08, 140); }
  hit() { this.tone(180, 0.12, 'sawtooth', 0.16, 60); this.tone(90, 0.1, 'square', 0.12, 40); }
  block() { this.tone(520, 0.06, 'triangle', 0.1, 380); }
  bolt() { this.tone(880, 0.18, 'sine', 0.1, 220); }
  ko() { this.tone(220, 0.5, 'sawtooth', 0.18, 40); this.tone(110, 0.6, 'square', 0.12, 30); }
  round() { this.tone(440, 0.12, 'triangle', 0.14); setTimeout(() => this.tone(660, 0.18, 'triangle', 0.14), 120); }
  win() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.14), i * 140)); }
}
