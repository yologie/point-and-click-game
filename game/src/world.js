// world.js — game state, flags and the puzzle logic. Bram remembers what
// you did: a metBram / gavePipe flag changes his later lines. The chain is:
// talk to Bram -> unlock the sea-chest with the Brass Key -> take the Oil
// Can -> oil the lamp -> strike the Flint Striker -> the lamp lights.

import { FLOOR_Y, LINES } from './config.js';

export function createWorld() {
  return {
    // Story flags.
    talkedBram: false,
    gavePipe: false,
    foundPipe: false,
    chestUnlocked: false,
    hasOilCan: false,
    lampOiled: false,
    lampLit: false,
    won: false,
    bramAwake: false,
    // Inventory: the Brass Key and the Flint Striker from the start.
    inventory: ['key', 'flint'],
    selected: null,
    // Wren's walk state.
    wren: { x: 560, y: FLOOR_Y, dir: 1, walking: false, targetX: 560, pending: null, bob: 0 },
    // Time in seconds; frozen in shot mode for deterministic screenshots.
    time: 0,
    winTime: 0,
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function addItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
}

export function removeItem(world, id) {
  world.inventory = world.inventory.filter((it) => it !== id);
  if (world.selected === id) world.selected = null;
}

export function selectItem(world, id) {
  world.selected = world.selected === id ? null : id;
}

// Start Wren walking toward a stand point; run the action when she arrives.
export function walkTo(world, standX, pending) {
  world.wren.targetX = standX;
  world.wren.pending = pending;
  world.wren.walking = true;
  world.wren.dir = standX >= world.wren.x ? 1 : -1;
}

// Advance the walk. Returns true the moment Wren arrives at her target.
export function updateWalk(world, dt) {
  const w = world.wren;
  if (!w.walking) return false;
  const speed = 270;
  const step = speed * dt;
  const dx = w.targetX - w.x;
  if (Math.abs(dx) <= step) {
    w.x = w.targetX;
    w.walking = false;
    w.bob = 0;
    return true;
  }
  w.x += Math.sign(dx) * step;
  w.dir = Math.sign(dx);
  w.bob += dt * 14;
  return false;
}

// ---- Puzzle actions -------------------------------------------------------
// doAction(world, hotspotId, usedItemId) runs the story beat for a hotspot
// (usedItemId is the selected inventory item, or null) and returns the
// dialogue lines to show plus the sound to play. Wrong uses always answer
// with story dialogue, never silence.

export function doAction(world, hotspotId, usedItem) {
  switch (hotspotId) {
    case 'bram': return actBram(world, usedItem);
    case 'chest': return actChest(world, usedItem);
    case 'lamp': return actLamp(world, usedItem);
    case 'rope': return actRope(world, usedItem);
    case 'window': return { lines: world.lampLit ? LINES.windowLit : LINES.windowStorm, sound: 'click' };
    case 'charts': return { lines: LINES.charts, sound: 'click' };
    case 'stove': return { lines: LINES.stove, sound: 'click' };
    default: return { lines: LINES.walkNowhere, sound: 'click' };
  }
}

function actBram(world, usedItem) {
  if (usedItem === 'pipe' && hasItem(world, 'pipe')) {
    removeItem(world, 'pipe');
    world.gavePipe = true;
    world.bramAwake = true;
    if (!world.talkedBram) world.talkedBram = true;
    return { lines: LINES.bramPipe, sound: 'chime' };
  }
  if (usedItem) return { lines: wrongUse(usedItem), sound: 'click' };
  world.bramAwake = true;
  if (!world.talkedBram) {
    world.talkedBram = true;
    return { lines: world.gavePipe ? LINES.bramFirstWarm : LINES.bramFirst, sound: 'chime' };
  }
  if (world.lampLit) return { lines: LINES.bramLit, sound: 'chime' };
  if (world.lampOiled) return { lines: LINES.bramAfterOil, sound: 'chime' };
  return { lines: LINES.bramReminder, sound: 'click' };
}

function actChest(world, usedItem) {
  if (usedItem && usedItem !== 'key') return { lines: wrongUse(usedItem), sound: 'click' };
  if (!world.chestUnlocked) {
    if (!hasItem(world, 'key')) return { lines: LINES.chestLocked, sound: 'click' };
    world.chestUnlocked = true;
    return { lines: LINES.chestLocked, sound: 'chime' };
  }
  if (!world.hasOilCan) {
    world.hasOilCan = true;
    addItem(world, 'oilcan');
    return { lines: LINES.chestTakeOil, sound: 'chime' };
  }
  return { lines: LINES.chestEmpty, sound: 'click' };
}

function actLamp(world, usedItem) {
  if (world.lampLit) return { lines: LINES.lampLitAgain, sound: 'click' };
  if (usedItem === 'oilcan' || usedItem === 'oil') {
    if (world.lampOiled) return { lines: LINES.lampAlreadyOiled, sound: 'click' };
    world.lampOiled = true;
    return { lines: LINES.lampOiled, sound: 'chime' };
  }
  if (usedItem === 'flint') {
    if (!world.lampOiled) return { lines: LINES.lampNoOil, sound: 'click' };
    return lightLamp(world);
  }
  if (usedItem) return { lines: wrongUse(usedItem), sound: 'click' };
  // No item selected: the smart default. Oil first, then strike.
  if (world.hasOilCan && !world.lampOiled) {
    world.lampOiled = true;
    return { lines: LINES.lampOiled, sound: 'chime' };
  }
  if (world.lampOiled) return lightLamp(world);
  if (!world.talkedBram) return { lines: LINES.lampDarkFirst, sound: 'click' };
  return { lines: LINES.lampDarkHint, sound: 'click' };
}

function actRope(world, usedItem) {
  if (usedItem) return { lines: wrongUse(usedItem), sound: 'click' };
  if (!world.foundPipe) {
    world.foundPipe = true;
    addItem(world, 'pipe');
    return { lines: LINES.ropeFoundPipe, sound: 'chime' };
  }
  return { lines: LINES.ropePlain, sound: 'click' };
}

function lightLamp(world) {
  world.lampLit = true;
  world.won = true;
  world.winTime = world.time;
  return { lines: LINES.lampLit, sound: 'win' };
}

function wrongUse(item) {
  if (item === 'key') return LINES.wrongKey;
  if (item === 'flint') return LINES.wrongFlint;
  if (item === 'oilcan') return LINES.wrongOil;
  if (item === 'pipe') return LINES.wrongPipe;
  return LINES.walkNowhere;
}
