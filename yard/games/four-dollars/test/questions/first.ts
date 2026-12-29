// The proofs of the answers a first evening asks for (wiki/questions.ts), in the words of test/wiki-questions.test.ts: a case
// of the pack through the real `step`, the contrast included, so that one would fail were the answer wrong. `pack` is for
// what no example can state: a kind of lead, somebody at the door, the shop looked at twice, a run lost and the next one.

import { expect } from "vitest";
import type { Action, BoardLead, CardUid, EnemyUid, GameState, StatedPick } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, actionId, buildRunExampleState, caseId, favorId, jobId, leadId, legalActions, lookClosedOffDuty, lookOffDuty, newRun, observe, profileAfterRun, relicId, runRunExample, seed, spendAction, step } from "../../../../packages/core/src/index.ts";
import { noir } from "../../../../packages/content-noir/src/index.ts";
import type { InCase } from "../../../../packages/wiki/src/examples/dsl.ts";
import { act, after, card, endTurn, expect as check, play, scry } from "../../../../packages/wiki/src/examples/dsl.ts";
import { boss as bossRun } from "../../../../packages/wiki/src/examples/run.ts";
import { CASES_GROW, MISS_FROM, eco, floor, tune } from "../../wiki/numbers.ts";
import { BRAKE, CRASH, DUCK, GRAB, HEAVIER, JAB, MORE_MEN, PUNCH, ROUGH_UP, SWEET_TALK, SWING, exposed, shaken } from "../../wiki/reads.ts";
import type { Play, Proofs } from "../helpers/proof.ts";
import { bothWays, hitOf, inCase, level } from "../helpers/proof.ts";

type Setup = Play["setup"];

// ---- the setups ------------------------------------------------------------------------------------------------------------

const HP = eco.maxHp;
const jabs = (n: number) => Array.from({ length: n }, (_, i) => card(`J${i + 1}`, "jab"));
const labels = (deck: InCase["deck"]): string[] => deck.map((d) => d.label);
/** The same cards in the same order every turn. */
const again = (order: readonly string[], turns = 6) => Array.from({ length: turns }, () => order);
/** A case whose people have been in the room a turn already, the deck drawn as it is listed, every turn alike. */
const fight = (c: string, deck: InCase["deck"], enemies: Readonly<Record<string, number>>, more: Partial<InCase> = {}): Setup => inCase(c, { deck, shuffles: again(labels(deck)), enemies, ...more });
/** The case as the game starts it, everybody just in (core examples/types.ts `acting`). */
const starts = (s: Setup): Setup => (s.start.at === "case" ? { ...s, start: { at: "case", day: s.start.day, case: s.start.case, soured: s.start.soured } } : s);
/** Ninth Street: a Mugger and a Pickpocket (Jostle 6, then 6 Block), a Mack and a second Mugger on turn 4. */
const ninth = (deck: InCase["deck"], more: Partial<InCase> = {}): Setup => fight("ninth_street_shakedown", deck, { Mugger: 1, Pickpocket: 2, Mack: 3, Second: 4 }, more);
/** Ninth Street with only the first hand stated, for a deck that changes in the fight. */
const first = (deck: InCase["deck"]): Setup => ninth(deck, { shuffles: [labels(deck)] });
const JOSTLE = 6;
const foeHp = (id: string): number => {
  const { hp } = Object.values(noir.content.enemies).find((e) => e.id === id)!;
  return typeof hp === "number" ? hp : (hp as { readonly regular: number }).regular;
};
const MUGGER = foeHp("mugger");
const VISITOR = foeHp("visitor");
/** What two Goons do turn by turn, "g" a Grab and "p" a Punch. */
const goons = (first: string, second: string): StatedPick[] =>
  [first, second].flatMap((does, i) => [...does].map((d, t): StatedPick => ({ actor: i === 0 ? "First" : "Second", turn: t + 1, action: actionId(d === "g" ? "grab" : "punch") })));
/** The back room at Dunphy's: Silk Dunphy, who never swings, and two Goons. */
const dunphys = (deck: InCase["deck"], picks: readonly StatedPick[] = goons("pppp", "pppp")): Setup => fight("the_back_room_at_dunphys", deck, { Silk: 1, First: 2, Second: 3 }, { picks });
/** Cards that cost nothing, and cards that cost 2. */
const shots = (n: number) => Array.from({ length: n }, (_, i) => card(`S${i + 1}`, "shot_of_rye"));
const rough = (n: number) => Array.from({ length: n }, (_, i) => card(`R${i + 1}`, "rough_up"));

// ---- the runs --------------------------------------------------------------------------------------------------------------

const legal = (s: GameState): readonly Action[] => legalActions(noir, s).map((x) => x.action);
function taken(s: GameState, a: Action): GameState {
  const r = step(noir, s, a);
  if (!r.ok) throw new Error(`refused: ${JSON.stringify(a)}`);
  return r.state;
}
/** The first of what can be done now that is this. */
function take(s: GameState, is: (a: Action) => boolean): GameState {
  const a = legal(s).find(is);
  if (a === undefined) throw new Error("nothing of the kind can be done now");
  return taken(s, a);
}
const open = (lead: string, lastDay: number): BoardLead => ({ lead: leadId(lead), lastDay, soured: false });
const board = (more: Partial<Setup> = {}): GameState => buildRunExampleState(noir, { difficulty: level.now, seed: 1, start: { at: "board", day: 3 }, ...more }).state;
/** A lead followed on day 3 as this kind of lead (null for one that has none), which no example can state. */
function followed(lead: string, kind: string | null, more: Partial<Setup> = {}, favors: readonly string[] = []): GameState {
  const s = structuredClone(board({ board: [open(lead, 8)], ...more }));
  if (kind !== null) s.run.leads = [{ ...s.run.leads[0]!, job: { id: jobId(kind), since: s.run.day } }];
  if (favors.length > 0) s.run.favors = favors.map(favorId);
  return take(s, (a) => a.t === "follow");
}
/** A case's first hand, the deck as it is listed. */
const dealt = (c: string, deck: InCase["deck"]) => [{ case: caseId(c), day: null, shuffles: [labels(deck)], picks: [], enemies: {} }];
const inFight = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`no fight on the screen: ${s.screen.screen}`);
  return s.screen.enc;
};
/** Cards that close most cases in two or three turns: spent together, all five symbols and a Hunch of two wilds. */
const SOLVES = [card("CrossRef", "cross_reference"), card("IndexCards", "index_cards")];
const [CROSS, INDEX] = [1, 2] as unknown as [CardUid, CardUid];
/** Ends turns on Cross-Reference and Index Cards, the first two of the deck, whenever they are in the hand, until the case is over. */
function solve(s: GameState): GameState {
  for (let turns = 0; s.screen.screen === "encounter"; turns++) {
    if (turns > 8) throw new Error("the case doesn't close");
    const limit = observeFight(s).spendLimit;
    const held = [CROSS, INDEX].filter((u) => inFight(s).piles.hand.some((h) => h.uid === u)).slice(0, limit);
    s = taken(s, spendAction(held));
  }
  return s;
}
/** A card of the hand, or somebody who owes you one, played by its id, at this enemy where it wants one. */
function played(s: GameState, id: string, target: number | null = null): GameState {
  const { piles, rack } = inFight(s);
  const uid = [...piles.hand.map((h) => h.uid), ...(rack ?? []).map((r) => r.card)].find((u) => String(s.run.deck[u]!.card) === id);
  if (uid === undefined) throw new Error(`no ${id} to play`);
  return taken(s, { t: "play", card: uid, target: target as EnemyUid | null });
}
const observeFight = (s: GameState) => {
  const { screen } = observe(noir, s);
  if (screen.view !== "encounter") throw new Error("no fight on the screen");
  return screen;
};
/** One more blow he can land on the first enemy, or something to pay for it. */
const blow = (s: GameState): Action | undefined => {
  const id = (a: Action): string => (a.t === "play" ? String(s.run.deck[a.card]!.card) : "");
  return legal(s).find((a) => id(a) === "bourbon") ?? legal(s).find((a) => id(a) === "burned_bridges" && a.t === "play" && a.target === 1);
};
const deckSize = (s: GameState): number => Object.keys(s.run.deck).length;
const stateAfter = (p: Play): GameState => {
  const ran = runRunExample(noir, { kind: "run", id: "state", title: "", teaches: [], ...p });
  expect(ran.failures).toEqual([]);
  return ran.trace.at(-1)!.after;
};
const TAR = "a1_7_tar_street";
/** What the Torpedo of Act 2 takes with each of his three hits. */
const SPRAY = hitOf("torpedo", "spray");
const WARD = "a1_visiting_hours";
/** Mornings of day 3 on forty seeds, with the money for whoever is at the door. */
const mornings = (): GameState[] => Array.from({ length: 40 }, (_, i) => board({ seed: i + 1, start: { at: "morning", day: 3 }, gold: 400, board: [open(TAR, 11), open(WARD, 11)] }));
const atDoor = (s: GameState) => {
  const { screen } = observe(noir, s);
  return screen.view === "board" ? (screen.door ?? null) : null;
};
/** What the shop has, cards with their prices and relics, looked at from outside. */
function goods(s: GameState): unknown {
  const seen = lookOffDuty(noir, s, "fence") ?? lookClosedOffDuty(noir, s, "fence");
  if (seen?.screen.view !== "fence") throw new Error("no shop to look at");
  return { cards: seen.screen.cards.map((c) => [c.card.card, c.price]), relics: seen.screen.relics.map((r) => [r.relic, r.price]) };
}

export const FIRST: Proofs = {
  // ---- the game itself --------------------------------------------------------------------------------------------------------
  "run-long": {
    says: "fact",
    shows: "Day 3 is over by a rest, and as well by a case closed with its card taken. A run starts on day 1 of Act 1 with all its days off.",
    plays: [{ setup: { difficulty: "regular", seed: 1, start: { at: "board", day: 3 }, board: [open(TAR, 8)] }, script: [act({ do: "rest" }), check({ check: "day", is: 4 }, { check: "offDuty", is: eco.offDutyPerAct - 1 }, { check: "screen", is: "board" })] }],
    pack: () => {
      const deck = [...SOLVES, ...jabs(3)];
      const closed = solve(followed(TAR, null, { deck, encounters: dealt("smoke_over_tar_street", deck) }));
      const after = take(closed, (a) => a.t === "takeCard");
      expect([after.run.day, after.run.offDutyLeft, after.screen.screen]).toEqual([4, eco.offDutyPerAct, "board"]);
      const { run } = newRun(noir, { seed: seed(1), difficulty: level.now });
      expect([run.day, run.act, run.offDutyLeft, noir.content.acts.map((a) => a.act)]).toEqual([1, 1, eco.offDutyPerAct, [1, 2, 3]]);
    },
  },
  "first-do": {
    says: "fact",
    shows: "Ninth Street's first turn: the open step asks for 2 of boot or lens. Three Jabs take the energy and hit; two more go in the slots, and END TURN fills the step.",
    plays: [{ setup: starts(ninth(jabs(5))), script: [check({ check: "energy", is: eco.energy }, { check: "case", steps: [[0, 2], [0, 5]] }), play("J1", "Mugger"), play("J2", "Mugger"), play("J3", "Mugger"), check({ check: "energy", is: 0 }, { check: "enemyHp", enemy: "Mugger", is: MUGGER - 3 * JAB }, { check: "case", steps: [[0, 2], [0, 5]] }), endTurn("J4", "J5"), after({ check: "case", steps: ["done", [0, 5]] })] }],
  },
  "play-or-spend": {
    says: "fact",
    shows: "Haymaker played takes 2 energy, deals its 15, and puts nothing on the case. With no energy left it can't be played and is spent all the same: its symbol goes on, nobody is hit, and its Spent text leaves 1 Grit.",
    plays: [
      { setup: ninth([card("Haymaker", "haymaker"), ...jabs(4)]), script: [play("Haymaker", "Mugger"), check({ check: "energy", is: eco.energy - 2 }, { check: "enemyHp", enemy: "Mugger", is: MUGGER - 15 }), endTurn(), check({ check: "case", steps: [[0, 2], [0, 5]] }, { check: "status", unit: "player", status: "grit", is: 0 })] },
      { setup: ninth([card("Haymaker", "haymaker"), ...jabs(4)]), script: [play("J1", "Pickpocket"), play("J2", "Pickpocket"), play("J3", "Pickpocket"), check({ check: "energy", is: 0 }, { check: "canPlay", card: "Haymaker", is: false }, { check: "canSpend", card: "Haymaker", is: true }), endTurn("Haymaker"), after({ check: "case", steps: [[1, 2], [0, 5]] }, { check: "enemyHp", enemy: "Mugger", is: MUGGER }), check({ check: "status", unit: "player", status: "grit", is: 1 })] },
    ],
  },
  "spend-two": {
    says: "fact",
    shows: "Of five Jabs two can be spent and three are refused. Big Score makes it 3 for the case, and more than one relic makes it more than 2.",
    plays: [{ setup: ninth([card("Score", "big_score"), ...jabs(4)]), script: [check({ check: "spendLimit", is: tune.spendLimit }), play("Score"), check({ check: "spendLimit", is: tune.spendLimit + 1 })] }],
    pack: () => {
      const s = buildRunExampleState(noir, ninth(jabs(5))).state, hand = inFight(s).piles.hand.map((h) => h.uid);
      expect([2, 3].map((n) => step(noir, s, spendAction(hand.slice(0, n))).ok)).toEqual([true, false]);
      const raises = Object.values(noir.content.relics).filter((r) => observeFight(buildRunExampleState(noir, starts(ninth(jabs(5), { relics: [r.id] }))).state).spendLimit > tune.spendLimit);
      expect(raises.length).toBeGreaterThan(1);
    },
  },
  "draw-many": {
    says: "fact",
    shows: "Five cards on turn 1. On turn 2 five new ones, the four Jabs still held in the discard pile, and the Sleeve Card, which has Pocket, still in the hand.",
    plays: [{ setup: ninth([card("Sleeve", "sleeve_card"), ...jabs(9)]), script: [check({ check: "hand", is: ["Sleeve", "J1", "J2", "J3", "J4"] }), endTurn(), check({ check: "turn", is: 2 }, { check: "hand", is: ["Sleeve", "J5", "J6", "J7", "J8", "J9"] }, { check: "pile", pile: "discard", is: ["J1", "J2", "J3", "J4"] })] }],
    pack: () => expect(tune.draw).toBe(5),
  },
  "remove-how": {
    says: "fact",
    shows: "On the map no card can be taken out. In the shop one can, for the first price; the deck is a card smaller and the day is over. The next time it costs so much more.",
    plays: [],
    pack: () => {
      const s = board({ gold: 500, board: [open(TAR, 11)] }), again = structuredClone(s);
      again.run.removals = 1;
      expect(legal(s).some((a) => a.t === "removeCard")).toBe(false);
      const costs = [s, again].map((at) => {
        const without = take(take(at, (a) => a.t === "offDuty" && a.what === "fence"), (a) => a.t === "removeCard");
        expect(deckSize(without)).toBe(deckSize(at) - 1);
        const left = take(without, (a) => a.t === "leaveFence");
        expect([left.run.day, left.run.offDutyLeft]).toEqual([at.run.day + 1, at.run.offDutyLeft - 1]);
        return at.run.gold - without.run.gold;
      });
      expect(costs).toEqual([eco.removal.base, eco.removal.base + eco.removal.step]);
    },
  },
  "case-end": {
    says: "fact",
    shows: "The wine cellar closes as its last step fills, with everybody standing. With everybody beaten it closes with its steps open.",
    plays: [
      { setup: fight("wine_cellar", [...SOLVES, ...jabs(3)], { R1: 1, R2: 2, R3: 3, Goon: 4 }), script: [check({ check: "enemies", are: ["R1", "R2", "R3", "Goon"] }), endTurn("CrossRef", "IndexCards"), check({ check: "ended", result: "victory", way: "cracked" })] },
      { setup: fight("wine_cellar", [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), ...jabs(2)], { R1: 1, R2: 2, R3: 3 }), script: [play("Shot"), play("BrawlA"), check({ check: "screen", is: "encounter" }), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" })] },
    ],
  },

  // ---- spending and the case ------------------------------------------------------------------------------------------------
  "spend-gone": {
    says: "no",
    shows: "A Jab spent on turn 1 lies in the discard pile on turn 2 and is in the hand again on turn 3; the deck never lost it.",
    plays: [
      {
        setup: ninth(jabs(10), { shuffles: [labels(jabs(10)), labels(jabs(10))] }),
        script: [endTurn("J1"), after({ check: "case", steps: [[1, 2], [0, 5]] }), check({ check: "hand", is: ["J6", "J7", "J8", "J9", "J10"] }, { check: "pile", pile: "discard", is: ["J1", "J2", "J3", "J4", "J5"] }), endTurn(), check({ check: "turn", is: 3 }, { check: "hand", is: ["J1", "J2", "J3", "J4", "J5"] }, { check: "deck", size: 10 })],
      },
    ],
  },
  "step-slash": {
    says: "no",
    shows: "“What they took” asks for 2 of boot or lens: two boots fill it, so do two lenses, and one of each.",
    plays: [["J1", "J2"], ["Snoop1", "Snoop2"], ["J1", "Snoop1"]].map((spent) => ({ setup: ninth([...jabs(2), card("Snoop1", "snoop"), card("Snoop2", "snoop"), card("Duck", "duck")]), script: [endTurn(...spent), after({ check: "case", steps: ["done", [0, 5]] })] })),
  },
  "beat-rest": {
    says: "yes",
    shows: "Three symbols spent at once fill the 2 of “What they took” and put 1 on the next step. In Dot's room, where the floorboard is still open beside it, the boot too many goes nowhere.",
    plays: [
      { setup: ninth([card("Sucker", "sucker_punch"), ...jabs(4)]), script: [endTurn("Sucker", "J1"), after({ check: "case", steps: ["done", [1, 5]] })] },
      { setup: fight("somebodys_been_in_her_room", jabs(5), { Ragpicker: 1, Next: 2 }), script: [endTurn("J1", "J2"), after({ check: "case", steps: ["done", [0, 2], [0, 3]] })] },
    ],
  },
  "floor-one-fits": {
    says: "no",
    shows: "A Duck and a Jab put the Jab's boot on and no more; two Ducks, which fit nothing, give the wild.",
    plays: (["J1", "D2"] as const).map((other) => ({ setup: ninth([card("D1", "duck"), card("D2", "duck"), ...jabs(3)]), script: [endTurn("D1", other), after({ check: "case", steps: [[other === "J1" ? 1 : floor.wilds, 2], [0, 5]] })] })),
    pack: () => expect(floor.minSpent).toBe(2),
  },
  "passed-more": {
    says: "fact",
    shows: "On Fulton Street the only man there falls, a Mugger is in at once and the case is open. In the wine cellar, with nobody behind them, the last one down closes it.",
    plays: [
      { setup: fight("fulton_street_at_dawn", [card("Haymaker", "haymaker", true), ...jabs(4)], { Pickpocket: 1, Mugger: 2 }), script: [check({ check: "enemies", are: ["Pickpocket"] }), play("Haymaker", "Pickpocket"), check({ check: "enemies", are: ["Mugger"] }, { check: "screen", is: "encounter" })] },
      { setup: fight("wine_cellar", [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), ...jabs(2)], { R1: 1, R2: 2, R3: 3 }, { day: 5 }), script: [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" })] },
    ],
  },

  // ---- the turn -------------------------------------------------------------------------------------------------------------
  "play-cant": {
    says: "fact",
    shows: "Rough Up costs 2 and 1 energy is left; a Bruise is Junk; on Tar Street there is nobody for a Jab, and a Duck can be played; at 10 Drunk a Shot of Rye can't, and at 8 it can.",
    plays: [
      { setup: ninth([card("Rough1", "rough_up"), card("Rough2", "rough_up"), card("Bruise", "bruise"), ...jabs(2)]), script: [check({ check: "canPlay", card: "Rough2", is: true }, { check: "canPlay", card: "Bruise", is: false }), play("Rough1", "Mugger"), check({ check: "energy", is: 1 }, { check: "canPlay", card: "Rough2", is: false }, { check: "canPlay", card: "J1", is: true })] },
      { setup: fight("smoke_over_tar_street", [card("J1", "jab"), card("D1", "duck"), card("D2", "duck"), card("D3", "duck"), card("D4", "duck")], {}), script: [check({ check: "enemies", are: [] }, { check: "canPlay", card: "J1", is: false }, { check: "canPlay", card: "D1", is: true })] },
      {
        setup: ninth([...[1, 2, 3, 4, 5].map((n) => card(`A${n}`, "absinthe")), ...shots(8)], { shuffles: [["A1", "A2", "A3", "A4", "A5", ...labels(shots(8))]] }),
        script: [play("A1"), play("A2"), play("A3"), play("A4"), check({ check: "drunk", is: 8 }, { check: "canPlay", card: "S1", is: true }), play("A5"), check({ check: "drunk", is: tune.drunkCap }, { check: "canPlay", card: "S1", is: false })],
      },
    ],
  },

  // ---- the cards ------------------------------------------------------------------------------------------------------------
  "paired-spend": {
    says: "no",
    shows: "Two Paired Jabs spent put 2 on the case, and so do two that aren't Paired. With Everybody Gets Theirs in play each Paired one spent deals its 6, and the others nothing.",
    plays: [
      { setup: ninth([card("J1", "jab"), card("J2", "jab"), card("Duck", "duck"), card("Sweet", "sweet_talk"), card("Snoop", "snoop")]), script: [check({ check: "paired", are: ["J1", "J2"] }), endTurn("J1", "J2"), after({ check: "case", steps: ["done", [0, 5]] }, { check: "enemyHp", enemy: "Mugger", is: MUGGER })] },
      { setup: ninth([card("J1", "jab"), card("Duck", "duck"), card("J2", "jab"), card("Sweet", "sweet_talk"), card("Snoop", "snoop")]), script: [check({ check: "paired", are: [] }), endTurn("J1", "J2"), after({ check: "case", steps: ["done", [0, 5]] })] },
      { setup: first([card("Theirs", "cut_me_in"), card("Snoop", "snoop"), card("J1", "jab"), card("J2", "jab"), card("Sweet", "sweet_talk")]), script: [play("Theirs"), check({ check: "paired", are: ["J1", "J2"] }), endTurn("J1", "J2"), after({ check: "enemyHp", enemy: "Mugger", is: MUGGER - 12 })] },
      { setup: first([card("Theirs", "cut_me_in"), card("Snoop", "snoop"), card("J1", "jab"), card("Sweet", "sweet_talk"), card("J2", "jab")]), script: [play("Theirs"), check({ check: "paired", are: [] }), endTurn("J1", "J2"), after({ check: "enemyHp", enemy: "Mugger", is: MUGGER })] },
    ],
  },
  "scry-gone": {
    says: "no",
    shows: "Snoop shows a Duck, a Case File and a Gumshoe. The two thrown out lie in the discard pile, and once it is shuffled they are drawn on turn 2.",
    plays: [
      {
        setup: ninth([card("Snoop", "snoop"), ...jabs(4), card("Duck", "duck"), card("CaseFile", "case_file"), card("Gumshoe", "gumshoe")], { shuffles: [["Snoop", "J1", "J2", "J3", "J4", "Duck", "CaseFile", "Gumshoe"], ["Duck", "Gumshoe", "Snoop", "J1", "J2", "J3", "J4", "CaseFile"]] }),
        script: [play("Snoop"), scry("CaseFile"), check({ check: "pile", pile: "discard", is: ["Duck", "Gumshoe", "Snoop"] }, { check: "deck", size: 8 }), endTurn(), check({ check: "hand", is: ["Duck", "Gumshoe", "Snoop", "J1", "J2"] })],
      },
    ],
  },
  "window-how": {
    says: "fact",
    shows: "The window is empty until Snoop scries; the two cards it keeps and doesn't draw are in it; Clipping puts a Jab in front of them; what is drawn as turn 2 starts has left it.",
    plays: [
      {
        setup: ninth([card("Snoop", "snoop"), card("Clipping", "clipping"), ...jabs(3), card("Duck", "duck"), card("CaseFile", "case_file"), card("Gumshoe", "gumshoe"), ...shots(4)]),
        script: [
          check({ check: "pile", pile: "window", is: [] }), play("Snoop"), scry("CaseFile", "Gumshoe", "Duck"), check({ check: "pile", pile: "window", is: ["Gumshoe", "Duck"] }),
          play("Clipping"), act({ do: "choose", card: "J1" }), check({ check: "pile", pile: "window", is: ["J1", "Gumshoe", "Duck"] }),
          endTurn(), check({ check: "hand", is: ["J1", "Gumshoe", "Duck", "S1", "S2"] }, { check: "pile", pile: "window", is: [] }),
        ],
      },
    ],
  },
  "upgrade-how": {
    says: "fact",
    shows: "Study upgrades two cards and the day is over. The Hotel Night Man at the door sells one, and the day goes on. A Lesson upgrades a card you pick.",
    plays: [
      {
        setup: { difficulty: "regular", seed: 1, start: { at: "board", day: 3 }, board: [open(TAR, 8)] },
        script: [act({ do: "study" }), check({ check: "study", left: eco.studyUpgrades }, { check: "day", is: 3 }), act({ do: "upgrade", card: "Jab1" }), act({ do: "upgrade", card: "Duck1" }), check({ check: "card", card: "Jab1", inDeck: true, upgraded: true }, { check: "card", card: "Duck1", inDeck: true, upgraded: true }, { check: "card", card: "Jab2", inDeck: true, upgraded: false }, { check: "day", is: 4 })],
      },
    ],
    pack: () => {
      const better = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.tier > 0).length;
      const s = Array.from({ length: 200 }, (_, i) => i + 1).map((n) => board({ seed: n, start: { at: "morning", day: 3 }, gold: 400, board: [open(TAR, 11)] })).find((m) => atDoor(m)?.name === "The Hotel Night Man")!;
      const bought = take(take(s, (a) => a.t === "mech"), (a) => a.t === "upgrade");
      expect([better(s), better(bought), bought.run.day]).toEqual([0, 1, 3]);
      const deck = [...SOLVES, ...jabs(3)];
      const taught = solve(followed(TAR, "lesson", { deck, encounters: dealt("smoke_over_tar_street", deck) }));
      expect(taught.run.lastEncounter?.result).toBe("victory");
      expect([better(taught), better(take(taught, (a) => a.t === "upgrade"))]).toEqual([0, 1]);
    },
  },
  "card-none": {
    says: "fact",
    shows: "Five on the Stairs as a Walk-in pays its money as it closes and offers a card. As Cash Up Front the money is there as the lead is followed, and the case closes with no more of it and no card.",
    plays: [],
    pack: () => {
      const deck = [...SOLVES, ...jabs(3)];
      const more = { deck, gold: 0, encounters: dealt("five_on_the_stairs", deck) } as const;
      const [walkIn, cash] = ["walk_in", "cash_up_front"].map((kind) => followed("a1_five_on_the_stairs", kind, more)) as [GameState, GameState];
      expect(walkIn.run.gold).toBe(0);
      expect(cash.run.gold).toBeGreaterThan(0);
      const [paid, closed] = [solve(walkIn), solve(cash)];
      expect([paid.run.lastEncounter?.result, closed.run.lastEncounter?.result]).toEqual(["victory", "victory"]);
      expect(paid.run.gold).toBeGreaterThan(0);
      expect(paid.screen).toMatchObject({ screen: "reward", queue: [{ choice: "card" }] });
      expect(closed.run.gold).toBe(cash.run.gold);
      expect([closed.screen.screen, closed.run.day, deckSize(closed)]).toEqual(["board", 4, deck.length]);
      // "Some": more than one kind pays no card however it ends.
      const never = Object.values(noir.content.jobs!.kinds).filter((k) => k.pays?.every((ways) => ways.every((w) => !w.card)));
      expect(never.length).toBeGreaterThan(1);
    },
  },
  "card-choice": {
    says: "fact",
    shows: "A closed case offers as many cards as the economy says. One of them joins the deck and the rest are gone, or none does.",
    plays: [],
    pack: () => {
      const deck = [...SOLVES, ...jabs(3)];
      const won = solve(followed("a1_five_on_the_stairs", "walk_in", { deck, encounters: dealt("five_on_the_stairs", deck) }));
      expect(won.screen).toMatchObject({ screen: "reward", queue: [{ choice: "card" }] });
      const offered = legal(won).filter((a) => a.t === "takeCard");
      expect(offered.length).toBe(eco.offerSize);
      expect(deckSize(taken(won, offered[0]!))).toBe(deck.length + 1);
      const none = take(won, (a) => a.t === "skipCard");
      expect([none.screen.screen, deckSize(none)]).toEqual(["board", deck.length]);
    },
  },
  "deck-small": {
    says: "fact",
    shows: "One Snoop among eight cards is in the first hand of many more fights than one among twenty.",
    plays: [],
    pack: () => {
      const seen = (others: number): number =>
        Array.from({ length: 100 }, (_, i) => followed(TAR, null, { seed: i + 1, deck: [card("Snoop", "snoop"), ...jabs(others)] })).filter((s) => inFight(s).piles.hand.some((h) => String(s.run.deck[h.uid]!.card) === "snoop")).length;
      const [small, big] = [seen(7), seen(19)];
      expect(big).toBeGreaterThan(0);
      expect(small).toBeGreaterThan(big * 1.5);
    },
  },
  "rough-own": {
    says: "no",
    shows: "Rough Up on a Mugger with no Exposed deals its plain number, and a second one, on the Exposed the first left, half as much again.",
    plays: [{ setup: ninth([card("Bourbon", "bourbon"), card("Rough1", "rough_up"), card("Rough2", "rough_up"), ...jabs(2)]), script: [play("Bourbon"), play("Rough1", "Mugger"), check({ check: "enemyHp", enemy: "Mugger", is: MUGGER - ROUGH_UP }, { check: "status", unit: "Mugger", status: "exposed", is: 1 }), play("Rough2", "Mugger"), check({ check: "enemyHp", enemy: "Mugger", is: MUGGER - ROUGH_UP - exposed(ROUGH_UP) })] }],
  },
  "sweet-first": {
    says: "yes",
    shows: "Played on turn 1, when nobody swings, Sweet Talk has 1 Shaken left on turn 2, and the Mugger's swing is a third smaller. Without it he swings in full.",
    plays: [true, false].map((talks) => ({
      setup: starts(ninth([card("Sweet", "sweet_talk"), ...jabs(4)])),
      script: [
        ...(talks ? [play("Sweet", "Mugger"), check({ check: "status", unit: "Mugger", status: "shaken", is: SWEET_TALK })] : []),
        endTurn(), after({ check: "hp", is: HP }), check({ check: "turn", is: 2 }, { check: "status", unit: "Mugger", status: "shaken", is: talks ? SWEET_TALK - 1 : 0 }),
        endTurn(), after({ check: "hp", is: HP - JOSTLE - (talks ? shaken(SWING.hit) : SWING.hit) }),
      ],
    })),
    pack: () => expect(SWEET_TALK).toBe(2),
  },
  "snoop-first": {
    says: "yes",
    shows: "The same three cards put in two orders: each time the one put first is in the hand, and the other two are next.",
    plays: [["CaseFile", "Gumshoe", "Duck"], ["Duck", "CaseFile", "Gumshoe"]].map((order) => ({
      setup: ninth([card("Snoop", "snoop"), ...jabs(4), card("Duck", "duck"), card("CaseFile", "case_file"), card("Gumshoe", "gumshoe"), ...shots(2)]),
      script: [play("Snoop"), scry(...order), check({ check: "hand", is: ["J1", "J2", "J3", "J4", order[0]!] }, { check: "pile", pile: "window", is: order.slice(1) })],
    })),
  },
  "tail-first": {
    says: "yes",
    shows: "On turn 1 the Mugger shows a 4 and Tail Him draws. With the Mugger about to swing it draws nothing, and off the Pickpocket, who is going to duck on turn 2, it draws.",
    plays: [
      { setup: starts(ninth([card("Tail", "tail_him"), ...jabs(8)])), script: [play("Tail", "Mugger"), check({ check: "hand", is: ["J1", "J2", "J3", "J4", "J5"] })] },
      ...([["Mugger", false], ["Pickpocket", true]] as const).map(([him, draws]): Play => ({
        setup: ninth([...jabs(5), card("Tail", "tail_him"), card("D1", "duck"), card("D2", "duck"), card("D3", "duck"), card("D4", "duck"), card("Last", "duck")]),
        script: [endTurn(), check({ check: "turn", is: 2 }), play("Tail", him), check({ check: "hand", is: ["D1", "D2", "D3", "D4", ...(draws ? ["Last"] : [])] })],
      })),
    ],
  },
  "haymaker-grit": {
    says: "no",
    shows: "Haymaker played deals its 15 and leaves no Grit; spent, it leaves 1 for turn 2.",
    plays: [
      { setup: ninth([card("Haymaker", "haymaker"), ...jabs(4)]), script: [play("Haymaker", "Mugger"), check({ check: "enemyHp", enemy: "Mugger", is: MUGGER - 15 }), endTurn(), check({ check: "status", unit: "player", status: "grit", is: 0 })] },
      { setup: ninth([card("Haymaker", "haymaker"), ...jabs(4)]), script: [endTurn("Haymaker"), check({ check: "status", unit: "player", status: "grit", is: 1 })] },
    ],
  },
  "bruise-block": {
    says: "no",
    shows: "Three Ducks up as the Ragpicker does his Rags, no HP lost, and there is a Bruise. Bluffed, he gives none; beaten first, neither.",
    plays: (["block", "bluff", "beat"] as const).map((way): Play => {
      const deck = way === "beat" ? [card("H", "burned_bridges"), card("D1", "duck"), ...jabs(3)] : [card("D1", "duck"), card("D2", "duck"), card("D3", "duck"), card("Bluff", "bluff"), card("J1", "jab")];
      const does = way === "block" ? [play("D1"), play("D2"), play("D3")] : way === "bluff" ? [play("Bluff", "Ragpicker"), play("D1")] : [play("H", "Ragpicker"), play("D1")];
      return {
        setup: fight("the_ragmans_cart_act1", deck, { Ragpicker: 1, Debtor: 2 }, { shuffles: [labels(deck), labels(deck)] }),
        // His Hook of 8 and the Debtor's shove of 4 on turn 1; on turn 2 the shove meets Block.
        script: [endTurn(), after({ check: "hp", is: HP - 12 }), check({ check: "intent", actor: "Ragpicker", is: "Rags: adds a Bruise to your discard pile" }), ...does, endTurn(), after({ check: "hp", is: HP - 12 }), check({ check: "deck", size: way === "block" ? 6 : 5 })],
      };
    }),
  },

  // ---- Block, statuses and drink ----------------------------------------------------------------------------------------------
  "block-next": {
    says: "no",
    shows: "Two Ducks on turn 1, when nobody swings: the Block is up through the enemy turn and none of it is there on turn 2, when both blows land in full.",
    plays: [{ setup: starts(ninth([card("D1", "duck"), card("D2", "duck"), ...jabs(3)])), script: [play("D1"), play("D2"), endTurn(), after({ check: "block", is: 2 * DUCK }, { check: "hp", is: HP }), check({ check: "turn", is: 2 }, { check: "block", is: 0 }), endTurn(), after({ check: "hp", is: HP - JOSTLE - SWING.hit })] }],
  },
  "block-hits": {
    says: "no",
    shows: "A Torpedo's 4×3 against 5 Block takes 7: the first 4 are stopped, 1 of the second and none of the third. Fingers' two hits against a Duck take all of both but its 5.",
    plays: [
      { setup: fight("the_other_detective", [card("Duck", "duck"), ...jabs(4)], { Vera: 1, Torpedo: 2 }, { act: 2, day: 5 }), ...bothWays((d) => [play("Duck"), check({ check: "block", is: 5 }, { check: "intent", actor: "Torpedo", is: `Spray: ${SPRAY[d]} damage 3 times and gains 1 Grit` }), endTurn(), after({ check: "hp", is: HP - (3 * SPRAY[d] - 5) })]) },
    ],
    pack: () => {
      const deck = [card("Rough", "rough_up"), card("Duck", "duck"), ...jabs(3)];
      const s = played(buildRunExampleState(noir, fight("fingers_farrow", deck, { Fingers: 1 }, { shuffles: [labels(deck)] })).state, "duck");
      const both = observeFight(s).incoming.total;
      expect(both / 2, "either hit alone is more than the Block").toBeGreaterThan(DUCK);
      expect(HP - taken(s, spendAction([])).run.hp).toBe(both - DUCK);
    },
  },
  "exposed-more": {
    says: "no",
    shows: "A Jab on a Mugger with 1 Exposed and on one with 3 takes the same off him. A turn later the 1 is still there and the 3 are 2: it is how long it lasts that grows.",
    plays: [1, 3].map((n): Play => {
      const deck = [card("Bourbon", "bourbon"), card("Rough", "rough_up"), ...(n === 3 ? [card("Whistle", "police_whistle")] : [card("Duck", "duck")]), ...jabs(2), ...shots(5)];
      const first = MUGGER - (n === 3 ? exposed(ROUGH_UP) : ROUGH_UP);
      return {
        setup: ninth(deck, { shuffles: [labels(deck)] }),
        script: [
          play("Bourbon"), ...(n === 3 ? [play("Whistle"), scry("S1", "S2")] : []), play("Rough", "Mugger"),
          check({ check: "status", unit: "Mugger", status: "exposed", is: n }, { check: "enemyHp", enemy: "Mugger", is: first }), play("J1", "Mugger"), check({ check: "enemyHp", enemy: "Mugger", is: first - exposed(JAB) }),
        ],
      };
    }),
    pack: () => expect(exposed(JAB)).toBe(9),
  },
  "exposed-mine": {
    says: "fact",
    shows: "The first Goon's Grab leaves 2 Exposed on you on turn 1. On turn 2 both Goons hit half as hard again; on turn 3, with 1 left as you start it, they hit in full and no more.",
    plays: [
      {
        setup: dunphys(shots(5), goons("gppp", "pppp")),
        script: [
          endTurn(), check({ check: "turn", is: 2 }, { check: "status", unit: "player", status: "exposed", is: 2 }, { check: "hp", is: HP - GRAB.hit - exposed(PUNCH) }, { check: "intent", actor: "First", is: `Punch ${exposed(PUNCH)}` }),
          endTurn(), check({ check: "turn", is: 3 }, { check: "status", unit: "player", status: "exposed", is: 1 }, { check: "hp", is: HP - GRAB.hit - 3 * exposed(PUNCH) }, { check: "intent", actor: "First", is: `Punch ${PUNCH}` }),
          endTurn(), after({ check: "hp", is: HP - GRAB.hit - 3 * exposed(PUNCH) - 2 * PUNCH }),
        ],
      },
    ],
    pack: () => expect(GRAB.exposed).toBe(2),
  },
  "shaken-jab": {
    says: "fact",
    shows: "A Jab takes 6 on turn 1. The wagon's cop clubs you, and with 2 Shaken on you it takes 4; of the 2, 1 is gone as that turn ends, before the other cop clubs 2 more on.",
    plays: [
      {
        setup: fight("the_paddy_wagon_act1", jabs(5), { Bull: 1, Stoolie: 2, Cop: 3, Driver: 4 }),
        script: [
          play("J1", "Driver"), check({ check: "enemyHp", enemy: "Driver", is: MUGGER - JAB }), endTurn(), check({ check: "turn", is: 2 }, { check: "status", unit: "player", status: "shaken", is: 2 }),
          play("J1", "Driver"), check({ check: "enemyHp", enemy: "Driver", is: MUGGER - JAB - shaken(JAB) }), endTurn(), check({ check: "status", unit: "player", status: "shaken", is: 2 - 1 + 2 }),
        ],
      },
    ],
  },
  "drunk-safe": {
    says: "fact",
    shows: "2 Drunk as a turn starts show nothing and mark no card. With 3 the screen says 20% for the turn to come. The chances are none up to 2, and grow from 3 on.",
    plays: [
      { setup: ninth([card("Gin", "bathtub_gin"), ...jabs(9)], { shuffles: [["Gin", ...labels(jabs(9))]] }), script: [play("Gin"), check({ check: "drunk", is: 2 }, { check: "nextDrunk", is: null }), endTurn(), check({ check: "misses", are: [] }, { check: "dead", are: [] }, { check: "debuff", is: null })] },
      { setup: first([card("Gin", "bathtub_gin"), card("Shot", "shot_of_rye"), ...jabs(8)]), script: [play("Gin"), play("Shot"), check({ check: "drunk", is: MISS_FROM }, { check: "nextDrunk", is: "Next turn reads Drunk 3: 20% miss, 0% dead symbols; then Drunk 2: nothing" })] },
    ],
    pack: () => {
      expect(MISS_FROM).toBe(3);
      expect(tune.missByDrunk.slice(0, MISS_FROM).every((p) => p === 0)).toBe(true);
      expect(tune.missByDrunk.every((p, i, all) => i === 0 || p >= all[i - 1]!)).toBe(true);
      expect(tune.missByDrunk.at(-1)).toBeGreaterThan(tune.missByDrunk[MISS_FROM]!);
    },
  },

  // ---- the enemies ------------------------------------------------------------------------------------------------------------
  "waiting-hit": {
    says: "no",
    shows: "In Dot's room one Ragpicker stands and one is at the window: only the first can be aimed at, a Bar Brawl on everybody leaves the other whole, and he can be hit once he is in. The landlady is in the picture and is nobody to aim at.",
    plays: [
      {
        setup: starts(fight("somebodys_been_in_her_room", [card("Brawl", "bar_brawl"), ...jabs(4)], { There: 1, Waits: 2 })),
        script: [check({ check: "people", are: ["The landlady"] }, { check: "enemies", are: ["There"] }), play("Brawl"), endTurn(), check({ check: "enemies", are: ["There", "Waits"] }, { check: "enemyHp", enemy: "There", is: foeHp("ragpicker") - 12 }, { check: "enemyHp", enemy: "Waits", is: foeHp("ragpicker") }), play("J1", "Waits"), check({ check: "enemyHp", enemy: "Waits", is: foeHp("ragpicker") - JAB })],
      },
    ],
    pack: () => {
      const s = buildRunExampleState(noir, starts(fight("somebodys_been_in_her_room", jabs(5), { There: 1, Waits: 2 }))).state;
      expect([...new Set(legal(s).flatMap((a) => (a.t === "play" ? [a.target] : [])))]).toEqual([1]);
      expect(step(noir, s, { t: "play", card: 1 as CardUid, target: 2 as EnemyUid }).ok).toBe(false);
    },
  },
  "goon-second": {
    says: "fact",
    shows: "The first Goon is about to grab, and the second shows 13 and lands it, with nothing on you as the turn began. With the first about to punch, both show 9.",
    plays: (["g", "p"] as const).map((first): Play => ({
      setup: dunphys(shots(5), goons(`${first}ppp`, "pppp")),
      script: [
        check({ check: "status", unit: "player", status: "exposed", is: 0 }, { check: "intent", actor: "Second", is: `Punch ${first === "g" ? exposed(PUNCH) : PUNCH}` }),
        endTurn(), after({ check: "hp", is: HP - (first === "g" ? GRAB.hit + exposed(PUNCH) : 2 * PUNCH) }),
      ],
    })),
  },
  "mugger-grows": {
    says: "fact",
    shows: "The Mugger alone, with the Pickpocket beaten: he takes 4, then 6, then shows 8.",
    plays: [
      {
        setup: ninth([card("H", "burned_bridges"), ...jabs(4)]),
        script: [
          play("H", "Pickpocket"), check({ check: "enemies", are: ["Mugger"] }), endTurn(), after({ check: "hp", is: HP - SWING.hit }), check({ check: "status", unit: "Mugger", status: "grit", is: SWING.grit }),
          endTurn(), after({ check: "hp", is: HP - 2 * SWING.hit - SWING.grit }), check({ check: "intent", actor: "Mugger", is: `Swing: ${SWING.hit + 2 * SWING.grit} damage and gains ${SWING.grit} Grit` }),
        ],
      },
    ],
  },
  "fingers-back": {
    says: "yes",
    shows: "He holds two Rough Ups as his pockets are turned out: both are in the hand on turn 3 and are played with no energy spent. Beaten with a card still on him, he leaves the deck as large as it was, and the next case deals all of it.",
    plays: [],
    pack: () => {
      const deck = [...SOLVES, ...[1, 2, 3].map((n) => card(`Rough${n}`, "rough_up"))];
      let s = buildRunExampleState(noir, starts(fight("fingers_farrow", deck, { Fingers: 1 }, { shuffles: [labels(deck)] }))).state;
      expect(inFight(s).taken).toHaveLength(1);
      const turnedOut = (): boolean => observeFight(s).beats.some((b) => b.steps.some((x) => x.key === "his_pockets" && x.filled));
      for (let turns = 0; !turnedOut(); turns++) {
        expect(turns, "his pockets are turned out in a few turns").toBeLessThan(4);
        expect((inFight(s).taken ?? []).length).toBeGreaterThan(0);
        s = taken(s, spendAction([CROSS, INDEX]));
      }
      const back = inFight(s).piles.hand.filter((h) => h.free === true);
      expect(back.map((h) => String(s.run.deck[h.uid]!.card))).toEqual(["rough_up", "rough_up"]);
      const { energy } = inFight(s).player;
      const after = taken(s, { t: "play", card: back[0]!.uid, target: 1 as EnemyUid });
      expect(after.screen.screen === "encounter" ? inFight(after).player.energy : energy).toBe(energy);

      const hits = [...[1, 2, 3, 4].map((n) => card(`B${n}`, "burned_bridges")), card("Bourbon", "bourbon"), ...SOLVES];
      let t = buildRunExampleState(noir, { ...starts(fight("fingers_farrow", hits, { Fingers: 1 }, { shuffles: [labels(hits)] })), board: [open(TAR, 8)] }).state;
      expect(inFight(t).taken).toHaveLength(1);
      for (let turns = 0; t.screen.screen === "encounter" && turns < 6; turns++) {
        for (let a = blow(t); a !== undefined && t.screen.screen === "encounter"; a = t.screen.screen === "encounter" ? blow(t) : undefined) {
          t = taken(t, a);
          if (t.screen.screen === "encounter") expect((inFight(t).taken ?? []).length).toBeGreaterThan(0);
        }
        if (t.screen.screen === "encounter") t = taken(t, spendAction([]));
      }
      expect(t.run.lastEncounter?.result).toBe("victory");
      expect(deckSize(t)).toBe(hits.length);
      for (let i = 0; t.screen.screen !== "board" && i < 5; i++) t = take(t, (a) => a.t === "skipCard" || a.t === "takeRelic" || a.t === "finishStudy" || a.t === "upgrade");
      const { hand, unseen, window } = inFight(take(t, (a) => a.t === "follow")).piles;
      expect(hand.length + unseen.length + window.length).toBe(hits.length);
    },
  },
  "lester-down": {
    says: "fact",
    shows: "Lester beaten on turn 1: the step asks for the brake, and as the turn ends the car crashes, 18 off each man in it and 13 off you behind a Duck; again on turn 2, all 18. With him up it never does.",
    plays: [
      {
        setup: starts(fight("taken_for_a_ride", [card("Bourbon", "bourbon"), card("B1", "burned_bridges"), card("B2", "burned_bridges"), card("Duck", "duck"), card("J1", "jab")], { Stitch: 1, Lou: 2, Lester: 3 })),
        script: [
          check({ check: "case", steps: [[0, 5]] }), play("Bourbon"), play("B1", "Lester"), play("B2", "Lester"), check({ check: "enemies", are: ["Stitch", "Lou"] }, { check: "case", steps: [[0, 4]] }), play("Duck"),
          endTurn(), after({ check: "hp", is: HP - CRASH + DUCK }, { check: "enemyHp", enemy: "Stitch", is: foeHp("stitch") - CRASH }, { check: "enemyHp", enemy: "Lou", is: foeHp("deaf_lou") - CRASH }),
          endTurn(), after({ check: "hp", is: HP - 2 * CRASH + DUCK }),
        ],
      },
      { setup: starts(fight("taken_for_a_ride", jabs(5), { Stitch: 1, Lou: 2, Lester: 3 })), script: [endTurn(), after({ check: "hp", is: HP }, { check: "enemies", are: ["Stitch", "Lou", "Lester"] })] },
    ],
    pack: () => {
      const s = played(played(played(buildRunExampleState(noir, starts(fight("taken_for_a_ride", [card("Bourbon", "bourbon"), card("B1", "burned_bridges"), card("B2", "burned_bridges"), ...jabs(2)], { Stitch: 1, Lou: 2, Lester: 3 }))).state, "bourbon"), "burned_bridges", 3), "burned_bridges", 3);
      expect(observeFight(s).beats.flatMap((b) => b.steps.map((x) => x.name))).toEqual([BRAKE]);
    },
  },
  "dunphy-spent": {
    says: "no",
    shows: "His number is 7 on turn 1. Four Rough Ups kept cost 8 and close the case; with two of them spent the other two cost 4, and it stays open.",
    plays: [
      { setup: dunphys([...rough(4), ...shots(1)]), script: [endTurn(), check({ check: "ended", result: "victory", way: "cracked" })] },
      { setup: dunphys([...rough(4), ...shots(1)]), script: [endTurn("R1", "R2"), check({ check: "screen", is: "encounter" })] },
    ],
  },

  // ---- the run ----------------------------------------------------------------------------------------------------------------
  "quiet-hit": {
    says: "yes",
    shows: "Visiting Hours as a Quiet Job, closed three ways. A Visitor with a Jab on him, and one Mr. Plumb has taken away, leave the pay and the card as they are. One beaten to 0 HP, and there is neither.",
    plays: [],
    pack: () => {
      const deck = [...SOLVES, card("B1", "burned_bridges"), card("J1", "jab"), card("J2", "jab")];
      const job = (): GameState => followed(WARD, "quiet_job", { deck, gold: 0, encounters: dealt("visiting_hours", deck) }, ["mr_plumb"]);
      const wounded = played(job(), "jab", 1);
      const gone = played(wounded, "owed_mr_plumb", 1);
      const down = played(played(job(), "burned_bridges", 1), "jab", 1);
      const standing = (s: GameState) => inFight(s).enemies.map((e) => [e.uid, e.hp]);
      expect(standing(wounded)).toEqual([[1, VISITOR - JAB], [2, VISITOR]]);
      expect([standing(gone), standing(down)]).toEqual([[[2, VISITOR]], [[2, VISITOR]]]);
      const [hurt, fled, beaten] = [wounded, gone, down].map(solve) as [GameState, GameState, GameState];
      expect([hurt, fled, beaten].map((s) => s.run.lastEncounter?.result)).toEqual(["victory", "victory", "victory"]);
      expect(hurt.run.gold).toBeGreaterThan(0);
      expect(fled.run.gold).toBe(hurt.run.gold);
      expect([hurt, fled].map((s) => s.screen.screen)).toEqual(["reward", "reward"]);
      expect([beaten.run.gold, beaten.screen.screen, deckSize(beaten)]).toEqual([0, "board", deck.length]);
    },
  },
  "shop-look": {
    says: "yes",
    shows: "Looked at on day 3, again after a day's rest and a case with its card taken: the same cards, prices and relics, and no day gone by the look. A card bought, and what the next visit has is other goods.",
    plays: [],
    pack: () => {
      const deck = [...SOLVES, ...jabs(3)];
      const s = board({ gold: 500, deck, board: [open(TAR, 11), open(WARD, 11)], encounters: dealt("smoke_over_tar_street", deck) });
      const first = goods(s);
      expect([goods(s), s.run.day, s.run.offDutyLeft]).toEqual([first, 3, eco.offDutyPerAct]);
      let t = solve(take(take(s, (a) => a.t === "offDuty" && a.what === "rest"), (a) => a.t === "follow" && a.lead === TAR));
      t = take(t, (a) => a.t === "takeCard");
      expect(t.run.day).toBe(5);
      expect(goods(t)).toEqual(first);
      const bought = take(take(take(t, (a) => a.t === "offDuty" && a.what === "fence"), (a) => a.t === "buyCard"), (a) => a.t === "leaveFence");
      expect([bought.run.day, bought.run.offDutyLeft]).toEqual([6, eco.offDutyPerAct - 2]);
      expect(goods(bought)).not.toEqual(first);
    },
  },
  "card-kind": {
    says: "fact",
    shows: "Two calls for Bleeding on one morning: each lays out three cards whose own words have it, the second costs what the wiki says it does, and it is still the same day with the same leads to follow.",
    plays: [],
    pack: () => {
      const { price } = noir.content.informant!;
      let s = board({ seed: 3, start: { at: "morning", day: 3 }, gold: 400, board: [open(TAR, 11), open(WARD, 11)] });
      const day = [s.run.day, legal(s).filter((a) => a.t === "follow").length];
      for (const cost of [price.base, price.base + price.step]) {
        const laid = take(s, (a) => a.t === "mech" && a.payload === "ask:bleeding");
        const { screen } = observe(noir, laid);
        if (screen.view !== "reward" || screen.choice.choice !== "card") throw new Error("no cards");
        expect(screen.choice.options.filter((c) => c.text.includes("Bleeding")).length).toBe(eco.offerSize);
        expect(s.run.gold - laid.run.gold).toBe(cost);
        s = take(laid, (a) => a.t === "takeCard");
        expect([s.run.day, legal(s).filter((a) => a.t === "follow").length]).toEqual(day);
      }
    },
  },
  "door-day": {
    says: "yes",
    shows: "Forty mornings of day 3: whoever is at the door is paid, and it is still day 3 with the same leads to follow and a day off to take. The morning after a rest he isn't there, bought from or not.",
    plays: [],
    pack: () => {
      const there = mornings().filter((s) => atDoor(s)?.key != null);
      expect(there.length).toBeGreaterThan(10);
      const leads = (s: GameState) => legal(s).filter((a) => a.t === "follow" || a.t === "offDuty");
      let paid = 0;
      for (const s of there) {
        const { name } = atDoor(s)!;
        expect(atDoor(take(s, (a) => a.t === "offDuty" && a.what === "rest"))?.name).not.toBe(name);
        const t = take(s, (a) => a.t === "mech");
        expect([t.run.day, t.run.gold < s.run.gold], name).toEqual([s.run.day, true]);
        // Some ask which card first; the day waits.
        if (t.screen.screen !== "board") continue;
        paid++;
        expect(leads(t), name).toEqual(leads(s));
        expect(atDoor(take(t, (a) => a.t === "offDuty" && a.what === "rest"))?.name).not.toBe(name);
      }
      expect(paid).toBeGreaterThan(5);
    },
  },
  "day-harder": {
    says: "yes",
    shows: "The same lead followed a day earlier and a day later: Ninth Street has one man more on day 5 than on day 4, and Dunphy's back room is a quarter heavier on day 7 than on day 6. In Acts 2 and 3 no ordinary case gets lighter as the days go, and nearly all get heavier.",
    plays: [],
    pack: () => {
      const on = (lead: string, day: number): number[] => {
        const s = buildRunExampleState(noir, { difficulty: level.now, seed: 1, start: { at: "morning", day }, board: [open(lead, 11)] }).state;
        return inFight(take(s, (a) => a.t === "follow" && a.lead === lead)).enemies.map((e) => e.hp);
      };
      const [early, late] = [on("a1_6_ninth_street", MORE_MEN - 1), on("a1_6_ninth_street", MORE_MEN)];
      expect(late).toHaveLength(early.length + 1);
      const [light, heavy] = [on("a1_the_back_room_at_dunphys", HEAVIER.from - 1), on("a1_the_back_room_at_dunphys", HEAVIER.from)];
      expect(heavy).toEqual(light.map((hp) => Math.ceil((hp * (100 + parseInt(HEAVIER.by, 10))) / 100)));
      // Mr. Pope's case in Act 2, followed on each day from 3 to 10: more on every day until the last that counts.
      const pope = [3, 4, 5, 6, 7, 8, 9, 10].map((day) => inFight(followed("a2_25_on_the_book", null, { act: 2, start: { at: "board", day }, board: [open("a2_25_on_the_book", 11)] })).enemies[0]!.hp);
      expect(pope.every((hp, i) => i === 0 || (i + 3 <= CASES_GROW.until ? hp > pope[i - 1]! : hp === pope[i - 1]!)), pope.join(" ")).toBe(true);
      // Every ordinary case of Act 1 that gets heavier does it alike.
      const growing = Object.values(noir.content.cases).flatMap((c) => (c.act === 1 && c.tier === "normal" && c.grows !== undefined ? [c.grows] : []));
      expect(growing.length).toBeGreaterThan(1);
      for (const g of growing) expect([g.days[1], g.healthBps[1]]).toEqual([HEAVIER.from, 10000 + 100 * parseInt(HEAVIER.by, 10)]);
      const later = Object.values(noir.content.cases).filter((c) => c.act > 1 && c.tier === "normal").map((c) => c.grows!);
      expect(later.every((g) => g.days[1] === CASES_GROW.until && g.healthBps[1] >= g.healthBps[0])).toBe(true);
      expect(later.filter((g) => g.healthBps[1] > g.healthBps[0]).length).toBeGreaterThan(0.9 * later.length);
    },
  },
  "favor-keeps": {
    says: "no",
    shows: "Kid Donnelly, not asked in one case, is there in the next, and carried over the Act 1 boss's rewards he is there in Act 2's first case. Asked, he owes nothing more.",
    plays: [],
    pack: () => {
      const KIDS = ["kid_donnelly"];
      const deck = [...SOLVES, ...jabs(3)];
      const s = followed(TAR, "evidence", { deck, encounters: dealt("smoke_over_tar_street", deck) }, KIDS);
      expect(inFight(s).rack).toHaveLength(1);
      expect(solve(s).run.favors).toEqual(KIDS);
      const street = followed("a1_6_ninth_street", "walk_in", {}, KIDS);
      expect(played(street, "owed_kid_donnelly", inFight(street).enemies[0]!.uid).run.favors).toEqual([]);
      let t = structuredClone(runRunExample(noir, bossRun).trace.map((x) => x.after).find((x) => x.screen.screen === "reward")!);
      t.run.favors = KIDS.map(favorId);
      for (let i = 0; t.run.act === 1 && i < 6; i++) t = take(t, (a) => a.t === "takeRelic" || a.t === "skipCard");
      expect([t.run.act, t.run.favors]).toEqual([2, KIDS]);
      for (let i = 0; t.screen.screen !== "encounter" && i < 12; i++) t = take(t, (a) => a.t === "follow" || a.t === "doneChoosing" || a.t === "mech" || a.t === "skipCard");
      expect(inFight(t).rack?.map((r) => String(t.run.deck[r.card]!.card))).toEqual(["owed_kid_donnelly_2"]);
    },
  },
  "lose-keep": {
    says: "fact",
    shows: "A run with a relic, three cards more and $300 is lost to a Mugger's swing. (On Hard a Hangover is one of the cards again.) The run after it starts as a first one does: the same ten cards, the same money, all its HP, no relic, nobody who owes anything, and no witness.",
    plays: [
      { setup: ninth(jabs(5), { hp: 3 }), script: [endTurn(), check({ check: "ended", result: "loss" }, { check: "screen", is: "lost" })] },
    ],
    pack: () => {
      const lost = stateAfter({ setup: ninth(jabs(13), { hp: 3, gold: 300, relics: [relicId("brass_knuckles")] }), script: [endTurn()] });
      expect(lost.screen).toMatchObject({ screen: "over", result: "lost" });
      const kept = profileAfterRun(NEW_PROFILE, lost, noir);
      const start = (profile: typeof kept) => {
        const { run } = newRun(noir, { seed: seed(3), difficulty: level.now, profile });
        return { cards: Object.values(run.deck).map((c) => [c.card, c.tier]), gold: run.gold, hp: run.hp, maxHp: run.maxHp, relics: run.relics, favors: run.favors ?? [] };
      };
      expect(start(kept)).toEqual(start(NEW_PROFILE));
      expect(start(kept)).toMatchObject({ gold: eco.startGold, hp: HP, relics: [], favors: [] });
      expect(start(kept).cards.map(([c]) => c)).toEqual([...noir.content.starterDeck, ...(level.now === "hard" ? ["hangover"] : [])]);
      expect([kept.deals?.open, kept.deals?.early]).toEqual([false, undefined]);
    },
  },
};
