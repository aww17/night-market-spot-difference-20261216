# The Night Market

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aww17/night-market-spot-difference-20261216/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aww17/night-market-spot-difference-20261216/reward.svg)

A hand-drawn spot-the-difference game set in a busy night market. Three scenes — **Lantern Row** (Easy), **Platform Nine** (Medium) and **The Glass Tunnel** (Hard) — each hide exactly seven object-level differences between two near-identical pictures. Find them all before the clock gets away from you.

[See the bounty on make.fun](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

## How to play

Two pictures are shown side by side: **ORIGINAL** and **CHANGED**. Click any difference on either picture. A green ring and check badge appear on both panels, the counter drops, and a score popup floats up. Find all seven to clear the scene.

- Wrong clicks shake the picture, add a mistake and a five-second time penalty.
- Fast consecutive finds build a combo and earn bonus points.
- Three hints per scene. A hint pulses a golden ring around one unfound difference, costs points and lowers your star rating.
- Stars reward speed, accuracy and independence. Best times and stars are saved in `localStorage` and shown on the scene cards.
- Clear all three scenes to reach the Night Market Champion screen with total score and total time.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Click a difference; hover shows a soft magnifier ring |
| Arrows / WASD | Move the gold cursor ring (mirrored on both panels) |
| Enter / Space | Mark at the cursor (or confirm on menus) |
| H | Hint |
| P / Esc | Pause and resume |
| R | Restart the current scene |
| M | Mute / unmute |
| 1 / 2 / 3 | Choose a scene on the title screen |

## Features

- Three densely illustrated canvas scenes with layered sky, stalls, architecture, props, reflections and foreground detail.
- One painter per scene draws both pictures; the right panel applies exactly seven object-level changes so everything else stays pixel-identical.
- Complete loop: title with scene cards and mini previews, play, pause, per-scene win screen, and a final champion screen.
- Instant-read HUD: large “Remaining” pill, found count, timer, score, mistakes, combo flame, progress dots and contextual hint text.
- Keyboard cursor, mouse hover ring, green found markers on both panels, red wrong-click ripple, floating score and penalty popups, hint pulse.
- Synthesised WebAudio chimes, thuds, sparkles and win arpeggio — no audio files and no network.
- Deterministic screenshots: `?shot=1` through `?shot=4` stage fixed mid-game and win states. `?seed=N` sets a deterministic decorative animation phase.
- Static files only under `game/`; no external assets, fonts, libraries or package installs.

## Run locally

```sh
node serve.ts
# open http://localhost:8080
```

Build the submission output with:

```sh
mkdir -p /tmp/spot-out && MAKEFUN_OUTPUT_DIR=/tmp/spot-out node main.ts
```

Screenshot routes are listed in `shots.json` (`1-market.jpg`, `2-station.jpg`, `3-aquarium.jpg`, `4-win.jpg`).

> Node 22.18+ runs `.ts` files directly. On older 22.x, add `--experimental-strip-types`.
