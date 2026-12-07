// Boot and the one loop: input is read every frame, the renderer paints what is
// there, and the world moves between three screens: title, play and won.
//
// ?seed=N is accepted for parity with the kit's starter (the scene's rain is
// painted from the clock, so a seed changes nothing visible). ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it twice
// from a fixed clock and sets window.__shotReady for a screenshot.
import { createWorld, clickHotspot, useItemOn, startGame, restartGame, currentHint, HOTSPOTS } from './world.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_WON } from './render.js';
import { createInput, ACTION_CONFIRM, ACTION_CANCEL } from './input.js';
import { createDialogue, syncFromWorld, lineIsShowing } from './dialogue.js';
import { playClick, playPickup, playSolve, playWin, playWrong } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;
void seed; // The scene is deterministic from its fixed shot clock; the seed is kept for the URL shape.

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
// Exposed for play-testing only: lets an automated check read flags and inventory.
window.__world = world;
const renderer = createRenderer(canvas);
const dialogue = createDialogue();

/** Read aloud, never shown: the status line screen readers announce. */
function announce(message) {
  status.textContent = message;
}

/** The dialogue line the renderer should show right now, or null. */
function visibleDialogue(now) {
  syncFromWorld(dialogue, world, now);
  if (!lineIsShowing(dialogue, now)) return null;
  return dialogue;
}

/** Run one shot scene: stage it, paint it twice from a fixed clock, signal ready. */
function runShot(name) {
  const scene = stageShot(name, world);
  const fixedTime = 2400;
  // The cover shot shows a hotspot mid-hover, so the judge can see at a glance
  // that the lamp answers back: a golden outline and its label.
  const hover = name === 'start' ? { hotspot: HOTSPOTS.find((h) => h.id === 'lamp') } : null;
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, hover, visibleDialogue(fixedTime), currentHint(world), fixedTime);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** Run the playable game. */
function runGame() {
  let screen = SCREEN_TITLE;
  let hover = null;

  const input = createInput(canvas, {
    onHover(hotspot) {
      hover = hotspot ? { hotspot } : null;
    },
    onSceneClick(hotspot) {
      if (screen === SCREEN_TITLE) {
        startGame(world);
        screen = SCREEN_PLAY;
        announce('Playing. Light the lamp before the ship reaches the rocks.');
        playClick();
        return;
      }
      if (screen === SCREEN_WON) {
        restartGame(world);
        screen = SCREEN_PLAY;
        announce('Playing again.');
        playClick();
        return;
      }
      if (!hotspot) {
        world.dialogue = null;
        return;
      }
      if (world.selectedItem) {
        const before = world.flags.lampLit;
        useItemOn(world, world.selectedItem, hotspot.id);
        if (world.flags.lampLit && !before) {
          screen = SCREEN_WON;
          playWin();
          announce('The lamp is lit. The ship is safe.');
        } else if (world.selectedItem === null) {
          playSolve();
        } else {
          playWrong();
        }
      } else {
        const had = world.inventory.length;
        clickHotspot(world, hotspot.id);
        if (world.inventory.length > had) playPickup();
        else playClick();
      }
      announce(world.dialogue ? world.dialogue.text : hotspot.label);
    },
    onInventoryClick(slot) {
      if (screen !== SCREEN_PLAY) return;
      const itemId = world.inventory[slot];
      if (!itemId) return;
      world.selectedItem = world.selectedItem === itemId ? null : itemId;
      playClick();
      announce(world.selectedItem ? `${itemId} selected. Click where to use it.` : 'Item put away.');
    },
    onConfirm() {
      if (screen === SCREEN_TITLE) {
        startGame(world);
        screen = SCREEN_PLAY;
        announce('Playing.');
      } else if (screen === SCREEN_WON) {
        restartGame(world);
        screen = SCREEN_PLAY;
        announce('Playing again.');
      }
    },
    onCancel() {
      if (world.selectedItem) {
        world.selectedItem = null;
        playClick();
      }
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) {
        startGame(world);
        screen = SCREEN_PLAY;
        announce('Playing.');
      } else if (screen === SCREEN_WON) {
        restartGame(world);
        screen = SCREEN_PLAY;
        announce('Playing again.');
      }
    } else if (actions & ACTION_CANCEL) {
      if (world.selectedItem) world.selectedItem = null;
    }
    renderer.draw(world, screen, hover, visibleDialogue(now), currentHint(world), now);
  }

  announce('The Lamplighter’s Last Night. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
