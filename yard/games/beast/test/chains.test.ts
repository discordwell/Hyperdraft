// The Doorman at the Chains (2026-12-24, asked for so): his second form in one of the three ways he fights at the gate, with
// SCP-2317 in the cage (mechanics/cage/foes/scp_2317.ts, mechanics/cage/gate.ts). What the page and the text game say before
// a turn's end is held to what the end then does.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/text.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { GATES, foeId } from "../content/act3/index.ts";
import { ACT_THREE_THINGS } from "../content/act3/things.ts";
import { LOOSE, HARD } from "../content/fights.ts";
import { risenBlowOf } from "../content/hard.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { CHAINS } from "../mechanics/cage/foes/scp_2317.ts";
import { act, cageIn, edit, flat, putIn, read } from "./helpers/cage-fixture.ts";
import { dareIn } from "./helpers/dare-fixture.ts";
import { asShown, foeFight, lineOf, playIn, press, shown, viewOf } from "./helpers/foe-fight.ts";
import type { FoeFight, FoeFightOpts } from "./helpers/foe-fight.ts";

const [HIM, IT] = [foeId("gate_chains") as string, foeId("scp_2317") as string];
const { each, of } = CHAINS;

/** The fight at the gate with the chains, his first form at his nerve and in the cage. */
function gate(hand: readonly KindKey[] = [], flags: readonly string[] = [], difficulty: "regular" | "hard" = "regular"): GameState {
  const deck = [...hand, ...Array.from({ length: 12 }, (): KindKey => "duck")].map((k) => ({ card: kindId(k), upgraded: false, tier: 0 }));
  return encounterState(game, { caseId: GATES.chains, difficulty, soured: false, deck, relics: [], flags: flags as never, hp: 70 }, 1);
}
const ends = (s: GameState, payload = "press") => act(s, `endTurn:${payload}`, game);
const board = (s: GameState): string[] => read(s, game).enc.enemies.map((e) => e.enemy as string);
/** Sets the bars and his health, and puts the Doorman in the cage where asked. */
const set = (s: GameState, to: { readonly bars?: number; readonly hp?: number; readonly block?: number; readonly him?: true }): GameState =>
  edit(s, (es, c) => {
    if (to.bars !== undefined) c.bars = to.bars;
    if (to.hp !== undefined) es.run.hp = to.hp;
    if (to.block !== undefined) es.enc.player.block = to.block;
    if (to.him === true) putIn(es, c, es.enc.enemies[0]!.uid);
  }, game);
const text = (s: GameState): string => renderObservation(observe(game, s));

/** The fight on the first turn of his second form. */
const second = (flags: readonly string[] = [], difficulty?: "hard"): GameState => ends(set(gate([], flags, difficulty), { him: true, bars: 90 })).state;

/** SCP-2317 in the cage beside the row given, with this many of its chains off, on his turn. */
function chained(off: number, row: Parameters<typeof foeFight>[0] = [], hand: Parameters<typeof foeFight>[1] = [], opts: FoeFightOpts = {}): FoeFight {
  const f = foeFight([...row, "scp_2317"], hand, opts);
  return { ...f, s: edit(f.s, (_es, c) => void (c.foes![String(f.things.at(-1))]!.chains = { off, of, each }), f.game) };
}
const offIn = (f: FoeFight): number => cageIn(f.s, f.game).foes![String(f.things.at(-1))]!.chains!.off;

describe("the Doorman at the Chains", () => {
  it("comes back with SCP-2317 in the cage, and nobody the run walked past", () => {
    const s = second([LOOSE[HARD[0]!]!]);
    expect(board(s)).toEqual([HIM, IT]);
    expect(cageIn(s, game).inCage).toEqual([read(s, game).enc.enemies[1]!.uid]);
    expect(cageIn(s, game).waiting).toBeUndefined();
    expect(cageIn(s, game).gate).toEqual({ stage: "two", since: 1 });
  });

  it("takes one chain off at each turn's start, seven in all, and each makes it push as much harder", () => {
    let s = second();
    const pushes: number[] = [];
    for (let turn = 0; turn < of + 2; turn++) {
      const v = cageIn(s, game);
      pushes.push(v.foes![String(v.inCage[0])]!.chains!.off * each);
      s = ends(set(s, { bars: 60, hp: 70 })).state;
    }
    expect(pushes).toEqual([1, 2, 3, 4, 5, 6, 7, 7, 7].map((n) => n * each));
  });

  it("hits every second turn, and harder on Hard by the number his way has there", () => {
    const lost = (from: GameState): number[] => {
      let s = from;
      return [1, 2, 3, 4].map(() => {
        s = ends(set(s, { bars: 90, hp: 70, block: 0 })).state;
        return 70 - s.run.hp;
      });
    };
    const { blow = 0 } = risenBlowOf("chains");
    expect(blow).toBeGreaterThan(0);
    expect(lost(second())).toEqual([0, 14, 0, 16]);
    expect(lost(second([], "hard"))).toEqual([0, 14 + blow, 0, 16 + blow]);
  });

  it("is over with one door that holds them both: SCP-3125's room stands open and SCP-2317 is gone", () => {
    const both = ACT_THREE_THINGS.gate_chains.push + each;
    const s = set(second(), { him: true, bars: both });
    expect(text(s)).toContain("the door shuts on one");
    const r = ends(s);
    expect(board(r.state)).toEqual([foeId("door")]);
    expect(cageIn(r.state, game).inCage).toEqual([]);
    expect(cageIn(r.state, game).cells.map((c) => [...c.kinds])).toEqual([[foeId("gate_one")], [HIM]]);
    // One bar less, and he gets out while it stays.
    const short = ends(set(second(), { him: true, bars: both - 1 }));
    expect(board(short.state)).toEqual([HIM, IT]);
    expect(cageIn(short.state, game).inCage).toEqual([read(short.state, game).enc.enemies[1]!.uid]);
  });
});

describe("SCP-2317 on its chains", () => {
  it("breaks as many bars as it pushes where they hold, and shuts no cell", () => {
    const f = chained(3, [], [], { bars: 14 });
    expect(viewOf(f).push).toBe(3 * each);
    expect(viewOf(f).door).toMatchObject({ press: "holds", heads: 0, short: 0, takes: 3 * each, hold: null });
    const before = shown(f), r = press(f);
    expect([r.lost, before.lost]).toEqual([0, 0]);
    expect(r.signs).toEqual(before.signs);
    expect(r.said[0]).toBe(`SCP-2317 pushes, and ${3 * each} bars break.`);
    expect(cageIn(r.after.s, f.game)).toMatchObject({ bars: 14 - 3 * each, cells: [], marks: [] });
  });

  it("comes through bars too few: they take the first of its push, his Block the next, and one more chain is off", () => {
    const f = chained(4, [], [], { bars: 5 });
    const hits = 4 * each - 5;
    expect(viewOf(f).door).toMatchObject({ press: "burst", heads: 0, short: hits, hold: 2 * hits, stays: { uid: f.things[0], hits } });
    const before = shown(f), r = press(f);
    expect([before.lost, r.lost]).toEqual([hits, hits]);
    expect(r.signs).toEqual(before.signs);
    // The chain it tore off, and the one the next turn starts with.
    expect([cageIn(r.after.s, f.game).bars, offIn(r.after)]).toEqual([0, 6]);
    const blocked = { ...f, s: set(f.s, { block: 4 }) };
    expect(press(blocked).lost).toBe(hits - 4);
  });

  it("is held for the usual price, and tears no chain off then", () => {
    const f = chained(4, [], [], { bars: 5 });
    const r = press(f, "hold");
    expect([r.lost, shown(f, "hold").lost]).toEqual([2 * (4 * each - 5), 2 * (4 * each - 5)]);
    expect([cageIn(r.after.s, f.game).bars, offIn(r.after)]).toEqual([0, 5]);
  });

  it("pushes no harder for a noise, and no card shuts it in", () => {
    const f = chained(2, ["moth"], ["hello", "hundred_days", "slam"], { bars: 30 });
    const loud = playIn(f, 0);
    expect([lineOf(loud, 1).push, lineOf(loud, 1).panic]).toEqual([2 * each, 0]);
    expect(text(f.s)).toContain("nobody in the cage can be shut in");
    expect(() => playIn(f, 1)).toThrow();
    const slammed = playIn(f, 2);
    expect(cageIn(slammed.s, f.game)).toMatchObject({ bars: 30, cells: [], inCage: [f.things[1]] });
  });

  it("is counted by the cards that count the cage, and its push is halved by the one that calms", () => {
    const f = chained(4, ["moth"], ["there_there", "head_count", "cage_match"], { bars: 30 });
    const push = 4 * each;
    expect(lineOf(playIn(f, 0), 1).push).toBe(push / 2);
    // The card itself is gone from the hand, and one is drawn for SCP-2317 beside its own.
    expect(viewOf(f).picks.soothe).toBe(f.things[1]);
    const hand = (x: FoeFight): number => read(x.s, f.game).enc.piles.hand.length;
    expect(hand(playIn(f, 1))).toBe(hand(f) - 1 + 2);
  });

  it("is said before the turn ends, in the words the control has", () => {
    const say = (f: FoeFight): string => text(f.s);
    expect(say(chained(3, [], [], { bars: 14 }))).toContain(`End of turn: the bars hold, and ${3 * each} bars break.`);
    expect(say(chained(3, [], [], { bars: 14 }))).toContain(`End turn: the bars hold (${3 * each} break)`);
    const short = say(chained(4, [], [], { bars: 5 }));
    expect(short).toContain(`End turn: the bars give (it hits for ${4 * each - 5})`);
    expect(short).toContain(`the bars give: SCP-2317 hits you for ${4 * each - 5} and breaks every bar, and one more chain comes off it`);
  });

  // A door that shuts on nobody judges no dare, and only a burst loses it: the dare's own line names both ends.
  it("leaves a dare open where the bars hold or he holds the door, and loses it as they give", () => {
    const f = chained(3, [], ["last_to_leave"], { bars: 14 });
    const dared = playIn(f, 0).s;
    const line = (s: GameState): string => /Let the cage burst.*?stays open\./.exec(text(s))?.[0] ?? "";
    const open = (s: GameState): number => dareIn(s, f.game).open.length;
    expect([open(dared), line(dared), open(ends(dared).state)]).toEqual([1, "", 1]);
    const short = set(dared, { bars: 2 });
    expect(line(short)).toBe("Let the cage burst at this turn's end and it is lost; hold the door and it stays open.");
    expect([open(ends(short, "hold").state), open(ends(short).state)]).toEqual([1, 0]);
  });
});
