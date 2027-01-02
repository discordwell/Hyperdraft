// The owner's story promises it (world/under.md): "Every fight has a noise. When it is won, it stops, and one hears the birds."
// It lay where no run of the tests takes one from until 2 January 2027, and the three towns of act 4 had neither a noise nor a bird of their own.
import { expect, test } from "vitest";
import { CITIES } from "../content/cities.ts";
import { GROUPS } from "../fight/people.ts";
import { NOISES } from "../audio/noises/index.ts";
import { FIGHTS, MORNINGS, WAKES } from "../audio/where.ts";

test("every fight has a noise, and every town a morning with birds in it", () => {
  expect(Object.keys(GROUPS).filter((id) => !(FIGHTS[id]! in NOISES))).toEqual([]);
  expect(Object.keys(CITIES).filter((id) => (MORNINGS[id]?.birds.length ?? 0) < 2)).toEqual([]);
  // In the first act he wakes to the neighbour; in every city after it to something of its own.
  expect(Object.entries(CITIES).filter(([id, c]) => c.act > 1 && !(WAKES[id]! in NOISES)).map(([id]) => id)).toEqual([]);
});
