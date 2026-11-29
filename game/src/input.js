// Ember Clash — keyboard input for both players on one keyboard.
// Held keys live in `held`; attack keys fire once per press through `pressed`,
// which the game loop consumes and clears each frame. Mouse clicks on the
// canvas are reported as `clicked` with coordinates for menu buttons.

export const PLAYER_KEYS = {
  p1: {
    left: ['KeyA'],
    right: ['KeyD'],
    jump: ['KeyW'],
    block: ['KeyS'],
    jab: ['KeyF'],
    kick: ['KeyG'],
    heavy: ['KeyH'],
    bolt: ['KeyJ'],
  },
  p2: {
    left: ['ArrowLeft'],
    right: ['ArrowRight'],
    jump: ['ArrowUp'],
    block: ['ArrowDown'],
    jab: ['Comma'],
    kick: ['Period'],
    heavy: ['Slash'],
    bolt: ['ShiftRight'],
  },
};

export class Keyboard {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.clicked = null; // { x, y } in canvas pixels, consumed by the loop
    this.onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
    };
    this.onKeyUp = (e) => this.held.delete(e.code);
    this.onBlur = () => {
      this.held.clear();
      this.pressed.clear();
    };
    this.onClick = (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      this.clicked = {
        x: ((e.clientX - rect.left) / rect.width) * 1280,
        y: ((e.clientY - rect.top) / rect.height) * 720,
      };
    };
  }

  attach(canvas) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    canvas.addEventListener('click', this.onClick);
  }

  // Per-player input snapshot for this frame. Attack fields are true only on
  // the frame the key went down, so one press is one attack.
  readPlayer(player) {
    const map = PLAYER_KEYS[player];
    const any = (codes) => codes.some((c) => this.held.has(c));
    const anyPressed = (codes) => codes.some((c) => this.pressed.has(c));
    return {
      left: any(map.left),
      right: any(map.right),
      jump: anyPressed(map.jump),
      block: any(map.block),
      jab: anyPressed(map.jab),
      kick: anyPressed(map.kick),
      heavy: anyPressed(map.heavy),
      bolt: anyPressed(map.bolt),
    };
  }

  get enterPressed() {
    return this.pressed.has('Enter') || this.pressed.has('Space');
  }

  endFrame() {
    this.pressed.clear();
    this.clicked = null;
  }
}
