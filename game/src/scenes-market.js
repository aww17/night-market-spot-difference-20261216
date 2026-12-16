// Scene 1: Lantern Row (EASY). A deep-indigo night market packed with three stalls, strings of
// glowing paper lanterns, a cat on a crate, cobbles and puddles. One painter draws both panels:
// `changed` is a Set of difference ids; the right-hand picture passes all seven, the left none.

import {
  TAU,
  circlePath,
  clamp,
  createRandom,
  darken,
  drawSparkle,
  fillCircle,
  fillEllipse,
  fillRoundRect,
  glow,
  hash01,
  lighten,
  line,
  mix,
  poly,
  rgba,
  strokeCircle,
  strokeRoundRect,
  text,
} from './util.js';

const SKY_TOP = '#080a24';
const SKY_MID = '#171641';
const SKY_LOW = '#2a1c53';
const MOON = '#ffe9a8';
const STAR = '#ffe9c4';
const WOOD = '#5c3928';
const WOOD_DARK = '#3a2218';
const WOOD_LIGHT = '#8a5a3b';
const CREAM = '#f7e7ce';
const GROUND = '#2b2545';

const DIFFS = [
  { id: 'lantern', x: 0.26, y: 0.15, r: 0.058, label: 'Lantern colour' },
  { id: 'cat', x: 0.14, y: 0.69, r: 0.06, label: 'Cat on the crate' },
  { id: 'awning', x: 0.48, y: 0.315, r: 0.058, label: 'Middle awning stripes' },
  { id: 'moon', x: 0.82, y: 0.125, r: 0.072, label: 'Moon phase' },
  { id: 'fruit', x: 0.30, y: 0.61, r: 0.058, label: 'Oranges or lemons' },
  { id: 'sign', x: 0.62, y: 0.235, r: 0.055, label: 'Sign board shape' },
  { id: 'umbrella', x: 0.82, y: 0.60, r: 0.066, label: 'Umbrella open or shut' },
];

// ---- deterministic scenery tables (built once, never from Math.random) ----

const starRng = createRandom(0x4d41524b);
const STARS = Array.from({ length: 96 }, (_, i) => ({
  x: starRng() * 1000,
  y: starRng() * 420,
  r: 0.7 + starRng() * 2.1,
  phase: starRng() * TAU,
  sparkle: i % 13 === 0,
}));

const cityRng = createRandom(0x43495459);
const CITY = Array.from({ length: 22 }, (_, i) => {
  const w = 26 + cityRng() * 52;
  const h = 40 + cityRng() * 120;
  return {
    x: -20 + i * 48 + cityRng() * 10,
    w,
    h,
    y: 492 - h,
    windows: Array.from({ length: 8 }, () => ({
      x: cityRng(),
      y: cityRng(),
      on: cityRng() > 0.35,
    })),
  };
});

const cobbleRng = createRandom(0x434f4242);
const COBBLES = [];
for (let row = 0; row < 11; row += 1) {
  const y = 752 + row * 30;
  const offset = row % 2 === 0 ? -18 : 12;
  for (let col = 0; col < 12; col += 1) {
    const x = offset + col * 88 + cobbleRng() * 12;
    COBBLES.push({
      x,
      y: y + cobbleRng() * 6,
      rx: 30 + cobbleRng() * 18,
      ry: 10 + cobbleRng() * 5,
      tone: cobbleRng(),
    });
  }
}

const fruitRng = createRandom(0x46525554);
const FRUIT = Array.from({ length: 10 }, (_, i) => ({
  x: 256 + (i % 5) * 21 + fruitRng() * 5,
  y: 641 + Math.floor(i / 5) * 24 + fruitRng() * 4,
  r: 9 + fruitRng() * 3,
  leaf: fruitRng() > 0.35,
}));

const bulbRng = createRandom(0x42554c42);
const BULBS = Array.from({ length: 26 }, (_, i) => ({
  t: (i + 1) / 27,
  phase: bulbRng() * TAU,
}));


function quadPoint(x1, y1, cx, cy, x2, y2, t) {
  const u = 1 - t;
  return {
    x: u * u * x1 + 2 * u * t * cx + t * t * x2,
    y: u * u * y1 + 2 * u * t * cy + t * t * y2,
  };
}

function drawLantern(ctx, x, y, w, h, color, t, phase = 0) {
  const sway = Math.sin(t * 0.8 + phase) * 2.5;
  ctx.save();
  ctx.translate(x + sway, y);
  const bodyColor = color;
  const glowColor = lighten(color, 0.15);
  glow(ctx, 0, 0, w * 2.1, glowColor, 0.26);
  // hanging cord
  line(ctx, 0, -h * 0.95, 0, -h * 0.55, '#3c2a36', 2);
  // top and bottom caps
  fillRoundRect(ctx, -w * 0.22, -h * 0.56, w * 0.44, h * 0.12, 3, '#f6d59a');
  fillRoundRect(ctx, -w * 0.22, h * 0.44, w * 0.44, h * 0.12, 3, '#f6d59a');
  // body
  const body = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  body.addColorStop(0, darken(bodyColor, 0.22));
  body.addColorStop(0.35, bodyColor);
  body.addColorStop(0.6, lighten(bodyColor, 0.2));
  body.addColorStop(1, darken(bodyColor, 0.18));
  ctx.beginPath();
  ctx.moveTo(-w * 0.44, -h * 0.46);
  ctx.quadraticCurveTo(-w * 0.62, 0, -w * 0.44, h * 0.46);
  ctx.quadraticCurveTo(0, h * 0.6, w * 0.44, h * 0.46);
  ctx.quadraticCurveTo(w * 0.62, 0, w * 0.44, -h * 0.46);
  ctx.quadraticCurveTo(0, -h * 0.6, -w * 0.44, -h * 0.46);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = darken(bodyColor, 0.3);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // ribs
  for (let i = -2; i <= 2; i += 1) {
    const rx = (i / 2) * w * 0.38;
    ctx.beginPath();
    ctx.moveTo(rx * 0.62, -h * 0.5);
    ctx.quadraticCurveTo(rx * 1.05, 0, rx * 0.62, h * 0.5);
    ctx.strokeStyle = rgba('#3a1d22', 0.32);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // inner glow
  glow(ctx, 0, 0, w * 0.5, '#fff2b8', 0.34);
  // tassel
  line(ctx, 0, h * 0.54, 0, h * 0.78, '#f2c14e', 2);
  fillCircle(ctx, 0, h * 0.84, 3, '#f2c14e');
  ctx.restore();
}

function drawString(ctx, x1, y1, cx, cy, x2, y2, t, color = '#2b2b52') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < BULBS.length; i += 1) {
    const bulb = BULBS[i];
    const p = quadPoint(x1, y1, cx, cy, x2, y2, bulb.t);
    const flicker = 0.55 + 0.45 * Math.sin(t * 3 + bulb.phase);
    glow(ctx, p.x, p.y + 4, 13, '#ffd98a', 0.18 * flicker);
    fillCircle(ctx, p.x, p.y + 4, 3.2, rgba('#ffe3a3', 0.75 + 0.2 * flicker));
  }
}

function drawAwning(ctx, x, y, w, h, colorA, colorB) {
  const stripe = 42;
  ctx.save();
  // shadow under the awning
  fillRoundRect(ctx, x + 6, y + 12, w, h + 10, 10, rgba('#06040f', 0.35));
  // stripes
  for (let i = 0; i * stripe < w; i += 1) {
    const sx = x + i * stripe;
    const sw = Math.min(stripe, x + w - sx);
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(sx, y, sw, h);
    // scalloped valance
    ctx.beginPath();
    ctx.arc(sx + sw / 2, y + h, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fill();
  }
  // top ridge and outline
  fillRoundRect(ctx, x - 4, y - 6, w + 8, 10, 5, darken(colorA, 0.15));
  strokeRoundRect(ctx, x, y, w, h, 4, rgba('#2c1a24', 0.55), 2);
  // little hanging ties
  for (let i = 0; i < 4; i += 1) {
    const tx = x + 20 + i * (w - 40) / 3;
    line(ctx, tx, y + h + 8, tx, y + h + 18, rgba('#e9d5b4', 0.45), 2);
  }
  ctx.restore();
}

function drawCrate(ctx, x, y, w, h, tone = 0) {
  const wood = mix('#6b4630', '#8a5a3b', tone);
  fillRoundRect(ctx, x, y, w, h, 5, wood);
  ctx.strokeStyle = darken(wood, 0.3);
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 1; i < 4; i += 1) {
    line(ctx, x + (w * i) / 4, y + 4, x + (w * i) / 4, y + h - 4, rgba('#3a2218', 0.38), 2);
  }
  line(ctx, x + 4, y + h * 0.33, x + w - 4, y + h * 0.33, rgba('#3a2218', 0.32), 2);
  line(ctx, x + 4, y + h * 0.66, x + w - 4, y + h * 0.66, rgba('#3a2218', 0.32), 2);
  fillRoundRect(ctx, x + 2, y - 3, w - 4, 7, 3, lighten(wood, 0.18));
}

function drawFruitCrate(ctx, x, y, w, h, changed) {
  drawCrate(ctx, x, y, w, h, 0.2);
  for (let i = 0; i < FRUIT.length; i += 1) {
    const f = FRUIT[i];
    const px = x + 8 + (f.x - 256) * (w / 110);
    const py = y + 8 + (f.y - 641) * (h / 90);
    const isLemon = changed;
    const color = isLemon ? '#f6d743' : '#ff8c3a';
    const shadeColor = isLemon ? '#c9a915' : '#d95c18';
    if (isLemon) {
      ctx.beginPath();
      ctx.ellipse(px, py, f.r * 1.22, f.r * 0.8, -0.2, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = shadeColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // pointed lemon tips
      poly(ctx, [
        [px - f.r * 1.25, py - f.r * 0.1],
        [px - f.r * 1.55, py],
        [px - f.r * 1.25, py + f.r * 0.18],
      ], color);
      poly(ctx, [
        [px + f.r * 1.25, py - f.r * 0.1],
        [px + f.r * 1.55, py],
        [px + f.r * 1.25, py + f.r * 0.18],
      ], color);
    } else {
      fillCircle(ctx, px, py, f.r, color);
      fillCircle(ctx, px - f.r * 0.3, py - f.r * 0.3, f.r * 0.35, rgba('#ffb066', 0.7));
      strokeCircle(ctx, px, py, f.r, shadeColor, 1.5);
    }
    if (f.leaf) {
      fillEllipse(ctx, px + 2, py - f.r * 0.95, f.r * 0.55, f.r * 0.28, '#4c9a4a', -0.5);
    }
  }
}

function drawCat(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const fur = '#e8893c';
  const furDark = '#b45b22';
  const furLight = '#ffb163';
  const cream = '#ffd9a8';
  const outline = '#6b3417';

  // soft contact shadow on the crate
  fillEllipse(ctx, 0, 68, 38, 8, 'rgba(4,6,14,0.35)');

  // tail curled around the right side, drawn behind the body
  ctx.beginPath();
  ctx.moveTo(24, 44);
  ctx.bezierCurveTo(64, 58, 70, 16, 48, 6);
  ctx.bezierCurveTo(34, 0, 24, 8, 26, 18);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.strokeStyle = furLight;
  ctx.lineWidth = 5;
  ctx.stroke();
  line(ctx, 54, 34, 62, 26, furDark, 2.5);
  line(ctx, 56, 22, 62, 16, furDark, 2.5);

  // body with a dark rim so it reads against the cobbles
  fillEllipse(ctx, 0, 28, 37, 47, outline);
  fillEllipse(ctx, 0, 28, 34, 44, fur);
  fillEllipse(ctx, -15, 30, 18, 30, furDark);
  fillEllipse(ctx, 0, 36, 20, 32, cream);
  fillEllipse(ctx, 0, 7, 15, 19, cream);

  // ginger tabby stripes
  line(ctx, -26, 2, -15, 10, furDark, 3);
  line(ctx, -28, 16, -16, 22, furDark, 3);
  line(ctx, -24, 30, -14, 34, furDark, 2.5);

  // paws
  fillEllipse(ctx, -17, 66, 11, 7, cream);
  fillEllipse(ctx, 17, 66, 11, 7, cream);
  line(ctx, -23, 66, -19, 66, '#c98a52', 1.5);
  line(ctx, 19, 66, 23, 66, '#c98a52', 1.5);

  // ears behind the head
  poly(ctx, [[-25, -45], [-35, -76], [-6, -55]], outline);
  poly(ctx, [[25, -45], [35, -76], [6, -55]], outline);
  poly(ctx, [[-24, -48], [-31, -70], [-10, -56]], fur);
  poly(ctx, [[24, -48], [31, -70], [10, -56]], fur);
  poly(ctx, [[-22, -51], [-27, -64], [-14, -57]], '#f08b8b');
  poly(ctx, [[22, -51], [27, -64], [14, -57]], '#f08b8b');

  // head
  fillCircle(ctx, 0, -30, 30, outline);
  fillCircle(ctx, 0, -30, 27, fur);
  fillEllipse(ctx, -11, -22, 11, 8, cream);
  fillEllipse(ctx, 11, -22, 11, 8, cream);

  // forehead stripes
  line(ctx, -9, -54, -6, -40, furDark, 2.5);
  line(ctx, 0, -56, 0, -42, furDark, 2.5);
  line(ctx, 9, -54, 6, -40, furDark, 2.5);

  // eyes
  fillEllipse(ctx, -11, -31, 6.5, 8.5, '#ffe8a3');
  fillEllipse(ctx, 11, -31, 6.5, 8.5, '#ffe8a3');
  fillEllipse(ctx, -11, -31, 3, 6.5, '#2a1a12');
  fillEllipse(ctx, 11, -31, 3, 6.5, '#2a1a12');
  fillCircle(ctx, -12.5, -33.5, 1.6, '#ffffff');
  fillCircle(ctx, 9.5, -33.5, 1.6, '#ffffff');

  // nose, mouth and whiskers
  poly(ctx, [[-4, -17], [4, -17], [0, -11]], '#d76b6b');
  line(ctx, 0, -11, 0, -6, '#7d4a32', 1.5);
  line(ctx, 0, -6, -5, -3, '#7d4a32', 1.5);
  line(ctx, 0, -6, 5, -3, '#7d4a32', 1.5);
  line(ctx, -12, -14, -33, -19, rgba('#fff3d6', 0.85), 1.4);
  line(ctx, -12, -10, -34, -9, rgba('#fff3d6', 0.85), 1.4);
  line(ctx, 12, -14, 33, -19, rgba('#fff3d6', 0.85), 1.4);
  line(ctx, 12, -10, 34, -9, rgba('#fff3d6', 0.85), 1.4);

  ctx.restore();
}

function drawUmbrella(ctx, x, y, open) {
  if (open) {
    // pole
    line(ctx, x, y - 46, x, y + 186, '#6b4a32', 6);
    line(ctx, x - 3, y - 46, x - 3, y + 186, '#9a6c48', 2);
    // canopy
    ctx.beginPath();
    ctx.ellipse(x, y - 40, 104, 64, 0, Math.PI, TAU);
    ctx.closePath();
    const g = ctx.createLinearGradient(x - 100, y - 100, x + 100, y - 10);
    g.addColorStop(0, '#e85d75');
    g.addColorStop(0.45, '#f4a259');
    g.addColorStop(1, '#ffd166');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#7c2d3a';
    ctx.lineWidth = 2;
    ctx.stroke();
    // ribs
    for (let i = -3; i <= 3; i += 1) {
      const rx = (i / 3) * 96;
      ctx.beginPath();
      ctx.moveTo(x, y - 104);
      ctx.quadraticCurveTo(x + rx * 0.72, y - 64, x + rx, y - 40);
      ctx.strokeStyle = rgba('#7c2d3a', 0.55);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    // scallops
    for (let i = -3; i <= 3; i += 1) {
      const cx = x + (i / 3) * 96;
      ctx.beginPath();
      ctx.arc(cx + (i < 0 ? -13 : 13), y - 40, 13, 0, Math.PI);
      ctx.fillStyle = i % 2 === 0 ? '#ffd166' : '#f4a259';
      ctx.fill();
    }
    fillCircle(ctx, x, y - 106, 7, '#ffe9a8');
    glow(ctx, x, y - 40, 120, '#ffb3a0', 0.16);
  } else {
    // shut umbrella: pole and a narrow folded canopy
    line(ctx, x, y - 110, x, y + 186, '#6b4a32', 6);
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 94);
    ctx.quadraticCurveTo(x - 18, y - 20, x - 4, y + 10);
    ctx.quadraticCurveTo(x + 14, y - 20, x + 9, y - 94);
    ctx.closePath();
    const g = ctx.createLinearGradient(x - 10, y - 90, x + 10, y + 10);
    g.addColorStop(0, '#e85d75');
    g.addColorStop(1, '#f4a259');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#7c2d3a';
    ctx.lineWidth = 2;
    ctx.stroke();
    line(ctx, x - 10, y - 38, x + 10, y - 38, '#7c2d3a', 3);
    line(ctx, x - 10, y - 16, x + 10, y - 16, '#7c2d3a', 3);
    poly(ctx, [[x - 14, y - 96], [x, y - 118], [x + 14, y - 96]], '#e85d75');
  }
}

function drawBicycle(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.04);
  // wheels
  strokeCircle(ctx, -34, 74, 31, '#1f3d3c', 7);
  strokeCircle(ctx, 60, 74, 31, '#1f3d3c', 7);
  strokeCircle(ctx, -34, 74, 31, '#7ad1c4', 2);
  strokeCircle(ctx, 60, 74, 31, '#7ad1c4', 2);
  // frame
  ctx.beginPath();
  ctx.moveTo(-34, 74);
  ctx.lineTo(-4, 12);
  ctx.lineTo(38, 12);
  ctx.lineTo(60, 74);
  ctx.moveTo(-4, 12);
  ctx.lineTo(18, 74);
  ctx.lineTo(60, 74);
  ctx.strokeStyle = '#2a8f8f';
  ctx.lineWidth = 5;
  ctx.stroke();
  // seat and handlebars
  line(ctx, -8, 12, -20, -2, '#2a8f8f', 5);
  fillRoundRect(ctx, -34, -8, 30, 9, 4, '#2c2436');
  line(ctx, 38, 12, 44, -12, '#2a8f8f', 5);
  line(ctx, 28, -14, 58, -14, '#2c2436', 4);
  // basket
  fillRoundRect(ctx, 40, -4, 32, 24, 4, '#8a5a3b');
  for (let i = 0; i < 4; i += 1) line(ctx, 44 + i * 8, -2, 44 + i * 8, 18, rgba('#3a2218', 0.5), 1);
  fillCircle(ctx, 48, -8, 6, '#e85d75');
  fillCircle(ctx, 58, -10, 5, '#ffd166');
  fillCircle(ctx, 65, -5, 5, '#f4a259');
  // kickstand
  line(ctx, 10, 74, -4, 104, '#1f3d3c', 3);
  ctx.restore();
}

function drawPlant(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  fillRoundRect(ctx, -20, 0, 40, 34, 5, '#a9553c');
  fillRoundRect(ctx, -23, -3, 46, 9, 3, '#c96b4b');
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.36;
    const len = 34 + (i % 3) * 9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * len * 0.55, Math.sin(a) * len * 0.9, Math.cos(a) * len, Math.sin(a) * len);
    ctx.strokeStyle = i % 2 === 0 ? '#3f8f5a' : '#2f7448';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    fillEllipse(ctx, Math.cos(a) * len, Math.sin(a) * len, 9, 5, '#54a86a', a);
  }
  ctx.restore();
}

function drawBaskets(ctx, x, y) {
  for (let i = 0; i < 3; i += 1) {
    const w = 62 - i * 8;
    const bx = x + i * 4;
    const by = y - i * 30;
    fillRoundRect(ctx, bx, by, w, 30, 8, i % 2 === 0 ? '#b57a45' : '#a2683c');
    for (let j = 1; j < 4; j += 1) line(ctx, bx + 3, by + (j * 30) / 4, bx + w - 3, by + (j * 30) / 4, rgba('#5c3928', 0.4), 1.4);
    strokeRoundRect(ctx, bx, by, w, 30, 8, '#6b4630', 2);
  }
}

function drawSign(ctx, x, y, round, t) {
  // bracket
  line(ctx, x, y - 52, x, y - 20, '#4b3428', 5);
  line(ctx, x - 16, y - 52, x + 16, y - 52, '#4b3428', 5);
  glow(ctx, x, y, 54, '#ffcf7a', 0.12);
  if (round) {
    fillCircle(ctx, x, y, 33, '#e8b96a');
    strokeCircle(ctx, x, y, 33, '#7c4a2d', 3);
    strokeCircle(ctx, x, y, 27, rgba('#7c4a2d', 0.5), 1.5);
    // noodle bowl symbol
    ctx.beginPath();
    ctx.arc(x, y + 2, 15, 0.1, Math.PI - 0.1);
    ctx.fillStyle = '#7c3a2d';
    ctx.fill();
    line(ctx, x - 19, y + 3, x + 19, y + 3, '#7c3a2d', 3);
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 6, y - 2);
      ctx.quadraticCurveTo(x + i * 8 + 3, y - 10, x + i * 6 + 7, y - 15);
      ctx.strokeStyle = '#7c3a2d';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else {
    fillRoundRect(ctx, x - 32, y - 32, 64, 64, 7, '#e8b96a');
    strokeRoundRect(ctx, x - 32, y - 32, 64, 64, 7, '#7c4a2d', 3);
    strokeRoundRect(ctx, x - 26, y - 26, 52, 52, 5, rgba('#7c4a2d', 0.5), 1.5);
    // star symbol
    ctx.save();
    ctx.translate(x, y + 1);
    ctx.rotate(Math.sin(t * 0.5) * 0.08);
    poly(ctx, [[0, -18], [5, -5], [19, -5], [8, 4], [12, 18], [0, 9], [-12, 18], [-8, 4], [-19, -5], [-5, -5]], '#7c3a2d');
    ctx.restore();
  }
  // little tassels
  line(ctx, x - 24, y + 34, x - 24, y + 46, '#c94b4b', 2);
  line(ctx, x + 24, y + 34, x + 24, y + 46, '#c94b4b', 2);
}

function drawPinwheel(ctx, x, y, color, scale = 1, spin = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  line(ctx, 0, 0, 0, 58, '#8a5a3b', 3);
  ctx.rotate(spin);
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 22, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? color : lighten(color, 0.35);
    ctx.fill();
  }
  fillCircle(ctx, 0, 0, 4, '#f7e7ce');
  ctx.restore();
}

function drawKite(ctx, x, y, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(22, 0);
  ctx.lineTo(0, 30);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = darken(color, 0.35);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  line(ctx, 0, -28, 0, 30, rgba('#f7e7ce', 0.6), 1.2);
  line(ctx, -22, 0, 22, 0, rgba('#f7e7ce', 0.6), 1.2);
  // tail
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.quadraticCurveTo(12, 46, 2, 58);
  ctx.quadraticCurveTo(-8, 70, 6, 82);
  ctx.strokeStyle = '#f7e7ce';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    fillEllipse(ctx, 4 + Math.sin(i * 2) * 4, 40 + i * 14, 4, 2.5, '#ffd166', i * 0.8);
  }
  ctx.restore();
}

function drawStallPost(ctx, x, top, bottom) {
  fillRoundRect(ctx, x - 6, top, 12, bottom - top, 3, WOOD_DARK);
  fillRoundRect(ctx, x - 3, top, 4, bottom - top, 2, WOOD_LIGHT);
}

export const market = {
  id: 'market',
  name: 'Lantern Row',
  difficulty: 'EASY',
  difficultyColor: '#5df08a',
  par: 100,
  blurb: 'Lanterns, fruit stalls and a cat with plans.',
  differences: DIFFS,
  paint(ctx, changed, t) {
    const changedLantern = changed.has('lantern');
    const changedCat = changed.has('cat');
    const changedAwning = changed.has('awning');
    const changedMoon = changed.has('moon');
    const changedFruit = changed.has('fruit');
    const changedSign = changed.has('sign');
    const changedUmbrella = changed.has('umbrella');

    // ---- sky ----
    const sky = ctx.createLinearGradient(0, 0, 0, 1080);
    sky.addColorStop(0, SKY_TOP);
    sky.addColorStop(0.42, SKY_MID);
    sky.addColorStop(0.72, SKY_LOW);
    sky.addColorStop(1, '#1b1533');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1000, 1080);

    // stars
    for (const s of STARS) {
      const twinkle = 0.55 + 0.45 * Math.sin(t * 1.7 + s.phase);
      if (s.sparkle) {
        drawSparkle(ctx, s.x, s.y, s.r * 2.4, STAR, 0.7 * twinkle);
      } else {
        fillCircle(ctx, s.x, s.y, s.r, rgba(STAR, 0.35 + 0.55 * twinkle));
      }
    }

    // moon (difference 4: crescent vs full)
    glow(ctx, 820, 135, 130, MOON, 0.22);
    fillCircle(ctx, 820, 135, 54, MOON);
    if (changedMoon) {
      fillCircle(ctx, 802, 120, 9, rgba('#d9bd72', 0.5));
      fillCircle(ctx, 838, 150, 12, rgba('#d9bd72', 0.45));
      fillCircle(ctx, 846, 112, 6, rgba('#d9bd72', 0.4));
      fillCircle(ctx, 812, 158, 7, rgba('#d9bd72', 0.4));
      fillCircle(ctx, 790, 145, 5, rgba('#d9bd72', 0.35));
    } else {
      // cut a crescent out of the disc, using the same sky gradient behind it
      fillCircle(ctx, 793, 117, 47, sky);
      fillCircle(ctx, 786, 110, 40, sky);
    }

    // distant city silhouette
    for (const b of CITY) {
      ctx.fillStyle = '#171538';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      for (const win of b.windows) {
        if (!win.on) continue;
        ctx.fillStyle = rgba('#ffcf7a', 0.45);
        ctx.fillRect(b.x + 5 + win.x * (b.w - 10), b.y + 8 + win.y * (b.h - 16), 3, 4);
      }
    }
    // far roofline haze
    const haze = ctx.createLinearGradient(0, 430, 0, 530);
    haze.addColorStop(0, rgba('#2a1c53', 0));
    haze.addColorStop(1, rgba('#2a1c53', 0.75));
    ctx.fillStyle = haze;
    ctx.fillRect(0, 430, 1000, 100);

    // ---- string lights and lanterns ----
    drawString(ctx, 0, 54, 250, 122, 500, 68, t);
    drawString(ctx, 480, 48, 750, 120, 1000, 42, t);
    drawString(ctx, 0, 205, 500, 300, 1000, 190, t, '#26264a');

    drawLantern(ctx, 88, 108, 32, 42, '#ffb347', t, 0.2);
    drawLantern(ctx, 260, 160, 54, 68, changedLantern ? '#2ec4b6' : '#e84545', t, 1.4);
    drawLantern(ctx, 420, 122, 36, 48, '#ff6f91', t, 2.1);
    drawLantern(ctx, 636, 112, 34, 44, '#ffb347', t, 3.2);
    drawLantern(ctx, 824, 98, 40, 52, '#e84545', t, 4.4);
    drawLantern(ctx, 930, 122, 28, 38, '#ffd166', t, 5.1);

    // ---- market stalls ----
    // left fruit stall
    drawStallPost(ctx, 44, 370, 742);
    drawStallPost(ctx, 316, 370, 742);
    drawAwning(ctx, 30, 300, 300, 76, '#f4a259', CREAM);
    fillRoundRect(ctx, 42, 552, 276, 178, 8, WOOD);
    fillRoundRect(ctx, 48, 548, 264, 18, 6, '#a06a45');
    for (let i = 0; i < 3; i += 1) {
      fillRoundRect(ctx, 56 + i * 86, 586, 74, 118, 5, darken(WOOD, 0.12 + i * 0.02));
      strokeRoundRect(ctx, 56 + i * 86, 586, 74, 118, 5, rgba('#2c1a12', 0.45), 2);
      fillCircle(ctx, 93 + i * 86, 622, 5, '#ffd166');
    }
    // fruit on the counter
    for (let i = 0; i < 8; i += 1) {
      const fx = 58 + i * 31;
      const fy = 526 + (i % 2) * 10;
      fillCircle(ctx, fx, fy, 11, i % 3 === 0 ? '#e84545' : '#ff8c3a');
      fillCircle(ctx, fx - 3, fy - 3, 3, rgba('#ffd1a8', 0.55));
      fillEllipse(ctx, fx + 1, fy - 11, 5, 2.5, '#4c9a4a', -0.4);
    }
    // hanging price boards
    fillRoundRect(ctx, 66, 420, 66, 34, 4, '#2c2436');
    text(ctx, 'FRUIT', 99, 442, 14, '#ffd166', { weight: 800, align: 'center' });
    fillRoundRect(ctx, 226, 424, 56, 30, 4, '#2c2436');
    text(ctx, '3 for 1', 254, 444, 11, '#ffd166', { weight: 700, align: 'center' });

    // middle noodle stall
    drawStallPost(ctx, 360, 360, 742);
    drawStallPost(ctx, 636, 360, 742);
    drawAwning(ctx, 346, 290, 296, 82, changedAwning ? '#2ec4b6' : '#e84545', CREAM);
    fillRoundRect(ctx, 356, 550, 276, 180, 8, '#4a2f24');
    fillRoundRect(ctx, 362, 546, 264, 18, 6, '#7b4d35');
    // counter boards
    for (let i = 0; i < 4; i += 1) {
      fillRoundRect(ctx, 370 + i * 64, 586, 54, 120, 4, i % 2 === 0 ? '#5c3928' : '#4a2f24');
      strokeRoundRect(ctx, 370 + i * 64, 586, 54, 120, 4, rgba('#2c1a12', 0.4), 1.5);
    }
    // steam pot
    fillEllipse(ctx, 500, 548, 64, 18, '#2b2b3a');
    fillRoundRect(ctx, 442, 500, 116, 52, 12, '#3a3a4d');
    fillRoundRect(ctx, 436, 494, 128, 14, 7, '#57576e');
    fillEllipse(ctx, 500, 496, 58, 10, '#1f1f2c');
    glow(ctx, 500, 484, 90, '#ffd98a', 0.2);
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      const sx = 470 + i * 20;
      ctx.moveTo(sx, 486);
      ctx.bezierCurveTo(sx - 18, 448, sx + 20, 430, sx + 2, 396);
      ctx.strokeStyle = rgba('#f7ead7', 0.28);
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    // bowls on the counter
    for (let i = 0; i < 4; i += 1) {
      const bx = 380 + i * 58;
      ctx.beginPath();
      ctx.arc(bx, 544, 20, 0, Math.PI);
      ctx.fillStyle = '#f7e7ce';
      ctx.fill();
      ctx.strokeStyle = '#c94b4b';
      ctx.lineWidth = 2;
      ctx.stroke();
      line(ctx, bx - 22, 544, bx + 22, 544, '#c94b4b', 2);
      line(ctx, bx + 6, 530, bx + 18, 516, '#8a5a3b', 2);
      line(ctx, bx + 10, 530, bx + 22, 518, '#8a5a3b', 2);
    }
    // hanging menu boards
    for (let i = 0; i < 3; i += 1) {
      const bx = 400 + i * 70;
      line(ctx, bx, 382, bx, 410, '#3a2218', 2);
      fillRoundRect(ctx, bx - 25, 410, 50, 38, 4, '#2c2436');
      for (let j = 0; j < 3; j += 1) line(ctx, bx - 17, 421 + j * 8, bx + 17, 421 + j * 8, rgba('#ffd166', 0.55), 2);
    }

    // right toy stall
    drawStallPost(ctx, 680, 372, 742);
    drawStallPost(ctx, 962, 372, 742);
    drawAwning(ctx, 666, 305, 310, 78, '#2a9d8f', CREAM);
    fillRoundRect(ctx, 678, 560, 278, 170, 8, '#3f4b52');
    fillRoundRect(ctx, 684, 556, 266, 18, 6, '#6d7d84');
    for (let i = 0; i < 4; i += 1) {
      fillRoundRect(ctx, 692 + i * 66, 596, 54, 108, 4, i % 2 === 0 ? '#4b5b62' : '#3f4b52');
      strokeRoundRect(ctx, 692 + i * 66, 596, 54, 108, 4, rgba('#1e2a2e', 0.4), 1.5);
    }
    // pinwheels
    drawPinwheel(ctx, 726, 470, '#e84545', 1.1, t * 0.9);
    drawPinwheel(ctx, 790, 488, '#ffd166', 0.9, t * 1.2 + 1);
    drawPinwheel(ctx, 852, 462, '#7fe8ff', 1.0, t * 0.7 + 2);
    // kites
    drawKite(ctx, 910, 462, '#ff6f91', 1.0);
    drawKite(ctx, 700, 430, '#ffd166', 0.7);
    // toys on the counter
    for (let i = 0; i < 5; i += 1) {
      const tx = 706 + i * 48;
      fillCircle(ctx, tx, 540, 12, ['#e84545', '#ffd166', '#7fe8ff', '#2ec4b6', '#ff6f91'][i]);
      fillCircle(ctx, tx - 3, 536, 3, rgba('#ffffff', 0.5));
    }

    // hanging sign (difference 6: round vs square)
    drawSign(ctx, 620, 254, !changedSign, t);

    // ---- ground ----
    const ground = ctx.createLinearGradient(0, 720, 0, 1080);
    ground.addColorStop(0, '#241f3d');
    ground.addColorStop(0.55, GROUND);
    ground.addColorStop(1, '#1a162e');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 720, 1000, 360);
    // curb
    fillRoundRect(ctx, 0, 722, 1000, 16, 6, '#3a3158');
    fillRoundRect(ctx, 0, 728, 1000, 5, 2, rgba('#8a7bb8', 0.35));
    // cobbles
    for (const c of COBBLES) {
      const fill = mix('#312a4c', '#4a4168', c.tone);
      fillEllipse(ctx, c.x, c.y, c.rx, c.ry, fill);
      fillEllipse(ctx, c.x - 4, c.y - 2, c.rx * 0.55, c.ry * 0.4, rgba('#8b7fb8', 0.13));
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI);
      ctx.strokeStyle = rgba('#120f22', 0.4);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    // puddles with lantern reflections
    const puddles = [
      { x: 248, y: 906, rx: 82, ry: 22 },
      { x: 706, y: 982, rx: 104, ry: 26 },
      { x: 886, y: 856, rx: 62, ry: 17 },
    ];
    for (const p of puddles) {
      const pg = ctx.createLinearGradient(p.x - p.rx, p.y, p.x + p.rx, p.y);
      pg.addColorStop(0, rgba('#0d1533', 0.7));
      pg.addColorStop(0.5, rgba('#2a3b6e', 0.55));
      pg.addColorStop(1, rgba('#0d1533', 0.7));
      fillEllipse(ctx, p.x, p.y, p.rx, p.ry, pg);
      for (let i = 0; i < 4; i += 1) {
        const ry = p.y - p.ry + 4 + i * 9;
        const alpha = 0.2 - i * 0.035;
        fillRoundRect(ctx, p.x - p.rx * 0.55 + i * 7, ry, p.rx * 0.7, 3, 1.5, rgba(i % 2 === 0 ? '#ffb347' : '#7fe8ff', alpha));
      }
    }

    // ---- foreground props ----
    // crate stack left
    drawCrate(ctx, 64, 782, 116, 76, 0.35);
    drawCrate(ctx, 78, 858, 116, 74, 0.1);
    drawCrate(ctx, 56, 932, 130, 70, 0.55);
    // cat on the crate (difference 2: present vs absent)
    if (!changedCat) drawCat(ctx, 140, 748, 1.05);
    // fruit crate in front of the fruit stall (difference 5: oranges vs lemons)
    drawFruitCrate(ctx, 242, 622, 120, 98, changedFruit);
    fillRoundRect(ctx, 292, 596, 40, 24, 4, '#2c2436');
    text(ctx, changedFruit ? 'LEMON' : 'ORANGE', 312, 613, 10, '#ffd166', { weight: 800, align: 'center' });

    // stacked baskets and plants
    drawBaskets(ctx, 892, 902);
    drawPlant(ctx, 54, 966, 1.25);
    drawPlant(ctx, 956, 930, 1.0);
    // barrel
    fillRoundRect(ctx, 372, 920, 72, 84, 12, '#5c3928');
    fillRoundRect(ctx, 372, 938, 72, 9, 4, '#3a2218');
    fillRoundRect(ctx, 372, 976, 72, 9, 4, '#3a2218');
    fillEllipse(ctx, 408, 922, 36, 9, '#7b4d35');

    // bicycle leaning at the side
    drawBicycle(ctx, 688, 828);

    // umbrella (difference 7: open vs shut)
    drawUmbrella(ctx, 820, 692, !changedUmbrella);

    // ground lanterns
    drawLantern(ctx, 438, 862, 30, 38, '#ffb347', t, 0.7);
    drawLantern(ctx, 522, 934, 24, 30, '#ff6f91', t, 2.4);

    // foreground bunting at the very bottom
    ctx.beginPath();
    ctx.moveTo(-10, 1040);
    ctx.quadraticCurveTo(250, 990, 500, 1038);
    ctx.quadraticCurveTo(760, 1084, 1010, 1024);
    ctx.strokeStyle = rgba('#3a2a44', 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 12; i += 1) {
      const bx = -4 + i * 88;
      const by = 1032 - Math.sin(i * 0.55) * 22;
      poly(ctx, [[bx, by], [bx + 16, by], [bx + 8, by + 22]], i % 3 === 0 ? '#e84545' : i % 3 === 1 ? '#ffd166' : '#2ec4b6');
    }

    // warm edge glow and vignette
    glow(ctx, 120, 420, 260, '#ffb347', 0.08);
    glow(ctx, 880, 420, 280, '#7fe8ff', 0.06);
    const vignette = ctx.createRadialGradient(500, 520, 280, 500, 520, 760);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(3,4,12,0.48)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 1000, 1080);
  },
};
