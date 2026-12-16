// Shared layout rectangles. The renderer paints them and the input layer hit-tests the same
// numbers, so a button never looks different from where it is clickable.

import { BOTTOMBAR, PANEL, VIEW } from './config.js';
import { pointInRect } from './util.js';

export const CARD = { w: 340, h: 380, y: 150, xs: [100, 470, 840] };

export const UI = {
  title: {
    cards: CARD.xs.map((x) => ({ x, y: CARD.y, w: CARD.w, h: CARD.h })),
    start: { x: 910, y: 692, w: 250, h: 52 },
    help: { x: 100, y: 552, w: 760, h: 196 },
    controls: { x: 890, y: 552, w: 290, h: 196 },
  },
  play: {
    left: { x: PANEL.leftX, y: PANEL.y, w: PANEL.w, h: PANEL.h },
    right: { x: PANEL.rightX, y: PANEL.y, w: PANEL.w, h: PANEL.h },
    hint: { x: 800, y: BOTTOMBAR.y + 8, w: 110, h: 40 },
    pause: { x: 918, y: BOTTOMBAR.y + 8, w: 84, h: 40 },
    restart: { x: 1010, y: BOTTOMBAR.y + 8, w: 96, h: 40 },
    menu: { x: 1114, y: BOTTOMBAR.y + 8, w: 78, h: 40 },
    mute: { x: 1200, y: BOTTOMBAR.y + 8, w: 56, h: 40 },
  },
  pause: {
    resume: { x: 540, y: 430, w: 200, h: 50 },
    restart: { x: 540, y: 488, w: 200, h: 50 },
    menu: { x: 540, y: 546, w: 200, h: 50 },
  },
  win: {
    next: { x: 397, y: 566, w: 154, h: 50 },
    replay: { x: 563, y: 566, w: 154, h: 50 },
    menu: { x: 729, y: 566, w: 154, h: 50 },
  },
  champion: {
    replay: { x: 456, y: 584, w: 180, h: 52 },
    menu: { x: 650, y: 584, w: 174, h: 52 },
  },
};

export function hit(rect, pointer) {
  return pointer.inside && pointInRect(pointer.x, pointer.y, rect);
}

export function buttonAt(screen, x, y) {
  const groups = UI[screen];
  if (!groups) return null;
  for (const [name, rect] of Object.entries(groups)) {
    if (Array.isArray(rect)) {
      for (let i = 0; i < rect.length; i += 1) {
        if (pointInRect(x, y, rect[i])) return { name: `${name}${i}`, index: i, rect: rect[i] };
      }
    } else if (pointInRect(x, y, rect)) {
      return { name, index: -1, rect };
    }
  }
  return null;
}

export function panelAt(x, y) {
  if (pointInRect(x, y, UI.play.left)) return { side: 'left', rect: UI.play.left };
  if (pointInRect(x, y, UI.play.right)) return { side: 'right', rect: UI.play.right };
  return null;
}

export const STAGE = { w: VIEW.width, h: VIEW.height };
