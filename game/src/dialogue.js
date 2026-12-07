// The dialogue bar: one line at a time, spoken by Maren or the narrator, with a
// small memory of what has already been said so the same line is never repeated
// twice in a row. render.js draws the bar; this file owns its text and timing.

/** How long, in milliseconds, a dialogue line stays up before it fades on its own. */
export const DIALOGUE_LINGER_MS = 9000;

/** A fresh dialogue state: nothing said yet, nothing showing. */
export function createDialogue() {
  return {
    speaker: '',
    text: '',
    shownAt: 0,
    lastText: '',
  };
}

/**
 * Show a line, unless it is the exact line already showing (Maren never repeats
 * herself mid-breath). Returns true when the line was put up.
 */
export function showLine(dialogue, speaker, text, now) {
  if (text === dialogue.text && text !== '') return false;
  dialogue.speaker = speaker;
  dialogue.text = text;
  dialogue.shownAt = now;
  dialogue.lastText = text;
  return true;
}

/** Clear the bar. */
export function clearLine(dialogue) {
  dialogue.speaker = '';
  dialogue.text = '';
  dialogue.shownAt = 0;
}

/** True when a line is showing and its linger time has not run out yet. */
export function lineIsShowing(dialogue, now) {
  return dialogue.text !== '' && now - dialogue.shownAt < DIALOGUE_LINGER_MS;
}

/**
 * Copy the world's current dialogue (set by world.js) into the dialogue state,
 * so the renderer only ever reads this one place.
 */
export function syncFromWorld(dialogue, world, now) {
  if (!world.dialogue) {
    clearLine(dialogue);
    return;
  }
  showLine(dialogue, world.dialogue.speaker, world.dialogue.text, now);
}
