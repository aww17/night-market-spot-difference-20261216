// Drawing only: the whole 1280x800 stage, the title cards, the two near-identical panels, every
// found marker, the HUD, pause, win and champion screens. The renderer never changes state.

import {
  BOTTOMBAR,
  COLORS,
  DIFF_COUNT,
  FONT,
  PANEL,
  SCENE_H,
  SCENE_W,
  SCREEN,
  TOPBAR,
  VIEW,
  formatScore,
  formatTime,
} from './config.js';
import {
  TAU,
  circlePath,
  clamp,
  darken,
  drawSparkle,
  drawStar,
  easeOutCubic,
  fillCircle,
  fillEllipse,
  fillRoundRect,
  glow,
  hash01,
  lighten,
  line,
  pathRoundRect,
  poly,
  rgba,
  strokeCircle,
  strokeRoundRect,
  text,
  textWidth,
} from './util.js';
import { EMPTY_CHANGES, championTotals, currentScene, remaining } from './state.js';
import { UI, hit } from './ui.js';

const TITLE_STARS = Array.from({ length: 58 }, (_, i) => ({
  x: (hash01(i * 3 + 1) * 1280) | 0,
  y: (hash01(i * 3 + 2) * 560) | 0,
  r: 0.8 + hash01(i * 3 + 3) * 2.2,
}));

function panelLabel(ctx, rect, label, accent) {
  const y = PANEL.labelY;
  fillRoundRect(ctx, rect.x, y - 13, 92, 20, 10, rgba('#111733', 0.9));
  fillCircle(ctx, rect.x + 12, y - 3, 4, accent);
  text(ctx, label, rect.x + 22, y + 2, 10, COLORS.muted, { weight: 800, letterSpacing: 1.5 });
}

function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#070a18');
  g.addColorStop(0.55, '#0c1024');
  g.addColorStop(1, '#080a16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawTopBar(ctx, state, scene) {
  const g = ctx.createLinearGradient(0, 0, 0, TOPBAR.h);
  g.addColorStop(0, '#1a2246');
  g.addColorStop(1, '#11162f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, TOPBAR.h);
  line(ctx, 0, TOPBAR.h - 1, VIEW.width, TOPBAR.h - 1, rgba('#4b5b99', 0.5), 1);
  line(ctx, 0, TOPBAR.h - 3, VIEW.width, TOPBAR.h - 3, rgba('#ffd166', 0.1), 1);

  // left: game name and scene
  text(ctx, 'THE NIGHT MARKET', 24, 22, 11, COLORS.gold, { weight: 900, letterSpacing: 2.4 });
  text(ctx, scene.name, 24, 50, 23, COLORS.text, { weight: 800 });
  const nameWidth = textWidth(ctx, scene.name, 23, 800, FONT);
  const pillX = 24 + nameWidth + 12;
  fillRoundRect(ctx, pillX, 31, 78, 22, 11, rgba(scene.difficultyColor, 0.16));
  strokeRoundRect(ctx, pillX, 31, 78, 22, 11, rgba(scene.difficultyColor, 0.5), 1);
  text(ctx, scene.difficulty, pillX + 39, 47, 10, scene.difficultyColor, { weight: 900, align: 'center', letterSpacing: 1.4 });

  // combo flame
  if (state.combo >= 2) {
    const cx = 352;
    fillRoundRect(ctx, cx, 16, 132, 32, 16, rgba('#ff8c42', 0.16));
    strokeRoundRect(ctx, cx, 16, 132, 32, 16, rgba('#ffb347', 0.55), 1.5);
    drawFlame(ctx, cx + 20, 32, 9 + Math.min(5, state.combo));
    text(ctx, `COMBO x${state.combo}`, cx + 38, 38, 15, '#ffcf7a', { weight: 900, letterSpacing: 0.5 });
  }

  // big remaining pill
  const left = remaining(state);
  const px = 500;
  const py = 9;
  const pw = 280;
  const ph = 46;
  const pill = ctx.createLinearGradient(px, py, px, py + ph);
  if (left === 0) {
    pill.addColorStop(0, '#2f8f5a');
    pill.addColorStop(1, '#1d6b42');
  } else {
    pill.addColorStop(0, '#ffd166');
    pill.addColorStop(1, '#e8a93b');
  }
  ctx.save();
  ctx.shadowColor = left === 0 ? 'rgba(93,240,138,0.5)' : 'rgba(255,209,102,0.45)';
  ctx.shadowBlur = 18;
  fillRoundRect(ctx, px, py, pw, ph, 23, pill);
  ctx.restore();
  strokeRoundRect(ctx, px, py, pw, ph, 23, left === 0 ? '#8dffb0' : '#fff0b8', 2);
  fillRoundRect(ctx, px + 10, py + 6, 36, ph - 12, 16, rgba('#1a1d2e', 0.18));
  drawLanternIcon(ctx, px + 28, py + ph / 2, 10, '#5c3a12');
  text(ctx, `Remaining: ${left}`, px + 56, py + 32, 26, '#2a1b08', { weight: 900 });

  // right stat blocks
  drawStat(ctx, 'FOUND', `${state.found.size} / ${DIFF_COUNT}`, 792, COLORS.text);
  drawStat(ctx, 'TIME', formatTime(state.time), 900, COLORS.cyan);
  drawStat(ctx, 'SCORE', formatScore(state.score), 1006, COLORS.gold);
  drawStat(ctx, 'MISTAKES', String(state.mistakes), 1128, state.mistakes > 0 ? '#ff9a9a' : COLORS.text);
}

function drawStat(ctx, label, value, x, color) {
  text(ctx, label, x, 24, 9, COLORS.muted, { weight: 800, letterSpacing: 1.5 });
  text(ctx, value, x, 49, 20, color, { weight: 800 });
}

function drawFlame(ctx, x, y, size) {
  const g = ctx.createLinearGradient(x, y - size, x, y + size);
  g.addColorStop(0, '#ffd166');
  g.addColorStop(0.55, '#ff8c42');
  g.addColorStop(1, '#e84545');
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.bezierCurveTo(x + size * 0.9, y - size * 0.2, x + size * 0.55, y + size * 0.8, x, y + size);
  ctx.bezierCurveTo(x - size * 0.55, y + size * 0.8, x - size * 0.9, y - size * 0.2, x, y - size);
  ctx.fillStyle = g;
  ctx.fill();
  fillCircle(ctx, x, y + size * 0.35, size * 0.3, '#fff3c4');
}

function drawLanternIcon(ctx, x, y, r, color) {
  fillRoundRect(ctx, x - r * 0.55, y - r * 0.7, r * 1.1, r * 1.4, r * 0.4, color);
  fillRoundRect(ctx, x - r * 0.7, y - r * 0.86, r * 1.4, r * 0.22, 2, color);
  fillRoundRect(ctx, x - r * 0.7, y + r * 0.64, r * 1.4, r * 0.22, 2, color);
  line(ctx, x, y + r * 0.9, x, y + r * 1.25, color, 1.5);
}

function drawBottomBar(ctx, state, scene) {
  const y = BOTTOMBAR.y;
  const g = ctx.createLinearGradient(0, y, 0, VIEW.height);
  g.addColorStop(0, '#121830');
  g.addColorStop(1, '#0b0e1d');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, VIEW.width, BOTTOMBAR.h);
  line(ctx, 0, y, VIEW.width, y, rgba('#4b5b99', 0.45), 1);
  line(ctx, 0, y + 1, VIEW.width, y + 1, rgba('#ffd166', 0.08), 1);

  text(ctx, 'PROGRESS', 24, y + 16, 9, COLORS.muted, { weight: 800, letterSpacing: 1.5 });
  for (let i = 0; i < DIFF_COUNT; i += 1) {
    const diff = scene.differences[i];
    const found = state.found.has(diff.id);
    const cx = 30 + i * 28;
    const cy = y + 35;
    if (found) {
      fillCircle(ctx, cx, cy, 10, COLORS.greenDeep);
      strokeCircle(ctx, cx, cy, 10, COLORS.green, 2);
      drawCheck(ctx, cx, cy, 4.5, 5, '#eaffef');
    } else {
      fillCircle(ctx, cx, cy, 10, rgba('#2a3566', 0.85));
      strokeCircle(ctx, cx, cy, 10, rgba('#6b7bb5', 0.45), 1.5);
      text(ctx, String(i + 1), cx, cy + 4, 10, COLORS.muted, { weight: 800, align: 'center' });
    }
  }

  // context line
  let context = 'Click a difference on either picture';
  if (state.hint) context = 'A golden ring is pulsing around one difference';
  else if (state.hintsLeft === 0) context = 'No hints left — trust your eyes';
  else if (state.found.size === 0) context = 'Seven differences hide in plain sight';
  text(ctx, context, 262, y + 34, 12, COLORS.muted, { weight: 600 });

  drawButton(ctx, state, UI.play.hint, `Hint (${state.hintsLeft})`, state.hintsLeft === 0, false);
  drawButton(ctx, state, UI.play.pause, 'Pause', false, false);
  drawButton(ctx, state, UI.play.restart, 'Restart', false, false);
  drawButton(ctx, state, UI.play.menu, 'Menu', false, false);
  drawMuteButton(ctx, state, UI.play.mute);
}

function drawButton(ctx, state, rect, label, disabled = false, gold = false) {
  const hovered = !disabled && hit(rect, state.pointer);
  ctx.save();
  ctx.globalAlpha = disabled ? 0.42 : 1;
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  if (gold) {
    g.addColorStop(0, hovered ? '#ffe08a' : '#ffd166');
    g.addColorStop(1, '#e8a93b');
  } else {
    g.addColorStop(0, hovered ? '#2a3768' : '#1b2345');
    g.addColorStop(1, hovered ? '#1d2752' : '#141a35');
  }
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10, g);
  strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10, gold ? '#fff0b8' : hovered ? '#ffd166' : rgba('#4b5b99', 0.7), hovered ? 2 : 1.5);
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 4, label.length > 9 ? 11 : 12, gold ? '#2a1b08' : COLORS.text, {
    weight: 800,
    align: 'center',
  });
  ctx.restore();
}

function drawMuteButton(ctx, state, rect) {
  const hovered = hit(rect, state.pointer);
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10, hovered ? '#2a3768' : '#1b2345');
  strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10, hovered ? '#ffd166' : rgba('#4b5b99', 0.7), hovered ? 2 : 1.5);
  drawSpeaker(ctx, rect.x + 15, rect.y + 20, 9, state.muted);
  text(ctx, state.muted ? 'OFF' : 'ON', rect.x + 36, rect.y + 25, 9, state.muted ? '#ff9a9a' : COLORS.muted, { weight: 800 });
}

function drawSpeaker(ctx, x, y, size, muted) {
  const color = muted ? '#ff9a9a' : COLORS.cyan;
  poly(ctx, [[x - size * 0.8, y - size * 0.45], [x - size * 0.25, y - size * 0.45], [x + size * 0.35, y - size], [x + size * 0.35, y + size], [x - size * 0.25, y + size * 0.45], [x - size * 0.8, y + size * 0.45]], color);
  if (!muted) {
    ctx.beginPath();
    ctx.arc(x + size * 0.4, y, size * 0.8, -0.7, 0.7);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    line(ctx, x + size * 0.55, y - size * 0.7, x + size * 1.4, y + size * 0.7, '#ff9a9a', 2.5);
  }
}

function drawCheck(ctx, x, y, w, h, color) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w * 0.1, y + h / 2);
  ctx.lineTo(x + w / 2, y - h / 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function scenePoint(diff, rect) {
  return { x: diff.x * rect.w, y: diff.y * rect.h, r: diff.r * rect.w };
}

function drawMarkers(ctx, state, scene, rect, side, t) {
  // found markers
  for (const diff of scene.differences) {
    if (!state.found.has(diff.id)) continue;
    const p = scenePoint(diff, rect);
    const pulse = 1 + Math.sin(t * 3 + diff.x * 10) * 0.03;
    ctx.save();
    glow(ctx, p.x, p.y, p.r * 1.8, COLORS.green, 0.18);
    strokeCircle(ctx, p.x, p.y, p.r * pulse, 'rgba(10,40,22,0.65)', 9);
    strokeCircle(ctx, p.x, p.y, p.r * pulse, COLORS.green, 5);
    strokeCircle(ctx, p.x, p.y, p.r * pulse + 3.5, rgba('#eaffef', 0.55), 1.5);
    // check badge
    const bx = p.x + p.r * 0.74;
    const by = p.y - p.r * 0.74;
    fillCircle(ctx, bx, by, 13, '#1d6b42');
    strokeCircle(ctx, bx, by, 13, '#eaffef', 2.5);
    drawCheck(ctx, bx, by, 6.5, 7, '#eaffef');
    ctx.restore();
  }

  // hint ring
  if (state.hint) {
    const diff = scene.differences.find((d) => d.id === state.hint.id);
    if (diff && !state.found.has(diff.id)) {
      const p = scenePoint(diff, rect);
      const age = state.hint.age;
      const pulse = 1.15 + Math.sin(age * 7) * 0.12;
      ctx.save();
      glow(ctx, p.x, p.y, p.r * 2.2, COLORS.gold, 0.22);
      ctx.setLineDash([8, 7]);
      ctx.lineDashOffset = -age * 28;
      strokeCircle(ctx, p.x, p.y, p.r * pulse, rgba('#ffe9a8', 0.95), 4);
      strokeCircle(ctx, p.x, p.y, p.r * pulse + 7, rgba(COLORS.gold, 0.35), 2);
      ctx.setLineDash([]);
      for (let i = 0; i < 5; i += 1) {
        const a = age * 1.2 + (i / 5) * TAU;
        drawSparkle(ctx, p.x + Math.cos(a) * p.r * 1.35, p.y + Math.sin(a) * p.r * 1.35, 5, '#fff3c4', 0.85);
      }
      ctx.restore();
    }
  }

  // wrong-click ripples
  for (const wrong of state.wrongs) {
    if (wrong.side !== 'both' && wrong.side !== side) continue;
    const p = { x: wrong.x * rect.w, y: wrong.y * rect.h };
    const age = wrong.age;
    const life = wrong.life ?? 0.75;
    const fade = 1 - age / life;
    ctx.save();
    ctx.globalAlpha = clamp(fade, 0, 1);
    const radius = 18 + age * 56;
    strokeCircle(ctx, p.x, p.y, radius, '#ff5d6c', 3 * fade + 1);
    strokeCircle(ctx, p.x, p.y, radius * 0.6, rgba('#ff9a9a', 0.6), 2);
    line(ctx, p.x - 12, p.y - 12, p.x + 12, p.y + 12, '#ff5d6c', 4);
    line(ctx, p.x + 12, p.y - 12, p.x - 12, p.y + 12, '#ff5d6c', 4);
    ctx.restore();
  }

  // score popups
  for (const popup of state.popups) {
    if (popup.side !== 'both' && popup.side !== side) continue;
    const life = popup.life ?? 1.2;
    const progress = clamp(popup.age / life, 0, 1);
    const alpha = progress < 0.15 ? progress / 0.15 : 1 - Math.max(0, progress - 0.55) / 0.45;
    const scale = progress < 0.18 ? 0.7 + easeOutCubic(progress / 0.18) * 0.4 : 1.1 - progress * 0.1;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    // up-left of the ring and check badge, never on top of them
    const px = Math.max(36, popup.x * rect.w - 50 - progress * 8);
    const py = Math.max(18, popup.y * rect.h - 60 - progress * 46);
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    ctx.font = `900 24px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(6,8,16,0.75)';
    ctx.strokeText(popup.text, 0, 0);
    ctx.fillStyle = popup.color;
    ctx.fillText(popup.text, 0, 0);
    ctx.restore();
  }

  // keyboard cursor, mirrored on both panels (never in shot mode)
  if (state.cursor && !state.shotMode) {
    const cx = state.cursor.x * rect.w;
    const cy = state.cursor.y * rect.h;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.35);
    ctx.setLineDash([7, 6]);
    strokeCircle(ctx, 0, 0, 25, rgba('#ffd166', 0.9), 2.5);
    ctx.setLineDash([]);
    ctx.rotate(-t * 0.35);
    fillCircle(ctx, 0, 0, 2.5, COLORS.gold);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TAU;
      line(ctx, Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * 23, Math.sin(a) * 23, rgba('#ffd166', 0.8), 2);
    }
    ctx.restore();
  }

  // soft mouse hover ring
  if (state.pointer.inside && state.hover && state.hover.side === side) {
    const hx = state.hover.x * rect.w;
    const hy = state.hover.y * rect.h;
    ctx.save();
    const g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 40);
    g.addColorStop(0, 'rgba(255,240,184,0.08)');
    g.addColorStop(1, 'rgba(255,240,184,0)');
    ctx.fillStyle = g;
    circlePath(ctx, hx, hy, 40);
    ctx.fill();
    strokeCircle(ctx, hx, hy, 30, rgba('#ffe9a8', 0.55), 2);
    strokeCircle(ctx, hx, hy, 36, rgba('#ffe9a8', 0.18), 1.5);
    ctx.restore();
  }
}

function drawPanel(ctx, state, scene, side, rect, t) {
  const changed = side === 'right' ? scene.changedSet : EMPTY_CHANGES;
  let shakeX = 0;
  let shakeY = 0;
  for (const wrong of state.wrongs) {
    if (wrong.side !== 'both' && wrong.side !== side) continue;
    const fade = 1 - wrong.age / (wrong.life ?? 0.75);
    shakeX += Math.sin(wrong.age * 90) * 8 * fade;
    shakeY += Math.cos(wrong.age * 77) * 4 * fade;
  }

  ctx.save();
  ctx.translate(rect.x + shakeX, rect.y + shakeY);
  // drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 12;
  fillRoundRect(ctx, 0, 0, rect.w, rect.h, PANEL.radius, '#05070f');
  ctx.restore();

  ctx.save();
  pathRoundRect(ctx, 0, 0, rect.w, rect.h, PANEL.radius);
  ctx.clip();
  ctx.save();
  ctx.scale(rect.w / SCENE_W, rect.h / SCENE_H);
  scene.paint(ctx, changed, t);
  ctx.restore();
  // inner edge shading
  const edge = ctx.createLinearGradient(0, 0, 0, rect.h);
  edge.addColorStop(0, 'rgba(0,0,0,0.24)');
  edge.addColorStop(0.08, 'rgba(0,0,0,0)');
  edge.addColorStop(0.92, 'rgba(0,0,0,0)');
  edge.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, rect.w, rect.h);
  drawMarkers(ctx, state, scene, rect, side, t);
  ctx.restore();

  // frame
  strokeRoundRect(ctx, 0, 0, rect.w, rect.h, PANEL.radius, rgba('#0a0d1c', 0.9), 8);
  strokeRoundRect(ctx, 0, 0, rect.w, rect.h, PANEL.radius, side === 'left' ? rgba('#7fe8ff', 0.4) : rgba('#ffd166', 0.42), 3);
  strokeRoundRect(ctx, 3, 3, rect.w - 6, rect.h - 6, PANEL.radius - 3, rgba('#ffffff', 0.06), 1);
  ctx.restore();

  panelLabel(ctx, rect, side === 'left' ? 'ORIGINAL' : 'CHANGED', side === 'left' ? COLORS.cyan : COLORS.gold);
}

function drawPlay(ctx, state, t) {
  const scene = currentScene(state);
  drawBackground(ctx);
  drawPanel(ctx, state, scene, 'left', UI.play.left, t);
  drawPanel(ctx, state, scene, 'right', UI.play.right, t);
  drawTopBar(ctx, state, scene);
  drawBottomBar(ctx, state, scene);
  if (state.flash > 0) {
    ctx.fillStyle = rgba('#ffffff', state.flash * 0.1);
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function drawTitle(ctx, state, t) {
  drawBackground(ctx);
  // night sky glow
  const glowGrad = ctx.createRadialGradient(640, 60, 20, 640, 60, 620);
  glowGrad.addColorStop(0, 'rgba(255,209,102,0.12)');
  glowGrad.addColorStop(0.5, 'rgba(80,60,150,0.06)');
  glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, VIEW.width, 620);
  for (const s of TITLE_STARS) {
    const twinkle = 0.5 + 0.5 * Math.sin(t * 1.4 + s.x * 0.03);
    fillCircle(ctx, s.x, s.y, s.r, rgba('#ffe9c4', 0.25 + 0.5 * twinkle));
  }
  // moon
  glow(ctx, 1130, 74, 110, '#ffe9a8', 0.16);
  fillCircle(ctx, 1130, 74, 42, '#ffe9a8');
  fillCircle(ctx, 1115, 62, 36, '#080b1b');
  // hanging lanterns
  drawTitleLantern(ctx, 92, 54, 34, 46, '#e84545', t);
  drawTitleLantern(ctx, 1206, 58, 30, 40, '#ffb347', t);
  drawTitleLantern(ctx, 640, 18, 22, 30, '#2ec4b6', t);
  // title
  const titleGrad = ctx.createLinearGradient(0, 26, 0, 98);
  titleGrad.addColorStop(0, '#fff3c4');
  titleGrad.addColorStop(0.55, '#ffd166');
  titleGrad.addColorStop(1, '#e8a93b');
  ctx.save();
  ctx.font = `900 58px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(255,180,60,0.45)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = titleGrad;
  ctx.fillText('THE NIGHT MARKET', 640, 92);
  ctx.restore();
  text(ctx, 'A SPOT-THE-DIFFERENCE NIGHT OUT', 640, 124, 13, COLORS.muted, { weight: 800, align: 'center', letterSpacing: 3.4 });
  text(ctx, 'Three scenes  ·  Seven differences each  ·  Three hints per scene', 640, 142, 11, rgba('#c9d2f0', 0.65), { weight: 600, align: 'center' });

  // scene cards
  for (let i = 0; i < 3; i += 1) drawSceneCard(ctx, state, i, t);

  // help + controls panels
  drawHelpPanel(ctx);
  drawControlsPanel(ctx, state);
  text(ctx, 'Best times and stars are saved in this browser', 640, 776, 10, rgba('#8f9bc4', 0.6), {
    weight: 500,
    align: 'center',
    letterSpacing: 0.5,
  });
}

function drawTitleLantern(ctx, x, y, w, h, color, t) {
  line(ctx, x, 0, x, y - h * 0.5, '#3c2a36', 2);
  glow(ctx, x, y, w * 2.1, color, 0.2);
  const g = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y);
  g.addColorStop(0, darken(color, 0.2));
  g.addColorStop(0.5, lighten(color, 0.15));
  g.addColorStop(1, darken(color, 0.2));
  fillRoundRect(ctx, x - w * 0.45, y - h * 0.5, w * 0.9, h, w * 0.4, g);
  fillRoundRect(ctx, x - w * 0.55, y - h * 0.56, w * 1.1, h * 0.1, 2, '#f6d59a');
  fillRoundRect(ctx, x - w * 0.55, y + h * 0.46, w * 1.1, h * 0.1, 2, '#f6d59a');
  line(ctx, x, y + h * 0.58, x, y + h * 0.82, '#f2c14e', 2);
  fillCircle(ctx, x, y + h * 0.86, 2.5, '#f2c14e');
}

function drawSceneCard(ctx, state, index, t) {
  const rect = UI.title.cards[index];
  const scene = currentScene({ sceneIndex: index });
  const selected = state.selectedScene === index;
  const hovered = hit(rect, state.pointer);
  const best = state.bests[scene.id];

  ctx.save();
  ctx.shadowColor = selected ? 'rgba(255,209,102,0.35)' : 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = selected ? 24 : 16;
  ctx.shadowOffsetY = 8;
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 20, '#151b36');
  ctx.restore();
  strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 20, selected ? COLORS.gold : hovered ? '#6b7bb5' : rgba('#3b4878', 0.8), selected ? 3 : 1.5);
  if (selected) {
    strokeRoundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 23, rgba('#ffd166', 0.22), 2);
  }

  // preview
  const px = rect.x + 16;
  const py = rect.y + 16;
  const pw = rect.w - 32;
  const ph = 184;
  ctx.save();
  pathRoundRect(ctx, px, py, pw, ph, 14);
  ctx.clip();
  const scale = Math.max(pw / SCENE_W, ph / SCENE_H);
  const dw = SCENE_W * scale;
  const dh = SCENE_H * scale;
  ctx.translate(px + (pw - dw) / 2, py + (ph - dh) / 2 - 18);
  ctx.scale(scale, scale);
  scene.paint(ctx, EMPTY_CHANGES, t * 0.4);
  ctx.restore();
  const shade = ctx.createLinearGradient(px, py + ph * 0.45, px, py + ph);
  shade.addColorStop(0, 'rgba(10,12,26,0)');
  shade.addColorStop(1, 'rgba(10,12,26,0.72)');
  ctx.fillStyle = shade;
  ctx.fillRect(px, py + ph * 0.45, pw, ph * 0.55);
  // number badge
  fillCircle(ctx, px + 24, py + 24, 18, rgba('#0b0e1d', 0.8));
  strokeCircle(ctx, px + 24, py + 24, 18, rgba(scene.difficultyColor, 0.7), 2);
  text(ctx, String(index + 1), px + 24, py + 30, 16, scene.difficultyColor, { weight: 900, align: 'center' });

  // text
  text(ctx, scene.name, rect.x + 20, rect.y + 238, 24, COLORS.text, { weight: 800 });
  fillRoundRect(ctx, rect.x + 20, rect.y + 254, 84, 22, 11, rgba(scene.difficultyColor, 0.15));
  text(ctx, scene.difficulty, rect.x + 62, rect.y + 269, 10, scene.difficultyColor, { weight: 900, align: 'center', letterSpacing: 1.3 });
  text(ctx, '7 differences', rect.x + rect.w - 20, rect.y + 269, 11, COLORS.muted, { weight: 600, align: 'right' });
  text(ctx, scene.blurb, rect.x + 20, rect.y + 298, 11, rgba('#c9d2f0', 0.72), { weight: 500 });
  // best
  text(ctx, 'BEST', rect.x + 20, rect.y + 330, 9, COLORS.muted, { weight: 800, letterSpacing: 1.4 });
  text(ctx, best ? formatTime(best.bestTime) : '—:—', rect.x + 20, rect.y + 352, 18, best ? COLORS.cyan : rgba('#6b7bb5', 0.7), { weight: 800 });
  // stars
  for (let s = 0; s < 3; s += 1) {
    const sx = rect.x + 168 + s * 24;
    const sy = rect.y + 345;
    const filled = best ? s < best.stars : false;
    drawStar(ctx, sx, sy, 9, 4.2, 5, filled ? COLORS.gold : rgba('#4b5b99', 0.45));
  }
  text(ctx, best ? `Score ${formatScore(best.bestScore)}` : 'Not played yet', rect.x + rect.w - 20, rect.y + 352, 10, COLORS.muted, { weight: 600, align: 'right' });
  // selected chip
  if (selected) {
    fillRoundRect(ctx, rect.x + rect.w - 88, rect.y + 16, 72, 24, 12, COLORS.gold);
    text(ctx, 'SELECTED', rect.x + rect.w - 52, rect.y + 32, 9, '#2a1b08', { weight: 900, align: 'center', letterSpacing: 0.8 });
  }
}

function drawHelpPanel(ctx) {
  const rect = UI.title.help;
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 18, rgba('#131a34', 0.92));
  strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 18, rgba('#3b4878', 0.8), 1.5);
  text(ctx, 'HOW TO PLAY', rect.x + 22, rect.y + 30, 13, COLORS.gold, { weight: 900, letterSpacing: 2 });
  const lines = [
    'Two pictures. Seven differences. Find them all before the clock runs away with you.',
    'Click a difference on either picture — or steer the gold ring with the keyboard and press Enter.',
    'A wrong click adds 5 seconds and costs points. Finds in quick succession build a combo.',
    'Hints are limited to three per scene and cost points. Stars reward speed, care and independence.',
  ];
  lines.forEach((lineText, i) => {
    const y = rect.y + 62 + i * 30;
    fillCircle(ctx, rect.x + 28, y - 4, 4, i === 0 ? COLORS.green : i === 1 ? COLORS.cyan : i === 2 ? COLORS.red : COLORS.gold);
    text(ctx, lineText, rect.x + 44, y, 12.5, rgba('#d8dff6', 0.85), { weight: 500 });
  });
}

function drawControlsPanel(ctx, state) {
  const rect = UI.title.controls;
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 18, rgba('#131a34', 0.92));
  strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 18, rgba('#3b4878', 0.8), 1.5);
  text(ctx, 'CONTROLS', rect.x + 20, rect.y + 30, 13, COLORS.gold, { weight: 900, letterSpacing: 2 });
  const rows = [
    ['1  2  3', 'Choose scene'],
    ['Arrows / WASD', 'Move gold ring'],
    ['Enter / Space', 'Mark at ring'],
    ['H  hint    P  pause', 'R  restart'],
    ['M  mute    Esc  pause', 'Mouse  click'],
  ];
  rows.forEach((row, i) => {
    const y = rect.y + 50 + i * 18;
    text(ctx, row[0], rect.x + 20, y, 10.5, COLORS.cyan, { weight: 700 });
    text(ctx, row[1], rect.x + rect.w - 20, y, 10.5, COLORS.muted, { weight: 500, align: 'right' });
  });
  drawButton(ctx, state, UI.title.start, 'START GAME', false, true);
}

function drawPause(ctx, state, t) {
  drawPlay(ctx, state, t);
  ctx.fillStyle = 'rgba(5,7,16,0.74)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const rect = { x: 430, y: 210, w: 420, h: 390 };
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 30;
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 24, '#161d3b');
  ctx.restore();
  strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 24, COLORS.gold, 2.5);
  text(ctx, 'PAUSED', 640, 284, 38, COLORS.text, { weight: 900, align: 'center', letterSpacing: 2 });
  text(ctx, 'The market can wait a moment.', 640, 314, 12, COLORS.muted, { weight: 500, align: 'center' });
  const hints = [
    'Click a difference on either picture',
    'Arrows / WASD move the gold ring',
    'Enter or Space marks at the ring',
    'H hint  ·  R restart  ·  M mute',
  ];
  hints.forEach((hint, i) => {
    text(ctx, hint, 640, 348 + i * 20, 11, rgba('#c9d2f0', 0.75), { weight: 500, align: 'center' });
  });
  drawButton(ctx, state, UI.pause.resume, 'Resume', false, true);
  drawButton(ctx, state, UI.pause.restart, 'Restart Scene', false, false);
  drawButton(ctx, state, UI.pause.menu, 'Menu', false, false);
}

function drawWin(ctx, state, t) {
  const scene = currentScene(state);
  drawPlay(ctx, state, t);
  ctx.fillStyle = 'rgba(5,7,16,0.8)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const win = state.win ?? { stars: 3, time: 0, mistakes: 0, hintsUsed: 0, score: 0, timeBonus: 0, isLast: false };
  const rect = { x: 310, y: 128, w: 660, h: 524 };
  ctx.save();
  ctx.shadowColor = 'rgba(255,209,102,0.22)';
  ctx.shadowBlur = 40;
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 26, '#161d3b');
  ctx.restore();
  strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 26, COLORS.gold, 3);
  strokeRoundRect(ctx, rect.x + 5, rect.y + 5, rect.w - 10, rect.h - 10, 22, rgba('#ffd166', 0.18), 1.5);
  // sparkles
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * TAU + t * 0.2;
    const rr = 280 + (i % 3) * 26;
    drawSparkle(ctx, 640 + Math.cos(a) * rr, 380 + Math.sin(a) * rr * 0.62, 4 + (i % 3) * 2, i % 2 === 0 ? '#ffd166' : '#7fe8ff', 0.5);
  }
  text(ctx, win.isLast ? 'FINAL SCENE CLEARED' : 'SCENE CLEARED', 640, 190, 16, COLORS.green, { weight: 900, align: 'center', letterSpacing: 3 });
  text(ctx, scene.name, 640, 228, 34, COLORS.text, { weight: 900, align: 'center' });
  text(ctx, `${scene.difficulty}  ·  ${win.stars === 3 ? 'Flawless eye' : win.stars === 2 ? 'Sharp eye' : 'Good eye'}`, 640, 252, 11, COLORS.muted, {
    weight: 600,
    align: 'center',
    letterSpacing: 1,
  });

  // stars
  for (let i = 0; i < 3; i += 1) {
    const sx = 640 + (i - 1) * 76;
    const filled = i < win.stars;
    if (filled) glow(ctx, sx, 300, 46, COLORS.gold, 0.24);
    drawStar(ctx, sx, 300, 30, 13, 5, filled ? COLORS.gold : rgba('#3b4878', 0.55));
    if (filled) drawStar(ctx, sx - 4, 296, 16, 7, 5, '#fff3c4');
  }

  // stats
  const stats = [
    ['TIME', formatTime(win.time)],
    ['MISTAKES', String(win.mistakes)],
    ['HINTS USED', String(win.hintsUsed)],
    ['TIME BONUS', `+${formatScore(win.timeBonus)}`],
  ];
  stats.forEach((row, i) => {
    const x = 388 + (i % 2) * 288;
    const y = 352 + Math.floor(i / 2) * 46;
    text(ctx, row[0], x, y, 9, COLORS.muted, { weight: 800, letterSpacing: 1.4 });
    text(ctx, row[1], x, y + 22, 20, i === 3 ? COLORS.green : COLORS.text, { weight: 800 });
  });
  // score
  fillRoundRect(ctx, 388, 438, 504, 56, 14, rgba('#ffd166', 0.09));
  strokeRoundRect(ctx, 388, 438, 504, 56, 14, rgba('#ffd166', 0.3), 1.5);
  text(ctx, 'TOTAL SCORE', 408, 472, 11, COLORS.gold, { weight: 900, letterSpacing: 1.6 });
  text(ctx, formatScore(win.score), 872, 480, 34, COLORS.gold, { weight: 900, align: 'right' });

  const nextLabel = win.isLast ? 'Champion' : 'Next Scene';
  drawButton(ctx, state, UI.win.next, nextLabel, false, true);
  drawButton(ctx, state, UI.win.replay, 'Replay', false, false);
  drawButton(ctx, state, UI.win.menu, 'Menu', false, false);
  const best = state.bests[scene.id];
  text(ctx, best ? `Best time ${formatTime(best.bestTime)}  ·  saved in this browser` : 'Best time saved in this browser', 640, 636, 10, rgba('#c9d2f0', 0.55), {
    weight: 500,
    align: 'center',
  });
}

function drawChampion(ctx, state, t) {
  drawBackground(ctx);
  const scene = currentScene(state);
  // a dim, blurred-feeling market behind the panel
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.save();
  ctx.scale(1.28, 1.28);
  scene.paint(ctx, scene.changedSet, t * 0.3);
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = 'rgba(5,7,16,0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * TAU + t * 0.15;
    const rr = 300 + (i % 4) * 34;
    drawSparkle(ctx, 640 + Math.cos(a) * rr, 420 + Math.sin(a) * rr * 0.55, 3 + (i % 3) * 2, i % 2 === 0 ? '#ffd166' : '#7fe8ff', 0.45);
  }
  const totals = championTotals(state);
  const rect = { x: 260, y: 120, w: 760, h: 560 };
  ctx.save();
  ctx.shadowColor = 'rgba(255,209,102,0.25)';
  ctx.shadowBlur = 46;
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 28, '#161d3b');
  ctx.restore();
  strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 28, COLORS.gold, 3);
  strokeRoundRect(ctx, rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, 23, rgba('#ffd166', 0.18), 1.5);
  text(ctx, 'NIGHT MARKET CHAMPION', 640, 186, 34, COLORS.gold, { weight: 900, align: 'center', letterSpacing: 1 });
  text(ctx, 'Three scenes, seven differences each — your run at a glance.', 640, 214, 12, COLORS.muted, { weight: 500, align: 'center' });
  // trophy
  drawTrophy(ctx, 640, 264, 1);
  // totals
  text(ctx, 'TOTAL SCORE', 320, 326, 10, COLORS.muted, { weight: 800, letterSpacing: 1.5 });
  text(ctx, formatScore(totals.score), 320, 362, 34, COLORS.gold, { weight: 900 });
  text(ctx, 'TOTAL TIME', 610, 326, 10, COLORS.muted, { weight: 800, letterSpacing: 1.5 });
  text(ctx, formatTime(totals.time), 610, 362, 34, COLORS.cyan, { weight: 900 });
  text(ctx, 'STARS', 860, 326, 10, COLORS.muted, { weight: 800, letterSpacing: 1.5 });
  text(ctx, `${totals.stars} / 9`, 860, 362, 34, COLORS.green, { weight: 900 });

  // per-scene rows
  for (let i = 0; i < 3; i += 1) {
    const result = totals.results?.[i];
    const rowY = 402 + i * 50;
    fillRoundRect(ctx, 310, rowY, 660, 42, 10, rgba('#1d2752', 0.7));
    text(ctx, ['Lantern Row', 'Platform Nine', 'The Glass Tunnel'][i], 328, rowY + 27, 14, COLORS.text, { weight: 700 });
    if (result) {
      for (let s = 0; s < 3; s += 1) {
        drawStar(ctx, 610 + s * 22, rowY + 21, 8, 3.8, 5, s < result.stars ? COLORS.gold : rgba('#3b4878', 0.6));
      }
      text(ctx, formatTime(result.time), 760, rowY + 27, 14, COLORS.cyan, { weight: 700 });
      text(ctx, formatScore(result.score), 940, rowY + 27, 14, COLORS.gold, { weight: 800, align: 'right' });
    } else {
      text(ctx, 'not completed', 760, rowY + 27, 11, COLORS.muted, { weight: 500 });
    }
  }
  drawButton(ctx, state, UI.champion.replay, 'Replay All', false, true);
  drawButton(ctx, state, UI.champion.menu, 'Menu', false, false);
}

function drawTrophy(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  glow(ctx, 0, 0, 54, '#ffd166', 0.24);
  const g = ctx.createLinearGradient(-26, -40, 26, 30);
  g.addColorStop(0, '#fff3c4');
  g.addColorStop(0.5, '#ffd166');
  g.addColorStop(1, '#e8a93b');
  ctx.beginPath();
  ctx.moveTo(-26, -34);
  ctx.lineTo(26, -34);
  ctx.quadraticCurveTo(22, 8, 0, 18);
  ctx.quadraticCurveTo(-22, 8, -26, -34);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  strokeCircle(ctx, -28, -18, 14, '#ffd166', 4);
  strokeCircle(ctx, 28, -18, 14, '#ffd166', 4);
  fillRoundRect(ctx, -5, 18, 10, 18, 3, '#e8a93b');
  fillRoundRect(ctx, -22, 34, 44, 8, 4, '#e8a93b');
  drawStar(ctx, 0, -14, 12, 5, 5, '#fff3c4');
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let dpr = 1;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(VIEW.width * dpr);
    canvas.height = Math.round(VIEW.height * dpr);
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.style.width = `${VIEW.width * scale}px`;
    canvas.style.height = `${VIEW.height * scale}px`;
    canvas.style.left = `${(window.innerWidth - VIEW.width * scale) / 2}px`;
    canvas.style.top = `${(window.innerHeight - VIEW.height * scale) / 2}px`;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW.width,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * VIEW.height,
      inside: clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom,
    };
  }

  function draw(state) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    const t = state.animTime;
    if (state.screen === SCREEN.title) drawTitle(ctx, state, t);
    else if (state.screen === SCREEN.play) drawPlay(ctx, state, t);
    else if (state.screen === SCREEN.paused) drawPause(ctx, state, t);
    else if (state.screen === SCREEN.win) drawWin(ctx, state, t);
    else if (state.screen === SCREEN.champion) drawChampion(ctx, state, t);
    else drawTitle(ctx, state, t);
  }

  return { resize, toLogical, draw };
}
