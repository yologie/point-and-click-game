// render.js — paints everything in canvas code: night sky, stars, sea,
// the lamp-room interior, the brass lamp (dark, then glowing), Wren in her
// yellow oilskin and red scarf, Old Bram dozing by the stove, the sea-chest,
// the windows and the charts. Warm glow and a sweeping beam once the lamp
// is lit. No image files anywhere.

import {
  CANVAS_W, CANVAS_H, FLOOR_Y, INVENTORY_BAR, ITEMS,
  LAMP_POS, BRAM_POS, CHEST_POS, STOVE_POS, ROPE_POS,
  WINDOW_L, WINDOW_R, CHARTS_RECT, LINES,
} from './config.js';
import { drawDialogueBox } from './dialogue.js';

// A seeded generator, so the stars and rain are the same every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261206);
const STARS = [];
for (let i = 0; i < 90; i++) {
  STARS.push({
    x: rng() * CANVAS_W,
    y: rng() * 300,
    r: 0.6 + rng() * 1.6,
    phase: rng() * Math.PI * 2,
  });
}
const RAIN = [];
for (let i = 0; i < 70; i++) {
  RAIN.push({ x: rng() * CANVAS_W, y: rng() * 320, len: 10 + rng() * 14, speed: 260 + rng() * 160 });
}

function archPath(ctx, rect) {
  const r = rect.w / 2;
  ctx.beginPath();
  ctx.moveTo(rect.x, rect.y + rect.h);
  ctx.lineTo(rect.x, rect.y + r);
  ctx.arc(rect.x + r, rect.y + r, r, Math.PI, 0);
  ctx.lineTo(rect.x + rect.w, rect.y + rect.h);
  ctx.closePath();
}

// The night outside a window: stars, a low moon, the black sea, rain.
function drawNightThrough(ctx, rect, t) {
  ctx.save();
  archPath(ctx, rect);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  sky.addColorStop(0, '#060a18');
  sky.addColorStop(0.6, '#0d1b33');
  sky.addColorStop(1, '#0a2438');
  ctx.fillStyle = sky;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Stars, twinkling.
  for (const s of STARS) {
    if (s.x < rect.x - 4 || s.x > rect.x + rect.w + 4 || s.y < rect.y || s.y > rect.y + 170) continue;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.9 + s.phase));
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low moon.
  ctx.fillStyle = '#f2ead0';
  ctx.beginPath();
  ctx.arc(rect.x + rect.w * 0.72, rect.y + 52, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(242, 234, 208, 0.25)';
  ctx.beginPath();
  ctx.arc(rect.x + rect.w * 0.72, rect.y + 52, 26, 0, Math.PI * 2);
  ctx.fill();
  // The sea: dark bands with slow moving wave lines.
  ctx.fillStyle = '#081826';
  ctx.fillRect(rect.x, rect.y + 168, rect.w, rect.h - 168);
  ctx.strokeStyle = 'rgba(140, 190, 220, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const wy = rect.y + 182 + i * 12;
    ctx.beginPath();
    for (let x = rect.x; x <= rect.x + rect.w; x += 8) {
      const y = wy + Math.sin(x * 0.06 + t * 1.4 + i * 2.1) * 2.5;
      if (x === rect.x) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Rain streaks.
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.4)';
  ctx.lineWidth = 1;
  for (const drop of RAIN) {
    if (drop.x < rect.x || drop.x > rect.x + rect.w) continue;
    const y = rect.y + ((drop.y + t * drop.speed) % 320);
    ctx.beginPath();
    ctx.moveTo(drop.x, y);
    ctx.lineTo(drop.x - 3, y + drop.len);
    ctx.stroke();
  }
  ctx.restore();
  // Window frame and mullions.
  ctx.save();
  archPath(ctx, rect);
  ctx.strokeStyle = '#6b4f27';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#6b4f27';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rect.x + rect.w / 2, rect.y + 6);
  ctx.lineTo(rect.x + rect.w / 2, rect.y + rect.h);
  ctx.moveTo(rect.x, rect.y + 110);
  ctx.lineTo(rect.x + rect.w, rect.y + 110);
  ctx.stroke();
}

// ---- The room --------------------------------------------------------------

function drawRoom(ctx, t, world) {
  // Back wall: warm dark plaster, lighter toward the lamp.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#241a12');
  wall.addColorStop(0.7, '#2e2115');
  wall.addColorStop(1, '#1c140d');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_W, 560);
  // Wall planks.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 1;
  for (let y = 60; y < 540; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }
  // Floor: planks with a warm sheen near the lamp.
  const floor = ctx.createLinearGradient(0, FLOOR_Y - 20, 0, 560);
  floor.addColorStop(0, '#3a2a18');
  floor.addColorStop(1, '#241708');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y - 20, CANVAS_W, 80);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  for (let x = 40; x < CANVAS_W; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y - 20);
    ctx.lineTo(x - 14, 560);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 210, 120, 0.08)';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y - 20);
  ctx.lineTo(CANVAS_W, FLOOR_Y - 20);
  ctx.stroke();
  // Title, painted small over the door of the room.
  ctx.fillStyle = '#c9a44a';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('T H E   L A S T   L I G H T H O U S E', CANVAS_W / 2, 38);
  ctx.fillStyle = 'rgba(201, 164, 74, 0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('the lamp room — a storm night', CANVAS_W / 2, 58);
  ctx.textAlign = 'left';
}

// Charts pinned to the wall: sea charts with a coastline and compass rose.
function drawCharts(ctx) {
  const r = CHARTS_RECT;
  ctx.save();
  ctx.fillStyle = '#d8c49a';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = '#7a5c2e';
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = '#4a6b8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 8, r.y + 78);
  ctx.bezierCurveTo(r.x + 40, r.y + 40, r.x + 60, r.y + 70, r.x + 112, r.y + 22);
  ctx.stroke();
  ctx.fillStyle = '#8a2f23';
  ctx.beginPath();
  ctx.arc(r.x + 88, r.y + 34, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a4326';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(r.x + 30, r.y + 30, 12, 0, Math.PI * 2);
  ctx.moveTo(r.x + 30, r.y + 16);
  ctx.lineTo(r.x + 30, r.y + 44);
  ctx.moveTo(r.x + 16, r.y + 30);
  ctx.lineTo(r.x + 44, r.y + 30);
  ctx.stroke();
  ctx.fillStyle = '#5a4326';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('the coast', r.x + 10, r.y + 96);
  ctx.restore();
}

// Rope coil on the floor, with Bram's pipe tucked in it until found.
function drawRope(ctx, world) {
  const p = ROPE_POS;
  ctx.save();
  ctx.strokeStyle = '#8a6f45';
  ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 34 - i * 6, 12 - i * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b5433';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 36, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!world.foundPipe) {
    // The pipe's stem pokes out of the coil, just visible.
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(p.x + 6, p.y - 6);
    ctx.lineTo(p.x + 26, p.y - 18);
    ctx.stroke();
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(p.x + 4, p.y - 5, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// The stove: a squat iron stove with a faint ember glow.
function drawStove(ctx, t) {
  const p = STOVE_POS;
  ctx.save();
  ctx.fillStyle = '#1f1a16';
  ctx.beginPath();
  ctx.roundRect(p.x - 42, p.y - 58, 84, 78, 10);
  ctx.fill();
  ctx.strokeStyle = '#4a4038';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#151210';
  ctx.fillRect(p.x - 8, p.y - 96, 16, 40);
  const ember = 0.5 + 0.3 * Math.sin(t * 2.2);
  ctx.fillStyle = `rgba(255, 110, 30, ${ember})`;
  ctx.beginPath();
  ctx.arc(p.x, p.y - 18, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 190, 90, 0.85)';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 18, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- The lamp, Bram, the chest ---------------------------------------------

// The great brass lamp on its pedestal: dark and cold, or burning gold.
function drawLamp(ctx, t, world) {
  const p = LAMP_POS;
  ctx.save();
  // Pedestal.
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(p.x - 46, p.y + 78, 92, 66);
  ctx.fillStyle = '#5d4222';
  ctx.fillRect(p.x - 56, p.y + 70, 112, 12);
  ctx.fillStyle = '#3a2812';
  ctx.fillRect(p.x - 46, p.y + 136, 92, 8);
  // Brass base and cap.
  ctx.fillStyle = '#a8842f';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 74, 52, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(p.x - 8, p.y - 96, 16, 10);
  ctx.beginPath();
  ctx.moveTo(p.x - 34, p.y - 86);
  ctx.lineTo(p.x + 34, p.y - 86);
  ctx.lineTo(p.x + 18, p.y - 104);
  ctx.lineTo(p.x - 18, p.y - 104);
  ctx.closePath();
  ctx.fill();
  // Glass chamber.
  if (world.lampLit) {
    const glow = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, 90);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.95)');
    glow.addColorStop(0.5, 'rgba(255, 170, 60, 0.55)');
    glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9ad';
  } else if (world.lampOiled) {
    ctx.fillStyle = '#7a6a45';
  } else {
    ctx.fillStyle = '#3d4a55';
  }
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 40, 76, 0, 0, Math.PI * 2);
  ctx.fill();
  // Brass ribs over the glass.
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 40, 76, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 76);
  ctx.lineTo(p.x, p.y + 76);
  ctx.stroke();
  if (world.lampLit) {
    // The flame, a bright teardrop.
    const flick = Math.sin(t * 9) * 2;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 52 + flick);
    ctx.quadraticCurveTo(p.x + 13, p.y - 18, p.x, p.y + 6);
    ctx.quadraticCurveTo(p.x - 13, p.y - 18, p.x, p.y - 52 + flick);
    ctx.fill();
  }
  ctx.restore();
}

// Old Bram, dozing in his chair by the stove — he wakes when you talk.
function drawBram(ctx, t, world) {
  const p = BRAM_POS;
  ctx.save();
  // Chair.
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(p.x - 52, p.y - 30, 14, 92);
  ctx.fillRect(p.x + 38, p.y - 30, 14, 92);
  ctx.fillRect(p.x - 58, p.y + 52, 116, 12);
  ctx.fillRect(p.x - 58, p.y - 40, 12, 110);
  // Bram: round body in a grey-blue coat, white beard, flat cap.
  ctx.fillStyle = '#5a6270';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 8, 44, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.ellipse(p.x + 6, p.y - 34, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head and cap.
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(p.x + 2, p.y - 62, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3f45';
  ctx.beginPath();
  ctx.arc(p.x + 2, p.y - 70, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(p.x - 20, p.y - 72, 44, 6);
  // Eyes: closed while dozing, open once awake.
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2;
  if (world.bramAwake) {
    ctx.beginPath();
    ctx.arc(p.x - 5, p.y - 64, 2.5, 0, Math.PI * 2);
    ctx.arc(p.x + 9, p.y - 64, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(p.x - 9, p.y - 64);
    ctx.lineTo(p.x - 1, p.y - 64);
    ctx.moveTo(p.x + 5, p.y - 64);
    ctx.lineTo(p.x + 13, p.y - 64);
    ctx.stroke();
    // Dozing Z's, drifting up.
    ctx.fillStyle = 'rgba(200, 210, 230, 0.85)';
    ctx.font = 'bold 16px Georgia, serif';
    const drift = (t * 12) % 26;
    ctx.fillText('z', p.x + 34, p.y - 84 - drift);
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('z', p.x + 44, p.y - 96 - drift * 0.7);
  }
  // His hands rest on a walking stick.
  ctx.strokeStyle = '#6b4f27';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(p.x + 34, p.y - 6);
  ctx.lineTo(p.x + 44, p.y + 58);
  ctx.stroke();
  ctx.restore();
}

// The sea-chest: brass-banded, locked until the key turns, lid open after.
function drawChest(ctx, world) {
  const p = CHEST_POS;
  ctx.save();
  const open = world.chestUnlocked;
  // Body.
  ctx.fillStyle = '#5d3d1e';
  ctx.beginPath();
  ctx.roundRect(p.x - 78, p.y - 18, 156, 62, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Brass bands.
  ctx.fillStyle = '#a8842f';
  ctx.fillRect(p.x - 62, p.y - 18, 12, 62);
  ctx.fillRect(p.x + 50, p.y - 18, 12, 62);
  // Lid.
  if (open) {
    ctx.save();
    ctx.translate(p.x - 78, p.y - 18);
    ctx.rotate(-0.9);
    ctx.fillStyle = '#6b4a24';
    ctx.beginPath();
    ctx.roundRect(0, -34, 156, 36, 8);
    ctx.fill();
    ctx.strokeStyle = '#3a2412';
    ctx.stroke();
    ctx.restore();
    // Dark inside, and the oil can gone once taken.
    ctx.fillStyle = '#120c06';
    ctx.fillRect(p.x - 72, p.y - 20, 144, 10);
  } else {
    ctx.fillStyle = '#6b4a24';
    ctx.beginPath();
    ctx.roundRect(p.x - 78, p.y - 48, 156, 34, 10);
    ctx.fill();
    ctx.strokeStyle = '#3a2412';
    ctx.stroke();
    // The lock.
    ctx.fillStyle = '#c9a44a';
    ctx.fillRect(p.x - 10, p.y - 30, 20, 18);
    ctx.beginPath();
    ctx.arc(p.x, p.y - 30, 8, Math.PI, 0);
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(p.x, p.y - 22, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- Wren ------------------------------------------------------------------

// Wren, readable by silhouette: yellow oilskin coat, red scarf, dark hair
// under a hood. She bobs as she walks and faces the way she is going.
function drawWren(ctx, world) {
  const w = world.wren;
  const bob = w.walking ? Math.abs(Math.sin(w.bob)) * 3 : 0;
  const x = w.x;
  const y = w.y - bob;
  ctx.save();
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, stepping when walking.
  const step = w.walking ? Math.sin(w.bob) * 7 : 0;
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 34);
  ctx.lineTo(x - 8 + step, y);
  ctx.moveTo(x + 6, y - 34);
  ctx.lineTo(x + 8 - step, y);
  ctx.stroke();
  // Yellow oilskin coat.
  ctx.fillStyle = '#e8b820';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 34);
  ctx.lineTo(x + 20, y - 34);
  ctx.lineTo(x + 26, y + 2);
  ctx.lineTo(x - 26, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c99a12';
  ctx.fillRect(x - 26, y - 2, 52, 4);
  // Arms.
  ctx.strokeStyle = '#e8b820';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 62);
  ctx.lineTo(x - 24, y - 34);
  ctx.moveTo(x + 16, y - 62);
  ctx.lineTo(x + 24, y - 34);
  ctx.stroke();
  // Head, hair, hood rim.
  ctx.fillStyle = '#e8b98f';
  ctx.beginPath();
  ctx.arc(x, y - 74, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.arc(x, y - 78, 13, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  // Red scarf, fluttering behind her.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 66);
  ctx.lineTo(x - 30 - w.dir * 4, y - 58 + Math.sin(w.bob * 0.5) * 2);
  ctx.lineTo(x - 28, y - 50);
  ctx.lineTo(x - 10, y - 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x - 13, y - 68, 26, 7);
  ctx.restore();
}

// The sweeping beam and warm glow once the lamp burns.
function drawBeamAndGlow(ctx, t, world) {
  if (!world.lampLit) return;
  const p = LAMP_POS;
  const angle = -0.55 + 0.45 * Math.sin(t * 0.45);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // Warm wash over the whole room.
  const wash = ctx.createRadialGradient(p.x, p.y, 20, p.x, p.y, 520);
  wash.addColorStop(0, 'rgba(255, 190, 90, 0.28)');
  wash.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, CANVAS_W, 560);
  // The beam: a cone out of the lamp toward the window side.
  const beamLen = 900;
  const spread = 0.16;
  ctx.fillStyle = 'rgba(255, 214, 130, 0.20)';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + Math.cos(angle - spread) * beamLen, p.y + Math.sin(angle - spread) * beamLen);
  ctx.lineTo(p.x + Math.cos(angle + spread) * beamLen, p.y + Math.sin(angle + spread) * beamLen);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 230, 160, 0.30)';
  ctx.beginPath();
  ctx.arc(p.x, p.y, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- Inventory, hover labels, win banner -----------------------------------

// One inventory icon, drawn in code: key, flint, oil can, pipe.
function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 7);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 7);
    ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.moveTo(-14, 8);
    ctx.lineTo(-4, -10);
    ctx.lineTo(12, -8);
    ctx.lineTo(16, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8b820';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, -12);
    ctx.lineTo(24, -18);
    ctx.moveTo(22, -6);
    ctx.lineTo(28, -8);
    ctx.stroke();
  } else if (id === 'oilcan') {
    ctx.fillStyle = '#7a7f86';
    ctx.beginPath();
    ctx.roundRect(-16, -6, 26, 18, 3);
    ctx.fill();
    ctx.strokeStyle = '#9aa0a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(22, -14);
    ctx.stroke();
    ctx.fillStyle = '#c9a44a';
    ctx.beginPath();
    ctx.arc(-3, -10, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'pipe') {
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(8, -4);
    ctx.stroke();
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(-20, -2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a30';
    ctx.beginPath();
    ctx.arc(-20, -2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, world, input) {
  const bar = INVENTORY_BAR;
  ctx.save();
  ctx.fillStyle = '#14100a';
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bar.x, bar.y, bar.w, bar.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c9a44a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', bar.x + 12, bar.y + 18);
  world.inventory.forEach((id, i) => {
    const slotX = bar.x + 108 + i * 108;
    const slotY = bar.y + 6;
    const selected = world.selected === id;
    ctx.fillStyle = selected ? 'rgba(232, 184, 32, 0.25)' : 'rgba(255, 220, 140, 0.07)';
    ctx.strokeStyle = selected ? '#e8b820' : '#5a4a28';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(slotX, slotY, 100, 48, 6);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, id, slotX + 24, slotY + 24);
    ctx.fillStyle = '#f3e6c8';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(ITEMS[id].name, slotX + 48, slotY + 21);
    ctx.fillStyle = 'rgba(243, 230, 200, 0.55)';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(selected ? 'selected — click a hotspot' : 'click to select', slotX + 48, slotY + 36);
  });
  ctx.fillStyle = 'rgba(243, 230, 200, 0.6)';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('R — start the night over · M — mute', bar.x + bar.w - 12, bar.y + 18);
  ctx.textAlign = 'left';
  ctx.restore();
}

// The hovered hotspot gets a dashed gold ring and its verb label.
function drawHover(ctx, input, world) {
  const hot = input.hovered;
  if (!hot) return;
  const s = hot.shape;
  ctx.save();
  ctx.strokeStyle = '#e8b820';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  if (s.kind === 'circle') ctx.arc(s.x, s.y, s.r + 4, 0, Math.PI * 2);
  else ctx.rect(s.x - 4, s.y - 4, s.w + 8, s.h + 8);
  ctx.stroke();
  ctx.setLineDash([]);
  const label = hot.verb(world);
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  // In shot mode there is no mouse: anchor the label to the hotspot itself.
  const anchorX = input.mouse.inside ? input.mouse.x : (s.kind === 'circle' ? s.x : s.x + s.w / 2);
  const anchorY = input.mouse.inside ? input.mouse.y : (s.kind === 'circle' ? s.y - s.r : s.y);
  let lx = anchorX + 16;
  let ly = anchorY - 34;
  if (lx + w > CANVAS_W - 10) lx = CANVAS_W - 10 - w;
  if (lx < 10) lx = 10;
  if (ly < 8) ly = anchorY + 22;
  ctx.fillStyle = 'rgba(20, 14, 6, 0.92)';
  ctx.strokeStyle = '#e8b820';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 26, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe9ad';
  ctx.fillText(label, lx + 12, ly + 18);
  ctx.restore();
}

// The win banner: dawn breaks over the room once the lamp burns.
export function drawWinBanner(ctx, world) {
  if (!world.won) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, 560);
  ctx.fillStyle = '#ffe9ad';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(LINES.winBanner, CANVAS_W / 2, 250);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(LINES.winSub, CANVAS_W / 2, 282);
  ctx.fillStyle = '#c9a44a';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Press R to play the night again.', CANVAS_W / 2, 312);
  ctx.textAlign = 'left';
  ctx.restore();
}

// ---- The frame -------------------------------------------------------------

export function render(ctx, world, dialogue, input) {
  const t = world.time;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#0a0d16';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawRoom(ctx, t, world);
  drawNightThrough(ctx, WINDOW_L, t);
  drawNightThrough(ctx, WINDOW_R, t);
  drawCharts(ctx);
  drawStove(ctx, t);
  drawBram(ctx, t, world);
  drawChest(ctx, world);
  drawRope(ctx, world);
  drawLamp(ctx, t, world);
  drawWren(ctx, world);
  drawBeamAndGlow(ctx, t, world);
  drawWinBanner(ctx, world);

  // The UI bands live below the scene, always on top.
  ctx.fillStyle = '#0a0d16';
  ctx.fillRect(0, 560, CANVAS_W, CANVAS_H - 560);
  drawDialogueBox(ctx, dialogue, world);
  drawInventory(ctx, world, input);
  drawHover(ctx, input, world);
}
