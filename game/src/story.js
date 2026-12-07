// The story of "The Lamplighter's Last Night": every line of text the game can say.
// Pure data plus small selectors — no drawing, no input, no state lives here.
// Names, places and lines are all original to this game.

export const GAME_TITLE = "The Lamplighter's Last Night";
export const GAME_SUBTITLE = 'A point-and-click lighthouse tale';

export const INTRO_LINES = [
  'Storm night at Gull Rock lighthouse. The great lamp is dark,',
  'the ship Albatross is coming through the black water,',
  'and old Keeper Maren has gone quiet by the stove.',
  'Light the lamp before the ship reaches the rocks.',
];

/** What the narrator says when a hotspot is examined with empty hands. */
export const EXAMINE = {
  lamp: 'The great lamp. Its glass is cold and its wick is dry as old paper.',
  lampOiled: 'The great lamp, oiled and ready. It only wants a spark now.',
  lampLit: 'The great lamp burns gold. Its beam turns slow over the storm.',
  maren: 'Keeper Maren, wrapped in her shawl, watching the rain on the window.',
  bramble: 'Bramble, the lighthouse cat, curled tight on the rug — right where the key hook is.',
  brambleFed: 'Bramble, curled up asleep on the rug, purring — the key hook bare behind her.',
  bench: 'The workbench: rags, a brass oil can, and forty years of lamp soot.',
  bucket: 'A wooden bucket of silver fish, cold from the morning catch.',
  drawer: 'The little drawer under the bench. Locked. The flint striker lives in there.',
  drawerOpen: 'The drawer stands open. The flint striker is gone — it is in your pocket now.',
  window: 'Rain hammers the glass. Out past the rocks, a lantern bobs: the Albatross, coming in.',
  stove: 'The little stove ticks warm. Maren keeps her tea there, and her memories.',
};

/** Lines for using an item on the wrong thing, and for doing things out of order. */
export const WRONG_USE = {
  lampNoOil: 'The wick is bone dry. Oil first, spark second — that is the keeper’s rule.',
  lampNoFlint: 'The lamp is oiled and waiting. It needs a spark now, not that.',
  drawerNoKey: 'Locked fast. The key hangs on the hook by the rug — if Bramble ever moves.',
  catNotHungry: 'Bramble sniffs, unimpressed. She has had her fish already.',
  generic: 'That does not belong there.',
  alreadyDone: 'That is done already.',
};

export const PICKUP_LINES = {
  oilCan: 'Oil can taken. Heavy, and full — good.',
  fish: 'You take a silver fish. Bramble’s ears twitch at the smell.',
  key: 'Brass key taken. It is warm from lying by the cat.',
  flint: 'Flint striker taken. One good strike and the lamp will catch.',
};

export const ACTION_LINES = {
  oilLamp: 'You tip the can and the wick drinks the oil, dark and slow.',
  feedCat: 'Bramble eats the fish in three neat bites, then curls up asleep, purring.',
  unlockDrawer: 'The key turns with a soft click. The drawer sighs open.',
  lightLamp: 'The flint strikes — and the great lamp catches, gold and roaring.',
};

export const WIN_LINES = [
  'The beam turns, slow and gold, over the black water.',
  'Out past the rocks the Albatross answers with three flashes of her lantern.',
  'Maren smiles into her tea. “Keeper’s work, Wren. You did it.”',
  'THE LIGHT IS LIT — the ship is safe.',
];

/**
 * What Keeper Maren says. She remembers what the player has done: the lines she
 * picks depend on the flags the world has set, so she never repeats her first
 * greeting once the player has helped her cat or oiled the lamp.
 */
export function marenLine(flags) {
  if (flags.lampLit) return '“Look at her burn, Wren. Forty years I kept that light — and tonight it is yours.”';
  if (flags.hasFlint) return '“The flint! Strike it true, child. One spark and the night is ours.”';
  if (flags.drawerOpen) return '“The drawer gave up its secret. Now strike the lamp — the ship is close.”';
  if (flags.catFed && flags.lampOiled) return '“Bramble purrs and the lamp is oiled. You are a keeper already, Wren.”';
  if (flags.catFed) return '“Bramble hasn’t purred like that since she was a kitten. You’re a good soul.”';
  if (flags.lampOiled) return '“Oil in the lamp — that is the keeper’s first lesson, and you have learned it.”';
  if (flags.metMaren) return '“The lamp is dark and the Albatross is coming. Oil first, then the flint in my drawer.”';
  return '“The lamp’s dark, Wren. The Albatross is coming through the storm, and I am too old to climb. Oil the lamp — then find the flint.”';
}

/** The short hint the game shows under the scene when the player seems stuck. */
export function hintLine(flags) {
  if (flags.lampLit) return '';
  if (flags.hasFlint) return 'Hint: strike the flint on the oiled lamp.';
  if (flags.drawerOpen) return 'Hint: the flint striker is yours now.';
  if (flags.catFed) return 'Hint: the key hangs where Bramble slept. Take it, then try the drawer.';
  if (flags.lampOiled) return 'Hint: Bramble guards the key hook. Cats can be bribed with fish.';
  if (flags.hasOilCan || flags.hasFish) return 'Hint: the lamp wants oil; the cat wants fish.';
  return 'Hint: look at the workbench, and at the bucket by the door.';
}
