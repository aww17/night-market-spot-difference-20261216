// Boot and the one loop. The title screen chooses a scene; play runs the spot-the-difference
// rules; pause, win and champion are overlays. ?shot=1..4 paints a fixed, rich state twice and
// sets window.__shotReady for the operator's screenshots. ?seed=N changes only the decorative
// animation phase, never the layout or the differences.

import { HINTS_PER_SCENE, SCREEN } from './config.js';
import { createAudio } from './audio.js';
import { createInput, ACTION } from './input.js';
import { createRenderer } from './render.js';
import {
  SCENES,
  championTotals,
  currentScene,
  hitDifference,
  registerFind,
  registerWrong,
  remaining,
  startNextScene,
  startScene,
  tick,
  useHint,
  createState,
} from './state.js';
import { stageShot } from './shots.js';
import { UI, panelAt } from './ui.js';
import { clamp, pointInRect } from './util.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 0;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas, renderer.toLogical);

state.seed = seed;
state.animTime = (Math.abs(seed) % 100) * 0.013;

function announce(message) {
  if (status) status.textContent = message;
}

function resize() {
  renderer.resize();
}

window.addEventListener('resize', resize);
resize();

function unlockAudio() {
  audio.unlock();
}
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

function goMenu() {
  state.screen = SCREEN.title;
  state.selectedScene = state.sceneIndex;
  state.win = null;
  state.hint = null;
  state.popups = [];
  state.wrongs = [];
  state.combo = 0;
  state.sessionResults = [null, null, null];
  announce('The Night Market. Choose a scene with 1, 2 or 3 and press Enter.');
}

function startSelected() {
  startScene(state, state.selectedScene);
  audio.click();
  const scene = currentScene(state);
  announce(`${scene.name}, ${scene.difficulty}. Seven differences. ${HINTS_PER_SCENE} hints.`);
}

function toggleMute() {
  const muted = audio.toggle();
  state.muted = muted;
  announce(muted ? 'Sound muted.' : 'Sound on.');
}

function togglePause() {
  if (state.screen === SCREEN.play) {
    state.screen = SCREEN.paused;
    announce('Paused.');
    audio.click();
  } else if (state.screen === SCREEN.paused) {
    state.screen = SCREEN.play;
    announce('Playing.');
    audio.click();
  }
}

function restartScene() {
  if (state.screen === SCREEN.title || state.screen === SCREEN.champion) return;
  startScene(state, state.sceneIndex);
  audio.click();
  announce(`Restarted ${currentScene(state).name}.`);
}

function doHint() {
  if (state.screen !== SCREEN.play) return;
  const diff = useHint(state, currentScene(state));
  if (diff) {
    audio.sparkle();
    announce(`Hint: look near ${diff.label.toLowerCase()}. ${state.hintsLeft} hints left.`);
  } else {
    audio.click();
    announce(state.hintsLeft === 0 ? 'No hints left.' : 'Every difference is already found.');
  }
}

function markAt(u, v, side) {
  if (state.screen !== SCREEN.play) return;
  const scene = currentScene(state);
  const diff = hitDifference(scene, u, v);
  if (!diff) {
    registerWrong(state, u, v, side);
    audio.thud();
    announce(`Not quite. ${state.mistakes} mistakes. Five second penalty.`);
    return;
  }
  if (state.found.has(diff.id)) {
    audio.click();
    return;
  }
  const gain = registerFind(state, scene, diff, side);
  audio.chime();
  announce(`Found ${diff.label}. Plus ${gain}. ${remaining(state)} remaining.`);
  if (state.screen === SCREEN.win) {
    audio.win();
    announce(`${scene.name} cleared. Score ${state.win.score}.`);
  }
}

function showChampion() {
  state.screen = SCREEN.champion;
  const totals = championTotals(state);
  audio.win();
  announce(`Night Market Champion. Total score ${totals.score}. Total time ${Math.round(totals.time)} seconds.`);
}

function nextFromWin() {
  if (!state.win) return;
  if (state.win.isLast) showChampion();
  else {
    startNextScene(state);
    audio.click();
    announce(`${currentScene(state).name}. Seven differences.`);
  }
}

function replayCurrent() {
  startScene(state, state.sceneIndex);
  audio.click();
  announce(`Replaying ${currentScene(state).name}.`);
}

function replayAll() {
  state.sessionResults = [null, null, null];
  startScene(state, 0);
  audio.click();
  announce('Replaying all three scenes, starting with Lantern Row.');
}

function handleActions(actions) {
  if (actions & ACTION.MUTE) toggleMute();
  if (actions & ACTION.PAUSE) togglePause();
  if (actions & ACTION.RESTART) restartScene();
  if (actions & ACTION.HINT) doHint();

  if (state.screen === SCREEN.title) {
    if (actions & ACTION.SCENE_1) state.selectedScene = 0;
    if (actions & ACTION.SCENE_2) state.selectedScene = 1;
    if (actions & ACTION.SCENE_3) state.selectedScene = 2;
  }

  if (!(actions & ACTION.CONFIRM)) return;
  if (state.screen === SCREEN.title) startSelected();
  else if (state.screen === SCREEN.play) markAt(state.cursor.x, state.cursor.y, 'both');
  else if (state.screen === SCREEN.paused) {
    state.screen = SCREEN.play;
    announce('Playing.');
  } else if (state.screen === SCREEN.win) nextFromWin();
  else if (state.screen === SCREEN.champion) goMenu();
}

function handleClicks(clicks) {
  for (const click of clicks) {
    if (!click.inside) continue;
    if (state.screen === SCREEN.title) {
      const cardIndex = UI.title.cards.findIndex((rect) => pointInRect(click.x, click.y, rect));
      if (cardIndex >= 0) {
        state.selectedScene = cardIndex;
        audio.click();
        announce(`${SCENES[cardIndex].name}, ${SCENES[cardIndex].difficulty}. Press Enter or Start Game.`);
        continue;
      }
      if (pointInRect(click.x, click.y, UI.title.start)) {
        startSelected();
        continue;
      }
    } else if (state.screen === SCREEN.play) {
      if (pointInRect(click.x, click.y, UI.play.hint)) {
        doHint();
        continue;
      }
      if (pointInRect(click.x, click.y, UI.play.pause)) {
        togglePause();
        continue;
      }
      if (pointInRect(click.x, click.y, UI.play.restart)) {
        restartScene();
        continue;
      }
      if (pointInRect(click.x, click.y, UI.play.menu)) {
        goMenu();
        audio.click();
        continue;
      }
      if (pointInRect(click.x, click.y, UI.play.mute)) {
        toggleMute();
        continue;
      }
      const panel = panelAt(click.x, click.y);
      if (panel) {
        const u = clamp((click.x - panel.rect.x) / panel.rect.w, 0, 1);
        const v = clamp((click.y - panel.rect.y) / panel.rect.h, 0, 1);
        state.cursor = { x: u, y: v };
        markAt(u, v, panel.side);
      }
    } else if (state.screen === SCREEN.paused) {
      if (pointInRect(click.x, click.y, UI.pause.resume)) {
        state.screen = SCREEN.play;
        audio.click();
      } else if (pointInRect(click.x, click.y, UI.pause.restart)) {
        restartScene();
      } else if (pointInRect(click.x, click.y, UI.pause.menu)) {
        goMenu();
        audio.click();
      }
    } else if (state.screen === SCREEN.win) {
      if (pointInRect(click.x, click.y, UI.win.next)) {
        nextFromWin();
      } else if (pointInRect(click.x, click.y, UI.win.replay)) {
        replayCurrent();
      } else if (pointInRect(click.x, click.y, UI.win.menu)) {
        goMenu();
        audio.click();
      }
    } else if (state.screen === SCREEN.champion) {
      if (pointInRect(click.x, click.y, UI.champion.replay)) {
        replayAll();
      } else if (pointInRect(click.x, click.y, UI.champion.menu)) {
        goMenu();
        audio.click();
      }
    }
  }
}

function moveCursor(dt) {
  const direction = input.direction();
  if (direction.x === 0 && direction.y === 0) return;
  const speed = 0.52;
  state.cursor.x = clamp(state.cursor.x + direction.x * speed * dt, 0.02, 0.98);
  state.cursor.y = clamp(state.cursor.y + direction.y * speed * dt, 0.02, 0.98);
}

function updatePointer() {
  state.pointer = input.pointer();
  state.hover = null;
  if (state.screen === SCREEN.play && state.pointer.inside) {
    const panel = panelAt(state.pointer.x, state.pointer.y);
    if (panel) {
      state.hover = {
        side: panel.side,
        x: (state.pointer.x - panel.rect.x) / panel.rect.w,
        y: (state.pointer.y - panel.rect.y) / panel.rect.h,
      };
    }
  }
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  announce('The Night Market. Choose a scene with 1, 2 or 3 and press Enter.');

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    updatePointer();
    moveCursor(dt);
    handleActions(input.takeActions());
    handleClicks(input.takeClicks());
    tick(state, dt);
    renderer.draw(state);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
