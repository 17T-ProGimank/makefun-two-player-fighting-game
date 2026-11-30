// input.js — two-player keyboard input for Ember Clash round 2.
// Same key map as round 1.

export const PLAYER_KEYS = {
  p1: {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    block: 'KeyS',
    jab: 'KeyF',
    kick: 'KeyG',
    heavy: 'KeyH',
    bolt: 'KeyJ',
  },
  p2: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    block: 'ArrowDown',
    jab: 'Comma',
    kick: 'Period',
    heavy: 'Slash',
    bolt: 'ShiftRight',
  },
};

export class Keyboard {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.clicked = null;
    this._canvas = null;
    this._onKeyDown = (e) => this.onKeyDown(e);
    this._onKeyUp = (e) => this.onKeyUp(e);
    this._onBlur = () => this.onBlur();
    this._onClick = (e) => this.onClick(e);
  }

  onKeyDown(e) {
    if (e.code.startsWith('Arrow') || e.code === 'Space') {
      e.preventDefault();
    }
    if (!e.repeat) this.pressed.add(e.code);
    this.held.add(e.code);
  }

  onKeyUp(e) {
    this.held.delete(e.code);
  }

  onBlur() {
    this.held.clear();
    this.pressed.clear();
  }

  onClick(e) {
    const canvas = this._canvas;
    if (!canvas) {
      this.clicked = null;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    this.clicked = { x, y };
  }

  attach(canvas) {
    this._canvas = canvas;
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    canvas.addEventListener('click', this._onClick);
  }

  readPlayer(player) {
    const keys = PLAYER_KEYS[player];
    return {
      left: this.held.has(keys.left),
      right: this.held.has(keys.right),
      jump: this.pressed.has(keys.jump),
      block: this.held.has(keys.block),
      jab: this.pressed.has(keys.jab),
      kick: this.pressed.has(keys.kick),
      heavy: this.pressed.has(keys.heavy),
      bolt: this.pressed.has(keys.bolt),
    };
  }

  get enterPressed() {
    return this.pressed.has('Enter') || this.pressed.has('Space');
  }

  get leftPressed() {
    return this.pressed.has('ArrowLeft') || this.pressed.has('KeyA');
  }

  get rightPressed() {
    return this.pressed.has('ArrowRight') || this.pressed.has('KeyD');
  }

  get onePressed() {
    return this.pressed.has('Digit1');
  }

  get twoPressed() {
    return this.pressed.has('Digit2');
  }

  endFrame() {
    this.pressed.clear();
    this.clicked = null;
  }
}
