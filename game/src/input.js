// input.js — two-player keyboard map and press/hold/click tracking for
// Ember Clash (round 3). Movement and block read the held keys; attacks and
// jump read the pressed set, so they are true only on the press frame.
// Digit3..Digit6 select a stage on the title screen, Digit7..Digit9 select
// CPU difficulty. DOM-free except for the listeners attached in attach().

export const PLAYER_KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', kick: 'KeyG', heavy: 'KeyH', bolt: 'KeyJ' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'Comma', kick: 'Period', heavy: 'Slash', bolt: 'ShiftRight' },
};

const PREVENT_DEFAULT_CODES = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']);

export class Keyboard {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.clicked = null;
  }

  onKeyDown(e) {
    if (PREVENT_DEFAULT_CODES.has(e.code)) e.preventDefault();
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

  onClick(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    this.clicked = { x, y };
  }

  attach(canvas) {
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));
    window.addEventListener('blur', () => this.onBlur());
    canvas.addEventListener('click', (e) => this.onClick(e, canvas));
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

  get threePressed() {
    return this.pressed.has('Digit3');
  }

  get fourPressed() {
    return this.pressed.has('Digit4');
  }

  get fivePressed() {
    return this.pressed.has('Digit5');
  }

  get sixPressed() {
    return this.pressed.has('Digit6');
  }

  get sevenPressed() {
    return this.pressed.has('Digit7');
  }

  get eightPressed() {
    return this.pressed.has('Digit8');
  }

  get ninePressed() {
    return this.pressed.has('Digit9');
  }

  endFrame() {
    this.pressed.clear();
    this.clicked = null;
  }
}
