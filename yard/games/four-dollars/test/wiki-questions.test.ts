// Every answer the game's wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a
// proof of no question fails, and an answer the engine belies fails by the question's own words. A proof is a case of the
// pack through the real `step`, written in the words of the wiki's own examples (packages/wiki/src/examples/dsl.ts), and
// shows what makes its answer true, the contrast included: one that would pass were the answer wrong proves nothing. What
// an answer says of every case, enemy or relic is read from the whole pack (`pack`). A question about a sign on the
// screen or about the save is proved in the client instead (packages/client/test/shared/wiki-signs.test.ts), by its id.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Action, BoardLead, CaseDef, CaseStepDef, GameState, RunExample } from "../../../packages/core/src/index.ts";
import { actionId, dealtAct, leadId, legalActions, newRun, relicId, runRunExample, seed, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import type { InCase } from "../../../packages/wiki/src/examples/dsl.ts";
import { act, after, card, endTurn, expect as check, inCase, play } from "../../../packages/wiki/src/examples/dsl.ts";
import { boss as bossRun } from "../../../packages/wiki/src/examples/run.ts";
import { DEAD_FROM, MISS_FROM, REST_HP, SOUR_DAYS, eco, floor, tune } from "../wiki/numbers.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { terms } from "../wiki/terms.ts";

/** `saved`: the symbols the case holds for the next steps once the script has run (rule 28), which no check of an example reads. */
type Play = Pick<RunExample, "setup" | "script"> & { readonly saved?: readonly string[] };
/** `says`: the way the answer goes, held against its own first word, so an answer turned round fails until its proof is looked at again. */
type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly plays: readonly Play[]; readonly pack?: () => void };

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
const punches = [1, 2, 3, 4, 5].map((turn) => ({ actor: "Goon", turn, action: actionId("punch") }));

const JS = ["J1", "J2", "J3", "J4", "J5"];
/** The same five cards every turn. */
const again = (order: readonly string[], turns = 4) => Array.from({ length: turns }, () => order);
/** Three rats in the wine cellar, and three more behind them. */
const wine = (deck: InCase["deck"], more: Partial<InCase> = {}): Play["setup"] => inCase("wine_cellar", { day: 5, deck, shuffles: [deck.map((d) => d.label)], enemies: { R1: 1, R2: 2, R3: 3 }, ...more });
const solved = [card("CrossRef", "cross_reference"), card("IndexCards", "index_cards")];
/** A room with three steps, the last shut until the first two fill. */
const room = (first: string): Play["setup"] => inCase("somebodys_been_in_her_room", { deck: [card("First", first), ...jabs(4)], shuffles: [["First", "J1", "J2", "J3", "J4"]], enemies: { Ragpicker: 1 } });
const brawl = [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), card("Haymaker", "haymaker", true), card("J1", "jab")];
/** A morning's map with the act's big lead on it, and what the run has done so far. */
const board = (more: Partial<RunExample["setup"]>): Play["setup"] => ({ difficulty: "regular", seed: 1, start: { at: "board", day: 6 }, hp: 40, board: [open(MIDPOINT, 11)], offDutyLeft: 3, ...more });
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

const PROOFS: Readonly<Record<string, Proof>> = {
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
    shows: "On Ninth Street nothing of two cards that don't fit is there a turn later. On the Roofs, with only the Ragman left to beat, a lens and a key are saved for the last steps.",
    plays: [
      { setup: ninth([card("D1", "duck"), card("CrossRef", "cross_reference"), ...jabs(3)], { shuffles: [["D1", "CrossRef", "J1", "J2", "J3"], ["D1", "CrossRef", "J1", "J2", "J3"]] }), script: [endTurn("D1", "CrossRef"), after({ check: "case", steps: [[1, 2], [0, 5]] }), endTurn(), after({ check: "case", steps: [[1, 2], [0, 5]] })], saved: [] },
      {
        setup: inCase("the_roofs", {
          relics: [relicId("skeleton_key")],
          deck: [card("J0", "jab"), card("D1", "duck"), card("D2", "duck"), card("D3", "duck"), card("BluffA", "bluff"), card("BluffB", "bluff"), card("Sweet", "sweet_talk"), ...jabs(3), card("Snoop", "snoop"), card("D4", "duck"), card("J4", "jab"), card("J5", "jab"), card("J6", "jab")],
          shuffles: [["J0", "D1", "D2", "D3", "BluffA", "BluffB", "Sweet", "J1", "J2", "J3", "Snoop", "D4", "J4", "J5", "J6"]],
          enemies: { DebtorA: 1, DebtorB: 2, Ragman: 3 },
          day: 12,
        }),
        script: [endTurn("D1", "D2", "D3", "BluffA"), check({ check: "case", steps: ["done", [2, 5], "open", [0, 2], [0, 2]] }), endTurn("BluffB", "Sweet"), check({ check: "case", steps: ["done", "done", "open", [0, 2], [0, 2]] }), endTurn("Snoop", "D4"), after({ check: "case", steps: ["done", "done", "open", [0, 2], [0, 2]] })],
        saved: ["lens", "key"],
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
    shows: "The butler's lamps rewrite the study's search with 2 already on it.",
    plays: [
      {
        setup: inCase("ashworth_study", { deck: [card("Snoop", "snoop"), card("Duck", "duck"), ...jabs(3)], shuffles: [["Snoop", "Duck", "J1", "J2", "J3"], ["Snoop", "Duck", "J1", "J2", "J3"]], picks: punches, enemies: { Butler: 1, Goon: 2 } }),
        script: [endTurn("Snoop", "Duck"), after({ check: "case", steps: [[2, 4], [0, 2]] }), check({ check: "intent", actor: "Butler", is: 'Turn Down the Lamps: Advance 1 and "Search the study" now asks 4 of lens' }), endTurn(), after({ check: "case", steps: [[2, 4], [0, 2]] })],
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
    says: "no",
    shows: "A book on the water tower goes to the case; with the notebook pressed first it goes there.",
    plays: [false, true].map((first) => ({
      setup: inCase("chalk_on_the_water_tower", { deck: [card("CaseFile", "case_file"), card("CrossRef", "cross_reference"), ...jabs(3)], shuffles: [["CaseFile", "CrossRef", "J1", "J2", "J3"]], enemies: { Bull: 1, Ragpicker: 2 } }),
      script: [act({ do: "endTurn", spend: ["CaseFile"], optionalFirst: first }), after({ check: "case", steps: [[first ? 1 : 2, 4], [0, 3]] }), check({ check: "optional", is: first ? "done" : [0, 1] })],
    })),
  },
  "passed-pay": {
    says: "no",
    shows: "The coal cellar fought through with both steps empty pays an ordinary case's gold (20 on this seed, as the steps filled would), 5 HP and a card.",
    plays: [
      {
        setup: inCase("rats_in_the_coal_cellar_act1", { hp: 60, deck: [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), card("Duck", "duck"), card("Jab", "jab")], shuffles: [["Shot", "BrawlA", "BrawlB", "Duck", "Jab"]], enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6 } }),
        script: [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" }, { check: "hp", is: 60 + eco.healAfterCase.regular }, { check: "gold", is: 99 + 20 }, { check: "offer", cards: eco.offerSize })],
      },
    ],
  },
  "passed-elite": {
    says: "fact",
    shows: "Big Sal's collector beaten twice: the last wave is in again at once each time, and the case is still open.",
    plays: [
      {
        setup: inCase("big_sals_back_office", {
          relics: [relicId("brass_knuckles")],
          deck: [card("Bourbon", "bourbon"), ...[1, 2, 3, 4].map((n) => card(`B${n}`, "burned_bridges"))],
          shuffles: [["Bourbon", "B1", "B2", "B3", "B4"]],
          enemies: { Goon: 1, Sal: 2, Collector: 3, Again: 4, Third: 5 },
        }),
        script: [play("Bourbon"), play("B1", "Goon"), play("B2", "Sal"), play("B3", "Collector"), check({ check: "enemies", are: ["Again"] }), play("B4", "Again"), check({ check: "enemies", are: ["Third"] }, { check: "screen", is: "encounter" })],
      },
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
    shows: "Filing System in play in the wine cellar; on the water tower nothing is in play and it is a card to draw.",
    plays: [
      {
        setup: { ...inCase("wine_cellar", { day: 5, deck: [card("Filing", "filing_system"), card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"), card("Jab", "jab"), card("Duck", "duck")], shuffles: [["Filing", "CrossRef", "IndexCards", "Jab", "Duck"]], enemies: { R1: 1, R2: 2, R3: 3 } }), board: [open("a1_3_chalk_on_the_water_tower", 8)] },
        script: [play("Filing"), check({ check: "pile", pile: "habits", is: ["Filing"] }), endTurn("CrossRef", "IndexCards"), act({ do: "skipCard" }), act({ do: "follow", lead: leadId("a1_3_chalk_on_the_water_tower") }), check({ check: "pile", pile: "habits", is: [] }, { check: "card", card: "Filing", inDeck: true }, { check: "canPlay", card: "Filing", is: true })],
      },
    ],
  },
  "energy-save": { says: "no", shows: "A turn ended with all its energy left starts the next with the same.", plays: [{ setup: ninth([...jabs(5)], { shuffles: [["J1", "J2", "J3", "J4", "J5"], ["J1", "J2", "J3", "J4", "J5"]] }), script: [check({ check: "energy", is: eco.energy }), endTurn(), check({ check: "turn", is: 2 }, { check: "energy", is: eco.energy })] }] },
  "block-fire": {
    says: "yes",
    shows: "Tar Street's smoke is 6: two Ducks' Block takes it all, one Duck's 5 all but 1.",
    plays: [[70, "D1", "D2"], [69, "D1"], [64]].map(([hp, ...ducks]) => ({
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
    shows: "On Ninth Street nobody lands a blow as turn 1 ends, and the Mugger and the Pickpocket land 10 as turn 2 does. On Tar Street the smoke waits the same turn.",
    plays: [
      { setup: starts(ninth([...jabs(5)], { shuffles: [["J1", "J2", "J3", "J4", "J5"], ["J1", "J2", "J3", "J4", "J5"]] })), script: [endTurn(), after({ check: "hp", is: 70 }), endTurn(), after({ check: "hp", is: 60 })] },
      { setup: starts(inCase("smoke_over_tar_street", { deck: jabs(5), shuffles: [["J1", "J2", "J3", "J4", "J5"], ["J1", "J2", "J3", "J4", "J5"]] })), script: [endTurn(), after({ check: "hp", is: 70 }), endTurn(), after({ check: "hp", is: 64 })] },
    ],
  },
  "justin-acts": {
    says: "no",
    shows: "Three rats come in on turn 1 and none bites; they bite for 3 each as turn 2 ends.",
    plays: [
      {
        setup: inCase("rats_in_the_coal_cellar_act1", { hp: 60, deck: [card("BrawlA", "bar_brawl"), card("Duck", "duck"), ...jabs(3)], shuffles: [["BrawlA", "Duck", "J1", "J2", "J3"], ["Duck", "J1", "J2", "J3", "BrawlA"]], enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6, R7: 7 } }),
        script: [play("BrawlA"), check({ check: "enemies", are: ["R4", "R5", "R6"] }), endTurn(), after({ check: "hp", is: 60 }, { check: "enemies", are: ["R4", "R5", "R6", "R7"] }), endTurn(), after({ check: "hp", is: 48 })],
      },
    ],
  },
  "wave-early": {
    says: "fact",
    shows: "The coal cellar's last wave is due on turn 4 or 5; the room cleared on turn 1 brings it then, and it doesn't act.",
    plays: [
      {
        setup: inCase("rats_in_the_coal_cellar_act1", { deck: [card("BrawlA", "bar_brawl"), card("Duck", "duck"), ...jabs(3)], shuffles: [["BrawlA", "Duck", "J1", "J2", "J3"]], enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6 } }),
        script: [play("BrawlA"), check({ check: "turn", is: 1 }, { check: "enemies", are: ["R4", "R5", "R6"] }), endTurn(), after({ check: "hp", is: 70 })],
      },
    ],
  },
  "flee-counts": {
    says: "yes",
    shows: "Under the viaduct two men run off as a step fills: the room counts as cleared, and the next wave is in at once.",
    plays: [
      {
        setup: inCase("the_jungle_under_the_viaduct", { deck: [card("SweetTalk", "sweet_talk"), card("Shot", "shot_of_rye"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck")], shuffles: [["SweetTalk", "Shot", "CaseFile", "Snoop", "Duck"]], coins: [{ wave: 3, later: true }], enemies: { Buzzard: 1, Kid: 2, Bull: 3 } }),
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
    shows: "The butler fills a box a turn; beaten on turn 2, the track stands where it was.",
    plays: [
      {
        setup: inCase("ashworth_study", { deck: [card("Haymaker", "haymaker"), card("Jab", "jab"), ...["D1", "D2", "D3"].map((d) => card(d, "duck"))], shuffles: [1, 2, 3].map(() => ["Haymaker", "Jab", "D1", "D2", "D3"]), picks: punches, enemies: { Butler: 1, Goon: 2 } }),
        script: [endTurn(), after({ check: "meter", is: 1 }), play("Haymaker", "Butler"), play("Jab", "Butler"), check({ check: "enemies", are: ["Goon"] }), endTurn(), after({ check: "meter", is: 1 })],
      },
    ],
  },
  "rival-full": {
    says: "no",
    shows: "The butler left alone fills all four: the letter burns, and the case goes on into turn 5 and past it with the track full. Miss Toole's says the fight ends: it is over with no gold and no card, and the run is back at the map.",
    plays: [
      { setup: vera, script: [endTurn(), check({ check: "screen", is: "encounter" }), endTurn(), check({ check: "screen", is: "board" }, { check: "gold", is: 99 }, { check: "deck", size: 5 })] },
      {
        setup: inCase("ashworth_study", { deck: [card("Duck", "duck"), ...jabs(4)], shuffles: [1, 2, 3, 4, 5].map(() => ["Duck", "J1", "J2", "J3", "J4"]), picks: punches, enemies: { Butler: 1, Goon: 2 } }),
        script: [endTurn(), endTurn(), endTurn(), endTurn(), after({ check: "meter", is: 4 }), check({ check: "screen", is: "encounter" }, { check: "turn", is: 5 })],
      },
    ],
  },
  "hp-back": {
    says: "fact",
    shows: "The coal cellar closed at 60 HP, and a rest at 40 HP and one a point under full: what each heals, never past full.",
    plays: [
      {
        setup: inCase("rats_in_the_coal_cellar_act1", { hp: 60, deck: [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), card("Duck", "duck"), card("Jab", "jab")], shuffles: [["Shot", "BrawlA", "BrawlB", "Duck", "Jab"]], enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6 } }),
        script: [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" }, { check: "hp", is: 60 + eco.healAfterCase.regular })],
      },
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
    shows: "Big Sal's lead, last open on day 4, is back on day 5 for its days, asks for one more, and closed pays no card.",
    plays: [
      { setup: { difficulty: "regular", seed: 1, start: { at: "morning", day: 5 }, board: [open(SAL, 4), open(MIDPOINT, 11)] }, script: [check({ check: "lead", lead: leadId(SAL), soured: true, lastDay: 5 + SOUR_DAYS - 1 }, { check: "can", do: { do: "follow", lead: leadId(SAL) }, is: true })] },
    ],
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
    shows: "The wine cellar solved with three rats standing, and fought through: the same gold, and no bite.",
    plays: [
      { setup: wine([...solved, ...jabs(3)]), script: [check({ check: "enemies", are: ["R1", "R2", "R3"] }), endTurn("CrossRef", "IndexCards"), check({ check: "ended", result: "victory", way: "cracked" }, { check: "hp", is: 70 }, { check: "gold", is: 119 })] },
      { setup: wine(brawl), script: [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" }, { check: "gold", is: 119 })] },
    ],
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
    shows: "The wine cellar's steps filled on turn 1 close it with all three rats standing.",
    plays: [{ setup: wine([...solved, ...jabs(3)]), script: [check({ check: "enemies", are: ["R1", "R2", "R3"] }), endTurn("CrossRef", "IndexCards"), check({ check: "ended", result: "victory", way: "cracked" })] }],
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
    shows: "The Torpedo's 4×3 takes 12. The Mugger's friend shows 8 and the heart 12, for two of them hit: 12 go, and 2 more by Bleeding as the next turn starts.",
    plays: [
      { setup: vera, script: [check({ check: "intent", actor: "Torpedo", is: "Spray: 4 damage 3 times and gains 1 Grit" }, { check: "incoming", is: 12 }), endTurn(), after({ check: "hp", is: 58 })] },
      {
        setup: ninth(brawl, { shuffles: again(brawl.map((d) => d.label)), enemies: { ...FOES, Mack: 3, Second: 4 } }),
        script: [
          play("Shot"), play("BrawlA"), play("BrawlB"), endTurn(), play("Haymaker", "Mugger"), endTurn(), after({ check: "hp", is: 66 }),
          check({ check: "intent", actor: "Mack", is: "Razor: 8 damage and 2 Bleeding on you" }, { check: "incoming", is: 12 }), endTurn(), after({ check: "hp", is: 54 }), check({ check: "hp", is: 52 }),
        ],
      },
    ],
  },
  "wave-when": {
    says: "fact",
    shows: "Ninth Street's next two are shown on turn 3 and are in as it ends, and nothing is shown on turn 2. The wine cellar's first room cleared on turn 1 brings them then.",
    plays: [
      {
        setup: ninth(jabs(5), { shuffles: again(JS), enemies: { ...FOES, Mack: 3, Second: 4 } }),
        script: [
          endTurn(), check({ check: "turn", is: 2 }, { check: "tell", is: null }), endTurn(), check({ check: "turn", is: 3 }, { check: "tell", is: "1 Mack and 1 Mugger come in" }, { check: "enemies", are: ["Mugger", "Pickpocket"] }),
          endTurn(), after({ check: "enemies", are: ["Mugger", "Pickpocket", "Mack", "Second"] }),
        ],
      },
      { setup: wine(brawl, { enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6 } }), script: [play("Shot"), play("BrawlA"), check({ check: "turn", is: 1 }, { check: "enemies", are: ["R4", "R5", "R6"] })] },
    ],
  },
  "wave-end": {
    says: "fact",
    shows: "The wine cellar's two waves beaten close it. Big Sal's last wave, beaten, is in again.",
    plays: [
      { setup: wine(brawl), script: [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" })] },
      {
        setup: inCase("big_sals_back_office", {
          relics: [relicId("brass_knuckles")],
          deck: [card("Bourbon", "bourbon"), ...[1, 2, 3, 4].map((n) => card(`B${n}`, "burned_bridges"))],
          shuffles: [["Bourbon", "B1", "B2", "B3", "B4"]],
          enemies: { Goon: 1, Sal: 2, Collector: 3, Again: 4 },
        }),
        script: [play("Bourbon"), play("B1", "Goon"), play("B2", "Sal"), play("B3", "Collector"), check({ check: "enemies", are: ["Again"] }, { check: "screen", is: "encounter" })],
      },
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
        setup: inCase("the_jungle_under_the_viaduct", { deck: [card("SweetTalk", "sweet_talk"), card("Shot", "shot_of_rye"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck")], shuffles: [["SweetTalk", "Shot", "CaseFile", "Snoop", "Duck"]], coins: [{ wave: 3, later: true }], enemies: { Buzzard: 1, Kid: 2, Bull: 3 } }),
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
  "boss-how": {
    says: "fact",
    shows: "The Ledger Cage: the Ragman at 0 HP with a step empty and the case is open; the last step filled and it closes. Every boss case has a step that needs him down, and asks for symbols.",
    plays: [bossRun],
    pack: () => {
      const bosses = cases.filter((c) => c.tier === "boss");
      expect(bosses.length).toBeGreaterThan(0);
      const goals = (c: CaseDef, goal: "symbols" | "defeat"): boolean => stepsOf(c).some((s) => s.goals.some((g) => g.goal === goal));
      expect(bosses.filter((c) => !goals(c, "defeat") || !goals(c, "symbols")).map((c) => c.id)).toEqual([]);
    },
  },
  "boss-heal": {
    says: "yes",
    shows: "The Ledger Cage closed at 17 HP: 22 as it pays, and 70 when Act 2 starts. On Hard it is a share of what is lost.",
    plays: [bossRun],
    pack: () => {
      expect(eco.bossHealMissing.regular).toBe(10000);
      expect(eco.bossHealMissing.hard).toBeLessThan(10000);
      expect(noir.content.acts.length).toBe(3);
    },
  },
  "ragman-how": {
    says: "fact",
    shows: "The Ragman falls with a step still empty, and the case closes only when that is filled. Every case of his has a step for him and steps for symbols.",
    plays: [bossRun],
    pack: () => {
      const his = cases.filter((c) => c.tier === "boss" && stepsOf(c).some((s) => s.goals.some((g) => g.goal === "defeat" && String(g.enemy) === "ragman")));
      expect(his.length).toBeGreaterThan(0);
      expect(his.filter((c) => !asks(c, "defeat") || !asks(c, "symbols")).map((c) => c.id)).toEqual([]);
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
    shows: "The same cases on both: the Ragman's HP, the turn the rats are shown, a lead's last day, what a case heals, and the Hangover in a new deck.",
    plays: [
      ...(["regular", "hard"] as const).flatMap((difficulty): Play[] => {
        const hard = difficulty === "hard";
        return [
          { setup: inCase("the_ledger_cage", { difficulty, day: 12, deck: jabs(5), shuffles: [JS], enemies: { Debtor: 1, Ragman: 2 } }), script: [check({ check: "enemyHp", enemy: "Ragman", is: hard ? 242 : 220 })] },
          { setup: inCase("rats_in_the_coal_cellar_act1", { difficulty, deck: jabs(5), shuffles: again(JS), coins: [{ wave: 1, later: false }, { wave: 2, later: false }], enemies: { R1: 1, R2: 2, R3: 3 } }), script: [endTurn(), check({ check: "tell", is: hard ? "3 Sewer Rats come in, up to 4 Sewer Rats on the board" : null })] },
          { setup: { difficulty, seed: 6, start: { at: "morning", day: 2 } }, script: [check({ check: "lead", lead: leadId("a1_8_sorkin_writes_everything_down"), lastDay: hard ? 4 : 5 }, { check: "deck", size: hard ? 11 : 10 })] },
          { setup: wine([...solved, ...jabs(3)], { difficulty, hp: 40 }), script: [endTurn("CrossRef", "IndexCards"), check({ check: "hp", is: 40 + eco.healAfterCase[difficulty] })] },
        ];
      }),
    ],
    pack: () => {
      expect(eco.healAfterCase.hard).toBeLessThan(eco.healAfterCase.regular);
      expect(eco.bossHealMissing.hard).toBeLessThan(eco.bossHealMissing.regular);
      expect(eco.hard.elites).toBeGreaterThan(2);
    },
  },
};

/** The questions the client proves, read from its test by the name each is proved under. */
const IN_CLIENT = [...readFileSync(new URL("../../../packages/client/test/shared/wiki-signs.test.ts", import.meta.url), "utf8").matchAll(/\bproves\("([\w-]+)"/g)].map((m) => m[1]!);
const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) && !/^Not\b/.test(a) ? "no" : "fact");

describe("the questions the wiki answers, each answer played", () => {
  it("each question has one id and one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    const proved = [...Object.keys(PROOFS), ...IN_CLIENT];
    expect(ids.filter((id) => !proved.includes(id)), "questions with no proof").toEqual([]);
    expect(proved.filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      proof.pack?.();
      for (const p of proof.plays) {
        expect(p.script.some((s) => "expect" in s || "afterEnemyTurn" in s), "it checks something").toBe(true);
        const ran = runRunExample(noir, { kind: "run", id, title: q, teaches: [], setup: p.setup, script: p.script });
        expect(ran.failures).toEqual([]);
        if (p.saved !== undefined) {
          const { screen } = ran.trace.at(-1)!.after;
          expect(screen.screen === "encounter" ? screen.enc.progress.held.symbols : null, "saved for the next steps").toEqual(p.saved);
        }
      }
    });
  }
});
