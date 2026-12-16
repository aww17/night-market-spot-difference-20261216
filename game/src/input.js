// Keyboard and pointer input. Held keys steer the gold ring; one-shot presses become ACTION_*
// flags taken once per frame; pointer clicks are queued with logical stage coordinates.

export const ACTION = {
  CONFIRM: 1 << 0,
  PAUSE: 1 << 1,
  HINT: 1 << 2,
  RESTART: 1 << 3,
  MUTE: 1 << 4,
  SCENE_1: 1 << 5,
  SCENE_2: 1 << 6,
  SCENE_3: 1 << 7,
};

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const CONFIRM = new Set(['Enter', 'Space', 'NumpadEnter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const SCENE_KEYS = new Map([
  ['Digit1', ACTION.SCENE_1],
  ['Numpad1', ACTION.SCENE_1],
  ['Digit2', ACTION.SCENE_2],
  ['Numpad2', ACTION.SCENE_2],
  ['Digit3', ACTION.SCENE_3],
  ['Numpad3', ACTION.SCENE_3],
]);

export function createInput(canvas, toLogical) {
  const held = { left: false, right: false, up: false, down: false };
  let actions = 0;
  let clicks = [];
  let pointer = { x: 0, y: 0, inside: false };
  let lastPointerMove = 0;

  function setPointer(event) {
    const p = toLogical(event.clientX, event.clientY);
    pointer = p;
    lastPointerMove = performance.now();
  }

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (LEFT.has(code)) held.left = true;
    else if (RIGHT.has(code)) held.right = true;
    else if (UP.has(code)) held.up = true;
    else if (DOWN.has(code)) held.down = true;
    else if (CONFIRM.has(code)) {
      if (!event.repeat) actions |= ACTION.CONFIRM;
    } else if (PAUSE.has(code)) {
      if (!event.repeat) actions |= ACTION.PAUSE;
    } else if (code === 'KeyH') {
      if (!event.repeat) actions |= ACTION.HINT;
    } else if (code === 'KeyR') {
      if (!event.repeat) actions |= ACTION.RESTART;
    } else if (code === 'KeyM') {
      if (!event.repeat) actions |= ACTION.MUTE;
    } else if (SCENE_KEYS.has(code)) {
      if (!event.repeat) actions |= SCENE_KEYS.get(code);
    } else {
      return;
    }
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    const code = event.code;
    if (LEFT.has(code)) held.left = false;
    else if (RIGHT.has(code)) held.right = false;
    else if (UP.has(code)) held.up = false;
    else if (DOWN.has(code)) held.down = false;
  });

  window.addEventListener('blur', () => {
    held.left = false;
    held.right = false;
    held.up = false;
    held.down = false;
  });

  canvas.addEventListener('pointermove', (event) => {
    setPointer(event);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = { x: pointer.x, y: pointer.y, inside: false };
  });
  canvas.addEventListener('pointerdown', (event) => {
    setPointer(event);
    clicks.push({ x: pointer.x, y: pointer.y, inside: pointer.inside });
    event.preventDefault();
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    pointer() {
      return pointer;
    },
    pointerIdleMs() {
      return performance.now() - lastPointerMove;
    },
    direction() {
      return {
        x: (held.right ? 1 : 0) - (held.left ? 1 : 0),
        y: (held.down ? 1 : 0) - (held.up ? 1 : 0),
      };
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
  };
}
