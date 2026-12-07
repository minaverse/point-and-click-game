// Input: the mouse, the keyboard and the cursor.
// One job only: turn pointer and key events into game actions (hover a hotspot,
// click it, pick an inventory item, arm it for use), and tell the renderer what
// the cursor should look like. It never changes the world itself — it calls the
// callbacks main.js gives it.

import { SCENE_WIDTH, SCENE_HEIGHT, hotspotAt } from './world.js';

/** Action bits the loop reads each frame, in the starter's style. */
export const ACTION_CONFIRM = 1;
export const ACTION_CANCEL = 2;

/** Map a client point on the canvas to scene coordinates. */
export function toScene(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * SCENE_WIDTH,
    y: ((clientY - rect.top) / rect.height) * SCENE_HEIGHT,
  };
}

/**
 * Wire up the canvas. `handlers` is { onHover(hotspot|null, x, y), onSceneClick(hotspot|null),
 * onInventoryClick(index), onConfirm(), onCancel() }. Returns { takeActions, hover }.
 */
export function createInput(canvas, handlers) {
  let actions = 0;
  let hover = { hotspot: null, x: 0, y: 0 };

  function updateHover(clientX, clientY) {
    const p = toScene(canvas, clientX, clientY);
    hover = { hotspot: hotspotAt(p.x, p.y), x: p.x, y: p.y };
    canvas.style.cursor = hover.hotspot ? 'pointer' : 'default';
    if (handlers.onHover) handlers.onHover(hover.hotspot, p.x, p.y);
  }

  canvas.addEventListener('mousemove', (event) => updateHover(event.clientX, event.clientY));

  canvas.addEventListener('click', (event) => {
    const p = toScene(canvas, event.clientX, event.clientY);
    const hotspot = hotspotAt(p.x, p.y);
    // The inventory strip lives at the bottom of the scene; clicks there pick items.
    if (p.y >= SCENE_HEIGHT - 96) {
      const slot = Math.floor((p.x - 40) / 92);
      if (slot >= 0 && slot < 6 && handlers.onInventoryClick) handlers.onInventoryClick(slot);
      return;
    }
    if (handlers.onSceneClick) handlers.onSceneClick(hotspot);
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'Escape') {
      actions |= ACTION_CANCEL;
      event.preventDefault();
    }
  });

  // The canvas must be focusable for the keyboard to reach it.
  canvas.setAttribute('tabindex', '0');

  return {
    /** The action bits since the last call, then cleared. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The latest hover: { hotspot, x, y } in scene coordinates. */
    get hover() {
      return hover;
    },
  };
}
