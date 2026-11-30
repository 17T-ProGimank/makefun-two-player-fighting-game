// cpu.js — the VS CPU opponent for Ember Clash (round 3).
// Picks an input snapshot for the CPU fighter every few frames and holds a
// simple movement/block plan between decisions. Attack presses are true for
// exactly one decision frame, then cleared. Difficulty tunes how often it
// re-decides and how likely it is to block, jump, follow up a hit and spend
// meter on a bolt. The controller is intentionally simple and beatable.
// DOM-free: pure logic, no canvas or window access.

const DIFFICULTY_PARAMS = {
  easy: { redecide: 10, blockChance: 0.20, jumpChance: 0.01, followUpChance: 0.30, boltChance: 0.05 },
  normal: { redecide: 6, blockChance: 0.35, jumpChance: 0.02, followUpChance: 0.50, boltChance: 0.10 },
  hard: { redecide: 4, blockChance: 0.50, jumpChance: 0.04, followUpChance: 0.70, boltChance: 0.25 },
};

function blankInput() {
  return { left: false, right: false, jump: false, block: false, jab: false, kick: false, heavy: false, bolt: false };
}

export class CpuController {
  constructor(difficulty = 'normal') {
    this.difficulty = 'normal';
    this.setDifficulty(difficulty);
    this.plan = null;
    this.planTime = 0;
    this.holdBlock = 0;
  }

  setDifficulty(d) {
    if (Object.prototype.hasOwnProperty.call(DIFFICULTY_PARAMS, d)) {
      this.difficulty = d;
    }
  }

  decide(me, foe, match) {
    const params = DIFFICULTY_PARAMS[this.difficulty];
    // Never attack while busy; drop any held plan.
    if (me.busy) {
      this.plan = null;
      this.planTime = 0;
      return blankInput();
    }
    // A block hold from an earlier decision: keep blocking, nothing else.
    if (this.holdBlock > 0) {
      this.holdBlock--;
      const snap = blankInput();
      snap.block = true;
      return snap;
    }
    this.planTime++;
    if (this.plan && this.planTime < params.redecide) {
      // Between decisions: keep the movement plan, no fresh attacks.
      const snap = { ...this.plan };
      snap.jab = false;
      snap.kick = false;
      snap.heavy = false;
      snap.bolt = false;
      snap.jump = false;
      return snap;
    }
    // Fresh decision.
    this.planTime = 0;
    const plan = blankInput();
    const d = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 'right' : 'left';
    if (foe.state === 'attack' && d < 170 && Math.random() < params.blockChance) {
      // Block the incoming attack for ~18 frames.
      this.holdBlock = 18;
      this.plan = blankInput();
      const snap = blankInput();
      snap.block = true;
      return snap;
    } else if (d > 150) {
      // Too far: walk toward the foe, occasionally jump in from range.
      plan[toward] = true;
      if (d > 260 && Math.random() < params.jumpChance) plan.jump = true;
    } else if (foe.state === 'hit' && Math.random() < params.followUpChance) {
      // Foe is reeling: follow up with a quick jab or kick.
      plan[Math.random() < 0.5 ? 'jab' : 'kick'] = true;
    } else if (me.meter >= 40 && Math.random() < params.boltChance) {
      // Roll bolt first when there is meter to spend on it.
      plan.bolt = true;
    } else {
      // In-range attack mix: jab 45% / kick 30% / heavy 15%.
      // The last 10% is the bolt share: with no meter it stays idle.
      const roll = Math.random();
      if (roll < 0.45) plan.jab = true;
      else if (roll < 0.75) plan.kick = true;
      else if (roll < 0.90) plan.heavy = true;
    }
    const snap = { ...plan };
    // Attack presses live for exactly one decision frame.
    plan.jab = false;
    plan.kick = false;
    plan.heavy = false;
    plan.bolt = false;
    plan.jump = false;
    this.plan = plan;
    return snap;
  }
}
