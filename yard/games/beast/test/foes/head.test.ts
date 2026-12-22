// The Head of the Table (mechanics/cage/foes/head.ts): it goes in last. While anyone else is loose it waits, alone.

import { describe, expect, it } from "vitest";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { cageEvents, cageIn, endTurn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const at = (key: string, fright: number): ThingPut => ({ key, fright });

describe("the Head of the Table", () => {
  it("nerve 24, push 9: with anyone else loose it waits, Fright past its nerve is panic, and it hits", () => {
    const f = foeFight([at("head", 20), "specimen"], ["surprise", "surprise"]);
    expect(lineOf(f, 0)).toMatchObject({ nerve: 24, push: 9, waits: true });
    expect(lineOf(f, 1).waits).toBeUndefined();
    const g = playIn(playIn(f, 0, 0), 1, 0);
    expect([inside(g), lineOf(g, 0)]).toMatchObject([[], { waits: true, fright: 32, panic: 8 }]);
    expect(asShown(g).lost).toBe(3);
  });

  it("nobody waits for it: a Clerk at his nerve runs in, and it goes on waiting for the other", () => {
    const f = foeFight([at("head", 24), at("clerk", 11), "clerk"], ["surprise"]);
    const g = playIn(f, 0, 1);
    expect([inside(g), lineOf(g, 0).waits, lineOf(g, 1).waits]).toEqual([[1], true, undefined]);
  });

  it("as the last of the others runs in it goes in right behind them on the same card, wherever it stands", () => {
    for (const row of [[at("head", 24), at("clerk", 8)], [at("clerk", 8), at("head", 24)]]) {
      const clerk = row.findIndex((x) => typeof x !== "string" && x.key === "clerk");
      const g = playIn(foeFight(row, ["surprise"]), 0, clerk);
      expect(inside(g)).toEqual([clerk, 1 - clerk]);
      expect(cageEvents(g.events).filter((e) => e.startsWith("ran"))).toHaveLength(2);
      expect(viewOf(g).push).toBe(9 + 1 + 4 + 2);
    }
  });

  it("short of its nerve then, it stays loose and waits no more", () => {
    const g = playIn(foeFight([at("head", 10), at("clerk", 8)], ["surprise", "jump_scare"]), 0, 1);
    expect([inside(g), lineOf(g, 0).waits]).toEqual([[1], undefined]);
    expect(inside(playIn(g, 1, 0))).toEqual([1, 0]);
  });

  it("the Clerk it calls in is somebody else, and it waits for him too", () => {
    const s = encounterState(game, { caseId: pieceCaseId({ key: "a2_meeting" }), difficulty: "regular", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1);
    const after = { game, s: endTurn(s, "press", game).state, things: [], hand: [] };
    expect(viewOf(after).things.map((x) => x.waits === true)).toEqual([true, false, false]);
  });

  it("all three are in behind one door: the Head past its nerve first or last, then the Clerks", () => {
    const f = foeFight([at("head", 22), at("clerk", 9), at("clerk", 9)], ["hello"], { bars: 40 });
    const g = playIn(f, 0);
    expect(inside(g)).toEqual([1, 2, 0]);
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 3 });
  });

  it("one that gets out of the cage is loose, and it waits for that one again", () => {
    const f = foeFight([at("head", 24), { key: "clerk", in: true }, at("specimen", 0)], ["duck"]);
    const out = asShown(f).after;
    expect([inside(out), lineOf(out, 0).waits]).toEqual([[], true]);
  });

  it("two of them never keep each other out", () => {
    const g = playIn(foeFight([at("head", 20), at("head", 4)], ["surprise"]), 0, 0);
    expect(inside(g)).toEqual([0]);
  });
});
