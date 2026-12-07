// main.js — game loop and wiring. Loads the canvas, builds the world,
// applies a ?shot= state when one is asked for, and runs the frame loop:
// walk, then paint. Sets window.__shotReady after the first painted frame
// so the screenshot driver knows the scene is settled.

import { CANVAS_W, CANVAS_H, LINES } from './config.js';
import { createWorld } from './world.js';
import { createDialogue, say } from './dialogue.js';
import { createInput, updateInput } from './input.js';
import { render } from './render.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let world = createWorld();
let dialogue = createDialogue();
const input = createInput(canvas, world, dialogue);

// R restarts the night from scratch (wired from input.js).
window.__lighthouseReset = () => {
  world = createWorld();
  dialogue = createDialogue();
  say(dialogue, LINES.opening);
  input.hovered = null;
  input.mouse = { x: -1, y: -1, inside: false };
};

const shot = shotFromUrl();
const shotMode = applyShot(world, dialogue, input, shot);
if (!shotMode) say(dialogue, LINES.opening);

// A small debug handle for playtests: state, flags and inventory.
window.__lighthouse = {
  get state() {
    return {
      talkedBram: world.talkedBram,
      gavePipe: world.gavePipe,
      foundPipe: world.foundPipe,
      chestUnlocked: world.chestUnlocked,
      hasOilCan: world.hasOilCan,
      lampOiled: world.lampOiled,
      lampLit: world.lampLit,
      won: world.won,
      inventory: [...world.inventory],
      wrenX: Math.round(world.wren.x),
      walking: world.wren.walking,
    };
  },
  reset: () => window.__lighthouseReset(),
  // The dialogue line currently on screen, for playtests.
  dialogueLine: () => (dialogue.current ? dialogue.current.text : ''),
};

let last = performance.now();
let frames = 0;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  // In shot mode the clock is frozen: stars, rain and the beam hold still
  // so every screenshot of a state is byte-stable. In play the clock runs.
  if (!shotMode) world.time += dt;
  updateInput(world, dialogue, dt);
  render(ctx, world, dialogue, input);
  frames++;
  if (frames === 1) window.__shotReady = true;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Keep the canvas exactly 1280x720 whatever the window does.
function fitCanvas() {
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
}
fitCanvas();
