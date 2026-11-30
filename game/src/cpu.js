// cpu.js — CPU opponent for Ember Clash round 2.
// Intentionally simple and beatable: walks in, blocks sometimes, and
// throws basic attacks in range. DOM-free.

export class CpuController {
  constructor() {
    this.plan = null;
    this.planTime = 0;
    this.holdBlock = 0;
  }

  decide(me, foe, match) {
    const blank = {
      left: false,
      right: false,
      jump: false,
      block: false,
      jab: false,
      kick: false,
      heavy: false,
      bolt: false,
    };

    // Still holding a block from an earlier decision: keep blocking,
    // no movement, no attacks.
    if (this.holdBlock > 0) {
      this.holdBlock--;
      this.planTime++;
      return { ...blank, block: true };
    }

    // Re-decide only every 6 frames; between decisions keep the previous
    // plan, but attack flags are true for exactly one decide frame.
    if (this.plan && this.planTime < 6) {
      this.planTime++;
      return {
        ...this.plan,
        jab: false,
        kick: false,
        heavy: false,
        bolt: false,
      };
    }

    this.planTime = 0;
    const plan = { ...blank };

    // Never attack while busy.
    if (me.busy) {
      this.plan = plan;
      return { ...plan };
    }

    const d = Math.abs(foe.x - me.x);
    const toward = foe.x >= me.x ? 1 : -1;

    // Low health and the foe is close: play defensive — retreat and
    // guard more often. Health only drops mid-round, so once this
    // triggers it stays on: low health = defensive.
    const retreating = me.health <= 25 && d <= 170;

    // Foe attacking nearby: sometimes turtle up for ~18 frames.
    // A retreating (low-health) CPU blocks more often.
    const blockRoll = retreating ? 0.55 : 0.35;
    if (foe.state === 'attack' && d <= 170 && Math.random() < blockRoll) {
      this.holdBlock = 18;
      plan.block = true;
      this.plan = plan;
      return { ...plan };
    }

    if (retreating) {
      // Walk AWAY from the foe instead of toward; no attacks while
      // retreating.
      if (toward > 0) plan.left = true;
      else plan.right = true;
      this.plan = plan;
      return { ...plan };
    }

    if (d > 150) {
      // Walk toward the foe; occasionally hop in from far away.
      if (toward > 0) plan.right = true;
      else plan.left = true;
      if (d > 260 && Math.random() < 0.02) plan.jump = true;
      this.plan = plan;
      return { ...plan };
    }

    // In range: pick an attack.
    if (foe.state === 'hit' && Math.random() < 0.5) {
      // Follow up on a staggered foe with a quick jab or kick.
      if (Math.random() < 0.5) plan.jab = true;
      else plan.kick = true;
    } else {
      const roll = Math.random();
      if (roll < 0.45) {
        plan.jab = true;
      } else if (roll < 0.75) {
        plan.kick = true;
      } else if (roll < 0.9) {
        plan.heavy = true;
      } else if (me.meter >= 40) {
        plan.bolt = true;
      } else {
        plan.jab = true;
      }
    }

    this.plan = plan;
    return { ...plan };
  }
}
