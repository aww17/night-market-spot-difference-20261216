// Game state and rules: timer, score, combo, hints, mistakes, found differences, win stars and
// localStorage bests. The renderer reads this object; the input layer calls the mutators.

import {
  COLORS,
  DIFF_COUNT,
  HINTS_PER_SCENE,
  SCORE,
  SCENE_H,
  SCENE_W,
  SCREEN,
  STAR_RULES,
  STORAGE_KEY,
} from './config.js';
import { market } from './scenes-market.js';
import { station } from './scenes-station.js';
import { aquarium } from './scenes-aquarium.js';

export const SCENES = [market, station, aquarium];

for (const scene of SCENES) {
  scene.changedSet = new Set(scene.differences.map((d) => d.id));
}

export const EMPTY_CHANGES = new Set();

export function loadBests() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const clean = {};
    for (const scene of SCENES) {
      const item = parsed[scene.id];
      if (item && Number.isFinite(item.bestTime) && Number.isFinite(item.stars)) {
        clean[scene.id] = {
          bestTime: Math.max(0, item.bestTime),
          stars: Math.max(1, Math.min(3, Math.round(item.stars))),
          bestScore: Number.isFinite(item.bestScore) ? item.bestScore : 0,
        };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveBests(bests) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bests));
  } catch {
    // Storage may be disabled; the bests then last for this visit.
  }
}

export function createState() {
  return {
    screen: SCREEN.title,
    sceneIndex: 0,
    selectedScene: 0,
    time: 0,
    score: 0,
    mistakes: 0,
    hintsUsed: 0,
    hintsLeft: HINTS_PER_SCENE,
    found: new Set(),
    combo: 0,
    lastFindTime: -999,
    popups: [],
    wrongs: [],
    hint: null,
    cursor: { x: 0.5, y: 0.5 },
    pointer: { x: 0, y: 0, inside: false },
    bests: loadBests(),
    sessionResults: [null, null, null],
    win: null,
    muted: false,
    animTime: 0,
    flash: 0,
    hover: null,
    shotMode: false,
  };
}

export function currentScene(state) {
  return SCENES[state.sceneIndex] ?? SCENES[0];
}

export function remaining(state) {
  return Math.max(0, DIFF_COUNT - state.found.size);
}

export function startScene(state, index) {
  const safe = Math.max(0, Math.min(SCENES.length - 1, index | 0));
  state.sceneIndex = safe;
  state.selectedScene = safe;
  state.screen = SCREEN.play;
  state.time = 0;
  state.score = 0;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.found = new Set();
  state.combo = 0;
  state.lastFindTime = -999;
  state.popups = [];
  state.wrongs = [];
  state.hint = null;
  state.win = null;
  state.cursor = { x: 0.5, y: 0.5 };
  state.animTime = 0;
  state.flash = 0;
}

export function startNextScene(state) {
  if (state.sceneIndex < SCENES.length - 1) startScene(state, state.sceneIndex + 1);
  else startScene(state, 0);
}

export function tick(state, dt) {
  state.animTime += dt;
  if (state.screen !== SCREEN.play) return;
  state.time += dt;
  state.flash = Math.max(0, state.flash - dt * 3);
  for (const popup of state.popups) popup.age += dt;
  state.popups = state.popups.filter((p) => p.age < (p.life ?? 1.2));
  for (const wrong of state.wrongs) wrong.age += dt;
  state.wrongs = state.wrongs.filter((w) => w.age < (w.life ?? 0.7));
  if (state.hint) {
    state.hint.age += dt;
    if (state.hint.age > (state.hint.life ?? 2.6)) state.hint = null;
  }
  if (state.combo > 0 && state.time - state.lastFindTime > SCORE.comboWindow) state.combo = 0;
}

/** The difference under a normalized panel position, or null. */
export function hitDifference(scene, u, v) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of scene.differences) {
    const dx = (u - diff.x) * SCENE_W;
    const dy = (v - diff.y) * SCENE_H;
    const radius = diff.r * SCENE_W;
    const distance = dx * dx + dy * dy;
    if (distance <= radius * radius && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

export function registerFind(state, scene, diff, side) {
  if (!diff || state.found.has(diff.id)) return 0;
  state.found.add(diff.id);
  const chained = state.combo > 0 && state.time - state.lastFindTime <= SCORE.comboWindow;
  state.combo = chained ? state.combo + 1 : 1;
  state.lastFindTime = state.time;
  const bonus = Math.min(SCORE.comboMax, (state.combo - 1) * SCORE.comboStep);
  const gain = SCORE.find + bonus;
  state.score += gain;
  state.flash = 0.3;
  state.popups.push({
    text: `+${gain}`,
    x: diff.x,
    y: diff.y,
    age: 0,
    life: 1.3,
    color: COLORS.green,
    side: side ?? 'both',
  });
  if (state.found.size >= DIFF_COUNT) winScene(state, scene);
  return gain;
}

export function registerWrong(state, u, v, side) {
  state.mistakes += 1;
  state.score = Math.max(0, state.score - SCORE.wrong);
  state.time += SCORE.wrongSeconds;
  state.combo = 0;
  state.lastFindTime = -999;
  state.flash = 0.18;
  state.wrongs.push({ x: u, y: v, age: 0, life: 0.75, side: side ?? 'both' });
  state.popups.push({
    text: `-${SCORE.wrongSeconds}s`,
    x: u,
    y: v,
    age: 0,
    life: 1.1,
    color: COLORS.red,
    side: side ?? 'both',
  });
}

export function useHint(state, scene) {
  if (state.hintsLeft <= 0) return null;
  const unfound = scene.differences.filter((diff) => !state.found.has(diff.id));
  if (unfound.length === 0) return null;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - SCORE.hint);
  const diff = unfound[state.hintsUsed % unfound.length];
  state.hint = { id: diff.id, age: 0, life: 2.8 };
  state.popups.push({
    text: 'HINT',
    x: diff.x,
    y: diff.y,
    age: 0,
    life: 1.1,
    color: COLORS.gold,
    side: 'both',
  });
  return diff;
}

export function starsFor(scene, time, mistakes, hintsUsed) {
  let stars = 3;
  if (time > scene.par) stars -= 1;
  if (time > scene.par * STAR_RULES.slowScale) stars -= 1;
  if (mistakes + hintsUsed * 2 >= STAR_RULES.mistakesAndHints) stars -= 1;
  return Math.max(1, Math.min(3, stars));
}

export function winScene(state, scene) {
  const time = state.time;
  const stars = starsFor(scene, time, state.mistakes, state.hintsUsed);
  const timeBonus = Math.max(0, Math.round((scene.par * 1.5 - time) * 3));
  state.score += timeBonus;
  state.win = {
    sceneId: scene.id,
    sceneIndex: state.sceneIndex,
    time,
    mistakes: state.mistakes,
    hintsUsed: state.hintsUsed,
    stars,
    score: state.score,
    timeBonus,
    isLast: state.sceneIndex === SCENES.length - 1,
  };
  state.screen = SCREEN.win;
  state.sessionResults[state.sceneIndex] = {
    sceneId: scene.id,
    time,
    stars,
    score: state.score,
    mistakes: state.mistakes,
    hintsUsed: state.hintsUsed,
  };
  const previous = state.bests[scene.id];
  state.bests[scene.id] = {
    bestTime: previous ? Math.min(previous.bestTime, time) : time,
    stars: previous ? Math.max(previous.stars, stars) : stars,
    bestScore: previous ? Math.max(previous.bestScore, state.score) : state.score,
  };
  saveBests(state.bests);
}

export function championTotals(state) {
  const results = state.sessionResults.filter(Boolean);
  return {
    scenes: results.length,
    score: results.reduce((sum, r) => sum + r.score, 0),
    time: results.reduce((sum, r) => sum + r.time, 0),
    stars: results.reduce((sum, r) => sum + r.stars, 0),
    results: state.sessionResults,
  };
}

export function markAllFound(state) {
  const scene = currentScene(state);
  for (const diff of scene.differences) state.found.add(diff.id);
}
