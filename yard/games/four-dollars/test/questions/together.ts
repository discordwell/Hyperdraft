// The proofs of the answers about one card or relic with another (wiki/questions.ts), in the words of
// test/wiki-questions.test.ts: a case of the pack through the real `step`, the contrast included, so that one would fail were
// the answer wrong.

import { expect } from "vitest";
import type { EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import { leadId, relicId, runRunExample, stepKey } from "../../../../packages/core/src/index.ts";
import type { InCase } from "../../../../packages/wiki/src/examples/dsl.ts";
import { act, after, card, endTurn, endTurnOptionalFirst, expect as check, play, scry } from "../../../../packages/wiki/src/examples/dsl.ts";
import { eco, noir, tune } from "../../wiki/numbers.ts";
import { relicSays, says } from "../../wiki/reads.ts";
import type { Play, Proofs } from "../helpers/proof.ts";
import { bothWays, hitOf, inCase, level } from "../helpers/proof.ts";
import { asItCloses, cardIn, fightOf, inside, plays as playsNow, worn } from "./against.ts";

const hpOf = (id: string): number => {
  const e = Object.values(noir.content.enemies).find((x) => x.id === id)!;
  return typeof e.hp === "number" ? e.hp : (e.hp as { regular: number }).regular;
};
const [MUGGER, PICKPOCKET, TORPEDO, RAGPICKER] = [hpOf("mugger"), hpOf("pickpocket"), 35, hpOf("ragpicker")];
/** What the two on Ninth Street do on turn 1: a Swing and a Jostle. */
const [SWING, JOSTLE] = [4, 6];
const HP = 70;
/** Ninth Street's first step. */
const TOOK = stepKey("what_they_took");
const [NRG, LIMIT] = [eco.energy, tune.spendLimit];

type Deck = InCase["deck"];
const order = (deck: Deck): string[] => deck.map((d) => d.label);
/** The same order at every shuffle of the case: for a deck of which nothing is away as it is shuffled. */
const again = (deck: Deck, turns = 4) => Array.from({ length: turns }, () => order(deck));
const jabs = (n: number, from = 1): Deck => Array.from({ length: n }, (_, i) => card(`J${from + i}`, "jab"));
const ducks = (n: number): Deck => Array.from({ length: n }, (_, i) => card(`D${1 + i}`, "duck"));
/** A Mugger (Swing 4, then 2 Grit to himself) and a Pickpocket (Jostle 6, then 6 Block) on Ninth Street, both acting on turn 1, the deck drawn as it is listed. */
const ninth = (deck: Deck, more: Partial<InCase> = {}): Play["setup"] => inCase("ninth_street_shakedown", { deck, shuffles: [order(deck)], enemies: { Mugger: 1, Pickpocket: 2 }, ...more });
/** The case as the game starts it: an example's enemies have been in the room a turn already (core examples/types.ts `acting`). */
const starts = (s: Play["setup"]): Play["setup"] => (s.start.at === "case" ? { ...s, start: { at: "case", day: s.start.day, case: s.start.case, soured: s.start.soured } } : s);
/** Three rats and a Goon in the wine cellar, with two rats more from turn 2, whose steps a Cross-Reference and Index Cards fill to the last. */
const wine = (deck: Deck, more: Partial<InCase> = {}): Play["setup"] => inCase("wine_cellar", { day: 5, deck, shuffles: [order(deck)], enemies: { R1: 1, R2: 2, R3: 3, Goon: 4, R4: 5, R5: 6 }, ...more });
const SOLVED: Deck = [card("Cross", "cross_reference"), card("Index", "index_cards")];
/** The Ragpicker, and a Debtor with 8 HP. */
const cart = (deck: Deck, more: Partial<InCase> = {}): Play["setup"] => inCase("the_ragmans_cart_act1", { deck, shuffles: [order(deck)], enemies: { Ragpicker: 1, Debtor: 2 }, ...more });
/** The water tower, whose optional step takes one book. */
const tower = (deck: Deck): Play["setup"] => inCase("chalk_on_the_water_tower", { deck, shuffles: [order(deck)], enemies: { Bull: 1, Ragpicker: 2, Goon: 3 } });
/** Crack Wise in hand on turn 1, as the Yard Bull lifts his lantern. */
const wise = tower([card("Wise", "crack_wise"), card("Fooled", "bluff"), ...ducks(3)]);
const CLUB = hitOf("yard_bull", "club");
const club = (n: number) => ({ check: "intent", actor: "Bull", is: `Club: ${n} damage and 2 Shaken on you` }) as const;
const bullBlock = (is: number) => ({ check: "enemyBlock", enemy: "Bull", is }) as const;
const relics = (...ids: string[]): Partial<InCase> => ({ relics: ids.map(relicId) });

const mugger = (is: number) => ({ check: "enemyHp", enemy: "Mugger", is }) as const;
const pickpocket = (is: number) => ({ check: "enemyHp", enemy: "Pickpocket", is }) as const;
const grit = (is: number) => ({ check: "status", unit: "player", status: "grit", is }) as const;
const energy = (is: number) => ({ check: "energy", is }) as const;
const hand = (...is: string[]) => ({ check: "hand", is }) as const;
const hp = (is: number) => ({ check: "hp", is }) as const;

/** What the Torpedo of Act 2 takes with each of his three hits. */
const SPRAY = hitOf("torpedo", "spray");

const ran = (p: Play) => runRunExample(noir, { kind: "run", id: "proof", title: "", teaches: [], setup: { ...p.setup, difficulty: level.now }, script: p.script }).trace;
const flat = (xs: readonly (GameEvent | EventBlock)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
/** What the last step of a play did, event by event. */
const eventsOf = (p: Play): GameEvent[] => flat(ran(p).at(-1)!.events);
/** How many cards are in hand as each step of the play ends, where it is a turn of a case. */
const handsOf = (p: Play): number[] => ran(p).flatMap(({ after: s }) => (s.screen.screen === "encounter" ? [s.screen.enc.piles.hand.length] : []));

/** Five drinks on turn 1, and a seed on which the first card of turn 2 is drawn to miss and the fifth without its symbols (packages/wiki/src/examples/drunk.ts). */
const drunkDeck: Deck = [
  card("GinA", "bathtub_gin"), card("GinB", "bathtub_gin"), card("Shot", "shot_of_rye"), card("DuckA", "duck"), card("SweetTalk", "sweet_talk"),
  card("NeedleBeer", "needle_beer"), card("Coffee", "black_coffee"), card("Escape", "fire_escape"), card("Haymaker", "haymaker"), card("CaseFile", "case_file"),
  card("Drawn1", "jab"), card("Drawn2", "haymaker"), card("Drawn3", "jab"), card("Drawn4", "case_file"), card("Drawn5", "jab"), ...ducks(5),
];

/** Midnight Oil and an upgraded Duck, which both give something next turn, on a turn that closes its case and on one that doesn't. */
const TAILED = ((): { readonly closes: Play; readonly goesOn: Play } => {
  const deck = [card("Oil", "midnight_oil"), card("Better", "duck", true), ...SOLVED, ...jabs(8)];
  const lead = leadId("a1_3_chalk_on_the_water_tower");
  const both = [play("Oil"), play("Better")];
  return {
    closes: {
      setup: { ...wine(deck), board: [{ lead, lastDay: 8, soured: false }] },
      script: [...both, endTurn("Cross", "Index"), act({ do: "skipCard" }), act({ do: "follow", lead }), check({ check: "turn", is: 1 }, energy(NRG)), endTurn(), check({ check: "turn", is: 2 }, energy(NRG))],
    },
    goesOn: { setup: ninth(deck), script: [...both, endTurn(), check({ check: "turn", is: 2 }, energy(NRG + says("duck", "gainEnergy", 0, true).base))] },
  };
})();

const HOT = says("short_fuse", "damage").base;
const CHIN = says("lead_with_your_chin", "gainGrit").base;
const CON = says("con_artist", "damage").base;
const PICTURE = says("the_big_picture", "damage").base;
const BACK = says("back_alley_rules", "damage").base;
const AIR = says("airtight_case", "damage");
const DUCK = says("duck", "block").base;
const JAB = says("jab", "damage").base;
const HAY = says("haymaker", "damage");
const TOES = relicSays("steel_toes", "damage").base;

export const TOGETHER: Proofs = {
  "both-spent-text": {
    says: "yes",
    shows: "Haymaker played after Inside Job gives its Grit as the turn ends, and without Inside Job none. An upgraded Peephole, played, gives its Block for the two who attack.",
    plays: [
      { setup: ninth([card("Inside", "inside_job"), card("Hay", "haymaker"), ...jabs(4)]), script: [play("Inside"), play("Hay", "Mugger"), check(mugger(MUGGER - HAY.base), grit(0)), endTurn(), after(grit(says("haymaker", "gainGrit").base))] },
      { setup: ninth([card("Inside", "inside_job"), card("Hay", "haymaker"), ...jabs(4)]), script: [play("Hay", "Mugger"), endTurn(), after(grit(0))] },
      { setup: ninth([card("Peep", "peephole", true), ...jabs(6)]), script: [play("Peep"), scry("J5", "J6"), check({ check: "block", is: 0 }), endTurn(), after(hp(HP - (SWING + JOSTLE - 2 * says("peephole", "block").per)))] },
    ],
  },
  "both-is-spent": {
    says: "yes",
    shows: "Smoking Gun, played and not spent, sets off Steel Toes and Filing System as the turn ends. A Jab played, with no Both, sets off neither.",
    plays: [
      { setup: ninth([card("Gun", "smoking_gun"), card("Filing", "filing_system"), ...jabs(3)], relics("steel_toes")), script: [play("Filing"), play("Gun", "Mugger"), check(pickpocket(PICKPOCKET)), endTurn(), after(pickpocket(PICKPOCKET - TOES), hp(HP - (SWING + JOSTLE - says("filing_system", "block").base)))] },
      { setup: ninth([card("Gun", "smoking_gun"), card("Filing", "filing_system"), ...jabs(3)], relics("steel_toes")), script: [play("Filing"), play("J1", "Mugger"), endTurn(), after(pickpocket(PICKPOCKET), hp(HP - (SWING + JOSTLE)))] },
    ],
  },
  "both-each-play": {
    says: "yes",
    shows: "Both upgraded, a Jab played twice puts 2 boots on the case, and played once 1. With a plain Inside Job only the first of two has Both.",
    plays: ([[true, 2], [true, 1], [false, 2]] as const).map(([better, times]) => ({
      setup: ninth([card("Inside", "inside_job", better), card("Jab", "jab", true), ...ducks(4)]),
      script: [play("Inside"), ...Array.from({ length: times }, () => play("Jab", "Mugger")), endTurn(), after({ check: "case", steps: [better && times === 2 ? "done" : [1, 2], [0, 5]] })],
    })),
  },
  "jab-unpaired": {
    says: "no",
    shows: "Two Jabs are Paired; the upgraded one is played and lies in the hand again beside a third boot, not Paired.",
    plays: [{ setup: ninth([card("J1", "jab"), card("Better", "jab", true), card("Duck", "duck"), card("Snoop", "snoop"), card("J2", "jab")]), script: [check({ check: "paired", are: ["J1", "Better"] }), play("Better", "Mugger"), check(hand("J1", "Duck", "Snoop", "J2", "Better"), { check: "paired", are: ["J1"] })] }],
  },
  "closing-in-where": {
    says: "fact",
    shows: "Snap Judgment fills the first step: a Closing In that was played is in the hand again, and one still to be drawn stays in the draw pile. At the Anchor it puts Fritz Haller down, which fills his step, and is in the hand again for nothing; with him still up it is in the discard pile.",
    plays: [
      { setup: ninth([card("In", "closing_in"), card("Snap", "snap_judgment"), card("D1", "duck"), ...jabs(3)]), script: [play("In", "Mugger"), play("D1"), check({ check: "pile", pile: "discard", is: ["In", "D1"] }), play("Snap"), check({ check: "case", steps: ["done", [0, 5]] }, hand("J1", "J2", "In"))] },
      { setup: ninth([card("D1", "duck"), card("Snap", "snap_judgment"), card("D2", "duck"), ...jabs(2), card("J3", "jab"), card("In", "closing_in")]), script: [play("D1"), play("D2"), play("Snap"), check({ check: "case", steps: ["done", [0, 5]] }, hand("J1", "J2"), { check: "pile", pile: "draw", is: ["J3", "In"] })] },
      // Regression (2026-12-24): the answer left out the one still in the hand as END TURN fills a step.
      { setup: ninth([...SOLVED, card("In", "closing_in"), ...jabs(7)]), script: [endTurn("Cross", "Index"), after({ check: "case", steps: ["done", "open"] }), check(hand("J3", "J4", "J5", "J6", "J7"), { check: "pile", pile: "discard", is: ["Cross", "Index", "In", "J1", "J2"] })] },
    ],
    pack: () => {
      const after = (left: number) => {
        const s = playsNow(worn(inside("closing_time_at_the_anchor", [card("In", "closing_in"), ...ducks(4)]), "mugger", left), "closing_in", "mugger");
        const { hand: held, discard } = fightOf(s).piles;
        return { hand: held.filter((h) => cardIn(s, h.uid) === "closing_in").map((h) => h.free), discard: discard.map((u) => cardIn(s, u)) };
      };
      const hit = says("closing_in", "damage").base;
      expect([after(hit), after(hit + 1)]).toEqual([{ hand: [true], discard: [] }, { hand: [], discard: ["closing_in"] }]);
    },
  },

  "shift-drunk": {
    says: "yes",
    shows: "A Bourbon after Double Shift gives twice its energy and twice its Drunk of a Bourbon alone.",
    plays: [2, 1].map((times) => ({
      setup: ninth([card("Shift", "double_shift", true), card("Bourbon", "bourbon"), ...jabs(3)]),
      script: [...(times === 2 ? [play("Shift")] : []), play("Bourbon"), check(energy(NRG + times * says("bourbon", "gainEnergy").base), { check: "drunk", is: times * says("bourbon", "drink").base })],
    })),
  },
  "shift-shift": {
    says: "no",
    shows: "A Duck gives its Block twice after two Double Shifts and after one, and once after none.",
    plays: ([["S1", "S2"], ["S1"], []] as const).map((shifts) => ({
      setup: ninth([card("S1", "double_shift", true), card("S2", "double_shift", true), ...ducks(1), ...jabs(2)]),
      script: [...shifts.map((s) => play(s)), play("D1"), check({ check: "block", is: (shifts.length > 0 ? 2 : 1) * DUCK })],
    })),
  },
  "shift-habit": {
    says: "fact",
    shows: "Hothead after Double Shift gains its Grit twice, and hits twice for each. Bad Temper after Double Shift gives its Grit twice as turn 2 starts.",
    plays: [
      {
        setup: ninth([card("Shift", "double_shift", true), card("Hothead", "short_fuse"), ...jabs(3)]),
        script: [play("Shift"), play("Hothead"), check(grit(2 * says("short_fuse", "gainGrit").base), mugger(MUGGER - 4 * HOT))],
      },
      { setup: ninth([card("Shift", "double_shift", true), card("Temper", "bad_temper"), ...jabs(8)]), script: [play("Shift"), play("Temper"), check(grit(0)), endTurn(), check({ check: "turn", is: 2 }, grit(2 * says("bad_temper", "gainGrit").base))] },
    ],
  },
  "shift-one-drink": {
    says: "no",
    shows: "A Bourbon that happens twice: 2 Drunk, and Mean Drunk's Grit, Bar Tab's card and the Swizzle Stick's Exposed once each.",
    plays: [
      {
        setup: ninth([card("Mean", "mean_drunk"), card("Shift", "double_shift", true), card("Bourbon", "bourbon"), ...jabs(4)], relics("bar_tab", "swizzle_stick")),
        script: [play("Mean"), play("Shift"), play("Bourbon"), check({ check: "drunk", is: 2 }, grit(says("mean_drunk", "gainGrit").base), hand("J1", "J2", "J3"), { check: "status", unit: "Mugger", status: "exposed", is: relicSays("swizzle_stick", "applyStatus").base })],
      },
    ],
  },
  "look-scries": {
    says: "yes",
    shows: "One Second Look: Long Way Round draws 2, Dead to Rights gives its Grit twice, Field Glasses hit twice. With a Pocket Loupe each of the two scries shows one more.",
    plays: [
      {
        setup: ninth([card("Long", "long_way_round"), card("Dead", "dead_to_rights"), card("Look", "second_look"), ...jabs(9)], relics("field_glasses")),
        script: [
          play("Long"), play("Dead"), play("Look"), check({ check: "scry", window: [], revealed: ["J3", "J4"] }), scry("J3", "J4"),
          check({ check: "scry", window: ["J4"], revealed: ["J5", "J6"] }), scry("J4", "J5", "J6"),
          check(hand("J1", "J2", "J3", "J4"), grit(2 * says("dead_to_rights", "gainGrit").base), mugger(MUGGER - 2 * relicSays("field_glasses", "damage").base)),
        ],
      },
      { setup: ninth([card("Look", "second_look"), ...jabs(12)], relics("pocket_loupe")), script: [play("Look"), check({ check: "scry", window: [], revealed: ["J5", "J6", "J7"] }), scry("J5", "J6", "J7"), check({ check: "scry", window: ["J5", "J6", "J7"], revealed: ["J8", "J9", "J10"] })] },
    ],
  },

  "haymaker-each": {
    says: "yes",
    shows: "With 2 Grit from Brass Knuckles a Haymaker deals 8 more than with none.",
    plays: [
      { setup: ninth([card("Hay", "haymaker"), ...jabs(4)], relics("brass_knuckles")), script: [check(grit(2)), play("Hay", "Mugger"), check(mugger(MUGGER - HAY.base - 2 * (HAY.per + 1)))] },
      { setup: ninth([card("Hay", "haymaker"), ...jabs(4)]), script: [play("Hay", "Mugger"), check(mugger(MUGGER - HAY.base))] },
    ],
  },
  "angle-grit": {
    says: "yes",
    shows: "On turn 2 the Mugger has given himself Grit: Every Angle counts it as one. With Exposed, Shaken and Bleeding put on him too, Squeeze counts four. On turn 3 the Pickpocket has 6 Block and no status, and Every Angle counts none.",
    plays: ((): Play[] => {
      const deck = [card("Angle", "every_angle"), card("Buy", "buy_him_a_drink"), card("Cheap", "cheap_shot", true), card("Squeeze", "squeeze", true), card("D1", "duck")];
      const angle = says("every_angle", "damage");
      return [
        { setup: ninth(deck, { shuffles: again(deck) }), script: [endTurn(), check({ check: "status", unit: "Mugger", status: "grit", is: 2 }), play("Angle", "Mugger"), check(mugger(MUGGER - angle.base - angle.per))] },
        { setup: ninth(deck, { shuffles: again(deck) }), script: [endTurn(), play("Buy", "Mugger"), play("Cheap", "Mugger"), check(energy(NRG)), play("Squeeze", "Mugger"), check(energy(NRG + 4))] },
        { setup: ninth(deck, { shuffles: again(deck) }), script: [endTurn(), endTurn(), check({ check: "enemyBlock", enemy: "Pickpocket", is: 6 }), play("Angle", "Pickpocket"), check({ check: "enemyBlock", enemy: "Pickpocket", is: 6 - angle.base }, pickpocket(PICKPOCKET))] },
      ];
    })(),
  },
  "combination-self": {
    says: "no",
    shows: "Combination as the first card deals nothing, and as the second hits once. Snap Judgment after the two of them Fills 2.",
    plays: [
      {
        setup: ninth([card("C1", "combination"), card("C2", "combination"), card("Snap", "snap_judgment"), ...jabs(2)]),
        script: [play("C1", "Mugger"), check(mugger(MUGGER)), play("C2", "Mugger"), check(mugger(MUGGER - says("combination", "damage").base), { check: "case", steps: [[0, 2], [0, 5]] }), play("Snap"), check({ check: "case", steps: ["done", [0, 5]] })],
      },
    ],
  },
  "stiff-keeps": {
    says: "no",
    shows: "A Duck's Block hits for as much, is all there after, and takes as much off what they do.",
    plays: [{ setup: ninth([card("Stiff", "stiff_arm"), ...ducks(1), ...jabs(3)]), script: [play("D1"), play("Stiff", "Mugger"), check(mugger(MUGGER - DUCK), { check: "block", is: DUCK }), endTurn(), after(hp(HP - (SWING + JOSTLE - DUCK)))] }],
  },
  "gumshoe-blocked": {
    says: "yes",
    shows: "On turn 3 the Pickpocket has 6 Block: an upgraded Gumshoe takes 1 HP off him and gives as much Block as from the Mugger, who has none.",
    plays: (["Pickpocket", "Mugger"] as const).map((at) => {
      const deck = [card("Gumshoe", "gumshoe", true), ...jabs(4)];
      const hit = says("gumshoe", "damage", 0, true).base;
      return { setup: ninth(deck, { shuffles: again(deck) }), script: [endTurn(), endTurn(), check({ check: "enemyBlock", enemy: "Pickpocket", is: 6 }), play("Gumshoe", at), check(at === "Mugger" ? mugger(MUGGER - hit) : pickpocket(PICKPOCKET - (hit - 6)), { check: "block", is: hit })] };
    }),
  },
  "airtight-optional": {
    says: "yes",
    shows: "A Case File spent on the water tower's notebook fills it, and Airtight Case hits for one step more as turn 2 starts; spent on the case it fills nothing. A step of Ninth Street filled is worth the same.",
    plays: [
      ...[true, false].map((first) => ({
        setup: tower([card("Airtight", "airtight_case"), card("CaseFile", "case_file"), ...jabs(8)]),
        script: [play("Airtight"), (first ? endTurnOptionalFirst : endTurn)("CaseFile"), check({ check: "optional", is: first ? "done" : [0, 1] }, { check: "turn", is: 2 }, { check: "enemyHp", enemy: "Ragpicker", is: RAGPICKER - AIR.base - (first ? AIR.per : 0) })],
      })),
      { setup: ninth([card("Airtight", "airtight_case"), ...jabs(9)]), script: [play("Airtight"), endTurn("J1", "J2"), check({ check: "case", steps: ["done", [0, 5]] }, mugger(MUGGER - AIR.base - AIR.per))] },
    ],
  },
  "long-way-first": {
    says: "yes",
    shows: "Dragnet scries 3 and keeps them all: with Long Way Round in play it counts 2, and without it 3.",
    plays: [true, false].map((long) => ({
      setup: ninth([card("Long", "long_way_round"), card("Dragnet", "dragnet"), ...jabs(9)]),
      script: [...(long ? [play("Long")] : []), play("Dragnet"), scry("J4", "J5", "J6"), check({ check: "pile", pile: "window", is: long ? ["J5", "J6"] : ["J4", "J5", "J6"] }, mugger(MUGGER - (long ? 2 : 3) * says("dragnet", "damage").per))],
    })),
  },

  "hothead-once": {
    says: "no",
    shows: "Lead With Your Chin's 3 Grit: Hothead hits once, Mean Streak puts on its Bleeding once, the Range Finder hits once.",
    plays: [
      { setup: ninth([card("Hothead", "short_fuse"), card("Chin", "lead_with_your_chin"), ...jabs(3)]), script: [play("Hothead"), check(mugger(MUGGER - HOT)), play("Chin"), check(grit(says("short_fuse", "gainGrit").base + CHIN), mugger(MUGGER - 2 * HOT))] },
      { setup: ninth([card("Streak", "mean_streak"), card("Chin", "lead_with_your_chin"), ...jabs(3)]), script: [play("Streak"), check({ check: "status", unit: "Mugger", status: "bleeding", is: says("mean_streak", "applyStatus").base }), play("Chin"), check({ check: "status", unit: "Mugger", status: "bleeding", is: 2 * says("mean_streak", "applyStatus").base })] },
      { setup: ninth([card("Chin", "lead_with_your_chin"), ...jabs(4)], relics("range_finder")), script: [check(mugger(MUGGER - relicSays("range_finder", "damage").base)), play("Chin"), check(mugger(MUGGER - 2 * relicSays("range_finder", "damage").base))] },
    ],
  },
  "dutch-twice": {
    says: "yes",
    shows: "With Hothead in play and 1 Drunk, Dutch Courage gains 2 Grit and then 4 more: two hits.",
    plays: [{ setup: ninth([card("Shot", "shot_of_rye"), card("Hothead", "short_fuse"), card("Dutch", "dutch_courage"), ...jabs(2)]), script: [play("Shot"), play("Hothead"), check(grit(2), mugger(MUGGER - HOT)), play("Dutch"), check(grit(8), mugger(MUGGER - 3 * HOT))] }],
  },
  "con-each": {
    says: "yes",
    shows: "Buy Him a Drink puts on 2 and 2: two hits. A Sweet Talk's 2 Shaken are one.",
    plays: [
      { setup: ninth([card("Con", "con_artist"), card("Buy", "buy_him_a_drink"), ...jabs(3)]), script: [play("Con"), play("Buy", "Mugger"), check({ check: "status", unit: "Mugger", status: "shaken", is: 2 }, { check: "status", unit: "Mugger", status: "exposed", is: 2 }, mugger(MUGGER - 2 * CON))] },
      { setup: ninth([card("Con", "con_artist"), card("Sweet", "sweet_talk"), ...jabs(3)]), script: [play("Con"), play("Sweet", "Mugger"), check({ check: "status", unit: "Mugger", status: "shaken", is: 2 }, mugger(MUGGER - CON))] },
    ],
  },
  "words-con": {
    says: "yes",
    shows: "Bad Alibi's Exposed with Con Artist and Words Cut Deep in play: two hits, and without Words Cut Deep one. The Switchblade hits for that Bleeding too.",
    plays: [
      ...[true, false].map((words) => ({
        setup: ninth([card("Con", "con_artist"), card("Words", "word_gets_around"), card("Alibi", "bad_alibi"), ...jabs(3)]),
        script: [play("Con"), ...(words ? [play("Words")] : []), play("Alibi", "Mugger"), check({ check: "status", unit: "Mugger", status: "bleeding", is: words ? says("word_gets_around", "applyStatus").base : 0 }, mugger(MUGGER - (words ? 2 : 1) * CON))],
      })),
      { setup: ninth([card("Words", "word_gets_around"), card("Alibi", "bad_alibi"), ...jabs(3)], relics("switchblade")), script: [check(mugger(MUGGER - relicSays("switchblade", "damage").base)), play("Words"), play("Alibi", "Mugger"), check(mugger(MUGGER - 2 * relicSays("switchblade", "damage").base))] },
    ],
  },
  "alley-hits": {
    says: "no",
    shows: "A Torpedo's three hits of 4 all land, and he takes one hit back.",
    plays: ((): Play[] => {
      const deck = [card("Alley", "back_alley_rules"), ...jabs(9)];
      return [{ setup: inCase("the_other_detective", { act: 2, day: 5, deck, shuffles: [order(deck)], enemies: { Vera: 1, Torpedo: 2 } }), ...bothWays((d) => [check({ check: "enemyHp", enemy: "Torpedo", is: TORPEDO }), play("Alley"), endTurn(), after(hp(HP - 3 * SPRAY[d]), { check: "enemyHp", enemy: "Torpedo", is: TORPEDO - BACK })]) }];
    })(),
  },
  "alley-block": {
    says: "yes",
    shows: "Run For It's Block takes both their hits whole, and each is hit back.",
    plays: [{ setup: ninth([card("Alley", "back_alley_rules"), card("Run", "run_for_it"), ...jabs(8)]), script: [play("Alley"), play("Run"), endTurn(), after(hp(HP), mugger(MUGGER - BACK), pickpocket(PICKPOCKET - BACK))] }],
  },
  "pipe-bleeds": {
    says: "no",
    shows: "A Debtor at 2 HP bleeds and falls as he is about to act: no Grit from the Lead Pipe, and nothing on the case from the Gold Tooth. Beaten by a Jab on your turn he gives both.",
    plays: [true, false].map((bleeds) => ({
      setup: cart([card("Size", "mark"), card("Bluff", "bluff"), ...jabs(3)], relics("lead_pipe", "gold_tooth")),
      script: [
        play("J1", "Debtor"), check({ check: "enemyHp", enemy: "Debtor", is: 8 - JAB }), bleeds ? play("Size", "Debtor") : play("J2", "Debtor"), check(grit(bleeds ? 0 : relicSays("lead_pipe", "gainGrit").base)), endTurn(),
        after({ check: "enemies", are: ["Ragpicker"] }, grit(bleeds ? 0 : relicSays("lead_pipe", "gainGrit").base), { check: "case", steps: [[bleeds ? 0 : 1, 5], "open"] }),
      ],
    })),
  },
  "toes-wild": {
    says: "yes",
    shows: "A Double Shift spent, whose one symbol is a wild, sets off Steel Toes, and a Duck doesn't. Working Stiff takes the wild for a boot card too.",
    plays: [
      ...["Shift", "D1"].map((spent) => ({ setup: ninth([card("Shift", "double_shift"), ...ducks(1), ...jabs(3)], relics("steel_toes")), script: [endTurn(spent), after(mugger(MUGGER - (spent === "Shift" ? TOES : 0)))] })),
      { setup: ninth([card("Stiff", "working_stiff"), card("Shift", "double_shift"), ...jabs(3)]), script: [play("Stiff"), endTurn("Shift"), after(grit(says("working_stiff", "gainGrit").base))] },
    ],
  },
  "flask-drink": {
    says: "yes",
    shows: "The first Bourbon adds no Drunk, and Mean Drunk gives its Grit for it as for the second, which adds 1.",
    plays: [
      {
        setup: ninth([card("Mean", "mean_drunk"), card("B1", "bourbon"), card("B2", "bourbon"), ...jabs(3)], relics("hip_flask")),
        script: [play("Mean"), play("B1"), check({ check: "drunk", is: 0 }, grit(says("mean_drunk", "gainGrit").base)), play("B2"), check({ check: "drunk", is: 1 }, grit(2 * says("mean_drunk", "gainGrit").base))],
      },
    ],
  },

  "hunch-two": {
    says: "yes",
    shows: "The Big Picture hits for each Hunch: for its own, for Deduce's and for four symbols spent that turn. With Deduce left in the hand, two.",
    plays: [true, false].map((deduce) => ({
      setup: ninth([card("Shot", "shot_of_rye"), card("Picture", "the_big_picture"), card("Deduce", "deduce"), ...SOLVED.slice(0, 1), card("Sweet", "sweet_talk"), ...jabs(5)]),
      script: [play("Shot"), play("Picture"), check(mugger(MUGGER - PICTURE)), ...(deduce ? [play("Deduce")] : []), check(mugger(MUGGER - (deduce ? 2 : 1) * PICTURE)), endTurn("Cross", "Sweet"), after(mugger(MUGGER - (deduce ? 3 : 2) * PICTURE))],
    })),
  },
  "address-hunch": {
    says: "no",
    shows: "Index Cards and a Snoop, boot, lens, lips and book, are a Hunch, which The Big Picture hits for; with the Address Book they are none. A Loose Thread and a Snoop, boot, lens, lips and key, are one with it.",
    plays: ([[[], "Index", true], [["little_black_book"], "Index", false], [["little_black_book"], "Thread", true]] as const).map(([own, beside, hunch]) => ({
      setup: ninth([card("Picture", "the_big_picture"), card("Snoop", "snoop"), card("Index", "index_cards"), card("Thread", "loose_thread"), ...jabs(6)], relics(...own)),
      script: [play("Picture"), check(mugger(MUGGER - PICTURE)), endTurn("Snoop", beside), after(mugger(MUGGER - (hunch ? 2 : 1) * PICTURE))],
    })),
  },

  "habits-order": {
    says: "fact",
    shows: "With 2 energy left, Rainy Day Fund played before Last Man Standing makes the Block he hits for; played after him, he hits for none.",
    plays: ([["Rainy", "Last"], ["Last", "Rainy"]] as const).map((played) => ({
      setup: ninth([card("Bourbon", "bourbon"), card("Rainy", "rainy_day_fund"), card("Last", "last_man_standing"), ...jabs(4)]),
      script: [play("Bourbon"), ...played.map((h) => play(h)), check(energy(2)), endTurn(), after(mugger(MUGGER - (played[0] === "Rainy" ? 2 * says("rainy_day_fund", "block").per : 0)), hp(HP - (SWING + JOSTLE - 2 * says("rainy_day_fund", "block").per)))],
    })),
  },
  "one-two-limit": {
    says: "no",
    shows: "The Jab beside it goes on the case at once, and as many as ever go with the end of the turn.",
    plays: [{ setup: ninth([card("Two", "the_old_one_two"), ...jabs(4)]), script: [play("Two", "Mugger"), act({ do: "choose", card: "J1" }), check({ check: "case", steps: [[1, 2], [0, 5]] }, { check: "spendLimit", is: LIMIT }), endTurn("J2", "J3"), check({ check: "case", steps: ["done", [1, 5]] })] }],
  },
  "one-two-hunch": {
    says: "yes",
    shows: "A Case File spent with it, then a Sweet Talk and a Jab: four kinds in all, and a wild with them. Kept, the same two give none.",
    plays: ([["choose", 2], ["keep", 1]] as const).map(([does, on]) => ({
      setup: ninth([card("Two", "the_old_one_two"), card("File", "case_file"), card("Talk", "sweet_talk"), ...jabs(2)]),
      script: [play("Two", "Mugger"), act(does === "choose" ? { do: "choose", card: "File" } : { do: "doneChoosing" }), endTurn("Talk", "J1"), check({ check: "case", steps: does === "choose" ? ["done", [on, 5]] : [[on, 2], [0, 5]] })],
    })),
  },
  "come-act": {
    says: "no",
    shows: "Mack and a Mugger, due on Ninth Street later, are let in on turn 1. As it ends the two who were there hit you, and those two don't.",
    plays: [
      { setup: ninth([card("Door", "come_on_in"), ...jabs(4)]), script: [play("Door"), endTurn(), after(hp(HP - SWING - JOSTLE))] },
      { setup: ninth([card("Door", "come_on_in"), ...jabs(4)]), script: [endTurn(), after(hp(HP - SWING - JOSTLE))] },
    ],
  },
  "come-none": {
    says: "fact",
    shows: "On Ninth Street one wave is left on the first days. The first Come On In brings it in, the second brings it in once more; the third cannot be played, and can be spent.",
    plays: [{ setup: ninth([card("Door", "come_on_in"), card("Again", "come_on_in"), card("Third", "come_on_in"), ...jabs(2)]), script: [play("Door"), check({ check: "canPlay", card: "Third", is: true }), play("Again"), check({ check: "canPlay", card: "Third", is: false }, { check: "canSpend", card: "Third", is: true })] }],
  },
  "sleep-both": {
    says: "yes",
    shows: "On Ninth Street after Sleep on It: a Fill, a Smoking Gun and the Jab beside The Old One-Two put symbols on the case and the next turn still counts twice. One Jab spent at the end, and it does not.",
    plays: [],
    pack: () => {
      const night = (...then: Play["script"]) => eventsOf({ setup: ninth([card("Sleep", "sleep_on_it"), card("Gun", "smoking_gun"), card("Fill", "snap_judgment"), card("Two", "the_old_one_two"), ...jabs(4)]), script: [play("Sleep"), ...then] });
      const slept = (events: readonly GameEvent[]) => events.some((e) => e.e === "countsTwice");
      expect(slept(night(play("Gun", "Mugger"), play("Fill"), endTurn()))).toBe(true);
      expect(slept(night(play("Two", "Mugger"), act({ do: "choose", card: "J1" }), endTurn()))).toBe(true);
      expect(slept(night(endTurn("J1")))).toBe(false);
    },
  },
  "sleep-two": {
    says: "no",
    shows: "Two Sleep on It in one turn: the Loose Thread spent on the next shows its three symbols twice, six in all.",
    plays: [],
    pack: () => {
      const deck = [card("S1", "sleep_on_it"), card("S2", "sleep_on_it"), ...jabs(3), card("Thread", "loose_thread"), ...jabs(4, 4)];
      const spent = eventsOf({ setup: ninth(deck), script: [play("S1"), play("S2"), endTurn(), endTurn("Thread")] }).flatMap((e) => (e.e === "spent" ? [e.symbols.length] : []));
      expect(spent).toEqual([6]);
    },
  },
  "sleep-fill": {
    says: "fact",
    shows: "The turn after Sleep on It, plain and upgraded, a Deduce: 1 wild, or 2.",
    plays: [],
    pack: () => {
      const next = (up: boolean) => (last: Play["script"][number]) => eventsOf({ setup: ninth([card("Sleep", "sleep_on_it", up), ...jabs(4), card("Deduce", "deduce"), ...jabs(5, 5)]), script: [play("Sleep"), endTurn(), last] });
      const placed = (events: readonly GameEvent[]) => events.reduce((n, e) => n + (e.e === "placed" ? e.n : 0), 0);
      const hunch = (events: readonly GameEvent[]) => events.flatMap((e) => (e.e === "hunch" ? [e.wilds] : []));
      expect([false, true].map((up) => [placed(next(up)(play("Deduce"))), hunch(next(up)(play("Deduce")))])).toEqual([[1, [1]], [2, [2]]]);
    },
  },
  "pin-when": {
    says: "yes",
    shows: "The Mugger on Ninth Street with Pin It on Him before a Jab and after two: a wild less, though he falls no later.",
    plays: [],
    pack: () => {
      const worth = (first: readonly string[]) => eventsOf({ setup: ninth([card("Pin", "pin_it_on_him"), ...jabs(4)]), script: [...first.map((j) => play(j, "Mugger")), play("Pin", "Mugger")] }).flatMap((e) => (e.e === "pinned" ? [e.n] : []));
      expect([worth([]), worth(["J1", "J2"])]).toEqual([[3], [2]]);
    },
  },
  "pin-leaves": {
    says: "no",
    shows: "In the jungle the road kid is pinned, and two Sweet Talks send him off: nothing lies on the next steps. Beaten instead, he pays.",
    plays: [],
    pack: () => {
      const jungle = (deck: Deck) => inCase("the_jungle_under_the_viaduct", { deck, shuffles: [order(deck)], enemies: { Buzzard: 1, Kid: 2 } });
      const pays = (p: Play) => eventsOf(p).some((e) => e.e === "pinPaid");
      const talk = jungle([card("Pin", "pin_it_on_him"), card("T1", "sweet_talk"), card("T2", "sweet_talk"), ...jabs(2)]);
      const beat = jungle([card("Pin", "pin_it_on_him"), card("Hard", "haymaker", true), ...jabs(3)]);
      expect(pays({ setup: talk, script: [play("Pin", "Kid"), endTurn("T1", "T2")] })).toBe(false);
      expect(pays({ setup: beat, script: [play("Pin", "Kid"), play("Hard", "Kid")] })).toBe(true);
    },
  },
  "crack-who": {
    says: "fact",
    shows: "The Yard Bull lifts his lantern for 8 Block. After Crack Wise he shows his Club and has no Block; with a Bluff on him first he does nothing at all. The two gravediggers, who only dig till you hit one, take up the shovel.",
    pack: () => {
      const deck = [card("Wise", "crack_wise"), ...ducks(9)];
      const graves = inCase("box_forty_one", { deck, shuffles: [order(deck)], enemies: { Dominic: 1, Cap: 2 } });
      expect(eventsOf({ setup: graves, script: [play("Wise")] }).flatMap((e) => (e.e === "intent" && e.goaded === true ? [String(e.action)] : []))).toEqual(["the_shovel", "the_shovel"]);
    },
    plays: [
      { setup: wise, script: [endTurn(), after(bullBlock(8))] },
      { setup: wise, ...bothWays((d) => [play("Wise"), check(club(CLUB[d])), endTurn(), after(bullBlock(0))]) },
      { setup: wise, script: [play("Fooled", "Bull"), play("Wise"), check({ check: "intent", actor: "Bull", is: "Hesitate" }), endTurn(), after(bullBlock(0))] },
    ],
  },
  "crack-next": {
    says: "fact",
    shows: "The Yard Bull clubs you for the lantern he would have lifted, and the turn after he clubs you again, as he would have without it.",
    plays: [true, false].map((said) => ({ setup: wise, script: [...(said ? [play("Wise")] : []), endTurn(), after(bullBlock(said ? 0 : 8)), endTurn(), after(bullBlock(0))] })),
  },
  "disorderly-miss": {
    says: "yes",
    shows: "Needle Beer, drawn to miss, is aimed at the Mugger and puts the Pickpocket down too, and Ricochet has the Mugger bleeding for it.",
    plays: [
      {
        setup: ninth(drunkDeck.map((c) => (c.label === "DuckA" ? card("Loud", "drunk_and_disorderly") : c.label === "SweetTalk" ? card("Bounce", "ricochet") : c)), { seed: 189 }),
        script: [
          play("Loud"), play("Bounce"), endTurn(), check({ check: "misses", are: ["NeedleBeer"] }), play("NeedleBeer", "Mugger"),
          // 6 swings of 4 at 4 Drunk, at each of them.
          check(mugger(MUGGER - 24), { check: "enemies", are: ["Mugger"] }, { check: "status", unit: "Mugger", status: "bleeding", is: says("ricochet", "applyStatus").base }),
        ],
      },
    ],
  },
  "disorderly-sober": {
    says: "yes",
    shows: "Laid down sober, it leaves you at 5 Drunk, and the turn after a Needle Beer is drawn to miss. The same turn without it, or with Iron Liver, has no miss.",
    plays: ([[true, []], [false, []], [true, ["iron_liver"]]] as const).map(([laid, worn]) => ({
      setup: ninth(drunkDeck.map((c) => (c.label === "DuckA" ? card("Loud", "drunk_and_disorderly") : c)), { seed: 189, ...relics(...worn) }),
      script: [...(laid ? [play("Loud"), check({ check: "drunk", is: 5 })] : []), endTurn(), check({ check: "misses", are: laid && worn.length === 0 ? ["NeedleBeer"] : [] })],
    })),
  },
  "murder-back": {
    says: "fact",
    shows: "A symbol taken off is gone after the blow, and back with the upgraded card where the blow puts the Pickpocket down.",
    plays: ([[false, "Pickpocket", 0], [true, "Pickpocket", 1], [true, "Mugger", 0]] as const).map(([up, on, left]) => ({
      setup: ninth([...jabs(5), card("Weapon", "the_murder_weapon", up), ...jabs(4, 6)]),
      script: [endTurn("J1"), play("Weapon", on), act({ do: "takeOff", step: TOOK }), act({ do: "doneChoosing" }), check({ check: "case", steps: [[left, 2], [0, 5]] })],
    })),
  },
  "murder-done": {
    says: "no",
    shows: "With the first step done and nothing on the second it asks for nothing, and hits for what it hits for alone.",
    plays: [{ setup: ninth([...jabs(5), card("Weapon", "the_murder_weapon"), ...jabs(4, 6)]), script: [endTurn("J1", "J2"), play("Weapon", "Mugger"), check(mugger(MUGGER - says("the_murder_weapon", "damage").base), { check: "case", steps: ["done", [0, 5]] })] }],
  },
  "switch-when": {
    says: "fact",
    shows: "First: 2 energy and 3 Jabs on the case. After three Jabs: 2 energy again, and 1 card to spend.",
    plays: [
      { setup: ninth([card("Switch", "switcheroo"), ...jabs(4)]), script: [play("Switch"), check(energy(LIMIT), { check: "spendLimit", is: NRG }), endTurn("J1", "J2", "J3"), check({ check: "turn", is: 2 })] },
      {
        setup: ninth([card("Switch", "switcheroo"), ...jabs(4)]),
        script: [play("J1", "Mugger"), play("J2", "Mugger"), play("J3", "Mugger"), check(energy(0)), play("Switch"), check(energy(LIMIT), { check: "spendLimit", is: 1 })],
      },
    ],
  },
  "switch-zero": {
    says: "no",
    shows: "At no energy the limit is 1 and not 0.",
    plays: [{ setup: ninth([card("Switch", "switcheroo"), ...jabs(4)]), script: [play("J1", "Mugger"), play("J2", "Mugger"), play("J3", "Mugger"), play("Switch"), check({ check: "spendLimit", is: 1 }), endTurn("J4"), check({ check: "turn", is: 2 })] }],
  },
  "fix-piles": {
    says: "yes",
    shows: "Nothing spent on turns 1 and 2: the limit is one turn's more each time, and six Jabs go on the case on turn 3. After them it is back to one turn's.",
    plays: [
      {
        setup: ninth([card("Fix", "the_fix_is_in"), ...jabs(12)]),
        script: [
          play("Fix"), check({ check: "spendLimit", is: LIMIT }), endTurn(), check({ check: "spendLimit", is: 2 * LIMIT }), endTurn(), check({ check: "turn", is: 3 }, { check: "spendLimit", is: 3 * LIMIT }),
          endTurn("J1", "J2", "J3", "J4", "J5", "J6"), check({ check: "case", steps: ["done", [4, 5]] }, { check: "spendLimit", is: LIMIT }),
        ],
      },
    ],
  },
  "pocket-pairs": {
    says: "yes",
    shows: "A Blackjack that was not Paired is kept; the Jab drawn next to it on turn 2 pairs with it, and it hits three times.",
    plays: [
      {
        setup: ninth([card("Blackjack", "blackjack"), card("CaseFile", "case_file"), card("Sweet", "sweet_talk"), card("Snoop", "snoop"), card("D1", "duck"), ...jabs(5)]),
        script: [check({ check: "paired", are: [] }), endTurn(), check(hand("Blackjack", "J1", "J2", "J3", "J4", "J5"), { check: "paired", are: ["Blackjack", "J1", "J2", "J3", "J4", "J5"] }), play("Blackjack", "Mugger"), check(mugger(MUGGER - 3 * says("blackjack", "damage").base))],
      },
    ],
  },
  "ashtray-pocket": {
    says: "yes",
    shows: "Blackjack and Sleeve Card both have Pocket: with the Ashtray the leftmost of them is Exhausted and the other kept; without it both are kept.",
    plays: [true, false].map((tray) => ({
      setup: ninth([card("Blackjack", "blackjack"), card("Sleeve", "sleeve_card"), ...jabs(8)], tray ? relics("ashtray") : {}),
      script: [endTurn(), check(hand(...(tray ? [] : ["Blackjack"]), "Sleeve", "J4", "J5", "J6", "J7", "J8"), { check: "pile", pile: "exhausted", is: tray ? ["Blackjack"] : [] })],
    })),
  },
  "called-gone": {
    says: "fact",
    shows: "The shot is aimed at the first rat. He is beaten the same turn, and on the next it fells the Goon, who has 18 HP and stands behind a row of rats with 5; left alone, the rat takes it.",
    plays: [true, false].map((beaten) => ({
      setup: wine([card("Shot", "called_shot"), ...jabs(9)]),
      script: [play("Shot", "R1"), ...(beaten ? [play("J1", "R1"), check({ check: "enemies", are: ["R2", "R3", "Goon"] })] : []), endTurn(), check({ check: "turn", is: 2 }, { check: "enemies", are: beaten ? ["R2", "R3", "R4", "R5"] : ["R2", "R3", "Goon", "R4"] })],
    })),
  },
  "coffee-marks": {
    says: "no",
    shows: "Black Coffee takes the Drunk to 0: Needle Beer still misses and Case File still can't be spent, and the five cards it draws are clear. Kept by Fire Escape, the two are clear on the next turn.",
    plays: [
      {
        setup: ninth(drunkDeck, { seed: 189 }),
        script: [
          play("GinA"), play("GinB"), play("Shot"), endTurn("SweetTalk", "DuckA"), check({ check: "misses", are: ["NeedleBeer"] }, { check: "dead", are: ["CaseFile"] }),
          play("Coffee"), check({ check: "drunk", is: 0 }, hand("NeedleBeer", "Escape", "Haymaker", "CaseFile", "Drawn1", "Drawn2", "Drawn3", "Drawn4", "Drawn5"), { check: "misses", are: ["NeedleBeer"] }, { check: "dead", are: ["CaseFile"] }, { check: "canSpend", card: "CaseFile", is: false }),
          play("Escape"), endTurn(), check({ check: "turn", is: 3 }, { check: "misses", are: [] }, { check: "dead", are: [] }, { check: "canSpend", card: "CaseFile", is: true }),
        ],
      },
      { setup: ninth(drunkDeck, { seed: 189 }), script: [play("GinA"), play("GinB"), play("Shot"), endTurn("SweetTalk", "DuckA"), play("Coffee"), play("NeedleBeer", "Mugger"), check(mugger(MUGGER))] },
    ],
  },

  "hesitate-quiet": {
    says: "no",
    shows: "Bluff first: Double Cross deals the Mugger its bigger number, and Telegraphed gives no Block. Without Bluff it is the smaller one, and the Block comes.",
    plays: [true, false].flatMap((bluff) => {
      const setup = ninth([card("Bluff", "bluff", true), card("Cross", "double_cross"), card("Tele", "telegraphed"), ...jabs(2)]);
      const first = bluff ? [play("Bluff", "Mugger")] : [];
      return [
        { setup, script: [...first, play("Cross", "Mugger"), check(mugger(MUGGER - says("double_cross", "damage", bluff ? 0 : 1).base))] },
        { setup, script: [...first, play("Tele", "Mugger"), check(mugger(MUGGER - says("telegraphed", "damage").base), { check: "block", is: bluff ? 0 : says("telegraphed", "block").base })] },
      ];
    }),
  },
  "tip-first-turn": {
    says: "fact",
    shows: "On turn 1 Tip-Off draws nothing, Sleeve Card gives no Block and Eyes Open no energy, and nobody hits. On turn 2 Tip-Off draws 2 and Sleeve Card gives Block for two, and what they showed lands.",
    plays: ((): Play[] => {
      const quiet = [card("Tip", "tip_off"), card("Sleeve", "sleeve_card"), card("Eyes", "eyes_open", true), ...ducks(2)];
      return [
        { setup: starts(ninth([...quiet, ...jabs(5)])), script: [play("Tip"), check(hand("Sleeve", "Eyes", "D1", "D2")), play("Sleeve"), check({ check: "block", is: 0 }, energy(NRG - 1)), play("Eyes"), scry("J1", "J2", "J3"), check(energy(NRG)), endTurn(), after(hp(HP))] },
        { setup: starts(ninth([...jabs(5), ...quiet, card("New1", "jab"), card("New2", "jab"), card("New3", "jab")])), script: [endTurn(), check(hp(HP)), play("Tip"), check(hand("Sleeve", "Eyes", "D1", "D2", "New1", "New2")), play("Sleeve"), check({ check: "block", is: 2 * says("sleeve_card", "block").per })] },
        { setup: starts(ninth(jabs(5), { shuffles: again(jabs(5)) })), script: [endTurn(), after(hp(HP)), endTurn(), after(hp(HP - SWING - JOSTLE))] },
      ];
    })(),
  },

  "spent-closing": {
    says: "no",
    shows: "Index Cards and a Cross-Reference close the wine cellar, and nobody gains the Block Index Cards give when spent. The same two spent on Ninth Street, where the case goes on, give it for the step they filled. The crates off the Molly B closed with swings shown give none on Regular, and on Hard, where the swings land first, they do.",
    plays: [
      { setup: wine([...SOLVED, ...jabs(3)]), script: [endTurn("Cross", "Index"), check({ check: "ended", result: "victory", way: "cracked" })] },
      { setup: ninth([...SOLVED, ...jabs(3)]), script: [endTurn("Cross", "Index"), after({ check: "case", steps: ["done", "open"] }, hp(HP - (SWING + JOSTLE - says("index_cards", "block", 1).per)))] },
    ],
    pack: () => {
      const gaveBlock = (events: readonly GameEvent[]) => events.some((e) => e.e === "block" && e.unit.unit === "player" && e.delta > 0);
      const blocked = (setup: Play["setup"]) => gaveBlock(eventsOf({ setup, script: [endTurn("Cross", "Index")] }));
      expect([blocked(wine([...SOLVED, ...jabs(3)])), blocked(ninth([...SOLVED, ...jabs(3)]))]).toEqual([false, true]);
      expect((["regular", "hard"] as const).map((difficulty) => gaveBlock(flat(asItCloses("crates_off_the_molly_b", 2, difficulty).events)))).toEqual([false, true]);
    },
  },
  "next-turn-lost": {
    says: "no",
    shows: "Midnight Oil and an upgraded Duck on the turn that closes the wine cellar: turns 1 and 2 on the water tower start with 5 cards and 3 energy. In a case that goes on, the next turn starts with 7 cards and 4 energy.",
    plays: [TAILED.closes, TAILED.goesOn],
    pack: () => {
      expect(handsOf(TAILED.closes).slice(-2), "the next case's turns 1 and 2").toEqual([tune.draw, tune.draw]);
      expect(handsOf(TAILED.goesOn).at(-1), "turn 2 of the same case").toBe(tune.draw + says("midnight_oil", "draw").base);
    },
  },
  "hangover-exhaust": {
    says: "yes",
    shows: "Weed Out Exhausts the Hangover in the wine cellar; when the case has closed it is a card of the deck again.",
    plays: [
      {
        setup: wine([...SOLVED, card("Hangover", "hangover"), card("Weed", "weed_out"), ...jabs(1)]),
        script: [play("Weed"), act({ do: "choose", card: "Hangover" }), check({ check: "pile", pile: "exhausted", is: ["Hangover"] }), endTurn("Cross", "Index"), check({ check: "ended", result: "victory" }, { check: "card", card: "Hangover", inDeck: true })],
      },
    ],
  },
};
