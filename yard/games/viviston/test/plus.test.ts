// The owner, 2026-12-24: "cards should show if they have an upgrade or not. Little + next to the card title!" Wherever the name of a part stands.

import { expect, it } from "vitest";
import { cardName } from "../client/engine.ts";
import { faceOf } from "../client/face.ts";
import { CARDS } from "../content/cards.ts";

const ids = Object.keys(CARDS), bare = (id: string): string => CARDS[id as keyof typeof CARDS]!.name;
/** As it was taken, one way made better, the other, and both. */
const GROWN = [[{ way: null }, ""], [{ way: "own" }, "+"], [{ way: "metal" }, "+"], [{ way: "own", both: true }, "++"], [{ way: "metal", both: true }, "++"]] as const;

it("a page and what is said of a choice name a part with its sign, and one as it was taken without", () => {
  expect(ids.length).toBeGreaterThan(70);
  for (const id of ids) for (const [how, sign] of GROWN) { expect(faceOf({ id, ...how }).name).toBe(`${bare(id)}${sign}`); expect(cardName({ id, ...how })).toBe(`${bare(id)}${sign}`); }
});

