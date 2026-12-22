// Act 1's enemies, elites, boss and spine (src/act1/), played through the
// real `step`: each enemy's opening and pattern, each case's step texts,
// its first three turns of incoming against part 1 section 3.3's band
// (lint 8), and a one-symbol deck closing it (lint 1).

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, CaseId, Content, Effect, EnemyDef, EventLog, FlagId, Game, GameState, Mark, Op, PatternDef, Sym } from "@yard/core";
import { actionText, bossCase, cardId, cardUid, caseSlots, caseSteps, contentHash, enemyUid, hintSymbol, indexById, initialRun, observe, OPS_ALLOWED_IN, peopleAt, progressSteps, SCHEMA, seed, spendAction, startEncounter, step } from "@yard/core";
import { noir, noirStatuses, noirWords } from "../src/index.ts";
import { CUFFLINK, FIRE_UNANSWERED, RAGMAN_WARNED, SORKIN_TICKETS, TUESDAY_TAUGHT } from "../src/act1/flags.ts";
import { act1Enemies, JUNGLE_BUZZARD, MACK, NIGHTBIRD, PICKPOCKET, RAGPICKER, YARD_BULL } from "../src/act1/enemies.ts";
import { act1Elites, PEACOAT, PROFESSOR } from "../src/act1/elites.ts";
import { act1Boss, DEBTOR, RAGMAN, READ_THE_DEBTS } from "../src/act1/boss.ts";
import { act1VariantCases, ANCHOR, CABLE_STREET_SCHOOL } from "../src/act1/cases.ts";
import {
  act1BossDef, act1ColdOpens, act1SpineCases,
  FULTON_STREET_AT_DAWN, NIGHT_COURT, SOMEBODYS_BEEN_IN_HER_ROOM, SORKINS_VAULT,
  THE_JUNGLE_UNDER_THE_VIADUCT, THE_LEDGER_CAGE, THE_ROOFS,
} from "../src/act1/spine.ts";
import { noirStory } from "../src/story/index.ts";
import { caseOf, edit, enc, start, sym, symbolsGoal, testEnemies } from "./verify/helpers.ts";

// ---------------------------------------------------------------------------
// The game: noir with this file's test lineups and one-symbol cards added.

const SYMS = ["boot", "lens", "lips", "key", "book"] as const;
const BIG = [{ key: "big", goals: [symbolsGoal(40, ...SYMS)] }] as never;

/** One enemy lineup on a case that never closes. */
const arena = (id: string, enemies: string[]) => caseOf(id, { enemies: enemies as never, steps: BIG });

/**
 * Part 1 section 3.3's starter strength under one symbol: 5 x Deal 6 damage and 5 x Gain 5 Block, each showing only
 * that symbol; upgraded, as Jab and Duck upgrade, 9 damage and 8 Block.
 */
function monoCards(s: Sym): CardDef[] {
  const face = (effect: Op[]): CardFace => ({ cost: 1, keywords: [], effect });
  const hit = (n: number) => face([{ op: "damage", amount: n, times: 1, target: { sel: "chosen" } }]);
  const guard = (n: number) => face([{ op: "block", amount: n }]);
  return [
    { id: cardId(`mono_hit_${s}`), name: `Hit (${s})`, rarity: "common", archetype: "neutral", type: "attack", symbols: [s], base: hit(6), upgraded: hit(9) },
    { id: cardId(`mono_guard_${s}`), name: `Guard (${s})`, rarity: "common", archetype: "neutral", type: "skill", symbols: [s], base: guard(5), upgraded: guard(8) },
  ];
}

const LIPS = sym("t_lips", "lips");

const lineups = [
  arena("t_nightbird", [NIGHTBIRD]),
  arena("t_nightbird_mack", [NIGHTBIRD, MACK]),
  arena("t_mack", [MACK]),
  arena("t_buzzard", [JUNGLE_BUZZARD]),
  arena("t_yard_bull", [YARD_BULL]),
  arena("t_ragpicker", [RAGPICKER]),
  arena("t_peacoat", [PEACOAT]),
  arena("t_professor", [PROFESSOR]),
  arena("t_class_full", [PROFESSOR, PICKPOCKET]),
  arena("t_debtor", [DEBTOR]),
  // The Ragman's swap on Read the debts, with the step first so one spend fills it.
  caseOf("t_debts", {
    enemies: [DEBTOR, RAGMAN] as never,
    steps: [{ key: "read_the_debts", goals: [symbolsGoal(1, "lips")] as never, onFill: [{ op: "flee", target: { sel: "named", enemy: DEBTOR } }] }, ...(BIG as never[])] as never,
  }),
];

function act1Game(): Game {
  const c = noir.content;
  const content: Content = {
    ...c,
    enemies: { ...c.enemies, ...indexById([...act1Enemies, ...act1Elites, ...act1Boss, ...testEnemies]) },
    // The leads' variant cases (cases.ts) are here because the Debtors' faces name one of them.
    cases: { ...c.cases, ...indexById([...act1SpineCases, ...act1VariantCases, ...lineups]) },
    cards: { ...c.cards, ...indexById([...SYMS.flatMap(monoCards), LIPS]) },
  };
  // The first game is its content, its rules, and its words and statuses (words.ts).
  return { content, rules: noir.rules, statuses: noirStatuses, words: noirWords };
}
const g = act1Game();
const out = { game: g, combat: null } as const;

// ---------------------------------------------------------------------------
// States and turns.

const DUCKS = Array<string>(10).fill("duck");
const quiet: EventLog = { enabled: false, emit() {}, open() {}, close() {}, take: () => [] };

/** Starts a case from a seeded run: random shuffles and rolls, with flags and cases closed this run. */
function begin(id: CaseId | string, o: { seed?: number; flags?: FlagId[]; closed?: CaseId[]; deck?: string[]; upgraded?: boolean; hp?: number } = {}): GameState {
  const run = initialRun(g, {
    seed: seed(o.seed ?? 1),
    difficulty: "regular",
    deck: (o.deck ?? DUCKS).map((card) => ({ card: cardId(card), upgraded: o.upgraded ?? false })),
    flags: o.flags ?? [],
  });
  run.closed.push(...(o.closed ?? []));
  if (o.hp !== undefined) run.hp = run.maxHp = o.hp;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(g.content), run, screen: { screen: "board" } };
  startEncounter({ game: g, state, log: quiet }, { caseId: id as CaseId, soured: false, street: null });
  return state;
}

function endTurn(s: GameState, spend: number[] = []): GameState {
  const r = step(g, s, spendAction(spend.map(cardUid).sort((a, b) => a - b)));
  if (!r.ok) throw new Error(`endTurn rejected: ${JSON.stringify(r.rejected)}`);
  return r.state;
}

type Seen = { hp: number; incoming: number; intents: (string | null)[]; scene: string | null; tell: string | null; enemies: string[] };

/** What the screen shows at the start of each of `turns` turns, ending each turn with no spend. */
function watch(s: GameState, turns: number): { log: Seen[]; s: GameState } {
  const log: Seen[] = [];
  for (let t = 0; t < turns; t++) {
    const o = observe(g, s);
    if (o.screen.view !== "encounter") break;
    log.push({
      hp: s.run.hp,
      incoming: o.screen.incoming.total,
      // Rule 155: an action that would do nothing now shows as written, marked as doing nothing.
      intents: o.screen.enemies.map((e) => (e.intent === null ? null : e.intent.nothing === null ? e.intent.text : `${e.intent.text} (does nothing now)`)),
      scene: o.screen.scene.intent?.text ?? null,
      tell: o.screen.scene.tell?.text ?? null,
      enemies: o.screen.enemies.map((e) => e.cast ?? e.name),
    });
    s = endTurn(s);
  }
  return { log, s };
}

const col = <K extends keyof Seen>(log: Seen[], k: K): Seen[K][] => log.map((l) => l[k]);
const first = (log: Seen[]) => log.map((l) => l.intents[0]);

// ---------------------------------------------------------------------------

describe("Act 1 enemies (story section 10)", () => {
  // Encounter v2 6.6 (batch B2, 2026-12-04): she whistles again on her third action, so a Nightbird whose Mack has
  // fallen is never a free turn (lint 16); with Leon still standing the second whistle brings no one.
  it("Nightbird: 8 HP; Whistle (a Mack shown as Leon Hatch arrives, up to 1), Distract (2 Exposed on you), Whistle Again (a Mack, up to 1), leaves on turn 4; never attacks", () => {
    const { log, s } = watch(begin("t_nightbird"), 5);
    expect(first(log)).toEqual(["Whistle: 1 Mack arrives", "Distract: 2 Exposed on you", "Whistle Again: 1 Mack arrives, up to 1 Mack (does nothing now)", "Leave: flees", "Hang Back: gains 8 Block"]);
    expect(col(log, "enemies")).toEqual([["Nightbird"], ["Nightbird", "Leon Hatch"], ["Nightbird", "Leon Hatch"], ["Nightbird", "Leon Hatch"], ["Leon Hatch"]]);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([MACK]);
    // Her Distract lands 2 Exposed; it drops 1 at the end of each of your turns (rule 76).
    expect(enc(watch(begin("t_nightbird"), 3).s).player.statuses.exposed).toBe(1);
    expect(g.content.enemies[NIGHTBIRD]!.hp).toBe(8);
  });

  it("Nightbird: with her Mack put down, her second whistle brings another, shown as a plain Mack", () => {
    let s = begin("t_nightbird");
    s = endTurn(endTurn(s));
    // Turn 3: Leon falls before her third action.
    s = edit(s, (c) => {
      enc(c).enemies = enc(c).enemies.filter((e) => e.enemy !== MACK);
    });
    const { log } = watch(s, 2);
    expect(log[0]!.intents).toEqual(["Whistle Again: 1 Mack arrives"]);
    expect(col(log, "enemies")).toEqual([["Nightbird"], ["Nightbird", "Mack"]]);
  });

  it("Nightbird: Whistle brings no Mack while one is on the board (up to 1), and she deals no damage", () => {
    const { log } = watch(begin("t_nightbird_mack"), 2);
    // Rule 155: a Whistle that brings no one does nothing, so it shows with 0, as written.
    expect(log[0]!.intents).toEqual(["Whistle: 1 Mack arrives, up to 1 Mack (does nothing now)", "Razor: 6 damage and 2 Bleeding on you"]);
    expect(col(log, "enemies")).toEqual([["Nightbird", "Mack"], ["Nightbird", "Mack"]]);
    // Turn 1: only the Razor's 6 and its 2 Bleeding (lost as turn 2 starts).
    expect(col(log, "hp")).toEqual([70, 62]);
  });

  // tune-attrition (2026-12-05): 18 HP and Razor 6, as story section 10 has him.
  it("Mack: 18 HP; Razor (6, 2 Bleeding on you), then Hang Back (8 Block), in turn", () => {
    const { log, s } = watch(begin("t_mack"), 4);
    expect(first(log)).toEqual(["Razor: 6 damage and 2 Bleeding on you", "Hang Back: gains 8 Block", "Razor: 6 damage and 2 Bleeding on you", "Hang Back: gains 8 Block"]);
    // 6, then Bleeding 2 and 1 as turns 2 and 3 start (rule 77).
    expect(col(log, "hp")).toEqual([70, 62, 61, 53]);
    expect(col(log, "incoming")).toEqual([6, 0, 6, 0]);
    expect(enc(s).enemies[0]!.block).toBe(8);
    expect(enc(s).enemies[0]!.maxHp).toBe(18);
  });

  // tune-attrition (2026-12-05): 18 HP and Bottle 6.
  it("Jungle Buzzard: 18 HP; Swig (2 Grit, and it passes you a Sneaky Pete), then Bottle (6 plus its Grit), in turn", () => {
    const { log, s } = watch(begin("t_buzzard"), 5);
    expect(first(log)).toEqual(["Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand", "Bottle 8", "Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand", "Bottle 10", "Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand"]);
    expect(col(log, "hp")).toEqual([70, 70, 62, 62, 52]);
    expect(enc(s).enemies[0]!.statuses.grit).toBe(6);
    expect(enc(s).enemies[0]!.maxHp).toBe(18);
  });

  // tune-attrition (2026-12-05): 24 HP and Club 11.
  it("Yard Bull: 24 HP; Raise the Lantern (8 Block), then Club (11, 2 Shaken on you), in turn", () => {
    let { log, s } = watch(begin("t_yard_bull"), 2);
    expect(first(log)).toEqual(["Raise the Lantern: gains 8 Block", "Club: 11 damage and 2 Shaken on you"]);
    expect(enc(s).enemies[0]!.block).toBe(0);
    expect(col(log, "hp")).toEqual([70, 70]);
    expect(s.run.hp).toBe(59);
    expect(enc(s).player.statuses.shaken).toBe(2);
    ({ log, s } = watch(s, 1));
    expect(first(log)).toEqual(["Raise the Lantern: gains 8 Block"]);
    expect(enc(s).enemies[0]!.block).toBe(8);
    expect(enc(s).enemies[0]!.maxHp).toBe(24);
  });

  // tune-attrition (2026-12-05): 18 HP and Hook 6.
  it("Ragpicker: 18 HP; Hook 6, then Rags (a Bruise into your discard pile), in turn", () => {
    const { log, s } = watch(begin("t_ragpicker"), 4);
    expect(first(log)).toEqual(["Hook 6", "Rags: adds a Bruise to your discard pile", "Hook 6", "Rags: adds a Bruise to your discard pile"]);
    expect(col(log, "hp")).toEqual([70, 64, 64, 58]);
    expect(Object.values(s.run.deck).filter((c) => c.card === "bruise")).toHaveLength(2);
    expect(enc(s).enemies[0]!.maxHp).toBe(18);
  });

  it("intent text outside a fight, as the wiki prints it", () => {
    const text = (enemy: string, action: string) => {
      const a = g.content.enemies[enemy as never]!.pattern.actions.find((x) => x.id === action)!;
      return actionText(out, a, "enemy");
    };
    expect(text(NIGHTBIRD, "whistle")).toBe("Whistle: 1 Mack arrives, up to 1 Mack");
    expect(text(RAGPICKER, "rags")).toBe("Rags: adds a Bruise to your discard pile");
    expect(text(PROFESSOR, "class_is_in_session")).toBe("Class Is in Session: 1 Pickpocket arrives, up to 1 Pickpocket");
    expect(text(RAGMAN, "foreclose")).toBe("Collect: 4 damage once for each Debtor on the board");
    expect(text(RAGMAN, "call_in_a_debt")).toBe("Call Another Debtor: 1 Debtor arrives, up to 2 Debtors and gains 2 Grit");
    expect(text(RAGMAN, "open_the_ledger")).toBe("Call a Debtor: 1 Debtor arrives, up to 2 Debtors");
    expect(text(RAGMAN, "count_it_twice")).toBe("Two Hooks: 7 damage twice and gains 2 Grit");
  });
});

describe("Act 1 elites (story section 10)", () => {
  // The maintainer's ruling 2 (act1-rulings.md, 2026-12-04): "The Peacoat at 42 HP", then resized to the expert's elite
  // (tune-fights, 2026-12-06): 48 HP, Two Swings 5 twice, Laugh It Off 1 Grit; extra loose (2026-12-06, BRIEF 5.11, the
  // one tuning since 2026-12-08): 70 HP and 3 Grit a laugh.
  it("The Peacoat: 70 HP; Two Swings (5 twice), then Laugh It Off (12 Block, 3 Grit), repeating", () => {
    const { log, s } = watch(begin("t_peacoat"), 5);
    expect(first(log)).toEqual(["Two Swings 5x2", "Laugh It Off: gains 12 Block and 3 Grit", "Two Swings 8x2", "Laugh It Off: gains 12 Block and 3 Grit", "Two Swings 11x2"]);
    expect(col(log, "hp")).toEqual([70, 60, 60, 44, 44]);
    expect(enc(watch(begin("t_peacoat"), 2).s).enemies[0]!.block).toBe(12);
    expect(enc(s).enemies[0]!.statuses.grit).toBe(6);
    expect(enc(s).enemies[0]!.maxHp).toBe(70);
  });

  // Encounter v2 2.8 (batch B3, 2026-12-04): Hold Forth gains 1 Grit (lint 17); the cycle starts at Rap the Knuckles.
  it("The Professor: 90 HP (tune-cards, 2026-12-06: the elites x1.4, and extra loose again); Rap the Knuckles (8, 2 Shaken on you), Hold Forth (12 Block, 4 Grit on extra loose, the one tuning), Class Is in Session (a Pickpocket, up to 1)", () => {
    const { log, s } = watch(begin("t_professor"), 5);
    expect(first(log)).toEqual(["Rap the Knuckles: 8 damage and 2 Shaken on you", "Hold Forth: gains 12 Block and 4 Grit", "Class Is in Session: 1 Pickpocket arrives", "Rap the Knuckles: 12 damage and 2 Shaken on you", "Hold Forth: gains 12 Block and 4 Grit"]);
    expect(col(log, "enemies")).toEqual([["The Professor"], ["The Professor"], ["The Professor"], ["The Professor", "Pickpocket"], ["The Professor", "Pickpocket"]]);
    // Turn 4: Rap 12 with his Grit, and the new Pickpocket's Jostle 5 (tune-attrition, 2026-12-05).
    expect(col(log, "hp")).toEqual([70, 62, 62, 62, 45]);
    expect(enc(watch(begin("t_professor"), 1).s).player.statuses.shaken).toBe(2);
    expect(enc(watch(begin("t_professor"), 2).s).enemies[0]!.block).toBe(12);
    expect(enc(s).enemies[0]!.statuses.grit).toBe(8);
    expect(enc(s).enemies[0]!.maxHp).toBe(90);
  });

  // tune-summons (2026-12-06; the owner, BRIEF 5.13: "one guy who was calling two dudes"): up to 1, was 2.
  it("The Professor: the class holds 1 Pickpocket at most", () => {
    const { log } = watch(begin("t_class_full"), 6);
    expect(col(log, "enemies").map((e) => e.length)).toEqual([2, 2, 2, 2, 2, 2]);
    // Rule 155: a full class makes Class Is in Session do nothing, so it shows with 0, as written.
    expect([first(log)[2], first(log)[5]]).toEqual(["Class Is in Session: 1 Pickpocket arrives, up to 1 Pickpocket (does nothing now)", "Class Is in Session: 1 Pickpocket arrives, up to 1 Pickpocket (does nothing now)"]);
  });
});

describe("the Ragman and his Debtors (story sections 5 and 10)", () => {
  // Batch B3 (2026-12-04): Call in a Debt also gains him 1 Grit, so his first pattern grows (lint 17), and Open the Ledger
  // brings a Debtor only while fewer than 3 stand (2 since tune-summons, 2026-12-06, the owner's BRIEF 5.13).
  // teeth (2026-12-06, BRIEF 5.10: the danger a player could decline by leaving the debts unread): one round behind his
  // Debtors, then he fights whatever the player does, and the loft charges interest after a five-turn countdown.
  it("the Ragman: 220 HP; one round behind his Debtors (Call a Debtor, Hooked Pole 10, Collect 4 for each Debtor, Call Another Debtor), then Hooked Pole, Hooked Pole, Two Hooks, repeating; the loft counts down 5 turns, then he gains 2 Grit every turn", () => {
    const { log } = watch(begin(THE_LEDGER_CAGE, { hp: 200 }), 7);
    // With both Debtors standing Call in a Debt brings no one, but its Grit still lands, so the hits after it grow; the
    // debts are never read here, and from his fifth action he fights all the same.
    expect(log.map((l) => l.intents)).toEqual([
      ["Shove 3", "Call a Debtor: 1 Debtor arrives"],
      ["Shove 3", "Hooked Pole 10", "Shove 3"],
      ["Shove 3", "Collect 4x2", "Shove 3"],
      ["Shove 3", "Call Another Debtor: no Debtors arrive and gains 2 Grit", "Shove 3"],
      ["Shove 3", "Hooked Pole 12", "Shove 3"],
      ["Shove 3", "Hooked Pole 12", "Shove 3"],
      ["Shove 3", "Two Hooks: 11 damage twice and gains 2 Grit", "Shove 3"],
    ]);
    // Rule 49: the room's countdown shows by name, then the interest lands on him every enemy turn.
    expect(col(log, "scene")).toEqual(["Interest due in 5", "Interest due in 4", "Interest due in 3", "Interest due in 2", "Interest due in 1", "Interest: the Ragman gains 2 Grit", "Interest: the Ragman gains 2 Grit"]);
    expect(col(log, "incoming")).toEqual([3, 16, 14, 6, 18, 18, 28]);
    // A player who does nothing from 70 HP falls on the enemy turn 6 (70 HP against 75).
    const idle = watch(begin(THE_LEDGER_CAGE), 6);
    expect([idle.log.length, idle.s.screen.screen]).toEqual([6, "over"]);
    const board = enc(watch(begin(THE_LEDGER_CAGE), 2).s).enemies;
    expect(board.map((e) => [e.enemy, e.maxHp])).toEqual([[DEBTOR, 8], [RAGMAN, 220], [DEBTOR, 8]]);
  });

  // tune-fights (2026-12-06), the maintainer's ruling 29: warned, he does not hide behind his Debtors.
  it("warned (the Roofs), he swings from his first turn and fights as after the read, with both Debtors on the roof; with the cufflink he still hesitates first", () => {
    const { log } = watch(begin(THE_ROOFS, { flags: [RAGMAN_WARNED] }), 4);
    expect(log.map((l) => l.intents)).toEqual([
      ["Shove 3", "Shove 3", "Hooked Pole 10"],
      ["Shove 3", "Shove 3", "Hooked Pole 10"],
      ["Shove 3", "Shove 3", "Hooked Pole 10"],
      ["Shove 3", "Shove 3", "Two Hooks: 7 damage twice and gains 2 Grit"],
    ]);
    const both = watch(begin(THE_ROOFS, { flags: [RAGMAN_WARNED, CUFFLINK] }), 2).log;
    expect(both.map((l) => l.intents[2])).toEqual(["Hesitate", "Hooked Pole 10"]);
  });

  it("Call Another Debtor replaces a Debtor that fell, up to 2", () => {
    let s = begin(THE_LEDGER_CAGE);
    for (let t = 1; t <= 3; t++) s = endTurn(s);
    // Turn 4 shows Call in a Debt; the first Debtor is gone before it acts.
    s = edit(s, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => e.uid !== enemyUid(1)); });
    const o = observe(g, s);
    if (o.screen.view !== "encounter") throw new Error("not in the fight");
    expect(o.screen.enemies.map((e) => e.intent?.text)).toEqual(["Call Another Debtor: 1 Debtor arrives and gains 2 Grit", "Shove 3"]);
    s = endTurn(s);
    expect(enc(s).enemies.filter((e) => e.enemy === DEBTOR)).toHaveLength(2);
  });

  it("Debtor: 8 HP, always shoves for 3", () => {
    const { log } = watch(begin("t_debtor"), 3);
    expect(first(log)).toEqual(["Shove 3", "Shove 3", "Shove 3"]);
    expect(col(log, "hp")).toEqual([70, 67, 64]);
  });

  // The maintainer's ruling 1 (2026-12-04): after the read he fights instead of hiding.
  it("on fill of Read out their debts every Debtor walks out, Call Another Debtor becomes Two Hooks (7 twice, 2 Grit) and Collect a second Hooked Pole", () => {
    // Deck order: turn 4 draws cards 16 to 20, the lips card first.
    const deck = [...Array<string>(15).fill("duck"), "t_lips", ...Array<string>(4).fill("duck")];
    // From 200 HP, so his three swings after the read are all seen (his Grit is 2 a gain on the one tuning).
    let s = start(g, { case: "t_debts", deck, hp: 200 });
    for (let t = 1; t <= 3; t++) s = endTurn(s);
    let o = observe(g, s);
    if (o.screen.view !== "encounter") throw new Error("not in the fight");
    // A Call in a Debt that brings no one still gains him 2 Grit, so it is not an action that does nothing (rule 155).
    expect(o.screen.enemies.map((e) => [e.intent?.text, e.intent?.nothing])).toEqual([["Shove 3", null], ["Call Another Debtor: no Debtors arrive and gains 2 Grit", null], ["Shove 3", null]]);
    s = endTurn(s, [16]);
    const ragman = enc(s).enemies;
    // Turn 4's Call in a Debt was swapped as it acted: he counts it twice, 7 twice, and gains 2 Grit.
    expect(ragman.map((e) => e.enemy)).toEqual([RAGMAN]);
    expect(ragman[0]!.block).toBe(0);
    expect(ragman[0]!.statuses.grit).toBe(2);
    // He calls no more and Foreclose has no Debtor to count, so it is a second Hooked Pole; each hit carries his Grit.
    const { log } = watch(s, 3);
    expect(first(log)).toEqual(["Hooked Pole 12", "Hooked Pole 12", "Two Hooks: 9 damage twice and gains 2 Grit"]);
    expect(col(log, "incoming")).toEqual([12, 12, 18]);
  });

  // teeth (2026-12-07): text is the mechanic. Once his first round is over, Call in a Debt and Foreclose never come again,
  // so reading the debts only sends the Debtors out, and the step says only that.
  it("Read out their debts says it ends his hiding only while his first round lasts", () => {
    const onFill = (s: GameState) => {
      const o = observe(g, s);
      if (o.screen.view !== "encounter") throw new Error("not in the fight");
      return o.screen.beats[0]!.steps[0]!.onFill;
    };
    let s = begin(THE_LEDGER_CAGE, { hp: 200 });
    expect(onFill(s)).toBe("When it fills, every Debtor flees, the Ragman's Call Another Debtor becomes Two Hooks and the Ragman's Collect becomes Hooked Pole.");
    for (let t = 1; t <= 3; t++) s = endTurn(s);
    // Turn 4 shows Call in a Debt, his last hiding action: the swap still changes it.
    expect(onFill(s)).toBe("When it fills, every Debtor flees and the Ragman's Call Another Debtor becomes Two Hooks.");
    s = endTurn(s);
    expect(onFill(s)).toBe("When it fills, every Debtor flees.");
  });

  it("with cufflink the Ragman's first intent is Hesitate, and no Debtor arrives on turn 1", () => {
    const { log } = watch(begin(THE_LEDGER_CAGE, { flags: [CUFFLINK] }), 3);
    expect(log[0]!.intents).toEqual(["Shove 3", "Hesitate"]);
    expect(log[1]!.intents).toEqual(["Shove 3", "Hooked Pole 10"]);
    expect(col(log, "incoming")).toEqual([3, 13, 7]);
  });

  // The words build (BUILD-WORDS W7, 2026-12-09; first-run.new.md 109): the Debtors wear strangers' faces and the plate
  // shows the kind's name, so no Debtor carries a name, whomever the run met. Rule 146's roll, and its "a person is one
  // person", stay held on the core's own cases (core cast-129.test.ts).
  it("Debtors carry no name, whomever this run met: each one is a Debtor", () => {
    for (const closed of [[], [NIGHT_COURT], [NIGHT_COURT, ANCHOR], [CABLE_STREET_SCHOOL]] as CaseId[][]) {
      let seen = 0;
      for (let n = 1; n <= 20; n++) {
        const s = endTurn(begin(THE_LEDGER_CAGE, { seed: n * 7919 + 13, closed }));
        for (const e of enc(s).enemies.filter((x) => x.enemy === DEBTOR)) {
          seen++;
          expect(e.cast, closed.join(" ")).toBeNull();
        }
      }
      expect(seen).toBeGreaterThan(20);
    }
  });

  it("rule 107: the boss case is the Roofs with ragman_warned, else The Ragman's Vault with sorkin_tickets, else the Ledger Cage", () => {
    const boss = (flags: FlagId[]) => bossCase(g, { ...initialRun(g, { seed: seed(1), difficulty: "regular" }), flags });
    expect(boss([])).toBe(THE_LEDGER_CAGE);
    expect(boss([RAGMAN_WARNED])).toBe(THE_ROOFS);
    expect(boss([SORKIN_TICKETS])).toBe(SORKINS_VAULT);
    // Closing Sorkin's case always reads the tickets, so losing the race holds both flags.
    expect(boss([RAGMAN_WARNED, SORKIN_TICKETS])).toBe(THE_ROOFS);
    expect(boss([CUFFLINK])).toBe(THE_LEDGER_CAGE);
  });
});

// ---------------------------------------------------------------------------
// Integrity of this unit's data, as content.test.ts checks the content wired
// into the game today.

const mine: readonly EnemyDef[] = [...act1Enemies, ...act1Elites, ...act1Boss];

function opsIn(effect: Effect): Op[] {
  return effect.flatMap((op) => (op.op === "if" ? [op, ...opsIn(op.then), ...opsIn(op.else)] : [op]));
}

describe("this unit's data", () => {
  const patterns: [string, PatternDef][] = [
    ...mine.map((e): [string, PatternDef] => [`enemy ${e.id}`, e.pattern]),
    ...act1SpineCases.flatMap((c): [string, PatternDef][] => (c.scene.pattern === null ? [] : [[`scene ${c.id}`, c.scene.pattern]])),
  ];

  it("intents, on-fill effects and the optional reward use only their slot's operations", () => {
    const bad: string[] = [];
    const check = (where: string, effect: Effect, slot: readonly string[]) => {
      for (const op of opsIn(effect)) if (!slot.includes(op.op)) bad.push(`${where}: ${op.op}`);
    };
    for (const [where, p] of patterns) for (const a of p.actions) check(`${where}/${a.id}`, a.effect, OPS_ALLOWED_IN.intent);
    for (const c of act1SpineCases) {
      for (const st of caseSteps(c)) check(`${c.id}/${st.key}`, st.onFill, OPS_ALLOWED_IN.caseEffect);
      if (c.optional !== null) check(`${c.id}/optional`, c.optional.reward, OPS_ALLOWED_IN.caseEffect);
    }
    expect(bad).toEqual([]);
  });

  it("each pattern's opener, cycle and swaps name its own actions", () => {
    for (const [where, p] of patterns) {
      const ids = new Set(p.actions.map((a) => a.id));
      const used = [...p.opener, ...(p.then.kind === "cycle" ? p.then.order : p.then.options.map((o) => o.action)), ...p.swaps.flatMap((sw) => [sw.from, sw.to])];
      expect(used.filter((id) => !ids.has(id)), where).toEqual([]);
    }
  });

  it("rule 139: the Ragman's Read out their debts swap names a step of every case he appears in", () => {
    const swaps = g.content.enemies[RAGMAN]!.pattern.swaps.flatMap((sw) => (sw.when.swap === "stepFilled" ? [sw.when.step] : []));
    expect([...new Set(swaps)]).toEqual([READ_THE_DEBTS]);
    // In Sorkin's Vault he is a later wave, down the loft ladder (batch B3).
    const his = act1SpineCases.filter((x) => caseSlots(x).some((sl) => sl.enemy === RAGMAN));
    expect(his.map((c) => c.id)).toEqual([SORKINS_VAULT, THE_ROOFS, THE_LEDGER_CAGE]);
    for (const c of his) expect(caseSteps(c).map((st) => st.key), c.id).toContain(READ_THE_DEBTS);
  });

  it("every enemy, case and flag it names exists, and step keys are unique in each case", () => {
    const missing: string[] = [];
    for (const [where, p] of patterns) {
      for (const op of p.actions.flatMap((a) => opsIn(a.effect))) {
        if (op.op === "summon" && g.content.enemies[op.enemy] === undefined) missing.push(`${where}: ${op.enemy}`);
        if (op.op === "summon" && op.cast?.cast === "fromClosed") for (const ch of op.cast.choices) if (g.content.cases[ch.case] === undefined) missing.push(`${where}: ${ch.case}`);
      }
      for (const sw of p.swaps) if (sw.when.swap === "flag" && g.content.flags[sw.when.flag] === undefined) missing.push(`${where}: ${sw.when.flag}`);
    }
    for (const c of act1SpineCases) {
      for (const sl of c.enemies) if (g.content.enemies[sl.enemy] === undefined) missing.push(`${c.id}: ${sl.enemy}`);
      for (const sl of c.enemies) if (sl.cast?.cast === "fromClosed") for (const ch of sl.cast.choices) if (g.content.cases[ch.case] === undefined) missing.push(`${c.id}: ${ch.case}`);
      const keys = [...caseSteps(c).map((st) => st.key), ...(c.optional === null ? [] : [c.optional.key])];
      expect(new Set(keys).size, c.id).toBe(keys.length);
    }
    for (const v of act1BossDef.variants) for (const w of v.when) if (w.cond === "flag" && g.content.flags[w.flag] === undefined) missing.push(`boss: ${w.flag}`);
    expect(missing).toEqual([]);
  });

  it("lint 2: each case's last beat asks for 2 or more symbols or holds a Defeat step", () => {
    for (const c of act1SpineCases) {
      const goals = c.beats[c.beats.length - 1]!.steps.flatMap((st) => st.goals);
      expect(goals.some((goal) => goal.goal === "defeat") || goals.reduce((n, goal) => n + (goal.goal === "symbols" ? goal.count : 0), 0) >= 2, c.id).toBe(true);
    }
  });

  it("rule 113: the midpoint hints lips, as the story says", () => {
    expect(hintSymbol(g.content.cases[THE_JUNGLE_UNDER_THE_VIADUCT]!)).toBe("lips");
  });
});

// ---------------------------------------------------------------------------
// The spine's cases.

const stepTexts = (id: CaseId) => {
  const o = observe(g, begin(id));
  if (o.screen.view !== "encounter") throw new Error("not in the case");
  // Rule 183: a beat's steps joined by " + ", open together.
  return o.screen.beats.map((b) => b.steps.map((s) => `${s.name}: ${s.text}`).join(" + "));
};

describe("the spine's steps as the player reads them (story section 5)", () => {
  it.each<[string, CaseId, string[]]>([
    ["Somebody's Been in Her Room", SOMEBODYS_BEEN_IN_HER_ROOM, ["Ask who sent them: 1 of boot or lips + The loose floorboard: 2 of lens or book", "Down the stairs: 3 of boot or key"]],
    // Encounter v2 6.6 (batch B2): the desk sergeant is the opening line, and the spotting is Augie's.
    ["Night Court", NIGHT_COURT, ["June's story: 4 of lens or lips", "Out before the lawyer: 3 of boot or book"]],
    ["Fulton Street at Dawn", FULTON_STREET_AT_DAWN, ["Which one has her scarf: 2 of lens or lips", "Corner him: 2 of boot or key", "What Dot took: 2 of lips or book"]],
    ["The Jungle Under the Viaduct", THE_JUNGLE_UNDER_THE_VIADUCT, ["Not a bull: 2 of lips", "Dot's bedroll: 2 of lens or book + Out past the bulls: 5 of lips or key"]],
    // Encounter v2 6.6, staged by hand (batch B3): the vault is a heist, the tickets bring him down; on the roofs the climb
    // is his opening line, and the page and the way down are read together.
    // tune-fights (2026-12-06): each case's step beside his Defeat grew, so the case moves while he swings.
    ["The Ragman's Vault", SORKINS_VAULT, ["The vault door: 2 of key", "The tickets: 3 of lens or book", "Read out their debts: 4 of lips or book + Defeat the Ragman: Defeat the Ragman", "The loft stairs: 3 of boot or lips"]],
    ["The Roofs", THE_ROOFS, ["Across the pigeon lofts: 3 of boot or key", "Read out their debts: 5 of lips or book + Defeat the Ragman: Defeat the Ragman", "The book on his wrist: 2 of lens or book + Down the fire escape: 2 of boot or key"]],
    ["The Ragman's Loft", THE_LEDGER_CAGE, ["Read out their debts: 3 of lips or book", "The wire cage: 2 of boot or key", "The book on his wrist: 5 of lens or book + Defeat the Ragman: Defeat the Ragman", "Out the rag chute: 2 of boot or key"]],
  ])("%s", (_, id, texts) => {
    expect(stepTexts(id)).toEqual(texts);
  });

  it("the boss cases have 5 steps of 12 symbols and a Defeat (section 3.3)", () => {
    for (const id of [SORKINS_VAULT, THE_ROOFS, THE_LEDGER_CAGE]) {
      const c = g.content.cases[id]!;
      const symbols = caseSteps(c).flatMap((st) => st.goals).reduce((n, goal) => n + (goal.goal === "symbols" ? goal.count : 0), 0);
      expect([caseSteps(c).length, symbols, c.tier]).toEqual([5, 12, "boss"]);
      expect(caseSteps(c).filter((st) => st.goals.some((goal) => goal.goal === "defeat" && goal.enemy === RAGMAN))).toHaveLength(1);
      // Rule 183: his Defeat step stands in a beat beside a symbol step (the owner, BRIEF 1.4: "defeat the elite and also resolve the symbols").
      const beat = c.beats.find((b) => b.steps.some((st) => st.goals.some((goal) => goal.goal === "defeat")))!;
      expect(beat.steps.some((st) => st.goals.some((goal) => goal.goal === "symbols")), c.id).toBe(true);
    }
  });

  it("the act's three cold opens, in the story's order", () => {
    expect(act1ColdOpens).toEqual([SOMEBODYS_BEEN_IN_HER_ROOM, NIGHT_COURT, FULTON_STREET_AT_DAWN]);
  });
});

describe("Night Court: the Nightbird's whistle brings a Mack shown as Leon Hatch", () => {
  it("Leon Hatch arrives in the enemy turn 1 and first acts on turn 2", () => {
    const { log } = watch(begin(NIGHT_COURT), 3);
    expect(col(log, "enemies")).toEqual([["Nightbird", "Pickpocket"], ["Nightbird", "Pickpocket", "Leon Hatch"], ["Nightbird", "Pickpocket", "Leon Hatch"]]);
    expect(log[1]!.intents).toEqual(["Distract: 2 Exposed on you", "Duck Away: gains 6 Block", "Razor: 9 damage and 2 Bleeding on you"]);
  });

  it("the Nightbird walks out in the enemy turn 4 (she flees, rule 58), as the Ragman's lawyer's men, the last wave, come in on their coin's turn 4", () => {
    const { log, s } = watch(begin(NIGHT_COURT), 4);
    expect(col(log, "tell")).toEqual([null, null, "1 Mugger and 1 Pickpocket come in", null]);
    expect(enc(s).enemies.map((e) => e.cast ?? e.enemy)).toEqual([PICKPOCKET, "Leon Hatch", "the lawyer's man", PICKPOCKET]);
  });
});

describe("The Jungle Under the Viaduct (the midpoint)", () => {
  // Encounter v2 6.6 (batch B2, 2026-12-04): a Jungle Buzzard and the road kid square up, the kid's Jostle the first
  // wave's act on enemy turn 1 (lint 16); the bulls come one at a time, the second the last wave on turn 4 or 5.
  // tune-attrition (2026-12-05): the last wave is a bull and his stoolie.
  it("a Buzzard and the road kid square up; the last wave, a yard bull and his stoolie, is told the turn before it comes in on its coin's turn (5 on this seed)", () => {
    const { log } = watch(begin(THE_JUNGLE_UNDER_THE_VIADUCT), 5);
    expect(col(log, "scene")).toEqual([null, null, null, null, null]);
    expect(col(log, "tell")).toEqual([null, null, null, "1 Yard Bull and 1 Pickpocket come in", null]);
    expect(log.map((l) => l.intents.slice(0, 2))).toEqual([["Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand", "Jostle 5"], ["Bottle 8", "Duck Away: gains 6 Block"], ["Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand", "Jostle 5"], ["Bottle 10", "Duck Away: gains 6 Block"], ["Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand", "Jostle 5"]]);
    expect(col(log, "enemies")[4]).toEqual(["Jungle Buzzard", "the road kid", "Yard Bull", "Pickpocket"]);
  });

  it("with fire_unanswered a Goon comes between the bulls: each cleared room brings the next of them (rule 180)", () => {
    const deck = ["t_lips", "t_lips", "duck", "duck", "duck", "jab", "jab", "jab", ...Array<string>(8).fill("duck")];
    // The one standing is brought to 1 HP by hand and finished with a Jab.
    const finish = (st: GameState): GameState => {
      const down = edit(st, (c) => { enc(c).enemies[0]!.hp = 1; enc(c).enemies[0]!.block = 0; });
      const jab = enc(down).piles.hand.find((h) => down.run.deck[h.uid]!.card === "jab")!;
      const r = step(g, down, { t: "play", card: jab.uid, target: enc(down).enemies[0]!.uid });
      if (!r.ok) throw new Error("rejected");
      return r.state;
    };
    const onBoard = (st: GameState) => enc(st).enemies.map((e) => e.enemy as string);
    // Turn 1 talks the two off, which brings the first bull; turn 2 holds the three Jabs.
    let s = endTurn(start(g, { case: THE_JUNGLE_UNDER_THE_VIADUCT, deck, flags: [FIRE_UNANSWERED] }), [1, 2]);
    expect(onBoard(s)).toEqual([YARD_BULL]);
    s = finish(s);
    expect(onBoard(s)).toEqual(["goon"]);
    s = finish(s);
    expect(onBoard(s)).toEqual([YARD_BULL, PICKPOCKET]);
    // Without the flag the Goon's wave brings no one, and the last wave (a bull and his stoolie) comes straight after the first bull.
    const plain = finish(endTurn(start(g, { case: THE_JUNGLE_UNDER_THE_VIADUCT, deck }), [1, 2]));
    expect(onBoard(plain)).toEqual([YARD_BULL, PICKPOCKET]);
  });

  it("Not a bull: on fill, the Buzzard and the road kid leave, which clears the room, so the first yard bull comes through the arch at once (rule 180)", () => {
    const deck = ["t_lips", "t_lips", ...Array<string>(8).fill("duck")];
    const r = step(g, start(g, { case: THE_JUNGLE_UNDER_THE_VIADUCT, deck }), spendAction([cardUid(1), cardUid(2)]));
    if (!r.ok) throw new Error("rejected");
    const s = r.state;
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([YARD_BULL]);
    expect(progressSteps(enc(s).progress)[0]!.filled).toBe(true);
    // Nothing attacked in that enemy turn: the two left before it began, and the bull came in on Lantern Up.
    expect(s.run.hp).toBe(70);
    // Tuesday points out the roll as the beat opens (rule 175).
    const o = observe(g, s);
    if (o.screen.view !== "encounter") throw new Error("not in the case");
    expect(o.screen.stage.line).toMatchObject({ name: "Old Tuesday", says: "Hers is the third bedroll from the fire." });
  });

  it("the optional step Learn the chalk marks (1 of book) sets tuesday_taught", () => {
    const o = observe(g, begin(THE_JUNGLE_UNDER_THE_VIADUCT));
    if (o.screen.view !== "encounter") throw new Error("not in the case");
    expect([o.screen.optional?.name, o.screen.optional?.text, o.screen.optional?.reward]).toEqual(["Learn the chalk marks", "1 of book", "gives a card and sets *tuesday_taught*"]);
    const deck = ["case_file", ...Array<string>(9).fill("duck")];
    const s = start(g, { case: THE_JUNGLE_UNDER_THE_VIADUCT, deck });
    const r = step(g, s, spendAction([cardUid(1)], true));
    if (!r.ok) throw new Error("rejected");
    expect(r.state.run.flags).toContain(TUESDAY_TAUGHT);
    // Rule 43 (act1-tuned, 2026-12-07; the rule read "happens at once", break-multi measured otherwise): the flag is set
    // at once, but the card it gives waits for the case to close, after the case's own card (rule 96).
    if (r.state.screen.screen !== "encounter") throw new Error("the case should still be open");
    expect(r.state.screen.enc.bonusRewards).toEqual([{ grant: "card", tier: "normal" }]);
  });
});

describe("Somebody's Been in Her Room and Fulton Street at Dawn", () => {
  it("Her Room: the second Ragpicker is wave 2, told on turn 1 and up the stairs on turn 2, so their Hooks alternate", () => {
    const { log } = watch(begin(SOMEBODYS_BEEN_IN_HER_ROOM), 3);
    expect(col(log, "scene")).toEqual([null, null, null]);
    expect(col(log, "tell")).toEqual(["1 Ragpicker comes in", null, null]);
    expect(log.map((l) => l.intents)).toEqual([["Hook 6"], ["Rags: adds a Bruise to your discard pile", "Hook 6"], ["Hook 6", "Rags: adds a Bruise to your discard pile"]]);
  });

  // tune-attrition (2026-12-05): the Mugger, who swings from his first turn and grows, comes back down the street on turn 2.
  it("Fulton Street: Dot's old crew, a Pickpocket, and the Mugger coming back on turn 2, told on turn 1", () => {
    const { log } = watch(begin(FULTON_STREET_AT_DAWN), 2);
    expect(log[0]!.intents).toEqual(["Jostle 5"]);
    expect(col(log, "tell")).toEqual(["1 Mugger comes in", null]);
    expect(log[1]!.intents).toEqual(["Duck Away: gains 6 Block", "Swing: 3 damage and gains 2 Grit"]);
  });
});

// ---------------------------------------------------------------------------
// Lint 8: over turns 1 to 3, incoming never exceeds the band's top and
// averages at least its bottom (part 1 section 3.3, Act 1).

// The re-derived bands (incoming.ts, tune-attrition 2026-12-05).
const BAND = { normal: [5, 12], elite: [9, 22], boss: [10, 16] } as const;

const lint8: [string, CaseId | string, FlagId[], number[]][] = [
  ["Somebody's Been in Her Room", SOMEBODYS_BEEN_IN_HER_ROOM, [], [6, 6, 6]],
  ["Night Court", NIGHT_COURT, [], [5, 9, 7]],
  ["Fulton Street at Dawn", FULTON_STREET_AT_DAWN, [], [5, 3, 10]],
  ["The Jungle Under the Viaduct", THE_JUNGLE_UNDER_THE_VIADUCT, [], [5, 8, 5]],
  ["The Jungle Under the Viaduct, fire_unanswered", THE_JUNGLE_UNDER_THE_VIADUCT, [FIRE_UNANSWERED], [5, 8, 5]],
  // Three Debtors and a rat mind the vault; the Ragman is out of sight until the tickets are read (batch B3).
  ["The Ragman's Vault", SORKINS_VAULT, [], [11, 11, 11]],
  // Met only warned (rule 107): he swings from turn 1 with both Debtors on the roof (tune-fights, 2026-12-06).
  ["The Roofs", THE_ROOFS, [RAGMAN_WARNED], [16, 16, 16]],
  ["The Ragman's Loft", THE_LEDGER_CAGE, [], [3, 16, 14]],
];

describe("lint 8: incoming over turns 1 to 3 sits in the act's band", () => {
  it.each(lint8)("%s", (_, id, flags, want) => {
    const tier = g.content.cases[id as CaseId]!.tier;
    const [bottom, top] = BAND[tier];
    for (let n = 1; n <= 40; n++) {
      const { log } = watch(begin(id, { seed: n * 7919 + 13, flags }), 3);
      const incoming = col(log, "incoming");
      expect(incoming).toEqual(want);
      expect(Math.max(...incoming)).toBeLessThanOrEqual(top);
      expect(incoming.reduce((a, b) => a + b, 0) / 3).toBeGreaterThanOrEqual(bottom);
    }
  });
});

// ---------------------------------------------------------------------------
// Lint 1: a deck of one symbol closes every spine case.

type Mono = { won: number; tried: number };

/** Plays up to 3 cards a turn (hits at the weakest enemy, a guard when hits are coming), spends the rest up to the limit. */
function playMono(start0: GameState, cap = 40): "victory" | "loss" | "capped" {
  let s = start0;
  for (let t = 0; t < cap; t++) {
    if (s.screen.screen !== "encounter") return s.run.lastEncounter?.result ?? "loss";
    for (;;) {
      const e = enc(s);
      if (e.piles.hand.length <= 2 || e.player.energy < 1) break;
      const o = observe(g, s);
      if (o.screen.view !== "encounter") break;
      const cards = e.piles.hand.map((h) => ({ uid: h.uid, card: s.run.deck[h.uid]!.card as string }));
      const target = [...e.enemies].sort((a, b) => a.hp - b.hp)[0];
      const hit = cards.find((c) => c.card.startsWith("mono_hit"));
      const guard = cards.find((c) => c.card.startsWith("mono_guard"));
      let r;
      if (target !== undefined && hit !== undefined) r = step(g, s, { t: "play", card: hit.uid, target: target.uid });
      else if (guard !== undefined && o.screen.incoming.afterBlock > 0) r = step(g, s, { t: "play", card: guard.uid, target: null });
      else break;
      if (!r.ok) break;
      s = r.state;
      if (s.screen.screen !== "encounter") return s.run.lastEncounter?.result ?? "loss";
    }
    const e = enc(s);
    const o = observe(g, s);
    const limit = o.screen.view === "encounter" ? o.screen.spendLimit : 2;
    s = endTurn(s, e.piles.hand.filter((h) => s.run.deck[h.uid]!.card.startsWith("mono_")).slice(0, limit).map((h) => h.uid));
  }
  return s.screen.screen === "encounter" ? "capped" : (s.run.lastEncounter?.result ?? "loss");
}

function monoDeck(sy: Sym): string[] {
  return [...Array<string>(5).fill(`mono_hit_${sy}`), ...Array<string>(5).fill(`mono_guard_${sy}`)];
}

const SEEDS = 20;

describe("lint 1: a deck of one symbol closes every spine case", () => {
  const spine: [string, CaseId, boolean][] = act1SpineCases.map((c) => [c.name, c.id, c.tier === "boss"]);
  // A boss case is played with the deck upgraded, as Act 1's Study has upgraded about eight cards by day 12
  // (act1-diagnosis.md): since the maintainer's ruling 1 (2026-12-04) the Ragman fights after Read the debts, and at
  // the starter's own strength a one-symbol deck loses the Ledger Cage on every seed, by HP, not by its symbols.
  // teeth (2026-12-07): and from 999 HP. The loft's interest is built to beat a deck that never built (BRIEF 5.10: "a
  // deck that never built falls behind"), which a one-symbol deck is; this lint asks whether the symbols can close the
  // case, so the boss's HP question is left to the fights that measure it (notes/teeth.notes.md). From 70 HP the
  // upgraded one-symbol decks won Sorkin's Vault on 1 to 4 seeds of 20, and on 11 to 19 without the interest.
  it.each(spine)("%s", (_, id, boss) => {
    const results: Record<string, Mono> = {};
    for (const sy of SYMS) {
      const r: Mono = { won: 0, tried: 0 };
      for (let n = 1; n <= SEEDS; n++) {
        r.tried++;
        if (playMono(begin(id, { seed: n * 104729 + 7, deck: monoDeck(sy), upgraded: boss, ...(boss ? { hp: 999 } : {}) })) === "victory") r.won++;
      }
      results[sy] = r;
    }
    // Lint 1 asks that it can; at starter strength it does on most seeds.
    for (const sy of SYMS) expect(results[sy]!.won, `${sy}: ${JSON.stringify(results)}`).toBeGreaterThanOrEqual(SEEDS / 2);
  });
});

// Story v2 C1 (Her Mark 4d), STORY v3 5.1 item 2 (act1.read.md screen 87): every form of the boss opens on the Ragman's
// witness line, Dot behind his bars, wire or loft; once the gate step fills she is out, and stands behind Augie on her
// own figure for the rest of the fight. Before C1 she stayed on her staged figure in the vault and the loft to the end,
// and the Cage's reverse shot took her out of the picture for good.
describe("the Ragman's three forms (story v2 C1): the witness line, and Dot stepping out", () => {
  const xOf = (m: Mark): number => (typeof m === "number" ? m : m.x);
  const forms: readonly (readonly [CaseId, string, string])[] = [
    [SORKINS_VAULT, "the_vault_door", "person.dot_vault"],
    [THE_ROOFS, "across_the_pigeon_lofts", "person.dot_loft"],
    [THE_LEDGER_CAGE, "the_wire_cage", "person.dot_cage"],
  ];

  it.each(forms)("%s opens on the witness line", (id) => {
    expect(noir.content.cases[id]!.opening).toEqual({ who: { by: "enemy", enemy: RAGMAN }, says: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." });
  });

  // Behind him is left of every spot he works in the beat, or, where he works at both ends (the Roofs' last beat: the fire
  // escape at the left, the book facing right), a step upstage and right of both: at 0.04 there his lunge covered her
  // (screen's look at the frames, Her Mark 4d).
  it.each(forms)("%s: Dot on her staged figure until %s fills, then on her own behind every spot Augie works", (id, gate, staged) => {
    const def = noir.content.cases[id]!;
    const gateBeat = def.beats.findIndex((b) => b.steps.some((s) => s.key === gate));
    expect(gateBeat).toBeGreaterThanOrEqual(0);
    for (let b = 0; b <= gateBeat; b++) {
      const dot = peopleAt(def, b).filter((p) => p.who === "dot").map((p) => p.figure ?? "person.dot");
      // The Cage's reverse shot: Augie works the wire where she stood, so she is not drawn behind him there.
      expect(dot, `beat ${b}`).toEqual(id === THE_LEDGER_CAGE && b === gateBeat ? [] : [staged]);
    }
    expect(gateBeat + 1).toBeLessThan(def.beats.length);
    for (let b = gateBeat + 1; b < def.beats.length; b++) {
      const people = peopleAt(def, b);
      expect(people.map((p) => [p.who, p.figure]), `beat ${b}`).toEqual([["dot", undefined]]);
      const at = people[0]!.at;
      const spots = def.beats[b]!.steps.map((s) => xOf(s.at));
      const lift = typeof at === "number" ? 0 : at.lift;
      // Left of him by a tenth of the picture at least, his half-width: in the Cage's last beats Augie at 0.12 covered half
      // of her at 0.04 at both sizes (the 4d look).
      const behind = spots.every((x) => x - xOf(at) >= 0.1 - 1e-9) || (lift >= 0.1 && spots.every((x) => xOf(at) > x));
      expect(behind, `beat ${b}: Dot at ${JSON.stringify(at)}, Augie at ${spots.join(", ")}`).toBe(true);
      // Nor between him and the thing he goes for: at 0.04 in the Roofs' last beat she stood between him and the fire
      // escape, under his lunge, and "left of every spot" still held (the integrator's plant, Her Mark 4d).
      for (const s of def.beats[b]!.steps) {
        if (s.subject === undefined || !("thing" in s.subject)) continue;
        const [lo, hi] = [xOf(s.at), xOf(s.subject.at)].sort((p, q) => p - q) as [number, number];
        expect(xOf(at) > lo && xOf(at) < hi, `beat ${b}: Dot at ${xOf(at)} between Augie at ${xOf(s.at)} and ${s.subject.thing}`).toBe(false);
      }
    }
  });

  // The 4d look, finding 3: one close, Dot beside the Ledger Cage's open wire cage, closed all three forms, so the Roofs
  // and the Vault ended on a cage she never stood in. One line for all three; the wire cage the Cage's alone (the Roofs
  // and the Vault show their own place until the art run paints theirs).
  it("closes each form under the one line, on the wire cage only for the Cage", () => {
    const close = (id: CaseId) => noirStory.cases.find((c) => c.case === id)!;
    expect(forms.map(([id]) => close(id).picture?.cracked)).toEqual([undefined, undefined, "close/ragman"]);
    expect(new Set(forms.map(([id]) => close(id).cracked.join(" "))).size).toBe(1);
  });
});
