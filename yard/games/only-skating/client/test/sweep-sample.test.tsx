// The sweep as a client's unit test and as the gate reads it (sweep-types.ts `whole`). The second game's client suite
// ran the whole sweep at import: once its run was a map it was 110,000 claims and 204 s of one core, the suite ran past
// a loop's budget at its stage's end, and the stage was sent round on time alone (2026-12-12). A unit test reads every
// card kind in the pack's first place at the narrow size; the gate's page checks read every place at every size.
//
// This pack stands each of its 44 fights on a picture of its own, so the whole sweep is 44 places at two sizes, about 4 s
// a place here (T7 r1, 2026-12-14): run whole, the test passed its own 300 s budget. It reads `whole` on two places and
// names three, which is what each option does; the gate reads every place. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/sweep-sample.test.tsx

import { describe, expect, it } from "vitest";
import { placesOf, sweep } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

describe("the sweep, as a unit test and whole", () => {
  it("reads every card kind in one place at one size by default, and every size of the places named when whole", () => {
    const every = placesOf(game).map((c) => c.id as string);
    const unit = sweep(client, game);
    const whole = sweep(client, game, { whole: true, places: every.slice(0, 2) });
    expect(unit.blind).toBeNull();
    expect(whole.blind).toBeNull();
    expect(unit.places).toBe(1);
    expect(whole.places).toBe(2);
    // Every card kind is still read, and the claims are still held: a sample of places and sizes, never of cards.
    expect(unit.kinds).toBe(whole.kinds);
    expect(unit.claims.read).toBeGreaterThan(0);
    // One size of the two, in one place: fewer pages drawn.
    expect(unit.pages).toBeLessThan(whole.pages);
    // Places named are read as named, whole or not.
    expect(sweep(client, game, { places: every.slice(0, 3) }).places).toBe(3);
  });
});
