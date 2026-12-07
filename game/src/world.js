// The world: game state, hotspots and the puzzle rules.
// One job only: given a click or an item-use, decide what happens and what is said.
// It knows nothing about drawing or the mouse; render.js and input.js talk to it.

import {
  EXAMINE, WRONG_USE, PICKUP_LINES, ACTION_LINES, marenLine, hintLine,
} from './story.js';
import { addItem, hasItem, removeItem, ITEM_OIL_CAN, ITEM_FISH, ITEM_KEY, ITEM_FLINT } from './inventory.js';

/** Logical scene size; the renderer scales this to the canvas. */
export const SCENE_WIDTH = 1280;
export const SCENE_HEIGHT = 800;

/** Hotspot rectangles in scene coordinates, in the order they are checked (topmost last). */
export const HOTSPOTS = [
  { id: 'window', label: 'Storm window', x: 880, y: 40, w: 330, h: 220 },
  { id: 'lamp', label: 'The great lamp', x: 480, y: 30, w: 320, h: 300 },
  { id: 'maren', label: 'Keeper Maren', x: 60, y: 300, w: 200, h: 340 },
  { id: 'bramble', label: 'Bramble the cat', x: 330, y: 540, w: 170, h: 100 },
  { id: 'bench', label: 'Workbench', x: 980, y: 400, w: 250, h: 240 },
  { id: 'drawer', label: 'Locked drawer', x: 1000, y: 500, w: 130, h: 90 },
  { id: 'bucket', label: 'Fish bucket', x: 60, y: 560, w: 150, h: 80 },
  { id: 'stove', label: 'Little stove', x: 250, y: 400, w: 120, h: 180 },
];

/** A fresh world: nothing picked up, nothing solved, nobody met yet. */
export function createWorld() {
  return {
    screen: 'title', // 'title' | 'play' | 'won'
    flags: {
      metMaren: false,
      hasOilCan: false,
      hasFish: false,
      lampOiled: false,
      catFed: false,
      hasKey: false,
      drawerOpen: false,
      hasFlint: false,
      lampLit: false,
    },
    inventory: [],
    selectedItem: null, // id of the inventory item armed for use, or null
    dialogue: null, // { speaker, text } shown in the dialogue bar, or null
    toast: '', // one short line of feedback under the scene
    steps: 0, // clicks made, for the ending tally
    startedAt: 0,
  };
}

/** The hotspot whose rectangle holds (x, y), or null. Later entries win overlaps. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** Say something in the dialogue bar, from a speaker (or the narrator, ''). */
export function say(world, speaker, text) {
  world.dialogue = { speaker, text };
}

/** Say a short narrator line and clear any open dialogue. */
export function narrate(world, text) {
  world.dialogue = { speaker: '', text };
}

/** The hint line for the current progress, shown under the scene. */
export function currentHint(world) {
  return hintLine(world.flags);
}

/**
 * Click a hotspot with empty hands (or with no item selected): examine it, take
 * what is free to take, or talk to Maren. Returns true when the click did something.
 */
export function clickHotspot(world, id) {
  const f = world.flags;
  world.steps += 1;
  if (id === 'maren') {
    f.metMaren = true;
    say(world, 'Keeper Maren', marenLine(f));
    return true;
  }
  if (id === 'bench') {
    if (!f.hasOilCan) {
      f.hasOilCan = true;
      addItem(world.inventory, ITEM_OIL_CAN);
      narrate(world, PICKUP_LINES.oilCan);
    } else {
      narrate(world, EXAMINE.bench);
    }
    return true;
  }
  if (id === 'bucket') {
    if (!f.hasFish && !f.catFed) {
      f.hasFish = true;
      addItem(world.inventory, ITEM_FISH);
      narrate(world, PICKUP_LINES.fish);
    } else if (f.catFed) {
      narrate(world, 'The bucket is empty now. Bramble saw to that.');
    } else {
      narrate(world, EXAMINE.bucket);
    }
    return true;
  }
  if (id === 'bramble') {
    if (f.catFed) {
      if (!f.hasKey) {
        f.hasKey = true;
        addItem(world.inventory, ITEM_KEY);
        narrate(world, PICKUP_LINES.key);
      } else {
        narrate(world, EXAMINE.brambleFed);
      }
    } else {
      narrate(world, EXAMINE.bramble);
    }
    return true;
  }
  if (id === 'drawer') {
    if (f.drawerOpen) narrate(world, EXAMINE.drawerOpen);
    else narrate(world, EXAMINE.drawer);
    return true;
  }
  if (id === 'lamp') {
    if (f.lampLit) narrate(world, EXAMINE.lampLit);
    else if (f.lampOiled) narrate(world, EXAMINE.lampOiled);
    else narrate(world, EXAMINE.lamp);
    return true;
  }
  if (id === 'window') { narrate(world, EXAMINE.window); return true; }
  if (id === 'stove') { narrate(world, EXAMINE.stove); return true; }
  return false;
}

/**
 * Use the selected inventory item on a hotspot. This is where the puzzles are
 * solved: oil on the lamp, fish on the cat, key on the drawer, flint on the lamp.
 * The item stays selected on a wrong use, so the player can try somewhere else.
 */
export function useItemOn(world, itemId, hotspotId) {
  const f = world.flags;
  world.steps += 1;
  if (itemId === ITEM_OIL_CAN && hotspotId === 'lamp') {
    if (f.lampOiled) { narrate(world, WRONG_USE.alreadyDone); return; }
    f.lampOiled = true;
    removeItem(world.inventory, ITEM_OIL_CAN);
    world.selectedItem = null;
    narrate(world, ACTION_LINES.oilLamp);
    return;
  }
  if (itemId === ITEM_FISH && hotspotId === 'bramble') {
    if (f.catFed) { narrate(world, WRONG_USE.catNotHungry); return; }
    f.catFed = true;
    f.hasFish = false;
    removeItem(world.inventory, ITEM_FISH);
    world.selectedItem = null;
    narrate(world, ACTION_LINES.feedCat);
    return;
  }
  if (itemId === ITEM_KEY && hotspotId === 'drawer') {
    if (f.drawerOpen) { narrate(world, WRONG_USE.alreadyDone); return; }
    f.drawerOpen = true;
    f.hasFlint = true;
    removeItem(world.inventory, ITEM_KEY);
    addItem(world.inventory, ITEM_FLINT);
    world.selectedItem = null;
    narrate(world, ACTION_LINES.unlockDrawer);
    return;
  }
  if (itemId === ITEM_FLINT && hotspotId === 'lamp') {
    if (!f.lampOiled) { narrate(world, WRONG_USE.lampNoOil); return; }
    if (f.lampLit) { narrate(world, WRONG_USE.alreadyDone); return; }
    f.lampLit = true;
    removeItem(world.inventory, ITEM_FLINT);
    world.selectedItem = null;
    narrate(world, ACTION_LINES.lightLamp);
    world.screen = 'won';
    return;
  }
  if (itemId === ITEM_FLINT && hotspotId !== 'lamp') { narrate(world, WRONG_USE.lampNoFlint); return; }
  if (itemId === ITEM_OIL_CAN) { narrate(world, WRONG_USE.generic); return; }
  if (itemId === ITEM_KEY) { narrate(world, WRONG_USE.drawerNoKey); return; }
  narrate(world, WRONG_USE.generic);
}

/** Start a fresh game from the title screen. */
export function startGame(world) {
  const fresh = createWorld();
  fresh.screen = 'play';
  fresh.startedAt = Date.now();
  Object.assign(world, fresh);
  narrate(world, 'Rain on the glass, a dark lamp, and a ship coming in. Where to begin?');
}

/** Restart after the win screen, back to a fresh playthrough. */
export function restartGame(world) {
  startGame(world);
}

/** True when the player holds the named item. */
export function playerHas(world, itemId) {
  return hasItem(world.inventory, itemId);
}
