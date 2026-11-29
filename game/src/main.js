// Ember Clash — boot and game loop.
// States: title -> match (intro -> fight -> roundEnd -> matchEnd) -> title.
// Runs at a fixed 60 steps a second with requestAnimationFrame; hitstop
// freezes the fighters for a few frames so hits land with weight.

import { Fighter } from './fighters.js';
import { Match } from './combat.js';
import { Renderer } from './render.js';
import { Keyboard } from './input.js';
import { SoundBank } from './audio.js';
import { parseShot, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const keyboard = new Keyboard();
keyboard.attach(canvas);
const sounds = new SoundBank();

const p1 = new Fighter('ember', 430, 1);
const p2 = new Fighter('frost', 850, -1);
const match = new Match(p1, p2);

let screen = 'title'; // title | match
let frame = 0;
let last = 0;
let acc = 0;
const STEP = 1000 / 60;
const shot = parseShot();
// Attack/jump presses made during hitstop are stashed and replayed on the
// first frame the match runs again, so a press is never eaten by the freeze.
const pendingInput = { p1: null, p2: null };

function stashOrMerge(player, input) {
  const atk = {};
  for (const k of ['jump', 'jab', 'kick', 'heavy', 'bolt']) if (input[k]) atk[k] = true;
  if (Object.keys(atk).length > 0) {
    pendingInput[player] = { ...(pendingInput[player] ?? {}), ...atk };
    return { ...input, jump: false, jab: false, kick: false, heavy: false, bolt: false };
  }
  return input;
}

function startMatch() {
  sounds.unlock();
  match.startMatch();
  screen = 'match';
}

function step() {
  frame++;
  let input1 = keyboard.readPlayer('p1');
  let input2 = keyboard.readPlayer('p2');

  if (match.hitstop > 0 && screen === 'match' && !shot) {
    input1 = stashOrMerge('p1', input1);
    input2 = stashOrMerge('p2', input2);
  } else {
    if (pendingInput.p1) {
      input1 = { ...input1, ...pendingInput.p1 };
      pendingInput.p1 = null;
    }
    if (pendingInput.p2) {
      input2 = { ...input2, ...pendingInput.p2 };
      pendingInput.p2 = null;
    }
  }

  if (screen === 'title') {
    if (keyboard.enterPressed || keyboard.clicked) startMatch();
  } else if (screen === 'match') {
    if (match.phase === 'matchEnd' && (keyboard.enterPressed || keyboard.clicked)) {
      match.startMatch();
    }
    if (!shot) {
      match.update(input1, input2);
    } else if (shot === 'fight' || shot === 'ko') {
      // Staged screenshot: hold the posed state, do not advance the match.
      stageShot(shot, match, renderer);
    }
    // Drain sound cues.
    for (const ev of match.events.splice(0)) {
      if (ev === 'swing') sounds.swing();
      else if (ev === 'hit') sounds.hit();
      else if (ev === 'block') sounds.block();
      else if (ev === 'bolt') sounds.bolt();
      else if (ev === 'ko') sounds.ko();
      else if (ev === 'round') sounds.round();
      else if (ev === 'win') sounds.win();
    }
  }

  // Swing whoosh when an attack starts.
  for (const f of [p1, p2]) {
    if (f.state === 'attack' && f.moveTime === 1) sounds.swing();
  }
  keyboard.endFrame();
}

function draw() {
  const ctx = renderer.ctx;
  ctx.save();
  if (match.shake > 0) {
    ctx.translate((Math.random() - 0.5) * match.shake * 2, (Math.random() - 0.5) * match.shake * 2);
  }
  renderer.drawStage(frame);
  if (screen === 'title') {
    // Title text and button first (dim overlay), then the fighters on top
    // so they stand bright on the floor, flanking the button.
    renderer.drawTitle(frame);
    p1.x = 330;
    p1.y = 600;
    p1.facing = 1;
    p1.state = 'idle';
    p2.x = 950;
    p2.y = 600;
    p2.facing = -1;
    p2.state = 'idle';
    renderer.drawFighter(p1, frame);
    renderer.drawFighter(p2, frame);
  } else {
    for (const pr of match.projectiles) renderer.drawProjectile(pr, frame);
    renderer.drawFighter(p1, frame);
    renderer.drawFighter(p2, frame);
    for (const s of match.sparks) renderer.drawSpark(s);
    renderer.drawHud(match);
    if (match.announce) {
      const big = match.announce === 'K.O.!' || match.announce === 'FIGHT!';
      renderer.drawAnnouncement(match.announce, '', big);
    }
    if (match.phase === 'matchEnd') renderer.drawMatchEnd(match);
  }
  ctx.restore();
}

function loop(ts) {
  if (!last) last = ts;
  acc += ts - last;
  last = ts;
  let guard = 0;
  while (acc >= STEP && guard < 5) {
    step();
    acc -= STEP;
    guard++;
  }
  draw();
  requestAnimationFrame(loop);
}

// Debug hook for headless play-tests: window.__duel exposes live state.
window.__duel = { p1, p2, match, startMatch, get screen() { return screen; } };

// Staged screenshots start the match immediately so the posed fight/KO
// states render instead of the title screen.
if (shot === 'fight' || shot === 'ko') startMatch();

requestAnimationFrame(loop);
