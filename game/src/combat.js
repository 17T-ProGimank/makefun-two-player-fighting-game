// Ember Clash — hit resolution, projectiles, sparks, damage numbers,
// combos and round/match flow. DOM-free.

import { FLOOR_Y, ROUND_TIME, ROUNDS_TO_WIN } from './fighters.js';

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Projectile {
  constructor(x, y, dir, owner, def) {
    this.x = x;
    this.y = y;
    this.dir = dir;
    this.owner = owner;
    this.def = def;
    this.speed = 7;
    this.radius = 16;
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
    this.big = big;
    this.life = big ? 16 : 10;
    this.maxLife = this.life;
    const count = big ? 10 : 6;
    const baseLen = big ? 34 : 22;
    this.rays = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const len = baseLen * (0.7 + Math.random() * 0.6);
      this.rays.push({ dx: Math.cos(angle), dy: Math.sin(angle), len });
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
    this.big = big;
    this.life = big ? 50 : 38;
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
  }

  startMatch() {
    this.p1.wins = 0;
    this.p2.wins = 0;
    this.round = 1;
    this.winner = null;
    this.startRound();
  }

  spawnBolt(fighter) {
    const pr = new Projectile(
      fighter.x + fighter.facing * (fighter.width / 2 + 24),
      fighter.y - fighter.height * 0.62,
      fighter.facing,
      fighter,
      fighter.def,
    );
    this.projectiles.push(pr);
    this.events.push('bolt');
  }

  // Shared hit reaction used by resolveAttack and resolveProjectiles:
  // spark + damage number + combo update + hitstop/shake + sound event.
  registerHit(attacker, defender, move, dealt, cx, cy, hitstop, shake) {
    const blocked = dealt === 1;
    this.sparks.push(new Spark(cx, cy, blocked ? '#cfe8ff' : attacker.def.accent, move.damage >= 12));
    this.damageNumbers.push(new DamageNumber(
      cx,
      cy - 26,
      blocked ? 'BLOCK!' : String(dealt),
      blocked ? '#cfe8ff' : attacker.def.accent,
      !blocked && move.damage >= 12,
    ));
    if (blocked) {
      this.combo = { count: 0, damage: 0, timer: 0, owner: null };
    } else if (this.combo.owner === attacker && this.combo.timer > 0) {
      this.combo.count++;
      this.combo.damage += dealt;
    } else {
      this.combo = { count: 1, damage: dealt, timer: 90, owner: attacker };
    }
    this.hitstop = hitstop;
    this.shake = shake;
    this.events.push(blocked ? 'block' : 'hit');
  }

  resolveAttack(attacker, defender) {
    const box = attacker.attackHitbox();
    if (!box || attacker.hasHit || !boxesOverlap(box, defender.hurtbox())) return;
    attacker.hasHit = true;
    const move = attacker.currentMove;
    const dealt = defender.takeHit(move, attacker.x);
    attacker.meter = Math.min(100, attacker.meter + move.meterGain);
    const blocked = dealt === 1;
    const cx = defender.x - defender.facing * (defender.width / 2 + 6);
    const cy = defender.y - defender.height * 0.62;
    this.registerHit(
      attacker,
      defender,
      move,
      dealt,
      cx,
      cy,
      blocked ? 3 : move.damage >= 12 ? 7 : 5,
      blocked ? 2 : move.damage >= 12 ? 7 : 4,
    );
  }

  resolveProjectiles() {
    for (const pr of this.projectiles) pr.update();

    // R2 CLASH: opposing projectiles cancel each other out.
    for (const a of this.projectiles) {
      if (a.dead) continue;
      for (const b of this.projectiles) {
        if (b.dead || a === b || a.owner === b.owner) continue;
        if (boxesOverlap(a.box(), b.box())) {
          a.dead = true;
          b.dead = true;
          this.sparks.push(new Spark((a.x + b.x) / 2, (a.y + b.y) / 2, '#ffffff', true));
          this.hitstop = 4;
          this.shake = 4;
          this.events.push('hit');
        }
      }
    }

    // Projectile vs fighter.
    for (const pr of this.projectiles) {
      if (pr.dead) continue;
      const target = pr.owner === this.p1 ? this.p2 : this.p1;
      if (!boxesOverlap(pr.box(), target.hurtbox())) continue;
      const move = pr.owner.def.moves.bolt;
      const dealt = target.takeHit(move, pr.x);
      pr.dead = true;
      const blocked = dealt === 1;
      const cx = target.x - target.facing * (target.width / 2 + 6);
      const cy = target.y - target.height * 0.62;
      this.registerHit(pr.owner, target, move, dealt, cx, cy, blocked ? 3 : 6, 5);
    }

    this.projectiles = this.projectiles.filter((pr) => !pr.dead);
  }

  update(input1, input2) {
    this.phaseTime++;

    for (const s of this.sparks) s.update();
    this.sparks = this.sparks.filter((s) => !s.dead);
    for (const dn of this.damageNumbers) dn.update();
    this.damageNumbers = this.damageNumbers.filter((dn) => !dn.dead);

    if (this.shake > 0) this.shake--;
    if (this.combo.timer > 0) {
      this.combo.timer--;
      if (this.combo.timer === 0) {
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
      for (const f of [this.p1, this.p2]) {
        if (f.state === 'attack' && f.move === 'bolt' && !f.hasHit && f.currentMove && f.moveTime === f.currentMove.startup) {
          f.hasHit = true;
          this.spawnBolt(f);
        }
      }

      this.p1.update(input1, this.p2);
      this.p2.update(input2, this.p1);
      this.resolveAttack(this.p1, this.p2);
      this.resolveAttack(this.p2, this.p1);
      this.resolveProjectiles();

      // Keep the fighters from overlapping.
      const minGap = (this.p1.width + this.p2.width) / 2 - 6;
      const dx = this.p2.x - this.p1.x;
      if (Math.abs(dx) < minGap && this.p1.state !== 'ko' && this.p2.state !== 'ko') {
        const push = (minGap - Math.abs(dx)) / 2;
        const dir = dx >= 0 ? 1 : -1;
        this.p1.x -= push * dir;
        this.p2.x += push * dir;
        const minX1 = 70 + this.p1.width / 2;
        const maxX1 = 1210 - this.p1.width / 2;
        const minX2 = 70 + this.p2.width / 2;
        const maxX2 = 1210 - this.p2.width / 2;
        this.p1.x = Math.max(minX1, Math.min(maxX1, this.p1.x));
        this.p2.x = Math.max(minX2, Math.min(maxX2, this.p2.x));
      }

      // Round timer: one second per 60 frames.
      this.timerFrames++;
      if (this.timerFrames % 60 === 0) this.timer = Math.max(0, this.timer - 1);

      // Round end.
      if (this.p1.health <= 0 || this.p2.health <= 0 || this.timer <= 0) {
        let roundWinner = null;
        if (this.p1.health <= 0 && this.p2.health <= 0) {
          roundWinner = this.p1.health === this.p2.health ? null : (this.p1.health > this.p2.health ? this.p1 : this.p2);
        } else if (this.p1.health <= 0) {
          roundWinner = this.p2;
        } else if (this.p2.health <= 0) {
          roundWinner = this.p1;
        } else {
          roundWinner = this.p1.health === this.p2.health ? null : (this.p1.health > this.p2.health ? this.p1 : this.p2);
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

    // Phase 'matchEnd': nothing (main.js watches for rematch).
  }

  endRound(roundWinner) {
    this.phase = 'roundEnd';
    this.phaseTime = 0;
    this.projectiles = [];
    if (roundWinner) {
      const loser = roundWinner === this.p1 ? this.p2 : this.p1;
      roundWinner.wins++;
      roundWinner.state = 'win';
      roundWinner.stateTime = 0;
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
