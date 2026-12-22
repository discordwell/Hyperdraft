// A player for any fight behind the door: one act at a time, the one whose end of turn is worth most. It looks at
// nothing the player could not know: every try is made on a fight with its hidden part dealt again.

import { book } from "../content/index.ts";

const { door } = book;

/** The key of the next act. */
export function strike(f: unknown, seed: number): string {
  const seen = door.guess(f, seed);
  let best = { key: "", worth: Number.NEGATIVE_INFINITY };
  for (const a of door.legal(seen)) {
    const next = a.kind === "end" ? seen : door.step(seen, a).state;
    const worth = door.value(door.forecast(next)) + (a.kind === "end" ? 0.01 : 0);
    if (worth > best.worth) best = { key: a.key, worth };
  }
  return best.key;
}
