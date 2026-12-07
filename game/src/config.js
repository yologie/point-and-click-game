// config.js — constants, hotspot layout and every line of dialogue for
// "The Last Lighthouse". One job: the game's static data. Nothing here runs.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The floor line Wren walks along, and the two UI bands at the bottom.
export const FLOOR_Y = 540;
export const DIALOGUE_BOX = { x: 40, y: 566, w: 1200, h: 70 };
export const INVENTORY_BAR = { x: 40, y: 648, w: 1200, h: 60 };

// Where the lamp, Bram and the chest stand in the room.
export const LAMP_POS = { x: 640, y: 300 };
export const BRAM_POS = { x: 225, y: 430 };
export const CHEST_POS = { x: 1010, y: 470 };
export const STOVE_POS = { x: 330, y: 445 };
export const ROPE_POS = { x: 855, y: 512 };
export const WINDOW_R = { x: 985, y: 95, w: 175, h: 205 };
export const WINDOW_L = { x: 120, y: 95, w: 175, h: 205 };
export const CHARTS_RECT = { x: 415, y: 105, w: 120, h: 105 };

// Inventory items. Wren starts with the Brass Key and the Flint Striker.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from your pocket.' },
  flint: { id: 'flint', name: 'Flint Striker', blurb: 'Steel and flint. One good spark.' },
  oilcan: { id: 'oilcan', name: 'Oil Can', blurb: 'Heavy, and still half full.' },
  pipe: { id: 'pipe', name: "Bram's Pipe", blurb: 'Old briar, gone cold.' },
};

// Hotspots: id, shape, where Wren stands to use it, and the verb label
// shown on hover. The label is a function of the world so it can change
// ("Unlock chest" becomes "Take oil can" once the chest is open).
export const HOTSPOTS = [
  {
    id: 'lamp',
    shape: { kind: 'circle', x: LAMP_POS.x, y: LAMP_POS.y, r: 115 },
    standX: 640,
    verb: (w) => (w.lampLit ? 'Look at lamp' : w.lampOiled ? 'Strike the flint' : w.hasOilCan ? 'Oil the lamp' : 'Look at lamp'),
  },
  {
    id: 'bram',
    shape: { kind: 'circle', x: BRAM_POS.x, y: BRAM_POS.y, r: 95 },
    standX: 385,
    verb: (w) => (w.selected === 'pipe' ? 'Give pipe to Bram' : 'Talk to Bram'),
  },
  {
    id: 'chest',
    shape: { kind: 'circle', x: CHEST_POS.x, y: CHEST_POS.y, r: 88 },
    standX: 845,
    verb: (w) => (!w.chestUnlocked ? 'Unlock chest' : !w.hasOilCan ? 'Take oil can' : 'Look at chest'),
  },
  {
    id: 'rope',
    shape: { kind: 'circle', x: ROPE_POS.x, y: ROPE_POS.y, r: 48 },
    standX: 800,
    verb: (w) => (w.foundPipe ? 'Look at rope coil' : 'Search rope coil'),
  },
  {
    id: 'window',
    shape: { kind: 'rect', x: WINDOW_R.x, y: WINDOW_R.y, w: WINDOW_R.w, h: WINDOW_R.h },
    standX: 940,
    verb: () => 'Look out window',
  },
  {
    id: 'charts',
    shape: { kind: 'rect', x: CHARTS_RECT.x, y: CHARTS_RECT.y, w: CHARTS_RECT.w, h: CHARTS_RECT.h },
    standX: 475,
    verb: () => 'Look at charts',
  },
  {
    id: 'stove',
    shape: { kind: 'circle', x: STOVE_POS.x, y: STOVE_POS.y, r: 58 },
    standX: 430,
    verb: () => 'Look at stove',
  },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const s = h.shape;
    if (s.kind === 'circle') {
      const dx = x - s.x;
      const dy = y - s.y;
      if (dx * dx + dy * dy <= s.r * s.r) return h;
    } else if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      return h;
    }
  }
  return null;
}

// ---- Dialogue lines -------------------------------------------------------
// Every line the game can say, in one place. Speakers: Wren (the keeper),
// Bram (the retired keeper), and '' for plain narration.

export const LINES = {
  opening: [
    { speaker: 'Wren', text: "The lamp's gone dark, and the dawn tide's coming in. No light, no ships home." },
  ],
  lampDarkFirst: [
    { speaker: 'Wren', text: 'The great lamp, cold and dark. The wick is dry as old rope — it needs oil before any spark.' },
  ],
  lampDarkHint: [
    { speaker: 'Wren', text: 'Still dark. Bram said the oil can is in the sea-chest — and the chest takes my brass key.' },
  ],
  lampOiled: [
    { speaker: '', text: 'You pour the oil slow, the way Bram taught you. The wick drinks it in, dark and shining.' },
    { speaker: 'Wren', text: 'Oiled. Now — one good spark from the flint.' },
  ],
  lampAlreadyOiled: [
    { speaker: 'Wren', text: 'Already oiled. The wick is ready; it only wants the spark now.' },
  ],
  lampNoOil: [
    { speaker: 'Wren', text: 'No oil yet — the wick would just smoke. Oil first, then the flint.' },
  ],
  lampLit: [
    { speaker: '', text: 'The flint catches. The wick takes — and the great lamp wakes, gold spilling over the whole room.' },
    { speaker: 'Wren', text: 'The light is back. The tide can come.' },
  ],
  lampLitAgain: [
    { speaker: 'Wren', text: 'The lamp burns steady, turning its beam out over the black water. Dawn will find the ships.' },
  ],
  bramFirst: [
    { speaker: 'Bram', text: "Eh? Wren, girl — the lamp's out, is it? Then listen: a lamp drinks oil, and the can's in the sea-chest." },
    { speaker: 'Bram', text: 'Your brass key opens it. Oil the wick, then strike your flint. Mind you pour slow.' },
  ],
  bramFirstWarm: [
    { speaker: 'Bram', text: "My pipe! You found her. Ah, that's the stuff... Now listen close, girl — the lamp drinks oil." },
    { speaker: 'Bram', text: "The can's in the sea-chest, and your brass key opens it. Oil the wick slow, then strike the flint." },
  ],
  bramReminder: [
    { speaker: 'Bram', text: 'Oil can, sea-chest, brass key. Then oil, then flint. The sea does the rest, girl.' },
  ],
  bramAfterOil: [
    { speaker: 'Bram', text: 'Smell that? Oil on the wick. Strike your flint now, and mind your eyebrows.' },
  ],
  bramLit: [
    { speaker: 'Bram', text: "There she burns! Just like the old nights. You did your keeper's work tonight, Wren." },
  ],
  bramPipe: [
    { speaker: 'Bram', text: "My pipe! Where'd you find her — the rope coil? You're a good girl, Wren. A keeper remembers." },
  ],
  bramAsleep: [
    { speaker: '', text: 'Old Bram snores on, chin on his chest. He only wakes for talk of the lamp — or his pipe.' },
  ],
  chestLocked: [
    { speaker: '', text: 'The brass key turns with a clunk. The sea-chest sighs open on its hinges.' },
  ],
  chestTakeOil: [
    { speaker: 'Wren', text: 'The oil can — heavy, and still half full. Enough for one long night.' },
  ],
  chestEmpty: [
    { speaker: 'Wren', text: 'Empty now but for old charts and a coil of twine. The oil can is already in my hand.' },
  ],
  ropeFoundPipe: [
    { speaker: 'Wren', text: "Tucked in the rope coil — Bram's old pipe, gone cold. He'll be glad to see her again." },
  ],
  ropePlain: [
    { speaker: 'Wren', text: 'Just rope, salt-stiff and smelling of tar. Nothing else hiding here.' },
  ],
  windowStorm: [
    { speaker: 'Wren', text: 'Rain lashes the glass and the sea heaves black below. Somewhere out there, ships are waiting on our light.' },
  ],
  windowLit: [
    { speaker: 'Wren', text: 'The beam sweeps the water, and the rain turns to gold in it. The ships will see us now.' },
  ],
  charts: [
    { speaker: 'Wren', text: "Bram's old charts — every rock and wreck of this coast, marked in his shaky hand. He knew this water like his own pocket." },
  ],
  stove: [
    { speaker: 'Wren', text: 'The stove ticks as it cools. Bram keeps his chair close enough to warm his knees and far enough to doze.' },
  ],
  wrongKey: [
    { speaker: 'Wren', text: 'The key is for the chest, not that. Bram would laugh at me.' },
  ],
  wrongFlint: [
    { speaker: 'Wren', text: 'A spark here would do nothing but singe my fingers. The flint is for the lamp wick.' },
  ],
  wrongOil: [
    { speaker: 'Wren', text: 'Pouring oil here would only make a mess Bram would make me clean up.' },
  ],
  wrongPipe: [
    { speaker: 'Wren', text: "This isn't Bram's. The pipe belongs with the old man, by the stove." },
  ],
  walkNowhere: [
    { speaker: 'Wren', text: 'Nothing to do over there but mind the floorboards.' },
  ],
  winBanner: 'The light is back. The tide can come.',
  winSub: 'Wren relit the lamp before dawn. The ships are coming home.',
};
