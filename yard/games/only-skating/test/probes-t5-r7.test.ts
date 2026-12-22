// T5 r7 p1 triage (2026-12-20): the defects the round's six seats found in play and the triage checked in the code
// (run/results/T5/r7/p1/triage.md). One block a finding, named by its number there. Each test fails at the lane's head
// (aea93f0b5) for its finding's reason; the fixer makes it pass.
//
// - finding 2: the codex arm sells eleven blessings and a Dark God's Wheels whose words nothing reads (model-a 2,
//   model-b 3, first-timer-a 2, first-timer-b 2). Each is held in the codex arm, where a blessing works from the taking,
//   and what its words say is read against the same fight without it.
// - finding 5: Blood In's health is skipped on a landing that ends the fight (model-c 9, model-d 4).
// - finding 6: no rule names the feat a debt asks (first-timer-a 1, first-timer-b 1, model-a 5; ask T7-feat-rule).
// - finding 7: the forks closed here leave the forks file (god-tricks on `lead`, spin-on on `tricks`).
// - finding 8: LN661 and LN665, built first as the owner gave them (LN669): the starter's four trick cards, and the
//   line's additions for each trick and for its kinds.
// - finding 11: two pairs of offered cards are one card as dealt (first-timer-a 8, model-d 9; LN546).
// - finding 12: the Levy's hit words say coin in place of health (model-a 8, model-d 9, first-timer-a 7).
// - finding 13: Walk on says "nothing owed" while a debt is owed (first-timer-b 5; round 1's first-timer 8 again).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { EncSim, EnemyUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardId, enemyByUid, initialRun, seed, stopId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, STARTER as PACK_STARTER } from "../content/keys.ts";
import { blessingNumbers } from "../mechanics/debt/blessings.ts";
import { WALK_ON, debtHub } from "../mechanics/debt/hub.ts";
import { debtRules } from "../mechanics/debt/observe.ts";
import { debtRunInit } from "../mechanics/debt/run.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { POOL, lineDataOf } from "../mechanics/line/cards.ts";
import { lineHitWords } from "../mechanics/line/foes.ts";
import { deal, landingOf } from "../mechanics/line/landing.ts";
import type { BlessingId, DebtRun, Kind, LineState } from "../mechanics/types.ts";
import { KINDS, barOf } from "../mechanics/types.ts";
import { FORKS_FILE, readForks } from "../players/forks.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { endTurn, fightOf, play, read } from "./helpers/fight.ts";
import { FX, fixture, foesOn, handUid, lineState, plantFight, plantHand, playIn, withTuning } from "./helpers/fixture.ts";

// ---- the fixture's arms -------------------------------------------------------------------------------------------------

/** The fixture's starter as the line's tests deal it (fixture keys). */
const DECK = ["ollie", "ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "brace", "boneless", "ollie", "ollie"];

/** The codex arm: both switches set, as the fork's arm sets them. */
const codex: Game = withTuning({ bargain: "codex" }, fixture, { bargain: "codex" });
/** The same with no closing-in hit, so a turn she does not land shows the foes' hits alone. */
const quiet: Game = withTuning({ bargain: "codex", closing: { first: 0, times: 2 } }, fixture, { bargain: "codex" });

/** Blessings held in the codex arm, where one works from the taking: no debt owed, so no Bailiff stands. */
const held =
  (...ids: readonly BlessingId[]) =>
  (r: DebtRun): DebtRun => ({ ...r, blessings: ids.map((id, i) => ({ id, god: "spin" as Kind, act: 1, debt: i + 1, awake: false })), nextId: ids.length + 1 });

/** Blessings held awake in the session arm: each one's debt let go before this fight. */
const awake =
  (...ids: readonly BlessingId[]) =>
  (r: DebtRun): DebtRun => ({ ...r, blessings: ids.map((id, i) => ({ id, god: "spin" as Kind, act: 1, debt: i + 1, awake: true })), letGo: ids.map((_, i) => i + 1), nextId: ids.length + 1 });

/** A codex blessing's number, by what it does. */
const n = (id: BlessingId, what: string): number => blessingNumbers("codex", id)[what]!;

const hpOf = (g: Game, s: GameState): number => read(g, s).run.hp;
const handOf = (g: Game, s: GameState): number => read(g, s).enc.piles.hand.length;

/** A planted codex fight whose line holds these points and symbols, read for the landing on its first foe. */
function landed(key: string, change: Partial<LineState>, opts: FightOpts = {}, g: Game = codex): number {
  const st = plantFight(key, DECK, opts, g);
  const s = lineState(g, st);
  Object.assign(s, change);
  return landingOf(read(g, st), s, foesOn(g, st)[0]!).deals;
}

/** A planted codex fight with these cards played into its line, read for the landing on its first foe. */
function playedThen(key: string, cards: readonly string[], opts: FightOpts = {}, g: Game = codex): number {
  const st = plantHand(g, plantFight(key, [...DECK, ...cards], opts, g), cards);
  for (const k of cards) playIn(g, st, handUid(g, st, k));
  return landingOf(read(g, st), lineState(g, st), foesOn(g, st)[0]!).deals;
}

/** An engine fight of the codex arm with one ollie played and the turn ended on `end` (`ride`, or `land` on the first foe). */
function playedOllieAnd(g: Game, key: string, end: "ride" | "land", opts: FightOpts): GameState {
  let s = plantHand(g, fightOf(g, key, DECK, opts), ["ollie"]);
  s = play(g, s, handUid(g, s, "ollie")).state;
  return endTurn(g, s, end === "ride" ? "ride" : `land:${foesOn(g, s)[0]!}`).state;
}

// ---- finding 2: the codex arm's blessings and Wheels do what their words say ---------------------------------------------

describe("finding 2: each codex blessing, held, does what its words say (the codex arm sells them for health)", () => {
  it("Nerve: she starts every turn with its Block", () => {
    expect(read(quiet, fightOf(quiet, FX.rail, DECK)).enc.player.block).toBe(0);
    expect(read(quiet, fightOf(quiet, FX.rail, DECK, { debt: held("nerve") })).enc.player.block).toBe(n("nerve", "block"));
  });

  it("Shelter: she starts every fight with its Block", () => {
    expect(read(quiet, fightOf(quiet, FX.rail, DECK, { debt: held("shelter") })).enc.player.block).toBe(n("shelter", "block"));
  });

  it("Luck: she draws its cards more every turn", () => {
    const base = handOf(quiet, fightOf(quiet, FX.rail, DECK));
    expect(handOf(quiet, fightOf(quiet, FX.rail, DECK, { debt: held("luck") })) - base).toBe(n("luck", "cards"));
  });

  it("Wings: she draws its cards more after a ride", () => {
    const after = (opts: FightOpts) => handOf(quiet, playedOllieAnd(quiet, FX.rail, "ride", opts));
    expect(after({ debt: held("wings") }) - after({})).toBe(n("wings", "cards"));
  });

  it("Air: she gains Block when she rides on, so the foe's hit takes less", () => {
    const after = (opts: FightOpts) => hpOf(quiet, playedOllieAnd(quiet, FX.rail, "ride", opts));
    expect(after({ debt: held("air") })).toBeGreaterThan(after({}));
  });

  it("Silk: she gains Block when she lands, so the foe's hit after it takes less", () => {
    const after = (opts: FightOpts) => hpOf(quiet, playedOllieAnd(quiet, FX.boss, "land", opts));
    expect(after({ debt: held("silk") })).toBeGreaterThan(after({}));
  });

  it("Bone: she gains its Block on a turn she plays two kinds", () => {
    const blockAfter = (opts: FightOpts) => {
      let s = plantHand(quiet, fightOf(quiet, FX.carry, [...DECK, "kickflip", "fifty_fifty"], opts), ["kickflip", "fifty_fifty"]);
      s = play(quiet, s, handUid(quiet, s, "kickflip")).state;
      s = play(quiet, s, handUid(quiet, s, "fifty_fifty")).state;
      return read(quiet, s).enc.player.block;
    };
    expect(blockAfter({ debt: held("bone") }) - blockAfter({})).toBe(n("bone", "block"));
  });

  it("Hunger: her first landing in a fight deals its number more", () => {
    expect(landed(FX.boss, { trickPoints: 20 }, { debt: held("hunger") }) - landed(FX.boss, { trickPoints: 20 })).toBe(n("hunger", "first"));
  });

  it("Spite: every landing deals its number more", () => {
    expect(landed(FX.boss, { trickPoints: 20 }, { debt: held("spite") }) - landed(FX.boss, { trickPoints: 20 })).toBe(n("spite", "every"));
  });

  it("Echo: a landing deals its number more for each symbol of its longest kind", () => {
    const line = { trickPoints: 20, bar: barOf({ spin: 3 }) };
    expect(landed(FX.boss, line, { debt: held("echo") }) - landed(FX.boss, line)).toBe(3 * n("echo", "per"));
  });

  it("Thorns: a landing deals more for the tricks in it", () => {
    const cards = ["kickflip", "three_sixty"];
    expect(playedThen(FX.boss, cards, { debt: held("thorns") })).toBeGreaterThan(playedThen(FX.boss, cards));
  });

  it("the codex arm's Dark God's Wheels: 2 more energy on a fight's first turn, as its words say", () => {
    const energy = (opts: FightOpts) => read(quiet, fightOf(quiet, FX.rail, DECK, opts)).enc.player.energy;
    expect(energy({ parts: ["gods_wheels"] }) - energy({})).toBe(2);
  });
});

// ---- finding 5: Blood In costs its health on every landing ---------------------------------------------------------------

describe("finding 5: Blood In's price is paid on a landing that ends the fight", () => {
  it("a landing that fells the last foe with Blood In awake costs her 1 health, as every other landing does", () => {
    const st = plantFight(FX.rail, DECK, { debt: awake("bloodIn") });
    const es: EncSim = read(fixture, st);
    const s = lineState(fixture, st);
    s.trickPoints = 30;
    const foe = foesOn(fixture, st)[0]! as EnemyUid;
    expect(landingOf(es, s, foe).fells, "a third more on 30 fells the trooper's 40").toEqual([foe]);
    const before = es.run.hp;
    deal(es, s, foe);
    expect(enemyByUid(es, foe)?.hp ?? 0).toBeLessThanOrEqual(0);
    expect(es.run.hp).toBe(before - 1);
  });
});

// ---- finding 6: the rules name the feat each act asks --------------------------------------------------------------------

describe("finding 6 (ask T7-feat-rule): a debt rule names the feat each act asks", () => {
  it("in each arm, debt.feats names the Ultimate, the Hat Trick, the 4x4 and the Emperor's Own Groove", () => {
    for (const t of [DEBT_TUNING, { ...DEBT_TUNING, bargain: "codex" as const }]) {
      const feats = debtRules(t).find((r) => r.id === "debt.feats");
      expect(feats, t.bargain).toBeDefined();
      for (const name of [/Ultimate/, /Hat Trick/, /4x4/, /Groove/]) expect(feats!.text, `${t.bargain}: ${name}`).toMatch(name);
    }
  });
});

// ---- finding 7: the closed forks leave the forks file -------------------------------------------------------------------

describe("finding 7: the forks file lists only the two forks left open", () => {
  it("bargain (the owner's, LN636) and signature (after LN669 and the levelling) stay; god-tricks and spin-on are closed", () => {
    const open = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8"))).map((f) => f.id);
    expect([...open].sort()).toEqual(["bargain", "signature"]);
  });
});

// ---- finding 8: LN669, the owner's starter and multiplier ----------------------------------------------------------------

describe("finding 8 (LN669): the owner's starter and the line's additions, built as given", () => {
  it("LN661: the starter holds one card that gives each kind of trick, in place of four of its plain attacks and blocks", () => {
    const printsAtFirst = (k: string, kind: Kind) => (lineDataOf(k as never)?.symbols[0][kind] ?? 0) > 0;
    for (const kind of KINDS) expect(PACK_STARTER.filter((k) => printsAtFirst(k, kind)), kind).toHaveLength(1);
    expect(PACK_STARTER).toHaveLength(10);
    expect(PACK_STARTER.filter((k) => k === "ollie" || k === "brace")).toHaveLength(5);
  });

  it("LN665, LN666: a quarter more for each trick, and a half for two kinds, one for three (no spin, so spin's own figure is 1)", () => {
    const session = (cards: readonly string[]) => {
      const st = plantHand(fixture, plantFight(FX.rail, [...DECK, ...cards]), cards);
      for (const k of cards) playIn(fixture, st, handUid(fixture, st, k));
      return landingOf(read(fixture, st), lineState(fixture, st), foesOn(fixture, st)[0]!).deals;
    };
    // Kickflip 9 (a flip), Fifty-Fifty 5 (a grind), Tail Grab 5 (a Hands), one symbol each at the starting tier.
    expect(session(["kickflip"]), "9 x 1.25").toBe(11);
    expect(session(["kickflip", "fifty_fifty"]), "14 x (1 + 0.5 + 0.5)").toBe(28);
    expect(session(["kickflip", "fifty_fifty", "tail_grab"]), "19 x (1 + 0.75 + 1)").toBe(52);
  });
});

// ---- finding 11: no two cards of the pool are one card ------------------------------------------------------------------

describe("finding 11 (LN546): no two cards a run offers play the same as dealt", () => {
  it("each offered card differs from every other at the starting tier in cost, points, symbols, reader, acts or clause", () => {
    const asDealt = (k: CardKey): string => {
      const c = POOL[k];
      const at0 = <T,>(x: readonly [T, T] | undefined): T | null => (x === undefined ? null : x[0]);
      const symbols = Object.fromEntries(KINDS.map((kind) => [kind, at0(c.symbols)?.[kind] ?? 0]));
      return JSON.stringify([at0(c.cost), at0(c.points), symbols, c.reader ?? null, c.acts ?? [], at0(c.block), at0(c.scry), at0(c.draw), at0(c.energy), at0(c.energyNext), at0(c.pocket)]);
    };
    const offered = CARD_KEYS.filter((k) => POOL[k].rarity !== "starter");
    const seen = new Map<string, CardKey>();
    const twins: string[] = [];
    for (const k of offered) {
      const sig = asDealt(k);
      const first = seen.get(sig);
      if (first === undefined) seen.set(sig, k);
      else twins.push(`${POOL[first].name} = ${POOL[k].name}`);
    }
    expect(twins).toEqual([]);
  });
});

// ---- finding 12: the Levy's words say what its hit takes ----------------------------------------------------------------

describe("finding 12: a loot hit's words say it takes coin as well as health", () => {
  it("the clause does not read as coin in place of health", () => {
    expect(lineHitWords(game, "loot")).toMatch(/\b(also|too|as well)\b/i);
  });
});

// ---- finding 13: Walk on's words while a debt is owed --------------------------------------------------------------------

describe("finding 13: Walk on does not say nothing is owed while a debt is owed", () => {
  it("at an Act 2 Rest with Act 1's debt unpaid, Walk on's price does not read 'nothing owed'", () => {
    const run = initialRun(game, { seed: seed(1), difficulty: "regular", forced: {}, deck: PACK_STARTER.map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })), hp: 70, gold: 99, relics: [], flags: [] });
    run.act = 2;
    const rest = stopId(0, 0);
    run.map = { act: 2, stops: [{ id: rest, row: 0, col: 0, kind: "rest", case: null, to: [] }], at: rest, taken: [rest], passed: [] };
    const owing: DebtRun = {
      ...debtRunInit(game, run),
      blessings: [{ id: "frenzy", god: "spin", act: 1, debt: 1, awake: false }],
      owed: [{ id: 1, god: "spin", blessing: "frenzy", act: 1, from: "stash" }],
      nextId: 2,
    };
    const walk = debtHub.menu(game, run, owing, undefined).find((o) => o.payload === WALK_ON);
    expect(walk, "a Rest lists Walk on").toBeDefined();
    expect(walk!.price).not.toMatch(/nothing owed/i);
  });
});
