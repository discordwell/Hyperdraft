// The sweep as a client's unit test and as the gate reads it (sweep-types.ts `whole`). The second game's client suite
// ran the whole sweep at import: once its run was a map it was 110,000 claims and 204 s of one core, the suite ran past
// a loop's budget at its stage's end, and the stage was sent round on time alone (2026-12-12). A unit test reads every
// card kind in the pack's first place at the narrow size; the gate's page checks read every place at every size. Runs
// green at the join. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/sweep-sample.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { sweep } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

describe("the sweep, as a unit test and whole", () => {
  it("reads every card kind in one place at one size by default, and every place at every size when whole", () => {
    const unit = sweep(client, game);
    expect(unit.blind).toBeNull();
    expect(unit.places).toBe(1);
    // Every card kind is read, and the claims are held: a sample of places and sizes, never of cards.
    expect(unit.kinds).toBe(Object.keys(game.content.cards).length);
    expect(unit.claims.read).toBeGreaterThan(0);
    // The whole of it is read on two kinds: on every kind it is the gate's, and took this test five minutes at 41 cards.
    const kinds = Object.values(game.content.cards).slice(0, 2).map((c) => c.id);
    const [some, whole] = [sweep(client, game, { kinds }), sweep(client, game, { kinds, whole: true })];
    expect(whole.blind).toBeNull();
    expect(whole.kinds).toBe(some.kinds);
    // One size of the two, in one place of however many the pack names: fewer pages drawn.
    expect(some.pages).toBeLessThan(whole.pages);
    // Places named are read as named, whole or not.
    const places = Object.keys(game.content.cases);
    expect(whole.places).toBeGreaterThanOrEqual(1);
    expect(sweep(client, game, { kinds, places }).places).toBe(places.length);
  });
});
