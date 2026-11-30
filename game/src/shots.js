// shots.js — staged screenshot poses for Ember Clash round 2.
// Poses the match exactly as a real match would look. Called EVERY frame
// while a shot is active, so every field is assigned on each call.

import { Projectile, DamageNumber, Spark } from './combat.js';

export function parseShot() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function stageShot(shot, match, renderer) {
  const p1 = match.p1;
  const p2 = match.p2;

  if (shot === 'title') {
    // Nothing: the title screen is the game's own state.
    return;
  }

  if (shot === 'clash') {
    match.phase = 'fight';
    match.phaseTime = 0;
    match.round = 1;
    match.timer = 47;
    match.timerFrames = 0;
    match.announce = '';
    match.winner = null;
    match.shake = 0;
    match.hitstop = 0;

    p1.x = 520;
    p1.y = 600;
    p1.facing = 1;
    p1.health = 62;
    p1.meter = 55;
    p1.wins = 0;
    p1.state = 'attack';
    p1.move = 'bolt';
    p1.moveTime = 14;
    p1.stateTime = 14;
    p1.hasHit = true;

    p2.x = 760;
    p2.y = 600;
    p2.facing = -1;
    p2.health = 71;
    p2.meter = 30;
    p2.wins = 0;
    p2.state = 'attack';
    p2.move = 'bolt';
    p2.moveTime = 18;
    p2.stateTime = 18;
    p2.hasHit = true;

    match.projectiles = [
      new Projectile(600, 470, 1, p1, p1.def),
      new Projectile(680, 470, -1, p2, p2.def),
    ];
    const spark = new Spark(640, 470, '#ffffff', true);
    spark.life = 12;
    match.sparks = [spark];
    const dn = new DamageNumber(640, 420, '12', '#ffb347', true);
    dn.life = 30;
    match.damageNumbers = [dn];
    match.combo = { count: 2, damage: 21, timer: 60, owner: p1 };
    return;
  }

  if (shot === 'ready') {
    match.phase = 'fight';
    match.phaseTime = 0;
    match.round = 2;
    match.timer = 31;
    match.timerFrames = 0;
    match.announce = '';
    match.winner = null;
    match.shake = 0;
    match.hitstop = 0;

    p1.x = 540;
    p1.y = 600;
    p1.facing = 1;
    p1.health = 48;
    p1.meter = 100;
    p1.wins = 1;
    p1.state = 'attack';
    p1.move = 'heavy';
    p1.moveTime = 14;
    p1.stateTime = 14;
    p1.hasHit = false;

    p2.x = 700;
    p2.y = 600;
    p2.facing = -1;
    p2.health = 33;
    p2.meter = 15;
    p2.wins = 0;
    p2.state = 'hit';
    p2.move = null;
    p2.moveTime = 0;
    p2.stateTime = 6;
    p2.hasHit = false;

    match.projectiles = [];
    const spark = new Spark(672, 480, '#ffb347', true);
    spark.life = 12;
    match.sparks = [spark];
    const dn = new DamageNumber(672, 420, '15', '#ffb347', true);
    dn.life = 30;
    match.damageNumbers = [dn];
    match.combo = { count: 3, damage: 29, timer: 60, owner: p1 };
    return;
  }

  if (shot === 'ko') {
    match.phase = 'roundEnd';
    match.phaseTime = 0;
    match.round = 2;
    match.timer = 12;
    match.timerFrames = 0;
    match.announce = 'K.O.!';
    match.winner = p1;
    match.shake = 0;
    match.hitstop = 0;

    p1.x = 560;
    p1.y = 600;
    p1.facing = 1;
    p1.health = 48;
    p1.meter = 80;
    p1.wins = 2;
    p1.state = 'win';
    p1.move = null;
    p1.moveTime = 0;
    p1.stateTime = 40;
    p1.hasHit = false;

    p2.x = 700;
    p2.y = 600;
    p2.facing = -1;
    p2.health = 0;
    p2.meter = 10;
    p2.wins = 0;
    p2.state = 'ko';
    p2.move = null;
    p2.moveTime = 0;
    p2.stateTime = 40;
    p2.hasHit = false;

    match.projectiles = [];
    const spark = new Spark(700, 470, '#aee6ff', true);
    spark.life = 10;
    match.sparks = [spark];
    match.damageNumbers = [];
    match.combo = { count: 0, damage: 0, timer: 0, owner: null };
    return;
  }
}
