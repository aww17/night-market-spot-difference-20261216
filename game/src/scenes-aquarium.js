// Scene 3: The Glass Tunnel (HARD). A deep-blue aquarium under a curved glass arch, with a sea
// turtle, jellyfish, a school of fish, a diver, a treasure chest and a busy coral floor. One
// painter draws both panels; `changed` selects the seven edits.

import {
  TAU,
  createRandom,
  darken,
  fillCircle,
  fillEllipse,
  fillRoundRect,
  glow,
  lighten,
  line,
  poly,
  rgba,
  strokeCircle,
  strokeRoundRect,
  text,
} from './util.js';

const DEEP_TOP = '#041d47';
const DEEP_MID = '#063a72';
const DEEP_LOW = '#08658a';
const SAND = '#d8b77a';
const SAND_DARK = '#b8945a';
const GLASS = '#8fe6f2';

const DIFFS = [
  { id: 'turtle', x: 0.37, y: 0.30, r: 0.072, label: 'Turtle shell pattern' },
  { id: 'jelly', x: 0.76, y: 0.28, r: 0.07, label: 'Jellyfish colour' },
  { id: 'school', x: 0.56, y: 0.48, r: 0.072, label: 'School of fish' },
  { id: 'chest', x: 0.63, y: 0.80, r: 0.066, label: 'Treasure chest' },
  { id: 'star', x: 0.19, y: 0.82, r: 0.056, label: 'Starfish colour' },
  { id: 'bubble', x: 0.86, y: 0.44, r: 0.052, label: 'Diver bubble' },
  { id: 'clown', x: 0.30, y: 0.66, r: 0.052, label: 'Clownfish stripes' },
];

const rng = createRandom(0x52454546);

const RAYS = Array.from({ length: 7 }, (_, i) => ({
  x: 80 + i * 135 + rng() * 40,
  width: 46 + rng() * 70,
  lean: -50 + rng() * 100,
  alpha: 0.03 + rng() * 0.04,
}));

const BUBBLES = Array.from({ length: 52 }, (_, i) => ({
  x: rng() * 1000,
  y: 80 + rng() * 900,
  r: 2 + rng() * 6,
  speed: 8 + rng() * 20,
  phase: rng() * TAU,
}));

const BUBBLE_STREAMS = [
  { x: 332, n: 9, phase: 0.4, speed: 24, spread: 5 },
  { x: 972, n: 8, phase: 3.2, speed: 28, spread: 4 },
];

const SCHOOL = [
  { x: 430, y: 470, scale: 0.92, color: '#ffd166' },
  { x: 474, y: 452, scale: 0.78, color: '#ff8c42' },
  { x: 518, y: 470, scale: 1.0, color: '#7fe8ff' },
  { x: 562, y: 452, scale: 0.82, color: '#ffd166' },
  { x: 606, y: 470, scale: 0.9, color: '#ff6f91' },
  { x: 452, y: 520, scale: 0.86, color: '#ffd166' },
  { x: 496, y: 538, scale: 0.95, color: '#7fe8ff' },
  { x: 540, y: 520, scale: 0.8, color: '#ff8c42' },
];

// Clustered seaweed, rather than an evenly spaced row of stalks.
const WEED_CLUSTERS = [
  { x: 44, y: 1008, strands: 4, spread: 24 },
  { x: 200, y: 1034, strands: 4, spread: 30 },
  { x: 418, y: 1004, strands: 3, spread: 22 },
  { x: 676, y: 1026, strands: 4, spread: 28 },
  { x: 858, y: 1002, strands: 3, spread: 22 },
  { x: 960, y: 1038, strands: 3, spread: 20 },
  { x: 104, y: 906, strands: 3, spread: 22 },
  { x: 894, y: 900, strands: 3, spread: 22 },
];

const WEEDS = WEED_CLUSTERS.flatMap((cluster) => {
  const strands = [];
  for (let i = 0; i < cluster.strands; i += 1) {
    const offset = (i - (cluster.strands - 1) / 2) * cluster.spread;
    strands.push({
      x: cluster.x + offset + (rng() - 0.5) * 7,
      y: cluster.y + (rng() - 0.5) * 12,
      h: 82 + rng() * 150 + (i % 2) * 38,
      phase: rng() * TAU,
    });
  }
  return strands;
});

// Chunky rock shelves and two midground spires.
const REEF_ROCKS = [
  { x: 40, y: 1012, w: 190, h: 118, color: '#245f6b' },
  { x: 240, y: 1034, w: 220, h: 96, color: '#2d6a74' },
  { x: 458, y: 1018, w: 150, h: 84, color: '#2a5d70' },
  { x: 545, y: 958, w: 170, h: 104, color: '#265f6d' },
  { x: 700, y: 1034, w: 210, h: 100, color: '#285f68' },
  { x: 930, y: 1012, w: 180, h: 126, color: '#245f6b' },
  { x: 76, y: 902, w: 150, h: 196, color: '#1f5568' },
  { x: 928, y: 892, w: 138, h: 184, color: '#1f5568' },
];

const CORAL_HEADS = [
  { x: 58, y: 918, s: 1.1, color: '#ff8c42', kind: 0 },
  { x: 126, y: 950, s: 0.85, color: '#f15bb5', kind: 1 },
  { x: 224, y: 986, s: 1.0, color: '#ff6f61', kind: 0 },
  { x: 282, y: 1010, s: 0.8, color: '#ffd166', kind: 2 },
  { x: 410, y: 976, s: 1.0, color: '#9b5de5', kind: 1 },
  { x: 474, y: 1004, s: 0.75, color: '#ff9f68', kind: 2 },
  { x: 686, y: 986, s: 1.05, color: '#2ec4b6', kind: 0 },
  { x: 752, y: 1014, s: 0.85, color: '#ff9f68', kind: 2 },
  { x: 884, y: 936, s: 1.1, color: '#f15bb5', kind: 0 },
  { x: 946, y: 978, s: 0.8, color: '#ffd166', kind: 1 },
  { x: 36, y: 1008, s: 0.75, color: '#ffd166', kind: 2 },
];

const SHELLS = [
  { x: 108, y: 1008, s: 0.65, color: '#f7e0c0' },
  { x: 246, y: 1028, s: 0.55, color: '#e8b98a' },
  { x: 454, y: 1036, s: 0.6, color: '#f7e0c0' },
  { x: 724, y: 1040, s: 0.55, color: '#d9a0a0' },
  { x: 904, y: 1022, s: 0.65, color: '#e8b98a' },
];

function drawWater(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1080);
  g.addColorStop(0, DEEP_TOP);
  g.addColorStop(0.42, DEEP_MID);
  g.addColorStop(0.78, DEEP_LOW);
  g.addColorStop(1, '#0a4d6e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1000, 1080);

  // caustic light from above
  const topGlow = ctx.createRadialGradient(500, -80, 40, 500, -80, 720);
  topGlow.addColorStop(0, rgba('#bfefff', 0.32));
  topGlow.addColorStop(0.55, rgba('#6fd8ff', 0.09));
  topGlow.addColorStop(1, rgba('#6fd8ff', 0));
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, 1000, 760);

  for (const ray of RAYS) {
    const wobble = Math.sin(t * 0.4 + ray.x) * 18;
    poly(ctx, [
      [ray.x + wobble, 0],
      [ray.x + ray.width + wobble, 0],
      [ray.x + ray.width + ray.lean + wobble * 2, 1080],
      [ray.x + ray.lean + wobble * 2, 1080],
    ], rgba('#bfefff', ray.alpha));
  }

  // distant water haze bands
  for (let i = 0; i < 5; i += 1) {
    const y = 240 + i * 140;
    ctx.fillStyle = rgba('#9fe8ff', 0.025);
    ctx.beginPath();
    ctx.ellipse(500 + Math.sin(i * 1.7) * 120, y, 520, 42, 0, 0, TAU);
    ctx.fill();
  }
}

function drawTunnelBack(ctx) {
  // the far glass arch
  ctx.beginPath();
  ctx.ellipse(500, 600, 462, 512, 0, Math.PI, TAU);
  ctx.strokeStyle = rgba(GLASS, 0.2);
  ctx.lineWidth = 26;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(500, 600, 430, 480, 0, Math.PI, TAU);
  ctx.strokeStyle = rgba('#bfefff', 0.12);
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawSand(ctx) {
  const g = ctx.createLinearGradient(0, 880, 0, 1080);
  g.addColorStop(0, SAND);
  g.addColorStop(0.55, SAND_DARK);
  g.addColorStop(1, '#967445');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 920);
  ctx.quadraticCurveTo(220, 878, 470, 916);
  ctx.quadraticCurveTo(720, 950, 1000, 898);
  ctx.lineTo(1000, 1080);
  ctx.lineTo(0, 1080);
  ctx.closePath();
  ctx.fill();
  // ripples
  for (let i = 0; i < 12; i += 1) {
    ctx.beginPath();
    const y = 930 + i * 13;
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(250, y - 10, 500, y + 3);
    ctx.quadraticCurveTo(750, y + 14, 1000, y - 4);
    ctx.strokeStyle = rgba('#f7e0b0', 0.18);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // pebbles
  for (let i = 0; i < 30; i += 1) {
    fillEllipse(ctx, (i * 137) % 1000, 930 + ((i * 61) % 140), 4 + (i % 3) * 2, 2 + (i % 2) * 2, rgba('#8a6a3d', 0.4));
  }
}

function drawWeed(ctx, x, y, h, phase, t, color = '#2f8f6a') {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i <= 8; i += 1) {
    const p = i / 8;
    const sway = Math.sin(t * 0.9 + phase + p * 3.2) * 14 * p;
    ctx.lineTo(x + sway, y - h * p);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = lighten(color, 0.25);
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 1; i <= 4; i += 1) {
    const p = i / 5;
    const sway = Math.sin(t * 0.9 + phase + p * 3.2) * 14 * p;
    fillEllipse(ctx, x + sway + (i % 2 === 0 ? 5 : -5), y - h * p, 7, 3, rgba(color, 0.55));
  }
}

function drawRock(ctx, x, y, w, h, color) {
  const g = ctx.createLinearGradient(x, y - h, x, y);
  g.addColorStop(0, lighten(color, 0.2));
  g.addColorStop(0.55, color);
  g.addColorStop(1, darken(color, 0.3));
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w * 0.58, y - h * 0.5, x - w * 0.18, y - h * 0.9);
  ctx.quadraticCurveTo(x + w * 0.12, y - h * 1.02, x + w * 0.42, y - h * 0.68);
  ctx.quadraticCurveTo(x + w * 0.6, y - h * 0.36, x + w / 2, y);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = darken(color, 0.42);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - w * 0.14, y - h * 0.62, w * 0.15, h * 0.11, -0.35, 0, TAU);
  ctx.fillStyle = rgba('#9fe8ff', 0.12);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + w * 0.18, y - h * 0.3, w * 0.1, h * 0.06, 0.2, 0, TAU);
  ctx.fillStyle = rgba('#041d47', 0.2);
  ctx.fill();
}

function drawFingerCoral(ctx, x, y, s, color) {
  for (let i = -2; i <= 2; i += 1) {
    const px = x + i * 7 * s;
    const ph = (20 + (2 - Math.abs(i)) * 14) * s;
    fillRoundRect(ctx, px - 3.5 * s, y - ph, 7 * s, ph, 3.5 * s, i % 2 === 0 ? color : lighten(color, 0.12));
    fillCircle(ctx, px, y - ph, 4.2 * s, lighten(color, 0.25));
  }
  fillEllipse(ctx, x, y + 1, 18 * s, 5 * s, darken(color, 0.25));
}

function drawFanCoral(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = -2; i <= 2; i += 1) {
    const a = -Math.PI / 2 + i * 0.3;
    const len = (30 + (2 - Math.abs(i)) * 10) * s;
    line(ctx, 0, 0, Math.cos(a) * len, Math.sin(a) * len, i % 2 === 0 ? color : lighten(color, 0.15), 6 * s);
    fillCircle(ctx, Math.cos(a) * len, Math.sin(a) * len, 4.5 * s, lighten(color, 0.3));
  }
  fillEllipse(ctx, 0, 2, 13 * s, 5 * s, darken(color, 0.25));
  ctx.restore();
}

function drawBrainCoral(ctx, x, y, s, color) {
  fillEllipse(ctx, x, y - 8 * s, 26 * s, 17 * s, darken(color, 0.25));
  fillEllipse(ctx, x, y - 9 * s, 24 * s, 15 * s, color);
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y - 9 * s, 18 * s - i * 4 * s, 11 * s - i * 2.5 * s, 0, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = rgba(darken(color, 0.35), 0.7);
    ctx.lineWidth = 2 * s;
    ctx.stroke();
  }
  fillCircle(ctx, x - 9 * s, y - 14 * s, 3 * s, rgba('#ffffff', 0.28));
  fillEllipse(ctx, x, y + 2, 22 * s, 4 * s, darken(color, 0.3));
}

function drawSeaweedField(ctx, t) {
  for (const rock of REEF_ROCKS) drawRock(ctx, rock.x, rock.y, rock.w, rock.h, rock.color);
  for (const w of WEEDS) drawWeed(ctx, w.x, w.y, w.h, w.phase, t, w.x % 2 === 0 ? '#2f8f6a' : '#247a62');
  for (const coral of CORAL_HEADS) {
    if (coral.kind === 0) drawFingerCoral(ctx, coral.x, coral.y, coral.s, coral.color);
    else if (coral.kind === 1) drawFanCoral(ctx, coral.x, coral.y, coral.s, coral.color);
    else drawBrainCoral(ctx, coral.x, coral.y, coral.s, coral.color);
  }
  for (const shell of SHELLS) drawShell(ctx, shell.x, shell.y, shell.s, shell.color);
}

function drawSmallJellyfish(ctx, x, y, scale, color, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  glow(ctx, 0, 0, 64, lighten(color, 0.2), 0.18);
  for (let i = 0; i < 6; i += 1) {
    const tx = -18 + i * 7;
    ctx.beginPath();
    ctx.moveTo(tx, 16);
    for (let j = 0; j <= 6; j += 1) {
      const p = j / 6;
      const sway = Math.sin(t * 1.2 + i + p * 4) * 7 * p;
      ctx.lineTo(tx + sway, 16 + p * 74);
    }
    ctx.strokeStyle = rgba(color, 0.68);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 21, 0, Math.PI, TAU);
  ctx.closePath();
  const g = ctx.createLinearGradient(-27, -21, 27, 12);
  g.addColorStop(0, lighten(color, 0.4));
  g.addColorStop(0.6, color);
  g.addColorStop(1, darken(color, 0.2));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 21, 0, Math.PI, TAU);
  ctx.strokeStyle = rgba('#ffffff', 0.35);
  ctx.lineWidth = 2;
  ctx.stroke();
  fillEllipse(ctx, -8, -8, 10, 5, rgba('#ffffff', 0.25));
  ctx.restore();
}

function drawMidgroundLife(ctx, t) {
  drawSmallJellyfish(ctx, 178, 424, 0.62, '#5fd0c4', t);
  const fish = [
    { x: 128, y: 548, s: 0.42, c: '#7fe8ff', f: 1 },
    { x: 196, y: 600, s: 0.36, c: '#ffd166', f: -1 },
    { x: 150, y: 664, s: 0.48, c: '#ff8c42', f: 1 },
    { x: 232, y: 596, s: 0.3, c: '#ff6f91', f: 1 },
    { x: 740, y: 642, s: 0.42, c: '#ffd166', f: -1 },
    { x: 812, y: 700, s: 0.36, c: '#7fe8ff', f: 1 },
    { x: 780, y: 752, s: 0.4, c: '#ff6f91', f: -1 },
    { x: 126, y: 486, s: 0.32, c: '#ffd166', f: 1 },
  ];
  for (const f of fish) drawFish(ctx, f.x, f.y, f.s, f.c, f.f, t);
}

function drawTurtle(ctx, changed, t) {
  const x = 370;
  const y = 324;
  const bob = Math.sin(t * 0.8) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  // flippers
  fillEllipse(ctx, -88, 38, 54, 20, '#2f7d5a', -0.5);
  fillEllipse(ctx, 84, 42, 48, 18, '#2f7d5a', 0.45);
  fillEllipse(ctx, -52, -48, 34, 15, '#358a62', -0.9);
  fillEllipse(ctx, 42, -52, 30, 14, '#358a62', 0.8);
  // tail
  poly(ctx, [[-100, 8], [-126, 18], [-98, 24]], '#2f7d5a');
  // head
  fillEllipse(ctx, 108, 6, 40, 31, '#3a9a6a');
  fillEllipse(ctx, 122, 2, 22, 17, '#47ab78');
  fillCircle(ctx, 132, -2, 4, '#14202a');
  fillCircle(ctx, 133, -3, 1.5, '#ffffff');
  // mouth
  ctx.beginPath();
  ctx.arc(130, 12, 9, 0.2, Math.PI - 0.4);
  ctx.strokeStyle = '#1d5c3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // shell
  fillEllipse(ctx, 0, 0, 108, 82, '#1d5c3a');
  fillEllipse(ctx, 0, 0, 98, 72, '#3f8f5a');
  fillEllipse(ctx, -4, -4, 82, 58, '#6fbf73');
  // shell rings
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 72 - i * 20, 50 - i * 14, 0, 0, TAU);
    ctx.strokeStyle = rgba('#2f7448', 0.55);
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // pattern spots (difference 1)
  const spots = changed
    ? [[-44, -20], [-18, 18], [20, -24], [46, 10], [4, -2]]
    : [[-54, -22], [-30, 16], [-2, -32], [22, 22], [48, -14], [30, -30], [-20, -4]];
  for (let i = 0; i < spots.length; i += 1) {
    fillEllipse(ctx, spots[i][0], spots[i][1], 11, 8, changed ? '#ff8c42' : '#2f7448', i * 0.4);
    fillEllipse(ctx, spots[i][0] - 2, spots[i][1] - 2, 4, 3, rgba(changed ? '#ffd166' : '#8fd08f', 0.6));
  }
  // shell highlight
  ctx.beginPath();
  ctx.ellipse(-30, -34, 36, 14, -0.3, 0, TAU);
  ctx.fillStyle = rgba('#ffffff', 0.18);
  ctx.fill();
  ctx.restore();
  // small fish riding along
  fillEllipse(ctx, 494, 300, 12, 7, '#ffd166');
  poly(ctx, [[482, 300], [472, 294], [472, 306]], '#ffd166');
  fillCircle(ctx, 499, 298, 1.6, '#14202a');
}

function drawJellyfish(ctx, changed, t) {
  const x = 760;
  const y = 302;
  const color = changed ? '#b388ff' : '#ff7eb6';
  const glowColor = lighten(color, 0.2);
  glow(ctx, x, y, 108, glowColor, 0.24);
  // tentacles
  for (let i = 0; i < 7; i += 1) {
    const tx = x - 30 + i * 10;
    ctx.beginPath();
    ctx.moveTo(tx, y + 30);
    for (let j = 0; j <= 7; j += 1) {
      const p = j / 7;
      const sway = Math.sin(t * 1.1 + i + p * 4) * 10 * p;
      ctx.lineTo(tx + sway, y + 30 + p * 120);
    }
    ctx.strokeStyle = rgba(color, 0.7);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  // dome
  ctx.beginPath();
  ctx.ellipse(x, y, 54, 44, 0, Math.PI, TAU);
  ctx.closePath();
  const g = ctx.createLinearGradient(x - 54, y - 44, x + 54, y + 10);
  g.addColorStop(0, lighten(color, 0.35));
  g.addColorStop(0.6, color);
  g.addColorStop(1, darken(color, 0.2));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = darken(color, 0.28);
  ctx.lineWidth = 2;
  ctx.stroke();
  // dome ribs and spots
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 12, y - 42);
    ctx.quadraticCurveTo(x + i * 20, y - 12, x + i * 24, y + 2);
    ctx.strokeStyle = rgba('#ffffff', 0.25);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  for (let i = 0; i < 5; i += 1) {
    fillCircle(ctx, x - 28 + i * 14, y - 20 + (i % 2) * 10, 3, rgba('#ffffff', 0.35));
  }
  // little rim
  fillEllipse(ctx, x, y + 2, 52, 8, rgba(lighten(color, 0.4), 0.5));
}

function drawFish(ctx, x, y, scale, color, face = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * face, scale);
  const wiggle = Math.sin(t * 3 + x) * 0.08;
  ctx.rotate(wiggle);
  fillEllipse(ctx, 0, 0, 17, 9, color);
  poly(ctx, [[-14, 0], [-27, -8], [-27, 8]], darken(color, 0.18));
  fillEllipse(ctx, 4, -1, 7, 4, rgba('#ffffff', 0.2));
  fillCircle(ctx, 9, -2, 2.2, '#14202a');
  fillCircle(ctx, 9.5, -2.5, 0.7, '#ffffff');
  // fin
  poly(ctx, [[-2, -7], [4, -14], [8, -7]], rgba(lighten(color, 0.2), 0.8));
  ctx.restore();
}

function drawSchool(ctx, changed, t) {
  for (const f of SCHOOL) drawFish(ctx, f.x, f.y, f.scale, f.color, f.x % 2 === 0 ? 1 : -1, t);
  if (changed) {
    drawFish(ctx, 584, 538, 0.9, '#ffd166', -1, t);
    drawFish(ctx, 628, 520, 0.78, '#7fe8ff', 1, t);
  }
}

function drawAnemone(ctx, x, y, color) {
  // base
  fillEllipse(ctx, x, y + 10, 52, 18, '#8a4f7a');
  for (let i = 0; i < 12; i += 1) {
    const a = -Math.PI / 2 + (i - 5.5) * 0.22;
    const len = 34 + (i % 3) * 9;
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.6, x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.strokeStyle = i % 2 === 0 ? color : lighten(color, 0.25);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    fillCircle(ctx, x + Math.cos(a) * len, y + Math.sin(a) * len, 4, lighten(color, 0.35));
  }
}

function drawClownfish(ctx, changed, t) {
  const x = 300;
  const y = 713;
  const bob = Math.sin(t * 1.3) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.45, 1.45);
  ctx.translate(-x, -y);
  drawAnemone(ctx, 262, 738, '#c95fa8');
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(-0.08);
  // body
  fillEllipse(ctx, 0, 0, 36, 22, '#ff8c42');
  fillEllipse(ctx, 0, 2, 30, 17, '#ff9f4a');
  // tail
  poly(ctx, [[-30, 0], [-48, -13], [-48, 13]], '#ff6f2e');
  // fins
  poly(ctx, [[-4, -19], [6, -32], [14, -17]], '#ffb066');
  poly(ctx, [[-4, 19], [6, 30], [14, 17]], '#ffb066');
  // white stripes (difference 7: three vs two)
  const stripes = changed ? [10, 22] : [-8, 8, 24];
  for (const sx of stripes) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 22, 0, 0, TAU);
    ctx.clip();
    fillRoundRect(ctx, sx - 3, -24, 7, 48, 3, '#f7ead7');
    ctx.restore();
  }
  // outline
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 22, 0, 0, TAU);
  ctx.strokeStyle = '#c9571f';
  ctx.lineWidth = 2;
  ctx.stroke();
  // eye and mouth
  fillCircle(ctx, 20, -5, 4, '#14202a');
  fillCircle(ctx, 21, -6, 1.4, '#ffffff');
  ctx.beginPath();
  ctx.arc(27, 6, 5, 0.2, Math.PI - 0.4);
  ctx.strokeStyle = '#c9571f';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawChest(ctx, changed) {
  const x = 630;
  const y = 864;
  // sand mound
  fillEllipse(ctx, x, y + 30, 92, 24, rgba('#a8875f', 0.55));
  // body
  fillRoundRect(ctx, x - 62, y - 6, 124, 62, 8, '#7b4d35');
  fillRoundRect(ctx, x - 62, y + 14, 124, 10, 3, '#5c3928');
  for (let i = 0; i < 3; i += 1) {
    fillRoundRect(ctx, x - 54 + i * 42, y - 2, 8, 54, 3, '#c9a173');
  }
  strokeRoundRect(ctx, x - 62, y - 6, 124, 62, 8, '#4a2f24', 3);
  if (changed) {
    // open lid
    ctx.save();
    ctx.translate(x - 62, y - 6);
    ctx.rotate(-0.55);
    fillRoundRect(ctx, 0, -30, 124, 30, 10, '#8a5a3b');
    strokeRoundRect(ctx, 0, -30, 124, 30, 10, '#4a2f24', 3);
    ctx.restore();
    // gold heap
    glow(ctx, x, y + 4, 78, '#ffd166', 0.4);
    for (let i = 0; i < 18; i += 1) {
      const gx = x - 46 + (i % 6) * 18 + (i % 2) * 4;
      const gy = y - 2 - Math.floor(i / 6) * 9;
      fillCircle(ctx, gx, gy, 6, i % 2 === 0 ? '#ffd166' : '#ffe9a8');
      fillCircle(ctx, gx - 2, gy - 2, 2, '#fff3c4');
    }
    fillEllipse(ctx, x, y + 2, 52, 14, '#ffd166');
    // sparkles
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TAU;
      text(ctx, '✦', x + Math.cos(a) * 62, y + Math.sin(a) * 30, 16, '#fff3c4', { align: 'center' });
    }
  } else {
    // closed lid
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 62, 30, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fillStyle = '#8a5a3b';
    ctx.fill();
    ctx.strokeStyle = '#4a2f24';
    ctx.lineWidth = 3;
    ctx.stroke();
    fillRoundRect(ctx, x - 8, y + 10, 16, 20, 4, '#e8b96a');
    fillCircle(ctx, x, y + 20, 4, '#4a2f24');
    for (let i = 0; i < 3; i += 1) {
      fillRoundRect(ctx, x - 50 + i * 42, y - 28, 8, 20, 3, '#c9a173');
    }
  }
  // a couple of coins spilled even when closed
  fillCircle(ctx, x - 74, y + 34, 6, '#e8b96a');
  fillCircle(ctx, x + 80, y + 28, 5, '#e8b96a');
}

function drawShell(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-26, 4);
  ctx.quadraticCurveTo(-24, -22, 0, -24);
  ctx.quadraticCurveTo(24, -22, 26, 4);
  ctx.quadraticCurveTo(0, 16, -26, 4);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = darken(color, 0.35);
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(i * 8, -6, i * 16, -19);
    ctx.strokeStyle = rgba('#7a4b3a', 0.45);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  fillCircle(ctx, 0, 10, 3, rgba('#ffe9a8', 0.5));
  ctx.restore();
}

function drawStarfish(ctx, changed) {
  const x = 190;
  const y = 886;
  const color = changed ? '#9b5de5' : '#ff8c42';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 36 : 16;
    const a = (i / 10) * TAU - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = darken(color, 0.3);
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 24 : 10;
    const a = (i / 10) * TAU - Math.PI / 2;
    fillCircle(ctx, Math.cos(a) * r, Math.sin(a) * r, 2.5, rgba('#ffe9a8', 0.6));
  }
  fillCircle(ctx, 0, 0, 5, rgba('#ffe9a8', 0.55));
  ctx.restore();
}

function drawDiver(ctx, changed, t) {
  const x = 860;
  const y = 580;
  const sway = Math.sin(t * 0.9) * 5;
  ctx.save();
  ctx.translate(x + sway, y);
  // bubbles trail
  const count = changed ? 4 : 7;
  for (let i = 0; i < count; i += 1) {
    const p = (t * 0.18 + i / count) % 1;
    const bx = 18 + Math.sin(i * 2.3 + t) * 12;
    const by = -78 - p * 150;
    fillCircle(ctx, bx, by, 2 + (i % 3) * 1.4, rgba('#bfefff', 0.32 * (1 - p)));
    strokeCircle(ctx, bx, by, 2 + (i % 3) * 1.4, rgba('#ffffff', 0.35 * (1 - p)), 1);
  }
  // big bubble (difference 6)
  if (!changed) {
    glow(ctx, 12, -86, 52, '#bfefff', 0.18);
    fillCircle(ctx, 12, -86, 24, rgba('#bfefff', 0.18));
    strokeCircle(ctx, 12, -86, 24, rgba('#ffffff', 0.55), 2.5);
    fillCircle(ctx, 3, -96, 7, rgba('#ffffff', 0.4));
  }
  // fins
  poly(ctx, [[-6, 62], [-30, 88], [-2, 80]], '#163a5a');
  poly(ctx, [[10, 62], [34, 88], [18, 80]], '#163a5a');
  // body
  fillRoundRect(ctx, -18, -16, 36, 82, 16, '#163a5a');
  fillRoundRect(ctx, -14, -10, 28, 58, 12, '#1e4c72');
  // tank
  fillRoundRect(ctx, -30, -12, 16, 56, 8, '#2a6f8a');
  fillRoundRect(ctx, -27, -8, 10, 46, 5, '#5fd0c4');
  // arms
  line(ctx, 16, 6, 38, 30, '#163a5a', 8);
  line(ctx, -16, 6, -36, 24, '#163a5a', 8);
  // head
  fillCircle(ctx, 0, -38, 25, '#163a5a');
  fillRoundRect(ctx, -22, -44, 44, 22, 8, '#1e4c72');
  // mask
  fillRoundRect(ctx, -14, -42, 28, 16, 6, '#5fd0c4');
  fillRoundRect(ctx, -10, -39, 20, 10, 4, '#bfefff');
  fillCircle(ctx, -4, -34, 2, '#163a5a');
  // regulator
  fillCircle(ctx, 16, -28, 6, '#2a6f8a');
  line(ctx, 16, -22, 26, -16, '#163a5a', 3);
  ctx.restore();
  // light beam from the diver
  glow(ctx, x - 20, y - 10, 90, '#bfefff', 0.08);
}

function drawGlass(ctx, t) {
  // curved ribs over the whole scene
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(500, 600, 440 + i * 12, 490 + i * 12, 0, Math.PI, TAU);
    ctx.strokeStyle = rgba(GLASS, 0.12 - i * 0.02);
    ctx.lineWidth = 10 - i * 2;
    ctx.stroke();
  }
  // longitudinal seams
  for (let i = 0; i < 7; i += 1) {
    const a = Math.PI + (i / 6) * Math.PI;
    const x1 = 500 + Math.cos(a) * 440;
    const y1 = 600 + Math.sin(a) * 490;
    line(ctx, x1, y1, 500 + Math.cos(a) * 500, 600 + Math.sin(a) * 540, rgba(GLASS, 0.09), 2);
  }
  // moving glass shine
  const shine = 180 + Math.sin(t * 0.5) * 60;
  poly(ctx, [[shine, 0], [shine + 54, 0], [shine - 140, 1080], [shine - 200, 1080]], rgba('#ffffff', 0.035));
  poly(ctx, [[shine + 420, 0], [shine + 462, 0], [shine + 260, 1080], [shine + 220, 1080]], rgba('#ffffff', 0.025));
  // top and bottom glass lips
  fillRoundRect(ctx, 0, 0, 1000, 10, 0, rgba('#bfefff', 0.12));
  fillRoundRect(ctx, 0, 1070, 1000, 10, 0, rgba('#bfefff', 0.08));
}

function drawAmbientBubbles(ctx, t) {
  for (const b of BUBBLES) {
    const y = ((b.y - t * b.speed) % 1080 + 1080) % 1080;
    const x = b.x + Math.sin(t * 0.8 + b.phase) * 8;
    fillCircle(ctx, x, y, b.r, rgba('#bfefff', 0.12));
    strokeCircle(ctx, x, y, b.r, rgba('#ffffff', 0.22), 1);
    fillCircle(ctx, x - b.r * 0.3, y - b.r * 0.3, Math.max(0.7, b.r * 0.24), rgba('#ffffff', 0.35));
  }
  for (const s of BUBBLE_STREAMS) {
    for (let i = 0; i < s.n; i += 1) {
      const life = (t * s.speed + i * 38 + s.phase * 100) % 320;
      const y = 1044 - life;
      const x = s.x + Math.sin(t * 1.1 + i * 0.8 + s.phase) * s.spread;
      const r = 2.2 + (i % 3) * 0.9;
      fillCircle(ctx, x, y, r, rgba('#bfefff', 0.1));
      strokeCircle(ctx, x, y, r, rgba('#ffffff', 0.24), 1);
      fillCircle(ctx, x - r * 0.3, y - r * 0.3, Math.max(0.6, r * 0.28), rgba('#ffffff', 0.38));
    }
  }
}

export const aquarium = {
  id: 'aquarium',
  name: 'The Glass Tunnel',
  difficulty: 'HARD',
  difficultyColor: '#ff8c42',
  par: 210,
  blurb: 'Turtles, jellyfish and a very busy tunnel.',
  differences: DIFFS,
  paint(ctx, changed, t) {
    const changedTurtle = changed.has('turtle');
    const changedJelly = changed.has('jelly');
    const changedSchool = changed.has('school');
    const changedChest = changed.has('chest');
    const changedStar = changed.has('star');
    const changedBubble = changed.has('bubble');
    const changedClown = changed.has('clown');

    drawWater(ctx, t);
    drawTunnelBack(ctx);
    drawSand(ctx);

    // distant reef silhouettes sit behind the foreground rocks and coral
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.ellipse(80 + i * 130, 880 + (i % 2) * 30, 90, 46, 0, Math.PI, TAU);
      ctx.fillStyle = rgba('#0b3b5c', 0.4);
      ctx.fill();
    }

    drawSeaweedField(ctx, t);
    drawMidgroundLife(ctx, t);
    drawTurtle(ctx, changedTurtle, t);
    drawJellyfish(ctx, changedJelly, t);
    drawSchool(ctx, changedSchool, t);
    drawClownfish(ctx, changedClown, t);
    drawChest(ctx, changedChest);
    drawStarfish(ctx, changedStar);
    drawDiver(ctx, changedBubble, t);

    // little extras: urchins, small crabs, drifting plankton
    for (let i = 0; i < 6; i += 1) {
      const x = 120 + i * 150;
      const y = 960 + (i % 3) * 20;
      fillCircle(ctx, x, y, 9, '#4b2a5a');
      for (let j = 0; j < 9; j += 1) {
        const a = (j / 9) * TAU;
        line(ctx, x, y, x + Math.cos(a) * 15, y + Math.sin(a) * 15, '#4b2a5a', 2);
      }
    }
    // tiny crab
    fillEllipse(ctx, 392, 966, 15, 9, '#e85d4a');
    line(ctx, 380, 962, 366, 954, '#e85d4a', 2);
    line(ctx, 404, 962, 418, 954, '#e85d4a', 2);
    fillCircle(ctx, 388, 960, 2, '#14202a');
    fillCircle(ctx, 398, 960, 2, '#14202a');
    // floating plankton specks
    for (let i = 0; i < 24; i += 1) {
      const x = (i * 173 + Math.sin(t * 0.4 + i) * 16) % 1000;
      const y = (i * 97 + Math.cos(t * 0.3 + i) * 12) % 900;
      fillCircle(ctx, x, y, 1.2, rgba('#bfefff', 0.3));
    }

    drawAmbientBubbles(ctx, t);
    drawGlass(ctx, t);

    // deep vignette
    const vignette = ctx.createRadialGradient(500, 500, 320, 500, 500, 760);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(1,10,24,0.5)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 1000, 1080);
  },
};
