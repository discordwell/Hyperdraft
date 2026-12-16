// T5 r1 p1 triage: the defects the probes' players found (runs/only-skating/results/T5/r1/p1/triage.md), one test a
// finding, each failing on the lane as the probes found it. The finding's number is the report's.

import { describe, expect, it } from "vitest";
import type { ActNo, Game, Json, MapState, MapStop, RunState, StopKind } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseId, cardId, initialRun, observe, seed, stopId, wordsOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, fight, foe } from "../content/keys.ts";
import { debtHub } from "../mechanics/debt/hub.ts";
import { weighGift } from "../mechanics/debt/weigh.ts";
import { CARD_DEFS } from "../mechanics/line/cards.ts";
import { lineNarrate } from "../mechanics/line/observe.ts";
import { cardLineOf } from "../mechanics/line/data.ts";
import { lineCounts } from "../mechanics/line/counts.ts";
import type { Debt, DebtRun, Gift, LineState } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, fightOf, lineIn, play, read } from "./helpers/fight.ts";
import { FX, fixture, foesOn, handUid, plantHand, withContent, withTuning } from "./helpers/fixture.ts";

// ---- finding 2: the seams between acts play no scene ---------------------------------------------------------------

describe("finding 2: every seam between acts plays a scene (B5.14-seam-shown, gate content.act-seams)", () => {
  // first-timer-a: "ACT TWO: NO MAN'S LAND." and "ACT THREE: THE DEEP END." are single lines followed by a fight. The
  // story has the scenes (bible/story.ts a1-close, a2-open, a2-close, a3-open); the pack's acts carry none of them.
  it("finding 2: each act that leads to another has a closing, or the next act an opening", () => {
    const acts = game.content.acts;
    const rowScene = (act: number) => (game.content.map?.scenes ?? []).some((x) => x.act === act && x.row === 0);
    for (let i = 0; i + 1 < acts.length; i++) {
      const scenes = (acts[i]!.closing?.length ?? 0) + (acts[i + 1]!.opening?.length ?? 0) + (rowScene(acts[i + 1]!.act) ? 1 : 0);
      expect(scenes, `the seam from act ${acts[i]!.act} to act ${acts[i + 1]!.act}`).toBeGreaterThan(0);
    }
  });
});

// ---- finding 5: the weighing never reads fork letoff-when ----------------------------------------------------------

/** The weighing's road through an act (test/weigh.test.ts): the stash at 2, Rests at 5 and 10, the boss after. */
const KINDS = {
  first: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 0 },
  fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 6 },
  hard: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 3 },
  stash: { does: { does: "prize", relics: 2 }, word: "Stash", weight: 2 },
  rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 2 },
  shop: { does: { does: "fence" }, word: "Shop", weight: 2 },
} as const;
const ROAD: readonly StopKind[] = ["first", "fight", "stash", "fight", "fight", "rest", "hard", "fight", "shop", "fight", "rest"];
const CASES: Readonly<Record<string, string>> = { first: FX.rail, fight: FX.carry, hard: FX.hard };

/** The fixture of three acts on a map, with the debt's switches set. */
const onMap = (g: Game): Game =>
  withContent((c) => ({ ...c, map: { kinds: KINDS, last: { word: "Boss" }, rows: ROAD.length, width: [1, 1] }, acts: [c.acts[0], { ...c.acts[0], act: 2 }, { ...c.acts[0], act: 3 }] }), g);

function roadAt(act: ActNo, at: number): MapState {
  const stops: MapStop[] = ROAD.map((kind, row) => ({ id: stopId(row, 0), row, col: 0, kind, case: CASES[kind] === undefined ? null : caseId(CASES[kind]!), to: [stopId(row + 1, 0)] }));
  stops.push({ id: stopId(ROAD.length, 0), row: ROAD.length, col: 0, kind: LAST_STOP, case: null, to: [] });
  return { act, stops, at: stopId(at, 0), taken: stops.slice(0, at + 1).map((s) => s.id), passed: [] };
}

const noDebts = (extra: Partial<DebtRun> = {}): DebtRun => ({ owed: [] as Debt[], free: [], letOff: 0, nextId: 1, offer: null, offers: [], ...extra });

function runAt(g: Game, act: ActNo, deck: readonly CardKey[], at: number): RunState {
  const run = initialRun(g, { seed: seed(1), difficulty: "regular", forced: {}, deck: deck.map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })), hp: 70, gold: 99, relics: [], flags: [] });
  run.act = act;
  run.map = roadAt(act, at);
  run.mech = { ...run.mech, [DEBT]: noDebts() };
  return run;
}

/** A deck of six half turns (sim7.py's spin deck): it turns 720s by the weighing's own count. */
const SPIN: readonly CardKey[] = [...STARTER, "five_forty", "three_sixty", "wind_up"];

describe("finding 5: the weighing prices a let-off the arm allows (fork letoff-when, LN345, LN373)", () => {
  // model-a 4, model-b 5: weigh.ts sets p, the chance a 720 lets the debt go before its boss, from the deck's half turns
  // alone. Under `standing` no debt goes before its Bailiff stands, so every gift's Bailiff comes in and the weighing
  // still prices him at (1 - p). The fork's standing arm was read through that weighing: weighed 18 of 200 against never
  // 35 (the selective drafter's chunks, triage scratch forks/letoff-when-standing.json).
  it("finding 5: under letoff-when standing, a gift at a mid-act Rest is worth less to a spin deck than under owes", () => {
    for (const gift of ["nerve", "luck", "speed"] as const satisfies readonly Gift[]) {
      const owes = onMap(withTuning({}, fixture, { letoffWhen: "owes" }));
      const standing = onMap(withTuning({}, fixture, { letoffWhen: "standing" }));
      const a = weighGift(owes, runAt(owes, 1, SPIN, 5), noDebts(), gift, 0);
      const b = weighGift(standing, runAt(standing, 1, SPIN, 5), noDebts(), gift, 0);
      expect(b, `${gift}: standing ${b.toFixed(2)} against owes ${a.toFixed(2)}`).toBeLessThan(a);
    }
  });
});

// ---- finding 6: Grip's Hold works while Grip's Bailiff stands -------------------------------------------------------

describe("finding 6: a gift does not work while its Bailiff stands, Grip's Hold included (promise 15)", () => {
  // model-c run 1, lines 73-75: "Hold keeps the line: 0 Hold left." while the screen said "Grip's Bailiff stands: Grip
  // does not work while he does". line/state.ts `initLine` gives the first line Grip's Hold as the fight starts, before
  // the boss's first turn start brings the Bailiff in.
  it("finding 6: owing Grip into a boss fight, once its Bailiff stands the line has no Hold from Grip", () => {
    const deck: readonly CardKey[] = [...STARTER, "ollie", "ollie"];
    const s = fightOf(fixture, FX.boss, deck, { debt: (r) => ({ ...r, owed: [{ id: 1, gift: "grip", from: "rest" }], nextId: 2 }) });
    expect(debtIn(fixture, s).standing.map((b) => b.debt), "Grip's Bailiff stands at the boss's first turn").toEqual([1]);
    expect(lineIn(fixture, s).hold).toBe(0);
  });
});

// ---- finding 7: a landing's rest goes to the leftmost foe, not the next ---------------------------------------------

describe("finding 7: a landing that fells its foe carries on to the next foe standing (promise 6)", () => {
  // model-a, model-c, model-d, first-timer-a and first-timer-b: "Crawler 2 is defeated. Greedygut is hit for 12", with
  // Crawler 3 to its right still standing. landing.ts goes from the named foe to the first of the board, so the rule's
  // "the next foe standing, left to right" and promise 6's "the next foe" read as the foe after it, and play does not.
  it("finding 7: landing on the middle of three foes, the rest goes to the foe on its right first", () => {
    const deck: readonly CardKey[] = Array.from({ length: 10 }, () => "ollie");
    let s = fightOf(game, fight("a1-first-boots"), deck, { act: 1 });
    const [left, mid, right] = foesOn(game, s) as [number, number, number];
    s = edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.hp = e.uid === mid ? 1 : 40)));
    s = plantHand(game, s, ["ollie", "ollie"]);
    for (let i = 0; i < 2; i++) s = play(game, s, handUid(game, s, "ollie")).state;
    s = endTurn(game, s, `land:${mid}`).state;
    const hp = (uid: number) => read(game, s).enc.enemies.find((e) => e.uid === uid)?.hp;
    expect(hp(right), "the foe to the right of the felled one takes the rest").toBeLessThan(40);
    expect(hp(left), "the leftmost foe is not reached first").toBe(40);
  });
});

// ---- finding 8: Hook Bearings does not see the Bailiffs a fight places ------------------------------------------------

describe("finding 8: Hook Bearings reads every Bailiff standing, as its words say", () => {
  // model-b and first-timer-a: "While a Bailiff stands, every trick adds 2 more" added nothing in The Bailiffs (Act 3's
  // a3-early, three Bailiffs): cardop.ts reads `bailiffsStanding`, the debt's own Bailiffs only.
  it("finding 8: in The Bailiffs, a trick played with Hook Bearings adds 2 more than without", () => {
    const deck: readonly CardKey[] = Array.from({ length: 10 }, () => "ollie");
    const adds = (parts: readonly string[]): number => {
      let s = fightOf(game, fight("a3-early"), deck, { act: 3, parts });
      expect(read(game, s).enc.enemies.filter((e) => e.enemy === foe("bailiff")).length).toBeGreaterThan(0);
      s = plantHand(game, s, ["ollie"]);
      s = play(game, s, handUid(game, s, "ollie")).state;
      return lineIn(game, s).tricks[0]!.adds;
    };
    expect(adds(["hook_bearings"]) - adds([])).toBe(2);
  });
});

// ---- finding 9: the Unbending spends a turn doing nothing ----------------------------------------------------------

describe("finding 9: no boss or elite idles (LN74, band content.boss-threatens)", () => {
  // lab/boss.md: the Unbending idles on 71% of its turns after set-up; model-a, model-c, model-d and first-timer-a rode
  // over its "Turning Round" for free. content/act1.ts `TURN` has no operation.
  it("finding 9: every move of a boss or an elite does something", () => {
    for (const e of Object.values(game.content.enemies)) {
      if (e.role !== "boss" && e.role !== "elite") continue;
      for (const a of e.pattern.actions) expect(a.effect.length, `${e.name}: ${a.name}`).toBeGreaterThan(0);
    }
  });
  it("finding 9: the Unbending Sentry, met in plain fights, has no move that does nothing either", () => {
    for (const a of game.content.enemies[foe("knight")]!.pattern.actions) expect(a.effect.length, a.name).toBeGreaterThan(0);
  });
});

// ---- finding 10: the gods' offer hides what its debt costs ----------------------------------------------------------

describe("finding 10: the offer says what its debt costs (promise 25, LN172)", () => {
  // first-timer-a, where a first-timer gets lost 1: "Luck (a debt): 1 more card each turn" names no cost. Winded showed
  // in the next fight and the Bailiff at the boss, each the first word of it.
  it("finding 10: each gift at a Rest names the Bailiff its debt brings and the card a hit costs while she owes", () => {
    const g = onMap(fixture);
    const run = runAt(g, 1, STARTER, 5);
    const gifts = debtHub.menu(g, run, noDebts()).filter((o) => o.payload !== "walk");
    expect(gifts.length).toBeGreaterThan(0);
    for (const o of gifts) {
      const said = `${o.price} ${o.gives ?? ""}`;
      expect(said, o.name).toMatch(/Bailiff/);
      expect(said, o.name).toMatch(/Winded|a card/);
    }
  });
});

// ---- finding 11: fork hold-reader closes with neither arm clearing ----------------------------------------------------

describe("finding 11: the Held Line is cut and grabs stay the line's guard (fork hold-reader, LN353)", () => {
  // The job's routes measure (fixed decks, read as measured): the Held Line with its partners 2.18 under `spent` and 1.83
  // under `grabs`, neither reaching routes.line; random hands with Hang On 0 of 48 on both. The fork's direction: if neither
  // arm clears, the Held Line is cut. LN353: held is a count with one reader.
  it("finding 11: the line keeps no held-through count, and no card reads it", () => {
    expect(lineCounts().map((c) => c.id)).not.toContain("held");
    const readers = CARD_DEFS.filter((d) => (cardLineOf(fixture, d)?.reader?.count as string | undefined) === "held").map((d) => d.name);
    expect(readers).toEqual([]);
  });
});

// ---- finding 12: one Hold took one hit, so two hitters past her Block always bailed a ride ---------------------------

describe("finding 12: a Hold spent keeps the line through the rest of their turn (promise 10, LN350)", () => {
  // model-a 10: a plain line ridden one turn lands what two landings would, and one Hold takes one hit, so two hitters
  // past her Block always bail; she rode on 8.6% of turn ends. The fixer's mend: the first hit that would bail spends a
  // Hold, and the line holds through the rest of that turn of theirs.
  it("finding 12: a Tail Grab's Hold keeps a ridden line through three troopers' hits past her Block", () => {
    const deck: readonly CardKey[] = [...STARTER, "tail_grab"];
    let s = fightOf(game, fight("a1-first-boots"), deck, { act: 1 });
    expect(foesOn(game, s).length).toBe(3);
    s = plantHand(game, s, ["tail_grab", "ollie"]);
    s = play(game, s, handUid(game, s, "tail_grab")).state;
    s = play(game, s, handUid(game, s, "ollie")).state;
    s = endTurn(game, s, "ride").state;
    const l = lineIn(game, s);
    expect(l.bails, "no hit bailed the line").toBe(0);
    expect(l.tricks.map((t) => t.key)).toEqual(["tail_grab", "ollie"]);
    expect(l.hold).toBe(0);
  });
});

// ---- finding 15: the stash's offer stood on the first card screen, before the stash ------------------------------------

describe("finding 15: the stash's gift stands beside the stash, not on the card screen before it", () => {
  // model-a 8, model-b, model-c, first-timer-b 1: "Before you choose you can also: Walk on (nothing owed) / Grip (a debt)"
  // on the first fight's card screen, before the stash's two parts. Core listed a module's acts on every reward screen;
  // it now says which (core `HubAt`), and the debt lists the stash's offer on the stash's own screen and the board.
  it("finding 15: on Act 1's first card screen no gift is listed; on the stash's screen and the board after, it is", () => {
    const g = onMap(fixture);
    const run = runAt(g, 1, STARTER, 0);
    run.map = { ...run.map!, at: stopId(0, 0), taken: [stopId(0, 0)] };
    run.closed = [caseId(FX.rail)];
    const listed = (at: Parameters<typeof debtHub.menu>[3]) => debtHub.menu(g, run, noDebts(), at).map((o) => o.payload);
    expect(listed({ screen: "reward", opening: false }), "the first card screen").toEqual([]);
    expect(listed({ screen: "reward", opening: true }).length, "the stash's screen").toBeGreaterThan(0);
    expect(listed({ screen: "board" }).length, "the board after the stash").toBeGreaterThan(0);
    // A Rest's offer stands on its board as before.
    expect(debtHub.menu(g, runAt(g, 1, STARTER, 5), noDebts(), { screen: "board" }).length).toBeGreaterThan(0);
  });
});

// ---- finding 17: a landing said "a 720" for a 900 or a 1080 -------------------------------------------------------------

describe("finding 17: a landing names its spin by its degrees past the 720", () => {
  // model-b, first-timer-a: "Lands for ... (line 32 x4.5, a 720)" on five half turns.
  it("finding 17: five half turns read a 900, four a 720", () => {
    const said = (half: number): string => {
      const s = edit(fixture, fightOf(fixture, FX.rail, STARTER), (es) => {
        const l = es.enc.mech![LINE] as unknown as LineState;
        l.tricks = [{ uid: 0, key: "line", tier: 0, kind: "spin", adds: 8 }];
        l.half = half;
      });
      const o = observe(fixture, s);
      if (o.screen.view !== "encounter") throw new Error("not in a fight");
      return lineNarrate(o.screen.mech![LINE] as Json, wordsOf(fixture)).join(" ");
    };
    expect(said(5)).toMatch(/, a 900\)/);
    expect(said(4)).toMatch(/, a 720\)/);
  });
});
