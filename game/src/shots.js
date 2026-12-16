// Deterministic screenshot states. Nothing here uses Math.random or the real clock: every
// ?shot=N lands on exactly the same rich frame, which is what makes the cover repeatable.

import { HINTS_PER_SCENE, SCREEN } from './config.js';
import { SCENES } from './state.js';

function clearState(state) {
  state.popups = [];
  state.wrongs = [];
  state.hint = null;
  state.combo = 0;
  state.lastFindTime = -999;
  state.flash = 0;
  state.win = null;
  state.pointer = { x: 0, y: 0, inside: false };
  state.hover = null;
  state.sessionResults = [null, null, null];
  state.bests = {};
  state.shotMode = true;
}

function setFound(state, scene, ids) {
  state.found = new Set(ids);
  state.hintsUsed = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.mistakes = 0;
}

function foundIds(scene, count) {
  return scene.differences.slice(0, count).map((diff) => diff.id);
}

export function stageShot(name, state) {
  clearState(state);
  state.animTime = 4.6;

  if (name === '1' || name === 'market') {
    const scene = SCENES[0];
    state.screen = SCREEN.play;
    state.sceneIndex = 0;
    state.selectedScene = 0;
    setFound(state, scene, foundIds(scene, 3));
    state.time = 72;
    state.score = 1240;
    state.mistakes = 1;
    state.hintsUsed = 1;
    state.hintsLeft = 2;
    state.combo = 1;
    state.cursor = { x: 0.50, y: 0.52 };
    state.popups = [
      {
        text: '+100',
        x: scene.differences[0].x,
        y: scene.differences[0].y,
        age: 0.32,
        life: 1.3,
        color: '#5df08a',
        side: 'left',
      },
    ];
    state.animTime = 4.6;
    return state;
  }

  if (name === '2' || name === 'station') {
    const scene = SCENES[1];
    state.screen = SCREEN.play;
    state.sceneIndex = 1;
    state.selectedScene = 1;
    setFound(state, scene, foundIds(scene, 4));
    state.time = 128;
    state.score = 1680;
    state.mistakes = 2;
    state.hintsUsed = 1;
    state.hintsLeft = 2;
    state.combo = 2;
    state.cursor = { x: 0.52, y: 0.62 };
    state.popups = [
      {
        text: '+125',
        x: scene.differences[2].x,
        y: scene.differences[2].y,
        age: 0.28,
        life: 1.3,
        color: '#5df08a',
        side: 'right',
      },
    ];
    state.animTime = 6.2;
    return state;
  }

  if (name === '3' || name === 'aquarium') {
    const scene = SCENES[2];
    state.screen = SCREEN.play;
    state.sceneIndex = 2;
    state.selectedScene = 2;
    setFound(state, scene, foundIds(scene, 2));
    state.time = 186;
    state.score = 1040;
    state.mistakes = 3;
    state.hintsUsed = 1;
    state.hintsLeft = 2;
    state.combo = 0;
    state.cursor = { x: 0.46, y: 0.58 };
    state.hint = { id: scene.differences[3].id, age: 0.8, life: 2.8 };
    state.popups = [];
    state.animTime = 7.4;
    return state;
  }

  // shot 4: Lantern Row win screen over the dimmed scene
  const scene = SCENES[0];
  state.screen = SCREEN.win;
  state.sceneIndex = 0;
  state.selectedScene = 0;
  state.found = new Set(scene.differences.map((diff) => diff.id));
  state.time = 72;
  state.score = 1680;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.cursor = { x: 0.5, y: 0.5 };
  state.win = {
    sceneId: scene.id,
    sceneIndex: 0,
    time: 72,
    mistakes: 0,
    hintsUsed: 0,
    stars: 3,
    score: 1680,
    timeBonus: 204,
    isLast: false,
  };
  state.bests = { [scene.id]: { bestTime: 72, stars: 3, bestScore: 1680 } };
  state.sessionResults[0] = {
    sceneId: scene.id,
    time: 72,
    stars: 3,
    score: 1680,
    mistakes: 0,
    hintsUsed: 0,
  };
  state.animTime = 5.5;
  return state;
}
