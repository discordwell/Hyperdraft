// The drafter taught for the doubled pool (its plan, section 7, U4): a card or relic is priced in the deck it would
// join. Scry alone measures about nothing to the reference (the starter's slot, and the label fit of 2026-12-07 that
// held it at 0), and a drink costs only where the deck drinks, so no fitted scalar can see the pool's lines; each test
// here shows a choice the deck's reading changes, and that a table fitted on faces alone is read as it was fitted.
//
// The cards named are the frozen first game's (fixtures/first-game.ts). Two tests ask the game as it is now: whether the
// drafter sees every card it can be offered, and whether the shipped table has a rate for every hook they read.

import { describe, expect, it } from "vitest";
import type { CardDef, CardId, Condition, Effect, Game, GameState, Passives, RelicDef, RelicId, Trigger } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import { noir as live } from "@yard/content-noir";
import type { DeckCard, Features, PlayRates } from "../src/index.ts";
import { RUN_POLICY, RUN_TABLE, SearchBot, BOT_DEFAULTS, botOptions, cardFeatures, deckRates, dot, drunkTurns, effectFeatures, heldAtEnd, hookKey, newSums, parseFlags, publicModel, relicFeatures, rewardFeatures, seedsOf } from "../src/index.ts";
import { attackCard, skill } from "../../content-noir/test/verify/helpers.ts";
import { gameWith, noir } from "./fixtures/first-game.ts";

const STARTER = ["jab", "jab", "duck", "duck", "rough_up", "snoop", "sweet_talk", "shot_of_rye", "case_file", "gumshoe"];
const deck = (...more: string[]): DeckCard[] => [...STARTER, ...more].map((card) => ({ card, upgraded: false }));
const EVEN = { boot: 0.2, lens: 0.2, lips: 0.2, key: 0.2, book: 0.2 };
const W = RUN_POLICY.weights;
const rates = RUN_TABLE.rates;

/** A card's features read in a deck of the starter and `more` (cards), holding `relics`. */
function inDeck(game: Game, card: string, more: string[] = [], relics: string[] = [], upgraded = false): Features {
  return cardFeatures(game, card, upgraded, deckRates(game, rates, deck(...more), relics), EVEN);
}

/** What a card does, to the drafter: its worth less its cost, symbols and keywords. */
const does = (x: Features): number => dot(W, Object.fromEntries(Object.entries(x).filter(([k]) => !["cost", "sym", "wild", "symFit", "exhaust", "habit"].includes(k))));

const habit = (id: string, effect: Effect, triggers: Trigger[]): CardDef => {
  const face = { cost: 1, keywords: [] as never[], effect, passives: { triggers, statics: [] } as Passives };
  return { id: id as CardId, name: id, rarity: "uncommon", archetype: "neutral", type: "habit", symbols: ["boot"] as never, base: face, upgraded: face };
};
const relic = (id: string, triggers: Trigger[]): RelicDef => ({ id: id as RelicId, name: id, rarity: "common", passives: { triggers, statics: [] } });

// Cards of the test's own, each doing the one thing its test reads. The first game's Canvass, Case Board and Eyes Open
// stood here until each came to do something else (2026-12-22).
const windowOf = (atLeast: number): Condition => ({ cond: "compare", of: { count: "windowSize" }, atLeast });
const LOOK = skill("t_look", ["lens"], [{ op: "scry", n: 4 }], 1);
/** A Habit that pays for a scry, and an Attack that counts the cards scried. */
const ON_SCRY = habit("t_on_scry", [], [{ on: "scried", when: null, effect: [{ op: "gainGrit", n: 2 }] }]);
const DUG = attackCard("t_dug", ["lens"], [{ op: "damage", amount: { base: 3, per: 2, of: { count: "scriedThisEncounter" } }, times: 1, target: { sel: "chosen" } }], 1);
/** A Habit and a relic that read how wide the window is. */
const WIDE: CardDef = { ...habit("t_wide", [], []), base: wide(), upgraded: wide() } as CardDef;
const LAMP = relic("t_lamp", [{ on: "turnEnd", when: windowOf(2), effect: [{ op: "delay", effect: [{ op: "gainEnergy", n: 1 }] }] }]);
const LOOK_AND_PAY = skill("t_look_and_pay", ["lens"], [{ op: "scry", n: 3 }, { op: "if", cond: windowOf(2), then: [{ op: "gainEnergy", n: 1 }], else: [] }], 1);
const looking = gameWith({ cards: [LOOK, ON_SCRY, DUG, WIDE, LOOK_AND_PAY], relics: [LAMP] });

function wide() {
  return { cost: 2, keywords: [] as never[], effect: [] as Effect, passives: { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1, when: windowOf(2) }] } as Passives };
}

describe("a card is worth what the deck it joins does with what it makes", () => {
  it("a scry: nothing alone, Grit beside a Habit that pays for scrying, damage beside a card that counts the cards scried", () => {
    expect(does(inDeck(looking, "t_look"))).toBe(0);
    expect(inDeck(looking, "t_look", ["t_on_scry"])["grit"]).toBeGreaterThan(0);
    expect(does(inDeck(looking, "t_look", ["t_on_scry"]))).toBeGreaterThan(0);
    expect(inDeck(looking, "t_look", ["t_dug"])["dmg"]).toBeGreaterThan(0);
  });

  it("a count the deck's relics, Habits and statics read: the window for a relic and a Habit, Drunk for Dutch Courage", () => {
    expect(inDeck(looking, "t_look", [], ["t_lamp"])["energy"]).toBeGreaterThan(0);
    expect(inDeck(looking, "t_look")["energy"]).toBeUndefined();
    expect(inDeck(looking, "t_look", ["t_wide"])["spend"]).toBeGreaterThan(0);
    expect(inDeck(noir, "shot_of_rye", ["dutch_courage"])["grit"]).toBeGreaterThan(0);
    expect(inDeck(noir, "shot_of_rye")["grit"]).toBeUndefined();
  });

  it("a relic in play pays in full, a Habit in the deck about half the encounter", () => {
    const tally = relic("u4_tally", [{ on: "scried", when: null, effect: [{ op: "gainGrit", n: 2 }] }]);
    const game = gameWith({ relics: [tally] });
    const held = inDeck(game, "canvass", [], ["u4_tally"])["grit"]!;
    const inHabit = inDeck(game, "canvass", ["dead_to_rights"])["grit"]!;
    expect(held).toBeCloseTo(2);
    expect(inHabit).toBeLessThan(held);
  });

  it("a Drink card beside a relic that pays for drinking is worth that pay, and nothing more without it", () => {
    const tab = relic("u4_tab", [{ on: "drinkPlayed", when: null, effect: [{ op: "draw", n: { base: 1, per: 0, of: { count: "drunk" } } }] }]);
    const game = gameWith({ relics: [tab] });
    expect(inDeck(game, "shot_of_rye", [], ["u4_tab"])["draw"]).toBeCloseTo(1);
    expect(inDeck(game, "shot_of_rye")["draw"]).toBeUndefined();
  });
});

describe("a payoff is worth what the deck makes for it", () => {
  it("Dead to Rights is worth more in a deck of scry cards than in the starter", () => {
    const starter = inDeck(noir, "dead_to_rights")["grit"]!;
    const scries = inDeck(noir, "dead_to_rights", ["canvass", "canvass", "peephole", "snoop"])["grit"]!;
    expect(starter).toBeGreaterThan(0);
    expect(scries).toBeGreaterThan(1.5 * starter);
  });

  it("a hook is never read below the census's rate, which counts what enemies and relics set off too", () => {
    const read = deckRates(noir, rates, deck(), []);
    for (const [k, v] of Object.entries(rates.hooks)) expect(read.hooks[k], k).toBeGreaterThanOrEqual(v);
  });

  it("form F2: a spent boot card's share is the deck's, so 'whenever you spend a boot card' pays a boot deck more", () => {
    const stiff = relic("u4_stiff", [{ on: "cardSpent", when: { cond: "subjectHas", has: "boot" }, effect: [{ op: "gainGrit", n: 2 }] }]);
    const game = gameWith({ relics: [stiff] });
    const grit = (more: string[]) => relicFeatures(stiff, 14, deckRates(game, rates, deck(...more), []), 0, game)["grit"]!;
    expect(grit(["haymaker", "haymaker", "flurry", "knuckle_up"])).toBeGreaterThan(grit(["canvass", "peephole", "canvass", "peephole"]));
  });

  it("a status trigger that names its status reads that status's rate, not every status's (form F4's Grit)", () => {
    const grit: Trigger = { on: "statusApplied", to: "player", status: "grit", when: null, effect: [{ op: "block", amount: 3 }] };
    const any: Trigger = { on: "statusApplied", to: "player", when: null, effect: [{ op: "block", amount: 3 }] };
    expect(hookKey(grit)).toBe("statusApplied.player.grit");
    const split: PlayRates = { ...rates, hooks: { ...rates.hooks, "statusApplied.player": 5, "statusApplied.player.grit": 1 } };
    const unsplit: PlayRates = { ...rates, hooks: { ...Object.fromEntries(Object.entries(rates.hooks).filter(([k]) => !k.startsWith("statusApplied.player."))), "statusApplied.player": 5 } };
    const block = (t: Trigger, r: PlayRates) => relicFeatures(relic("u4_status", [t]), 14, r)["block"]!;
    expect(block(grit, split)).toBeCloseTo(block(any, split) / 5);
    // A census that never split the unit's statuses: the unit's rate.
    expect(block(grit, unsplit)).toBeCloseTo(block(any, unsplit));
  });
});

describe("a card's own text, read in order", () => {
  it("its own scry opens its own window: energy that asks for a window of 2 after a Scry 3 holds nearly always, read in a deck", () => {
    const face = cardFeatures(looking, "t_look_and_pay", false, rates, EVEN)["energy"]!;
    const read = inDeck(looking, "t_look_and_pay")["energy"]!;
    expect(face).toBeLessThan(0.2);
    expect(read).toBeGreaterThan(0.85);
  });

  it("form F5: a Habit's own text sets off its own trigger once more, while the game puts it in play first", () => {
    const fuse = habit("u4_fuse", [{ op: "gainGrit", n: 2 }], [{ on: "statusApplied", to: "player", status: "grit", when: null, effect: [{ op: "damage", amount: 6, times: 1, target: { sel: "allEnemies" } }] }]);
    const first = gameWith({ cards: [fuse] });
    const after: Game = { ...first, content: { ...first.content, tuning: { ...first.content.tuning, habitInPlayFirst: false } } };
    const read = (g: Game) => cardFeatures(g, "u4_fuse", false, deckRates(g, rates, deck(), []), EVEN)["dmg"]!;
    const enemies = rates.counts["enemies"]!;
    expect(read(first) - read(after)).toBeCloseTo(6 * enemies);
  });

  it("a card made Paired is worth the deck's Paired text: Master Plan beside Lie Low, nothing in the starter", () => {
    expect(does(inDeck(noir, "master_plan"))).toBe(0);
    expect(inDeck(noir, "master_plan", ["inside_man"])["energy"]).toBeGreaterThan(0);
  });

  it("filling the optional step is worth what optional steps pay; a card put back and a card kept are cards of next turn's hand", () => {
    expect(does(inDeck(noir, "off_the_books"))).toBeGreaterThan(0);
    expect(inDeck(noir, "stack_the_deck")["draw"]).toBeGreaterThan(0);
    expect(inDeck(noir, "the_fix_is_in")["draw"]).toBeGreaterThan(0);
  });

  // The U4 anchor's first read (2026-12-19): a kept card priced as a whole draw made Desk Drawer (keep every card, and
  // then draw one fewer) a boss relic taken at every offer over the energy relics, and Crime Scene's five cards put back counted
  // as next turn's though its own Draw 5 takes them back; the reference won 15 points fewer runs on the confirm seeds.
  // An energy boss relic with no Drunk: Gin Mill's Drunk 5 as each encounter starts is priced since the U4 verifier's
  // reading (2026-12-20), so it no longer stands for the energy relics here.
  it("a kept card is worth a fraction of a draw: Desk Drawer below an energy boss relic; a card drawn back is no card of next turn's", () => {
    const read = deckRates(noir, rates, deck("bad_temper", "the_long_con", "haymaker", "flurry", "bluff", "index_cards"), []);
    const worth = (id: string) => dot(W, relicFeatures(noir.content.relics[id as never]!, 16, read, 0, noir));
    expect(worth("desk_drawer")).toBeLessThan(worth("smoked_glasses"));
    expect(worth("smoked_glasses")).toBeGreaterThan(worth("sleeve_holdout"));
    expect(inDeck(noir, "crime_scene")["draw"]).toBe(5);
  });
});

// The g4 verifier's reading (2026-12-20): Desk Job's "Your spend limit is 1 lower." was read as one spend fewer a turn
// and its draw at the census's Floor, so its base face was worth -45.9 beyond its cost in every deck, and the card waited.
// At a spend limit of 1 the Floor takes one spent card that places nothing, not two (rule 29).
describe("a spend limit held at 1 brings the Floor for one spent card", () => {
  const share = rates.hooks["floor"]! / rates.turns;
  const onFloor: Trigger = { on: "floor", when: null, effect: [{ op: "draw", n: 3 }] };
  const twin = (id: string, delta: number): CardDef => {
    const face = { cost: 1, keywords: [] as never[], effect: [] as Effect, passives: { triggers: [onFloor], statics: delta === 0 ? [] : [{ mod: "spendLimitAlways", delta }] } as Passives };
    return { id: id as CardId, name: id, rarity: "uncommon", archetype: "neutral", type: "habit", symbols: ["boot"] as never, base: face, upgraded: face };
  };
  const game = gameWith({ cards: [twin("g4_held", -1), twin("g4_free", 0)] });

  it("read in a deck, a Habit that holds the limit at 1 sees the Floor on the root of the census's share of turns", () => {
    const draw = (id: string) => inDeck(game, id)["draw"]!;
    // In play about half the encounter's turns.
    expect(draw("g4_free")).toBeCloseTo(3 * share * (rates.turns / 2));
    expect(draw("g4_held")).toBeCloseTo(3 * Math.sqrt(share) * (rates.turns / 2));
    expect(share).toBeLessThan(0.25);
  });

  it("the limit's price gets back the Floor's wild: Night Shift's and Shoot First, Ask Later's Fill, read in a deck", () => {
    const night = inDeck(noir, "night_shift");
    expect(night["spend"]).toBeCloseTo(-rates.turns / 2);
    expect(night["fill"]).toBeCloseTo((Math.sqrt(share) - share) * (rates.turns / 2));
    const read = deckRates(noir, rates, deck(), []);
    expect(relicFeatures(noir.content.relics["violin_case" as never]!, 10, read, 0, noir)["fill"]).toBeGreaterThan(0);
  });

  it("nothing changes on a face alone, or where the lowered limit stays above 1", () => {
    expect(cardFeatures(noir, "night_shift", false, rates, EVEN)["fill"]).toBeUndefined();
    const three: Game = { ...game, content: { ...game.content, tuning: { ...game.content.tuning, spendLimit: 3 } } };
    expect(inDeck(three, "night_shift")["fill"]).toBeUndefined();
    expect(inDeck(three, "g4_held")["draw"]).toBeCloseTo(inDeck(three, "g4_free")["draw"]!);
  });

  it("Desk Job's base face is worth something beyond its cost in the starter", () => {
    expect(does(inDeck(noir, "desk_job"))).toBeGreaterThan(0);
    expect(does(inDeck(noir, "desk_job", [], [], true))).toBeGreaterThan(does(inDeck(noir, "desk_job")));
  });
});

// The U4 verifier's reading (2026-12-20): the drink weight held at 0 and nothing priced what Drunk takes, so Hip Flask,
// Breath Mints, Iron Liver and Hair of the Dog were worth nothing to the drafter beside any card of the pool. Drunk's
// cost is a deck's (rules 165-168): nothing up to the free line, then marks on the cards drawn, so it is read from the
// Drunk the deck's own drinks build over an encounter, and priced in what a miss and dead symbols take.
describe("Drunk costs what the deck's drinks build", () => {
  const DRINKS = ["rotgut", "bourbon", "needle_beer", "applejack", "coffee_royale"];
  const DRY = ["jab", "jab", "duck", "duck", "rough_up", "snoop", "sweet_talk", "case_file", "gumshoe"].map((card) => ({ card, upgraded: false }));
  const readOf = (more: string[], relics: string[] = []) => deckRates(noir, rates, deck(...more), relics);
  const relicWorth = (id: string, read: PlayRates, size = 15) => dot(W, relicFeatures(noir.content.relics[id as never]!, size, read, 0, noir));
  const oneMore = (read: PlayRates) => dot(W, read.pays?.["count.drunk"] ?? {});

  it("Drunk as each turn starts: read, then down by 1, the turn's drinks added; each turn's chances are rule 165's", () => {
    const t = noir.content.tuning;
    // Gin Mill's 5, no drinks: read at 5, 4, 3, 2, 1.
    const marks = drunkTurns(t, 5, 0, 1, 5, null);
    expect(marks.map((m) => m.miss)).toEqual([5, 4, 3, 2, 1].map((d) => t.missByDrunk[d]! / 10000));
    expect(marks.map((m) => m.dead)).toEqual([5, 4, 3, 2, 1].map((d) => t.deadByDrunk[d]! / 10000));
    // No drinks and nothing set: no marks. One Drunk added in turn 1 is read in turn 2, under the free line.
    expect(drunkTurns(t, 5, 0, 1, 0, { at: 0, add: 1 }).every((m) => m.miss === 0 && m.dead === 0)).toBe(true);
    // Drunk set to 4 in turn 2 is read from turn 3.
    expect(drunkTurns(t, 4, 0, 1, 0, { at: 1, set: 4 }).map((m) => m.miss)).toEqual([0, 0, t.missByDrunk[4]! / 10000, t.missByDrunk[3]! / 10000]);
    // More drinks a turn, more marks.
    const total = (perTurn: number) => drunkTurns(t, 5, perTurn, 1, 0, null).reduce((a, m) => a + m.miss + m.dead, 0);
    expect(total(1.5)).toBeGreaterThan(total(0.8));
    expect(total(0.8)).toBeGreaterThan(total(0.2));
  });

  it("one more Drunk costs a deck nearly nothing where it barely drinks, and more the more it drinks", () => {
    expect(oneMore(deckRates(noir, rates, DRY, []))).toBeCloseTo(0, 6);
    const costs = [[], DRINKS.slice(0, 2), DRINKS, [...DRINKS, "rotgut", "bourbon", "rotgut"]].map((more) => oneMore(readOf(more)));
    expect(costs[0]).toBeGreaterThan(-1);
    for (let i = 1; i < costs.length; i++) expect(costs[i]).toBeLessThan(costs[i - 1]!);
    expect(costs[3]).toBeLessThan(-5);
  });

  it("each drinking relic is worth nothing to a dry deck and something to a drinking one", () => {
    const dry = deckRates(noir, rates, DRY, []);
    const drinking = readOf(DRINKS);
    for (const id of ["hip_flask", "breath_mints", "iron_liver", "hair_of_the_dog", "rosas_tab"]) {
      expect(relicWorth(id, dry, 9), id).toBeCloseTo(0, 6);
      expect(relicWorth(id, drinking), id).toBeGreaterThan(5);
      expect(relicWorth(id, readOf([...DRINKS, "rotgut", "bourbon", "rotgut"]), 18), id).toBeGreaterThan(relicWorth(id, drinking));
    }
  });

  it("Iron Liver and Rosa's Tab held make a drink cheaper; Hair of the Dog held pays a Drink card the symbols it gives back", () => {
    const heavy = [...DRINKS, "rotgut", "bourbon", "rotgut"];
    expect(oneMore(readOf(heavy, ["iron_liver"]))).toBeGreaterThan(oneMore(readOf(heavy)));
    expect(oneMore(readOf(heavy, ["rosas_tab"]))).toBeGreaterThan(oneMore(readOf(heavy)));
    const sym = (relics: string[]) => cardFeatures(noir, "rotgut", false, readOf(heavy, relics), EVEN)["sym"] ?? 0;
    expect(sym(["hair_of_the_dog"])).toBeGreaterThan(sym([]));
  });

  it("Bootlegger's Truck: the deck's misses are its hook's fires, and a miss pays what it deals", () => {
    const heavy = [...DRINKS, "rotgut", "bourbon", "rotgut"];
    expect(readOf(heavy).hooks["cardMissed"]).toBeGreaterThan(readOf([]).hooks["cardMissed"]!);
    expect(relicWorth("bootleggers_truck", readOf(heavy), 18)).toBeGreaterThan(relicWorth("bootleggers_truck", readOf([]), 10));
    expect(oneMore(readOf(heavy, ["bootleggers_truck"]))).toBeGreaterThan(oneMore(readOf(heavy)));
  });

  it("Gin Mill's Drunk 5 as each encounter starts costs three turns of marks; Black Coffee's sobering saves a drinking deck's", () => {
    // Gin Mill is Smoked Glasses' energy with Drunk 5 for a price where Smoked Glasses hides the intents, which the
    // table prices at nothing: Gin Mill is worth less, and less again to a deck of Attack cards that drinks.
    const starter = readOf([]);
    const heavy = readOf([...DRINKS, "haymaker", "flurry", "rotgut"]);
    expect(relicWorth("gin_mill", starter, 10)).toBeLessThan(relicWorth("smoked_glasses", starter, 10));
    expect(relicWorth("smoked_glasses", heavy, 18) - relicWorth("gin_mill", heavy, 18)).toBeGreaterThan(relicWorth("smoked_glasses", starter, 10) - relicWorth("gin_mill", starter, 10));
    // Held, it makes each drink cost more.
    expect(oneMore(readOf(DRINKS, ["gin_mill"]))).toBeLessThan(oneMore(readOf(DRINKS)));
    const coffee = (read: PlayRates) => dot(W, cardFeatures(noir, "black_coffee", false, read, EVEN));
    expect(coffee(readOf(DRINKS))).toBeGreaterThan(coffee(starter));
    expect(coffee(readOf(DRINKS, ["gin_mill"]))).toBeGreaterThan(coffee(readOf(DRINKS)));
    // Setting Drunk is no hook: a deck that holds Black Coffee fires none.
    expect(Object.keys(readOf(["black_coffee"]).hooks).filter((k) => k.startsWith("drunkSet."))).toEqual([]);
  });

  it("on a face alone Drunk is read as the table's drink weight, as the face tables were fitted", () => {
    const x: Features = {};
    effectFeatures([{ op: "setDrunk", n: 0 }, { op: "restoreSymbols" }, { op: "drink", n: 1 }], 1, rates, x);
    expect(x).toEqual({ misc: 2, drink: 1 });
  });
});

describe("a table reads as it was fitted", () => {
  it("the shipped table reads the deck; the prior one, which says nothing of it, does not", () => {
    expect(RUN_TABLE.readsDeck).toBe(true);
    expect(botOptions(parseFlags(["--skill", "expert"]).spec).run.readsDeck).toBe(true);
    expect(botOptions(parseFlags(["--policy", "prior"]).spec).run.readsDeck).toBeUndefined();
  });

  it("a card reward someone else saw is scored as the policy reads it: in the deck for the shipped table, by faces for the prior one", () => {
    const held = [...STARTER, "dead_to_rights"].map((c) => [c, false] as const);
    const expert = botOptions(parseFlags(["--skill", "expert"]).spec).run;
    const prior = botOptions(parseFlags(["--policy", "prior"]).spec).run;
    // Canvass's scry is Grit beside Dead to Rights, read in the deck; on its face it is a scry and no more.
    expect(rewardFeatures(noir, held, 3, [["canvass", false]], expert)[0]!["grit"]).toBeGreaterThan(0);
    expect(rewardFeatures(noir, held, 3, [["canvass", false]], prior)[0]!["grit"]).toBeUndefined();
  });

  it("on a face alone an unnamed operation stays what the face tables were fitted on", () => {
    const x: Features = {};
    effectFeatures([{ op: "topdeck", n: 1 }, { op: "giveBoth" }], 1, rates, x);
    expect(x).toEqual({ misc: 2 });
  });
});

describe("the census reads what the taught drafter prices", () => {
  it("counts each status put on a unit by its status as well as by its unit", async () => {
    const { censusRuns } = await import("../src/index.ts");
    const sums = censusRuns(noir, { game: { module: "@yard/content-noir", export: "noir" }, difficulty: "regular", spec: { bot: "greedy" }, seeds: seedsOf("dev", 1, 4500) });
    const split = (unit: string, but: string[]) => Object.entries(sums.hooks).filter(([k]) => k.startsWith(`${unit}.`) && !but.some((b) => k === `${unit}.${b}`)).reduce((a, [, v]) => a + v, 0);
    // The player's statuses on enemies: every status but Grit, an enemy's own (core triggers.ts: not an enemy buffing itself).
    expect(split("statusApplied.enemy", ["grit"])).toBe(sums.hooks["statusApplied.enemy"] ?? 0);
    // Statuses on the player, from anyone (rule 156), and an enemy's among them: every status but the Grit the player gains.
    expect(split("statusApplied.player", ["byEnemy"])).toBe(sums.hooks["statusApplied.player"] ?? 0);
    expect(sums.hooks["statusApplied.player.byEnemy"] ?? 0).toBe((sums.hooks["statusApplied.player"] ?? 0) - (sums.hooks["statusApplied.player.grit"] ?? 0));
    expect(sums.hooks["statusApplied.enemy"]).toBeGreaterThan(0);
    expect(sums.counts["heldAtTurnEnd"]?.[1]).toBeGreaterThan(0);
  });

  it("the cards left in hand as a turn ends: the hand less the cards spent, and the Paired among them", () => {
    const bot = new SearchBot(noir, BOT_DEFAULTS, true);
    let state: GameState = newRun(noir, { seed: seed(seedsOf("dev", 1, 4600)[0]!), difficulty: "regular" });
    for (let i = 0; i < 5_000 && !(state.screen.screen === "encounter" && observe(noir, state).legal.some((l) => l.action.t === "endTurn")); i++) {
      const r = step(noir, state, legalAction(noir, state, bot.decide(observe(noir, state), publicModel(noir, state)).key)!.action, { events: false });
      if (!r.ok) throw new Error("rejected");
      state = r.state;
    }
    if (state.screen.screen !== "encounter") throw new Error("no turn reached");
    const hand = state.screen.enc.piles.hand;
    const sums = newSums();
    heldAtEnd(noir, state, `${hand[0]!.uid}`, sums);
    expect(sums.counts["heldAtTurnEnd"]).toEqual([hand.length - 1, 1]);
    expect(sums.counts["pairedHeldAtTurnEnd"]).toEqual([hand.slice(1).filter((h) => h.paired).length, 1]);
  });
});

// The plan's check that the drafter sees every card (section 7, U4, and its measurement plan's first tool change): a card the
// drafter prices at nothing beyond its cost is never taken, and the run reading its take rate reads the drafter, not the
// card. A card that only makes what other cards read (a scry, a pair) is seen where one of them is in the deck.
describe("every offerable card is worth something to the drafter beyond its cost", () => {
  it("each face, in the starter or beside one card or relic of the pool that reads what it makes", () => {
    const offered = Object.values(live.content.cards).filter((c) => c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare");
    const cards = offered.map((c) => c.id as string);
    const relics = Object.keys(live.content.relics);
    const unseen: string[] = [];
    for (const c of offered)
      for (const upgraded of [false, true]) {
        const seen = (more: string[], held: string[]) => does(inDeck(live, c.id, more, held, upgraded)) > 0;
        if (seen([], []) || cards.some((o) => seen([o], [])) || relics.some((r) => seen([], [r]))) continue;
        unseen.push(`${c.id}${upgraded ? "+" : ""}`);
      }
    expect(offered.length).toBeGreaterThanOrEqual(100);
    expect(unseen).toEqual([]);
  });
});

// The worth fit (fit.ts worthFit): what scry and drink are worth read from each card's measured worth in the starter's
// slot. Read on the branch's strength measure it held both at 0 (run-policy.json's about); here it reads back weights
// planted in made-up worths.
describe("the worth fit", () => {
  const offered = Object.values(noir.content.cards).filter((c) => c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare");
  const starter = STARTER.map((card) => ({ card, upgraded: false }));
  const worths = (scry: number) => offered.map((c, i) => {
    const x = cardFeatures(noir, c.id, false, deckRates(noir, rates, [...starter, { card: c.id, upgraded: false }], []), EVEN);
    const score = dot(W, Object.fromEntries(Object.entries(x).filter(([k]) => k !== "scry" && k !== "drink" && !["take", "takeDeck", "takeDay"].includes(k))));
    return { card: c.id, worth: 0.02 * score + 0.02 * scry * (x["scry"] ?? 0) + 1 + ((i % 3) - 1) * 0.01, se: 1 };
  });

  it("reads back a planted scry weight in the table's units", async () => {
    const { worthFit } = await import("../src/index.ts");
    const fit = worthFit(noir, worths(7), starter, RUN_POLICY, ["scry"], 50);
    expect(fit.raw["scry"]).toBeCloseTo(7, 0);
    expect(fit.weights["scry"]).toBeCloseTo(7, 0);
    expect(fit.scale).toBeCloseTo(0.02, 3);
  });

  it("holds a weight the worths push past its sign at 0, and says what they read", async () => {
    const { worthFit } = await import("../src/index.ts");
    const fit = worthFit(noir, worths(-9), starter, RUN_POLICY, ["scry"], 50);
    expect(fit.raw["scry"]).toBeCloseTo(-9, 0);
    expect(fit.weights["scry"]).toBe(0);
  });
});

// A hook with no rate is worth nothing to the drafter, which then never takes the card (the doubled pool's map of the engine: what any new form touches).
// A relic whose place is `none` is offered nowhere: a case gives it by name, and no choice reads its price.
describe("every hook and count the pool and the doubled pool's forms read has a rate in the shipped table", () => {
  it("each trigger of a relic that is offered or a Habit, the forms' hooks (F2's spent symbols, F4's Grit), and F3's Block", async () => {
    const { hookRate } = await import("../src/index.ts");
    const triggers: Trigger[] = [
      ...Object.values(live.content.relics).flatMap((r) => (r.place?.at === "none" ? [] : r.passives.triggers)),
      ...Object.values(live.content.cards).flatMap((c) => (c.type === "habit" ? [...c.base.passives.triggers, ...c.upgraded.passives.triggers] : [])),
    ];
    const keys = new Set([...triggers.map(hookKey), "statusApplied.player.grit", "statusApplied.enemy.exposed", "statusApplied.enemy.shaken", "statusApplied.enemy.bleeding", "scried", "drinkPlayed"]);
    // A hook the census counts only where it can happen: caseClosed and encounterStart are read once a fight.
    const missing = [...keys].filter((k) => !((hookRate(rates, k) ?? 0) > 0) && k !== "caseClosed" && k !== "encounterStart");
    expect(missing).toEqual([]);
    for (const k of ["statusApplied.player.grit", "statusApplied.enemy.exposed"]) expect(rates.hooks[k], k).toBeGreaterThan(0);
    for (const s of ["boot", "lens", "lips", "key", "book", "drink"]) expect(rates.cond[`spent.${s}`], s).toBeGreaterThan(0);
    for (const k of ["block", "windowSize", "heldAtTurnEnd"]) expect(rates.counts[k], k).toBeGreaterThan(0);
  });

  // The U4 verifier (2026-12-20): status rates taken raw from a census of 18.1 plays an encounter sat beside hooks of
  // 13.8, pricing status payoffs a third above what they are weighed against. They are put in one census's units
  // (run-policy.json's about.census2), each unit still the sum of its statuses as the census counts them.
  it("the status rates are in one census's units: each unit the sum of its statuses, as the census counts them", () => {
    const h = rates.hooks;
    const sum = (unit: string, of: string[]) => of.reduce((a, s) => a + h[`${unit}.${s}`]!, 0);
    expect(h["statusApplied.enemy"]).toBeCloseTo(sum("statusApplied.enemy", ["exposed", "shaken", "bleeding"]), 2);
    expect(h["statusApplied.player.byEnemy"]).toBeCloseTo(sum("statusApplied.player", ["exposed", "shaken", "bleeding"]), 2);
    expect(h["statusApplied.player"]).toBeCloseTo(h["statusApplied.player.grit"]! + h["statusApplied.player.byEnemy"]!, 2);
    // The player's statuses on enemies, a play: no more than half again the 2026-12-07 census's 4.94 (Grit included) over its plays.
    expect(h["statusApplied.enemy"]! / rates.plays).toBeLessThan((1.5 * 4.94) / 13.838);
  });
});
