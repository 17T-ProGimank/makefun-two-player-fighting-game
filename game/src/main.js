// main.js — boot + 60fps loop for Ember Clash round 2.

import { Fighter } from './fighters.js';
import { Match } from './combat.js';
import { Renderer } from './render.js';
import { Keyboard } from './input.js';
import { SoundBank } from './audio.js';
import { CpuController } from './cpu.js';
import { parseShot, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const ctx = renderer.ctx;
const keyboard = new Keyboard();
keyboard.attach(canvas);
const sounds = new SoundBank();
const cpu = new CpuController();

const p1 = new Fighter('ember', 430, 1);
const p2 = new Fighter('frost', 850, -1);
const match = new Match(p1, p2);

let screen = 'title'; // 'title' | 'match'
let selectedMode = 'versus'; // 'versus' | 'cpu'
let frame = 0;
const STEP = 1000 / 60;
let last = 0;
let acc = 0;
const shot = parseShot();

// Attack/jump presses made during hitstop are stashed and replayed on the
// first frame the match runs again.
const pendingInput = { p1: null, p2: null };

function startMatch() {
  sounds.unlock();
  match.startMatch();
  screen = 'match';
}

// Move attack/jump presses out of an input snapshot into a stash object.
function stripAttacks(input) {
  const stashed = {};
  for (const key of ['jump', 'jab', 'kick', 'heavy', 'bolt']) {
    if (input[key]) {
      stashed[key] = true;
      input[key] = false;
    }
  }
  return stashed;
}

function mergeStash(input, stash) {
  if (!stash) return;
  for (const key of Object.keys(stash)) {
    input[key] = true;
  }
}

function step() {
  frame++;

  let input1 = keyboard.readPlayer('p1');
  let input2 =
    selectedMode === 'cpu'
      ? cpu.decide(p2, p1, match)
      : keyboard.readPlayer('p2');

  const shotActive =
    shot === 'clash' || shot === 'ready' || shot === 'ko';

  // Hitstop stash: strip attack/jump presses into pendingInput while the
  // match is frozen; replay them on the first frame it runs again.
  if (match.hitstop > 0 && screen === 'match' && !shotActive) {
    const s1 = stripAttacks(input1);
    const s2 = stripAttacks(input2);
    pendingInput.p1 = { ...(pendingInput.p1 || {}), ...s1 };
    pendingInput.p2 = { ...(pendingInput.p2 || {}), ...s2 };
  } else {
    mergeStash(input1, pendingInput.p1);
    mergeStash(input2, pendingInput.p2);
    pendingInput.p1 = null;
    pendingInput.p2 = null;
  }

  if (screen === 'title') {
    if (keyboard.leftPressed || keyboard.rightPressed) {
      selectedMode = selectedMode === 'versus' ? 'cpu' : 'versus';
    }
    if (keyboard.onePressed) selectedMode = 'versus';
    if (keyboard.twoPressed) selectedMode = 'cpu';
    if (keyboard.enterPressed || keyboard.clicked) {
      if (keyboard.clicked) {
        selectedMode = keyboard.clicked.x < 640 ? 'versus' : 'cpu';
      }
      startMatch();
    }
  } else if (screen === 'match') {
    if (match.phase === 'matchEnd' && (keyboard.enterPressed || keyboard.clicked)) {
      match.startMatch();
    }

    if (shotActive) {
      stageShot(shot, match, renderer);
    } else {
      match.update(input1, input2);
    }

    // Drain sound cues.
    for (const event of match.events) {
      if (event === 'swing') sounds.swing();
      else if (event === 'hit') sounds.hit();
      else if (event === 'block') sounds.block();
      else if (event === 'bolt') sounds.bolt();
      else if (event === 'ko') sounds.ko();
      else if (event === 'round') sounds.round();
      else if (event === 'win') sounds.win();
    }
    match.events.length = 0;

    // Swing whoosh at the start of each attack.
    for (const fighter of [p1, p2]) {
      if (fighter.state === 'attack' && fighter.moveTime === 1) {
        sounds.swing();
      }
    }
  }

  keyboard.endFrame();
}

function draw() {
  ctx.save();
  if (match.shake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * match.shake * 2,
      (Math.random() - 0.5) * match.shake * 2,
    );
  }
  renderer.drawStage(frame);

  if (screen === 'title') {
    renderer.drawTitle(frame, selectedMode);
    // Pose the fighters standing on the floor under their name tags.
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
    for (const spark of match.sparks) renderer.drawSpark(spark);
    for (const dn of match.damageNumbers) renderer.drawDamageNumber(dn);
    renderer.drawHud(match);
    if (match.announce) {
      const big = match.announce === 'K.O.!' || match.announce === 'FIGHT!';
      renderer.drawAnnouncement(match.announce, '', big);
    }
    if (match.phase === 'matchEnd') {
      renderer.drawMatchEnd(match);
    }
  }

  ctx.restore();
}

function loop(ts) {
  if (!last) last = ts;
  acc += ts - last;
  last = ts;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    step();
    acc -= STEP;
    steps++;
  }
  draw();
  requestAnimationFrame(loop);
}

window.__duel = {
  p1,
  p2,
  match,
  startMatch,
  get screen() {
    return screen;
  },
  get mode() {
    return selectedMode;
  },
};

// A staged screenshot pose renders instead of the title screen.
if (shot === 'clash' || shot === 'ready' || shot === 'ko') {
  startMatch();
}

requestAnimationFrame(loop);
