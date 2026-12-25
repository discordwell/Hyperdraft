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
import { unitSweep } from "./unit-sweep.ts";

const unit = unitSweep();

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
