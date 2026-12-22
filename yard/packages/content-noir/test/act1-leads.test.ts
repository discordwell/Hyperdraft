// Act 1's variant cases, their lead texts, the chain and the street cases
// (src/act1), played through the real rules. Each case: a deck of one symbol
// closes it (lint 1), its first three turns of incoming sit in part 1
// section 3.3's Act 1 band (lint 8), and its Scene, steps, rival, optional
// step and flags do what their text says. Each lead: its kind, lifespan, cold
// outcome and rule 113 hint, and no text of its own (its card says it,
// BUILD-WORDS W5).

import { describe, expect, it } from "vitest";
import type { Action, CardDef, CaseDef, CaseId, Content, EncounterView, FlagId, Game, GameState, LeadDef, Sym } from "@yard/core";
import { actionText, caseDef, caseSteps, clauses, contentHash, createLog, encSim, finishEncounter, hintSymbol, indexById, initialRun, leadHints, legalActions, observe, parseSpendPayload, SCHEMA, seed, spendAction, startEncounter, step, withVoice } from "@yard/core";
import { noir, noirStatuses, noirWords } from "../src/index.ts";
import { WINE_CELLAR } from "../src/act1/wine-cellar.ts";
import { ANCHOR, ASHWORTH_STUDY, BIG_SAL_OFFICE, NINTH_STREET, TAR_STREET } from "../src/act1/cases.ts";
import { A1_1, A1_2, A1_6, A1_7, A1_9 } from "../src/act1/leads.ts";
import { JOE_NAMED, MARK_COPIED, RAGMAN_WARNED, SAL_PAGE, SORKIN_TICKETS } from "../src/act1/flags.ts";
import * as C from "../src/act1/cases.ts";
import * as L from "../src/act1/leads.ts";
import * as S from "../src/act1/street.ts";
import { SORKINS_VAULT, THE_ROOFS } from "../src/act1/spine.ts";
import { attackCard, caseShape, enc, end, edit, play, skill, start, sym } from "./verify/helpers.ts";
import { BAND as SECTION_BAND } from "./incoming.ts";

// ---------------------------------------------------------------------------
// The game: noir plus a few plain test cards.

const SYMS: readonly Sym[] = ["boot", "lens", "lips", "key", "book"];
const hit = (s: Sym) => `one_${s}_hit`;
const guard = (s: Sym) => `one_${s}_guard`;
const plain = (s: Sym) => `sym_${s}`;

const testCards: CardDef[] = SYMS.flatMap((s) => [
  attackCard(hit(s), [s], [{ op: "damage", amount: 6, times: 1, target: { sel: "chosen" } }], 1),
  skill(guard(s), [s], [{ op: "block", amount: 5 }], 1),
  sym(plain(s), s),
]);

const content: Content = {
  ...noir.content,
  cards: indexById([...Object.values(noir.content.cards), ...testCards]),
};
const game: Game = { content, rules: noir.rules, statuses: noirStatuses, words: noirWords };

const SAMPLE_CASES: readonly CaseId[] = [WINE_CELLAR, ANCHOR, ASHWORTH_STUDY, NINTH_STREET, TAR_STREET, BIG_SAL_OFFICE];
/** Story part 2 section 8's twelve Act 1 variant cases. */
const VARIANTS: readonly CaseId[] = [WINE_CELLAR, ...C.act1VariantCases.map((c) => c.id)];
const NEW_VARIANTS: readonly CaseId[] = VARIANTS.filter((c) => !SAMPLE_CASES.includes(c));
const STREET: readonly CaseId[] = S.streetCases.map((c) => c.id);

// ---------------------------------------------------------------------------
// Playing

/** An encounter of `c` started as a run would start it, with every roll keyed by `runSeed`. */
function begin(c: CaseId, runSeed: number, deck: readonly string[], opts: { flags?: FlagId[]; hp?: number } = {}): GameState {
  const run = initialRun(game, {
    seed: seed(runSeed), difficulty: "regular", forced: {},
    deck: deck.map((card) => ({ card: card as never, upgraded: false })),
    hp: opts.hp ?? 70, gold: 99, relics: [], flags: opts.flags ?? [],
  });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: c, soured: false, street: caseDef(content, c).street ? { act: 1, day: 2 } : null });
  if (state.screen.screen === "encounter" && state.screen.enc.outcome !== null) finishEncounter(encSim(sim));
  return state;
}

function go(s: GameState, a: Action): GameState {
  const r = step(game, s, a);
  if (!r.ok) throw new Error(`rejected ${JSON.stringify(a)}: ${JSON.stringify(r.rejected)}`);
  return r.state;
}

const view = (s: GameState): EncounterView => observe(game, s).screen as EncounterView;
const pass = (s: GameState): GameState => go(s, spendAction([]));
const enemiesOf = (s: GameState): string[] => enc(s).enemies.map((e) => e.enemy);
const won = (s: GameState): boolean => s.screen.screen !== "encounter" && s.run.lastEncounter?.result === "victory";

const STARTER = noir.content.starterDeck as readonly string[];

/** Incoming on the screen (rule 154) at the start of each of the first `n` turns, the player doing nothing. */
function incoming(c: CaseId, runSeed: number, n = 3): number[] {
  let s = begin(c, runSeed, STARTER);
  const out: number[] = [];
  for (let t = 1; t <= n && s.screen.screen === "encounter"; t++) {
    out.push(view(s).incoming.total);
    s = pass(s);
  }
  return out;
}

/**
 * Lint 1's Tier 0 bot: a deck of 5 attacks (6 damage) and 5 guards (5 Block),
 * every card showing only `symbol`. Each turn it plays cards until only its
 * spend limit is left, then spends the rest. It plays a guard when at least
 * `guardAt` of the coming hits would get past its Block, else an attack on an
 * enemy an unfilled Defeat step names, else on the weakest enemy.
 */
function oneSymbolRun(c: CaseId, symbol: Sym, runSeed: number, guardAt = 5): GameState {
  const deck = [...Array<string>(5).fill(hit(symbol)), ...Array<string>(5).fill(guard(symbol))];
  const named = new Set(caseSteps(caseDef(content, c)).flatMap((st) => st.goals.flatMap((g) => (g.goal === "defeat" && typeof g.enemy === "string" ? [g.enemy as string] : []))));
  // An elite is played from 999 HP, as a boss is (act1-enemies-spine.test.ts): the one tuning's elites (extra loose's,
  // 2026-12-06, BRIEF 5.11; the owner kept them, 2026-12-08, BRIEF 5.19: "enemies stay as they are") are grown to beat a
  // deck that never built, with Grit only a long fight brings, which a one-symbol deck of 6s and 5s is. This lint asks
  // whether the symbols can close the case; how much an elite costs is the fights' question.
  let s = begin(c, runSeed, deck, caseDef(content, c).tier === "elite" ? { hp: 999 } : {});
  for (let i = 0; i < 400 && s.screen.screen === "encounter"; i++) {
    const v = view(s);
    const legal = legalActions(game, s).map((l) => l.action);
    const plays = legal.filter((a): a is Extract<Action, { t: "play" }> => a.t === "play");
    const isGuard = (a: Extract<Action, { t: "play" }>) => a.target === null;
    const order = [...enc(s).enemies].sort((a, b) => Number(named.has(b.enemy)) - Number(named.has(a.enemy)) || a.hp + a.block - (b.hp + b.block));
    const first = order[0];
    let choice: Action | undefined;
    if (v.hand.length > v.spendLimit && plays.length > 0) {
      const guards = plays.filter(isGuard);
      const attacks = plays.filter((a) => !isGuard(a) && first !== undefined && a.target === first.uid);
      choice = v.incoming.afterBlock >= guardAt && guards.length > 0 ? guards[0] : (attacks[0] ?? guards[0]);
    }
    if (choice === undefined) {
      const size = (a: Extract<Action, { t: "endTurn" }>) => parseSpendPayload(a.payload)!.spend.length;
      const ends = legal.filter((a): a is Extract<Action, { t: "endTurn" }> => a.t === "endTurn" && !parseSpendPayload(a.payload)!.optionalFirst);
      choice = ends.reduce((best, a) => (size(a) > size(best) ? a : best));
    }
    s = go(s, choice);
  }
  return s;
}

/** Lint 1 is an existence proof: the case is closable from a seed if the bot wins at any of three guard thresholds. */
const closable = (c: CaseId, symbol: Sym, runSeed: number): boolean => [5, 9, 99].some((g) => won(oneSymbolRun(c, symbol, runSeed, g)));

/** Plays `c` with the bot to a win, takes no card, and returns the board after the rewards. */
function closeAndSkip(c: CaseId, symbol: Sym): GameState {
  let s = oneSymbolRun(c, symbol, 11, 99);
  expect(won(s)).toBe(true);
  for (let i = 0; i < 5 && s.screen.screen !== "board"; i++) {
    const skip = legalActions(game, s).find((l) => l.action.t === "skipCard");
    if (skip === undefined) break;
    s = go(s, skip.action);
  }
  return s;
}

// ---------------------------------------------------------------------------
// Bands (part 1 section 3.3, Act 1)

// The re-derived bands (incoming.ts, tune-attrition 2026-12-05).
const BAND = { normal: SECTION_BAND.normal, elite: SECTION_BAND.elite } as const;
const SEEDS = Array.from({ length: 120 }, (_, i) => 1 + i);

function bandCheck(c: CaseId): { max: number; mean: number; band: { low: number; high: number } } {
  const def = caseDef(content, c);
  const band = def.tier === "elite" ? BAND.elite : BAND.normal;
  let max = 0;
  let sum = 0;
  for (const sd of SEEDS) {
    const turns = incoming(c, sd);
    max = Math.max(max, ...turns);
    sum += turns.reduce((a, b) => a + b, 0) / turns.length;
  }
  return { max, mean: sum / SEEDS.length, band };
}

describe("lint 8: the first three turns of incoming sit in the Act 1 band", () => {
  for (const c of [...NEW_VARIANTS, ...STREET]) {
    it(`${caseDef(content, c).name}: never above the top, averaging at least the bottom`, () => {
      const r = bandCheck(c);
      expect(r.max).toBeLessThanOrEqual(r.band.high);
      expect(r.mean).toBeGreaterThanOrEqual(r.band.low);
    });
  }

  const stated: [CaseId, number[]][] = [
    // tune-attrition (2026-12-05): the regulars at hallway numbers.
    [C.WATER_TOWER, [6, 11, 6]],
    [C.GRAY_HOMBURG, [4, 6, 8]],
    [C.CLEAN_HANDS, [6, 6, 6]],
    [C.SORKIN, [6, 5, 6]],
    // tune-fights (2026-12-06): Two Swings 5 twice (was 7).
    [C.TWELVE_DOLLARS, [10, 10, 10]],
    [C.CABLE_STREET_SCHOOL, [15, 8, 15]],
    [S.SHELL_GAME, [8, 5, 12]],
    [S.COAL_CELLAR, [6, 8, 8]],
    [S.TRUCK_OFF_THE_PIER, [5, 5, 5]],
    [S.TWO_DRUNKS, [8, 5, 12]],
    [S.PADDY_WAGON, [5, 11, 5]],
    [S.RAGMANS_CART, [9, 3, 9]],
    [S.JUNGLE_COFFEE, [5, 12, 9]],
    [S.TROLLEY_DIPS, [10, 0, 10]],
  ];
  for (const [c, turns] of stated) {
    it(`${caseDef(content, c).name}: ${turns.join(", ")}, as its note says`, () => {
      expect(incoming(c, 1)).toEqual(turns);
    });
  }

  // The samples are not this file's to tune; these record where they stand.
  it("the samples, as tuned: Ninth Street, Tar Street, the Study, Big Sal, the Anchor and the cellar pass", () => {
    const at = (c: CaseId) => bandCheck(c);
    for (const c of [NINTH_STREET, TAR_STREET, ASHWORTH_STUDY, BIG_SAL_OFFICE, ANCHOR]) {
      const r = at(c);
      expect(r.max, caseDef(content, c).name).toBeLessThanOrEqual(r.band.high);
      expect(r.mean, caseDef(content, c).name).toBeGreaterThanOrEqual(r.band.low);
    }
    // Wine cellar: 3 rats bite for 6, and 1 or 2 more arrive each enemy turn, up to 4 since tune-summons (2026-12-06; was
    // 6, the owner's BRIEF 5.13 on numbers out of hand), so turns 2 and 3 show 8, not 12.
    expect(at(WINE_CELLAR).max).toBe(8);
  });
});

describe("lint 1: a deck of one symbol closes every case", () => {
  for (const c of [...VARIANTS, ...STREET]) {
    for (const s of SYMS) {
      it(`${caseDef(content, c).name} with only ${s}`, () => {
        const results = [1, 2, 3, 4, 5].map((sd) => closable(c, s, sd));
        expect(results.filter(Boolean).length).toBeGreaterThanOrEqual(4);
      });
    }
  }
});

// ---------------------------------------------------------------------------
// Cases: what each Scene, step, rival and optional step does

/** Enemy types on the board after each of the first `n` enemy turns, the player doing nothing. */
function board(c: CaseId, n: number): string[][] {
  let s = begin(c, 1, STARTER);
  const out: string[][] = [];
  for (let t = 1; t <= n && s.screen.screen === "encounter"; t++) {
    s = pass(s);
    out.push(enemiesOf(s));
  }
  return out;
}

const deckOf = (...cards: string[]): string[] => cards;

describe("Chalk on the Water Tower (story A1-3)", () => {
  // Encounter v2 6.6 (batch B2, 2026-12-04): the gate bull and a Ragpicker at the tower; the bulls turn out of the yard office as the last wave.
  it("the gate bull and a Ragpicker start; the last wave, a Yard Bull and the yard boss, comes on turn 4 or 5 (4 on this seed)", () => {
    expect(enemiesOf(begin(C.WATER_TOWER, 1, STARTER))).toEqual(["yard_bull", "ragpicker"]);
    expect(board(C.WATER_TOWER, 4).map((b) => b.length)).toEqual([2, 2, 4, 4]);
  });
  it("its steps, optional step and hint: the brakeman is the opening voice, and the fence is through the gate bull or over it (rulings item 5)", () => {
    const v = view(begin(C.WATER_TOWER, 1, STARTER));
    expect(v.beats.flatMap((b) => b.steps).map((s) => `${s.name}: ${s.text}`)).toEqual([
      "The chalk mark: 4 of lens or book",
      "Over the fence: Defeat the gate bull, or 3 of boot or key",
    ]);
    expect(v.optional?.text).toBe("1 of book");
    expect(v.optional?.reward).toBe("heals 3 and sets *mark_copied*");
    expect(hintSymbol(C.waterTower)).toBe("lens");
  });
  it("filling the optional step (book first) sets mark_copied at once; without it the flag stays unset", () => {
    const s0 = start(game, { case: C.WATER_TOWER, deck: deckOf(plain("book"), plain("lens"), plain("lens"), plain("key"), plain("key"), plain("key")) });
    const withIt = end(game, s0, [1, 2], true);
    expect(withIt.run.flags).toContain(MARK_COPIED);
    expect(caseShape(withIt)).toEqual(["1/4", "0/3"]);
    const without = end(game, s0, [1, 2], false);
    expect(without.run.flags).not.toContain(MARK_COPIED);
    expect(caseShape(without)).toEqual(["2/4", "0/3"]);
  });
  it("closing it puts the chain's next link, The Packard on Pier Nine, on the board", () => {
    const s = closeAndSkip(C.WATER_TOWER, "boot");
    expect(s.run.leads.map((l) => l.lead)).toContain(L.A1_4);
  });
});

describe("The Packard on Pier Nine (story A1-4)", () => {
  it("2 Sewer Rats start; 1 arrives each turn, up to 4; the Packard's driver is the last wave, on turn 4 or 5 (5 on this seed)", () => {
    expect(enemiesOf(begin(C.GRAY_HOMBURG, 1, STARTER))).toEqual(["sewer_rat", "sewer_rat"]);
    expect(board(C.GRAY_HOMBURG, 4).map((b) => b.length)).toEqual([3, 4, 4, 5]);
  });
  it("the Scene's intent: the wiki prints the cap, the screen shows only what arrives (rule 155)", () => {
    expect(actionText({ game, combat: null }, C.grayHomburg.scene.pattern!.actions[0]!, "scene")).toBe("1 Sewer Rat arrives, up to 4 Sewer Rats");
    expect(view(begin(C.GRAY_HOMBURG, 1, STARTER)).scene.intent?.text).toBe("1 Sewer Rat arrives");
  });
  it("closing it puts No Name on the Tag on the board", () => {
    expect(closeAndSkip(C.GRAY_HOMBURG, "key").run.leads.map((l) => l.lead)).toContain(L.A1_5);
  });
});

describe("No Name on the Tag (story A1-5)", () => {
  it("one Ragpicker starts; another comes as wave 2 on turn 2 and two more are the last wave, on turn 4 or 5 (4 on this seed)", () => {
    expect(board(C.CLEAN_HANDS, 4).map((b) => b.length)).toEqual([2, 2, 4, 4]);
  });
  it("closing it sets joe_named", () => {
    const s = oneSymbolRun(C.CLEAN_HANDS, "lens", 3);
    expect(won(s)).toBe(true);
    expect(s.run.flags).toContain(JOE_NAMED);
  });
});

// Story v2 C1 (Her Mark 4d): Ida's page, torn out of Sal's ledger at his close, is the Ball's eighth exhibit. Before C1
// Big Sal's close set no flag, and sal_page was in no case.
describe("Big Sal's Back Office (story v2 C1)", () => {
  it("closing it sets sal_page, an exhibit by name", () => {
    const s = oneSymbolRun(BIG_SAL_OFFICE, "book", 11, 99);
    expect(won(s)).toBe(true);
    expect(s.run.flags).toContain(SAL_PAGE);
    expect(content.flags[SAL_PAGE]).toMatchObject({ name: "Big Sal's ledger page", meaning: "You tore Ida's page out of Big Sal's ledger." });
  });
});

describe("Sorkin Writes Everything Down (story A1-8)", () => {
  it("a Ragpicker and the runner start, the Pickpocket comes in the back as wave 2 on turn 2 and two Ragpickers back from their rounds are the last wave, on turn 4 or 5 (5 on this seed)", () => {
    const first = ["ragpicker", "runner", "pickpocket"];
    expect(board(C.SORKIN, 4)).toEqual([first, first, first, [...first, "ragpicker", "ragpicker"]]);
  });
  // Encounter v2's A1 (2026-12-04): the runner was the Scene filling the meter; now he is an enemy, and stopping him stops it.
  it("the runner fills the meter by 1 each enemy turn and, full on turn 3, sets ragman_warned", () => {
    let s = begin(C.SORKIN, 1, STARTER);
    const meter: number[] = [];
    for (let t = 1; t <= 3; t++) {
      expect(s.run.flags).not.toContain(RAGMAN_WARNED);
      s = pass(s);
      meter.push(view(s).meter!.filled);
    }
    expect(meter).toEqual([1, 2, 3]);
    expect(s.run.flags).toContain(RAGMAN_WARNED);
    expect(view(s).meter?.result).toBe("Set *ragman_warned*");
  });
  // act1-tuned (2026-12-07; break-bleed measured it): ruling 18's warning when the case is passed by fighting was on no
  // screen. Once the last wave is in, the room's line says what passing sets, beside the rival's own line.
  // The words table (2026-12-09): the game closes a case however it ends (noirWords.passed «closed»).
  it("once the last wave is in, clearing the room says it closes the case and sets ragman_warned", () => {
    let s = begin(C.SORKIN, 1, STARTER);
    for (let t = 0; t < 5 && view(s).fightThrough === null; t++) s = pass(s);
    expect(view(s).fightThrough).not.toBeNull();
    expect(view(s).ifCleared).toMatchObject({ then: "passed", text: "the case is closed, which sets *ragman_warned* (The Ragman was warned)" });
  });
  it("a reader who closes it on turn 3 beats the runner: sorkin_tickets, and no ragman_warned", () => {
    let s = start(game, { case: C.SORKIN, deck: Array<string>(15).fill(plain("book")) });
    s = end(game, s, [1, 2]);
    s = end(game, s, [6, 7]);
    expect(caseShape(s)).toEqual(["done", "1/3"]);
    s = end(game, s, enc(s).piles.hand.slice(0, 2).map((h) => h.uid));
    expect(won(s)).toBe(true);
    expect(s.run.flags).toContain(SORKIN_TICKETS);
    expect(s.run.flags).not.toContain(RAGMAN_WARNED);
  });

  /**
   * Day 11 with Sorkin's lead the only one open and no off-duty action left,
   * played through the real `step` from the board to day 12's boss: follow
   * the lead, pass `passes` turns, then spend two book cards a turn until the
   * case closes, skip the card, and read the case the boss day starts.
   */
  function bossAfterSorkin(passes: number): { flags: readonly FlagId[]; boss: CaseId } {
    const run = initialRun(game, {
      seed: seed(3), difficulty: "regular", forced: {},
      deck: Array.from({ length: 15 }, () => ({ card: plain("book") as never, upgraded: false })),
    });
    run.day = 11;
    run.offDutyLeft = 0;
    run.leads = [{ lead: L.A1_8, lastDay: 11, soured: false }];
    run.offered = [L.A1_8];
    let s: GameState = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } };
    s = go(s, { t: "follow", lead: L.A1_8, route: null });
    for (let t = 0; t < passes; t++) s = pass(s);
    for (let i = 0; i < 10 && s.screen.screen === "encounter" && enc(s).caseId === C.SORKIN; i++) {
      // Two of the book cards in hand: a Junk card the case adds is never spent (rule 9).
      const books = enc(s).piles.hand.filter((h) => s.run.deck[h.uid]?.card === plain("book"));
      s = go(s, spendAction(books.slice(0, 2).map((h) => h.uid)));
    }
    const flags = [...s.run.flags];
    s = go(s, { t: "skipCard" });
    expect(s.run.day).toBe(12);
    return { flags, boss: enc(s).caseId };
  }

  it("A1-8: a slower deck that loses the race warns the Ragman and meets the Roofs on day 12", () => {
    const { flags, boss } = bossAfterSorkin(3);
    expect(flags).toEqual(expect.arrayContaining([RAGMAN_WARNED, SORKIN_TICKETS]));
    expect(boss).toBe(THE_ROOFS);
  });

  it("A1-8: a reader who beats the runner reads the tickets and meets The Ragman's Vault on day 12", () => {
    const { flags, boss } = bossAfterSorkin(0);
    expect(flags).toContain(SORKIN_TICKETS);
    expect(flags).not.toContain(RAGMAN_WARNED);
    expect(boss).toBe(SORKINS_VAULT);
  });
});

describe("Twelve Dollars and a Watch (story A1-10, the late elite)", () => {
  it("2 Pickpockets start; the Peacoat comes down as wave 2, at the end of enemy turn 1, once", () => {
    expect(enemiesOf(begin(C.TWELVE_DOLLARS, 1, STARTER))).toEqual(["pickpocket", "pickpocket"]);
    expect(board(C.TWELVE_DOLLARS, 3)).toEqual([["pickpocket", "pickpocket", "peacoat"], ["pickpocket", "pickpocket", "peacoat"], ["pickpocket", "pickpocket", "peacoat"]]);
  });
  // Regression (encounter v2's A1, 2026-12-04): the Survive step that held the Defeat step until the Peacoat came is gone.
  // Rule 35 fills a Defeat step only once its enemy has been defeated, so the crowd filled on turn 1, before he comes, stops there.
  it("the crowd filled on turn 1, before the Peacoat comes down, leaves Defeat the Peacoat open", () => {
    let s = start(game, { case: C.TWELVE_DOLLARS, deck: deckOf(plain("lens"), plain("lens"), plain("key"), plain("key"), plain("key"), plain("lens"), plain("key"), plain("key"), plain("lens"), plain("lens")) });
    s = edit(s, (c) => { enc(c).turnState.spendDelta = 1; });
    expect(enemiesOf(s)).not.toContain("peacoat");
    s = end(game, s, enc(s).piles.hand.slice(0, 3).map((h) => h.uid));
    expect(caseShape(s)).toEqual(["done", "0/4", "open"]);
    expect(enemiesOf(s)).toContain("peacoat");
  });
  it("a Peacoat defeated before Defeat the Peacoat is current fills it the moment it is (rule 35)", () => {
    let s = start(game, { case: C.TWELVE_DOLLARS, deck: deckOf(plain("lens"), plain("lens"), plain("key"), plain("key"), plain("key"), hit("boot"), plain("key"), plain("key"), plain("lens"), plain("lens")) });
    s = end(game, s, []);
    s = edit(s, (c) => { const e = enc(c).enemies.find((x) => x.enemy === "peacoat")!; e.hp = 6; e.block = 0; enc(c).turnState.spendDelta = 1; });
    s = play(game, s, 6, enc(s).enemies.find((x) => x.enemy === "peacoat")!.uid);
    expect(enemiesOf(s)).not.toContain("peacoat");
    expect(caseShape(s)).toEqual(["0/3", "0/4", "open"]);
    s = end(game, s, [7, 8, 9]);
    expect(caseShape(s)).toEqual(["done", "0/4", "done"]);
  });
  it("its steps read as the story writes them", () => {
    // Rule 183: the Peacoat and who paid him are open together (the owner, BRIEF 1.4: "defeat the elite and also resolve the symbols").
    expect(view(begin(C.TWELVE_DOLLARS, 1, STARTER)).beats.map((b) => b.steps.map((s) => s.text))).toEqual([["3 of lens or key"], ["4 of boot or lips", "Defeat the Peacoat"]]);
    expect(hintSymbol(C.twelveDollars)).toBe("boot");
  });
});

// Encounter v2 6.6, staged by hand (batch B3, 2026-12-04): three lookouts on Cable Street, the Professor up the area steps.
describe("The School on Cable Street (story A1-11, the Hard elite)", () => {
  it("three of the pack keep watch; the Professor comes up the area steps as wave 2 on turn 2, once", () => {
    expect(enemiesOf(begin(C.CABLE_STREET_SCHOOL, 1, STARTER))).toEqual(["pickpocket", "pickpocket", "pickpocket"]);
    expect(board(C.CABLE_STREET_SCHOOL, 3)).toEqual([0, 1, 2].map(() => ["pickpocket", "pickpocket", "pickpocket", "professor"]));
  });
  // tune-summons (2026-12-06; the owner, BRIEF 5.13: "one guy who was calling two dudes"): up to 1, was 2.
  it("Class Is in Session replaces the last Pickpocket killed before it acts, up to 1", () => {
    let s = begin(C.CABLE_STREET_SCHOOL, 1, Array<string>(10).fill(hit("boot")));
    for (let t = 1; t <= 3; t++) s = pass(s);
    // Turn 4 shows Class Is in Session; two of the three dips are gone before it acts, so one still stands and he calls none.
    let one = edit(s, (c) => { enc(c).enemies = enc(c).enemies.filter((e, i) => e.enemy !== "pickpocket" || i === 0); });
    expect(enemiesOf(one)).toEqual(["pickpocket", "professor"]);
    one = pass(one);
    expect(enemiesOf(one).filter((e) => e === "pickpocket")).toHaveLength(1);
    // All three gone before it acts: one comes, and only one.
    s = edit(s, (c) => { enc(c).enemies = enc(c).enemies.filter((e) => e.enemy !== "pickpocket"); });
    expect(enemiesOf(s)).toEqual(["professor"]);
    s = pass(s);
    expect(enemiesOf(s).filter((e) => e === "pickpocket")).toHaveLength(1);
  });
});

describe("street cases", () => {
  it("The Shell Game: filling Watch the shells sends the shell man off and leaves his muscle", () => {
    // Batch B4 (2026-12-04): the street cases ask 7 symbols, so the shells ask 3; the spend limit is raised for the test.
    const s0 = start(game, { case: S.SHELL_GAME, deck: deckOf(plain("lens"), plain("key"), plain("lens"), plain("boot"), plain("boot")) });
    const s = end(game, edit(s0, (c) => { enc(c).turnState.spendDelta = 1; }), [1, 2, 3]);
    expect(caseShape(s)).toEqual(["done", "0/4"]);
    expect(enemiesOf(s)).toEqual(["mugger"]);
  });
  // Encounter v2 6.6 (batch B4, 2026-12-04): the last wave, three rats out of the coal; up to 4 since tune-summons
  // (2026-12-06; was 6, the owner's BRIEF 5.13 on numbers out of hand), so with four out it brings none.
  it("Rats in the Coal Cellar: a rat up the chute each turn while fewer than 4 are out; the last wave brings none past 4 (turn 5 on this seed)", () => {
    expect(board(S.COAL_CELLAR, 4).map((b) => b.length)).toEqual([4, 4, 4, 4]);
  });
  it("A Truck Off Pier Nine: no enemies, so attacks cannot be played; the glovebox pays 10 gold", () => {
    const s0 = start(game, { case: S.TRUCK_OFF_THE_PIER, deck: deckOf(plain("book"), plain("boot"), hit("boot"), plain("boot"), plain("boot")) });
    expect(legalActions(game, s0).some((l) => l.action.t === "play" && l.action.card === 3)).toBe(false);
    expect(end(game, s0, [1, 2], true).run.gold).toBe(99 + 10);
    expect(end(game, s0, [1, 2], false).run.gold).toBe(99);
    expect(view(s0).optional?.reward).toBe("gives 10 gold");
  });
  // Encounter v2's A1 (2026-12-04): its outlast way (Survive 2 enemy turns) and its Defeat-all way are gone; it is talked apart.
  it("Two Drunks Swinging: get between them with 3 of lips or key, then break it up with 4 of boot or lips", () => {
    let s = start(game, { case: S.TWO_DRUNKS, deck: Array<string>(15).fill(plain("lips")) });
    s = end(game, s, [1, 2]);
    expect(caseShape(s)).toEqual(["2/3", "0/4"]);
    s = end(game, s, [6, 7]);
    // Rule 28: the lips the first step has no room for are held for the second.
    expect(caseShape(s)).toEqual(["done", "1/4"]);
    s = end(game, s, enc(s).piles.hand.slice(0, 2).map((h) => h.uid));
    expect(caseShape(s)).toEqual(["done", "3/4"]);
    s = end(game, s, enc(s).piles.hand.slice(0, 2).map((h) => h.uid));
    expect(won(s)).toBe(true);
  });
  // Encounter v2's A1 (2026-12-04): the Scene fills no meter, so the wagon is the Scene's own arrival on the turn the meter filled.
  it("The Paddy Wagon: the wagon's men are the last wave, a Yard Bull and a Mugger on turn 4 or 5 (5 on this seed); there is no meter", () => {
    let s = begin(S.PADDY_WAGON, 1, STARTER);
    const seen: number[] = [];
    for (let t = 1; t <= 4; t++) {
      s = pass(s);
      seen.push(enemiesOf(s).length);
    }
    expect(seen).toEqual([2, 2, 2, 4]);
    expect(view(s).meter).toBe(null);
    // Encounter v2 6.6 (batch B4): the wagon's men, a cop and the driver.
    expect(enemiesOf(s)).toEqual(["yard_bull", "pickpocket", "yard_bull", "mugger"]);
  });
  // Encounter v2 6.6 (batch B4, 2026-12-04): the yard bull waits on the wall; Which cart asks 5 and the coat 2.
  it("The Ragman's Cart: defeating the Ragpicker fills the last step with the Debtor still standing and the bull on his wall", () => {
    let s = start(game, { case: S.RAGMANS_CART, deck: deckOf(plain("lens"), plain("book"), plain("lens"), plain("book"), plain("lens"), hit("boot"), plain("boot"), plain("boot"), plain("boot"), plain("boot")) });
    s = end(game, edit(s, (c) => { enc(c).turnState.spendDelta = 3; }), [1, 2, 3, 4, 5]);
    expect(caseShape(s)).toEqual(["done", "0/2"]);
    s = edit(s, (c) => { const e = enc(c).enemies.find((x) => x.enemy === "ragpicker")!; e.hp = 6; e.block = 0; });
    s = play(game, s, 6, enc(s).enemies.find((x) => x.enemy === "ragpicker")!.uid);
    expect(won(s)).toBe(true);
  });
  // tune-attrition (2026-12-05): two rats on turn 2 (was one on turn 3); the partner brings a jungle hand.
  it("Coffee in the Jungle: two rats get in as wave 2 on turn 2, and the last wave comes on turn 4 or 5 (4 on this seed); sharing the coffee heals 4", () => {
    expect(board(S.JUNGLE_COFFEE, 3).map((b) => b.length)).toEqual([4, 4, 6]);
    const s0 = start(game, { case: S.JUNGLE_COFFEE, deck: deckOf(plain("lips"), plain("boot"), plain("boot"), plain("boot"), plain("boot")), hp: 60 });
    // Turn 1's Jostle lands 5 after the heal.
    expect(end(game, s0, [1, 2], true).run.hp).toBe(59);
    expect(end(game, s0, [1, 2], false).run.hp).toBe(55);
  });
  // Ruling 27: the car barn comes with the motorman's friend (the last wave, here on turn 4 by its coin), not on a turn.
  it("Dips on the Trolley: as the motorman's friend boards the car barn Rewrites step 2 to 5 of key or book, keeping its progress", () => {
    let s = start(game, { case: S.TROLLEY_DIPS, coins: [{ wave: 1, later: false }], deck: deckOf(plain("lens"), plain("lens"), plain("lens"), plain("boot"), plain("boot"), plain("key"), plain("boot"), plain("boot"), plain("boot"), plain("boot")) });
    s = end(game, edit(s, (c) => { enc(c).turnState.spendDelta = 1; }), [1, 2, 3]);
    s = end(game, s, [6]);
    expect(caseShape(s)).toEqual(["done", "1/4"]);
    s = end(game, s, []);
    expect(caseShape(s)).toEqual(["done", "1/5"]);
    expect(view(s).beats[1]!.steps[0]).toMatchObject({ name: "Off at the car barn", text: "5 of key or book" });
  });
  it("every street case is a street case of Act 1 that sets no flag", () => {
    for (const c of S.streetCases) {
      expect(c.street).toBe(true);
      expect(c.act).toBe(1);
      expect(JSON.stringify(c)).not.toContain("setFlag");
    }
  });
});

// ---------------------------------------------------------------------------
// Leads

type Expect = { kind: LeadDef["kind"]; lifespan: number; cold: string; hints: Sym[] };
const leadsExpected: [LeadDef, Expect][] = [
  [L.act1Leads.find((l) => l.id === L.A1_3)!, { kind: "pool", lifespan: 4, cold: "vanish", hints: ["lens"] }],
  [L.act1Leads.find((l) => l.id === L.A1_4)!, { kind: "followUp", lifespan: 4, cold: "vanish", hints: ["book"] }],
  // Encounter v2 6.6 (batch B2): the coal door is Doc's opening line, so the coat's lens leads the track (rule 113).
  [L.act1Leads.find((l) => l.id === L.A1_5)!, { kind: "followUp", lifespan: 4, cold: "vanish", hints: ["lens"] }],
  [L.act1Leads.find((l) => l.id === L.A1_8)!, { kind: "pool", lifespan: 4, cold: "vanish", hints: ["book"] }],
  [L.act1Leads.find((l) => l.id === L.A1_10)!, { kind: "elite", lifespan: 4, cold: "sour", hints: ["boot"] }],
  [L.act1Leads.find((l) => l.id === L.A1_11)!, { kind: "elite", lifespan: 4, cold: "sour", hints: ["lips"] }],
  [L.act1Leads.find((l) => l.id === L.A1_1B)!, { kind: "pool", lifespan: 4, cold: "vanish", hints: ["lips"] }],
  [L.act1Leads.find((l) => l.id === L.A1_3B)!, { kind: "pool", lifespan: 4, cold: "vanish", hints: ["lens"] }],
  [L.act1Leads.find((l) => l.id === L.A1_6B)!, { kind: "pool", lifespan: 4, cold: "vanish", hints: ["boot"] }],
  [L.act1Leads.find((l) => l.id === L.A1_7B)!, { kind: "pool", lifespan: 2, cold: "vanish", hints: ["boot"] }],
  [L.act1Leads.find((l) => l.id === L.A1_8B)!, { kind: "pool", lifespan: 4, cold: "vanish", hints: ["book"] }],
];

describe("Act 1 leads", () => {
  for (const [lead, x] of leadsExpected) {
    it(`${lead.title}: ${x.kind}, open ${x.lifespan}, ${x.cold}, hint ${x.hints.join("/")} (rule 113), no text of its own`, () => {
      expect(lead.kind).toBe(x.kind);
      expect(lead.lifespan).toBe(x.lifespan);
      expect(lead.cold.cold).toBe(x.cold);
      expect(leadHints(game, lead)).toEqual(x.hints);
      // The words table cuts every lead's text: its card says it by its bringer's line (BUILD-WORDS W5, hooks.ts).
      expect(lead.text).toBeUndefined();
    });
  }

  it("the chain: the water tower's case lists The Packard on Pier Nine, whose case lists No Name on the Tag, which ends it", () => {
    expect(C.waterTower.followUps).toEqual([L.A1_4]);
    expect(C.grayHomburg.followUps).toEqual([L.A1_5]);
    expect(C.cleanHands.followUps).toEqual([]);
  });

  it("each of the twelve variant cases is reached from 1 or 2 lead texts (part 1 section 5), the split lead counting for both its routes", () => {
    const all = Object.values(content.leads).filter((l) => l.act === 1 && l.kind !== "street" && l.kind !== "midpoint");
    const reach = (c: CaseId) => all.filter((l) => (l.target.kind === "case" ? [l.target.case] : l.target.routes.map((r) => r.case)).includes(c)).length;
    for (const c of VARIANTS) expect([1, 2], caseDef(content, c).name).toContain(reach(c));
    expect(reach(WINE_CELLAR)).toBe(2);
    // A1-1, A1-2, A1-6, A1-7 and A1-9 are part 1 section 6.5's samples.
    expect([A1_1, A1_2, A1_6, A1_7, A1_9].every((id) => content.leads[id] !== undefined)).toBe(true);
  });

  it("at most 2 consequence leads in Act 1 (part 1 section 3.2)", () => {
    const consequences = Object.values(content.leads).filter((l) => l.act === 1 && l.cold.cold === "consequence");
    expect(consequences.length).toBeLessThanOrEqual(2);
  });

  it("street leads: one per street case, open 2 days, vanish, and between them every symbol but key and book twice", () => {
    expect(S.streetLeads.map((l) => (l.target.kind === "case" ? l.target.case : null))).toEqual(STREET);
    for (const l of S.streetLeads) {
      expect(l.kind).toBe("street");
      expect(l.lifespan).toBe(2);
      expect(l.cold.cold).toBe("vanish");
      expect(l.text).toBeUndefined();
    }
    const hints = S.streetCases.map(hintSymbol).sort();
    expect(hints).toEqual(["book", "boot", "boot", "key", "lens", "lens", "lips", "lips"]);
  });

  it("every flag this content writes has a meaning in the table", () => {
    for (const f of [MARK_COPIED, JOE_NAMED, SORKIN_TICKETS, RAGMAN_WARNED]) expect(content.flags[f]).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Printed text, as the engine renders it

describe("engine text", () => {
  const tc = { game, combat: null };
  it("Scene intents", () => {
    const scene = (c: CaseDef, id: string) => actionText(tc, c.scene.pattern!.actions.find((a) => a.id === id)!, "scene");
    expect(scene(S.truckOffThePier, "cold_water")).toBe("Cold water: 5 damage to you");
    // Ruling 27 (2026-12-04): the car barn is the motorman's friend's wave's, not the Scene's.
    expect(clauses(tc, S.trolleyDips.waves[1]!.onIn!)).toBe('"Before the next stop" turns into "Off at the car barn" (5 of key or book)');
  });
  it("on-fill, on-close and optional rewards", () => {
    expect(clauses(withVoice(tc, "it"), S.shellGame.beats[0]!.steps[0].onFill)).toBe("the shell man flees");
    expect(clauses(tc, C.cleanHands.onClose)).toBe("set *joe_named*");
    // Ruling 18 (2026-12-04): passed by fighting, the Ragman hears of it. The tickets are an exhibit with a name (Her Mark
    // 4d, item 2), so the close names them: you gain them (engine's setFlag text, 4d).
    expect(clauses(tc, C.sorkin.onClose)).toBe("gain Sorkin's pawn tickets and if the case was passed by fighting, set *ragman_warned*");
    // Story v2 C1 (Her Mark 4d): Big Sal's close gives Ida's page from his ledger, the Ball's eighth exhibit.
    expect(clauses(withVoice(tc, "it"), C.bigSalOffice.onClose)).toBe("gives a power or a rare card and gives Big Sal's ledger page");
    expect(clauses(withVoice(tc, "it"), S.jungleCoffee.optional!.reward, { orders: true })).toBe("heals 4");
  });
});
