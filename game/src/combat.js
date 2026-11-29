// Ember Clash — combat resolution and match flow.
// Owns projectiles, hit sparks, hitstop, the round timer and the best-of
// rounds. Fighters stay dumb about each other; this module resolves every
// contact between them. DOM-free.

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
    this.def = def; // fighter def, for colour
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
    this.life = big ? 16 : 10;
    this.maxLife = this.life;
    this.big = big;
    this.rays = [];
    for (let i = 0; i < (big ? 10 : 6); i++) {
      const a = (i / (big ? 10 : 6)) * Math.PI * 2 + Math.random() * 0.5;
      this.rays.push({ dx: Math.cos(a), dy: Math.sin(a), len: (big ? 34 : 22) * (0.7 + Math.random() * 0.6) });
    }
  }

  update() { this.life--; }
  get dead() { return this.life <= 0; }
}

export class Match {
  constructor(p1, p2) {
    this.p1 = p1;
    this.p2 = p2;
    this.phase = 'intro'; // intro | fight | roundEnd | matchEnd
    this.phaseTime = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.timerFrames = 0;
    this.projectiles = [];
    this.sparks = [];
    this.hitstop = 0;
    this.shake = 0;
    this.announce = '';
    this.winner = null;
    this.events = []; // sound cues consumed by main.js: 'swing' | 'hit' | 'block' | 'bolt' | 'ko' | 'round' | 'win'
  }

  startRound() {
    this.p1.reset(430, 1);
    this.p2.reset(850, -1);
    this.projectiles = [];
    this.sparks = [];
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
    const def = fighter.def;
    const x = fighter.x + fighter.facing * (fighter.width / 2 + 24);
    const y = fighter.y - fighter.height * 0.62;
    this.projectiles.push(new Projectile(x, y, fighter.facing, fighter, def));
    this.events.push('bolt');
  }

  resolveAttack(attacker, defender) {
    const box = attacker.attackHitbox();
    if (!box || attacker.hasHit) return;
    if (!boxesOverlap(box, defender.hurtbox())) return;
    attacker.hasHit = true;
    const move = attacker.currentMove;
    const dealt = defender.takeHit(move, attacker.x);
    attacker.meter = Math.min(100, attacker.meter + move.meterGain);
    const blocked = dealt === 1;
    const cx = defender.x - defender.facing * (defender.width / 2 + 6);
    const cy = defender.y - defender.height * 0.62;
    this.sparks.push(new Spark(cx, cy, blocked ? '#cfe8ff' : attacker.def.accent, move.damage >= 12));
    this.hitstop = blocked ? 3 : move.damage >= 12 ? 7 : 5;
    this.shake = blocked ? 2 : move.damage >= 12 ? 7 : 4;
    this.events.push(blocked ? 'block' : 'hit');
  }

  resolveProjectiles() {
    for (const pr of this.projectiles) {
      pr.update();
      if (pr.dead) continue;
      const target = pr.owner === this.p1 ? this.p2 : this.p1;
      if (target.state !== 'ko' && boxesOverlap(pr.box(), target.hurtbox())) {
        const move = pr.owner.def.moves.bolt;
        const dealt = target.takeHit(move, pr.x);
        pr.dead = true;
        const cx = target.x - target.facing * (target.width / 2 + 6);
        const cy = target.y - target.height * 0.62;
        this.sparks.push(new Spark(cx, cy, pr.def.accent, true));
        this.hitstop = dealt === 1 ? 3 : 6;
        this.shake = 5;
        this.events.push(dealt === 1 ? 'block' : 'hit');
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
  }

  update(input1, input2) {
    this.phaseTime++;
    for (const s of this.sparks) s.update();
    this.sparks = this.sparks.filter((s) => !s.dead);
    if (this.shake > 0) this.shake--;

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
      // Spawn projectiles when a bolt move reaches its active frame.
      for (const f of [this.p1, this.p2]) {
        if (f.state === 'attack' && f.move === 'bolt' && f.moveTime === f.currentMove.startup && !f.hasHit) {
          f.hasHit = true;
          this.spawnBolt(f);
        }
      }
      this.p1.update(input1, this.p2);
      this.p2.update(input2, this.p1);
      this.resolveAttack(this.p1, this.p2);
      this.resolveAttack(this.p2, this.p1);
      this.resolveProjectiles();

      // Keep fighters from walking through each other.
      const minGap = (this.p1.width + this.p2.width) / 2 - 6;
      const gap = this.p2.x - this.p1.x;
      if (Math.abs(gap) < minGap && this.p1.state !== 'ko' && this.p2.state !== 'ko') {
        const push = (minGap - Math.abs(gap)) / 2;
        const dir = gap >= 0 ? 1 : -1;
        this.p1.x -= dir * push;
        this.p2.x += dir * push;
      }

      // Round timer, one second per 60 frames.
      this.timerFrames++;
      if (this.timerFrames >= 60) {
        this.timerFrames = 0;
        this.timer = Math.max(0, this.timer - 1);
      }

      const p1ko = this.p1.health <= 0;
      const p2ko = this.p2.health <= 0;
      if (p1ko || p2ko || this.timer === 0) {
        let roundWinner = null;
        if (p1ko && p2ko) roundWinner = this.p1.health === this.p2.health ? null : (this.p1.health > this.p2.health ? this.p1 : this.p2);
        else if (p1ko) roundWinner = this.p2;
        else if (p2ko) roundWinner = this.p1;
        else roundWinner = this.p1.health === this.p2.health ? null : (this.p1.health > this.p2.health ? this.p1 : this.p2);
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

    // matchEnd: fighters idle; main.js watches for rematch input.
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
