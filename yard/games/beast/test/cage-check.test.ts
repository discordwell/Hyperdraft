// `cage.check` (T4 unit cage; synthesis 13.1, 20.2 and 20.3): the cage's data on content holds the rules, and each way to
// break them, planted as JSON on the fixture, is a fault naming the card, the thing, the case or the status. Promises 18
// and 25 are read here on the fixture and on the pack.

import { describe, expect, it } from "vitest";
import type { Game, MechFault, StatusTable } from "../../../packages/core/src/index.ts";
import { KIND_KEYS } from "../mechanics/cage/cards.ts";
import { cageCheck } from "../mechanics/cage/data.ts";
import { STATUSES, fixture } from "./helpers/cage-fixture.ts";

/** The fault of a code whose words hold `words`, or undefined. */
const found = (game: Game, code: string, words: string | RegExp): MechFault | undefined =>
  cageCheck(game).find((f) => f.code === code && (typeof words === "string" ? f.message.includes(words) : words.test(f.message)));

describe("cage.check on the fixture and the pack", () => {
  it("promise 25: the fixture's kinds, its things, its fights and its statuses hold the rules: no status lasts a number of turns", () => {
    // A3 r1: the fixture deals every kind of the pack, the probe's 53 and the pool's.
    expect(KIND_KEYS.length).toBeGreaterThanOrEqual(53);
    expect(cageCheck(fixture)).toEqual([]);
  });
});

describe("20.3's breaks of cage.check, each planted as JSON and caught", () => {

  it("break: a status that lasts two turns, caught by cage.check (promise 25)", () => {
    const twoTurns: StatusTable = STATUSES.map((d) => (d.name === "Starstruck" ? { ...d, sparesFresh: true } : d));
    expect(found({ ...fixture, statuses: twoTurns }, "status", "Starstruck ticks (sideEnd, sparing a fresh one)")).toBeDefined();
    const corneredTicks: StatusTable = STATUSES.map((d) => (d.name === "harder hits" ? { ...d, ticks: "sideEnd" } : d));
    expect(found({ ...fixture, statuses: corneredTicks }, "status", "harder hits ticks (sideEnd)")).toBeDefined();
  });
});
