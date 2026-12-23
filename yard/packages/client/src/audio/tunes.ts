// The key of each tune, as it was measured (its notes counted over the whole track), so that what of the game has a pitch
// is played in it: a sound with one is drawn in A (sounds/case.ts) and moved to the tune that is on.

import type { BedId } from "./files.ts";

type Key = {
  /** From A to the tune's own first note, in cents, the nearest way; its own tuning with it. */
  readonly cents: number;
  /** Five notes of it that go with everything it plays, in half tones over the first. */
  readonly notes: readonly number[];
};

const MINOR = [0, 3, 5, 7, 10], MAJOR = [0, 2, 4, 7, 9];
const HOME: Key = { cents: 0, notes: MINOR };

const KEYS: { readonly [K in BedId]?: Key } = {
  "once-in-a-while": { cents: -193, notes: MINOR },
  "stay-around": { cents: 6, notes: MINOR },
  "drunken-saloon": { cents: 400, notes: MINOR },
  moil: { cents: 100, notes: MINOR },
  "spy-loop": { cents: 504, notes: MINOR },
  passenger: { cents: 507, notes: MAJOR },
  "ambient-horror": { cents: -217, notes: MINOR },
  "shadows-gather": { cents: -20, notes: MINOR },
};

const keyOf = (tune: BedId | null): Key => (tune === null ? HOME : (KEYS[tune] ?? HOME));

/** How far a sound drawn in A is moved to stand in the tune, on its note number `step` (0 its first), in cents. */
export function inTune(tune: BedId | null, step = 0): number {
  const { cents, notes } = keyOf(tune);
  return cents + 100 * (notes[step % notes.length]! + 12 * Math.floor(step / notes.length));
}
