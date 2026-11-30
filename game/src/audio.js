// SoundBank — synthesized Web Audio effects for Ember Clash.
// No audio files: every sound is an oscillator (or two) through a gain
// envelope. The context is created lazily by unlock(), so the game can
// construct a SoundBank before the player has interacted with the page.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  // Create (or resume) the AudioContext. Call from a user gesture so the
  // browser allows playback; safe to call more than once.
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play one oscillator tone with an exponential decay envelope.
  // freq slides to slideTo (when given) over the tone's duration.
  // No-op until unlock() has created a context, or while muted.
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  // Whoosh of a swing: a short falling square wave.
  swing() {
    this.tone(320, 0.08, 'square', 0.08, 140);
  }

  // A landed hit: a low sawtooth thud layered with a square punch.
  hit() {
    this.tone(180, 0.12, 'sawtooth', 0.16, 60);
    this.tone(90, 0.1, 'square', 0.12, 40);
  }

  // A blocked hit: a short metallic triangle ping.
  block() {
    this.tone(520, 0.06, 'triangle', 0.1, 380);
  }

  // A projectile launch: a sine sweep falling from high to low.
  bolt() {
    this.tone(880, 0.18, 'sine', 0.1, 220);
  }

  // A knockout: a long falling sawtooth plus a deep square boom.
  ko() {
    this.tone(220, 0.5, 'sawtooth', 0.18, 40);
    this.tone(110, 0.6, 'square', 0.12, 30);
  }

  // A round call: two rising triangle notes, 440 then 660.
  round() {
    this.tone(440, 0.12, 'triangle', 0.14);
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const at = ctx.currentTime + 0.12;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, at);
    gain.gain.setValueAtTime(0.14, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.18);
  }

  // A win fanfare: three triangle notes (523, 659, 784) staggered by 140ms.
  win() {
    const notes = [523, 659, 784];
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    notes.forEach((freq, i) => {
      const at = ctx.currentTime + i * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, at);
      gain.gain.setValueAtTime(0.14, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.22);
    });
  }

  // A projectile clash: two detuned square tones (1180 and 1240 Hz)
  // sliding down toward ~700 Hz, like metal striking metal.
  clash() {
    this.tone(1180, 0.1, 'square', 0.12, 700);
    this.tone(1240, 0.1, 'square', 0.12, 700);
  }
}
