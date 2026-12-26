// How a prize is picked before it is taken. A mouse picks what it points at, and the first press takes it (asked for so, 2026-12-23); where the page came under a mouse that lay still, and for a finger, the first press picks and the second takes.

export type By = 'point' | 'press';
/** Whether the last prize was picked by a press. */
let pressed = false;
export const prize = {
  /** Whether a press takes it now. Whoever had to press twice for the last one does so for the next as well: the mouse had only moved on to that, the first press took it, and the one that was meant to confirm fell on the wreck after it, whose prize was lost unseen (found by a player, 2026-12-26). */
  picked: (by: By): boolean => by === 'press' || !pressed,
  taken: (by: By): void => { pressed = by === 'press'; },
};
