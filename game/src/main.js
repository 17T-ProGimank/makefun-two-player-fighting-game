// main.js — boot + 60fps fixed-step loop for Ember Clash (round 3).
// Wires fighters, combat, rendering, keyboard, sound, CPU and screenshot
// poses together. The title screen handles mode / stage / difficulty
// selection; the match itself is driven by Match.update. Attack and jump
// presses made during hitstop are stashed and replayed on the first frame
// the match runs again. No network, no build step.

import { Fighter } from './fighters.js';
import { Match } from './combat.js';
import { Renderer } from './render.js';
import { Keyboard } from './input.js';
import { SoundBank } from './audio.js';
import { CpuController } from './cpu.js';
import { parseShot, stageShot } from './shots.js';

const STEP = 1000 / 60;
const ATTACK_KEYS = ['jump', 'jab', 'kick', 'heavy', 'bolt'];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const renderer = new Renderer(canvas);
const keyboard = new Keyboard();
keyboard.attach(canvas);
const sounds = new SoundBank();
const cpu = new CpuController();

const p1 = new Fighter('ember', 430, 1);
const p2 = new Fighter('frost', 850, -1);
const match = new Match(p1, p2);

let screen = 'title'; // 'title' | 'match'
let selectedMode = 'versus'; // 'versus' | 'cpu'
let selectedStage = 'forge'; // 'forge' | 'market' | 'rooftop' | 'dojo'
let selectedDifficulty = 'normal'; // 'easy' | 'normal' | 'hard'
let frame = 0;
let last = 0;
let acc = 0;
const shot = parseShot();
const pendingInput = { p1: null, p2: null };

function startMatch() {
  sounds.unlock();
  match.stage = selectedStage;
  cpu.setDifficulty(selectedDifficulty);
  match.startMatch();
  screen = 'match';
}

function handleTitleClick(click) {
  // Difficulty row (CPU mode only): y 527..563.
  if (selectedMode === 'cpu' && click.y >= 527 && click.y <= 563) {
    if (click.x >= 340 && click.x <= 490) {
      selectedDifficulty = 'easy';
      cpu.setDifficulty('easy');
    } else if (click.x >= 565 && click.x <= 715) {
      selectedDifficulty = 'normal';
      cpu.setDifficulty('normal');
    } else if (click.x >= 790 && click.x <= 940) {
      selectedDifficulty = 'hard';
      cpu.setDifficulty('hard');
    }
    return;
  }
  // Stage strip: y 690..715.
  if (click.y >= 690 && click.y <= 715) {
    if (click.x >= 245 && click.x <= 395) selectedStage = 'forge';
    else if (click.x >= 465 && click.x <= 615) selectedStage = 'market';
    else if (click.x >= 685 && click.x <= 835) selectedStage = 'rooftop';
    else if (click.x >= 905 && click.x <= 1055) selectedStage = 'dojo';
    return;
  }
  // Anywhere else: pick the mode by side and start.
  selectedMode = click.x < 640 ? 'versus' : 'cpu';
  startMatch();
}

function handleTitleInput() {
  if (keyboard.leftPressed !== keyboard.rightPressed) {
    selectedMode = selectedMode === 'versus' ? 'cpu' : 'versus';
  }
  if (keyboard.onePressed) selectedMode = 'versus';
  if (keyboard.twoPressed) selectedMode = 'cpu';
  if (keyboard.threePressed) selectedStage = 'forge';
  if (keyboard.fourPressed) selectedStage = 'market';
  if (keyboard.fivePressed) selectedStage = 'rooftop';
  if (keyboard.sixPressed) selectedStage = 'dojo';
  if (keyboard.sevenPressed) {
    selectedDifficulty = 'easy';
    cpu.setDifficulty('easy');
  }
  if (keyboard.eightPressed) {
    selectedDifficulty = 'normal';
    cpu.setDifficulty('normal');
  }
  if (keyboard.ninePressed) {
    selectedDifficulty = 'hard';
    cpu.setDifficulty('hard');
  }
  if (keyboard.clicked) {
    handleTitleClick(keyboard.clicked);
  } else if (keyboard.enterPressed) {
    startMatch();
  }
}

function step() {
  frame++;
  const input1 = keyboard.readPlayer('p1');
  const input2 = selectedMode === 'cpu' ? cpu.decide(p2, p1, match) : keyboard.readPlayer('p2');

  // Hitstop stash: presses made while frozen are replayed on the first
  // frame the match runs again.
  if (match.hitstop > 0 && screen === 'match' && !shot) {
    for (const [key, input] of [['p1', input1], ['p2', input2]]) {
      if (!pendingInput[key]) pendingInput[key] = { jump: false, jab: false, kick: false, heavy: false, bolt: false };
      for (const k of ATTACK_KEYS) {
        if (input[k]) pendingInput[key][k] = true;
        input[k] = false;
      }
    }
  } else {
    for (const [key, input] of [['p1', input1], ['p2', input2]]) {
      const pending = pendingInput[key];
      if (pending) {
        for (const k of ATTACK_KEYS) if (pending[k]) input[k] = true;
        pendingInput[key] = null;
      }
    }
  }

  if (screen === 'title') {
    handleTitleInput();
  } else if (match.phase === 'matchEnd' && (keyboard.enterPressed || keyboard.clicked)) {
    match.startMatch();
  }

  if (!shot) {
    match.update(input1, input2);
  } else if (shot === 'clash' || shot === 'ready' || shot === 'ko') {
    stageShot(shot, match, renderer);
  }
  // shot === 'title': nothing; the title screen is the game's own state.

  // Swing whoosh on the first frame of any attack.
  for (const f of [p1, p2]) {
    if (f.state === 'attack' && f.moveTime === 1) sounds.swing();
  }

  // Drain sound events.
  for (const ev of match.events.splice(0)) {
    if (ev === 'swing') sounds.swing();
    else if (ev === 'hit') sounds.hit();
    else if (ev === 'block') sounds.block();
    else if (ev === 'bolt') sounds.bolt();
    else if (ev === 'ko') sounds.ko();
    else if (ev === 'round') sounds.round();
    else if (ev === 'win') sounds.win();
    else if (ev === 'super') sounds.super();
  }

  keyboard.endFrame();
}

function draw() {
  ctx.save();
  if (match.shake > 0) {
    ctx.translate((Math.random() - 0.5) * match.shake * 2, (Math.random() - 0.5) * match.shake * 2);
  }
  if (screen === 'title') {
    renderer.drawStage(frame, selectedStage);
    renderer.drawTitle(frame, selectedMode, selectedStage, selectedDifficulty);
    p1.x = 330; p1.y = 600; p1.facing = 1; p1.state = 'idle'; p1.stateTime = 0; p1.move = null; p1.moveTime = 0;
    p2.x = 950; p2.y = 600; p2.facing = -1; p2.state = 'idle'; p2.stateTime = 0; p2.move = null; p2.moveTime = 0;
    renderer.drawFighter(p1, frame);
    renderer.drawFighter(p2, frame);
  } else {
    renderer.drawStage(frame, match.stage);
    for (const pr of match.projectiles) renderer.drawProjectile(pr, frame);
    renderer.drawFighter(p1, frame);
    renderer.drawFighter(p2, frame);
    for (const s of match.sparks) renderer.drawSpark(s);
    for (const dn of match.damageNumbers) renderer.drawDamageNumber(dn);
    renderer.drawHud(match);
    if (match.superCallout) {
      renderer.drawSuperCallout(match.superCallout.text, match.superCallout.life);
    }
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
  let delta = ts - last;
  last = ts;
  if (delta > 250) delta = 250;
  acc += delta;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    step();
    acc -= STEP;
    steps++;
  }
  if (steps === 5) acc = 0;
  draw();
  requestAnimationFrame(loop);
}

window.__duel = {
  p1,
  p2,
  match,
  startMatch,
  get screen() { return screen; },
  get mode() { return selectedMode; },
  get stage() { return selectedStage; },
  get difficulty() { return selectedDifficulty; },
};

// Posed screenshot shots render the match, not the title screen.
if (shot === 'clash' || shot === 'ready' || shot === 'ko') {
  startMatch();
}

requestAnimationFrame(loop);
