// The sweep as a client's unit test and as the gate reads it (sweep-types.ts `whole`). The second game's client suite
// ran the whole sweep at import: once its run was a map it was 110,000 claims and 204 s of one core, the suite ran past
// a loop's budget at its stage's end, and the stage was sent round on time alone (2026-12-12). A unit test reads every
// card kind in the pack's first place at the narrow size; the gate's page checks read every place at every size. Runs
// green at the join. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/sweep-sample.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { sweep } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

describe("the sweep, as a unit test and whole", () => {
  it("reads every card kind in one place at one size by default, and every place at every size when whole", () => {
    const unit = sweep(client, game);
    const whole = sweep(client, game, { whole: true });
    expect(unit.blind).toBeNull();
    expect(whole.blind).toBeNull();
    expect(unit.places).toBe(1);
    expect(whole.places).toBeGreaterThanOrEqual(1);
    // Every card kind is still read, and the claims are still held: a sample of places and sizes, never of cards.
    expect(unit.kinds).toBe(whole.kinds);
    expect(unit.claims.read).toBeGreaterThan(0);
    // One size of the two, in one place of however many the pack names: fewer pages drawn.
    expect(unit.pages).toBeLessThan(whole.pages);
    // Places named are read as named, whole or not.
    expect(sweep(client, game, { places: Object.keys(game.content.cases) }).places).toBe(Object.keys(game.content.cases).length);
  });
});
