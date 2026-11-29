// Ember Clash — every pixel the game draws.
// A canvas renderer: the Twin Forges stage, two procedural vector fighters
// with distinct silhouettes, hit sparks, projectiles, the HUD (health bars,
// round pips, timer, meters) and the title / announcement screens. No images:
// every sprite is drawn from shapes, so the game needs no asset files.

import { FLOOR_Y } from './fighters.js';

const W = 1280;
const H = 720;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  drawStage(t) {
    const ctx = this.ctx;
    // Foundry sky: ember glow on the left, frost haze on the right.
    const sky = ctx.createLinearGradient(0, 0, W, 0);
    sky.addColorStop(0, '#3a1c08');
    sky.addColorStop(0.5, '#241608');
    sky.addColorStop(1, '#0a2036');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, FLOOR_Y + 40);

    // Furnace glow, left; frost glow, right.
    const glowL = ctx.createRadialGradient(150, 420, 20, 150, 420, 320);
    glowL.addColorStop(0, 'rgba(255,120,30,0.55)');
    glowL.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = glowL;
    ctx.fillRect(0, 0, 500, FLOOR_Y);
    const glowR = ctx.createRadialGradient(1130, 420, 20, 1130, 420, 320);
    glowR.addColorStop(0, 'rgba(80,180,255,0.4)');
    glowR.addColorStop(1, 'rgba(80,180,255,0)');
    ctx.fillStyle = glowR;
    ctx.fillRect(780, 0, 500, FLOOR_Y);

    // Back wall bricks.
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 120; y < FLOOR_Y; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let x = (t * 0.2) % 90; x < W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 120);
      ctx.lineTo(x, FLOOR_Y);
      ctx.stroke();
    }

    // Hanging chains and the twin banners.
    ctx.strokeStyle = '#0d0a06';
    ctx.lineWidth = 5;
    for (const x of [300, 980]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 150);
      ctx.stroke();
    }
    this.drawBanner(300, 150, '#ff5a2a', '#ffb347', 'EMBER');
    this.drawBanner(980, 150, '#3fa9f5', '#aee6ff', 'FROST');

    // Furnace mouth (left) and ice crystal (right) as stage dressing.
    ctx.fillStyle = '#120a04';
    ctx.beginPath();
    ctx.arc(150, FLOOR_Y, 92, Math.PI, 0);
    ctx.fill();
    const fire = ctx.createRadialGradient(150, FLOOR_Y - 10, 6, 150, FLOOR_Y - 10, 80);
    fire.addColorStop(0, '#ffd23f');
    fire.addColorStop(0.5, '#ff7a1a');
    fire.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.arc(150, FLOOR_Y - 8, 78, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath();
    ctx.moveTo(1130, FLOOR_Y);
    ctx.lineTo(1100, FLOOR_Y - 120);
    ctx.lineTo(1130, FLOOR_Y - 150);
    ctx.lineTo(1160, FLOOR_Y - 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(1130, FLOOR_Y - 150);
    ctx.lineTo(1122, FLOOR_Y - 100);
    ctx.lineTo(1138, FLOOR_Y - 100);
    ctx.closePath();
    ctx.fill();

    // Stone floor with a glowing centre seam.
    const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    floor.addColorStop(0, '#4a3620');
    floor.addColorStop(1, '#241708');
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const x = 60 + i * 160;
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y);
      ctx.lineTo(x - 30, H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 46);
    ctx.lineTo(W, FLOOR_Y + 46);
    ctx.stroke();
    const seam = ctx.createLinearGradient(0, 0, W, 0);
    seam.addColorStop(0, 'rgba(255,90,42,0.8)');
    seam.addColorStop(0.5, 'rgba(255,210,63,0.8)');
    seam.addColorStop(1, 'rgba(63,169,245,0.8)');
    ctx.fillStyle = seam;
    ctx.fillRect(0, FLOOR_Y - 3, W, 5);
  }

  drawBanner(x, y, color, accent, label) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 52, y);
    ctx.lineTo(x + 52, y);
    ctx.lineTo(x + 52, y + 120);
    ctx.lineTo(x, y + 96);
    ctx.lineTo(x - 52, y + 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.translate(x, y + 58);
    ctx.rotate(0);
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }

  // One fighter, drawn from shapes in its current pose. The origin is the
  // fighter's feet; facing flips the drawing horizontally.
  drawFighter(f, t) {
    const ctx = this.ctx;
    const def = f.def;
    const h = def.height;
    const bulky = def.silhouette === 'bulky';
    const hipY = -h * 0.52;
    const shoulderY = -h * 0.86;
    const headR = bulky ? 26 : 22;

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // KO: lying on the floor.
    if (f.state === 'ko') {
      ctx.rotate(0.12 * f.facing);
      ctx.fillStyle = def.dark;
      roundRect(ctx, -70, -34, 140, 34, 14);
      ctx.fill();
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(-78, -22, headR, 0, Math.PI * 2);
      ctx.fill();
      // Dizzy stars.
      ctx.fillStyle = '#ffd23f';
      for (let i = 0; i < 3; i++) {
        const sx = -78 + i * 26 - 26;
        const sy = -58 - Math.sin(t * 0.12 + i) * 6;
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const bob = f.state === 'idle' ? Math.sin(t * 0.08 + f.x) * 3 : 0;
    const lean = f.state === 'hit' ? -0.22 : f.state === 'block' ? 0.08 : 0;
    ctx.rotate(lean);

    // Legs.
    const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 22 : 0;
    const crouch = f.state === 'block' ? 10 : 0;
    const pants = bulky ? '#1d3a5f' : '#5a1f0d';
    limb(ctx, 0, hipY + crouch, -16 + legSwing, 0, bulky ? 18 : 14, pants);
    limb(ctx, 0, hipY + crouch, 16 - legSwing, 0, bulky ? 18 : 14, pants);
    // Boots.
    ctx.fillStyle = '#17100a';
    ctx.fillRect(-26 + legSwing, -12, 22, 12);
    ctx.fillRect(6 - legSwing, -12, 22, 12);

    // Torso.
    ctx.fillStyle = def.color;
    const torsoW = bulky ? 64 : 48;
    roundRect(ctx, -torsoW / 2, shoulderY + bob, torsoW, hipY - shoulderY + 6, 12);
    ctx.fill();
    // Belt / chest plate.
    ctx.fillStyle = def.dark;
    ctx.fillRect(-torsoW / 2, hipY - 14 + bob, torsoW, 10);
    ctx.fillStyle = def.accent;
    ctx.fillRect(-8, hipY - 14 + bob, 16, 10);

    // Head.
    const headY = shoulderY - headR - 4 + bob;
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(6, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    if (def.id === 'ember') {
      // Spiky ember hair + headband.
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath();
      ctx.moveTo(-14, headY - 8);
      ctx.lineTo(-26, headY - 34);
      ctx.lineTo(-8, headY - 22);
      ctx.lineTo(2, headY - 38);
      ctx.lineTo(12, headY - 22);
      ctx.lineTo(26, headY - 30);
      ctx.lineTo(24, headY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(-16, headY - 12, 44, 6);
    } else {
      // Horned frost helm.
      ctx.fillStyle = '#7fb7d9';
      ctx.beginPath();
      ctx.arc(6, headY - 4, headR + 2, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#dfefff';
      ctx.beginPath();
      ctx.moveTo(-14, headY - 14);
      ctx.lineTo(-34, headY - 40);
      ctx.lineTo(-8, headY - 24);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(24, headY - 14);
      ctx.lineTo(42, headY - 40);
      ctx.lineTo(16, headY - 24);
      ctx.closePath();
      ctx.fill();
    }
    // Eye.
    ctx.fillStyle = '#1a0d05';
    ctx.beginPath();
    ctx.arc(14, headY - 2, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Arms and weapon, posed by state.
    this.drawArms(f, shoulderY + bob, headY);
    ctx.restore();
  }

  drawArms(f, shoulderY, headY) {
    const ctx = this.ctx;
    const def = f.def;
    const skin = '#f0c08a';
    const sx = 0;
    const sy = shoulderY + 12;

    const punchLen = def.silhouette === 'bulky' ? 78 : 66;
    const move = f.currentMove;
    const active = f.attackIsActive;
    const prog = move ? Math.min(1, f.moveTime / move.startup) : 0;

    // Rear arm stays tucked.
    limb(ctx, sx - 6, sy, -26, sy + 34, 12, skin);

    if (f.state === 'block') {
      // Guard up in front of the face.
      limb(ctx, sx, sy, 34, sy - 6, 13, skin);
      limb(ctx, sx, sy + 6, 36, sy + 22, 13, def.dark);
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(40, sy + 8, 8, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (f.state === 'attack' && move) {
      if (move.kind === 'punch') {
        const ext = 20 + prog * punchLen;
        limb(ctx, sx, sy, ext, sy + (active ? -4 : 4), 13, skin);
        ctx.fillStyle = def.accent;
        ctx.beginPath();
        ctx.arc(ext + 6, sy + (active ? -4 : 4), 9, 0, Math.PI * 2);
        ctx.fill();
        this.drawWeapon(f, ext + 6, sy, move);
        return;
      }
      if (move.kind === 'kick') {
        // Front leg extends; arms swing back for balance.
        const ext = 24 + prog * (def.silhouette === 'bulky' ? 118 : 104);
        const hipKickY = -f.height * 0.52;
        const footY = -f.height * 0.34;
        limb(ctx, sx, sy, -30, sy + 30, 12, skin);
        limb(ctx, 0, hipKickY, ext, footY, def.silhouette === 'bulky' ? 18 : 14, def.dark);
        ctx.fillStyle = def.accent;
        ctx.fillRect(ext - 4, footY - 8, 22, 14);
        return;
      }
      if (move.kind === 'uppercut' || move.kind === 'slam') {
        const raise = prog * 70;
        limb(ctx, sx, sy, 30, sy - 40 - raise * 0.4, 14, skin);
        ctx.fillStyle = def.accent;
        ctx.beginPath();
        ctx.arc(34, sy - 44 - raise * 0.4, 10, 0, Math.PI * 2);
        ctx.fill();
        this.drawWeapon(f, 34, sy - 44 - raise * 0.4, move);
        return;
      }
      if (move.kind === 'projectile') {
        // Both hands forward, charging the bolt.
        const ext = 26 + prog * 44;
        limb(ctx, sx, sy, ext, sy - 10, 12, skin);
        limb(ctx, sx, sy + 8, ext, sy + 8, 12, skin);
        if (prog > 0.4) {
          ctx.fillStyle = def.accent;
          ctx.globalAlpha = 0.4 + prog * 0.6;
          ctx.beginPath();
          ctx.arc(ext + 12, sy - 2, 10 + prog * 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        return;
      }
    }

    if (f.state === 'win') {
      // Raised fist.
      limb(ctx, sx, sy, 26, sy - 56, 13, skin);
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(28, sy - 60, 10, 0, Math.PI * 2);
      ctx.fill();
      limb(ctx, sx, sy + 6, -24, sy + 36, 12, skin);
      return;
    }

    // Idle / walk guard: fists up.
    limb(ctx, sx, sy, 30, sy - 8, 12, skin);
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(34, sy - 10, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWeapon(f, x, y, move) {
    const ctx = this.ctx;
    const def = f.def;
    if (def.weapon === 'sword') {
      ctx.strokeStyle = '#e8e8f0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 44, y - 14);
      ctx.stroke();
      ctx.strokeStyle = def.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 44, y - 14);
      ctx.lineTo(x + 58, y - 20);
      ctx.stroke();
    } else {
      // War hammer head.
      ctx.strokeStyle = '#6b4a1f';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 40, y - 18);
      ctx.stroke();
      ctx.fillStyle = '#9aa7b5';
      ctx.fillRect(x + 34, y - 34, 30, 26);
    }
  }

  drawProjectile(pr, t) {
    const ctx = this.ctx;
    const pulse = 1 + Math.sin(t * 0.4) * 0.12;
    const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, pr.radius * 2.2);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.35, pr.def.accent);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pr.def.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 0.8, 0, Math.PI * 2);
    ctx.fill();
    // Trail.
    ctx.fillStyle = pr.def.accent;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(pr.x - pr.dir * 26, pr.y, pr.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  drawSpark(spark) {
    const ctx = this.ctx;
    const a = spark.life / spark.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.min(1, a * 1.4);
    ctx.translate(spark.x, spark.y);
    ctx.strokeStyle = spark.color;
    ctx.lineWidth = spark.big ? 5 : 3;
    ctx.lineCap = 'round';
    for (const r of spark.rays) {
      const len = r.len * (0.5 + a * 0.5);
      ctx.beginPath();
      ctx.moveTo(r.dx * 4, r.dy * 4);
      ctx.lineTo(r.dx * len, r.dy * len);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, (spark.big ? 12 : 8) * a + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawHud(match) {
    const ctx = this.ctx;
    const { p1, p2 } = match;

    // Health bars.
    this.drawHealthBar(40, 28, 520, 30, p1.health, p1.def.color, false);
    this.drawHealthBar(720, 28, 520, 30, p2.health, p2.def.color, true);

    // Names.
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 4;
    ctx.fillText(`${p1.def.name} — ${p1.def.title}`, 40, 92);
    ctx.textAlign = 'right';
    ctx.fillText(`${p2.def.title} — ${p2.def.name}`, 1240, 92);
    ctx.shadowBlur = 0;

    // Timer.
    ctx.fillStyle = '#1c130c';
    ctx.beginPath();
    ctx.arc(640, 52, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(match.timer), 640, 54);

    // Round pips.
    this.drawPips(40, 102, p1.wins);
    this.drawPips(1240, 102, p2.wins, true);

    // Meters.
    this.drawMeter(40, 660, 300, p1.meter, p1.def.accent, false);
    this.drawMeter(940, 660, 300, p2.meter, p2.def.accent, true);
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#f3e6c8';
    ctx.textAlign = 'left';
    ctx.fillText('EMBER METER — J for bolt', 40, 652);
    ctx.textAlign = 'right';
    ctx.fillText('FROST METER — Right Shift for shard', 1240, 652);

    // Round label.
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`ROUND ${match.round}  ·  FIRST TO ${2}`, 640, 112);
  }

  drawHealthBar(x, y, w, h, health, color, flip) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 6);
    ctx.fill();
    const frac = Math.max(0, health / 100);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#ffd23f');
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, '#ff2e2e');
    ctx.fillStyle = grad;
    const bw = w * frac;
    if (flip) roundRect(ctx, x + w - bw, y, bw, h, 4);
    else roundRect(ctx, x, y, bw, h, 4);
    ctx.fill();
    // Damage ticks.
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 10; i++) {
      const tx = x + (w / 10) * i;
      ctx.beginPath();
      ctx.moveTo(tx, y);
      ctx.lineTo(tx, y + h);
      ctx.stroke();
    }
  }

  drawPips(x, y, wins, rightAlign) {
    const ctx = this.ctx;
    for (let i = 0; i < 2; i++) {
      const px = rightAlign ? x - i * 30 : x + i * 30;
      ctx.beginPath();
      ctx.arc(px - (rightAlign ? 10 : -10), y, 10, 0, Math.PI * 2);
      ctx.fillStyle = i < wins ? '#ffd23f' : 'rgba(255,255,255,0.18)';
      ctx.fill();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  drawMeter(x, y, w, meter, color, flip) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    roundRect(ctx, x - 3, y - 3, w + 6, 16, 5);
    ctx.fill();
    const bw = w * Math.max(0, meter / 100);
    ctx.fillStyle = meter >= 40 ? color : 'rgba(255,255,255,0.35)';
    if (flip) roundRect(ctx, x + w - bw, y, bw, 10, 4);
    else roundRect(ctx, x, y, bw, 10, 4);
    ctx.fill();
  }

  drawAnnouncement(text, sub, big) {
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ffd23f';
    ctx.font = `bold ${big ? 92 : 64}px "Trebuchet MS", sans-serif`;
    ctx.fillText(text, 640, 300);
    if (sub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
      ctx.fillText(sub, 640, 372);
    }
    ctx.restore();
  }

  drawTitle(t) {
    const ctx = this.ctx;
    // Dim the stage behind the title.
    ctx.fillStyle = 'rgba(10,6,2,0.55)';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255,90,42,0.8)';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
    ctx.fillText('EMBER CLASH', 640, 130);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#aee6ff';
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.fillText('— Duel of the Twin Forges —', 640, 198);
    ctx.restore();

    // Controls, two columns.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c9a86a';
    ctx.font = '16px "Trebuchet MS", sans-serif';
    const left = [
      'PLAYER 1 — KESS',
      'A / D — move      W — jump      S — block',
      'F — jab      G — kick      H — heavy uppercut',
      'J — ember bolt (needs 40 meter)',
    ];
    const right = [
      'PLAYER 2 — RURIK',
      '← / → — move      ↑ — jump      ↓ — block',
      ', — jab      . — kick      / — heavy slam',
      'Right Shift — frost shard (needs 40 meter)',
    ];
    left.forEach((line, i) => ctx.fillText(line, 120, 260 + i * 26));
    right.forEach((line, i) => ctx.fillText(line, 700, 260 + i * 26));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillText('Best of 3 rounds · 60 seconds a round · block to chip only 1 damage', 640, 386);

    // Fighter name tags under their feet on the floor (fighters are drawn
    // after this, on top of the dim overlay, so they read clearly).
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ff8a5c';
    ctx.fillText('KESS, the Ember Smith', 330, 628);
    ctx.fillStyle = '#7cc4f5';
    ctx.fillText('RURIK, the Frost Breaker', 950, 628);
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('fast blade · fire bolt', 330, 654);
    ctx.fillStyle = '#aee6ff';
    ctx.fillText('long reach · heavy slam', 950, 654);

    // Start button.
    const pulse = 1 + Math.sin(t * 0.1) * 0.04;
    ctx.save();
    ctx.translate(640, 668);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#c22e08';
    roundRect(ctx, -185, -30, 370, 60, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PRESS ENTER TO FIGHT', 0, 1);
    ctx.restore();
  }

  drawMatchEnd(match) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(10,6,2,0.6)';
    ctx.fillRect(0, 0, W, H);
    const w = match.winner;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 20;
    ctx.fillStyle = w ? w.def.accent : '#ffffff';
    ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
    ctx.fillText(`${w ? w.def.name : 'DRAW'} WINS THE DUEL`, 640, 260);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
    ctx.fillText(`${match.p1.wins} — ${match.p2.wins}   ·   ${w ? w.def.name + ', ' + w.def.title : 'no winner'} takes the forge`, 640, 340);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.fillText('Press Enter or click to fight again', 640, 420);
    ctx.restore();
  }
}
