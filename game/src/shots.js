// Ember Clash — staged states for screenshots.
// ?shot=title | fight | ko poses the game exactly as a real match would look
// at that moment: real fighters, real HUD, real code paths. The loop calls
// stageShot() every frame while a shot is active, so the pose never drifts.

import { Spark } from './combat.js';

export function parseShot() {
  const q = new URLSearchParams(window.location.search);
  return q.get('shot');
}

export function stageShot(shot, match, renderer) {
  if (shot === 'fight') {
    // Mid-fight: Kess mid-kick, Rurik mid-jab, health already chipped,
    // a spark where the kick lands, meters half full, 47 seconds left.
    match.phase = 'fight';
    match.round = 1;
    match.timer = 47;
    match.announce = '';
    const p1 = match.p1;
    const p2 = match.p2;
    p1.x = 540;
    p2.x = 700;
    p1.y = 600;
    p2.y = 600;
    p1.facing = 1;
    p2.facing = -1;
    p1.health = 62;
    p2.health = 71;
    p1.meter = 55;
    p2.meter = 30;
    p1.state = 'attack';
    p1.move = 'kick';
    p1.moveTime = 9; // active frame
    p1.stateTime = 9;
    p2.state = 'attack';
    p2.move = 'jab';
    p2.moveTime = 6; // active frame
    p2.stateTime = 6;
    match.sparks = [new Spark(672, 480, '#ffb347', true)];
    match.sparks[0].life = 12;
    match.hitstop = 0;
  } else if (shot === 'ko') {
    // The round just ended: Rurik down, Kess standing victorious, K.O. banner,
    // Kess up two rounds to nil, timer stopped.
    match.phase = 'roundEnd';
    match.round = 2;
    match.timer = 12;
    match.announce = 'K.O.!';
    const p1 = match.p1;
    const p2 = match.p2;
    p1.x = 560;
    p2.x = 700;
    p1.y = 600;
    p2.y = 600;
    p1.facing = 1;
    p2.facing = -1;
    p1.health = 48;
    p2.health = 0;
    p1.meter = 80;
    p2.meter = 10;
    p1.wins = 2;
    p2.wins = 0;
    p1.state = 'win';
    p1.stateTime = 40;
    p2.state = 'ko';
    p2.stateTime = 40;
    match.winner = p1;
    match.sparks = [new Spark(700, 470, '#aee6ff', true)];
    match.sparks[0].life = 10;
  }
  // 'title' needs no staging: the title screen is the game's own state.
}
