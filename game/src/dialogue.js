// dialogue.js — the dialogue box: a line queue, word wrap, and the box
// itself painted at the bottom of the canvas. One line shows at a time;
// a click advances to the next queued line.

import { DIALOGUE_BOX, LINES } from './config.js';

export function createDialogue() {
  return { queue: [], current: null };
}

// Show lines now, replacing anything waiting. The first line shows at once.
export function say(dialogue, lines) {
  dialogue.queue = lines.slice();
  dialogue.current = dialogue.queue.shift() || null;
}

// True while a line is on screen or more are waiting.
export function isTalking(dialogue) {
  return dialogue.current !== null || dialogue.queue.length > 0;
}

// Advance to the next queued line. Returns true when a line was showing.
export function advance(dialogue) {
  if (!isTalking(dialogue)) return false;
  dialogue.current = dialogue.queue.shift() || null;
  return true;
}

// Split text into lines that fit maxWidth at the canvas font.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width <= maxWidth || line === '') {
      line = test;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 3);
}

// Paint the dialogue box. When nothing is queued, show a quiet hint line
// so the box is never empty in a screenshot.
export function drawDialogueBox(ctx, dialogue, world) {
  const box = DIALOGUE_BOX;
  ctx.save();
  // Panel: dark parchment with a brass edge.
  ctx.fillStyle = '#171208';
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 220, 140, 0.06)';
  roundRect(ctx, box.x + 4, box.y + 4, box.w - 8, box.h - 8, 8);
  ctx.fill();

  let speaker = '';
  let text = '';
  if (dialogue.current) {
    speaker = dialogue.current.speaker;
    text = dialogue.current.text;
  } else if (world.won) {
    speaker = 'Wren';
    text = LINES.winBanner;
  } else if (!world.talkedBram) {
    speaker = '';
    text = 'Click Bram, the chest, or the lamp — and mind the storm outside.';
  } else if (world.lampLit) {
    speaker = 'Wren';
    text = LINES.winBanner;
  } else {
    speaker = '';
    text = 'Click a hotspot to walk over and use it. Click an inventory item first to use it on something.';
  }

  const textX = box.x + 18;
  let textY = box.y + 24;
  if (speaker !== '') {
    ctx.fillStyle = '#e8b820';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`${speaker}:`, textX, box.y + 22);
    textY = box.y + 44;
  }
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, text, box.w - 36);
  lines.forEach((line, i) => {
    ctx.fillText(line, textX, textY + i * 19);
  });
  // A small "more" mark while lines wait behind this one.
  if (dialogue.queue.length > 0) {
    ctx.fillStyle = '#e8b820';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼ click', box.x + box.w - 14, box.y + box.h - 10);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
