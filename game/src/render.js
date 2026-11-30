import { FLOOR_Y } from './fighters.js';

const W = 1280;
const H = 720;

const STAGE_NAMES = {
  forge: 'TWIN FORGES',
  market: 'NEON NIGHT MARKET',
  rooftop: 'ROOFTOP RUMBLE',
  dojo: 'DUEL DOJO',
};

const STAGE_IDS = ['forge', 'market', 'rooftop', 'dojo'];

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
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
    this._t = 0;
  }

  // ---------------------------------------------------------------- stage

  drawStage(t, stage) {
    this._t = t;
    const s = stage || 'forge';
    if (s === 'market') {
      this._drawMarket(t);
    } else if (s === 'rooftop') {
      this._drawRooftop(t);
    } else if (s === 'dojo') {
      this._drawDojo(t);
    } else {
      this._drawForge(t);
    }
  }

  _drawForge(t) {
    const ctx = this.ctx;
    // Foundry sky: horizontal gradient.
    const sky = ctx.createLinearGradient(0, 0, W, 0);
    sky.addColorStop(0, '#3a1c08');
    sky.addColorStop(0.5, '#241608');
    sky.addColorStop(1, '#0a2036');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, FLOOR_Y + 40);

    // Pulsing forge glow (left) and frost glow (right).
    const pulse = 1 + Math.sin(t * 0.05) * 0.15;
    let glow = ctx.createRadialGradient(150, 420, 10, 150, 420, 320 * pulse);
    glow.addColorStop(0, 'rgba(255,120,30,0.55)');
    glow.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 640, FLOOR_Y + 40);
    glow = ctx.createRadialGradient(1130, 420, 10, 1130, 420, 320);
    glow.addColorStop(0, 'rgba(80,180,255,0.4)');
    glow.addColorStop(1, 'rgba(80,180,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(640, 0, 640, FLOOR_Y + 40);

    // Back-wall brick lines.
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = 120; y < FLOOR_Y; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    const drift = (t * 0.15) % 90;
    for (let x = -90 + drift; x < W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 120);
      ctx.lineTo(x, FLOOR_Y);
      ctx.stroke();
    }

    // Hanging chains from the top, with a small hook circle at the end.
    ctx.strokeStyle = '#0d0a06';
    ctx.lineWidth = 5;
    const chains = [
      { x: 180, y: 120 },
      { x: 640, y: 90 },
      { x: 1100, y: 140 },
    ];
    for (const c of chains) {
      ctx.beginPath();
      ctx.moveTo(c.x, 0);
      ctx.lineTo(c.x, c.y);
      ctx.stroke();
      ctx.fillStyle = '#0d0a06';
      ctx.beginPath();
      ctx.arc(c.x, c.y + 8, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Chains holding the banners.
    for (const x of [300, 980]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 150);
      ctx.stroke();
    }

    // Banners.
    this.drawBanner(300, 150, '#c22e08', '#ffb347', 'EMBER');
    this.drawBanner(980, 150, '#155a9e', '#aee6ff', 'FROST');

    // Furnace mouth (left): dark half-disc with an inner fire gradient.
    ctx.fillStyle = '#120a05';
    ctx.beginPath();
    ctx.arc(150, FLOOR_Y, 92, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    const fire = ctx.createRadialGradient(150, FLOOR_Y - 10, 5, 150, FLOOR_Y - 10, 80);
    fire.addColorStop(0, '#ffd23f');
    fire.addColorStop(0.5, '#ff7a1a');
    fire.addColorStop(1, 'rgba(255,122,26,0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.arc(150, FLOOR_Y - 10, 80, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Ice crystal (right): pale-blue triangles around x 1130.
    ctx.fillStyle = '#aee6ff';
    const crystals = [
      [1130, 470, 26, 130],
      [1090, 510, 18, 90],
      [1170, 510, 18, 90],
    ];
    for (const [cx, cy, w, h] of crystals) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h);
      ctx.lineTo(cx - w, cy);
      ctx.lineTo(cx + w, cy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(1130, 350);
    ctx.lineTo(1122, 460);
    ctx.lineTo(1138, 460);
    ctx.closePath();
    ctx.fill();

    // Anvil at centre-back, on the floor line.
    const ax = 640;
    const ay = FLOOR_Y - 46;
    ctx.fillStyle = '#2b2f36';
    ctx.beginPath();
    ctx.moveTo(ax - 52, ay);
    ctx.lineTo(ax + 52, ay);
    ctx.lineTo(ax + 40, ay + 12);
    ctx.lineTo(ax + 58, ay + 12);
    ctx.lineTo(ax + 58, ay + 20);
    ctx.lineTo(ax + 20, ay + 20);
    ctx.lineTo(ax + 14, ay + 46);
    ctx.lineTo(ax - 14, ay + 46);
    ctx.lineTo(ax - 20, ay + 20);
    ctx.lineTo(ax - 52, ay + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#565d66';
    ctx.fillRect(ax - 52, ay, 104, 5);

    // Molten-metal pour stream from the top, plus falling drips.
    const pour = ctx.createLinearGradient(0, 0, 0, 150);
    pour.addColorStop(0, '#ffd23f');
    pour.addColorStop(1, '#ff7a1a');
    ctx.fillStyle = pour;
    ctx.fillRect(697, 0, 6, 150);
    for (let i = 0; i < 4; i++) {
      const dy = ((t * (1.6 + i * 0.3) + i * 53) % 130) + 20;
      ctx.fillStyle = 'rgba(255,178,63,0.9)';
      ctx.beginPath();
      ctx.arc(700 + (i % 2 === 0 ? 4 : -4), dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting ember particles (deterministic function of index and t).
    for (let i = 0; i < 24; i++) {
      const x = (i * 167 + t * 0.6) % 1280;
      const y = FLOOR_Y - ((i * 61 + t * 0.9) % 520);
      const alpha = 0.35 + 0.35 * Math.sin(t * 0.1 + i);
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,179,71,${alpha})` : `rgba(255,122,26,${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stone floor with a glowing centre seam.
    const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    floor.addColorStop(0, '#4a3620');
    floor.addColorStop(1, '#241708');
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let x = 80; x < W; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    const seam = ctx.createLinearGradient(0, 0, W, 0);
    seam.addColorStop(0, '#ff5a2a');
    seam.addColorStop(0.5, '#ffd23f');
    seam.addColorStop(1, '#3fa9f5');
    ctx.fillStyle = seam;
    ctx.fillRect(0, FLOOR_Y - 3, W, 5);
  }

  _drawMarket(t) {
    const ctx = this.ctx;
    // Night sky.
    const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, '#1a0b2e');
    sky.addColorStop(0.55, '#2e1040');
    sky.addColorStop(1, '#12081f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, FLOOR_Y + 40);

    // Neon sign bars on the back wall (no text, just glowing bars).
    const signs = [
      { x: 330, y: 120, w: 150, h: 14, c: '#35e0e6' },
      { x: 330, y: 150, w: 100, h: 10, c: '#ff4fd8' },
      { x: 800, y: 110, w: 130, h: 14, c: '#ff4fd8' },
      { x: 800, y: 140, w: 170, h: 10, c: '#35e0e6' },
      { x: 560, y: 90, w: 160, h: 12, c: '#35e0e6' },
    ];
    for (const s of signs) {
      ctx.save();
      ctx.shadowColor = s.c;
      ctx.shadowBlur = 18;
      ctx.fillStyle = s.c;
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.restore();
    }

    // Market-stall silhouettes left and right, with striped awnings
    // and warm glow windows.
    const stalls = [
      { x: 60, w: 200 },
      { x: 1020, w: 200 },
    ];
    for (const st of stalls) {
      // Stall body.
      ctx.fillStyle = '#1c0f2e';
      ctx.fillRect(st.x, 340, st.w, FLOOR_Y - 340);
      // Warm glow window.
      const win = ctx.createRadialGradient(st.x + st.w / 2, 430, 5, st.x + st.w / 2, 430, 90);
      win.addColorStop(0, 'rgba(255,178,63,0.85)');
      win.addColorStop(1, 'rgba(255,178,63,0)');
      ctx.fillStyle = win;
      ctx.fillRect(st.x + 20, 370, st.w - 40, 130);
      ctx.fillStyle = 'rgba(255,200,110,0.9)';
      ctx.fillRect(st.x + 30, 390, st.w - 60, 90);
      ctx.strokeStyle = '#12081f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(st.x + st.w / 2, 390);
      ctx.lineTo(st.x + st.w / 2, 480);
      ctx.stroke();
      // Striped awning.
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#c22e08' : '#f3e6c8';
        ctx.fillRect(st.x + i * (st.w / 8), 300, st.w / 8, 42);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(st.x, 336, st.w, 6);
    }

    // String lanterns: two catenary rows across the top.
    const lanternRows = [
      { y: 90, sag: 26 },
      { y: 150, sag: 34 },
    ];
    for (const row of lanternRows) {
      for (let i = 0; i < 16; i++) {
        const fx = i / 15;
        const x = 40 + fx * 1200;
        const y = row.y + Math.sin(fx * Math.PI) * row.sag;
        const c = i % 2 === 0 ? '#ff9d3c' : '#ff5a7a';
        ctx.save();
        ctx.shadowColor = c;
        ctx.shadowBlur = 14;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.arc(x - 3, y - 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(20,10,30,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const fx = i / 24;
        const x = 40 + fx * 1200;
        const y = row.y + Math.sin(fx * Math.PI) * row.sag;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Wet-street floor: dark blue-grey gradient + reflection streaks.
    const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    floor.addColorStop(0, '#232c3d');
    floor.addColorStop(1, '#10141f');
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    for (let i = 0; i < 10; i++) {
      const y = FLOOR_Y + 14 + i * 10;
      const x = (i * 211 + 60) % 1100;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,210,63,0.16)' : 'rgba(53,224,230,0.14)';
      ctx.fillRect(x, y, 90 + (i % 3) * 40, 2);
    }
    // Glowing centre seam (cyan -> gold).
    const seam = ctx.createLinearGradient(0, 0, W, 0);
    seam.addColorStop(0, '#35e0e6');
    seam.addColorStop(0.5, '#ffd23f');
    seam.addColorStop(1, '#ff9d3c');
    ctx.fillStyle = seam;
    ctx.fillRect(0, FLOOR_Y - 3, W, 5);

    // Ambient: 20 tiny warm dots drifting up like lantern sparks.
    for (let i = 0; i < 20; i++) {
      const x = (i * 197 + t * 0.5) % 1280;
      const y = FLOOR_Y - ((i * 71 + t * 0.8) % 520);
      const alpha = 0.3 + 0.35 * Math.sin(t * 0.1 + i * 1.3);
      ctx.fillStyle = `rgba(255,190,90,${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawRooftop(t) {
    const ctx = this.ctx;
    // Dusk sky.
    const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, '#2b1a3a');
    sky.addColorStop(0.55, '#7a3b2e');
    sky.addColorStop(1, '#1a1420');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, FLOOR_Y + 40);

    // Distant crane silhouette at x ~950.
    ctx.strokeStyle = '#140f1c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(950, FLOOR_Y);
    ctx.lineTo(950, 180);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(950, 190);
    ctx.lineTo(1120, 230);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(950, 190);
    ctx.lineTo(830, 220);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1080, 222);
    ctx.lineTo(1080, 280);
    ctx.stroke();
    ctx.fillStyle = '#140f1c';
    ctx.fillRect(1072, 278, 16, 14);

    // City skyline silhouettes with lit windows.
    const buildings = [
      { x: 0, w: 130, h: 330 },
      { x: 140, w: 110, h: 260 },
      { x: 260, w: 150, h: 400 },
      { x: 420, w: 120, h: 300 },
      { x: 550, w: 160, h: 420 },
      { x: 720, w: 120, h: 280 },
      { x: 850, w: 140, h: 380 },
      { x: 1000, w: 130, h: 320 },
      { x: 1140, w: 140, h: 240 },
    ];
    buildings.forEach((b, bi) => {
      const top = FLOOR_Y - b.h;
      ctx.fillStyle = '#17101f';
      ctx.fillRect(b.x, top, b.w, b.h);
      // Lit windows: deterministic pseudo-random by building index.
      for (let wy = 0; wy < 6; wy++) {
        for (let wx = 0; wx < 4; wx++) {
          const lit = ((bi * 7 + wy * 3 + wx * 5) % 5) < 2;
          if (!lit) continue;
          ctx.fillStyle = 'rgba(255,210,63,0.85)';
          ctx.fillRect(b.x + 14 + wx * 26, top + 18 + wy * 42, 12, 16);
        }
      }
    });

    // One antenna with a blinking red beacon.
    ctx.strokeStyle = '#0d0a12';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(620, FLOOR_Y - 420);
    ctx.lineTo(620, FLOOR_Y - 500);
    ctx.stroke();
    const beaconAlpha = 0.3 + 0.7 * Math.max(0, Math.sin(t * 0.15));
    ctx.fillStyle = `rgba(255,60,60,${beaconAlpha})`;
    ctx.save();
    ctx.shadowColor = '#ff3c3c';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(620, FLOOR_Y - 506, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Two AC-unit boxes on the floor line, left and right.
    for (const x of [120, 1080]) {
      ctx.fillStyle = '#241d2b';
      ctx.fillRect(x, FLOOR_Y - 42, 84, 42);
      ctx.strokeStyle = '#3a3044';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 10, FLOOR_Y - 30);
      ctx.lineTo(x + 74, FLOOR_Y - 30);
      ctx.moveTo(x + 10, FLOOR_Y - 18);
      ctx.lineTo(x + 74, FLOOR_Y - 18);
      ctx.stroke();
      ctx.fillStyle = '#3a3044';
      ctx.beginPath();
      ctx.arc(x + 42, FLOOR_Y - 24, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dark concrete floor with puddle reflections.
    const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    floor.addColorStop(0, '#2c2833');
    floor.addColorStop(1, '#17141c');
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.fillStyle = 'rgba(174,230,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(420, FLOOR_Y + 62, 120, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(900, FLOOR_Y + 88, 150, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(660, FLOOR_Y + 40, 70, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glowing centre seam (orange -> violet).
    const seam = ctx.createLinearGradient(0, 0, W, 0);
    seam.addColorStop(0, '#ff7a1a');
    seam.addColorStop(0.5, '#ffd23f');
    seam.addColorStop(1, '#8a5cff');
    ctx.fillStyle = seam;
    ctx.fillRect(0, FLOOR_Y - 3, W, 5);

    // Rain streaks: 40 short diagonal lines falling.
    ctx.strokeStyle = 'rgba(174,230,255,0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const x = (i * 173 + t * 1.2) % 1280;
      const y = ((i * 97 + t * 7) % 560) + 40;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 16);
      ctx.stroke();
    }
  }

  _drawDojo(t) {
    const ctx = this.ctx;
    // Warm wooden hall.
    const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    wall.addColorStop(0, '#6b4a1f');
    wall.addColorStop(1, '#3a2a12');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, FLOOR_Y + 40);

    // Shoji screens left and right (3x4 panes each).
    const screens = [
      { x: 80, w: 220 },
      { x: 980, w: 220 },
    ];
    for (const s of screens) {
      ctx.fillStyle = '#f3e6c8';
      ctx.fillRect(s.x, 120, s.w, 360);
      ctx.strokeStyle = '#3a2a12';
      ctx.lineWidth = 5;
      ctx.strokeRect(s.x, 120, s.w, 360);
      ctx.lineWidth = 3;
      for (let i = 1; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(s.x + (s.w / 3) * i, 120);
        ctx.lineTo(s.x + (s.w / 3) * i, 480);
        ctx.stroke();
      }
      for (let j = 1; j < 4; j++) {
        ctx.beginPath();
        ctx.moveTo(s.x, 120 + (360 / 4) * j);
        ctx.lineTo(s.x + s.w, 120 + (360 / 4) * j);
        ctx.stroke();
      }
      // Warm glow through the paper.
      ctx.fillStyle = 'rgba(255,210,63,0.12)';
      ctx.fillRect(s.x, 120, s.w, 360);
    }

    // Vertical scroll banner on the back wall (no text).
    ctx.fillStyle = '#7a1f1f';
    ctx.fillRect(600, 140, 80, 160);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.strokeRect(600, 140, 80, 160);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(600, 140, 80, 10);
    ctx.fillRect(600, 290, 80, 10);

    // Hanging paper lantern, centre-back.
    ctx.strokeStyle = '#2a1a08';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 0);
    ctx.lineTo(640, 58);
    ctx.stroke();
    ctx.save();
    ctx.shadowColor = '#ffd23f';
    ctx.shadowBlur = 26;
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(640, 90, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#2a1a08';
    ctx.fillRect(628, 60, 24, 8);
    ctx.fillRect(628, 112, 24, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(632, 82, 5, 0, Math.PI * 2);
    ctx.fill();

    // Tatami floor: warm straw gradient with plank lines.
    const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    floor.addColorStop(0, '#a8873f');
    floor.addColorStop(1, '#6b4a1f');
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.strokeStyle = 'rgba(58,42,18,0.5)';
    ctx.lineWidth = 2;
    for (let x = 120; x < W; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 60);
    ctx.lineTo(W, FLOOR_Y + 60);
    ctx.stroke();
    // Glowing centre seam (gold).
    const seam = ctx.createLinearGradient(0, 0, W, 0);
    seam.addColorStop(0, 'rgba(201,168,106,0.4)');
    seam.addColorStop(0.5, '#ffd23f');
    seam.addColorStop(1, 'rgba(201,168,106,0.4)');
    ctx.fillStyle = seam;
    ctx.fillRect(0, FLOOR_Y - 3, W, 5);

    // Falling cherry petals: 16 small pink dots drifting down/sideways.
    for (let i = 0; i < 16; i++) {
      const x = (i * 211 + t * 0.5) % 1280;
      const y = ((i * 83 + t * 1.1) % 480) + 60;
      const alpha = 0.4 + 0.4 * Math.sin(t * 0.08 + i * 1.7);
      ctx.fillStyle = `rgba(255,183,201,${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawBanner(x, y, color, accent, label) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 26, y);
    ctx.lineTo(x + 26, y);
    ctx.lineTo(x + 26, y + 120);
    ctx.lineTo(x, y + 98);
    ctx.lineTo(x - 26, y + 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = 'bold 20px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 48);
  }

  // -------------------------------------------------------------- fighters

  drawFighter(f, t) {
    const ctx = this.ctx;
    const def = f.def;
    const h = def.height;
    const bulky = def.silhouette === 'bulky';
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);

    // Shadow ellipse under the feet.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, bulky ? 46 : 38, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.state === 'ko') {
      // Lying body + head circle + 3 dizzy stars bobbing with sin(t).
      ctx.fillStyle = def.color;
      roundRect(ctx, -h * 0.42, -26, h * 0.84, 26, 12);
      ctx.fill();
      ctx.fillStyle = '#f0c08a';
      ctx.beginPath();
      ctx.arc(h * 0.48, -14, bulky ? 26 : 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      for (let i = 0; i < 3; i++) {
        const sx = h * 0.42 + i * 18;
        const sy = -44 + Math.sin(t * 0.12 + i * 2) * 5;
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const bob = f.state === 'idle' ? Math.sin(t * 0.08 + f.x) * 3 : 0;
    let lean = 0;
    if (f.state === 'hit') lean = -0.22;
    else if (f.state === 'block') lean = 0.08;
    ctx.rotate(lean);

    const hipY = -h * 0.52;
    const shoulderY = -h * 0.86;
    const headR = bulky ? 26 : 22;
    const headY = shoulderY - headR - 4 + bob;
    const pants = bulky ? '#1d3a5f' : '#5a1f0d';

    // Legs: two limbs from the hip, with walk swing, crouch when blocking.
    const crouch = f.state === 'block' ? 10 : 0;
    const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 22 : 0;
    limb(ctx, 0, hipY, -14 - swing * 0.4, -crouch, 13, pants);
    limb(ctx, 0, hipY, 14 + swing * 0.4, -crouch, 13, pants);
    // Boots.
    ctx.fillStyle = '#1a120a';
    ctx.fillRect(-22 - swing * 0.4, -14 - crouch, 18, 12);
    ctx.fillRect(6 + swing * 0.4, -14 - crouch, 18, 12);

    // Torso: rounded rect in def.color, belt in def.dark with accent buckle.
    ctx.fillStyle = def.color;
    roundRect(ctx, bulky ? -32 : -24, shoulderY + bob * 0.4, bulky ? 64 : 48, hipY - shoulderY, 10);
    ctx.fill();
    ctx.fillStyle = def.dark;
    ctx.fillRect(bulky ? -32 : -24, hipY - 14, bulky ? 64 : 48, 12);
    ctx.fillStyle = def.accent;
    ctx.fillRect(-6, hipY - 13, 12, 10);

    // Head: skin circle + ember hair/headband or frost helm + horns.
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    if (def.id === 'ember') {
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath();
      ctx.moveTo(-headR, headY - 6);
      ctx.lineTo(-headR - 6, headY - headR - 8);
      ctx.lineTo(-headR / 2, headY - headR - 2);
      ctx.lineTo(0, headY - headR - 12);
      ctx.lineTo(headR / 2, headY - headR - 2);
      ctx.lineTo(headR + 6, headY - headR - 8);
      ctx.lineTo(headR, headY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(-headR, headY - headR + 2, headR * 2, 6);
    } else {
      ctx.fillStyle = '#5a7a9a';
      ctx.beginPath();
      ctx.arc(0, headY - 4, headR + 2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f3e6c8';
      ctx.beginPath();
      ctx.moveTo(-headR, headY - headR + 2);
      ctx.lineTo(-headR - 14, headY - headR - 14);
      ctx.lineTo(-headR + 2, headY - headR + 8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(headR, headY - headR + 2);
      ctx.lineTo(headR + 14, headY - headR - 14);
      ctx.lineTo(headR - 2, headY - headR + 8);
      ctx.closePath();
      ctx.fill();
    }
    // One dark eye.
    ctx.fillStyle = '#1a120a';
    ctx.beginPath();
    ctx.arc(8, headY - 2, 3, 0, Math.PI * 2);
    ctx.fill();

    this.drawArms(f, shoulderY, headY);

    ctx.restore();
  }

  drawArms(f, shoulderY, headY) {
    const ctx = this.ctx;
    const def = f.def;
    const h = def.height;
    const bulky = def.silhouette === 'bulky';
    const hipY = -h * 0.52;
    const move = f.currentMove;
    const prog = move ? Math.min(1, f.moveTime / Math.max(1, move.startup)) : 0;
    const armColor = def.color;

    if (f.state === 'win') {
      // Raised fist.
      limb(ctx, 0, shoulderY, 10, shoulderY - 52, 11, armColor);
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(10, shoulderY - 56, 9, 0, Math.PI * 2);
      ctx.fill();
      limb(ctx, 0, shoulderY + 8, -12, shoulderY + 34, 11, armColor);
      return;
    }

    if (f.state === 'block') {
      // Guard limbs in front of the face + accent knuckle dot.
      limb(ctx, 0, shoulderY, 22, headY + 6, 11, armColor);
      limb(ctx, 0, shoulderY + 10, 26, headY + 22, 11, armColor);
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(24, headY + 14, 6, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (f.state === 'attack' && move) {
      const kind = move.kind;
      if (kind === 'punch') {
        const punchLen = bulky ? 78 : 66;
        const reach = 20 + prog * punchLen;
        limb(ctx, 0, shoulderY, reach, shoulderY + 6, 11, armColor);
        ctx.fillStyle = def.accent;
        ctx.beginPath();
        ctx.arc(reach + 4, shoulderY + 6, 8, 0, Math.PI * 2);
        ctx.fill();
        this.drawWeapon(f, reach + 4, shoulderY + 6, move);
        limb(ctx, 0, shoulderY + 10, -14, shoulderY + 36, 11, armColor);
        return;
      }
      if (kind === 'kick') {
        const kickLen = bulky ? 118 : 104;
        const footX = 24 + prog * kickLen;
        const footY = -h * 0.34;
        limb(ctx, 0, hipY, footX, footY, 13, bulky ? '#1d3a5f' : '#5a1f0d');
        ctx.fillStyle = def.accent;
        ctx.fillRect(footX - 2, footY - 8, 20, 12);
        limb(ctx, 0, shoulderY, -16, shoulderY + 30, 11, armColor);
        return;
      }
      if (kind === 'uppercut' || kind === 'slam') {
        const raise = prog * 70;
        limb(ctx, 0, shoulderY, 12, shoulderY - raise, 11, armColor);
        ctx.fillStyle = def.accent;
        ctx.beginPath();
        ctx.arc(12, shoulderY - raise - 4, 9, 0, Math.PI * 2);
        ctx.fill();
        this.drawWeapon(f, 12, shoulderY - raise - 4, move);
        limb(ctx, 0, shoulderY + 10, -14, shoulderY + 36, 11, armColor);
        return;
      }
      if (kind === 'projectile') {
        // Both hands forward, charging glow once prog > 0.4.
        limb(ctx, 0, shoulderY, 34, shoulderY + 4, 11, armColor);
        limb(ctx, 0, shoulderY + 10, 34, shoulderY + 16, 11, armColor);
        if (prog > 0.4) {
          const glowR = 10 + prog * 10;
          const glowA = 0.4 + prog * 0.6;
          const g = ctx.createRadialGradient(48, shoulderY + 10, 2, 48, shoulderY + 10, glowR * 2);
          g.addColorStop(0, def.accent);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.save();
          ctx.globalAlpha = glowA;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(48, shoulderY + 10, glowR * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }
    }

    // Idle / walk guard: fists up. Rear arm tucked.
    limb(ctx, 0, shoulderY + 8, -14, shoulderY + 34, 11, armColor);
    limb(ctx, 0, shoulderY, 18, shoulderY - 6, 11, armColor);
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(20, shoulderY - 8, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWeapon(f, x, y, move) {
    const ctx = this.ctx;
    const def = f.def;
    if (def.weapon === 'sword') {
      // Light blade line + accent tip.
      limb(ctx, x, y, x + 34, y - 26, 5, '#e8eef2');
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(x + 36, y - 28, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (def.weapon === 'hammer') {
      // Brown haft + grey head rect.
      limb(ctx, x, y, x + 26, y - 34, 6, '#6b4a1f');
      ctx.fillStyle = '#8a929c';
      ctx.save();
      ctx.translate(x + 26, y - 34);
      ctx.rotate(-0.6);
      ctx.fillRect(-8, -12, 30, 24);
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ projectiles

  drawProjectile(pr, t) {
    const ctx = this.ctx;
    const pulse = 1 + Math.sin(t * 0.4) * 0.12;
    const r = pr.radius || 16;
    const g = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, r * 2.2 * pulse);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, pr.def.accent);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, r * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pr.def.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2);
    ctx.fill();
    // Trailing accent dot behind.
    ctx.fillStyle = pr.def.accent;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(pr.x - pr.dir * 26, pr.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  drawSpark(spark) {
    const ctx = this.ctx;
    const frac = Math.max(0, spark.life / spark.maxLife);
    ctx.save();
    ctx.globalAlpha = Math.min(1, frac * 1.4);
    ctx.strokeStyle = spark.color;
    ctx.lineWidth = spark.big ? 4 : 3;
    for (const ray of spark.rays) {
      const len = ray.len * frac;
      ctx.beginPath();
      ctx.moveTo(spark.x, spark.y);
      ctx.lineTo(spark.x + ray.dx * len, spark.y + ray.dy * len);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.big ? 10 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawDamageNumber(dn) {
    const ctx = this.ctx;
    const frac = Math.max(0, dn.life / dn.maxLife);
    ctx.save();
    ctx.globalAlpha = frac;
    ctx.font = `bold ${dn.big ? 34 : 24}px Trebuchet MS, Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1a120a';
    ctx.fillText(dn.text, dn.x + 2, dn.y + 2);
    ctx.fillStyle = dn.color;
    ctx.fillText(dn.text, dn.x, dn.y);
    ctx.restore();
  }

  // ------------------------------------------------------------------- HUD

  drawHud(match, t) {
    const ctx = this.ctx;
    const tt = typeof t === 'number' ? t : this._t;
    const p1 = match.p1;
    const p2 = match.p2;

    this.drawHealthBar(40, 28, 520, 30, p1.health, p1.def.color, false);
    this.drawHealthBar(720, 28, 520, 30, p2.health, p2.def.color, true);

    // Names under the bars.
    ctx.font = 'bold 24px Trebuchet MS, Verdana, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 4;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${p1.def.name} — ${p1.def.title}`, 40, 82);
    ctx.textAlign = 'right';
    ctx.fillText(`${p2.def.title} — ${p2.def.name}`, 1240, 82);
    ctx.shadowBlur = 0;

    // Timer: dark circle with gold ring and gold number.
    ctx.fillStyle = '#1a120a';
    ctx.beginPath();
    ctx.arc(640, 52, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 52, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 34px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(match.timer), 640, 54);

    // Round pips.
    this.drawPips(40, 102, p1.wins, false);
    this.drawPips(1240, 102, p2.wins, true);

    // Meters at the bottom, with labels above them.
    ctx.font = 'bold 15px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f3e6c8';
    ctx.fillText('EMBER METER — J for bolt', 40, 648);
    ctx.textAlign = 'right';
    ctx.fillText('FROST METER — Right Shift for shard', 1240, 648);
    this.drawMeter(40, 660, 300, p1.meter, p1.def.accent, false, tt);
    this.drawMeter(940, 660, 300, p2.meter, p2.def.accent, true, tt);

    // Round label centred, with the stage name under it (r3).
    ctx.font = 'bold 16px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9a86a';
    ctx.fillText(`ROUND ${match.round} · FIRST TO 2`, 640, 112);
    const stageName = STAGE_NAMES[match.stage] || STAGE_NAMES.forge;
    ctx.font = 'bold 14px Trebuchet MS, Verdana, sans-serif';
    ctx.fillText(`STAGE — ${stageName}`, 640, 134);

    // Combo counter (r2): near the top centre under the timer.
    if (match.combo && match.combo.count >= 2) {
      const owner = match.combo.owner;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 6;
      ctx.textAlign = 'center';
      ctx.fillStyle = owner ? owner.def.accent : '#ffd23f';
      ctx.font = 'bold 44px Trebuchet MS, Verdana, sans-serif';
      ctx.fillText(`${match.combo.count} HITS!`, 640, 170);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px Trebuchet MS, Verdana, sans-serif';
      ctx.fillText(`${match.combo.damage} damage`, 640, 200);
      ctx.restore();
    }
  }

  drawHealthBar(x, y, w, h, health, color, flip) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    const frac = Math.max(0, Math.min(1, health / 100));
    const fillW = w * frac;
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#ffd23f');
    grad.addColorStop(0.5, color);
    grad.addColorStop(1, '#ff2e2e');
    ctx.fillStyle = grad;
    if (fillW > 0) {
      const fx = flip ? x + w - fillW : x;
      roundRect(ctx, fx, y, fillW, h, 8);
      ctx.fill();
    }
    // 9 damage tick lines.
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 10; i++) {
      const tx = x + (w / 10) * i;
      ctx.beginPath();
      ctx.moveTo(tx, y + 3);
      ctx.lineTo(tx, y + h - 3);
      ctx.stroke();
    }
  }

  drawPips(x, y, wins, rightAlign) {
    const ctx = this.ctx;
    for (let i = 0; i < 2; i++) {
      const cx = rightAlign ? x - i * 28 : x + i * 28;
      ctx.fillStyle = i < wins ? '#ffd23f' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(cx, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawMeter(x, y, w, meter, color, flip, t) {
    const ctx = this.ctx;
    const tt = typeof t === 'number' ? t : this._t;
    // Pulsing READY glow around the bar when meter >= 40.
    if (meter >= 40) {
      const alpha = 0.35 + 0.3 * Math.sin(tt * 0.25);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      roundRect(ctx, x - 4, y - 4, w + 8, 24, 10);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = color;
      ctx.font = 'bold 15px Trebuchet MS, Verdana, sans-serif';
      ctx.textAlign = flip ? 'right' : 'left';
      ctx.textBaseline = 'middle';
      // y - 30 so it sits above the HUD meter label (drawn at y - 12),
      // not on top of it.
      ctx.fillText('BOLT READY', flip ? x + w : x, y - 30);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    roundRect(ctx, x, y, w, 16, 8);
    ctx.fill();
    const frac = Math.max(0, Math.min(1, meter / 100));
    const fillW = w * frac;
    if (fillW > 0) {
      ctx.fillStyle = meter >= 40 ? color : 'rgba(255,255,255,0.35)';
      const fx = flip ? x + w - fillW : x;
      roundRect(ctx, fx, y, fillW, 16, 8);
      ctx.fill();
    }
  }

  drawAnnouncement(text, sub, big) {
    const ctx = this.ctx;
    ctx.save();
    ctx.shadowColor = 'rgba(255,122,26,0.9)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#ffd23f';
    ctx.font = `bold ${big ? 92 : 64}px Trebuchet MS, Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 640, 300);
    ctx.restore();
    if (sub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Trebuchet MS, Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sub, 640, 372);
    }
  }

  drawSuperCallout(text, life) {
    const ctx = this.ctx;
    const alpha = Math.min(1, life / 25);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(255,122,26,0.95)';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 64px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 640, 300);
    ctx.restore();
  }

  // ----------------------------------------------------------------- title

  drawTitle(t, selectedMode, selectedStage, selectedDifficulty) {
    const ctx = this.ctx;
    this._t = t;
    const stage = selectedStage || 'forge';
    const mode = selectedMode || 'versus';
    const difficulty = selectedDifficulty || 'normal';

    // Backdrop: the selected stage, dimmed.
    this.drawStage(t, stage);
    ctx.fillStyle = 'rgba(10,6,2,0.55)';
    ctx.fillRect(0, 0, W, H);

    // Title + subtitle.
    ctx.save();
    ctx.shadowColor = 'rgba(255,122,26,0.9)';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 96px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EMBER CLASH', 640, 130);
    ctx.restore();
    ctx.fillStyle = '#aee6ff';
    ctx.font = 'bold 34px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('— Duel of the Twin Forges —', 640, 198);

    // Controls legend, two columns at y 260..340.
    ctx.font = '16px Trebuchet MS, Verdana, sans-serif';
    ctx.fillStyle = '#c9a86a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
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
    leftLines.forEach((line, i) => ctx.fillText(line, 120, 268 + i * 26));
    rightLines.forEach((line, i) => ctx.fillText(line, 700, 268 + i * 26));

    // Best-of line.
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 18px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Best of 3 rounds · 60 seconds a round · block to chip only 1 damage', 640, 386);

    // Mode buttons centred at y 470 (300 wide, 64 tall).
    const modes = [
      { id: 'versus', label: '2 PLAYERS', cx: 470 },
      { id: 'cpu', label: 'VS CPU', cx: 810 },
    ];
    for (const m of modes) {
      const selected = mode === m.id;
      ctx.fillStyle = selected ? '#c22e08' : 'rgba(0,0,0,0.5)';
      roundRect(ctx, m.cx - 150, 470 - 32, 300, 64, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffb347' : '#6b4a1f';
      ctx.lineWidth = 3;
      roundRect(ctx, m.cx - 150, 470 - 32, 300, 64, 10);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px Trebuchet MS, Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.label, m.cx, 472);
    }

    // Difficulty row (cpu only), y 545: three 150x36 buttons.
    if (mode === 'cpu') {
      const diffs = [
        { id: 'easy', label: 'EASY', cx: 415 },
        { id: 'normal', label: 'NORMAL', cx: 640 },
        { id: 'hard', label: 'HARD', cx: 865 },
      ];
      for (const d of diffs) {
        const selected = difficulty === d.id;
        ctx.fillStyle = selected ? '#c22e08' : 'rgba(0,0,0,0.5)';
        roundRect(ctx, d.cx - 75, 545 - 18, 150, 36, 8);
        ctx.fill();
        ctx.strokeStyle = selected ? '#ffb347' : '#6b4a1f';
        ctx.lineWidth = 2;
        roundRect(ctx, d.cx - 75, 545 - 18, 150, 36, 8);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px Trebuchet MS, Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.label, d.cx, 547);
      }
    }

    // Hint line, repositioned to y 585.
    ctx.fillStyle = '#c9a86a';
    ctx.font = '16px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('← → or A / D to choose mode · 1 / 2 mode · 7 / 8 / 9 difficulty · Enter or click to start', 640, 585);

    // Fighter name tags at y 628, with sub-lines under them.
    ctx.font = 'bold 22px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff8a5c';
    ctx.fillText('KESS, the Ember Smith', 330, 628);
    ctx.fillStyle = '#7cc4f5';
    ctx.fillText('RURIK, the Frost Breaker', 950, 628);
    ctx.font = 'bold 16px Trebuchet MS, Verdana, sans-serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('fast blade · fire bolt', 330, 652);
    ctx.fillStyle = '#aee6ff';
    ctx.fillText('long reach · heavy slam', 950, 652);

    // Stage strip at y 700: four small text buttons, ~150 wide.
    ctx.font = 'bold 13px Trebuchet MS, Verdana, sans-serif';
    ctx.textBaseline = 'middle';
    const stripCentres = [320, 540, 760, 980];
    STAGE_IDS.forEach((id, i) => {
      const selected = stage === id;
      ctx.fillStyle = selected ? '#ffd23f' : '#c9a86a';
      ctx.textAlign = 'center';
      ctx.fillText(STAGE_NAMES[id], stripCentres[i], 700);
      if (selected) {
        const w = ctx.measureText(STAGE_NAMES[id]).width;
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(stripCentres[i] - w / 2, 712);
        ctx.lineTo(stripCentres[i] + w / 2, 712);
        ctx.stroke();
      }
    });
  }

  drawMatchEnd(match) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(10,6,2,0.6)';
    ctx.fillRect(0, 0, W, H);
    const winner = match.winner;
    const title = winner ? `${winner.def.name} WINS THE DUEL` : 'DRAW WINS THE DUEL';
    ctx.fillStyle = winner ? winner.def.accent : '#f3e6c8';
    ctx.font = 'bold 84px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 640, 260);
    const score = winner
      ? `${match.p1.wins} — ${match.p2.wins}   ·   ${winner.def.name} ${winner.def.title} takes the forge`
      : `${match.p1.wins} — ${match.p2.wins}`;
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 28px Trebuchet MS, Verdana, sans-serif';
    ctx.fillText(score, 640, 340);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Trebuchet MS, Verdana, sans-serif';
    ctx.fillText('Press Enter or click to fight again', 640, 420);
  }
}
