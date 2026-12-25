// Three cards of 2026-12-24 that play with the cage's door, the push in it and its burst, played in a fight as the page plays
// them: Foot in the Door keeps the door open for a turn, Traffic Jam counts one push alone, and Stampede makes a burst worth
// it. The Hall Monitor and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import { enemyDef, legalActions, observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { NOBODY_LOOSE } from "../../mechanics/cage/ops/build.ts";
import { endForecast, payloadName } from "../../mechanics/cage/words.ts";
import { cageIn, edit, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn, thingId, viewOf } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const push = (key: string): number => (enemyDef(game.content, thingId(key)).mech!["cage"] as { push: number }).push;
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const nerveLeft = (f: FoeFight, i: number): number => read(f.s, f.game).enc.enemies.find((e) => e.uid === f.things[i])!.hp;
const doorOf = (f: FoeFight) => endForecast(read(f.s, f.game))!;
const ends = (f: FoeFight, payload: "press" | "hold" = "press"): string => payloadName(payload, read(f.s, f.game));
const plays = (f: FoeFight, i = 0): boolean => legalActions(f.game, f.s).some((l) => l.action.t === "play" && l.action.card === f.hand[i]);

describe("Foot in the Door", () => {
  it.each(TIERS)("keeps the door open where the bars hold: who is in there waits with every bar up, and next turn one door shuts on all of them (tier %i)", (tier) => {
    const f = foeFight([caged("moth"), caged("eyes"), "monitor"], [["foot_in_the_door", tier]], { bars: 40 });
    const g = playIn(f, 0);
    expect(doorOf(g)).toMatchObject({ press: "open", heads: 2, takes: 0, hold: null });
    expect(ends(g)).toBe("End turn: the door stays open");
    const { after } = asShown(g);
    expect([cage(after).inCage, cage(after).cells, cage(after).marks]).toEqual([f.things.slice(0, 2), [], []]);
    expect(cage(after).bars).toBe(40 + tier * 4 * 2);
    // One turn long.
    expect(doorOf(after)).toMatchObject({ press: "shut", heads: 2 });
    expect(asShown(after).heads).toBe(2);
  });

  // Regression (2026-12-24, BRIEF 5.160): the last thing sat in there turn after turn and hurt nobody, while he drew for his dares.
  it("is refused with nobody loose, and is not while somebody is still to come", () => {
    const f = foeFight([caged("moth"), caged("eyes")], ["foot_in_the_door"], { bars: 40 });
    const why = (x: FoeFight): string | null => {
      const { screen } = observe(x.game, x.s);
      return screen.view === "encounter" ? screen.hand[0]!.why : null;
    };
    expect([plays(f), why(f)]).toEqual([false, NOBODY_LOOSE]);
    expect(plays({ ...f, s: edit(f.s, (_es, c) => void (c.waiting = [thingId("monitor")]), f.game) })).toBe(true);
    const more = read(f.s, f.game).enc.waves[0] ?? { came: 0, due: null };
    expect(plays({ ...f, s: edit(f.s, (es) => void (es.enc.waves = [{ ...more, came: 0 }] as typeof es.enc.waves), f.game) })).toBe(true);
  });
});

describe("Traffic Jam", () => {
  it.each(TIERS)("counts one push of the cage's, the hardest or the weakest, for the door and all its numbers (tier %i)", (tier) => {
    const row = ["moth", "monitor", "eyes"];
    const f = foeFight([...row.map((k) => caged(k)), "rats"], [["traffic_jam", tier]], { bars: 1 });
    const all = row.map(push);
    expect(viewOf(f).push).toBe(all.reduce((a, b) => a + b, 0));
    const g = playIn(f, 0);
    const one = tier === 0 ? Math.max(...all) : Math.min(...all);
    expect(viewOf(g).push).toBe(one);
    expect(doorOf(g)).toMatchObject({ short: one - 1 });
    const end = asShown(edited(g, one));
    expect([end.does, end.heads]).toEqual(["shut", 3]);
    expect(cage(end.after).fam?.build?.jam).toBeUndefined();
  });
});

describe("Stampede", () => {
  it.each(TIERS)("a burst frightens everything with the push it had, to 1 short at most, and what got out makes no move (tier %i)", (tier) => {
    const f = foeFight([caged("moth"), caged("eyes"), "monitor"], [["stampede", tier]]);
    const g = playIn(f, 0);
    const all = viewOf(g).push;
    const loose = nerveLeft(g, 2);
    const { after, does, lost } = asShown(g);
    expect(does).toBe("burst");
    // The one that stood outside hits as ever.
    expect(lost).toBe(asShown(playIn(foeFight(["monitor"], ["stampede"]), 0)).lost);
    const n = all * (tier + 1);
    expect(nerveLeft(after, 2)).toBe(Math.max(1, loose - n));
    for (const i of [0, 1]) {
      const key = ["moth", "eyes"][i]!;
      expect([key, nerveLeft(after, i)]).toEqual([key, Math.max(1, nerve(key) - Math.floor(nerve(key) / 2) - n)]);
    }
    // For the one turn, and the bars it was short of stand.
    expect(cage(after).fam?.crowd?.stampede).toBeUndefined();
  });
});

/** The fight with this many bars up. */
function edited(f: FoeFight, bars: number): FoeFight {
  return { ...f, s: edit(f.s, (_es, c) => void (c.bars = bars), f.game) };
}
