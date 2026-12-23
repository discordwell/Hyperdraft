// SCP-1048 (mechanics/cage/foes/scp_1048.ts): no door holds it while a Little Bear is loose, where it comes in by a door of the Yard on Hard.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import type { FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { BEARS_LET_OUT, asShown, foeFight as fightIn, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const foeFight = (row: readonly ThingPut[], hand: Parameters<typeof fightIn>[1], opts: FoeFightOpts): FoeFight => fightIn(row, hand, { room: BEARS_LET_OUT, ...opts });
const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));

describe("SCP-1048", () => {
  it("nerve 30, push 11: with a bear loose, the door that shuts on it lets it out at half its nerve, and keeps the rest", () => {
    const f = foeFight([{ key: "scp_1048", in: true }, { key: "chair", in: true }, "bear"], ["duck"], { bars: 14 });
    expect(lineOf(f, 0)).toMatchObject({ nerve: 30, push: 11 });
    expect(viewOf(f).door).toMatchObject({ press: "shut", heads: 1, slips: [f.things[0]] });
    const night = asShown(f);
    expect(night).toMatchObject({ does: "shut", heads: 1 });
    expect(night.said).toContain("A bear of SCP-1048's lets it out again as the door shuts.");
    expect([inside(night.after), lineOf(night.after, 0).fright]).toEqual([[], 15]);
  });

  it("is shut in with its last bear, or once no bear of its is loose", () => {
    for (const things of [[{ key: "scp_1048", in: true }, { key: "bear", in: true }, "monitor"], [{ key: "scp_1048", in: true }, "monitor"]] as const) {
      const f = foeFight(things, ["duck"], { bars: 14 });
      expect(viewOf(f).door.slips).toBeUndefined();
      expect(asShown(f)).toMatchObject({ does: "shut", heads: things.filter((t) => typeof t !== "string").length });
    }
    const g = foeFight([{ key: "scp_1048", in: true }, { key: "bear", fright: 7 }, "monitor"], ["hello"], { bars: 14 });
    expect([viewOf(g).door.slips, viewOf(playIn(g, 0)).door.slips]).toEqual([[g.things[0]], undefined]);
  });

  it("is let out of a door he holds, so alone in there it leaves nobody to hold it on", () => {
    const f = foeFight([{ key: "scp_1048", in: true }, "bear"], [], { bars: 9 });
    expect(viewOf(f).door).toMatchObject({ short: 2, hold: null, keepsNobody: true });
    const g = foeFight([{ key: "scp_1048", in: true }, { key: "chair", in: true }, "bear"], [], { bars: 12 });
    expect(asShown(g, "hold")).toMatchObject({ does: "shut", heads: 1 });
  });

  it("gets out twice in a fight at most, and a Little Bear without it stays in", () => {
    const f = foeFight([{ key: "scp_1048", in: true }, "bear"], ["duck"], { bars: 11, before: (_es, c) => void (c.gotOut = { [String(c.inCage[0])]: 2 }) });
    expect(asShown(f)).toMatchObject({ does: "shut", heads: 1 });
    const g = foeFight([{ key: "bear", in: true }, "bear"], ["duck"], { bars: 3 });
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 1 });
  });

  it("is shut in like anything else in its own room of Act 1, bears or none, and says nothing of them", () => {
    const f = foeFight([{ key: "scp_1048", in: true }, "bear"], ["duck"], { bars: 14, room: "room_1048" });
    expect([viewOf(f).door.slips, viewOf(f).things[0]!.foe]).toEqual([undefined, undefined]);
    expect(asShown(f)).toMatchObject({ does: "shut", heads: 1 });
  });
});
