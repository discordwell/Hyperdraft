// What people gave them to take up: it stands on the lid in every fight, and weighs on neither end.

import { expect, test } from "vitest";
import { ARTIFACTS } from "../content/artifacts.ts";
import { book } from "../content/index.ts";
import { OWN, loadOf } from "../fight/beam.ts";
import { door } from "../fight/door.ts";

const START = { seed: 1, act: 1, rank: "fight", group: "lunch", foes: [], deck: [], health: 16, healthMax: 16 } as const;

test("all of it stands on the lid, and the piano weighs on each end what it weighs without it", () => {
  const all = Object.keys(ARTIFACTS);
  const f = door.start({ ...START, artifacts: all.map((id) => ({ id, counts: {} })), rules: book.tongue.rules({ offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules }, all) });
  expect([f.lid, loadOf(f)]).toEqual([all, [OWN, OWN]]);
});
