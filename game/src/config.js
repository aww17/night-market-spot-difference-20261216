// Every number that shapes the game lives here. The canvas is a fixed 1280x800 logical
// stage; the renderer scales it to the window, so no layout below depends on the display.

export const VIEW = { width: 1280, height: 800 };

export const TOPBAR = { h: 64 };
export const BOTTOMBAR = { y: 744, h: 56 };

/** The two near-identical pictures. Their aspect matches the 1000x1080 scene space. */
export const PANEL = {
  w: 590,
  h: 636,
  y: 86,
  leftX: 32,
  rightX: 658,
  radius: 20,
  labelY: 79,
};

export const SCENE_W = 1000;
export const SCENE_H = 1080;

export const DIFF_COUNT = 7;
export const HINTS_PER_SCENE = 3;

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
export const FONT_ROUND = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const COLORS = {
  ink: '#070913',
  deep: '#0b0e1f',
  night: '#111634',
  panel: '#161c38',
  panel2: '#1e264a',
  line: '#2d3866',
  text: '#f4f1e8',
  muted: '#97a1c4',
  gold: '#ffd166',
  goldDeep: '#e8a93b',
  green: '#5df08a',
  greenDeep: '#1f9d55',
  red: '#ff5d6c',
  redDeep: '#b32d3c',
  cyan: '#7fe8ff',
  cream: '#f7ead7',
};

export const SCORE = {
  find: 100,
  comboStep: 25,
  comboMax: 100,
  wrong: 10,
  hint: 25,
  wrongSeconds: 5,
  comboWindow: 5,
};

export const STORAGE_KEY = 'night-market.spot-diff.v1';

export const SCREEN = {
  title: 'title',
  play: 'play',
  paused: 'paused',
  win: 'win',
  champion: 'champion',
};

/** Star thresholds: par seconds for three stars, and a slower second band for two. */
export const STAR_RULES = {
  slowScale: 1.8,
  mistakesAndHints: 3,
};

export function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatScore(score) {
  return Math.max(0, Math.round(score)).toLocaleString('en-US');
}
