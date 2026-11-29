// Ember Clash — fighter definitions and the Fighter state machine.
// Two original fighters, built from data: stats, palette and a move table each.
// A move is { startup, active, recovery, range, damage, knockback, meterCost,
// meterGain, kind } measured in 60fps frames and pixels. All logic here is
// DOM-free so it can be exercised headlessly.

export const FLOOR_Y = 600;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 1210;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;

export const FIGHTER_DEFS = {
  ember: {
    id: 'ember',
    name: 'KESS',
    title: 'the Ember Smith',
    color: '#ff5a2a',
    dark: '#c22e08',
    accent: '#ffb347',
    height: 168,
    walkSpeed: 3.6,
    jumpSpeed: 13.5,
    silhouette: 'slim',
    weapon: 'sword',
    moves: {
      jab:    { startup: 4,  active: 3, recovery: 8,  range: 82,  damage: 5,  knockback: 2,  meterCost: 0,  meterGain: 9,  kind: 'punch' },
      kick:   { startup: 8,  active: 4, recovery: 14, range: 122, damage: 9,  knockback: 5,  meterCost: 0,  meterGain: 13, kind: 'kick' },
      heavy:  { startup: 13, active: 5, recovery: 22, range: 108, damage: 15, knockback: 9,  meterCost: 0,  meterGain: 18, kind: 'uppercut' },
      bolt:   { startup: 14, active: 2, recovery: 26, range: 0,   damage: 12, knockback: 6,  meterCost: 40, meterGain: 0,  kind: 'projectile' },
    },
  },
  frost: {
    id: 'frost',
    name: 'RURIK',
    title: 'the Frost Breaker',
    color: '#3fa9f5',
    dark: '#155a9e',
    accent: '#aee6ff',
    height: 188,
    walkSpeed: 2.7,
    jumpSpeed: 12.5,
    silhouette: 'bulky',
    weapon: 'hammer',
    moves: {
      jab:    { startup: 6,  active: 3, recovery: 11, range: 92,  damage: 6,  knockback: 3,  meterCost: 0,  meterGain: 9,  kind: 'punch' },
      kick:   { startup: 10, active: 5, recovery: 17, range: 138, damage: 10, knockback: 6,  meterCost: 0,  meterGain: 13, kind: 'kick' },
      heavy:  { startup: 16, active: 6, recovery: 26, range: 126, damage: 18, knockback: 11, meterCost: 0,  meterGain: 18, kind: 'slam' },
      bolt:   { startup: 18, active: 2, recovery: 30, range: 0,   damage: 12, knockback: 6,  meterCost: 40, meterGain: 0,  kind: 'projectile' },
    },
  },
};

export class Fighter {
  constructor(defId, x, facing) {
    this.def = FIGHTER_DEFS[defId];
    this.x = x;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 faces right, -1 faces left
    this.grounded = true;
    this.state = 'idle'; // idle | walk | jump | attack | block | hit | ko | win
    this.stateTime = 0;
    this.move = null; // active move name
    this.moveTime = 0;
    this.hasHit = false;
    this.health = 100;
    this.meter = 0;
    this.wins = 0;
    this.blocking = false;
    this.walkPhase = 0;
    this.bufferedMove = null; // attack pressed while busy, fired when free
    this.bufferTime = 0;
  }

  reset(x, facing) {
    this.x = x;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.grounded = true;
    this.state = 'idle';
    this.stateTime = 0;
    this.move = null;
    this.moveTime = 0;
    this.hasHit = false;
    this.health = 100;
    this.meter = 0;
    this.blocking = false;
    this.bufferedMove = null;
    this.bufferTime = 0;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'ko';
  }

  get width() {
    return this.def.silhouette === 'bulky' ? 62 : 50;
  }

  get height() {
    return this.def.height;
  }

  startMove(name) {
    const move = this.def.moves[name];
    if (!move) return false;
    if (move.meterCost > 0 && this.meter < move.meterCost) return false;
    if (this.state === 'attack' || this.state === 'hit' || this.state === 'ko') return false;
    this.meter -= move.meterCost;
    this.move = name;
    this.moveTime = 0;
    this.state = 'attack';
    this.stateTime = 0;
    this.hasHit = false;
    this.vx = 0;
    return true;
  }

  get currentMove() {
    return this.move ? this.def.moves[this.move] : null;
  }

  // Is the attack in its active window right now?
  get attackIsActive() {
    const m = this.currentMove;
    if (!m || this.state !== 'attack') return false;
    return this.moveTime >= m.startup && this.moveTime < m.startup + m.active;
  }

  // The hitbox of the active attack, in world coordinates, or null.
  attackHitbox() {
    const m = this.currentMove;
    if (!m || !this.attackIsActive || m.kind === 'projectile') return null;
    const reach = m.range;
    const front = this.x + this.facing * (this.width / 2);
    const x1 = this.facing === 1 ? front : front - reach;
    const top = this.y - this.height * (m.kind === 'kick' ? 0.62 : m.kind === 'uppercut' ? 0.95 : 0.78);
    const h = m.kind === 'uppercut' ? this.height * 0.85 : 46;
    return { x: x1, y: top, w: reach, h };
  }

  hurtbox() {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height,
      w: this.width,
      h: this.height,
    };
  }

  takeHit(move, fromX) {
    if (this.state === 'ko') return 0;
    const blocked = this.blocking && this.state === 'block' && Math.sign(fromX - this.x) === this.facing;
    if (blocked) {
      this.health = Math.max(0, this.health - 1);
      this.meter = Math.min(100, this.meter + 6);
      this.x += (this.x < fromX ? -1 : 1) * move.knockback * 0.6;
      return 1; // chip damage
    }
    this.health = Math.max(0, this.health - move.damage);
    this.meter = Math.min(100, this.meter + move.damage * 0.5);
    this.state = 'hit';
    this.stateTime = 0;
    this.move = null;
    this.vx = (this.x < fromX ? -1 : 1) * move.knockback;
    if (this.health <= 0) {
      this.state = 'ko';
      this.stateTime = 0;
      this.vx = (this.x < fromX ? -1 : 1) * 4;
    }
    return move.damage;
  }

  update(input, opponent) {
    this.stateTime++;
    if (this.move) this.moveTime++;

    // An attack pressed while busy is buffered for 10 frames and comes out
    // the moment the fighter is free, so inputs land when the player means them.
    for (const name of ['jab', 'kick', 'heavy', 'bolt']) {
      if (input[name]) {
        this.bufferedMove = name;
        this.bufferTime = 0;
      }
    }

    if (this.state === 'ko' || this.state === 'win') {
      this.applyPhysics();
      return;
    }

    // Attack runs its course; the move ends after recovery.
    if (this.state === 'attack') {
      const m = this.currentMove;
      if (m && this.moveTime >= m.startup + m.active + m.recovery) {
        this.state = 'idle';
        this.stateTime = 0;
        this.move = null;
      }
      this.applyPhysics();
      return;
    }

    // Hitstun: 14 frames, then back to idle.
    if (this.state === 'hit') {
      if (this.stateTime >= 14) {
        this.state = 'idle';
        this.stateTime = 0;
      }
      this.applyPhysics();
      return;
    }

    // Block stance while the block key is held and grounded.
    this.blocking = Boolean(input.block && this.grounded);
    if (this.blocking) {
      this.state = 'block';
      this.vx = 0;
      this.applyPhysics();
      return;
    }

    // Movement.
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);    if (dir !== 0) {
      this.vx = dir * this.def.walkSpeed;
      if (this.grounded) {
        this.state = 'walk';
        this.walkPhase += 0.22;
      }
    } else {
      this.vx = 0;
      if (this.grounded) this.state = 'idle';
    }

    // Jump.
    if (input.jump && this.grounded) {
      this.vy = -this.def.jumpSpeed;
      this.grounded = false;
      this.state = 'jump';
    }
    if (!this.grounded) this.state = 'jump';

    // Attacks (edge-triggered by the input layer), plus any buffered press.
    if (this.bufferedMove) {
      this.bufferTime++;
      if (this.bufferTime > 10) this.bufferedMove = null;
      else if (this.startMove(this.bufferedMove)) this.bufferedMove = null;
      else if (this.bufferedMove === 'bolt' && this.meter < this.def.moves.bolt.meterCost) this.bufferedMove = null;
    }
    if (input.jab) this.startMove('jab');
    else if (input.kick) this.startMove('kick');
    else if (input.heavy) this.startMove('heavy');
    else if (input.bolt) this.startMove('bolt');

    // Face the opponent when free.
    if (opponent) this.facing = opponent.x >= this.x ? 1 : -1;

    this.applyPhysics();
  }

  applyPhysics() {
    this.x += this.vx;
    if (!this.grounded) {
      this.vy += 0.7; // gravity
      this.y += this.vy;
      if (this.y >= FLOOR_Y) {
        this.y = FLOOR_Y;
        this.vy = 0;
        this.grounded = true;
        if (this.state === 'jump') {
          this.state = 'idle';
          this.stateTime = 0;
        }
      }
    }
    if (this.x < ARENA_LEFT + this.width / 2) this.x = ARENA_LEFT + this.width / 2;
    if (this.x > ARENA_RIGHT - this.width / 2) this.x = ARENA_RIGHT - this.width / 2;
  }
}
