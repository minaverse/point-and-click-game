// The inventory: the four objects the player can carry, and the little list that
// holds them. The strip at the bottom of the screen is drawn from this list by
// render.js; this file only owns the items and the add/remove/has rules.

export const ITEM_OIL_CAN = 'oil-can';
export const ITEM_FISH = 'fish';
export const ITEM_KEY = 'brass-key';
export const ITEM_FLINT = 'flint';

/** The catalogue: id, short name, a one-line description, and a draw key the renderer uses. */
export const ITEMS = {
  [ITEM_OIL_CAN]: { id: ITEM_OIL_CAN, name: 'Oil Can', blurb: 'Heavy, and full.', draw: 'oilCan' },
  [ITEM_FISH]: { id: ITEM_FISH, name: 'Silver Fish', blurb: 'Cold from the bucket.', draw: 'fish' },
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', blurb: 'Warm from the cat.', draw: 'key' },
  [ITEM_FLINT]: { id: ITEM_FLINT, name: 'Flint Striker', blurb: 'One good strike.', draw: 'flint' },
};

/** Add an item id to the list, once — carrying two of anything is never needed. */
export function addItem(inventory, itemId) {
  if (!inventory.includes(itemId)) inventory.push(itemId);
}

/** Remove an item id from the list; no-op when it is not there. */
export function removeItem(inventory, itemId) {
  const at = inventory.indexOf(itemId);
  if (at !== -1) inventory.splice(at, 1);
}

/** True when the list holds the item id. */
export function hasItem(inventory, itemId) {
  return inventory.includes(itemId);
}

/** The catalogue entry for an item id, or null for an unknown id. */
export function itemInfo(itemId) {
  return ITEMS[itemId] ?? null;
}
