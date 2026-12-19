// The sweep as a client's unit test and as the gate reads it (sweep-types.ts `whole`). A unit test reads every card kind
// in the pack's first place at the narrow size; the gate's page checks read every place at every size.
//
// This file reads what each option does on one card kind in two places. It drew the whole sweep twice, every kind in
// every place, about 314 s of one core, and the client's suite ran past its budget at A1's stage end (LN415). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/sweep-sample.test.tsx

import { describe, expect, it } from "vitest";
import { placesOf, sweep } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

const every = placesOf(game).map((c) => c.id as string);
const two = every.slice(0, 2);
const kind = [Object.keys(game.content.cards)[0]!];
const unit = sweep(client, game);
const one = sweep(client, game, { kinds: kind, places: two.slice(0, 1) });
const named = sweep(client, game, { kinds: kind, places: two });
const whole = sweep(client, game, { kinds: kind, places: two, whole: true });

describe("the sweep, as a unit test and whole", () => {
  it("reads every card kind in one place at one size by default", () => {
    expect(unit.blind).toBeNull();
    expect(unit.places).toBe(1);
    // A sample of places and sizes, never of cards.
    expect(unit.kinds).toBe(Object.keys(game.content.cards).length);
    expect(unit.claims.read).toBeGreaterThan(0);
  });

  it("reads the places named as named, and every size of them when whole", () => {
    expect(named.blind).toBeNull();
    expect(whole.blind).toBeNull();
    expect(named.places).toBe(2);
    expect(whole.places).toBe(2);
    // Each place named is drawn, not only counted (A1 r2, the verifier's finding 4: a sweep that drew the first place
    // and reported two passed).
    expect(named.pages).toBeGreaterThan(one.pages);
    // The same card in the same places, at the wide size as well as the narrow one.
    expect(whole.pages).toBeGreaterThan(named.pages);
  });

  it("reads every place when whole and none is named, as the gate does", () => {
    // With no card kind the sweep draws nothing and still counts the places it would read.
    expect(sweep(client, game, { whole: true, kinds: [] }).places).toBe(every.length);
    expect(sweep(client, game, { kinds: [] }).places).toBe(1);
  });

  it("draws no more pages in a reading of places and sizes than in the unit reading of every kind", () => {
    expect(named.pages).toBeLessThanOrEqual(unit.pages);
    expect(whole.pages).toBeLessThanOrEqual(unit.pages);
  });
});
