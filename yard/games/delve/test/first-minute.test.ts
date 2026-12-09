// The Fell's first minute (LN27 (1); T5 r2): the starter holds cards that read where they stand, the first foes ask for
// an order, and fork fell-turn's two lines hold on the first fight the owner plays. The Work's rules on a fake fight,
// the real port on the pack's fight 1, the leaf's worth of a thing by where it stands, and the first fight's measure
// through the fork's own runner on dev seeds. The whole population's lines are in first-minute.soak.test.ts.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, step } from "../../../packages/core/src/index.ts";
import { encounterState, flat } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { foeId } from "../content/foes.ts";
import { LEADS } from "../content/acts.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";
import { magnitudeAt } from "../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { courseValue } from "../mechanics/course/value.ts";
import { work } from "../mechanics/course/work.ts";
import type { CourseState } from "../mechanics/types.ts";
import { FIRST_MINUTE, fellRecords, firstMinute } from "./helpers/first-minute.ts";
import { SLATE, callsOf, courseOf, fakeFight, hitsBy, lay, rulesOf } from "./helpers/fake-port.ts";

const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
const plain = (over: Partial<CourseState> = {}): CourseState => courseOf("fell", { seam: { metal: 0, ore: 0, start: 0 }, ...over });

describe("Drive Home reads what fired to its left (2.4)", () => {
  it("promise 25: hits M, and M more for each fire before it this Work: a card fired twice counts twice, and so does a thing standing to its left", () => {
    const r = rulesOf("fell");
    const alone = fakeFight();
    work(plain(), [lay(1, "drive", 0)], alone.port, r);
    expect(hitsBy(alone.calls, 1)).toEqual([M(SLATE)]);
    const last = fakeFight();
    work(plain(), [lay(2, "pick", 0), lay(3, "brace", 1), lay(1, "drive", 2)], last.port, r);
    expect(hitsBy(last.calls, 1)).toEqual([3 * M(SLATE)]);
    // Swing Through, a Pick fired twice, then Drive Home: four fires before it.
    const twice = fakeFight();
    work(plain(), [lay(4, "swing", 0), lay(2, "pick", 1), lay(3, "brace", 2), lay(1, "drive", 3)], twice.port, r);
    expect(hitsBy(twice.calls, 1)).toEqual([5 * M(SLATE)]);
    // A Cairn built in an earlier Work fires to its left at every Work, and raises it a tier.
    const c = plain();
    work(c, [lay(9, "cairn", 0)], fakeFight().port, r);
    const stood = fakeFight();
    work(c, [lay(1, "drive", 1)], stood.port, r);
    expect(hitsBy(stood.calls, 1)).toEqual([2 * M(SLATE + 1)]);
  });

  it("the same row in another order is worth less: Drive Home first hits once", () => {
    const r = rulesOf("fell");
    const first = fakeFight();
    work(plain(), [lay(1, "drive", 0), lay(2, "pick", 1), lay(3, "brace", 2)], first.port, r);
    expect(hitsBy(first.calls, 1)).toEqual([M(SLATE)]);
  });
});

describe("a wolf struck in the open snaps back (the Fell's first foes)", () => {
  const r = rulesOf("fell");

  it("promise 24: each hit on a foe that snaps, while no wall stands, is answered at once; a wall laid to the left of the hits turns every snap", () => {
    const open = fakeFight([{ hp: 100, snaps: 6 }]);
    work(plain(), [lay(1, "pick", 0), lay(2, "pick", 1), lay(3, "wall", 2)], open.port, r);
    expect(callsOf(open.calls, "snap").map((s) => s.amount)).toEqual([6, 6]);
    const walled = fakeFight([{ hp: 100, snaps: 6 }]);
    work(plain(), [lay(3, "wall", 0), lay(1, "pick", 1), lay(2, "pick", 2)], walled.port, r);
    expect(callsOf(walled.calls, "snap")).toEqual([]);
  });

  // Regression (T5 r3): Light the Room and Struck Lode, standing, struck every foe at every Work and drew a snap from
  // each, whatever the row; with the Tor snapping, their decks cleared 1 Fell act in 20. A snap answers the row laid.
  it("a thing that stood before this Work strikes a foe that snaps with no snap; a card laid this Work draws it", () => {
    const c = plain();
    work(c, [lay(9, "lightroom", 0)], fakeFight([{ hp: 1000, snaps: 6 }]).port, r);
    const stood = fakeFight([{ hp: 1000, snaps: 6 }]);
    work(c, [], stood.port, r);
    expect(hitsBy(stood.calls, 9).length).toBeGreaterThan(0);
    expect(callsOf(stood.calls, "snap")).toEqual([]);
    const laid = fakeFight([{ hp: 1000, snaps: 6 }]);
    work(c, [lay(1, "pick", 1)], laid.port, r);
    expect(callsOf(laid.calls, "snap").map((x) => x.amount)).toEqual([6]);
  });

  it("a foe the hit fells does not snap, nor one the hit's own card turns to stone, nor a foe with no snap", () => {
    const felled = fakeFight([{ hp: 5, snaps: 6 }, { hp: 100 }]);
    work(plain(), [lay(1, "pick", 0)], felled.port, r);
    expect(callsOf(felled.calls, "snap")).toEqual([]);
    const stoned = fakeFight([{ hp: 100, snaps: 6, night: true }]);
    work(plain(), [lay(1, "pail", 0)], stoned.port, r);
    expect(callsOf(stoned.calls, "snap")).toEqual([]);
    const quiet = fakeFight([{ hp: 100 }]);
    work(plain(), [lay(1, "pick", 0)], quiet.port, r);
    expect(callsOf(quiet.calls, "snap")).toEqual([]);
  });

  /** Fight 1 with only these cards in the deck, on a run seed: Wolves at the Fold. */
  const fold = (keys: readonly (keyof typeof KINDS)[], sd = 3): GameState =>
    encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: keys.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, sd);
  const uidOf = (s: GameState, k: keyof typeof KINDS, nth = 0): number => {
    const es: EncSim = encSim({ game, state: s, log: createLog(false) });
    return es.enc.piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]!.card === kindId(k))[nth]!;
  };
  const snapsIn = (s: GameState, payload: string): number => {
    const l = legalAction(game, s, `endTurn:${payload}`);
    if (l === null) throw new Error(`${payload} is not legal`);
    const r = step(game, cloneState(s), l.action, { events: true });
    if (!r.ok) throw new Error("refused");
    return flat(r.events).filter((e) => e.e === "hit" && e.target.unit === "player").length;
  };

  it("on the pack's fight 1, the front wolf snaps at Wren through the engine's own hit when the picks land in the open, and not when the wall is laid first", () => {
    expect(game.content.enemies[foeId("wolf")]!.mech?.["course"]).toMatchObject({ snaps: 6 });
    const s = fold(["pick", "pick", "wall", "brace", "brace", "brace"]);
    const [a, b, w] = [uidOf(s, "pick"), uidOf(s, "pick", 1), uidOf(s, "wall")];
    // The wolves' own turn hits too; the open row is hit twice more, once for each pick that lands and leaves the wolf up.
    expect(snapsIn(s, `${a}@0,${b}@1,${w}@2`) - snapsIn(s, `${w}@0,${a}@1,${b}@2`)).toBe(2);
  });
});

describe("the leaf's worth of a thing that stands reads where it stands", () => {
  // Regression (T5 r2): value.ts priced "the next card" and "every card to the right" by an average place, so a Hone on
  // the last block, which raises nothing, was worth as much as one with a block after it, and a Cairn on the first
  // block no more than one on the third.
  const at = (card: "hone" | "cairn", block: number): number => {
    const s = encounterState(game, { caseId: fightId(5), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, 1);
    const es = encSim({ game, state: s, log: createLog(false) });
    const c = es.enc.mech!["course"] as unknown as CourseState;
    c.built = [{ uid: 999, card: kindId(card), tier: 1, at: block, width: 1, health: 0, flat: false, n: 0 }];
    return courseValue(es, c);
  };
  it("a Hone with a block after it is worth more than one on the last block; a Cairn more the more blocks lie to its right", () => {
    expect(at("hone", 0)).toBeGreaterThan(at("hone", 3));
    expect(at("cairn", 0)).toBeGreaterThan(at("cairn", 2));
    expect(at("cairn", 2)).toBeGreaterThan(at("cairn", 3));
  });
});

describe("the first fight the owner plays asks for an order (fork fell-turn's lines, LN20 (1), LN23 (1))", () => {
  it("the starter holds a card that changes the cards to its right, a thing that stands, and a hit that reads what fired to its left", () => {
    const ops = STARTER.flatMap((k) => KINDS[k].course.ops.map((o) => o.op));
    expect(ops).toEqual(expect.arrayContaining(["tier", "twice", "follow"]));
    expect(STARTER.filter((k) => KINDS[k].course.kind === "stands").length).toBeGreaterThanOrEqual(2);
  });

  it(`Wolves at the Fold with the bare starter, 20 dev seeds, the reference player: order beats a random order in at least ${(FIRST_MINUTE.order * 100).toFixed(1)}% of turns, and a budget turn could replace under ${(FIRST_MINUTE.budget * 100).toFixed(1)}%`, async () => {
    const m = await firstMinute({ fights: [fightId(1)], decks: ["starter"], seeds: 20 });
    expect(m.orderBeatsRandom).toBeGreaterThanOrEqual(FIRST_MINUTE.order);
    expect(m.budgetTurn).toBeLessThan(FIRST_MINUTE.budget);
  }, 60_000);

  // T5 r3 looker-rules R3: the owner plays the Fell on Hard first, and the lines were read on Regular alone.
  it("on Hard, as the owner plays it first, the first fight with the bare starter and Hard's Rubble holds the same two lines", async () => {
    const m = await firstMinute({ fights: [fightId(1)], decks: ["starter"], seeds: 20, difficulty: "hard" });
    expect(m.orderBeatsRandom).toBeGreaterThanOrEqual(FIRST_MINUTE.order);
    expect(m.budgetTurn).toBeLessThan(FIRST_MINUTE.budget);
  }, 60_000);

  // Regression (LN32 (1)): the reference player won Wolves at the Fold on turn 1 with the bare starter on 2 of 20 seeds
  // at Regular and 3 at Hard, so the first fight's row was laid once and the fight was over. A third wolf now comes in
  // on turn 2, or at once when the first two fall.
  it("the reference player never wins the first fight on turn 1 with the bare starter, at Regular or Hard", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const recs = fellRecords({ fights: [fightId(1)], decks: ["starter"], seeds: 20, difficulty });
      expect(recs).toHaveLength(20);
      expect(recs.filter((r) => r.won && r.turns.length === 1).map((r) => [difficulty, r.seed])).toEqual([]);
    }
  }, 60_000);
});

describe("a lead says what it holds (LN27 (2))", () => {
  // Regression (T5 r2 looker-rules F7, looker-first-timer F11, looker-screen S13): every lead read "The Ice Cave (elite):
  // The Ice Cave", its text the fight's name again.
  it("no lead's text is its title, and each names the foes of its fight", () => {
    for (const l of LEADS) {
      expect(l.text).not.toBe(l.title);
      const c = game.content.cases[l.target.kind === "case" ? l.target.case : fightId(0)]!;
      for (const slot of c.enemies) expect(l.text).toContain(game.content.enemies[slot.enemy]!.name);
    }
  });
});
