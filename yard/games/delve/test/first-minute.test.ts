// The meadow's first minute (LN27 (1); T5 r2): the starter holds cards that read where they stand, the first foes ask
// for an order, and fork fell-turn's two lines hold on a run's first fight. The Work's rules on a fake
// fight, the real port on the pack's fight 1 (Drive Home's count, round 5, promise 25; the snap, promise 24), the
// leaf's worth of a thing by where it stands, and the first fight's measure through the fork's own runner on dev seeds.
// The whole population's lines are in first-minute.soak.test.ts. Drive Home's every case, and its breaks, are in
// work.test.ts.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, step } from "../../../packages/core/src/index.ts";
import { encounterState, flat } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { foeId } from "../content/foes.ts";
import { LEADS } from "../content/acts.ts";
import { KINDS, STARTER, kindId, type KindKey } from "../mechanics/course/kinds.ts";
import { magnitudeAt } from "../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { courseValue } from "../mechanics/course/value.ts";
import { work } from "../mechanics/course/work.ts";
import type { CourseState } from "../mechanics/types.ts";
import { FIRST_MINUTE, SECOND_FIGHT_DECKS, fellRecords, firstMinute } from "./helpers/first-minute.ts";
import { BLUESILVER, STARTER_TIER, STONE, callsOf, courseOf, fakeFight, hitsBy, lay, rulesOf } from "./helpers/fake-port.ts";

const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
const plain = (over: Partial<CourseState> = {}): CourseState => courseOf("fell", { seam: { metal: 0, ore: 0, start: 0 }, ...over });

/** The pack's fight 1, Wolves at the Door, with only these cards in the deck, on a run seed, at Regular. */
const firstFight = (keys: readonly KindKey[], sd = 3): GameState =>
  encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: keys.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, sd);

/** The uid of the `nth` card of kind `k` in the hand. */
const uidOf = (s: GameState, k: KindKey, nth = 0): number => {
  const es: EncSim = encSim({ game, state: s, log: createLog(false) });
  return es.enc.piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]!.card === kindId(k))[nth]!;
};

/** The events of the step that works the row `payload` from `s`, which it leaves as it was. */
const workEvents = (s: GameState, payload: string) => {
  const l = legalAction(game, s, `endTurn:${payload}`);
  if (l === null) throw new Error(`${payload} is not legal`);
  const r = step(game, cloneState(s), l.action, { events: true });
  if (!r.ok) throw new Error("refused");
  return flat(r.events);
};

describe("Drive Home counts the Cairns standing on the course as it fires (2.4; round 5)", () => {
  // The meadow's draw is its four blocks and two more, so a deck of six is the whole first hand. No card in it but the
  // Pick hits, and no row below lays the Pick, so every hit on a foe in the step is Drive Home's.
  const DECK: readonly KindKey[] = ["cairn", "wall", "lamp", "drive", "swing", "pick"];
  const s = firstFight(DECK);
  /** Drive Home's hits when `row` (kinds and blocks, left to right) is worked on the first turn, through the real port. */
  const drive = (row: readonly (readonly [KindKey, number])[]): number[] =>
    workEvents(s, row.map(([k, at]) => `${uidOf(s, k)}@${at}`).join(",")).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [e.amount] : []));

  // A3 r1 (bold B2): Drive Home's hits are separate, each of its size.
  it("promise 25: on the first fight, through the engine, the starter's Cairn built to its left gives Drive Home two hits a tier up, and Swing Through before it twice that; a wall and a Lampstone laid with it add nothing", () => {
    expect(DECK.filter((k) => KINDS[k].course.ops.some((o) => o.op === "hit" || o.op === "hitPer" || o.op === "stone"))).toEqual(["pick"]);
    for (const k of DECK) expect(uidOf(s, k), `${k} in the first hand`).toBeDefined();
    expect(drive([["cairn", 0], ["drive", 1]])).toEqual([M(BLUESILVER), M(BLUESILVER)]);
    expect(drive([["cairn", 0], ["swing", 1], ["drive", 2]])).toEqual(new Array(4).fill(M(BLUESILVER)));
    expect(drive([["cairn", 0], ["wall", 1], ["lamp", 2], ["drive", 3]])).toEqual([M(BLUESILVER), M(BLUESILVER)]);
  });

  it("the same cards in another order are worth less: laid before the Cairn it counts, Drive Home hits once", () => {
    // Nothing stands yet as it fires: M.
    expect(drive([["drive", 0], ["cairn", 1], ["wall", 2]])).toEqual([M(STONE)]);
    // The Cairn stands to its left: it counts, and raises it a tier.
    expect(drive([["cairn", 0], ["drive", 1], ["wall", 2]])).toEqual([M(BLUESILVER), M(BLUESILVER)]);
  });

  it("the fake fight's starter tier is the pack's, so an edge raised past it in work.test is one the game calls raised", () => {
    expect(game.content.tuning.starterTier).toBe(STARTER_TIER);
  });

  it("a card laid before it adds nothing: a Pick and a Brace before it with nothing standing leave it at M", () => {
    const f = fakeFight();
    work(plain(), [lay(2, "pick", 0), lay(3, "brace", 1), lay(1, "drive", 2)], f.port, rulesOf("fell"));
    expect(hitsBy(f.calls, 1)).toEqual([M(STONE)]);
  });
});

describe("a wolf struck in the open snaps back (the meadow's first foes)", () => {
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
  // each, whatever the row; with the Tor snapping, their decks cleared 1 meadow act in 20. A snap answers the row laid.
  // A3 r1: the spike that strikes standing is Struck Lode (the pool's Light the Room strikes nothing, bold B3).
  it("a thing that stood before this Work strikes a foe that snaps with no snap; a card laid this Work draws it", () => {
    const c = plain();
    work(c, [lay(9, "lode", 0)], fakeFight([{ hp: 1000, snaps: 6 }]).port, r);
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

  const snapsIn = (s: GameState, payload: string): number => workEvents(s, payload).filter((e) => e.e === "hit" && e.target.unit === "player").length;

  it("on the pack's fight 1, the front wolf snaps at Wren through the engine's own hit when the picks land in the open, and not when the wall is laid first", () => {
    expect(game.content.enemies[foeId("wolf")]!.mech?.["course"]).toMatchObject({ snaps: 6 });
    const s = firstFight(["pick", "pick", "wall", "brace", "brace", "brace"]);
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

describe("a run's first fight asks for an order (fork fell-turn's lines, LN20 (1), LN23 (1))", () => {
  // LN109 (2026-12-11, the maintainer): the starter is plain hits and guards. It still holds a card that changes the card
  // to its right (the Chisel) and two things that stand (LN20 (1)), and no road's scaler or a card a scaler counts, so no
  // card of it carries a deck (bold.far-stronger: Drive Home took 55% of the starter's damage for 30% of the effort while
  // the starter held it, its Cairn, Read the Grain and Swing Through).
  it("the starter holds a card that changes the next card and two things that stand, and no road's scaler or anything a scaler counts", () => {
    const ops = STARTER.flatMap((k) => KINDS[k].course.ops.map((o) => o.op));
    expect(ops).toEqual(expect.arrayContaining(["tier", "guard"]));
    expect(STARTER.filter((k) => KINDS[k].course.kind === "stands").length).toBeGreaterThanOrEqual(2);
    expect(STARTER.filter((k) => ["drive", "cairn", "grain", "swing", "fold", "temper"].includes(k))).toEqual([]);
    expect(ops.filter((o) => o === "hitStanding" || o === "twice" || o === "foldMend" || o === "edgeTier")).toEqual([]);
  });

  // LN110 (2026-12-11, the maintainer's ruling for T5 round 9): the lines are read on the deck a player holds from the
  // second fight on (helpers/first-minute.ts SECOND_FIGHT_DECKS: the starter with each road's first-morning card and its
  // first reward not a copy), not on LN109's bare starter, whose plain hits and guards cannot care for their order. T5 r9
  // fixer, 20 dev seeds, the reference player, on Wolves at the Door: order beats a random order in 31.2% of turns at
  // Regular and 35.4% on Hard (the cairn road's deck 37.7% and 43.5%, the mason's 30.0% and 24.6%, the smith's 28.6% and
  // 36.8%), and a budget turn could replace 6.7% and 9.2% (the cairn road and the mason 0%: a Cairn or the Fold and a
  // wall stand from the first hand; the smith's 13.5% and 18.8%: its Temper has no worked edge to count yet). The bare
  // starter, beside them as information: 30.5% and 14.4% at Regular, 27.9% and 13.9% on Hard. The order line is not
  // reached; by LN110 it goes to A3 by ask T5-first-minute, with its cause, and is no open item of this stage. Held as a
  // known failure, so the test turns red when the lines are reached and is then made a plain test again.
  it.fails(`Wolves at the Door with the second fight's decks, 20 dev seeds, the reference player: order beats a random order in at least ${(FIRST_MINUTE.order * 100).toFixed(1)}% of turns, and a budget turn could replace under ${(FIRST_MINUTE.budget * 100).toFixed(1)}%`, async () => {
    const m = await firstMinute({ fights: [fightId(1)], decks: SECOND_FIGHT_DECKS, seeds: 20 });
    expect(m.fights).toBe(60);
    expect(m.orderBeatsRandom).toBeGreaterThanOrEqual(FIRST_MINUTE.order);
    expect(m.budgetTurn).toBeLessThan(FIRST_MINUTE.budget);
  }, 60_000);

  // T5 r3 looker-rules R3: the lines were read on Regular alone, and they must hold on Hard too.
  it.fails("on Hard, the first fight with the second fight's decks and Hard's Rubble holds the same two lines", async () => {
    const m = await firstMinute({ fights: [fightId(1)], decks: SECOND_FIGHT_DECKS, seeds: 20, difficulty: "hard" });
    expect(m.fights).toBe(60);
    expect(m.orderBeatsRandom).toBeGreaterThanOrEqual(FIRST_MINUTE.order);
    expect(m.budgetTurn).toBeLessThan(FIRST_MINUTE.budget);
  }, 60_000);

  // LN110: the cairn road's and the mason's second-fight decks open with a thing standing, so next to no turn of theirs is
  // one a budget turn could replace (2026-12-23: one of the 180 or so, in which the Fold and the wall wait in hand); the
  // line LN110 moves to them holds there.
  it("the cairn road's and the mason's second-fight decks have next to no turn a budget turn could replace on Wolves at the Door, at Regular and Hard", async () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const m = await firstMinute({ fights: [fightId(1)], decks: ["starter+drive+cairn", "starter+fold+wall"], seeds: 20, difficulty });
      expect(m.budgetTurn, difficulty).toBeLessThan(0.01);
    }
  }, 60_000);

  // Regression (LN32 (1)): the reference player won the first fight (then Wolves at the Fold) on turn 1 with the bare
  // starter on 2 of 20 seeds at Regular and 3 at Hard, so its row was laid once and the fight was over. A third wolf
  // now comes in on turn 2, or at once when the first two fall.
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
