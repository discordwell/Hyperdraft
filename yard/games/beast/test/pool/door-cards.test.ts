// Three cards of 2026-12-24 that play with the cage's door, the push in it and its burst, played in a fight as the page plays
// them: Foot in the Door keeps the door open for a turn, Traffic Jam counts one push alone, and Stampede makes a burst worth
// it. The Hall Monitor and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import { enemyDef, legalActions, observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { CHAINS } from "../../mechanics/cage/foes/scp_2317.ts";
import { NOBODY_LOOSE } from "../../mechanics/cage/ops/build.ts";
import { cagePush } from "../../mechanics/cage/rules.ts";
import { STORAGE } from "../../mechanics/cage/tuning.ts";
import { cageCardText, endForecast, payloadName } from "../../mechanics/cage/words.ts";
import { cageIn, edit, read } from "../helpers/cage-fixture.ts";
import { dareIn } from "../helpers/dare-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn, thingId, viewOf } from "../helpers/foe-fight.ts";
import { fakeRoom, playKind } from "../helpers/fake-room.ts";

const TIERS = [0, 1] as const;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const push = (key: string): number => (enemyDef(game.content, thingId(key)).mech!["cage"] as { push: number }).push;
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const nerveLeft = (f: FoeFight, i: number): number => read(f.s, f.game).enc.enemies.find((e) => e.uid === f.things[i])!.hp;
const doorOf = (f: FoeFight) => endForecast(read(f.s, f.game))!;
const ends = (f: FoeFight, payload: "press" | "hold" = "press"): string => payloadName(payload, read(f.s, f.game));
const plays = (f: FoeFight, i = 0): boolean => legalActions(f.game, f.s).some((l) => l.action.t === "play" && l.action.card === f.hand[i]);
const text = (k: KindKey, tier: 0 | 1): string => cageCardText(game, game.content.cards[kindId(k)]!, tier)!.replace(/ Quiet\.$/, "");

describe("the three door cards", () => {
  // As asked, 2026-12-24; Stampede and Foot in the Door's better face in fewer words, for a face holds 108 letters.
  it("say what was asked, on both faces, within the letters a face holds", () => {
    const said = (["foot_in_the_door", "traffic_jam", "stampede"] as const).map((k) => TIERS.map((t) => text(k, t)));
    expect(said).toEqual([
      ["The door stays open this turn. If the bars hold, everything in the cage waits there for next turn.", "The door stays open this turn. If the bars hold, everything in the cage waits and puts up 4 bars."],
      ["This turn, only the hardest push in the cage counts.", "This turn, only the weakest push in the cage counts."],
      ["This turn, a burst frightens everything by its push, and what got out loses its move. Used up. Loud 2.", "This turn, a burst frightens everything by twice its push, and what got out loses its move. Used up. Loud 2."],
    ]);
  });

  it("the list of what this turn holds says them without a second \"this turn\"", () => {
    const turn = (k: KindKey) => viewOf(playIn(foeFight([caged("moth"), "eyes"], [k], { bars: 40 }), 0)).turn;
    expect(turn("foot_in_the_door")).toEqual(["the door stays open. If the bars hold, everything in the cage waits there for next turn"]);
    expect(turn("traffic_jam")).toEqual(["only the hardest push in the cage counts"]);
    expect(turn("stampede")).toEqual(["a burst frightens everything by its push, and what got out loses its move"]);
  });
});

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

  it("what is loose makes its move all the same", () => {
    const hits = asShown(foeFight(["monitor"], [])).lost;
    const g = playIn(foeFight([caged("eyes"), "monitor"], ["foot_in_the_door"], { bars: 40 }), 0);
    expect([hits > 0, asShown(g).lost]).toEqual([true, hits]);
  });

  it("a cage that is short bursts as ever, and a door he holds shuts for its price with the foot out of it", () => {
    const g = playIn(foeFight([caged("moth"), "monitor"], [["foot_in_the_door", 1]], { bars: 0 }), 0);
    expect(doorOf(g)).toMatchObject({ press: "burst", foot: true });
    expect(ends(g, "hold")).toBe(`End turn: hold the door, foot out (take ${doorOf(g).hold})`);
    const burst = asShown(g).after;
    expect([cage(burst).inCage, cage(burst).cells.length, cage(burst).bars]).toEqual([[], 0, 0]);
    const held = asShown(g, "hold").after;
    expect([cage(held).inCage, cage(held).cells.length, cage(held).bars]).toEqual([[], 1, 0]);
  });

  it("no card and no Night Guard shuts the door on that turn", () => {
    const f = playIn(foeFight([caged("moth"), "guard"], ["foot_in_the_door", "slam", "over_shoulder"], { bars: 40 }), 0);
    // He would shut it after any card that leaves somebody in there.
    expect(cage(f).inCage).toEqual([f.things[0]]);
    const g = playIn(f, 1);
    expect([cage(g).inCage, cage(g).cells.length]).toEqual([[f.things[0]], 0]);
    const r = fakeRoom([{ nerve: 5, push: 2 }], { inside: [1], s: { bars: 9 } });
    playKind(r, "foot_in_the_door");
    playKind(r, "slam");
    expect([r.s.inCage, r.s.cells, r.said("build:footIn").length]).toEqual([[1], [], 1]);
  });

  it("a bet stays open with the door, for no door has judged it", () => {
    const f = playIn(playIn(foeFight([caged("moth"), "monitor", "eyes", "rats"], ["bet_i_can", "foot_in_the_door"], { bars: 90 }), 0), 1);
    expect(dareIn(f.s, f.game).open.length).toBe(1);
    const { after } = asShown(f);
    expect(dareIn(after.s, after.game).open.length).toBe(1);
  });

  it("SCP-2317 breaks its bars with the door open too, and those of nobody else are up", () => {
    const f = foeFight([caged("moth"), "scp_2317"], ["foot_in_the_door"], { bars: 40 });
    const on = { ...f, s: edit(f.s, (_es, c) => void (c.foes![String(f.things[1])]!.chains = { off: 2, of: CHAINS.of, each: CHAINS.each }), f.game) };
    const g = playIn(on, 0);
    expect(doorOf(g)).toMatchObject({ press: "open", heads: 1, takes: 2 * CHAINS.each });
    const { after } = asShown(g);
    expect([new Set(cage(after).inCage), cage(after).bars]).toEqual([new Set(f.things), 40 - 2 * CHAINS.each]);
  });

  it("is refused in a room one hand long, which has no next turn", () => {
    const f = foeFight([caged("moth"), "eyes"], ["foot_in_the_door"]);
    expect(plays(f)).toBe(true);
    expect(plays({ ...f, s: edit(f.s, (_es, c) => void (c.oneHand = { woken: [], trophies: [] }), f.game) })).toBe(false);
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

  it("with both down the weakest counts, whichever came first", () => {
    for (const order of [["base", "upgraded"], ["upgraded", "base"]] as const) {
      const r = fakeRoom([{ nerve: 5, push: 2 }, { nerve: 5, push: 7 }], { inside: [1, 2] });
      for (const tier of order) playKind(r, "traffic_jam", null, undefined, tier);
      expect(cagePush(r.s, r.port, r.ctx)).toBe(2);
    }
  });

  it("Little Bear halves the hardest first, and then the hardest is looked for", () => {
    const f = playIn(foeFight([caged("bear"), caged("eyes"), caged("monitor")], ["traffic_jam"]), 0);
    const [eyes, monitor] = [push("eyes"), push("monitor")];
    const [most, next] = eyes > monitor ? [eyes, monitor] : [monitor, eyes];
    expect(viewOf(f).push).toBe(Math.max(Math.floor(most / 2), next, push("bear")));
  });

  it("each sleeper that is awake counts as one thing, and with nobody in the cage there is no push", () => {
    const r = fakeRoom([{ nerve: 5, push: 9 }], { inside: [1], s: { stored: { who: ["moth"], awake: true } } });
    playKind(r, "traffic_jam", null, undefined, "upgraded");
    expect(cagePush(r.s, r.port, r.ctx)).toBe(STORAGE.push);
    const none = fakeRoom([{ nerve: 5, push: 9 }]);
    playKind(none, "traffic_jam");
    expect(cagePush(none.s, none.port, none.ctx)).toBe(0);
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

  it("a door that shuts, held or not, tramples nobody", () => {
    const g = playIn(foeFight([caged("moth"), "monitor"], ["stampede"]), 0);
    const loose = nerveLeft(g, 1);
    expect(nerveLeft(asShown(edited(g, 40)).after, 1)).toBe(loose);
    expect(nerveLeft(asShown(g, "hold").after, 1)).toBe(loose);
  });

  it("leaves every bar up, for nobody who got out breaks one", () => {
    const g = edited(playIn(foeFight([caged("eyes"), caged("moth"), "monitor"], ["stampede"]), 0), 3);
    expect(cage(asShown(g).after).bars).toBe(3);
  });

  it("SCP-2317 does not get out, so it comes at him all the same", () => {
    const f = foeFight([caged("moth"), "scp_2317"], ["stampede"]);
    const on = { ...f, s: edit(f.s, (_es, c) => void (c.foes![String(f.things[1])]!.chains = { off: 3, of: CHAINS.of, each: CHAINS.each }), f.game) };
    const { after, lost } = asShown(playIn(on, 0));
    expect([lost, cage(after).inCage]).toEqual([3 * CHAINS.each, [f.things[1]]]);
  });
});

/** The fight with this many bars up. */
function edited(f: FoeFight, bars: number): FoeFight {
  return { ...f, s: edit(f.s, (_es, c) => void (c.bars = bars), f.game) };
}
