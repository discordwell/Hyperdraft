// Every answer the game's wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a
// proof of no question fails, and an answer the engine belies fails by the question's own words. A proof is a case of the
// pack through the real `step`, written in the words of the wiki's own examples (packages/wiki/src/examples/dsl.ts), and
// shows what makes its answer true, the contrast included: one that would pass were the answer wrong proves nothing. What
// an answer says of every case, enemy or relic is read from the whole pack (`pack`). The proofs are here and in
// test/questions/*.ts. A question about a sign on the screen, about UNDO or about the save is proved in the client instead
// (packages/client/test/shared/wiki-signs.test.ts and wiki-undo.test.ts), by its id.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Action, BoardLead, CaseDef, CaseStepDef, Difficulty, GameState, RunExample } from "../../../packages/core/src/index.ts";
import { buildRunExampleState, caseId, dealtAct, enemiesOfCase, enemyMaxHp, leadId, legalActions, newRun, observe, relicId, runRunExample, seed, spendAction, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import type { InCase } from "../../../packages/wiki/src/examples/dsl.ts";
import { act, after, card, endTurn, expect as check, play } from "../../../packages/wiki/src/examples/dsl.ts";
import { boss as bossRun } from "../../../packages/wiki/src/examples/run.ts";
import { DEAD_FROM, HARD_HP, MISS_FROM, REST_HP, eco, floor, tune } from "../wiki/numbers.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { terms } from "../wiki/terms.ts";
import type { Play, Proof, Proofs } from "./helpers/proof.ts";
import { SOURED_FOR, bothWays, hitOf, inCase, level, playedOn } from "./helpers/proof.ts";
import { AGAINST, afterTheLoft, asItCloses } from "./questions/against.ts";
import { FIRST } from "./questions/first.ts";
import { TOGETHER } from "./questions/together.ts";

const NINTH = "ninth_street_shakedown";
const FOES = { Mugger: 1, Pickpocket: 2 };
/** A Mugger (Swing 4, and 2 Grit to himself) and a Pickpocket (Jostle 6, then 6 Block), the deck drawn as it is listed. */
const ninth = (deck: InCase["deck"], more: Partial<InCase> = {}): Play["setup"] => inCase(NINTH, { deck, shuffles: [deck.map((d) => d.label)], enemies: FOES, ...more });
/** The case as the game starts it: an example's enemies have been in the room a turn already (core examples/types.ts `acting`). */
const starts = (s: Play["setup"]): Play["setup"] => (s.start.at === "case" ? { ...s, start: { at: "case", day: s.start.day, case: s.start.case, soured: s.start.soured } } : s);
const jabs = (n: number) => Array.from({ length: n }, (_, i) => card(`J${i + 1}`, "jab"));
const hpOf = (id: string): number => {
  const e = Object.values(noir.content.enemies).find((x) => x.id === id)!;
  return typeof e.hp === "number" ? e.hp : (e.hp as { regular: number }).regular;
};
const FLOOR = floor.wilds;
const MUGGER = hpOf("mugger");
const open = (lead: string, lastDay: number, soured = false): BoardLead => ({ lead: leadId(lead), lastDay, soured });
/** The act's big lead in the runs below, all of seed 1: an act has more than one for the place, and a run is dealt which. */
const MIDPOINT = dealtAct(noir.content.acts[0]!, newRun(noir, { seed: seed(1), difficulty: "regular" }).run).midpoint;
const SAL = "a1_9_big_sal";

const JS = ["J1", "J2", "J3", "J4", "J5"];
/** What the Torpedo of Act 2 takes with each of his three hits. */
const SPRAY = hitOf("torpedo", "spray");
/** The same five cards every turn. */
const again = (order: readonly string[], turns = 4) => Array.from({ length: turns }, () => order);
/** Three rats and a Goon in the wine cellar, and nobody behind them. */
const wine = (deck: InCase["deck"], more: Partial<InCase> = {}): Play["setup"] => inCase("wine_cellar", { day: 5, deck, shuffles: [deck.map((d) => d.label)], enemies: { R1: 1, R2: 2, R3: 3, Goon: 4 }, ...more });
/** A Pickpocket on Fulton Street who falls to the first card played, and a Mugger due on turn 2 (Swing 4). */
const dawn: Play["setup"] = inCase("fulton_street_at_dawn", { deck: [card("Haymaker", "haymaker", true), ...jabs(4)], shuffles: again(["Haymaker", "J1", "J2", "J3", "J4"]), enemies: { Pickpocket: 1, Mugger: 2 } });
/** The Ashworth study: the butler's bell brings a second Goon on turn 1, and he feeds the fire on turns 2 and 4. */
const study = (deck: InCase["deck"]): Play["setup"] => inCase("ashworth_study", { deck, shuffles: again(deck.map((d) => d.label), 5), enemies: { Butler: 1, Goon: 2, Second: 3 } });
/** The wine cellar, closed by a Cross Reference and an Index Cards, and the way on to a second case, whose cards are drawn as `next` says. */
const onToTheTower = (first: readonly string[], next: readonly string[], ...after: readonly (readonly string[])[]): Play["setup"] => {
  const ids: Readonly<Record<string, string>> = { Filing: "filing_system", Haymaker: "haymaker", CrossRef: "cross_reference", IndexCards: "index_cards", Jab: "jab", Duck: "duck" };
  const cellar = inCase("wine_cellar", { day: 5, deck: first.map((l) => card(l, ids[l]!)), shuffles: [first], enemies: { R1: 1, R2: 2, R3: 3, Goon: 4 } });
  return { ...cellar, encounters: [...cellar.encounters!, { case: caseId("chalk_on_the_water_tower"), day: null, shuffles: [next, ...after], picks: [], coins: [], enemies: { Mugger: 1 } }], board: [open("a1_3_chalk_on_the_water_tower", 8)] };
};
const toTheTower: RunExample["script"] = [endTurn("CrossRef", "IndexCards"), act({ do: "skipCard" }), act({ do: "follow", lead: leadId("a1_3_chalk_on_the_water_tower") })];
const haymakerLast = onToTheTower(["Haymaker", "CrossRef", "IndexCards", "Duck", "Jab"], ["CrossRef", "IndexCards", "Duck", "Jab", "Haymaker"], ["CrossRef", "IndexCards", "Duck", "Jab"]);
const ducks = ["D1", "D2", "D3"].map((d) => play(d));
/** Big hits for a hard case: 20 each, and the energy to play four of them. */
const bridges = (c: string, enemies: Readonly<Record<string, number>>): Play["setup"] => inCase(c, { relics: [relicId("brass_knuckles")], deck: [card("Bourbon", "bourbon"), ...[1, 2, 3, 4].map((n) => card(`B${n}`, "burned_bridges"))], shuffles: [["Bourbon", "B1", "B2", "B3", "B4"]], enemies });
const solved = [card("CrossRef", "cross_reference"), card("IndexCards", "index_cards")];
/** A room with three steps, the last shut until the first two fill. */
const room = (first: string): Play["setup"] => inCase("somebodys_been_in_her_room", { deck: [card("First", first), ...jabs(4)], shuffles: [["First", "J1", "J2", "J3", "J4"]], enemies: { Ragpicker: 1 } });
const brawl = [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), card("Haymaker", "haymaker", true), card("J1", "jab")];
/** Under the viaduct two men run off as the first step fills, and a Yard Bull comes in. */
const viaduct = inCase("the_jungle_under_the_viaduct", { deck: [card("SweetTalk", "sweet_talk"), card("Shot", "shot_of_rye"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck")], shuffles: [["SweetTalk", "Shot", "CaseFile", "Snoop", "Duck"]], coins: [{ wave: 3, later: true }], enemies: { Buzzard: 1, Kid: 2, Bull: 3 } });
/** Visiting Hours: the case takes boot or lips, and the optional step lens or book. */
const ward = inCase("visiting_hours", { deck: [card("Snoop", "snoop"), ...jabs(4)], shuffles: [["Snoop", "J1", "J2", "J3", "J4"]] });
/** A morning's map with the act's big lead on it, and what the run has done so far. */
const board = (more: Partial<RunExample["setup"]>): Play["setup"] => ({ difficulty: level.now, seed: 1, start: { at: "board", day: 6 }, hp: 40, board: [open(MIDPOINT, 11)], offDutyLeft: 3, ...more });
/** Miss Toole, whom no card touches, and a Torpedo: her four boxes are full as turn 2 ends. */
const vera = inCase("the_other_detective", { act: 2, day: 5, deck: jabs(5), shuffles: again(JS), enemies: { Vera: 1, Torpedo: 2 } });
const daysOff = (is: boolean): RunExample["script"] => [check({ check: "can", do: { do: "rest" }, is }, { check: "can", do: { do: "study" }, is }, { check: "can", do: { do: "fence" }, is })];

/** Where a play has come to, for what the examples have no words for. */
const stateAfter = (p: Play): GameState => runRunExample(noir, { kind: "run", id: "state", title: "", teaches: [], setup: p.setup, script: p.script }).trace.at(-1)!.after;
const actions = (s: GameState): Action[] => legalActions(noir, s).map((x) => x.action);
function taken(s: GameState, a: Action): GameState {
  const r = step(noir, s, a);
  if (!r.ok) throw new Error("an action the game offers is refused");
  return r.state;
}
const cases: readonly CaseDef[] = Object.values(noir.content.cases);
const stepsOf = (c: CaseDef): CaseStepDef[] => c.beats.flatMap((b) => b.steps);
const asks = (c: CaseDef, goal: "symbols" | "defeat"): boolean => stepsOf(c).some((s) => s.goals.every((g) => g.goal === goal));
const said = (v: unknown, op: string): boolean => JSON.stringify(v).includes(`"op":"${op}"`);
/** The most symbols a step can ask for. */
const most = (s: { readonly goals: readonly { readonly goal: string }[] }): number => Math.max(...s.goals.map((g) => ("count" in g ? (g.count as number) : 0)));

/** Five drinks on turn 1, and a seed on which Needle Beer is drawn to miss and Case File with dead symbols (packages/wiki/src/examples/drunk.ts). */
const drunkDeck = [
  card("GinA", "bathtub_gin"), card("GinB", "bathtub_gin"), card("Shot", "shot_of_rye"), card("DuckA", "duck"), card("SweetTalk", "sweet_talk"),
  card("NeedleBeer", "needle_beer"), card("Jab", "jab"), card("Snoop", "snoop"), card("Haymaker", "haymaker"), card("CaseFile", "case_file"),
  card("DuckB", "duck"), card("DuckC", "duck"),
];
const afterDrinks = (...script: RunExample["script"]): Play => ({ setup: ninth(drunkDeck, { seed: 189 }), script: [play("GinA"), play("GinB"), play("Shot"), endTurn("SweetTalk", "DuckA"), check({ check: "misses", are: ["NeedleBeer"] }, { check: "dead", are: ["CaseFile"] }), ...script] });

const RULES: Proofs = {
  "drunk-now": {
    says: "no",
    shows: "At 5 Drunk nothing in the hand misses and the Jab still hits; the case closed on that turn leaves no Drunk.",
    plays: [
      { setup: ninth([card("GinA", "bathtub_gin"), card("GinB", "bathtub_gin"), card("Shot", "shot_of_rye"), card("Jab", "jab"), card("Snoop", "snoop")]), script: [play("GinA"), play("GinB"), play("Shot"), check({ check: "drunk", is: 5 }, { check: "misses", are: [] }, { check: "dead", are: [] }), play("Jab", "Mugger"), check({ check: "enemyHp", enemy: "Mugger", is: MUGGER - 6 })] },
    ],
  },
  "drunk-midturn": { says: "no", shows: "Two cards are marked as turn 2 starts at 5 Drunk; the two drawn after are clear.", plays: [afterDrinks(play("CaseFile"), check({ check: "hand", is: ["NeedleBeer", "Jab", "Snoop", "Haymaker", "DuckB", "DuckC"] }, { check: "misses", are: ["NeedleBeer"] }, { check: "dead", are: [] }))] },
  "drunk-over": {
    says: "no",
    shows: "A Bourbon leaves 1 Drunk; the next case starts with none.",
    plays: [
      {
        setup: { ...inCase("wine_cellar", { day: 5, deck: [card("Bourbon", "bourbon"), card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"), card("Jab", "jab"), card("Duck", "duck")], shuffles: [["Bourbon", "CrossRef", "IndexCards", "Jab", "Duck"]], enemies: { R1: 1, R2: 2, R3: 3 } }), board: [open("a1_3_chalk_on_the_water_tower", 8)] },
        script: [play("Bourbon"), check({ check: "drunk", is: 1 }), endTurn("CrossRef", "IndexCards"), check({ check: "ended", result: "victory" }), act({ do: "skipCard" }), act({ do: "follow", lead: leadId("a1_3_chalk_on_the_water_tower") }), check({ check: "drunk", is: 0 })],
      },
    ],
  },
  "drink-spent": {
    says: "no",
    shows: "A Bourbon spent for its lips and a Bourbon played.",
    plays: [
      { setup: ninth([card("B1", "bourbon"), card("B2", "bourbon"), ...jabs(3)]), script: [play("B1"), check({ check: "drunk", is: 1 }, { check: "energy", is: eco.energy + 2 }), endTurn("B2", "J1"), after({ check: "drunk", is: 1 })] },
    ],
  },
  "miss-rest": { says: "yes", shows: "Needle Beer misses: no damage, and its Drink still adds 1.", plays: [afterDrinks(check({ check: "drunk", is: 4 }), play("NeedleBeer", "Mugger"), check({ check: "enemyHp", enemy: "Mugger", is: MUGGER }, { check: "drunk", is: 5 }))] },
  "miss-spend": { says: "yes", shows: "Needle Beer is marked to miss, and its boot goes on the case.", plays: [afterDrinks(check({ check: "canSpend", card: "NeedleBeer", is: true }, { check: "case", steps: [[1, 2], [0, 5]] }), endTurn("NeedleBeer"), after({ check: "case", steps: ["done", [0, 5]] }))] },
  "dead-play": { says: "yes", shows: "Case File has lost its symbols: it can't be spent, and played it draws 2.", plays: [afterDrinks(check({ check: "canSpend", card: "CaseFile", is: false }, { check: "canPlay", card: "CaseFile", is: true }), play("CaseFile"), check({ check: "hand", is: ["NeedleBeer", "Jab", "Snoop", "Haymaker", "DuckB", "DuckC"] }))] },
  "spend-order": {
    says: "no",
    shows: "Three cards spent in either order fill the first step and put 1 on the next.",
    plays: (["Snoop SweetTalk", "SweetTalk Snoop"] as const).map((o) => ({ setup: ninth([card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Rough", "rough_up"), card("Duck", "duck"), card("Chaser", "chaser")]), script: [play("Chaser"), endTurn(...o.split(" "), "Rough"), after({ check: "case", steps: ["done", [1, 5]] })] })),
  },
  "spend-extra": {
    says: "fact",
    shows: "On Ninth Street nothing of two cards that don't fit is there a turn later. In Visiting Hours a Snoop the case has no use for goes on what Frankie saw. At the Count's, with only the doorman left to get past, a boot and a key are saved for the last step.",
    plays: [
      { setup: ninth([card("D1", "duck"), card("CrossRef", "cross_reference"), ...jabs(3)], { shuffles: [["D1", "CrossRef", "J1", "J2", "J3"], ["D1", "CrossRef", "J1", "J2", "J3"]] }), script: [endTurn("D1", "CrossRef"), after({ check: "case", steps: [[1, 2], [0, 5]] }), endTurn(), after({ check: "case", steps: [[1, 2], [0, 5]] })], saved: [] },
      { setup: ward, script: [endTurn("Snoop"), after({ check: "case", steps: [[0, 8]] }), check({ check: "optional", is: [1, 3] })] },
      {
        setup: inCase("mrs_abernathy_goes_in", { deck: [card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"), card("Duck", "duck"), ...jabs(2)], shuffles: again(["CrossRef", "IndexCards", "Duck", "J1", "J2"]) }),
        script: [endTurn("CrossRef", "IndexCards"), check({ check: "case", steps: ["open", "done", [0, 3]] }), endTurn("Duck", "J1"), after({ check: "case", steps: ["open", "done", [0, 3]] })],
        saved: ["boot", "key"],
      },
    ],
  },
  "both-slot": {
    says: "no",
    shows: "Smoking Gun played and two cards spent beside it, at a spend limit of 2.",
    plays: [{ setup: ninth([card("Gun", "smoking_gun"), ...jabs(4)]), script: [play("Gun", "Mugger"), check({ check: "spendLimit", is: tune.spendLimit }), endTurn("J1", "J2"), after({ check: "case", steps: ["done", [2, 5]] })] }],
  },
  "both-hunch": {
    says: "yes",
    shows: "Smoking Gun's boot and lens with a spent lips and key are four symbols: the case takes them and Hunch's wild. Without it only the Floor's wild lands.",
    plays: [
      { setup: ninth([card("Gun", "smoking_gun"), card("Sweet", "sweet_talk"), card("Duck", "duck"), ...jabs(2)]), script: [play("Gun", "Mugger"), endTurn("Sweet", "Duck"), after({ check: "case", steps: ["done", [1 + tune.hunch.wilds, 5]] })] },
      { setup: ninth([card("Gun", "smoking_gun"), card("Sweet", "sweet_talk"), card("Duck", "duck"), ...jabs(2)]), script: [endTurn("Sweet", "Duck"), after({ check: "case", steps: [[FLOOR, 2], [0, 5]] })] },
    ],
  },
  "wild-hunch": {
    says: "no",
    shows: "Three symbols and a wild put four on the case and give no more; with the fourth symbol in the wild's place there is one more.",
    plays: [
      { setup: ninth([card("Gin", "bathtub_gin"), card("Gumshoe", "gumshoe"), card("Sweet", "sweet_talk"), card("Chaser", "chaser"), card("J1", "jab")]), script: [play("Chaser"), endTurn("Gin", "Gumshoe", "Sweet"), after({ check: "case", steps: ["done", [1, 5]] })] },
      { setup: ninth([card("Rough", "rough_up"), card("Gumshoe", "gumshoe"), card("Sweet", "sweet_talk"), card("Chaser", "chaser"), card("J1", "jab")]), script: [play("Chaser"), endTurn("Rough", "Gumshoe", "Sweet"), after({ check: "case", steps: ["done", [1 + tune.hunch.wilds, 5]] })] },
    ],
  },
  "wild-pair": { says: "yes", shows: "Bathtub Gin's wild pairs with the Duck beside it, and Double Shift's not with the Bruise.", plays: [{ setup: ninth([card("Duck", "duck"), card("Gin", "bathtub_gin"), card("Bruise", "bruise"), card("Shift", "double_shift"), card("Hangover", "hangover")]), script: [check({ check: "paired", are: ["Duck", "Gin"] })] }] },
  "floor-one": {
    says: "no",
    shows: "One Duck fits nothing and gives nothing; two give a wild.",
    plays: [
      { setup: ninth([card("D1", "duck"), card("D2", "duck"), ...jabs(3)]), script: [endTurn("D1"), after({ check: "case", steps: [[0, 2], [0, 5]] })] },
      { setup: ninth([card("D1", "duck"), card("D2", "duck"), ...jabs(3)]), script: [endTurn("D1", "D2"), after({ check: "case", steps: [[FLOOR, 2], [0, 5]] })] },
    ],
  },
  "rewrite-keeps": {
    says: "no",
    shows: "The butler burns the letter with 2 already on the cabinet's lock.",
    plays: [
      {
        setup: study([card("G1", "casing_the_joint"), card("G2", "casing_the_joint"), ...["D1", "D2", "D3"].map((d) => card(d, "duck"))]),
        script: [...ducks, endTurn("G1", "G2"), ...ducks, endTurn("G1"), ...ducks, endTurn("G1"), check({ check: "case", steps: ["done", [2, 3]] }), ...ducks, endTurn(), after({ check: "case", steps: ["done", [2, 4]] })],
      },
    ],
  },
  "defeat-early": {
    says: "yes",
    shows: "The Ragpicker falls while his step is still shut; the case closes the moment the step before it fills.",
    plays: [
      {
        setup: inCase("the_ragmans_cart_act1", { deck: [card("HardWay", "the_hard_way"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Chaser", "chaser"), card("CaseFileB", "case_file")], shuffles: [["HardWay", "CaseFile", "Snoop", "Chaser", "CaseFileB"]], enemies: { Ragpicker: 1, Debtor: 2 } }),
        script: [play("HardWay", "Ragpicker"), check({ check: "case", steps: [[0, 5], "open"] }), play("Chaser"), endTurn("CaseFile", "Snoop", "CaseFileB"), check({ check: "ended", result: "victory", way: "cracked" })],
      },
    ],
  },
  "optional-press": {
    says: "yes",
    shows: "A Snoop in Visiting Hours, where the case takes no lens, is on the optional step unpressed. On the water tower both take a book: it goes to the case, and with the notebook pressed first it goes there. In the lighthouse the lamp takes no spare lens until it is pressed. Most optional steps take spares, and a few wait.",
    plays: [
      { setup: ward, script: [endTurn("Snoop"), after({ check: "case", steps: [[0, 8]] }), check({ check: "optional", is: [1, 3] })] },
      ...[false, true].map((first): Play => ({
        setup: inCase("chalk_on_the_water_tower", { deck: [card("CaseFile", "case_file"), card("CrossRef", "cross_reference"), ...jabs(3)], shuffles: [["CaseFile", "CrossRef", "J1", "J2", "J3"]], enemies: { Bull: 1, Ragpicker: 2 } }),
        script: [act({ do: "endTurn", spend: ["CaseFile"], optionalFirst: first }), after({ check: "case", steps: [[first ? 1 : 2, 5], [0, 3]] }), check({ check: "optional", is: first ? "done" : [0, 1] })],
      })),
    ],
    pack: () => {
      const optional = cases.flatMap((c) => (c.optional === null ? [] : [c.optional]));
      const wait = optional.filter((o) => o.asked === true);
      expect(wait.length).toBeGreaterThan(0);
      expect(wait.length).toBeLessThan(optional.length / 4);
    },
  },
  "passed-pay": {
    says: "no",
    shows: "The coal cellar fought through with both steps empty pays an ordinary case's gold (20 on this seed, as the steps filled would), 5 HP and a card. A few cases pay more than one way, and say which; a Quiet Job pays nothing with anybody beaten down.",
    plays: [
      {
        setup: inCase("rats_in_the_coal_cellar_act1", { hp: 60, deck: [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), card("Duck", "duck"), card("Jab", "jab")], shuffles: [["Shot", "BrawlA", "BrawlB", "Duck", "Jab"]], enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6 } }),
        ...bothWays((d) => [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" }, { check: "hp", is: 60 + eco.healAfterCase[d] }, { check: "gold", is: 99 + 20 }, { check: "offer", cards: eco.offerSize })]),
      },
    ],
    pack: () => {
      const byItsEnd = cases.filter((c) => (c.pays ?? []).length > 1);
      expect(byItsEnd.length).toBeGreaterThan(0);
      expect(byItsEnd.length).toBeLessThan(cases.length / 5);
      expect(byItsEnd.filter((c) => c.pays!.some((w) => w.says === "")).map((c) => c.id)).toEqual([]);
      expect(Object.values(noir.content.jobs!.kinds).find((k) => String(k.id) === "quiet_job")!.pays!.every((ways) => ways.some((w) => w.gold === 0 && !w.card))).toBe(true);
    },
  },
  "passed-elite": {
    says: "fact",
    shows: "Big Sal's boy and Big Sal beaten close his case with the ledger unread. The Professor beaten before his last steps are open closes nothing.",
    plays: [
      { setup: bridges("big_sals_back_office", { Goon: 1, Sal: 2 }), script: [play("Bourbon"), play("B1", "Goon"), check({ check: "case", steps: [[0, 2], [0, 4], "open"] }), play("B2", "Sal"), check({ check: "ended", result: "victory", way: "cracked" })], hard: [play("Bourbon"), play("B1", "Goon"), check({ check: "case", steps: [[0, 2], [0, 4], "open"] }), play("B2", "Sal"), play("B3", "Sal"), check({ check: "ended", result: "victory", way: "cracked" })] },
      { setup: bridges("the_school_on_cable_street", { Stanley: 1, Professor: 2, Boy: 3 }), script: [play("Bourbon"), play("B1", "Stanley"), play("B2", "Professor"), play("B3", "Professor"), check({ check: "enemies", are: ["Boy"] }, { check: "screen", is: "encounter" })] },
    ],
  },
  "paired-neighbour": { says: "no", shows: "Two Jabs pair; one is played and the other is still Paired.", plays: [{ setup: ninth([card("J1", "jab"), card("J2", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("Sweet", "sweet_talk")]), script: [check({ check: "paired", are: ["J1", "J2"] }), play("J1", "Mugger"), check({ check: "paired", are: ["J2"] })] }] },
  "paired-across": { says: "no", shows: "A Jab, a Duck and a Jab: none is Paired.", plays: [{ setup: ninth([card("J1", "jab"), card("Duck", "duck"), card("J2", "jab"), card("Snoop", "snoop"), card("Sweet", "sweet_talk")]), script: [check({ check: "paired", are: [] })] }] },
  "draw-full": {
    says: "fact",
    shows: `Case File drawn into a hand of ${eco.handCap - 1}: one card comes, the next stays on top.`,
    plays: [
      {
        setup: ninth([card("AbsintheA", "absinthe"), card("AbsintheB", "absinthe"), card("CaseFileA", "case_file"), card("CaseFileB", "case_file"), card("Duck", "duck"), ...jabs(10)]),
        script: [play("AbsintheA"), play("AbsintheB"), play("CaseFileA"), play("CaseFileB"), check({ check: "hand", is: ["Duck", "J1", "J2", "J3", "J4", "J5", "J6", "J7", "J8", "J9"] }, { check: "pile", pile: "draw", is: ["J10"] })],
      },
    ],
  },
  "pocket-draw": { says: "no", shows: "A Sleeve Card kept, and five more drawn beside it.", plays: [{ setup: ninth([card("Sleeve", "sleeve_card"), ...jabs(9)]), script: [endTurn(), check({ check: "turn", is: 2 }, { check: "hand", is: ["Sleeve", "J5", "J6", "J7", "J8", "J9"] })] }] },
  "exhaust-back": {
    says: "yes",
    shows: "Everybody Freeze Exhausted in the wine cellar is one of the deck's cards when the case has closed.",
    plays: [
      {
        setup: inCase("wine_cellar", { day: 5, deck: [card("Freeze", "everybody_freeze"), card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"), card("Jab", "jab"), card("Duck", "duck")], shuffles: [["Freeze", "CrossRef", "IndexCards", "Jab", "Duck"]], enemies: { R1: 1, R2: 2, R3: 3 } }),
        script: [play("Freeze"), check({ check: "pile", pile: "exhausted", is: ["Freeze"] }), endTurn("CrossRef", "IndexCards"), check({ check: "ended", result: "victory" }, { check: "deck", size: 5 }, { check: "card", card: "Freeze", inDeck: true })],
      },
    ],
  },
  "habit-next": {
    says: "no",
    shows: "Filing System in play in the wine cellar, and a Duck played after it; on the water tower nothing is in play, and Filing System is a card to draw. Played last, it is in the hand there.",
    plays: [
      {
        setup: onToTheTower(["Filing", "CrossRef", "IndexCards", "Jab", "Duck"], ["CrossRef", "IndexCards", "Jab", "Filing", "Duck"]),
        script: [play("Filing"), play("Duck"), check({ check: "pile", pile: "habits", is: ["Filing"] }), ...toTheTower, check({ check: "pile", pile: "habits", is: [] }, { check: "card", card: "Filing", inDeck: true }, { check: "canPlay", card: "Filing", is: true })],
      },
      {
        setup: onToTheTower(["Filing", "CrossRef", "IndexCards", "Jab", "Duck"], ["CrossRef", "IndexCards", "Jab", "Filing", "Duck"]),
        script: [play("Duck"), play("Filing"), ...toTheTower, check({ check: "pile", pile: "habits", is: [] }, { check: "hand", is: ["Filing", "CrossRef", "IndexCards", "Jab", "Duck"] })],
      },
    ],
  },
  "energy-save": {
    says: "no",
    shows: "A turn ended with all its energy left starts the next with the same. A Haymaker played last as the wine cellar closes is in the next case's hand and takes no energy there.",
    plays: [
      { setup: ninth([...jabs(5)], { shuffles: [["J1", "J2", "J3", "J4", "J5"], ["J1", "J2", "J3", "J4", "J5"]] }), script: [check({ check: "energy", is: eco.energy }), endTurn(), check({ check: "turn", is: 2 }, { check: "energy", is: eco.energy })] },
      { setup: haymakerLast, script: [play("Haymaker", "Goon"), ...toTheTower, play("Haymaker", "Mugger"), check({ check: "energy", is: eco.energy })] },
    ],
  },
  "came-along": {
    says: "fact",
    shows: "A Haymaker, played last in the wine cellar, lies in the first hand on the water tower beside the cards drawn, is still there a turn later, and takes no energy. One played before a Duck does not come.",
    plays: [
      {
        setup: haymakerLast,
        script: [play("Haymaker", "Goon"), ...toTheTower, check({ check: "hand", is: ["Haymaker", "CrossRef", "IndexCards", "Duck", "Jab"] }), endTurn(), check({ check: "turn", is: 2 }, { check: "canPlay", card: "Haymaker", is: true }), play("Haymaker", "Mugger"), check({ check: "energy", is: eco.energy })],
      },
      { setup: haymakerLast, script: [play("Haymaker", "Goon"), play("Duck"), ...toTheTower, play("Haymaker", "Mugger"), check({ check: "energy", is: eco.energy - 2 })] },
    ],
  },
  "block-fire": {
    says: "yes",
    shows: "Tar Street's fire is 4: a Duck's 5 Block takes it all.",
    plays: [[70, "D1"], [66]].map(([hp, ...ducks]) => ({
      setup: inCase("smoke_over_tar_street", { deck: [card("D1", "duck"), card("D2", "duck"), ...jabs(3)], shuffles: [["D1", "D2", "J1", "J2", "J3"]] }),
      script: [...ducks.map((d) => play(d as string)), endTurn(), after({ check: "hp", is: hp as number })],
    })),
  },
  "bleeding-block": {
    says: "no",
    shows: "The Pickpocket takes 6 Block on turn 2 and bleeds on through it.",
    plays: [
      {
        setup: ninth([card("Mark", "mark"), ...jabs(4)], { shuffles: [["Mark", "J1", "J2", "J3", "J4"], ["J1", "J2", "J3", "J4", "Mark"], ["J1", "J2", "J3", "J4", "Mark"]] }),
        script: [play("Mark", "Pickpocket"), endTurn(), after({ check: "enemyHp", enemy: "Pickpocket", is: 12 }), endTurn(), after({ check: "enemyHp", enemy: "Pickpocket", is: 7 }), check({ check: "enemyBlock", enemy: "Pickpocket", is: 6 })],
      },
    ],
  },
  "bleeding-kill": {
    says: "yes",
    shows: "A Debtor at 2 HP who is Bleeding falls and never shoves; without the Bleeding he takes 4.",
    plays: [true, false].map((bleeds) => ({
      setup: inCase("the_ragmans_cart_act1", { deck: [card("Mark", "mark"), card("J1", "jab"), card("Bluff", "bluff"), ...jabs(3).slice(1)], shuffles: [["Mark", "J1", "Bluff", "J2", "J3"]], enemies: { Ragpicker: 1, Debtor: 2 } }),
      script: [play("J1", "Debtor"), play("Bluff", "Ragpicker"), ...(bleeds ? [play("Mark", "Debtor")] : []), endTurn(), after({ check: "enemies", are: bleeds ? ["Ragpicker"] : ["Ragpicker", "Debtor"] }, { check: "hp", is: bleeds ? 70 : 66 })],
    })),
  },
  "grit-skill": {
    says: "no",
    shows: "With 2 Grit from Brass Knuckles a Jab hits for 8, and Field Glasses' 3 stays 3.",
    plays: [
      {
        setup: ninth([card("Canvass", "canvass"), ...jabs(4)], { relics: [relicId("brass_knuckles"), relicId("field_glasses")] }),
        script: [play("J1", "Mugger"), check({ check: "enemyHp", enemy: "Mugger", is: MUGGER - 8 }), play("Canvass"), act({ do: "scry", keep: [] }), check({ check: "enemyHp", enemy: "Mugger", is: MUGGER - 11 })],
      },
    ],
  },
  "exposed-one": {
    says: "no",
    shows: "Rough Up's 1 Exposed is still there on turn 2, where a Jab hits for 9, and gone on turn 3.",
    plays: [
      {
        setup: ninth([card("Rough", "rough_up"), ...jabs(4)], { shuffles: [["Rough", "J1", "J2", "J3", "J4"], ["J1", "J2", "J3", "J4", "Rough"], ["J1", "J2", "J3", "J4", "Rough"]] }),
        script: [
          play("Rough", "Mugger"), endTurn(), check({ check: "turn", is: 2 }, { check: "status", unit: "Mugger", status: "exposed", is: 1 }), play("J1", "Mugger"), check({ check: "enemyHp", enemy: "Mugger", is: MUGGER - 18 }),
          endTurn(), check({ check: "turn", is: 3 }, { check: "status", unit: "Mugger", status: "exposed", is: 0 }),
        ],
      },
    ],
  },
  "dead-acts": {
    says: "no",
    shows: "The Pickpocket shows a Jostle of 6 and is beaten first: only the Mugger's 4 lands.",
    plays: [
      { setup: ninth([card("H", "burned_bridges"), ...jabs(4)]), script: [play("H", "Pickpocket"), check({ check: "enemies", are: ["Mugger"] }), endTurn(), after({ check: "hp", is: 66 })] },
      { setup: ninth([card("H", "burned_bridges"), ...jabs(4)]), script: [endTurn(), after({ check: "hp", is: 60 })] },
    ],
  },
  "first-turn": {
    says: "no",
    shows: "On Ninth Street nobody lands a blow as turn 1 ends, and the Mugger and the Pickpocket land 10 as turn 2 does. On Tar Street the fire waits the same turn. Of all the cases there are, turn 1 ended with nothing done costs HP in the ones the answer names and in no other.",
    plays: [
      { setup: starts(ninth([...jabs(5)], { shuffles: [["J1", "J2", "J3", "J4", "J5"], ["J1", "J2", "J3", "J4", "J5"]] })), script: [endTurn(), after({ check: "hp", is: 70 }), endTurn(), after({ check: "hp", is: 60 })] },
      { setup: starts(inCase("smoke_over_tar_street", { deck: jabs(5), shuffles: [["J1", "J2", "J3", "J4", "J5"], ["J1", "J2", "J3", "J4"]] })), script: [endTurn(), after({ check: "hp", is: 70 }), endTurn(), after({ check: "hp", is: 66 })] },
    ],
    // Regression (2026-12-24): the answer said that nothing hits you before turn 2.
    pack: () => {
      const costs = cases.filter((c) => [2, 9].some((day) => {
        const s = buildRunExampleState(noir, starts(inCase(String(c.id), { act: c.act, day, deck: jabs(5), shuffles: [] }))).state;
        return s.screen.screen === "encounter" && taken(s, spendAction([])).run.hp < s.run.hp;
      }));
      const [both, hard] = ["The Powder Shed", "The Reading Room"];
      expect(costs.map((c) => c.name).sort()).toEqual(level.now === "hard" ? [both, hard] : [both]);
      expect(Object.values(QUESTIONS).flat().find((x) => x.id === "first-turn")!.a).toContain(`Only ${both} and, on Hard, ${hard} can take HP on turn 1.`);
    },
  },
  "justin-acts": {
    says: "no",
    shows: "A Mugger comes in on turn 1 and doesn't swing; he does as turn 2 ends.",
    plays: [{ setup: dawn, script: [play("Haymaker", "Pickpocket"), check({ check: "enemies", are: ["Mugger"] }), endTurn(), after({ check: "hp", is: 70 }), endTurn(), after({ check: "hp", is: 66 })] }],
  },
  "wave-early": {
    says: "fact",
    shows: "Fulton Street's Mugger is due on turn 2; the room cleared on turn 1 brings him then, and he doesn't act. Left alone, nobody is in before turn 2. Act 3's New Lamp emptied on turn 1, with both men lying there, stays empty on turn 2.",
    plays: [
      { setup: dawn, script: [play("Haymaker", "Pickpocket"), check({ check: "turn", is: 1 }, { check: "enemies", are: ["Mugger"] }), endTurn(), after({ check: "hp", is: 70 })] },
      { setup: dawn, script: [check({ check: "enemies", are: ["Pickpocket"] }), endTurn(), after({ check: "enemies", are: ["Pickpocket", "Mugger"] })] },
    ],
    pack: () => {
      const setup = inCase("the_lamplighters_round", { act: 3, relics: [relicId("brass_knuckles")], deck: [card("Bourbon", "bourbon"), ...[1, 2, 3, 4].map((n) => card(`B${n}`, "burned_bridges"))], shuffles: again(["Bourbon", "B1", "B2", "B3", "B4"]), enemies: { Lamplighter: 1, Guest: 2 } });
      const s = structuredClone(buildRunExampleState(noir, { ...setup }).state);
      const enc = (x: GameState) => {
        if (x.screen.screen !== "encounter") throw new Error("no fight on the screen");
        return x.screen.enc;
      };
      for (const e of enc(s).enemies) e.hp = 1;
      let t = s;
      for (const target of [1, 2]) t = taken(t, actions(t).find((a) => a.t === "play" && a.target === target)!);
      expect([enc(t).enemies.length, enc(t).down?.length, enc(t).waves.some((w) => w.came === 0)]).toEqual([0, 2, true]);
      t = taken(t, actions(t).find((a) => a.t === "endTurn")!);
      expect([enc(t).turn, enc(t).enemies.length]).toEqual([2, 0]);
    },
  },
  "flee-counts": {
    says: "yes",
    shows: "Under the viaduct two men run off as a step fills: the room counts as cleared, and the next wave is in at once.",
    plays: [
      {
        setup: viaduct,
        script: [check({ check: "enemies", are: ["Buzzard", "Kid"] }), endTurn("SweetTalk", "Shot"), after({ check: "enemies", are: ["Bull"] })],
      },
    ],
  },
  "hesitate-next": {
    says: "no",
    shows: "The Pickpocket's opening Jostle is bluffed away: on turn 2 he ducks, as he would have.",
    plays: [
      {
        setup: ninth([card("Bluff", "bluff"), ...jabs(8)]),
        script: [check({ check: "intent", actor: "Pickpocket", is: "Jostle 6" }), play("Bluff", "Pickpocket"), endTurn(), after({ check: "hp", is: 66 }), endTurn(), check({ check: "enemyBlock", enemy: "Pickpocket", is: 6 })],
      },
    ],
  },
  "rival-stop": {
    says: "yes",
    shows: "The butler fills a box every second turn; beaten on turn 3, the track stands where it was after turn 4.",
    plays: [
      {
        setup: study([card("Haymaker", "haymaker"), card("Jab", "jab"), ...["D1", "D2", "D3"].map((d) => card(d, "duck"))]),
        script: [endTurn(), endTurn(), after({ check: "meter", is: 1 }), play("Haymaker", "Butler"), play("Jab", "Butler"), check({ check: "enemies", are: ["Goon", "Second"] }), endTurn(), endTurn(), after({ check: "meter", is: 1 })],
      },
    ],
  },
  "rival-full": {
    says: "no",
    shows: "The butler left alone fills both boxes: the letter burns, and the case goes on into turn 5 and past it with the track full. Miss Toole's says the fight ends: it is over with no gold and no card, and the run is back at the map.",
    plays: [
      { setup: vera, script: [endTurn(), check({ check: "screen", is: "encounter" }), endTurn(), check({ check: "screen", is: "board" }, { check: "gold", is: 99 }, { check: "deck", size: 5 })] },
      {
        setup: study([card("Duck", "duck"), ...jabs(4)]),
        script: [endTurn(), endTurn(), endTurn(), endTurn(), after({ check: "meter", is: 2 }), check({ check: "screen", is: "encounter" }, { check: "turn", is: 5 })],
      },
    ],
  },
  "hp-back": {
    says: "fact",
    shows: "The coal cellar closed at 60 HP, the wine cellar at 40, and a rest at 40 HP and one a point under full: what each heals, never past full.",
    plays: [
      {
        setup: inCase("rats_in_the_coal_cellar_act1", { hp: 60, deck: [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), card("Duck", "duck"), card("Jab", "jab")], shuffles: [["Shot", "BrawlA", "BrawlB", "Duck", "Jab"]], enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6 } }),
        ...bothWays((d) => [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" }, { check: "hp", is: 60 + eco.healAfterCase[d] })]),
      },
      { setup: wine([...solved, ...jabs(3)], { hp: 40 }), ...bothWays((d) => [endTurn("CrossRef", "IndexCards"), check({ check: "hp", is: 40 + eco.healAfterCase[d] })]) },
      ...[40, eco.maxHp - 1].map((hp): Play => ({ setup: { difficulty: "regular", seed: 1, start: { at: "board", day: 6 }, hp, board: [open(MIDPOINT, 11)], offDutyLeft: 3 }, script: [act({ do: "rest" }), check({ check: "hp", is: Math.min(eco.maxHp, hp + REST_HP) })] })),
    ],
  },
  "off-twice": {
    says: "no",
    shows: "A rest on day 6, and on day 7 neither rest nor study.",
    plays: [{ setup: { difficulty: "regular", seed: 1, start: { at: "board", day: 6 }, hp: 40, board: [open(MIDPOINT, 11)], offDutyLeft: 3 }, script: [check({ check: "can", do: { do: "rest" }, is: true }), act({ do: "rest" }), check({ check: "day", is: 7 }, { check: "offDuty", is: 2 }, { check: "can", do: { do: "rest" }, is: false }, { check: "can", do: { do: "study" }, is: false })] }],
  },
  "sour-follow": {
    says: "yes",
    shows: "Big Sal's lead, last open on day 4, is back on day 5 for its days. His case soured asks for one more symbol on its biggest step and nowhere else, and has every wave with a turn a turn sooner.",
    plays: [
      { setup: { difficulty: "regular", seed: 1, start: { at: "morning", day: 5 }, board: [open(SAL, 4), open(MIDPOINT, 11)] }, ...bothWays((d) => [check({ check: "lead", lead: leadId(SAL), soured: true, lastDay: 5 + SOURED_FOR[d] - 1 }, { check: "can", do: { do: "follow", lead: leadId(SAL) }, is: true })]) },
    ],
    pack: () => {
      const at = (soured: boolean) => {
        const s = buildRunExampleState(noir, inCase("big_sals_back_office", { soured, deck: jabs(5), shuffles: [JS] })).state;
        if (s.screen.screen !== "encounter") throw new Error("no fight on the screen");
        const { progress, waves } = s.screen.enc;
        return { asks: progress.beats.flatMap((b) => b.steps).map((x) => most(x.def)), waves: waves.map((w) => w.due) };
      };
      const [fresh, sour] = [at(false), at(true)];
      const big = fresh.asks.indexOf(Math.max(...fresh.asks));
      expect(sour.asks).toEqual(fresh.asks.map((n, i) => (i === big ? n + 1 : n)));
      const sooner = fresh.waves.map((d) => (d === null ? null : typeof d === "number" ? Math.max(2, d - 1) : d.map((n) => Math.max(2, n - 1))));
      expect(sooner).not.toEqual(fresh.waves);
      expect(sour.waves).toEqual(sooner);
    },
  },
  "drunk-sober": {
    says: "fact",
    shows: "2 Drunk are gone at once with a Black Coffee; 4 are 2 after a Forty Winks spent, and 4 without it; each turn takes 1.",
    plays: [
      { setup: ninth([card("Gin", "bathtub_gin"), card("Coffee", "black_coffee"), ...jabs(3)]), script: [play("Gin"), check({ check: "drunk", is: 2 }), play("Coffee"), check({ check: "drunk", is: 0 })] },
      ...([["Winks"], []] as const).map((spent) => ({ setup: ninth([card("GinA", "bathtub_gin"), card("GinB", "bathtub_gin"), card("Winks", "forty_winks"), ...jabs(2)]), script: [play("GinA"), play("GinB"), endTurn(...spent), after({ check: "drunk", is: 4 - 2 * spent.length }), check({ check: "drunk", is: 3 - 2 * spent.length })] })),
    ],
  },
  "miss-why": {
    says: "fact",
    shows: "At 5 Drunk as turn 2 starts Needle Beer is marked to miss, though the drinks were a turn before; the chance starts at 3 and only grows.",
    plays: [afterDrinks(check({ check: "drunk", is: 4 }))],
    pack: () => {
      expect(tune.missByDrunk.slice(0, MISS_FROM).every((p) => p === 0)).toBe(true);
      expect(tune.missByDrunk.slice(MISS_FROM).every((p, i, all) => p > (i === 0 ? 0 : all[i - 1]! - 1))).toBe(true);
    },
  },
  "dead-why": {
    says: "fact",
    shows: "Case File has lost its symbols: it can't be spent and can be played. The chance is none below 4 Drunk.",
    plays: [afterDrinks(check({ check: "canSpend", card: "CaseFile", is: false }, { check: "canPlay", card: "CaseFile", is: true }))],
    pack: () => {
      expect(tune.deadByDrunk.slice(0, DEAD_FROM).every((p) => p === 0)).toBe(true);
      expect(tune.deadByDrunk[DEAD_FROM]).toBeGreaterThan(0);
    },
  },
  "spend-how": {
    says: "fact",
    shows: "A Jab spent puts its boot on the case as the turn ends; a Jab played puts nothing on it.",
    plays: [
      { setup: ninth(jabs(5)), script: [endTurn("J1"), after({ check: "case", steps: [[1, 2], [0, 5]] })] },
      { setup: ninth(jabs(5)), script: [play("J1", "Mugger"), endTurn(), after({ check: "case", steps: [[0, 2], [0, 5]] })] },
    ],
  },
  "step-why-not": {
    says: "fact",
    shows: "A Jab played puts nothing on. A Duck spent puts nothing on two steps that ask for other symbols, nor on the shut one that asks for its own. Smoking Gun has Both, so played it does.",
    plays: [
      { setup: ninth(jabs(5)), script: [play("J1", "Mugger"), endTurn(), after({ check: "case", steps: [[0, 2], [0, 5]] })] },
      { setup: room("duck"), script: [endTurn("First"), after({ check: "case", steps: [[0, 1], [0, 2], [0, 3]] })] },
      { setup: ninth([card("Gun", "smoking_gun"), ...jabs(4)]), script: [play("Gun", "Mugger"), endTurn(), after({ check: "case", steps: ["done", [0, 5]] })] },
    ],
  },
  "step-two": {
    says: "yes",
    shows: "Case File fills both circles of the notebook's step; Sucker Punch fills one circle on each of two steps.",
    plays: [
      { setup: room("case_file"), script: [endTurn("First"), after({ check: "case", steps: [[0, 1], "done", [0, 3]] })] },
      { setup: room("sucker_punch"), script: [endTurn("First"), after({ check: "case", steps: ["done", [1, 2], [0, 3]] })] },
    ],
  },
  "close-standing": {
    says: "fact",
    shows: "The wine cellar solved with everybody standing, and fought through: the same gold, and no bite. The crates off the Molly B closed on Hard cost the swings shown, and on Regular none of them.",
    plays: [
      { setup: wine([...solved, ...jabs(3)]), script: [check({ check: "enemies", are: ["R1", "R2", "R3", "Goon"] }), endTurn("CrossRef", "IndexCards"), check({ check: "ended", result: "victory", way: "cracked" }, { check: "hp", is: 70 }, { check: "gold", is: 119 })] },
      { setup: wine(brawl), script: [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" }, { check: "gold", is: 119 })] },
    ],
    pack: () => expect((["regular", "hard"] as const).map((level) => asItCloses("crates_off_the_molly_b", 2, level)).map((x) => [x.shown > 0, x.lost > 0])).toEqual([[true, false], [true, true]]),
  },
  "wild-extra": {
    says: "fact",
    shows: "Four symbols spent give Hunch's wild. Two Ducks that fit nothing give the Floor's. Some relics make a wild too.",
    plays: [
      { setup: ninth([card("Rough", "rough_up"), card("Gumshoe", "gumshoe"), card("Sweet", "sweet_talk"), card("Chaser", "chaser"), card("J1", "jab")]), script: [play("Chaser"), endTurn("Rough", "Gumshoe", "Sweet"), after({ check: "case", steps: ["done", [1 + tune.hunch.wilds, 5]] })] },
      { setup: ninth([card("D1", "duck"), card("D2", "duck"), ...jabs(3)]), script: [endTurn("D1", "D2"), after({ check: "case", steps: [[FLOOR, 2], [0, 5]] })] },
    ],
    pack: () => expect(terms.terms.find((t) => t.id === "wild")!.makes.filter((m) => m.kind === "trophy")).not.toEqual([]),
  },
  "need-everyone": {
    says: "no",
    shows: "The wine cellar's steps filled on turn 1 close it with everybody standing.",
    plays: [{ setup: wine([...solved, ...jabs(3)]), script: [check({ check: "enemies", are: ["R1", "R2", "R3", "Goon"] }), endTurn("CrossRef", "IndexCards"), check({ check: "ended", result: "victory", way: "cracked" })] }],
  },
  "dodge": {
    says: "no",
    shows: "A Duck's 5 Block takes 5 of the 10 coming; the Pickpocket beaten first lands none of his 6.",
    plays: [
      { setup: ninth([card("D1", "duck"), ...jabs(4)]), script: [play("D1"), endTurn(), after({ check: "hp", is: 65 })] },
      { setup: ninth([card("H", "burned_bridges"), ...jabs(4)]), script: [play("H", "Pickpocket"), endTurn(), after({ check: "hp", is: 66 })] },
    ],
  },
  "stop-attack": {
    says: "fact",
    shows: "The Pickpocket's 6 never lands once he is beaten, or bluffed. Miss Toole shows her price; paid, she fills no box.",
    plays: [
      { setup: ninth([card("H", "burned_bridges"), ...jabs(4)]), script: [play("H", "Pickpocket"), endTurn(), after({ check: "hp", is: 66 })] },
      { setup: ninth([card("Bluff", "bluff"), ...jabs(4)]), script: [play("Bluff", "Pickpocket"), endTurn(), after({ check: "hp", is: 66 })] },
    ],
    pack: () => {
      const s = stateAfter({ setup: vera, script: [endTurn()] });
      const pay = actions(s).find((a) => a.t === "answer")!;
      expect(pay).toBeDefined();
      const meter = (x: GameState) => (x.screen.screen === "encounter" ? x.screen.enc.progress.meter : null);
      const paid = taken(s, pay);
      expect(paid.run.gold).toBeLessThan(s.run.gold);
      const filled = meter(taken(paid, actions(paid).find((a) => a.t === "endTurn")!));
      expect(filled).not.toBeNull();
      expect(filled).toEqual(meter(s));
    },
  },
  "intent-more": {
    says: "fact",
    shows: "The Torpedo's 4×3 takes 12. The Mugger's friend shows 8, and two of them hit for 12: 12 go, and 2 more by Bleeding as the next turn starts. The heart said 14.",
    plays: [
      { setup: vera, ...bothWays((d) => [check({ check: "intent", actor: "Torpedo", is: `Spray: ${SPRAY[d]} damage 3 times and gains 1 Grit` }, { check: "incoming", is: 3 * SPRAY[d] }), endTurn(), after({ check: "hp", is: eco.maxHp - 3 * SPRAY[d] })]) },
      {
        setup: ninth(brawl, { shuffles: again(brawl.map((d) => d.label)), enemies: { ...FOES, Mack: 3, Second: 4 } }),
        script: [
          play("Shot"), play("BrawlA"), play("BrawlB"), endTurn(), play("Haymaker", "Mugger"), endTurn(), after({ check: "hp", is: 66 }),
          check({ check: "intent", actor: "Mack", is: "Razor: 8 damage and 2 Bleeding on you" }, { check: "incoming", is: 12 }), endTurn(), after({ check: "hp", is: 54 }), check({ check: "hp", is: 52 }),
        ],
      },
    ],
    // Regression (2026-12-24): the answer said that the number by the heart leaves Bleeding out.
    pack: () => {
      const s = stateAfter({ setup: ninth(brawl, { shuffles: again(brawl.map((d) => d.label)), enemies: { ...FOES, Mack: 3, Second: 4 } }), script: [play("Shot"), play("BrawlA"), play("BrawlB"), endTurn(), play("Haymaker", "Mugger"), endTurn()] });
      const { screen } = observe(noir, s);
      if (screen.view !== "encounter") throw new Error("no fight on the screen");
      expect(screen.incoming.lost).toBe(s.run.hp - taken(s, spendAction([])).run.hp);
      expect(screen.incoming.lost).toBe(screen.incoming.afterBlock + 2);
    },
  },
  "wave-when": {
    says: "fact",
    shows: "Ninth Street's next two are shown on turn 3 (on Hard 2) and are in as it ends, and nothing is shown the turn before. Fulton Street's Pickpocket beaten on turn 1 brings the next man then, and a step filled under the viaduct does too, with no sign before it.",
    plays: [
      {
        setup: ninth(jabs(5), { shuffles: again(JS), enemies: { ...FOES, Mack: 3, Second: 4 } }),
        ...bothWays((d) => [
          ...(d === "hard" ? [] : [endTurn()]), check({ check: "turn", is: d === "hard" ? 1 : 2 }, { check: "tell", is: null }),
          endTurn(), check({ check: "turn", is: d === "hard" ? 2 : 3 }, { check: "tell", is: "The collector and 1 Mugger come in" }, { check: "enemies", are: ["Mugger", "Pickpocket"] }),
          endTurn(), after({ check: "enemies", are: ["Mugger", "Pickpocket", "Mack", "Second"] }),
        ]),
      },
      { setup: dawn, script: [play("Haymaker", "Pickpocket"), check({ check: "turn", is: 1 }, { check: "enemies", are: ["Mugger"] })] },
      { setup: viaduct, script: [check({ check: "tell", is: null }, { check: "enemies", are: ["Buzzard", "Kid"] }), endTurn("SweetTalk", "Shot"), after({ check: "enemies", are: ["Bull"] })] },
    ],
  },
  "wave-end": {
    says: "fact",
    shows: "The wine cellar's room beaten closes it. Cable Street's last boy, beaten, is in again.",
    plays: [
      { setup: wine(brawl), script: [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" })] },
      { setup: bridges("the_school_on_cable_street", { Stanley: 1, Professor: 2, Boy: 3, Again: 4 }), script: [play("Bourbon"), play("B1", "Stanley"), play("B2", "Professor"), play("B3", "Professor"), check({ check: "enemies", are: ["Boy"] }), play("B4", "Boy"), check({ check: "enemies", are: ["Again"] }, { check: "screen", is: "encounter" })] },
    ],
    pack: () => {
      // "Most often": the hard cases with no wave behind the first have none to come back.
      const hard = cases.filter((c) => c.tier !== "normal");
      const none = hard.filter((c) => c.waves.length === 0);
      expect(none.length).toBeGreaterThan(0);
      expect(none.length).toBeLessThan(hard.length / 2);
    },
  },
  "flee-pay": {
    says: "no",
    shows: "Under the viaduct two men run off and the room counts as cleared, with no gold gained or lost. The Pickpocket beaten pays none either.",
    plays: [
      {
        setup: viaduct,
        script: [endTurn("SweetTalk", "Shot"), after({ check: "enemies", are: ["Bull"] }), check({ check: "gold", is: 99 })],
      },
      { setup: ninth([card("H", "burned_bridges"), ...jabs(4)]), script: [play("H", "Pickpocket"), check({ check: "enemies", are: ["Mugger"] }, { check: "gold", is: 99 })] },
    ],
  },
  "rival-what": {
    says: "fact",
    shows: "Every red track of the pack does one of the four, and each of the four is some track's: an enemy, a bigger step, a note in the casebook, the fight over with no pay.",
    plays: [{ setup: vera, script: [endTurn(), after({ check: "meter", is: 2 }), endTurn(), check({ check: "screen", is: "board" }, { check: "gold", is: 99 })] }],
    pack: () => {
      const tracks = cases.filter((c) => c.rival !== null && c.rival.result.length > 0);
      const kinds = tracks.map((c) => ["summon", "rewriteStep", "setFlag", "getOut"].filter((op) => said(c.rival!.result, op)));
      expect(kinds.filter((k) => k.length === 0)).toEqual([]);
      expect(new Set(kinds.flat()).size).toBe(4);
      expect(tracks.filter((c) => c.rival!.result.some((op) => !["summon", "rewriteStep", "setFlag", "getOut"].includes(op.op))).map((c) => c.id)).toEqual([]);
      for (const c of tracks) for (const op of c.rival!.result) if (op.op === "rewriteStep" && op.step.step === "key" && "goals" in op.to) {
        const { key } = op.step;
        expect(most(op.to), `${c.id} asks for more`).toBeGreaterThan(most(stepsOf(c).find((s) => s.key === key)!));
      }
    },
  },
  "off-locked": {
    says: "fact",
    shows: "On day 6 all three are open. They are shut before the act's first lead, the day after a day off, with none left, and on day 11 with the act's big lead still to follow.",
    plays: [
      { setup: board({}), script: daysOff(true) },
      { setup: board({ actLog: { followed: 0, lastOffDuty: 0 } }), script: daysOff(false) },
      { setup: board({ actLog: { followed: 1, lastOffDuty: 5 } }), script: daysOff(false) },
      { setup: board({ offDutyLeft: 0 }), script: daysOff(false) },
      { setup: board({ start: { at: "board", day: 11 } }), script: daysOff(false) },
    ],
  },
  "boss-heal": {
    says: "yes",
    shows: "The Ledger Cage closed at 17 HP on Regular: 22 as it pays, and 70 when Act 2 starts. The Ragman's Loft closed at 30 on both: Act 2 starts at 70, and on Hard with 90% of what was lost given back.",
    plays: [{ ...bossRun, regularOnly: true }],
    pack: () => {
      const paid = 30 + eco.healAfterCase[level.now];
      expect(afterTheLoft(30).run).toMatchObject({ act: 2, hp: paid + Math.floor(((eco.maxHp - paid) * eco.bossHealMissing[level.now]) / 10_000) });
      expect(eco.bossHealMissing.regular).toBe(10000);
      expect(noir.content.acts.length).toBe(3);
    },
  },
  "bruise-gone": {
    says: "fact",
    shows: "A Bruise in the deck as the wine cellar closes is not in the deck after it, and the other four cards are.",
    plays: [{ setup: wine([...solved, card("Bruise", "bruise"), ...jabs(2)]), script: [check({ check: "deck", size: 5 }), endTurn("CrossRef", "IndexCards"), check({ check: "ended", result: "victory" }, { check: "card", card: "Bruise", inDeck: false }, { check: "deck", size: 4 })] }],
  },
  "shop-sell": {
    says: "no",
    shows: "Nothing that can be done in the shop, with a relic and a deck to sell, gives gold. A removal takes a card out and costs gold.",
    plays: [{ setup: board({ gold: 300, relics: [relicId("brass_knuckles")] }), script: [act({ do: "fence" }), act({ do: "removeCard", card: "Jab1" }), check({ check: "gold", is: 300 - eco.removal.base }, { check: "card", card: "Jab1", inDeck: false })] }],
    pack: () => {
      const s = stateAfter({ setup: board({ gold: 300, relics: [relicId("brass_knuckles")] }), script: [act({ do: "fence" })] });
      const all = actions(s);
      expect(all.length).toBeGreaterThan(5);
      expect(all.filter((a) => taken(s, a).run.gold > s.run.gold)).toEqual([]);
    },
  },
  "hard-what": {
    says: "fact",
    shows: "The same cases on both: the Ragman's HP, the turn the next two are shown, a lead's last day, what a case heals, the Hangover in a new deck, and a Torpedo's hits and what the steps ask in Act 2. Over the whole pack: every man of a hard case and every boss has more HP, by a tenth in Act 1 and most by more after it; in Act 2 whoever is in an ordinary case has the same; nobody hits harder and no step asks for more in Act 1, and from Act 2 on most do.",
    plays: [
      ...(["regular", "hard"] as const).flatMap((difficulty): Play[] => {
        const hard = difficulty === "hard";
        const both: readonly Play[] = [
          { setup: inCase("the_ledger_cage", { difficulty, day: 12, deck: jabs(5), shuffles: [JS], enemies: { Debtor: 1, Ragman: 2 } }), script: [check({ check: "enemyHp", enemy: "Ragman", is: hard ? 264 : 240 })] },
          { setup: ninth(jabs(5), { difficulty, shuffles: again(JS), enemies: { ...FOES, Mack: 3, Second: 4 } }), script: [endTurn(), check({ check: "tell", is: hard ? "The collector and 1 Mugger come in" : null })] },
          { setup: { difficulty, seed: 6, start: { at: "morning", day: 2 } }, script: [check({ check: "lead", lead: leadId("a1_8_sorkin_writes_everything_down"), lastDay: hard ? 4 : 5 }, { check: "deck", size: hard ? 11 : 10 })] },
          { setup: wine([...solved, ...jabs(3)], { difficulty, hp: 40 }), script: [endTurn("CrossRef", "IndexCards"), check({ check: "hp", is: 40 + eco.healAfterCase[difficulty] })] },
          { setup: { ...vera, difficulty }, script: [check({ check: "intent", actor: "Torpedo", is: `Spray: ${SPRAY[difficulty]} damage 3 times and gains 1 Grit` }, { check: "case", steps: [[0, hard ? 5 : 3], "open", "open"] })] },
        ];
        return both.map((p) => (hard ? p : { ...p, regularOnly: true }));
      }),
    ],
    pack: () => {
      expect(eco.healAfterCase.hard).toBeLessThan(eco.healAfterCase.regular);
      expect(eco.bossHealMissing.hard).toBeLessThan(eco.bossHealMissing.regular);
      expect(eco.hard.elites).toBeGreaterThan(2);
      // The first hard case of an act: on Hard it stays past its last day, and there is a day with no other way on.
      for (const difficulty of ["regular", "hard"] as const) {
        const act = dealtAct(noir.content.acts[0]!, newRun(noir, { seed: seed(1), difficulty }).run), first = String(act.elites[0]);
        const on = [3, 4, 5, 6, 7, 8, 9, 10].map((day) => buildRunExampleState(noir, { difficulty, seed: 1, start: { at: "board", day }, board: [open(first, 11), open("a1_7_tar_street", 11)] }).state);
        const only = on.filter((s) => legalActions(noir, s).every(({ action }) => action.t !== "offDuty" && (action.t !== "follow" || String(action.lead) === first)));
        const { screen } = observe(noir, on[0]!);
        if (screen.view !== "board") throw new Error("no map");
        expect([only.length > 0, screen.leads.find((l) => String(l.lead) === first)!.cold === "never goes cold"], difficulty).toEqual(difficulty === "hard" ? [true, true] : [false, false]);
      }
      const men = cases.flatMap((c) => [...enemiesOfCase(noir.content, c)].map((id) => {
        const e = noir.content.enemies[id]!, hp = (difficulty: Difficulty): number => enemyMaxHp(noir, { difficulty, day: c.act === 1 ? 1 : 2 }, e, c);
        const hits = (effect: unknown): number[] => [...JSON.stringify(effect).matchAll(/"op":"attack","amount":(\d+)/g)].map((m) => Number(m[1]));
        return { act: c.act, tier: c.tier, own: e.role === "elite" || e.role === "boss", more: hp("hard") / hp("regular"), hits: e.pattern.actions.map((a) => [hits(a.effect), hits(a.hardEffect ?? a.effect)] as const).filter(([x]) => x.length > 0) };
      }));
      const most = <T,>(xs: readonly T[], is: (x: T) => boolean, share = 0.5): void => expect(xs.filter(is).length / xs.length).toBeGreaterThan(share);
      const his = men.filter((m) => m.own);
      expect(his.filter((m) => m.more <= 1)).toEqual([]);
      const tenth = 1 + Number.parseInt(HARD_HP, 10) / 100;
      // Rounded, so that a man of 8 has 9.
      expect(his.filter((m) => m.act === 1 && (m.more < tenth - 0.02 || m.more > tenth + 0.1))).toEqual([]);
      most(his.filter((m) => m.act > 1), (m) => m.more > tenth + 0.01);
      expect(men.filter((m) => !m.own && m.act === 1 && m.more !== 1)).toEqual([]);
      for (const act of [2, 3]) most(men.filter((m) => m.act === act), (m) => m.more > 1, 0.85);
      const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
      expect(men.filter((m) => m.act === 1).flatMap((m) => m.hits).filter(([a, b]) => sum(a) !== sum(b))).toEqual([]);
      most(men.filter((m) => m.act > 1).flatMap((m) => m.hits), ([a, b]) => sum(b) > sum(a), 0.8);
      const asked = (late: boolean) => cases.filter((c) => c.act > 1 === late).flatMap(stepsOf).flatMap((x) => x.goals).filter((g) => g.goal === "symbols");
      expect(asked(false).filter((g) => (g.hardCount ?? g.count) !== g.count)).toEqual([]);
      most(asked(true), (g) => (g.hardCount ?? g.count) > g.count);
    },
  },
};

const FILES: readonly Proofs[] = [RULES, FIRST, TOGETHER, AGAINST];
const PROOFS: Proofs = Object.assign({}, ...FILES);
/** The questions the client proves, read from its tests by the name each is proved under. */
const IN_CLIENT = ["wiki-signs", "wiki-undo"].flatMap((f) => [...readFileSync(new URL(`../../../packages/client/test/shared/${f}.test.ts`, import.meta.url), "utf8").matchAll(/\bproves\("([\w-]+)"/g)].map((m) => m[1]!));
const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) && !/^Not\b/.test(a) ? "no" : "fact");

describe("the questions the wiki answers, each answer played", () => {
  it("each question has one id and one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    const proved = [...FILES.flatMap((f) => Object.keys(f)), ...IN_CLIENT];
    expect(proved.filter((id, i) => proved.indexOf(id) !== i), "proved twice").toEqual([]);
    expect(ids.filter((id) => !proved.includes(id)), "questions with no proof").toEqual([]);
    expect(proved.filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      expect(proof.plays.length > 0 || proof.pack !== undefined, "it plays something").toBe(true);
      // On both: an answer that held on Regular alone was wrong for whoever plays Hard (2026-12-24: seven of them were).
      for (const on of ["regular", "hard"] as const) playedOn(on, () => {
        proof.pack?.();
        for (const p of proof.plays.filter((x) => (x.setup.difficulty === "hard" ? on === "hard" : on === "regular" || x.regularOnly !== true))) {
          const script = on === "hard" ? (p.hard ?? p.script) : p.script;
          expect(script.some((x) => "expect" in x || "afterEnemyTurn" in x), "it checks something").toBe(true);
          const ran = runRunExample(noir, { kind: "run", id, title: q, teaches: [], setup: { ...p.setup, difficulty: on }, script });
          expect(ran.failures, `on ${on}`).toEqual([]);
          if (p.saved !== undefined) {
            const { screen } = ran.trace.at(-1)!.after;
            expect(screen.screen === "encounter" ? screen.enc.progress.held.symbols : null, "saved for the next steps").toEqual(p.saved);
          }
        }
      });
    });
  }
});
