// input.js — mouse clicks, hover detection, cursor change and the verb
// label ("Look at lamp", "Talk to Bram", ...). Click a hotspot and Wren
// walks over first, then the action runs at once. Click an inventory item
// to select it, then click a hotspot to use it there.

import { CANVAS_W, CANVAS_H, INVENTORY_BAR, hotspotAt } from './config.js';
import { doAction, selectItem, walkTo, updateWalk } from './world.js';
import { advance, isTalking, say } from './dialogue.js';
import { play } from './audio.js';

export function createInput(canvas, world, dialogue) {
  const input = {
    mouse: { x: -1, y: -1, inside: false },
    hovered: null,
    hoverLabel: '',
  };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function inventorySlotAt(x, y) {
    const bar = INVENTORY_BAR;
    if (y < bar.y || y > bar.y + bar.h) return -1;
    for (let i = 0; i < world.inventory.length; i++) {
      // Same geometry as drawInventory: slots start past the INVENTORY label.
      const slotX = bar.x + 108 + i * 108;
      if (x >= slotX && x <= slotX + 100) return i;
    }
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGameCoords(event);
    input.mouse = { x: p.x, y: p.y, inside: true };
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0) {
      input.hovered = null;
      input.hoverLabel = world.inventory[slot] === 'key' ? 'Brass Key — opens the sea-chest'
        : world.inventory[slot] === 'flint' ? 'Flint Striker — sparks the lamp wick'
        : world.inventory[slot] === 'oilcan' ? 'Oil Can — for the lamp'
        : "Bram's Pipe — the old man lost it";
      canvas.style.cursor = 'pointer';
      return;
    }
    const hot = hotspotAt(p.x, p.y);
    input.hovered = hot;
    if (hot) {
      input.hoverLabel = hot.verb(world);
      canvas.style.cursor = 'pointer';
    } else {
      input.hoverLabel = '';
      canvas.style.cursor = world.selected ? 'crosshair' : 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    input.mouse.inside = false;
    input.hovered = null;
    input.hoverLabel = '';
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = toGameCoords(event);
    // A line on screen eats the click first: it advances the dialogue.
    if (isTalking(dialogue)) {
      advance(dialogue);
      play('click');
      return;
    }
    // Inventory strip: select (or deselect) an item.
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0) {
      selectItem(world, world.inventory[slot]);
      play('click');
      return;
    }
    // A hotspot: Wren walks over, then the action runs on arrival.
    const hot = hotspotAt(p.x, p.y);
    if (hot) {
      const used = world.selected;
      world.selected = null;
      walkTo(world, hot.standX, { hotspotId: hot.id, usedItem: used });
      play('walk');
      return;
    }
    // Bare floor: just walk there.
    walkTo(world, Math.max(90, Math.min(CANVAS_W - 90, p.x)), null);
    play('walk');
  });

  // R restarts the night; M mutes; Escape drops the selected item.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'r' || event.key === 'R') {
      const fresh = window.__lighthouseReset;
      if (typeof fresh === 'function') fresh();
    } else if (event.key === 'm' || event.key === 'M') {
      import('./audio.js').then((a) => a.toggleMute());
    } else if (event.key === 'Escape') {
      world.selected = null;
    }
  });

  return input;
}

// Called every frame by main.js: when Wren arrives, run the pending action.
export function updateInput(world, dialogue, dt) {
  if (updateWalk(world, dt)) {
    const pending = world.wren.pending;
    world.wren.pending = null;
    if (pending) {
      const result = doAction(world, pending.hotspotId, pending.usedItem);
      say(dialogue, result.lines);
      play(result.sound);
    }
  }
}
