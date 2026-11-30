import { FLOOR_Y } from './fighters.js';

const W = 1280;
const H = 720;

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function star(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this._t = 0;
  }

  drawStage(t) {
    const ctx = this.ctx;
    this._t = t;

    // Foundry sky
    const sky = ctx.createLinearGradient(0, 0, W, 0);
    sky.addColorStop(0, '#3a1c08');
    sky.addColorStop(0.5, '#241608');
    sky.addColorStop(1, '#0a2036');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, FLOOR_Y + 40);

    // Furnace glow (left) — pulsing forge glow, radius/alpha pulse with sin(t*0.05)
    const pulse = Math.sin(t * 0.05);
    const furnaceAlpha = 0.45 + 0.12 * pulse;
    const furnaceR = 320 * (1 + 0.1 * pulse);
    let g = ctx.createRadialGradient(150, 420, 0, 150, 420, furnaceR);
    g.addColorStop(0, `rgba(255,120,30,${furnaceAlpha.toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(150, 420, furnaceR, 0, Math.PI * 2);
    ctx.fill();

    // Frost glow (right)
    g = ctx.createRadialGradient(1130, 420, 0, 1130, 420, 320);
    g.addColorStop(0, 'rgba(80,180,255,0.4)');
    g.addColorStop(1, 'rgba(80,180,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(1130, 420, 320, 0, Math.PI * 2);
    ctx.fill();

    // Back-wall brick lines
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let y = 120; y <= FLOOR_Y; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    const drift = (t * 0.15) % 90;
    for (let x = drift; x <= W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 120);
      ctx.lineTo(x, FLOOR_Y);
      ctx.stroke();
    }
    ctx.restore();

    // Hanging chains (decorative) with a hook circle at the end
    const chains = [
      { x: 180, bottom: 120 },
      { x: 640, bottom: 90 },
      { x: 1100, bottom: 140 },
      { x: 300, bottom: 150 },
      { x: 980, bottom: 150 },
    ];
    for (const c of chains) {
      ctx.save();
      ctx.strokeStyle = '#0d0a06';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(c.x, 0);
      ctx.lineTo(c.x, c.bottom);
      ctx.stroke();
      ctx.fillStyle = '#1c150c';
      for (let y = 8; y < c.bottom; y += 14) {
        ctx.beginPath();
        ctx.arc(c.x, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // hook
      ctx.strokeStyle = '#0d0a06';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(c.x, c.bottom + 5, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Banners hanging from the chains
    this.drawBanner(300, 150, '#c22e08', '#ffb347', 'EMBER');
    this.drawBanner(980, 150, '#155a9e', '#aee6ff', 'FROST');

    // Stone floor
    const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    floor.addColorStop(0, '#4a3620');
    floor.addColorStop(1, '#241708');
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let x = 55; x <= W; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 664);
    ctx.lineTo(W, 664);
    ctx.stroke();
    ctx.restore();

    // Glowing centre seam
    const seam = ctx.createLinearGradient(0, 0, W, 0);
    seam.addColorStop(0, '#ff5a2a');
    seam.addColorStop(0.5, '#ffd23f');
    seam.addColorStop(1, '#3fa9f5');
    ctx.save();
    ctx.shadowColor = '#ffd23f';
    ctx.shadowBlur = 10;
    ctx.fillStyle = seam;
    ctx.fillRect(0, FLOOR_Y - 3, W, 5);
    ctx.restore();

    // Furnace mouth (left): dark half-disc with inner fire
    ctx.save();
    ctx.fillStyle = '#160b04';
    ctx.beginPath();
    ctx.arc(150, FLOOR_Y, 92, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    const fire = ctx.createRadialGradient(150, FLOOR_Y - 10, 0, 150, FLOOR_Y - 10, 78);
    fire.addColorStop(0, '#ffd23f');
    fire.addColorStop(0.55, '#ff7a1a');
    fire.addColorStop(1, 'rgba(255,90,42,0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.arc(150, FLOOR_Y, 72, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // flickering flames
    ctx.fillStyle = 'rgba(255,122,26,0.85)';
    for (let i = 0; i < 3; i++) {
      const fx = 120 + i * 30;
      const fh = 34 + Math.sin(t * 0.2 + i * 2) * 8;
      ctx.beginPath();
      ctx.moveTo(fx - 12, FLOOR_Y - 6);
      ctx.lineTo(fx, FLOOR_Y - 6 - fh);
      ctx.lineTo(fx + 12, FLOOR_Y - 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Ice crystals (right)
    ctx.save();
    ctx.fillStyle = 'rgba(174,230,255,0.55)';
    ctx.strokeStyle = '#aee6ff';
    ctx.lineWidth = 2;
    const crystals = [
      [1096, 1112, 516, 1128],
      [1120, 1136, 492, 1152],
      [1148, 1164, 532, 1180],
    ];
    for (const [x1, px, py, x2] of crystals) {
      ctx.beginPath();
      ctx.moveTo(x1, FLOOR_Y);
      ctx.lineTo(px, py);
      ctx.lineTo(x2, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Anvil at centre-back, on the floor line
    ctx.save();
    ctx.fillStyle = '#2b2f36';
    // top plate + horn
    ctx.fillRect(596, 552, 88, 12);
    ctx.beginPath();
    ctx.moveTo(684, 552);
    ctx.lineTo(716, 558);
    ctx.lineTo(684, 564);
    ctx.closePath();
    ctx.fill();
    // waist + base
    ctx.fillRect(628, 564, 24, 20);
    ctx.fillRect(606, 584, 68, 16);
    // top edge highlight
    ctx.strokeStyle = '#565d66';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(596, 552);
    ctx.lineTo(684, 552);
    ctx.stroke();
    ctx.restore();

    // Molten-metal pour stream from the top
    ctx.save();
    const pour = ctx.createLinearGradient(0, 0, 0, 150);
    pour.addColorStop(0, '#ffe27a');
    pour.addColorStop(0.5, '#ff7a1a');
    pour.addColorStop(1, '#ff5a2a');
    ctx.shadowColor = '#ff7a1a';
    ctx.shadowBlur = 12;
    ctx.fillStyle = pour;
    ctx.fillRect(696, 0, 8, 150);
    ctx.restore();
    // falling drips
    for (let i = 0; i < 4; i++) {
      const dy = ((t * 1.4 + i * 53) % 130) + 20;
      const dx = 700 + (i % 2 === 0 ? 2 : -2);
      ctx.save();
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Drifting ember particles
    for (let i = 0; i < 24; i++) {
      const ex = (i * 167 + t * 0.6) % 1280;
      const ey = FLOOR_Y - ((i * 61 + t * 0.9) % 520);
      const alpha = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.1 + i * 1.7));
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, Math.min(1, alpha));
      ctx.fillStyle = i % 2 === 0 ? '#ffb347' : '#ff7a1a';
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawBanner(x, y, color, accent, label) {
    const ctx = this.ctx;
    ctx.save();
    // pennant: 52 wide, 120 tall, notched bottom
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 26, y);
    ctx.lineTo(x + 26, y);
    ctx.lineTo(x + 26, y + 120);
    ctx.lineTo(x, y + 96);
    ctx.lineTo(x - 26, y + 120);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // hanging rod
    ctx.strokeStyle = '#6b4a1f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 30, y);
    ctx.lineTo(x + 30, y);
    ctx.stroke();
    // label, vertical down the pennant
    ctx.translate(x, y + 60);
    ctx.rotate(Math.PI / 2);
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }

  drawFighter(f, t) {
    const ctx = this.ctx;
    const def = f.def;
    const h = f.height;
    const bulky = def.silhouette === 'bulky';
    const headR = bulky ? 26 : 22;
    const pants = bulky ? '#1d3a5f' : '#5a1f0d';
    const crouch = f.state === 'block' ? 10 : 0;
    const bob = f.state === 'idle' ? Math.sin(t * 0.08 + f.x) * 3 : 0;
    const hipY = -h * 0.52 + crouch;
    const shoulderY = -h * 0.86 + crouch + bob;
    const headY = shoulderY - headR - 4;

    ctx.save();
    ctx.translate(f.x, f.y);
    // shadow under the feet
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 3, f.width * 0.8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(f.facing, 1);

    if (f.state === 'ko') {
      // lying body + head + dizzy stars
      ctx.fillStyle = def.color;
      roundRect(ctx, -h * 0.42, -22, h * 0.84, 22, 10);
      ctx.fill();
      ctx.fillStyle = def.dark;
      ctx.fillRect(-8, -22, 10, 22);
      ctx.fillStyle = '#f0c08a';
      ctx.beginPath();
      ctx.arc(h * 0.48, -16, headR, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        star(ctx, h * 0.48 - 26 + i * 26, -46 + Math.sin(t * 0.12 + i * 2.1) * 5, 7, def.accent);
      }
      ctx.restore();
      return;
    }

    const lean = f.state === 'hit' ? -0.22 : f.state === 'block' ? 0.08 : 0;
    if (lean !== 0) ctx.rotate(lean);

    const move = f.currentMove;
    const kicking = f.state === 'attack' && move && move.kind === 'kick';
    const swing = Math.sin(f.walkPhase) * 22;
    const jumping = f.state === 'jump';

    // Legs
    if (kicking) {
      // front leg is drawn extended by drawArms; only the planted rear leg here
      limb(ctx, -6, hipY, -12, -2, 13, pants);
      ctx.fillStyle = '#241708';
      ctx.fillRect(-19, -8, 14, 8);
    } else if (jumping) {
      limb(ctx, -6, hipY, -14, -26, 13, pants);
      limb(ctx, 6, hipY, 12, -16, 13, pants);
      ctx.fillStyle = '#241708';
      ctx.fillRect(-21, -32, 14, 8);
      ctx.fillRect(5, -22, 14, 8);
    } else {
      limb(ctx, -6, hipY, -10 - swing, -2, 13, pants);
      limb(ctx, 6, hipY, 10 + swing, -2, 13, pants);
      ctx.fillStyle = '#241708';
      ctx.fillRect(-17 - swing, -8, 14, 8);
      ctx.fillRect(3 + swing, -8, 14, 8);
    }

    // Torso
    const torsoW = bulky ? 64 : 48;
    ctx.fillStyle = def.color;
    roundRect(ctx, -torsoW / 2, shoulderY, torsoW, hipY - shoulderY, 10);
    ctx.fill();
    // belt + buckle
    ctx.fillStyle = def.dark;
    ctx.fillRect(-torsoW / 2, hipY - 12, torsoW, 10);
    ctx.fillStyle = def.accent;
    ctx.fillRect(-6, hipY - 11, 12, 8);

    // Head
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(2, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    if (def.id === 'ember') {
      // spiky orange hair + yellow headband
      ctx.fillStyle = '#ff7a1a';
      for (let i = 0; i < 3; i++) {
        const hx = -headR + 6 + i * (headR - 2);
        ctx.beginPath();
        ctx.moveTo(hx - 8, headY - headR + 8);
        ctx.lineTo(hx, headY - headR - 12);
        ctx.lineTo(hx + 8, headY - headR + 8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(2 - headR - 1, headY - 10, headR * 2 + 2, 6);
    } else {
      // steel-blue helm arc + two white horns
      ctx.fillStyle = '#6b8cae';
      ctx.beginPath();
      ctx.arc(2, headY - 2, headR + 2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(2 - headR - 2, headY - headR + 6);
      ctx.lineTo(2 - headR - 16, headY - headR - 8);
      ctx.lineTo(2 - headR + 2, headY - headR - 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2 + headR - 4, headY - headR + 2);
      ctx.lineTo(2 + headR + 12, headY - headR - 10);
      ctx.lineTo(2 + headR + 2, headY - headR + 8);
      ctx.closePath();
      ctx.fill();
    }
    // one dark eye
    ctx.fillStyle = '#1a120a';
    ctx.beginPath();
    ctx.arc(2 + headR * 0.45, headY - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Arms / weapons by pose
    this.drawArms(f, shoulderY, headY);
    ctx.restore();
  }

  drawArms(f, shoulderY, headY) {
    const ctx = this.ctx;
    const def = f.def;
    const h = f.height;
    const bulky = def.silhouette === 'bulky';
    const pants = bulky ? '#1d3a5f' : '#5a1f0d';
    const hipY = -h * 0.52 + (f.state === 'block' ? 10 : 0);
    const move = f.currentMove;
    const prog = move ? Math.min(1, f.moveTime / move.startup) : 0;
    const kind = move ? move.kind : null;

    // rear arm tucked
    limb(ctx, -2, shoulderY + 8, -14, shoulderY + 34, 9, def.dark);

    if (f.state === 'win') {
      // raised fist
      limb(ctx, 2, shoulderY + 8, 12, shoulderY - 54, 11, def.color);
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(12, shoulderY - 54, 7, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (f.state === 'block') {
      // guard limbs in front of the face + accent knuckle dot
      limb(ctx, 0, shoulderY + 6, 20, headY + 4, 11, def.color);
      limb(ctx, 2, shoulderY + 18, 22, headY + 20, 11, def.color);
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(22, headY + 10, 5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (f.state === 'attack' && move) {
      if (kind === 'punch') {
        const punchLen = bulky ? 78 : 66;
        const fx = 4 + 20 + prog * punchLen;
        const fy = shoulderY + 2;
        limb(ctx, 2, shoulderY + 10, fx, fy, 11, def.color);
        ctx.fillStyle = def.accent;
        ctx.beginPath();
        ctx.arc(fx, fy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        this.drawWeapon(f, fx, fy, f.move);
        return;
      }
      if (kind === 'kick') {
        const kickLen = bulky ? 118 : 104;
        const footX = 24 + prog * kickLen;
        const footY = -h * 0.34;
        limb(ctx, 6, hipY, footX, footY, 13, pants);
        ctx.fillStyle = def.accent;
        ctx.fillRect(footX - 2, footY - 10, 22, 11);
        limb(ctx, 0, shoulderY + 10, -18, shoulderY + 32, 10, def.dark);
        return;
      }
      if (kind === 'uppercut' || kind === 'slam') {
        const raise = prog * 70;
        const fx = 10;
        const fy = shoulderY + 8 - raise;
        limb(ctx, 2, shoulderY + 10, fx, fy, 11, def.color);
        ctx.fillStyle = def.accent;
        ctx.beginPath();
        ctx.arc(fx, fy, 7, 0, Math.PI * 2);
        ctx.fill();
        this.drawWeapon(f, fx, fy, f.move);
        return;
      }
      if (kind === 'projectile') {
        limb(ctx, 2, shoulderY + 8, 34, shoulderY + 14, 10, def.color);
        limb(ctx, -2, shoulderY + 16, 30, shoulderY + 26, 10, def.color);
        if (prog > 0.4) {
          const gr = 10 + prog * 10;
          const gg = ctx.createRadialGradient(48, shoulderY + 12, 0, 48, shoulderY + 12, gr);
          gg.addColorStop(0, '#ffffff');
          gg.addColorStop(0.5, def.accent);
          gg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.save();
          ctx.globalAlpha = 0.4 + prog * 0.6;
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(48, shoulderY + 12, gr, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }
    }

    // idle / walk guard: fists up
    limb(ctx, 2, shoulderY + 8, 16, shoulderY - 8, 10, def.color);
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(16, shoulderY - 8, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWeapon(f, x, y, move) {
    const ctx = this.ctx;
    const def = f.def;
    const kind = move && def.moves[move] ? def.moves[move].kind : null;
    const up = kind === 'uppercut' || kind === 'slam';
    const dx = up ? 0.15 : 1;
    const dy = up ? -1 : -0.15;
    if (def.weapon === 'sword') {
      const tx = x + dx * 46;
      const ty = y + dy * 46;
      limb(ctx, x, y, tx, ty, 4, '#e8f0ff');
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(tx, ty, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // hammer: brown haft + grey head rect
      const hx = x + dx * 34;
      const hy = y + dy * 34;
      limb(ctx, x, y, hx, hy, 5, '#6b4a1f');
      ctx.fillStyle = '#9aa5b1';
      ctx.fillRect(hx - 8, hy - 8, 18, 14);
      ctx.strokeStyle = '#565d66';
      ctx.lineWidth = 2;
      ctx.strokeRect(hx - 8, hy - 8, 18, 14);
    }
  }

  drawProjectile(pr, t) {
    const ctx = this.ctx;
    const pulse = 1 + Math.sin(t * 0.4) * 0.12;
    const r = pr.radius * 2.2 * pulse;
    const g = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, pr.def.accent);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2);
    ctx.fill();
    // solid core
    ctx.fillStyle = pr.def.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
    ctx.fill();
    // trailing accent dot behind
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = pr.def.accent;
    ctx.beginPath();
    ctx.arc(pr.x - pr.dir * 26, pr.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawSpark(spark) {
    const ctx = this.ctx;
    const alpha = Math.min(1, (spark.life / spark.maxLife) * 1.4);
    const scale = spark.life / spark.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    for (const ray of spark.rays) {
      limb(
        ctx,
        spark.x,
        spark.y,
        spark.x + ray.dx * ray.len * scale,
        spark.y + ray.dy * ray.len * scale,
        spark.big ? 4 : 3,
        spark.color
      );
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.big ? 8 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawDamageNumber(dn) {
    const ctx = this.ctx;
    const alpha = Math.max(0, Math.min(1, dn.life / dn.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `bold ${dn.big ? 34 : 24}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(10,6,2,0.9)';
    ctx.strokeText(dn.text, dn.x, dn.y);
    ctx.fillStyle = dn.color;
    ctx.fillText(dn.text, dn.x, dn.y);
    ctx.restore();
  }

  drawHud(match) {
    const ctx = this.ctx;
    const p1 = match.p1;
    const p2 = match.p2;

    // health bars
    this.drawHealthBar(40, 28, 520, 30, p1.health, p1.def.color, false);
    this.drawHealthBar(720, 28, 520, 30, p2.health, p2.def.color, true);

    // names under the bars
    ctx.save();
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`${p1.def.name} — ${p1.def.title}`, 40, 84);
    ctx.textAlign = 'right';
    ctx.fillText(`${p2.def.title} — ${p2.def.name}`, 1240, 84);
    ctx.restore();

    // timer
    ctx.save();
    ctx.fillStyle = '#1a120a';
    ctx.beginPath();
    ctx.arc(640, 52, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(match.timer), 640, 54);
    ctx.restore();

    // round pips
    this.drawPips(40, 102, p1.wins, false);
    this.drawPips(1240, 102, p2.wins, true);

    // round label
    ctx.save();
    ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#c9a86a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`ROUND ${match.round} · FIRST TO 2`, 640, 112);
    ctx.restore();

    // meters + labels
    this.drawMeter(40, 660, 300, p1.meter, p1.def.accent, false, this._t);
    this.drawMeter(940, 660, 300, p2.meter, p2.def.accent, true, this._t);
    ctx.save();
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#f3e6c8';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillText('EMBER METER — J for bolt', 40, 632);
    ctx.textAlign = 'right';
    ctx.fillText('FROST METER — Right Shift for shard', 1240, 632);
    ctx.restore();

    // combo counter
    if (match.combo && match.combo.count >= 2 && match.combo.owner) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = match.combo.owner.def.accent;
      ctx.font = 'bold 44px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(`${match.combo.count} HITS!`, 640, 170);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(`${match.combo.damage} damage`, 640, 200);
      ctx.restore();
    }
  }

  drawHealthBar(x, y, w, h, health, color, flip) {
    const ctx = this.ctx;
    ctx.save();
    roundRect(ctx, x, y, w, h, 8);
    ctx.fillStyle = '#1a120a';
    ctx.fill();
    roundRect(ctx, x, y, w, h, 8);
    ctx.clip();
    const fillW = Math.max(0, (w * Math.max(0, health)) / 100);
    if (fillW > 0) {
      const fx = flip ? x + w - fillW : x;
      const g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, '#ffd23f');
      g.addColorStop(0.5, color);
      g.addColorStop(1, '#ff2e2e');
      ctx.fillStyle = g;
      ctx.fillRect(fx, y, fillW, h);
    }
    // 9 damage tick lines
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 9; i++) {
      const tx = x + (w * i) / 10;
      ctx.beginPath();
      ctx.moveTo(tx, y + 2);
      ctx.lineTo(tx, y + h - 2);
      ctx.stroke();
    }
    ctx.restore();
    roundRect(ctx, x, y, w, h, 8);
    ctx.strokeStyle = 'rgba(255,210,63,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawPips(x, y, wins, rightAlign) {
    const ctx = this.ctx;
    for (let i = 0; i < 2; i++) {
      const cx = rightAlign ? x - i * 26 : x + i * 26;
      ctx.save();
      ctx.fillStyle = i < wins ? '#ffd23f' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(cx, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawMeter(x, y, w, meter, color, flip, t) {
    const ctx = this.ctx;
    const h = 18;
    ctx.save();
    roundRect(ctx, x, y, w, h, 9);
    ctx.fillStyle = '#1a120a';
    ctx.fill();
    roundRect(ctx, x, y, w, h, 9);
    ctx.clip();
    const fillW = Math.max(0, (w * Math.max(0, Math.min(100, meter))) / 100);
    if (fillW > 0) {
      const fx = flip ? x + w - fillW : x;
      ctx.fillStyle = meter >= 40 ? color : 'rgba(255,255,255,0.35)';
      ctx.fillRect(fx, y, fillW, h);
    }
    ctx.restore();
    if (meter >= 40) {
      const pulse = 0.35 + 0.3 * Math.sin(t * 0.25);
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, Math.min(1, pulse));
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 11);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillStyle = color;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = flip ? 'right' : 'left';
      ctx.fillText('BOLT READY', flip ? x + w : x, y - 8);
      ctx.restore();
    }
  }

  drawAnnouncement(text, sub, big) {
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffd23f';
    ctx.font = `bold ${big ? 92 : 64}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.fillText(text, 640, 300);
    if (sub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(sub, 640, 372);
    }
    ctx.restore();
  }

  drawTitle(t, selectedMode) {
    const ctx = this.ctx;
    ctx.save();
    // dim the stage
    ctx.fillStyle = 'rgba(10,6,2,0.55)';
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // title
    ctx.shadowColor = 'rgba(255,90,42,0.8)';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 96px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('EMBER CLASH', 640, 130);
    ctx.shadowBlur = 0;
    // subtitle
    ctx.fillStyle = '#aee6ff';
    ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('— Duel of the Twin Forges —', 640, 198);

    // controls legend, two columns
    const leftLines = [
      'PLAYER 1 — KESS',
      'A / D — move      W — jump      S — block',
      'F — jab      G — kick      H — heavy uppercut',
      'J — ember bolt (needs 40 meter)',
    ];
    const rightLines = [
      'PLAYER 2 — RURIK',
      '← / → — move      ↑ — jump      ↓ — block',
      ', — jab      . — kick      / — heavy slam',
      'Right Shift — frost shard (needs 40 meter)',
    ];
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#c9a86a';
    leftLines.forEach((line, i) => {
      ctx.font = i === 0
        ? 'bold 16px "Trebuchet MS", Verdana, sans-serif'
        : '16px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(line, 120, 260 + i * 26);
    });
    rightLines.forEach((line, i) => {
      ctx.font = i === 0
        ? 'bold 16px "Trebuchet MS", Verdana, sans-serif'
        : '16px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(line, 700, 260 + i * 26);
    });

    // best-of line
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Best of 3 rounds · 60 seconds a round · block to chip only 1 damage', 640, 386);

    // mode-select buttons, centred at y 470
    const btnW = 300;
    const btnH = 64;
    const btnY = 470;
    const buttons = [
      { cx: 470, label: '2 PLAYERS', selected: selectedMode === 'versus' },
      { cx: 810, label: 'VS CPU', selected: selectedMode === 'cpu' },
    ];
    for (const b of buttons) {
      const bx = b.cx - btnW / 2;
      const by = btnY - btnH / 2;
      ctx.save();
      if (b.selected) {
        ctx.shadowColor = '#ffb347';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#c22e08';
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
      }
      roundRect(ctx, bx, by, btnW, btnH, 10);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = b.selected ? '#ffb347' : '#6b4a1f';
      ctx.lineWidth = b.selected ? 3 : 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.cx, btnY);
      ctx.restore();
    }

    // hint under the buttons
    ctx.fillStyle = '#c9a86a';
    ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('← → or A / D to choose · Enter or click to start', 640, 560);

    // fighter name tags (fighters stand at x 330 / 950 on the floor)
    ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ff8a5c';
    ctx.fillText('KESS, the Ember Smith', 330, 628);
    ctx.fillStyle = '#7cc4f5';
    ctx.fillText('RURIK, the Frost Breaker', 950, 628);
    ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('fast blade · fire bolt', 330, 654);
    ctx.fillStyle = '#aee6ff';
    ctx.fillText('long reach · heavy slam', 950, 654);

    ctx.restore();
  }

  drawMatchEnd(match) {
    const ctx = this.ctx;
    const winner = match.winner;
    ctx.save();
    ctx.fillStyle = 'rgba(10,6,2,0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = winner ? winner.def.accent : '#ffd23f';
    ctx.font = 'bold 84px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(
      winner ? `${winner.def.name} WINS THE DUEL` : 'DRAW WINS THE DUEL',
      640,
      260
    );
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 28px "Trebuchet MS", Verdana, sans-serif';
    const score = winner
      ? `${match.p1.wins} — ${match.p2.wins}   ·   ${winner.def.name}, ${winner.def.title} takes the forge`
      : `${match.p1.wins} — ${match.p2.wins}   ·   nobody takes the forge`;
    ctx.fillText(score, 640, 340);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Press Enter or click to fight again', 640, 420);
    ctx.restore();
  }
}
