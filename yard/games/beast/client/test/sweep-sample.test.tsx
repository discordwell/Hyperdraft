// The sweep as a client's unit test and as the gate reads it (sweep-types.ts `whole`). A unit test reads every card kind
// in the pack's first place at the narrow size; the gate's page checks read every place at every size.
//
// This file reads what each option does on one card kind in two places. It drew the whole sweep twice, every kind in
// every place, about 314 s of one core, and the client's suite ran past its budget at A1's stage end (LN415). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/sweep-sample.test.tsx
//
// The unit reading of every kind is drawn once for the whole suite (unit-sweep.ts), and its claims are held here too. A3 r2 (the
// verifier): frame-claims.test.tsx drew the same reading again inside one test, about 177 s of one core on the pool's
// 250 kinds, and it ran 388 s against its 300 under the stage end's load.

import { describe, expect, it } from "vitest";
import { placesOf, sweep } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { unitSweep } from "./unit-sweep.ts";

const every = placesOf(game).map((c) => c.id as string);
const two = every.slice(0, 2);
const kind = [Object.keys(game.content.cards)[0]!];
const unit = unitSweep();
// Only the pages of these are counted, so only their pages are drawn.
const one = sweep(client, game, { kinds: kind, places: two.slice(0, 1), drawOnly: true });
const named = sweep(client, game, { kinds: kind, places: two, drawOnly: true });
const whole = sweep(client, game, { kinds: kind, places: two, whole: true, drawOnly: true });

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
    expect(sweep(client, game, { whole: true, kinds: [], drawOnly: true }).places).toBe(every.length);
    expect(sweep(client, game, { kinds: [], drawOnly: true }).places).toBe(1);
  });

  it("draws no more pages in a reading of places and sizes than in the unit reading of every kind", () => {
    expect(named.pages).toBeLessThanOrEqual(unit.pages);
    expect(whole.pages).toBeLessThanOrEqual(unit.pages);
  });
});

// The scripted frames' claims beside the sweep's own pages, read on one kind, and a wrong claim planted on a frame, are
// frame-claims.test.tsx's.
describe("the claims on this client's scripted frames", () => {
  it("are held, with every claim on the sweep's own pages", () => {
    expect(unit.says).toEqual([]);
    // Regression (page.says-true, T7 r10, 2026-12-14): a hand card's play drew no claim, the game spending no energy for
    // a cost mark to say, so 74 plays changed what the facts give with nothing on the page held to it. Each card says
    // it leaves the hand (fight.tsx `playSays`).
    expect(unit.unclaimed.map((u) => `${u.frame}: ${u.name}`)).toEqual([]);
  });
});
