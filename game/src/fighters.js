// Ember Clash — fighters.js (round 3)
// Fighter data, move tables and the fighter state machine. DOM-free.
// Round 3 adds the super-bolt flag: at 100 meter a bolt pays 100 and
// fires as a super bolt (fighter.superBolt = true) instead of a normal one.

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
    height: 178,
    walkSpeed: 3.6,
    jumpSpeed: 13.5,
    silhouette: 'slim',
    weapon: 'sword',
    moves: {
      jab: { startup: 4, active: 3, recovery: 8, range: 82, damage: 5, knockback: 2, meterCost: 0, meterGain: 9, kind: 'punch' },
      kick: { startup: 8, active: 4, recovery: 14, range: 122, damage: 9, knockback: 5, meterCost: 0, meterGain: 13, kind: 'kick' },
      heavy: { startup: 13, active: 5, recovery: 22, range: 108, damage: 15, knockback: 9, meterCost: 0, meterGain: 18, kind: 'uppercut' },
      bolt: { startup: 14, active: 2, recovery: 26, range: 0, damage: 12, knockback: 6, meterCost: 40, meterGain: 0, kind: 'projectile' },
    },
  },
  frost: {
    id: 'frost',
    name: 'RURIK',
    title: 'the Frost Breaker',
    color: '#3fa9f5',
    dark: '#155a9e',
    accent: '#aee6ff',
    height: 198,
    walkSpeed: 2.7,
    jumpSpeed: 12.5,
    silhouette: 'bulky',
    weapon: 'hammer',
    moves: {
      jab: { startup: 6, active: 3, recovery: 11, range: 92, damage: 6, knockback: 3, meterCost: 0, meterGain: 9, kind: 'punch' },
      kick: { startup: 10, active: 5, recovery: 17, range: 138, damage: 10, knockback: 6, meterCost: 0, meterGain: 13, kind: 'kick' },
      heavy: { startup: 16, active: 6, recovery: 26, range: 126, damage: 18, knockback: 11, meterCost: 0, meterGain: 18, kind: 'slam' },
      bolt: { startup: 18, active: 2, recovery: 30, range: 0, damage: 12, knockback: 6, meterCost: 40, meterGain: 0, kind: 'projectile' },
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
    this.facing = facing;
    this.grounded = true;
    this.state = 'idle';
    this.stateTime = 0;
    this.move = null;
    this.moveTime = 0;
    this.hasHit = false;
    this.health = 100;
    this.meter = 0;
    this.wins = 0;
    this.blocking = false;
    this.walkPhase = 0;
    this.bufferedMove = null;
    this.bufferTime = 0;
    this.superBolt = false;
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
    this.walkPhase = 0;
    this.bufferedMove = null;
    this.bufferTime = 0;
    this.superBolt = false;
    // wins are intentionally NOT reset here.
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'ko';
  }

  get width() {
    return this.def.silhouette === 'slim' ? 54 : 66;
  }

  get height() {
    return this.def.height;
  }

  startMove(name) {
    const move = this.def.moves[name];
    if (!move) return false;
    if (move.meterCost > this.meter) return false;
    if (this.state === 'attack' || this.state === 'hit' || this.state === 'ko') return false;
    // Round 3 super rule: a bolt at full meter pays 100 and is a super bolt.
    if (name === 'bolt' && this.meter >= 100) {
      this.meter -= 100;
      this.superBolt = true;
    } else {
      this.meter -= move.meterCost;
      this.superBolt = false;
    }
    this.move = name;
    this.moveTime = 0;
    this.state = 'attack';
    this.stateTime = 0;
    this.hasHit = false;
    this.vx = 0;
    return true;
  }

  get currentMove() {
    if (!this.move) return null;
    return this.def.moves[this.move] || null;
  }

  get attackIsActive() {
    if (this.state !== 'attack' || !this.move) return false;
    const move = this.currentMove;
    if (!move) return false;
    return this.moveTime >= move.startup && this.moveTime < move.startup + move.active;
  }

  attackHitbox() {
    if (!this.attackIsActive) return null;
    const move = this.currentMove;
    if (!move || move.kind === 'projectile') return null;
    const front = this.x + this.facing * (this.width / 2);
    const x = this.facing === 1 ? front : front - move.range;
    let topFrac = 0.78;
    if (move.kind === 'kick') topFrac = 0.62;
    else if (move.kind === 'uppercut') topFrac = 0.95;
    const top = this.y - this.height * topFrac;
    const h = move.kind === 'uppercut' ? 0.85 * this.height : 46;
    return { x, y: top, w: move.range, h };
  }

  hurtbox() {
    return { x: this.x - this.width / 2, y: this.y - this.height, w: this.width, h: this.height };
  }

  takeHit(move, fromX) {
    if (this.state === 'ko') return 0;
    const away = this.x >= fromX ? 1 : -1;
    const inFront = Math.sign(fromX - this.x) === this.facing;
    if (this.blocking && this.state === 'block' && inFront) {
      this.health = Math.max(0, this.health - 1);
      this.meter = Math.min(100, this.meter + 6);
      this.vx = away * move.knockback * 0.6;
      return 1;
    }
    this.health = Math.max(0, this.health - move.damage);
    this.meter = Math.min(100, this.meter + move.damage * 0.5);
    this.state = 'hit';
    this.stateTime = 0;
    this.move = null;
    this.vx = away * move.knockback;
    if (this.health <= 0) {
      this.state = 'ko';
      this.stateTime = 0;
      this.vx = away * 4;
    }
    return move.damage;
  }

  update(input, opponent) {
    this.stateTime++;
    if (this.move) this.moveTime++;

    // Record any pressed attack into the buffer.
    const pressedAttack =
      input.jab ? 'jab' : input.kick ? 'kick' : input.heavy ? 'heavy' : input.bolt ? 'bolt' : null;
    if (pressedAttack) {
      this.bufferedMove = pressedAttack;
      this.bufferTime = 0;
    }

    if (this.state === 'ko' || this.state === 'win') {
      this.applyPhysics();
      return;
    }

    if (this.state === 'attack') {
      const move = this.currentMove;
      if (move && this.moveTime >= move.startup + move.active + move.recovery) {
        this.state = 'idle';
        this.stateTime = 0;
        this.move = null;
        this.moveTime = 0;
      }
      this.applyPhysics();
      return;
    }

    if (this.state === 'hit') {
      if (this.stateTime >= 14) {
        this.state = 'idle';
        this.stateTime = 0;
      }
      this.applyPhysics();
      return;
    }

    // Blocking (grounded only).
    this.blocking = Boolean(input.block && this.grounded);
    if (this.blocking) {
      this.state = 'block';
      this.vx = 0;
      this.applyPhysics();
      return;
    }
    this.blocking = false;

    // Movement.
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    this.vx = dir * this.def.walkSpeed;
    if (this.grounded) {
      if (dir !== 0) {
        this.state = 'walk';
        this.walkPhase += 0.22;
      } else {
        this.state = 'idle';
      }
    }

    // Jump.
    if (input.jump && this.grounded) {
      this.vy = -this.def.jumpSpeed;
      this.grounded = false;
      this.state = 'jump';
    }
    if (!this.grounded) {
      this.state = 'jump';
    }

    // Face the opponent when free.
    if (opponent && (this.state === 'idle' || this.state === 'walk' || this.state === 'jump')) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    // Fire a buffered move when free.
    if (this.bufferedMove) {
      this.bufferTime++;
      if (this.bufferTime > 10) {
        this.bufferedMove = null;
      } else if (this.bufferedMove === 'bolt' && this.meter < this.def.moves.bolt.meterCost) {
        // A bolt without enough meter is dropped at once.
        this.bufferedMove = null;
      } else if (this.startMove(this.bufferedMove)) {
        this.bufferedMove = null;
      }
    }

    this.applyPhysics();
  }

  applyPhysics() {
    this.x += this.vx;
    if (!this.grounded) {
      this.vy += 0.7;
      this.y += this.vy;
      if (this.y >= FLOOR_Y) {
        this.y = FLOOR_Y;
        this.vy = 0;
        this.grounded = true;
        if (this.state === 'jump') this.state = 'idle';
      }
    }
    const minX = ARENA_LEFT + this.width / 2;
    const maxX = ARENA_RIGHT - this.width / 2;
    if (this.x < minX) this.x = minX;
    if (this.x > maxX) this.x = maxX;
  }
}
