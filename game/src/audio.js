// SoundBank — every sound in Ember Clash is synthesized with Web Audio.
// No audio files are loaded: each method plays one short oscillator
// envelope, and unlock() creates the AudioContext on the first user gesture.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined && slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  swing() {
    this.tone(320, 0.08, 'square', 0.08, 140);
  }

  hit() {
    this.tone(180, 0.12, 'sawtooth', 0.16, 60);
    this.tone(90, 0.1, 'square', 0.12, 40);
  }

  block() {
    this.tone(520, 0.06, 'triangle', 0.1, 380);
  }

  bolt() {
    this.tone(880, 0.18, 'sine', 0.1, 220);
  }

  ko() {
    this.tone(220, 0.5, 'sawtooth', 0.18, 40);
    this.tone(110, 0.6, 'square', 0.12, 30);
  }

  round() {
    this.tone(440, 0.12, 'triangle', 0.14);
    setTimeout(() => this.tone(660, 0.18, 'triangle', 0.14), 120);
  }

  win() {
    const notes = [523, 659, 784];
    notes.forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.22, 'triangle', 0.14), i * 140);
    });
  }

  clash() {
    // Two detuned squares sliding down: the ring of two bolts colliding.
    this.tone(1180, 0.1, 'square', 0.12, 700);
    this.tone(1240, 0.1, 'square', 0.12, 700);
  }

  super() {
    // The super-move fanfare: a loud rising sweep, square over sawtooth.
    this.tone(220, 0.25, 'square', 0.16, 880);
    this.tone(110, 0.3, 'sawtooth', 0.12, 440);
  }
}
