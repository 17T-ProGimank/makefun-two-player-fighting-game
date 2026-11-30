// shots.js — staged screenshot poses for Ember Clash (round 3).
// parseShot reads ?shot= from the URL; stageShot poses the match exactly
// as a real match would look. stageShot is called EVERY frame while a shot
// is active, so it assigns every posed field on each call (no drift).
// The 'title' shot is a no-op: the title screen is the game's own state.

import { Projectile, Spark, DamageNumber } from './combat.js';

export function parseShot() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

function poseFighter(f, x, facing, health, meter, state, move, moveTime, stateTime, superBolt) {
  f.x = x;
  f.y = 600;
  f.vx = 0;
  f.vy = 0;
  f.grounded = true;
  f.facing = facing;
  f.health = health;
  f.meter = meter;
  f.state = state;
  f.move = move;
  f.moveTime = moveTime;
  f.stateTime = stateTime;
  f.superBolt = superBolt;
  f.hasHit = false;
  f.blocking = false;
}

export function stageShot(shot, match, renderer) {
  const p1 = match.p1;
  const p2 = match.p2;

  if (shot === 'title') {
    // Nothing: the title screen is the game's own state.
    return;
  }

  if (shot === 'clash') {
    // Two bolts about to collide in the Neon Night Market, Kess firing a
    // FORGE FURY super bolt.
    match.stage = 'market';
    match.phase = 'fight';
    match.round = 1;
    match.timer = 47;
    match.announce = '';
    match.winner = null;
    match.hitstop = 0;
    poseFighter(p1, 520, 1, 62, 0, 'attack', 'bolt', 14, 14, true);
    poseFighter(p2, 760, -1, 71, 30, 'attack', 'bolt', 18, 18, false);
    match.projectiles = [
      new Projectile(600, 470, 1, p1, p1.def, true),
      new Projectile(680, 470, -1, p2, p2.def, false),
    ];
    const spark = new Spark(640, 470, '#ffffff', true);
    spark.life = 12;
    match.sparks = [spark];
    const dn = new DamageNumber(640, 420, '12', '#ffb347', true);
    dn.life = 30;
    match.damageNumbers = [dn];
    match.combo = { count: 2, damage: 21, timer: 60, owner: p1 };
    match.superCallout = { text: 'FORGE FURY!', life: 40 };
    return;
  }

  if (shot === 'ready') {
    // Kess lands a heavy on the rooftop with a full meter, combo running.
    match.stage = 'rooftop';
    match.phase = 'fight';
    match.round = 2;
    match.timer = 31;
    match.announce = '';
    match.winner = null;
    match.hitstop = 0;
    p1.wins = 1;
    p2.wins = 0;
    poseFighter(p1, 540, 1, 48, 100, 'attack', 'heavy', 14, 14, false);
    poseFighter(p2, 700, -1, 33, 15, 'hit', null, 0, 6, false);
    match.projectiles = [];
    const spark = new Spark(672, 480, '#ffb347', true);
    spark.life = 12;
    match.sparks = [spark];
    const dn = new DamageNumber(672, 420, '15', '#ffb347', true);
    dn.life = 30;
    match.damageNumbers = [dn];
    match.combo = { count: 3, damage: 29, timer: 60, owner: p1 };
    match.superCallout = null;
    return;
  }

  if (shot === 'ko') {
    // Kess takes the duel in the dojo; Rurik is down.
    match.stage = 'dojo';
    match.phase = 'roundEnd';
    match.round = 2;
    match.timer = 12;
    match.announce = 'K.O.!';
    match.winner = p1;
    match.hitstop = 0;
    p1.wins = 2;
    p2.wins = 0;
    poseFighter(p1, 560, 1, 48, 80, 'win', null, 0, 40, false);
    poseFighter(p2, 700, -1, 0, 10, 'ko', null, 0, 40, false);
    match.projectiles = [];
    const spark = new Spark(700, 470, '#aee6ff', true);
    spark.life = 10;
    match.sparks = [spark];
    match.damageNumbers = [];
    match.combo = { count: 0, damage: 0, timer: 0, owner: null };
    match.superCallout = null;
    return;
  }
}
