// The painted scene: a dusk headland with a cottage, a lighthouse and
// Mara the keeper. Everything is drawn with canvas gradients and shapes —
// no images, no downloads. Stars use a seeded generator so every render
// of the same moment is identical.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261207);
const STARS = [];
for (let i = 0; i < 90; i++) {
  STARS.push({
    x: rand() * 1280,
    y: rand() * 170,
    r: 0.5 + rand() * 1.3,
    a: 0.35 + rand() * 0.65,
  });
}
const TUFTS = [];
for (let i = 0; i < 46; i++) {
  TUFTS.push({ x: rand() * 1280, y: 292 + rand() * 62, h: 4 + rand() * 7 });
}
const WAVES = [];
for (let i = 0; i < 14; i++) {
  WAVES.push({ x: rand() * 1280, y: 232 + rand() * 44, w: 30 + rand() * 60 });
}

function drawMara(ctx, x, feetY, facing, bob, walking) {
  ctx.save();
  ctx.translate(x, feetY - bob);
  ctx.scale(facing, 1);
  if (walking) ctx.rotate(0.04);
  // Boots.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(-8, -5, 8, 5);
  ctx.fillRect(2, -5, 8, 5);
  // Coat.
  ctx.fillStyle = '#2e7d7b';
  ctx.beginPath();
  ctx.moveTo(-13, -8);
  ctx.lineTo(13, -8);
  ctx.lineTo(9, -44);
  ctx.lineTo(-9, -44);
  ctx.closePath();
  ctx.fill();
  // Hem and belt.
  ctx.strokeStyle = '#1e5755';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(12, -10);
  ctx.stroke();
  ctx.strokeStyle = '#ffcf6e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -22);
  ctx.lineTo(10, -22);
  ctx.stroke();
  // Arm reaching forward.
  ctx.strokeStyle = '#2e7d7b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -38);
  ctx.lineTo(14, -28);
  ctx.stroke();
  // Head, hair, bun, scarf.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(1, -53, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath();
  ctx.arc(0, -55, 9.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-8, -61, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.fillRect(-9, -46, 18, 4);
  ctx.beginPath();
  ctx.moveTo(-8, -44);
  ctx.lineTo(-16, -36);
  ctx.lineTo(-12, -34);
  ctx.lineTo(-8, -42);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1206';
  ctx.beginPath();
  ctx.arc(5, -54, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKeyObject(ctx, x, y, t) {
  const bob = Math.sin(t * 1.4) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(0.15);
  ctx.strokeStyle = '#e8b45a';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-7, -9, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.lineTo(11, 9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(11, 9);
  ctx.lineTo(14, 6);
  ctx.moveTo(7, 13);
  ctx.lineTo(11, 9);
  ctx.stroke();
  ctx.restore();
}

function drawLampObject(ctx, x, y, t) {
  const flick = 0.85 + Math.sin(t * 6) * 0.15;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7fb3c8';
  ctx.beginPath();
  ctx.ellipse(0, 4, 12, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8d0de';
  ctx.beginPath();
  ctx.ellipse(-4, 2, 5, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-8, 11, 16, 3);
  ctx.fillRect(-2, -10, 4, 10);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(13, 3, 6, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 207, 110, ${flick})`;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(5, -13, 0, -8);
  ctx.quadraticCurveTo(-5, -13, 0, -22);
  ctx.fill();
  ctx.restore();
}

// world: { state, mara: { x, facing, walking, bob }, time, beamAngle }
export function drawScene(ctx, world) {
  const { state, mara, time } = world;
  const W = 1280;
  const H = 360;

  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 235);
  sky.addColorStop(0, '#171238');
  sky.addColorStop(0.55, '#4a2a63');
  sky.addColorStop(1, '#d97b45');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 235);

  // Stars.
  for (const s of STARS) {
    ctx.fillStyle = `rgba(255, 244, 214, ${s.a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moon with a soft halo.
  const halo = ctx.createRadialGradient(1090, 58, 6, 1090, 58, 46);
  halo.addColorStop(0, 'rgba(255, 240, 200, 0.55)');
  halo.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(1030, 0, 120, 120);
  ctx.fillStyle = '#ffeec4';
  ctx.beginPath();
  ctx.arc(1090, 58, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 190, 150, 0.7)';
  ctx.beginPath();
  ctx.arc(1082, 52, 4, 0, Math.PI * 2);
  ctx.arc(1098, 66, 3, 0, Math.PI * 2);
  ctx.fill();

  // Distant headland.
  ctx.fillStyle = '#241a3e';
  ctx.beginPath();
  ctx.moveTo(0, 235);
  ctx.lineTo(0, 210);
  ctx.quadraticCurveTo(180, 188, 360, 214);
  ctx.quadraticCurveTo(520, 232, 640, 222);
  ctx.lineTo(640, 235);
  ctx.closePath();
  ctx.fill();

  // Sea.
  const sea = ctx.createLinearGradient(0, 225, 0, 292);
  sea.addColorStop(0, '#c96f3f');
  sea.addColorStop(0.25, '#7a4a52');
  sea.addColorStop(1, '#16324a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 225, W, 67);
  ctx.strokeStyle = 'rgba(180, 220, 235, 0.35)';
  ctx.lineWidth = 2;
  for (const w of WAVES) {
    ctx.beginPath();
    ctx.moveTo(w.x, w.y);
    ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 3, w.x + w.w, w.y);
    ctx.stroke();
  }

  // Headland ground.
  const ground = ctx.createLinearGradient(0, 285, 0, 360);
  ground.addColorStop(0, '#3d5a34');
  ground.addColorStop(1, '#1e3320');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, 292);
  ctx.quadraticCurveTo(320, 282, 640, 288);
  ctx.quadraticCurveTo(980, 294, 1280, 286);
  ctx.lineTo(1280, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();

  // Rocky cliff edge at the far right.
  ctx.fillStyle = '#4a3a30';
  ctx.beginPath();
  ctx.moveTo(1236, 288);
  ctx.lineTo(1280, 286);
  ctx.lineTo(1280, 360);
  ctx.lineTo(1252, 360);
  ctx.quadraticCurveTo(1230, 322, 1236, 288);
  ctx.closePath();
  ctx.fill();

  // Dirt path from the cottage to the lighthouse.
  ctx.fillStyle = '#a98d68';
  ctx.beginPath();
  ctx.moveTo(150, 336);
  ctx.quadraticCurveTo(520, 326, 940, 338);
  ctx.lineTo(940, 348);
  ctx.quadraticCurveTo(520, 338, 150, 346);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(90, 70, 45, 0.5)';
  for (let i = 0; i < 9; i++) {
    const px = 200 + i * 88;
    const py = 340 + Math.sin(i * 1.7) * 2;
    ctx.beginPath();
    ctx.ellipse(px, py, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cottage (left).
  ctx.fillStyle = '#b3a184';
  ctx.fillRect(96, 226, 148, 106);
  ctx.fillStyle = '#9a8a70';
  ctx.fillRect(96, 226, 148, 8);
  // Roof.
  ctx.fillStyle = '#39405e';
  ctx.beginPath();
  ctx.moveTo(82, 228);
  ctx.lineTo(170, 178);
  ctx.lineTo(258, 228);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c3250';
  ctx.fillRect(82, 224, 176, 6);
  // Chimney + smoke.
  ctx.fillStyle = '#8a7a64';
  ctx.fillRect(216, 186, 16, 34);
  ctx.fillStyle = 'rgba(230, 225, 215, 0.35)';
  ctx.beginPath();
  ctx.ellipse(228, 172, 7, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(234, 160, 9, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(242, 146, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Door + key hook.
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(150, 272, 34, 60);
  ctx.fillStyle = '#3d2817';
  ctx.beginPath();
  ctx.arc(167, 272, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(178, 302, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3d2817';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(196, 268);
  ctx.lineTo(196, 258);
  ctx.stroke();
  // Lit windows.
  for (const wx of [112, 208]) {
    ctx.fillStyle = '#2c3250';
    ctx.fillRect(wx, 252, 26, 30);
    ctx.fillStyle = '#ffcf6e';
    ctx.fillRect(wx + 3, 255, 20, 24);
    ctx.strokeStyle = '#2c3250';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + 13, 255);
    ctx.lineTo(wx + 13, 279);
    ctx.moveTo(wx + 3, 267);
    ctx.lineTo(wx + 23, 267);
    ctx.stroke();
  }

  // Wooden table with the lamp.
  ctx.fillStyle = '#6d4c2a';
  ctx.fillRect(336, 252, 76, 8);
  ctx.fillRect(344, 260, 6, 62);
  ctx.fillRect(398, 260, 6, 62);
  if (!state.hasLamp) drawLampObject(ctx, 374, 240, time);

  // The brass key on its hook.
  if (!state.hasKey) drawKeyObject(ctx, 196, 250, time);

  // Lighthouse (right).
  const lx = 1012;
  // Tower: tapered, white with two red bands.
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath();
  ctx.moveTo(lx - 34, 332);
  ctx.lineTo(lx - 20, 96);
  ctx.lineTo(lx + 20, 96);
  ctx.lineTo(lx + 34, 332);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b23a2e';
  ctx.beginPath();
  ctx.moveTo(lx - 30, 268);
  ctx.lineTo(lx - 25, 226);
  ctx.lineTo(lx + 25, 226);
  ctx.lineTo(lx + 30, 268);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(lx - 24, 168);
  ctx.lineTo(lx - 21, 132);
  ctx.lineTo(lx + 21, 132);
  ctx.lineTo(lx + 24, 168);
  ctx.closePath();
  ctx.fill();
  // Shading on the tower's left edge.
  ctx.fillStyle = 'rgba(60, 50, 80, 0.18)';
  ctx.beginPath();
  ctx.moveTo(lx - 34, 332);
  ctx.lineTo(lx - 20, 96);
  ctx.lineTo(lx - 12, 96);
  ctx.lineTo(lx - 22, 332);
  ctx.closePath();
  ctx.fill();
  // Gallery + lamp room.
  ctx.fillStyle = '#2c3250';
  ctx.fillRect(lx - 30, 88, 60, 10);
  const lampGlow = state.lit
    ? 'rgba(255, 217, 122, 0.95)'
    : 'rgba(70, 84, 110, 0.95)';
  ctx.fillStyle = lampGlow;
  ctx.fillRect(lx - 18, 58, 36, 30);
  ctx.strokeStyle = '#2c3250';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx - 6, 58);
  ctx.lineTo(lx - 6, 88);
  ctx.moveTo(lx + 6, 58);
  ctx.lineTo(lx + 6, 88);
  ctx.stroke();
  ctx.fillStyle = '#b23a2e';
  ctx.beginPath();
  ctx.moveTo(lx - 22, 58);
  ctx.lineTo(lx, 40);
  ctx.lineTo(lx + 22, 58);
  ctx.closePath();
  ctx.fill();
  // Door at the base.
  ctx.fillStyle = state.doorOpen ? '#1a1206' : '#3d2817';
  ctx.fillRect(lx - 14, 288, 28, 44);
  ctx.beginPath();
  ctx.arc(lx, 288, 14, Math.PI, 0);
  ctx.fill();
  if (state.doorOpen) {
    ctx.fillStyle = 'rgba(255, 207, 110, 0.75)';
    ctx.fillRect(lx - 11, 292, 22, 40);
  }
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(lx + 9, 310, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // The light beam when the lamp is lit.
  if (state.lit) {
    const ang = world.beamAngle;
    ctx.save();
    ctx.translate(lx, 73);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-560, -70);
    ctx.lineTo(-560, 70);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(lx, 73, 4, lx, 73, 60);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.8)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 60, 13, 120, 120);
  }

  // Grass tufts and stones.
  ctx.strokeStyle = '#22401f';
  ctx.lineWidth = 2;
  for (const t of TUFTS) {
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x - 3, t.y - t.h);
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + 3, t.y - t.h);
    ctx.stroke();
  }

  // Mara.
  drawMara(ctx, mara.x, 334, mara.facing, mara.bob, mara.walking);

  // Hotspot rings: soft golden pulses on what can still be used.
  for (const h of world.hotspots) {
    const pulse = 0.55 + Math.sin(time * 2.2 + h.x) * 0.25;
    ctx.strokeStyle = `rgba(255, 207, 110, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 207, 110, ${pulse})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y - h.r * 0.62, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
