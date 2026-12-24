// What the page says of a dare before the turn ends, where a thing in the cage counts as two (2026-12-24). From yard/:
//   node_modules/.bin/vitest run games/beast/test/dare-heads.test.ts

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import { DARE } from "../mechanics/types.ts";
import { flat } from "./helpers/cage-fixture.ts";
import type { FoeFight } from "./helpers/foe-fight.ts";
import { foeFight, playIn, press } from "./helpers/foe-fight.ts";

const dareOf = (f: FoeFight): DareView => {
  const { screen } = observe(f.game, f.s);
  if (screen.view !== "encounter") throw new Error("no fight");
  return screen.mech![DARE] as unknown as DareView;
};

describe("a dare on heads", () => {
  // Regression (2026-12-24): the forecast counted things where the door counts heads, and said "shuts on too few, and loses it" of a dare that was then won.
  it("says before the turn ends what the door then makes of it, where one thing counts as two", () => {
    const f = playIn(playIn(foeFight([{ key: "clerk", fright: 11 }, "clerk"], ["plus_one", "last_to_leave"], { bars: 30 }), 0, 0), 1);
    const { open, lands } = dareOf(f);
    expect(open.map((d) => [d.bet, d.now, d.end])).toEqual([[2, "open", "won"]]);
    // One is still loose after that door, though it counts as many as there are.
    expect(lands).toBe("turn");
    const evs = flat(press(f).events).flatMap((e) => (e.e === "mech" && e.by === DARE ? [e.ev] : []));
    expect(evs).toEqual(["won"]);
  });
});
