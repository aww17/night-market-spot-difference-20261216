// Scene 2: Platform Nine (MEDIUM). A warm cream-and-teal train shed with a vaulted roof, a big
// station clock, a lit train, a departure board, luggage, pigeons and palms. One painter draws
// both panels; `changed` selects the seven object-level edits.

import {
  TAU,
  circlePath,
  createRandom,
  darken,
  drawSparkle,
  fillCircle,
  fillEllipse,
  fillRoundRect,
  glow,
  lighten,
  line,
  mix,
  poly,
  rgba,
  strokeCircle,
  strokeRoundRect,
  text,
} from './util.js';

const CREAM = '#f6ead8';
const CREAM_DARK = '#e2cfae';
const TEAL = '#1f8a8a';
const TEAL_DARK = '#146b6b';
const TEAL_LIGHT = '#5fd0c4';
const ROOF = '#173b4a';
const BEAM = '#2d5a66';
const WOOD = '#8a5a3b';
const WOOD_DARK = '#5c3928';
const FLOOR = '#d9c3a2';
const FLOOR_DARK = '#b99a73';
const YELLOW = '#f2c14e';

const DIFFS = [
  { id: 'clock', x: 0.50, y: 0.19, r: 0.08, label: 'Clock hands' },
  { id: 'passenger', x: 0.33, y: 0.52, r: 0.05, label: 'Train passenger' },
  { id: 'suitcase', x: 0.25, y: 0.77, r: 0.052, label: 'Suitcase colour' },
  { id: 'pigeon', x: 0.62, y: 0.84, r: 0.05, label: 'Pigeon count' },
  { id: 'board', x: 0.72, y: 0.25, r: 0.062, label: 'Board colour band' },
  { id: 'poster', x: 0.14, y: 0.33, r: 0.056, label: 'Poster picture' },
  { id: 'flower', x: 0.85, y: 0.74, r: 0.052, label: 'Flower colour' },
];

const rng = createRandom(0x504c4154);
const PIGEON_X = [288, 372, 458, 548, 706];
const PIGEONS = PIGEON_X.map((x, i) => ({
  x,
  y: 898 + (i % 2) * 26 + rng() * 10,
  face: i % 2 === 0 ? 1 : -1,
  scale: 0.78 + rng() * 0.26,
}));

const WINDOWS = Array.from({ length: 8 }, (_, i) => ({
  x: 38 + i * 118,
  y: 496,
  w: 92,
  h: 88,
  lit: i !== 5,
  passenger: i % 3 !== 1,
}));

const LAMPS = [
  { x: 246, y: 304 },
  { x: 754, y: 304 },
  { x: 500, y: 96 },
];

const TILES = [];
for (let row = 0; row < 9; row += 1) {
  const y = 760 + row * 38;
  const offset = row % 2 === 0 ? 0 : 54;
  for (let col = 0; col < 12; col += 1) {
    TILES.push({ x: offset + col * 108 - 30, y, w: 104, h: 34 });
  }
}

function drawRoof(ctx, t) {
  // dark vaulted ceiling
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, '#0f2c38');
  g.addColorStop(0.6, ROOF);
  g.addColorStop(1, '#214a55');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1000, 350);

  // concentric arches
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(500, 356, 470 - i * 36, 276 - i * 24, 0, Math.PI, TAU);
    ctx.strokeStyle = i % 2 === 0 ? rgba('#5fd0c4', 0.35) : rgba('#0a1e26', 0.55);
    ctx.lineWidth = i === 0 ? 16 : 6;
    ctx.stroke();
  }
  // radial ribs
  for (let i = 0; i <= 10; i += 1) {
    const a = Math.PI + (i / 10) * Math.PI;
    const x = 500 + Math.cos(a) * 470;
    const y = 356 + Math.sin(a) * 276;
    line(ctx, 500, 356, x, y, rgba('#0a1e26', 0.45), 5);
    line(ctx, 500, 350, x, y - 4, rgba('#6fd8cc', 0.12), 2);
  }
  // cross beams and rivets
  for (let i = 0; i < 6; i += 1) {
    const y = 42 + i * 44;
    line(ctx, 0, y, 1000, y + 8, rgba('#0a1e26', 0.3), 3);
  }
  for (let i = 0; i < 18; i += 1) {
    const x = 30 + i * 55;
    fillCircle(ctx, x, 26 + (i % 3) * 10, 2.2, rgba('#8fe6da', 0.35));
  }
  // warm haze from the lamps
  glow(ctx, 500, 120, 260, '#ffd98a', 0.06 + 0.01 * Math.sin(t));
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 280, 0, 760);
  g.addColorStop(0, CREAM);
  g.addColorStop(1, CREAM_DARK);
  ctx.fillStyle = g;
  ctx.fillRect(0, 280, 1000, 480);
  // brick courses
  for (let row = 0; row < 9; row += 1) {
    const y = 300 + row * 48;
    line(ctx, 0, y, 1000, y, rgba('#c69d6d', 0.22), 2);
    const off = row % 2 === 0 ? 0 : 40;
    for (let i = 0; i < 13; i += 1) {
      line(ctx, off + i * 80, y, off + i * 80, y + 48, rgba('#c69d6d', 0.14), 1.5);
    }
  }
  // teal wainscot
  fillRoundRect(ctx, 0, 606, 1000, 116, 0, TEAL_DARK);
  fillRoundRect(ctx, 0, 600, 1000, 14, 4, TEAL);
  for (let i = 0; i < 11; i += 1) {
    strokeRoundRect(ctx, 10 + i * 92, 622, 78, 82, 6, rgba('#0b4a4a', 0.5), 2);
  }
}

function drawClock(ctx, changed, t) {
  const x = 500;
  const y = 205;
  // bracket and chain
  line(ctx, x, 0, x, 76, '#2a4d55', 5);
  line(ctx, x - 26, 0, x + 26, 0, '#2a4d55', 5);
  line(ctx, x, 76, x - 34, 110, '#2a4d55', 4);
  line(ctx, x, 76, x + 34, 110, '#2a4d55', 4);
  glow(ctx, x, y, 116, '#ffe1a0', 0.16);
  // rim
  fillCircle(ctx, x, y, 84, '#e8b96a');
  fillCircle(ctx, x, y, 76, '#2b6f70');
  fillCircle(ctx, x, y, 68, '#fbf3e2');
  strokeCircle(ctx, x, y, 68, '#8a5a3b', 3);
  // ticks
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * TAU - Math.PI / 2;
    const long = i % 5 === 0;
    const r1 = long ? 56 : 61;
    const r2 = 64;
    line(ctx, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * r2, y + Math.sin(a) * r2, long ? '#2c2436' : rgba('#2c2436', 0.45), long ? 2.5 : 1);
  }
  // numerals
  for (let i = 1; i <= 12; i += 1) {
    const a = (i / 12) * TAU - Math.PI / 2;
    text(ctx, String(i), x + Math.cos(a) * 47, y + Math.sin(a) * 47 + 5, 13, '#2c2436', { weight: 800, align: 'center' });
  }
  // hands: 10:10 normally, 3:45 when changed
  const hourAngle = changed ? (3 + 45 / 60) / 12 * TAU - Math.PI / 2 : (10 + 10 / 60) / 12 * TAU - Math.PI / 2;
  const minuteAngle = changed ? (45 / 60) * TAU - Math.PI / 2 : (10 / 60) * TAU - Math.PI / 2;
  line(ctx, x, y, x + Math.cos(hourAngle) * 34, y + Math.sin(hourAngle) * 34, '#2c2436', 6);
  line(ctx, x, y, x + Math.cos(minuteAngle) * 50, y + Math.sin(minuteAngle) * 50, '#2c2436', 4);
  fillCircle(ctx, x, y, 5, '#c94b4b');
  fillCircle(ctx, x, y, 2, '#f7e7ce');
  // little shine
  ctx.beginPath();
  ctx.ellipse(x - 22, y - 34, 18, 8, -0.6, 0, TAU);
  ctx.fillStyle = rgba('#ffffff', 0.35);
  ctx.fill();
}

function drawBoard(ctx, changed) {
  const x = 720;
  const y = 260;
  fillRoundRect(ctx, x - 126, y - 78, 252, 156, 8, '#1b2f3a');
  fillRoundRect(ctx, x - 120, y - 72, 240, 144, 6, '#10232b');
  strokeRoundRect(ctx, x - 126, y - 78, 252, 156, 8, '#0a171d', 3);
  text(ctx, 'DEPARTURES', x - 110, y - 50, 13, '#9fe6da', { weight: 800, letterSpacing: 1.5 });
  const rows = [
    { band: changed ? '#b23a8a' : '#e8a93b', label: '09:42  PLATFORM 9  ON TIME' },
    { band: '#2a9d8f', label: '09:55  EXPRESS     BOARDING' },
    { band: '#e85d75', label: '10:10  COAST LINE  DELAYED' },
    { band: '#6a8caf', label: '10:24  NIGHT MAIL  ON TIME' },
  ];
  for (let i = 0; i < rows.length; i += 1) {
    const ry = y - 28 + i * 26;
    fillRoundRect(ctx, x - 112, ry, 8, 18, 3, rows[i].band);
    text(ctx, rows[i].label, x - 96, ry + 13, 10, i === 0 ? '#ffe9b0' : '#c7d7d5', { weight: 600 });
    line(ctx, x - 112, ry + 22, x + 112, ry + 22, rgba('#9fe6da', 0.12), 1);
  }
  // little running lights
  for (let i = 0; i < 3; i += 1) {
    fillCircle(ctx, x + 108, y - 62 + i * 7, 2, i === 0 ? '#5df08a' : rgba('#5df08a', 0.3));
  }
}

function drawPoster(ctx, changed) {
  const x = 140;
  const y = 356;
  // pillar
  fillRoundRect(ctx, 52, 250, 176, 380, 6, '#2a6f70');
  fillRoundRect(ctx, 58, 250, 164, 380, 4, '#348a89');
  for (let i = 0; i < 6; i += 1) {
    line(ctx, 58, 282 + i * 60, 222, 282 + i * 60, rgba('#0b4a4a', 0.4), 3);
  }
  strokeRoundRect(ctx, 52, 250, 176, 380, 6, '#124d4e', 4);
  // poster frame
  fillRoundRect(ctx, x - 58, y - 70, 116, 140, 6, '#f7e7ce');
  strokeRoundRect(ctx, x - 58, y - 70, 116, 140, 6, '#8a5a3b', 4);
  fillRoundRect(ctx, x - 50, y - 62, 100, 96, 4, '#8fd0d8');
  if (changed) {
    // mountains
    poly(ctx, [[x - 50, y + 34], [x - 22, y - 30], [x - 2, y + 6], [x + 18, y - 18], [x + 50, y + 34]], '#3d6f8a');
    poly(ctx, [[x - 22, y - 30], [x - 10, y - 8], [x - 30, y - 8]], '#f7e7ce');
    poly(ctx, [[x + 18, y - 18], [x + 27, y - 4], [x + 8, y - 4]], '#f7e7ce');
    fillCircle(ctx, x + 32, y - 44, 12, '#ffd166');
  } else {
    // sun over hills
    fillCircle(ctx, x + 26, y - 38, 18, '#ffd166');
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      line(ctx, x + 26 + Math.cos(a) * 22, y - 38 + Math.sin(a) * 22, x + 26 + Math.cos(a) * 30, y - 38 + Math.sin(a) * 30, '#ffd166', 2);
    }
    ctx.beginPath();
    ctx.ellipse(x - 6, y + 30, 60, 36, 0, Math.PI, TAU);
    ctx.fillStyle = '#3f8f5a';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 34, y + 38, 48, 28, 0, Math.PI, TAU);
    ctx.fillStyle = '#2f7448';
    ctx.fill();
  }
  text(ctx, 'SEE THE COAST', x, y + 52, 9, '#2c2436', { weight: 800, align: 'center' });
  // small posters below
  fillRoundRect(ctx, x - 44, y + 82, 38, 50, 3, '#f7e7ce');
  fillRoundRect(ctx, x + 2, y + 82, 42, 50, 3, '#f7e7ce');
  for (let i = 0; i < 3; i += 1) {
    line(ctx, x - 38, y + 92 + i * 10, x - 8, y + 92 + i * 10, rgba('#2c2436', 0.35), 2);
    line(ctx, x + 8, y + 92 + i * 10, x + 38, y + 92 + i * 10, rgba('#2c2436', 0.35), 2);
  }
}

function drawLamp(ctx, x, y, t) {
  line(ctx, x, 0, x, y - 32, '#2a4d55', 3);
  line(ctx, x - 10, y - 32, x + 10, y - 32, '#2a4d55', 4);
  const flicker = 0.85 + 0.15 * Math.sin(t * 4 + x);
  glow(ctx, x, y, 76, '#ffd98a', 0.2 * flicker);
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 22);
  ctx.lineTo(x + 26, y - 22);
  ctx.lineTo(x + 14, y + 12);
  ctx.lineTo(x - 14, y + 12);
  ctx.closePath();
  ctx.fillStyle = '#2b6f70';
  ctx.fill();
  ctx.strokeStyle = '#124d4e';
  ctx.lineWidth = 2;
  ctx.stroke();
  fillEllipse(ctx, x, y + 12, 16, 5, '#ffe9a8');
  fillCircle(ctx, x, y - 4, 8, rgba('#fff3c4', 0.9 * flicker));
}

function drawTrain(ctx, changed, t) {
  const bodyY = 440;
  const bodyH = 264;
  // shadow under train
  fillRoundRect(ctx, -20, 694, 1040, 22, 10, rgba('#6b4a32', 0.28));
  // roof
  fillRoundRect(ctx, -30, bodyY - 18, 1060, 42, 20, '#1d6b76');
  fillRoundRect(ctx, -30, bodyY - 4, 1060, 14, 7, '#2a8f9b');
  // body
  const body = ctx.createLinearGradient(0, bodyY, 0, bodyY + bodyH);
  body.addColorStop(0, '#2a8f9b');
  body.addColorStop(0.55, '#237c88');
  body.addColorStop(1, '#1a5f69');
  fillRoundRect(ctx, -30, bodyY, 1060, bodyH, 18, body);
  // red stripe
  fillRoundRect(ctx, -30, bodyY + 128, 1060, 22, 0, '#d95555');
  fillRoundRect(ctx, -30, bodyY + 128, 1060, 6, 3, '#ff8a8a');
  // lower skirt
  fillRoundRect(ctx, -30, bodyY + 218, 1060, 46, 10, '#144d56');
  // windows
  for (let i = 0; i < WINDOWS.length; i += 1) {
    const win = WINDOWS[i];
    fillRoundRect(ctx, win.x - 5, win.y - 5, win.w + 10, win.h + 10, 10, '#0f3c44');
    fillRoundRect(ctx, win.x, win.y, win.w, win.h, 7, win.lit ? '#ffd98a' : '#2b4a55');
    if (win.lit) {
      const wg = ctx.createLinearGradient(win.x, win.y, win.x, win.y + win.h);
      wg.addColorStop(0, '#ffe9b0');
      wg.addColorStop(1, '#f2b45a');
      ctx.fillStyle = wg;
      ctx.fillRect(win.x + 3, win.y + 3, win.w - 6, win.h - 6);
    }
    // window divider
    line(ctx, win.x + win.w / 2, win.y + 3, win.x + win.w / 2, win.y + win.h - 3, rgba('#0f3c44', 0.35), 2);
    // passenger silhouette
    const hasPassenger = i === 2 ? !changed : win.passenger;
    if (hasPassenger) {
      const px = win.x + win.w * (i % 2 === 0 ? 0.38 : 0.62);
      const py = win.y + win.h - 8;
      fillCircle(ctx, px, py - 38, 12, 'rgba(60,40,40,0.72)');
      fillEllipse(ctx, px, py - 14, 20, 16, 'rgba(60,40,40,0.72)');
      fillRoundRect(ctx, px - 14, py - 26, 28, 24, 8, 'rgba(60,40,40,0.72)');
    } else if (i === 2) {
      // empty seat back
      fillRoundRect(ctx, win.x + 12, win.y + win.h - 34, win.w - 24, 22, 6, rgba('#8a5a3b', 0.5));
    }
    // glass shine
    line(ctx, win.x + 8, win.y + 8, win.x + 28, win.y + win.h - 10, rgba('#ffffff', 0.22), 3);
  }
  // doors
  for (const dx of [930, 1006]) {
    fillRoundRect(ctx, dx - 34, bodyY + 18, 68, 212, 8, '#1a5f69');
    strokeRoundRect(ctx, dx - 34, bodyY + 18, 68, 212, 8, '#0f3c44', 3);
    line(ctx, dx, bodyY + 22, dx, bodyY + 226, rgba('#0f3c44', 0.6), 3);
    fillRoundRect(ctx, dx - 26, bodyY + 44, 52, 80, 6, '#ffd98a');
    fillRoundRect(ctx, dx - 26, bodyY + 140, 52, 70, 6, '#ffd98a');
    fillCircle(ctx, dx - 8, bodyY + 128, 3, '#f2c14e');
  }
  // route sign
  fillRoundRect(ctx, 386, bodyY + 24, 228, 34, 6, '#0f3c44');
  text(ctx, 'PLATFORM 9  •  NIGHT EXPRESS', 500, bodyY + 46, 13, '#ffe9b0', { weight: 800, align: 'center' });
  // little vents
  for (let i = 0; i < 12; i += 1) {
    fillRoundRect(ctx, 24 + i * 78, bodyY + 196, 34, 8, 4, rgba('#0f3c44', 0.45));
  }
  // steam puffs from the front
  for (let i = 0; i < 4; i += 1) {
    const p = (t * 0.25 + i * 0.25) % 1;
    fillCircle(ctx, 60 - p * 40, bodyY - 40 - p * 50, 16 + p * 20, rgba('#f7ead7', 0.14 * (1 - p)));
  }
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, 720, 0, 1080);
  g.addColorStop(0, FLOOR);
  g.addColorStop(1, '#c2a47b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 720, 1000, 360);
  // safety line
  fillRoundRect(ctx, 0, 724, 1000, 24, 0, YELLOW);
  fillRoundRect(ctx, 0, 724, 1000, 5, 0, '#ffe08a');
  for (let i = 0; i < 30; i += 1) {
    fillCircle(ctx, 16 + i * 34, 736, 3.4, rgba('#a67c1f', 0.6));
  }
  // tiles
  for (const tile of TILES) {
    strokeRoundRect(ctx, tile.x, tile.y, tile.w, tile.h, 3, rgba('#a8875f', 0.34), 1.5);
    line(ctx, tile.x + 4, tile.y + 3, tile.x + tile.w - 4, tile.y + 3, rgba('#fff3d8', 0.2), 1);
  }
  // perspective seams
  for (let i = 0; i < 9; i += 1) {
    line(ctx, 500 + (i - 4) * 34, 748, 500 + (i - 4) * 120, 1080, rgba('#a8875f', 0.18), 1.5);
  }
  // soft shadows
  fillEllipse(ctx, 250, 880, 140, 26, rgba('#7a5a36', 0.14));
  fillEllipse(ctx, 760, 900, 150, 28, rgba('#7a5a36', 0.14));
}

function drawBench(ctx, x, y, w) {
  // legs
  fillRoundRect(ctx, x + 12, y + 54, 12, 40, 3, WOOD_DARK);
  fillRoundRect(ctx, x + w - 26, y + 54, 12, 40, 3, WOOD_DARK);
  // seat slats
  for (let i = 0; i < 3; i += 1) {
    fillRoundRect(ctx, x, y + 26 + i * 10, w, 8, 3, i % 2 === 0 ? '#a06a45' : '#8a5a3b');
  }
  // backrest
  fillRoundRect(ctx, x + 4, y - 20, w - 8, 10, 4, '#a06a45');
  fillRoundRect(ctx, x + 4, y - 4, w - 8, 10, 4, '#8a5a3b');
  fillRoundRect(ctx, x + 10, y + 6, 8, 24, 3, WOOD_DARK);
  fillRoundRect(ctx, x + w - 18, y + 6, 8, 24, 3, WOOD_DARK);
  // armrests
  fillRoundRect(ctx, x - 2, y + 18, 10, 6, 3, WOOD_DARK);
  fillRoundRect(ctx, x + w - 8, y + 18, 10, 6, 3, WOOD_DARK);
  // shadow
  fillEllipse(ctx, x + w / 2, y + 98, w * 0.46, 10, rgba('#6b4a32', 0.16));
}

function drawSuitcase(ctx, x, y, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  fillRoundRect(ctx, -26, -4, 52, 58, 8, color);
  fillRoundRect(ctx, -26, 12, 52, 6, 2, darken(color, 0.2));
  strokeRoundRect(ctx, -26, -4, 52, 58, 8, darken(color, 0.35), 2);
  // handle
  strokeRoundRect(ctx, -14, -20, 28, 18, 6, '#2c2436', 3);
  // clasps
  fillRoundRect(ctx, -18, 22, 8, 10, 2, '#ffd166');
  fillRoundRect(ctx, 10, 22, 8, 10, 2, '#ffd166');
  // sticker
  fillCircle(ctx, 6, 6, 8, rgba('#f7e7ce', 0.6));
  ctx.restore();
}

function drawTrolley(ctx) {
  const x = 720;
  const y = 800;
  line(ctx, x - 40, y, x + 40, y, '#3a4a52', 5);
  line(ctx, x - 40, y, x - 40, y + 92, '#3a4a52', 5);
  line(ctx, x + 40, y, x + 40, y + 92, '#3a4a52', 5);
  line(ctx, x - 40, y + 92, x + 40, y + 92, '#3a4a52', 5);
  line(ctx, x + 40, y, x + 58, y - 30, '#3a4a52', 4);
  line(ctx, x + 44, y - 30, x + 72, y - 30, '#3a4a52', 4);
  strokeCircle(ctx, x - 36, y + 98, 9, '#2c2436', 4);
  strokeCircle(ctx, x + 36, y + 98, 9, '#2c2436', 4);
  drawSuitcase(ctx, x - 12, y - 18, '#8a5a3b', 0.86);
  drawSuitcase(ctx, x + 18, y - 54, '#2a9d8f', 0.72);
  fillRoundRect(ctx, x - 40, y + 16, 80, 10, 3, '#6d7d84');
}

function drawPigeon(ctx, x, y, face, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * face * 1.6, scale * 1.6);
  // contact shadow and dark rim keep the bird readable on the cream platform
  fillEllipse(ctx, 0, 15, 20, 5, 'rgba(40,30,20,0.24)');
  poly(ctx, [[-16, 2], [-33, -8], [-30, 10]], '#3f465c');
  poly(ctx, [[-16, 2], [-30, -5], [-27, 7]], '#7f8aa6');
  fillEllipse(ctx, 0, 0, 21, 16, '#3f465c');
  fillEllipse(ctx, 0, 0, 19, 14, '#c7cedd');
  fillEllipse(ctx, 4, 3, 12, 9, '#e6e9f2');
  fillEllipse(ctx, -3, -2, 12, 8, '#8993ad');
  line(ctx, -12, 2, -2, -4, '#5d6680', 2);
  line(ctx, -10, 5, 2, 0, '#5d6680', 1.5);
  fillCircle(ctx, 15, -12, 10, '#3f465c');
  fillCircle(ctx, 15, -12, 8.5, '#d6dbe7');
  fillEllipse(ctx, 10, -7, 5, 4, '#5fd0c4');
  fillEllipse(ctx, 8, -4, 3, 2, '#b388ff');
  poly(ctx, [[21, -15], [32, -9], [21, -5]], '#e8a93b');
  line(ctx, 24, -9, 30, -9, '#c98726', 1.4);
  fillCircle(ctx, 18, -14, 2.8, '#1b1b28');
  fillCircle(ctx, 18.8, -15, 1, '#ffffff');
  line(ctx, 2, 13, 1, 23, '#c96b4b', 2);
  line(ctx, 9, 13, 8, 23, '#c96b4b', 2);
  line(ctx, -3, 23, 4, 23, '#c96b4b', 1.8);
  line(ctx, 5, 23, 12, 23, '#c96b4b', 1.8);
  ctx.restore();
}

function drawPalm(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // pot
  fillRoundRect(ctx, -30, 40, 60, 54, 7, '#b5613f');
  fillRoundRect(ctx, -34, 34, 68, 12, 4, '#d47a52');
  strokeRoundRect(ctx, -30, 40, 60, 54, 7, '#7c3a2d', 2);
  // trunk
  ctx.beginPath();
  ctx.moveTo(0, 38);
  ctx.quadraticCurveTo(-6, -30, 8, -90);
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.stroke();
  // fronds
  for (let i = 0; i < 7; i += 1) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    const len = 58 + (i % 3) * 12;
    ctx.beginPath();
    ctx.moveTo(8, -88);
    ctx.quadraticCurveTo(8 + Math.cos(a) * len * 0.6, -88 + Math.sin(a) * len * 0.7, 8 + Math.cos(a) * len, -88 + Math.sin(a) * len * 0.9);
    ctx.strokeStyle = i % 2 === 0 ? '#2f7448' : '#3f8f5a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlowerPot(ctx, x, y, color) {
  fillRoundRect(ctx, x - 20, y, 40, 36, 6, '#b5613f');
  fillRoundRect(ctx, x - 23, y - 3, 46, 10, 4, '#d47a52');
  strokeRoundRect(ctx, x - 20, y, 40, 36, 6, '#7c3a2d', 2);
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i - 2) * 0.5;
    const len = 22 + (i % 2) * 8;
    line(ctx, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, '#3f8f5a', 2.5);
    fillCircle(ctx, x + Math.cos(a) * len, y + Math.sin(a) * len, 6, color);
    fillCircle(ctx, x + Math.cos(a) * len, y + Math.sin(a) * len, 2.5, '#ffe9a8');
  }
}

function drawKiosk(ctx) {
  const x = 892;
  const y = 520;
  fillRoundRect(ctx, x - 62, y, 124, 190, 8, '#2a7f80');
  fillRoundRect(ctx, x - 56, y + 10, 112, 170, 6, '#1f8a8a');
  strokeRoundRect(ctx, x - 62, y, 124, 190, 8, '#124d4e', 3);
  // roof
  fillRoundRect(ctx, x - 72, y - 18, 144, 24, 6, '#e8b96a');
  fillRoundRect(ctx, x - 66, y - 24, 132, 10, 4, '#ffd166');
  // window
  fillRoundRect(ctx, x - 42, y + 30, 84, 66, 6, '#ffd98a');
  fillRoundRect(ctx, x - 36, y + 36, 72, 54, 4, '#fff3c4');
  line(ctx, x, y + 34, x, y + 92, '#124d4e', 3);
  text(ctx, 'TICKETS', x, y + 130, 15, '#ffe9b0', { weight: 900, align: 'center' });
  fillRoundRect(ctx, x - 34, y + 148, 68, 18, 4, '#124d4e');
  text(ctx, 'OPEN', x, y + 161, 10, '#5fd0c4', { weight: 800, align: 'center' });
  glow(ctx, x, y + 60, 70, '#ffd98a', 0.12);
}

export const station = {
  id: 'station',
  name: 'Platform Nine',
  difficulty: 'MEDIUM',
  difficultyColor: '#ffd166',
  par: 150,
  blurb: 'A late train, a lost suitcase, one more pigeon.',
  differences: DIFFS,
  paint(ctx, changed, t) {
    const changedClock = changed.has('clock');
    const changedPassenger = changed.has('passenger');
    const changedSuitcase = changed.has('suitcase');
    const changedPigeon = changed.has('pigeon');
    const changedBoard = changed.has('board');
    const changedPoster = changed.has('poster');
    const changedFlower = changed.has('flower');

    drawWall(ctx);
    drawRoof(ctx, t);
    drawFloor(ctx);
    drawTrain(ctx, changedPassenger, t);

    // station furniture
    drawBench(ctx, 104, 772, 226);
    drawBench(ctx, 638, 772, 226);
    drawTrolley(ctx);
    drawKiosk(ctx);
    drawPalm(ctx, 922, 700, 1.15);
    drawPalm(ctx, 64, 744, 0.9);

    drawClock(ctx, changedClock, t);
    drawBoard(ctx, changedBoard);
    drawPoster(ctx, changedPoster);
    for (const lamp of LAMPS) drawLamp(ctx, lamp.x, lamp.y, t);

    // luggage (difference 3: red vs blue)
    drawSuitcase(ctx, 250, 828, changedSuitcase ? '#3d6fd0' : '#d95555', 1.0);
    drawSuitcase(ctx, 186, 852, '#8a5a3b', 0.8);
    drawSuitcase(ctx, 300, 866, '#2a9d8f', 0.68);
    drawSuitcase(ctx, 846, 862, '#e8a93b', 0.76);

    // flower pot on the right bench (difference 7: red vs yellow)
    drawFlowerPot(ctx, 850, 796, changedFlower ? '#ffd166' : '#e85d75');

    // pigeons (difference 4: one extra)
    for (const p of PIGEONS) drawPigeon(ctx, p.x, p.y, p.face, p.scale);
    if (changedPigeon) drawPigeon(ctx, 620, 904, -1, 0.9);

    // a few extra platform details
    fillRoundRect(ctx, 392, 882, 56, 44, 5, '#6d7d84');
    fillRoundRect(ctx, 386, 876, 68, 10, 4, '#8a9aa2');
    line(ctx, 420, 876, 420, 844, '#3a4a52', 3);
    fillCircle(ctx, 420, 840, 6, '#e8a93b');
    // trash bin
    fillRoundRect(ctx, 592, 848, 34, 48, 5, '#2a7f80');
    fillRoundRect(ctx, 586, 842, 46, 8, 3, '#1f8a8a');
    // poster scraps on the right wall
    fillRoundRect(ctx, 880, 360, 56, 72, 4, '#f7e7ce');
    for (let i = 0; i < 4; i += 1) line(ctx, 888, 376 + i * 12, 928, 376 + i * 12, rgba('#2c2436', 0.3), 2);
    // hanging bunting from the roof
    for (let i = 0; i < 14; i += 1) {
      const bx = 20 + i * 72;
      const by = 118 + Math.sin(i * 0.6) * 10;
      poly(ctx, [[bx, by], [bx + 18, by], [bx + 9, by + 22]], i % 3 === 0 ? '#e85d75' : i % 3 === 1 ? '#ffd166' : '#5fd0c4');
    }

    // soft vignette
    const vignette = ctx.createRadialGradient(500, 520, 300, 500, 520, 760);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(20,12,8,0.32)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 1000, 1080);
  },
};
