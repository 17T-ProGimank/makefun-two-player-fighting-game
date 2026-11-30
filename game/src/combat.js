// Ember Clash — combat.js (round 3)
// Hit resolution, projectiles, sparks, damage numbers, combos and rounds.
// DOM-free. Round 3 adds: Match.stage ('forge') + superCallout, big (super)
// projectiles (radius 26, speed 9, 24 damage), super hits set the callout,
// and big-vs-normal projectile clashes kill only the small projectile.

import { FLOOR_Y, ROUND_TIME, ROUNDS_TO_WIN } from './fighters.js';

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Projectile {
  constructor(x, y, dir, owner, def, big = false) {
    this.x = x;
    this.y = y;
    this.dir = dir;
    this.owner = owner;
    this.def = def;
    this.big = Boolean(big);
    this.speed = this.big ? 9 : 7;
    this.radius = this.big ? 26 : 16;
    this.dead = false;
  }

  update() {
    this.x += this.dir * this.speed;
    if (this.x < 40 || this.x > 1240) this.dead = true;
  }

  box() {
    return { x: this.x - this.radius, y: this.y - this.radius, w: this.radius * 2, h: this.radius * 2 };
  }
}

export class Spark {
  constructor(x, y, color, big) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.big = Boolean(big);
    this.life = this.big ? 16 : 10;
    this.maxLife = this.life;
    const count = this.big ? 10 : 6;
    const baseLen = this.big ? 34 : 22;
    this.rays = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const len = baseLen * (0.7 + Math.random() * 0.6);
      this.rays.push({ dx: Math.cos(angle) * len, dy: Math.sin(angle) * len, len });
    }
  }

  update() {
    this.life--;
  }

  get dead() {
    return this.life <= 0;
  }
}

export class DamageNumber {
  constructor(x, y, text, color, big) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.big = Boolean(big);
    this.life = this.big ? 50 : 38;
    this.maxLife = this.life;
    this.vy = -0.9;
  }

  update() {
    this.life--;
    this.y += this.vy;
  }

  get dead() {
    return this.life <= 0;
  }
}

export class Match {
  constructor(p1, p2) {
    this.p1 = p1;
    this.p2 = p2;
    this.phase = 'intro';
    this.phaseTime = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.timerFrames = 0;
    this.projectiles = [];
    this.sparks = [];
    this.damageNumbers = [];
    this.combo = { count: 0, damage: 0, timer: 0, owner: null };
    this.hitstop = 0;
    this.shake = 0;
    this.announce = '';
    this.winner = null;
    this.events = [];
    this.stage = 'forge';
    this.superCallout = null;
  }

  startRound() {
    this.p1.reset(430, 1);
    this.p2.reset(850, -1);
    this.projectiles = [];
    this.sparks = [];
    this.damageNumbers = [];
    this.combo = { count: 0, damage: 0, timer: 0, owner: null };
    this.hitstop = 0;
    this.shake = 0;
    this.timer = ROUND_TIME;
    this.timerFrames = 0;
    this.phase = 'intro';
    this.phaseTime = 0;
    this.announce = `ROUND ${this.round}`;
    this.events.push('round');
    // stage is intentionally NOT reset here (round 3).
  }

  startMatch() {
    this.p1.wins = 0;
    this.p2.wins = 0;
    this.round = 1;
    this.winner = null;
    this.startRound();
  }

  spawnBolt(fighter) {
    const x = fighter.x + fighter.facing * (fighter.width / 2 + 24);
    const y = fighter.y - fighter.height * 0.62;
    const pr = new Projectile(x, y, fighter.facing, fighter, fighter.def, fighter.superBolt);
    this.projectiles.push(pr);
    this.events.push('bolt');
    if (fighter.superBolt) this.events.push('super');
    return pr;
  }

  // Shared hit reaction for melee and projectile hits: spark, damage
  // number, combo, hitstop, shake and the sound event. Callers may
  // override hitstop/shake/damage colour via options.
  registerHit(attacker, target, move, dealt, cx, cy, options = {}) {
    const blocked = dealt === 1;
    const big = move.damage >= 12;
    const sparkColor = blocked ? '#cfe8ff' : options.sparkColor || attacker.def.accent;
    this.sparks.push(new Spark(cx, cy, sparkColor, big));
    if (blocked) {
      this.damageNumbers.push(new DamageNumber(cx, cy - 26, 'BLOCK!', '#cfe8ff', false));
    } else {
      const color = options.damageColor || attacker.def.accent;
      this.damageNumbers.push(new DamageNumber(cx, cy - 26, String(dealt), color, big));
    }
    if (blocked) {
      this.combo = { count: 0, damage: 0, timer: 0, owner: null };
    } else if (this.combo.owner === attacker && this.combo.timer > 0) {
      this.combo.count++;
      this.combo.damage += dealt;
    } else {
      this.combo = { count: 1, damage: dealt, timer: 90, owner: attacker };
    }
    this.hitstop =
      options.hitstop !== undefined ? options.hitstop : blocked ? 3 : move.damage >= 12 ? 7 : 5;
    this.shake =
      options.shake !== undefined ? options.shake : blocked ? 2 : move.damage >= 12 ? 7 : 4;
    this.events.push(blocked ? 'block' : 'hit');
  }

  resolveAttack(attacker, defender) {
    const box = attacker.attackHitbox();
    if (!box || attacker.hasHit) return;
    if (!boxesOverlap(box, defender.hurtbox())) return;
    attacker.hasHit = true;
    const move = attacker.currentMove;
    if (!move) return;
    const dealt = defender.takeHit(move, attacker.x);
    attacker.meter = Math.min(100, attacker.meter + move.meterGain);
    const blocked = dealt === 1;
    const cx = defender.x - defender.facing * (defender.width / 2 + 6);
    const cy = defender.y - defender.height * 0.62;
    this.registerHit(attacker, defender, move, dealt, cx, cy);
  }

  resolveProjectiles() {
    for (const pr of this.projectiles) pr.update();

    // Clash: opposing projectiles overlapping. A big projectile survives
    // a clash with a normal one (only the small one dies); both big or
    // both normal -> both die.
    for (let i = 0; i < this.projectiles.length; i++) {
      const a = this.projectiles[i];
      if (a.dead) continue;
      for (let j = i + 1; j < this.projectiles.length; j++) {
        const b = this.projectiles[j];
        if (b.dead) continue;
        if (a.owner === b.owner) continue;
        if (!boxesOverlap(a.box(), b.box())) continue;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        if (a.big && !b.big) {
          b.dead = true;
        } else if (b.big && !a.big) {
          a.dead = true;
        } else {
          a.dead = true;
          b.dead = true;
        }
        this.sparks.push(new Spark(mx, my, '#ffffff', true));
        this.hitstop = 4;
        this.shake = 4;
        this.events.push('hit');
      }
    }

    // Projectile vs fighter.
    for (const pr of this.projectiles) {
      if (pr.dead) continue;
      const target = pr.owner === this.p1 ? this.p2 : this.p1;
      if (!boxesOverlap(pr.box(), target.hurtbox())) continue;
      const isSuper = pr.big;
      const move = isSuper
        ? { damage: 24, knockback: 14, kind: 'projectile' }
        : pr.owner.def.moves.bolt;
      const dealt = target.takeHit(move, pr.x);
      pr.dead = true;
      const blocked = dealt === 1;
      const cx = target.x - target.facing * (target.width / 2 + 6);
      const cy = target.y - target.height * 0.62;
      if (isSuper && !blocked) {
        this.registerHit(pr.owner, target, move, dealt, cx, cy, {
          hitstop: 9,
          shake: 9,
          damageColor: '#ffd23f',
        });
        this.superCallout = {
          text: pr.owner.def.id === 'ember' ? 'FORGE FURY!' : 'FROST NOVA!',
          life: 55,
        };
      } else {
        this.registerHit(pr.owner, target, move, dealt, cx, cy, {
          hitstop: blocked ? 3 : 6,
          shake: 5,
        });
      }
    }

    this.projectiles = this.projectiles.filter((pr) => !pr.dead);
  }

  update(input1, input2) {
    this.phaseTime++;

    if (this.superCallout) {
      this.superCallout.life--;
      if (this.superCallout.life <= 0) this.superCallout = null;
    }

    for (const s of this.sparks) s.update();
    this.sparks = this.sparks.filter((s) => !s.dead);
    for (const dn of this.damageNumbers) dn.update();
    this.damageNumbers = this.damageNumbers.filter((dn) => !dn.dead);

    if (this.shake > 0) this.shake--;
    if (this.combo.timer > 0) {
      this.combo.timer--;
      if (this.combo.timer <= 0) {
        this.combo = { count: 0, damage: 0, timer: 0, owner: null };
      }
    }

    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }

    if (this.phase === 'intro') {
      if (this.phaseTime === 1) this.announce = `ROUND ${this.round}`;
      if (this.phaseTime === 70) {
        this.announce = 'FIGHT!';
        this.events.push('round');
      }
      if (this.phaseTime >= 95) {
        this.phase = 'fight';
        this.phaseTime = 0;
        this.announce = '';
      }
      return;
    }

    if (this.phase === 'fight') {
      for (const fighter of [this.p1, this.p2]) {
        if (
          fighter.state === 'attack' &&
          fighter.move === 'bolt' &&
          !fighter.hasHit &&
          fighter.currentMove &&
          fighter.moveTime === fighter.currentMove.startup
        ) {
          fighter.hasHit = true;
          this.spawnBolt(fighter);
        }
      }

      this.p1.update(input1, this.p2);
      this.p2.update(input2, this.p1);

      this.resolveAttack(this.p1, this.p2);
      this.resolveAttack(this.p2, this.p1);
      this.resolveProjectiles();

      // Keep the fighters from overlapping.
      const minGap = (this.p1.width + this.p2.width) / 2 - 6;
      const gap = Math.abs(this.p2.x - this.p1.x);
      if (gap < minGap && this.p1.state !== 'ko' && this.p2.state !== 'ko') {
        const push = (minGap - gap) / 2;
        if (this.p2.x >= this.p1.x) {
          this.p1.x -= push;
          this.p2.x += push;
        } else {
          this.p1.x += push;
          this.p2.x -= push;
        }
        const minX1 = 70 + this.p1.width / 2;
        const maxX1 = 1210 - this.p1.width / 2;
        const minX2 = 70 + this.p2.width / 2;
        const maxX2 = 1210 - this.p2.width / 2;
        this.p1.x = Math.max(minX1, Math.min(maxX1, this.p1.x));
        this.p2.x = Math.max(minX2, Math.min(maxX2, this.p2.x));
      }

      this.timerFrames++;
      if (this.timerFrames >= 60) {
        this.timerFrames = 0;
        this.timer = Math.max(0, this.timer - 1);
      }

      if (this.p1.health <= 0 || this.p2.health <= 0 || this.timer <= 0) {
        let roundWinner = null;
        if (this.p1.health <= 0 && this.p2.health <= 0) {
          roundWinner = this.p1.health === this.p2.health ? null : this.p1.health > this.p2.health ? this.p1 : this.p2;
        } else if (this.p1.health <= 0) {
          roundWinner = this.p2;
        } else if (this.p2.health <= 0) {
          roundWinner = this.p1;
        } else {
          // Time up: healthier fighter wins, equal health is a draw.
          roundWinner = this.p1.health === this.p2.health ? null : this.p1.health > this.p2.health ? this.p1 : this.p2;
        }
        this.endRound(roundWinner);
      }
      return;
    }

    if (this.phase === 'roundEnd') {
      if (this.phaseTime >= 150) {
        if (this.winner) {
          this.phase = 'matchEnd';
          this.phaseTime = 0;
          this.announce = `${this.winner.def.name} WINS!`;
          this.events.push('win');
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }

    // phase 'matchEnd': nothing (main.js watches for rematch).
  }

  endRound(roundWinner) {
    this.phase = 'roundEnd';
    this.phaseTime = 0;
    this.projectiles = [];
    if (roundWinner) {
      roundWinner.wins++;
      roundWinner.state = 'win';
      roundWinner.stateTime = 0;
      const loser = roundWinner === this.p1 ? this.p2 : this.p1;
      if (loser.health <= 0) {
        loser.state = 'ko';
        loser.stateTime = 0;
      }
      this.announce = loser.health <= 0 ? 'K.O.!' : 'TIME UP';
      this.events.push('ko');
      if (roundWinner.wins >= ROUNDS_TO_WIN) this.winner = roundWinner;
    } else {
      this.announce = 'DRAW';
    }
  }
}
