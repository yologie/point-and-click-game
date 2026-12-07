// shots.js — deterministic `?shot=` states for screenshots. Each state is
// reachable by code alone (no manual clicking), so the screenshots are
// reproducible: shot=1 opening, shot=2 talking to Bram, shot=3 chest open
// with the Oil Can in inventory, shot=4 lamp lit with the win line.
// In shot mode the clock is frozen, so stars, rain and the beam never move
// between runs. main.js sets window.__shotReady after the first frame.

import { HOTSPOTS, LINES } from './config.js';
import { addItem } from './world.js';
import { say } from './dialogue.js';

export function shotFromUrl() {
  try {
    const n = Number(new URLSearchParams(window.location.search).get('shot'));
    return Number.isInteger(n) && n >= 1 && n <= 4 ? n : 0;
  } catch {
    return 0;
  }
}

function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

export function applyShot(world, dialogue, input, n) {
  // Every shot starts from the same fresh night.
  world.time = 0;
  if (n === 1) {
    // Opening: dark lamp, Bram dozing, Wren by the lamp.
    world.wren.x = 560;
    world.wren.dir = 1;
    world.time = 2.0;
    say(dialogue, LINES.opening);
    input.hovered = hotspotById('lamp');
  } else if (n === 2) {
    // Talking to Bram: he is awake, Wren stands by his chair.
    world.talkedBram = true;
    world.bramAwake = true;
    world.wren.x = 385;
    world.wren.dir = -1;
    world.time = 3.0;
    say(dialogue, LINES.bramFirst);
    input.hovered = hotspotById('bram');
  } else if (n === 3) {
    // Chest open, Oil Can in the inventory, Wren beside the chest.
    world.talkedBram = true;
    world.bramAwake = true;
    world.chestUnlocked = true;
    world.hasOilCan = true;
    addItem(world, 'oilcan');
    world.wren.x = 845;
    world.wren.dir = 1;
    world.time = 4.0;
    say(dialogue, LINES.chestTakeOil);
    input.hovered = hotspotById('chest');
  } else if (n === 4) {
    // Lamp lit: the beam sweeps, dawn breaks, the win line shows.
    world.talkedBram = true;
    world.bramAwake = true;
    world.chestUnlocked = true;
    world.hasOilCan = true;
    addItem(world, 'oilcan');
    world.lampOiled = true;
    world.lampLit = true;
    world.won = true;
    world.winTime = 0;
    world.wren.x = 560;
    world.wren.dir = 1;
    world.time = 6.0;
    say(dialogue, LINES.lampLit);
    input.hovered = hotspotById('lamp');
  }
  return n !== 0;
}
