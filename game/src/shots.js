// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world by calling the same functions a player's
// clicks call, so every frame is what a short game really looks like — and the
// same seed always gives the same frame (the scene's only randomness is the
// rain, painted from a fixed clock in shot mode).

import { clickHotspot, useItemOn, startGame } from './world.js';
import { ITEM_OIL_CAN, ITEM_FISH, ITEM_KEY, ITEM_FLINT } from './inventory.js';
import { SCREEN_PLAY, SCREEN_WON } from './render.js';

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * - start: oil can and fish already in the satchel, Maren mid-sentence — the
 *   cover frame: painted scene, character, hotspots, dialogue, two objects.
 * - play: mid-game — the lamp is oiled, the cat is fed, the key is taken and
 *   the flint is in hand; Maren remembers the fish.
 * - end: the whole chain played through — the lamp is lit and the ship is safe.
 */
export function stageShot(name, world) {
  startGame(world);
  if (name === 'play') {
    clickHotspot(world, 'bench');
    clickHotspot(world, 'bucket');
    useItemOn(world, ITEM_OIL_CAN, 'lamp');
    useItemOn(world, ITEM_FISH, 'bramble');
    clickHotspot(world, 'bramble');
    useItemOn(world, ITEM_KEY, 'drawer');
    clickHotspot(world, 'maren');
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    clickHotspot(world, 'bench');
    clickHotspot(world, 'bucket');
    useItemOn(world, ITEM_OIL_CAN, 'lamp');
    useItemOn(world, ITEM_FISH, 'bramble');
    clickHotspot(world, 'bramble');
    useItemOn(world, ITEM_KEY, 'drawer');
    useItemOn(world, ITEM_FLINT, 'lamp');
    return { screen: SCREEN_WON };
  }
  clickHotspot(world, 'bench');
  clickHotspot(world, 'bucket');
  clickHotspot(world, 'maren');
  return { screen: SCREEN_PLAY };
}
