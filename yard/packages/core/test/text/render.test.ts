// Text rendered from operations: the grammar helpers, the card, relic and
// intent forms of text/render.ts, and rule 47's shown numbers. The bible's own
// strings are checked by content-noir's text test. Unit: operations and text (U2).

import { describe, expect, it } from "vitest";
import type { ActionDef, CardDef, CardFace, Effect, HabitFace, Keyword, Op, Passives, RelicDef, TextCtx, Words } from "../../src/index.ts";
import {
  actionId,
  actionText,
  andList,
  cardId,
  cardText,
  effectText,
  enemyUid,
  flagId,
  orList,
  plural,
  relicId,
  relicText,
  sentence,
  times,
  upgradeText,
} from "../../src/index.ts";
import { GOON, RAT, cardCtx, ctxFrom, makeEs, makeGame } from "../ops/fixture.ts";

const tc: TextCtx = { game: makeGame(), combat: null };
const chosen = { sel: "chosen" } as const;
const allEnemies = { sel: "allEnemies" } as const;
const dmg = (amount: number, extra: Partial<Extract<Op, { op: "damage" }>> = {}): Op => ({ op: "damage", amount, times: 1, target: chosen, ...extra });
const apply = (status: "grit" | "exposed" | "shaken" | "bleeding", stacks: number, target: Extract<Op, { op: "applyStatus" }>["target"] = chosen): Op => ({
  op: "applyStatus",
  status,
  stacks,
  target,
});
const draw = (n: number): Op => ({ op: "draw", n });
const ifPaired = (then: Effect, otherwise: Effect = []): Op => ({ op: "if", cond: { cond: "paired" }, then, else: otherwise });

function face(cost: number, effect: Effect, keywords: readonly Keyword[] = []): CardFace {
  return { cost, keywords, effect };
}

function skill(base: CardFace, upgraded: CardFace = base): CardDef {
  return { id: cardId("test"), name: "Test", rarity: "common", archetype: "neutral", type: "skill", symbols: ["key"], base, upgraded };
}

function habit(base: HabitFace, upgraded: HabitFace = base): CardDef {
  return { id: cardId("test"), name: "Test", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["key"], base, upgraded };
}

const text = (effect: Effect) => effectText(tc, effect, null);

describe("grammar", () => {
  it("plurals, lists, counts and sentences", () => {
    expect(plural(1, "card", "cards")).toBe("1 card");
    expect(plural(2, "card", "cards")).toBe("2 cards");
    expect(andList(["a"])).toBe("a");
    expect(andList(["a", "b"])).toBe("a and b");
    expect(andList(["a", "b", "c"])).toBe("a, b and c");
    expect(orList(["a", "b", "c"])).toBe("a, b or c");
    expect([1, 2, 3].map(times)).toEqual(["once", "twice", "3 times"]);
    expect(sentence("deal 6 damage")).toBe("Deal 6 damage.");
  });
});

describe("card text forms", () => {
  it("Both and Pocket come first and Exhaust last", () => {
    expect(cardText(tc, skill(face(1, [dmg(8)], ["exhaust", "both"])), false)).toBe("Deal 8 damage. Has Both. Exhaust.");
    expect(cardText(tc, skill(face(0, [ifPaired([draw(2)])], ["pocket"])), false)).toBe("Pocket. Paired: draw 2 cards.");
  });

  it("each operation is a sentence, in the order written", () => {
    expect(text([{ op: "gainEnergy", n: 1 }, draw(1), { op: "drink", n: 1 }])).toBe("Gain 1 energy. Draw 1 card. Drink.");
    expect(text([{ op: "scry", n: 3 }, draw(1)])).toBe("Scry 3. Draw 1 card.");
    expect(text([dmg(4), { op: "block", amount: 4 }])).toBe("Deal 4 damage. Gain 4 Block.");
  });

  it("consecutive statuses on one target join into one sentence; on different targets they do not", () => {
    expect(text([apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies)])).toBe("Apply 2 Shaken and 2 Exposed to all enemies.");
    expect(text([apply("shaken", 2), apply("exposed", 1, allEnemies)])).toBe("Apply 2 Shaken. Apply 1 Exposed to all enemies.");
    expect(text([dmg(9), apply("exposed", 1)])).toBe("Deal 9 damage. Apply 1 Exposed.");
  });

  it("Paired forms: instead, plain, and again", () => {
    expect(text([ifPaired([draw(2)], [draw(1)])])).toBe("Draw 1 card. Paired: draw 2 cards instead.");
    expect(text([{ op: "block", amount: 6 }, ifPaired([{ op: "gainEnergy", n: 1 }])])).toBe("Gain 6 Block. Paired: gain 1 energy.");
    expect(text([dmg(7), ifPaired([dmg(7)])])).toBe("Deal 7 damage. Paired: deal 7 damage again.");
    expect(text([dmg(7), ifPaired([dmg(9)])])).toBe("Deal 7 damage. Paired: deal 9 damage.");
  });

  it("other conditions read as if and unless", () => {
    expect(text([{ op: "if", cond: { cond: "turnIs", turn: 2 }, then: [draw(1)], else: [] }])).toBe("If it is turn 2, draw 1 card.");
    expect(text([{ op: "if", cond: { cond: "flag", flag: flagId("letter_burned"), set: false }, then: [{ op: "setFlag", flag: flagId("letter_found") }], else: [] }])).toBe(
      "Unless the letter burned, set *letter_found*.",
    );
  });

  it("spells out the exact count and uses the game's name for Block", () => {
    const game = { ...tc.game, words: { ...tc.game.words!, block: "Guard" } };
    const guard = { count: "block" } as const;
    expect(effectText({ game, combat: null }, [
      dmg(0, { amount: { base: 0, per: 1, of: guard } }),
      { op: "if", cond: { cond: "compare", of: guard, atLeast: 10 }, then: [draw(1)], else: [] },
      { op: "if", cond: { cond: "compare", of: { count: "energy" }, exactly: 1 }, then: [draw(2)], else: [] },
    ], null)).toBe("Deal damage equal to your Guard. If you have 10 or more Guard, draw 1 card. If you have exactly 1 energy, draw 2 cards.");
  });

  it("damage forms: hits, targets and amounts that scale", () => {
    expect(text([dmg(3, { times: 3 })])).toBe("Deal 3 damage 3 times.");
    expect(text([dmg(4, { times: 2, target: allEnemies })])).toBe("Deal 4 damage to all enemies twice.");
    expect(text([dmg(0, { amount: { base: 0, per: 3, of: { count: "windowSize" } } })])).toBe("Deal 3 damage for each card in your window.");
    expect(text([dmg(0, { amount: { base: 4, per: 4, of: { count: "differentStatusesOn", target: chosen } } })])).toBe(
      "Deal 4 damage, plus 4 for each different status on the target.",
    );
    expect(text([dmg(0, { amount: { base: 0, per: 3, of: { count: "differentSymbols", in: "otherCards" } } })])).toBe(
      "Deal 3 damage for each different symbol among the other cards in your hand.",
    );
    expect(text([{ op: "gainGrit", n: { base: 0, per: 1, of: { count: "drunk" } } }])).toBe("Gain Grit equal to your Drunk.");
    expect(text([dmg(0, { amount: { base: 4, per: 1, of: { count: "statusStacks", status: "grit", target: { sel: "player" }, every: 5 } } })])).toBe("Deal 4 damage, plus 1 for each 5 Grit you have.");
  });

  it("an upgrade that changes the cost prints Costs N first", () => {
    const def = skill(face(1, [draw(2)]), face(0, [draw(2)]));
    expect(upgradeText(tc, def)).toBe("Costs 0. Draw 2 cards.");
    expect(upgradeText(tc, skill(face(1, [draw(2)]), face(1, [draw(3)])))).toBe("Draw 3 cards.");
  });

  it("a Habit prints its passives at its own upgrade level", () => {
    const passives = (n: number): Passives => ({ triggers: [{ on: "statusApplied", to: "enemy", when: null, effect: [dmg(n, { target: { sel: "subject" } })] }], statics: [] });
    const def = habit({ ...face(2, []), passives: passives(3) }, { ...face(1, []), passives: passives(4) });
    expect(cardText(tc, def, false)).toBe("Each time you apply a status to an enemy, deal 3 damage to it.");
    expect(upgradeText(tc, def)).toBe("Costs 1. Each time you apply a status to an enemy, deal 4 damage to it.");
  });

  it("Junk says when it leaves your deck", () => {
    const def = tc.game.content.cards[cardId("bruise")]!;
    expect(cardText(tc, def, false)).toBe("Leaves your deck when the encounter ends.");
  });
});

describe("relic text forms", () => {
  const relic = (passives: Passives): RelicDef => ({ id: relicId("r"), name: "R", rarity: "common", passives });
  const relicOf = (passives: Passives) => relicText(tc, relic(passives));

  it("statics come before triggers, each a sentence", () => {
    expect(
      relicOf({
        triggers: [{ on: "encounterStart", when: null, effect: [{ op: "setDrunk", n: 3 }] }],
        statics: [{ mod: "energyPerTurn", delta: 1 }],
      }),
    ).toBe("Gain 1 more energy each turn. At the start of each encounter, your Drunk becomes 3.");
    expect(relicOf({ triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1 }, { mod: "drawPerTurn", delta: -1 }] })).toBe(
      "Your spend limit is 1 higher. Draw 1 fewer card each turn.",
    );
  });

  it("keyword operations keep their capital mid-sentence; Grit at the start of an encounter reads Start each encounter with", () => {
    expect(relicOf({ triggers: [{ on: "encounterStart", when: null, effect: [{ op: "fill", n: 1 }] }], statics: [] })).toBe("At the start of each encounter, Fill 1.");
    expect(relicOf({ triggers: [{ on: "encounterStart", when: null, effect: [{ op: "gainGrit", n: 1 }] }], statics: [] })).toBe("Start each encounter with 1 Grit.");
  });

  it("a trigger's condition follows its hook", () => {
    const trigger = { on: "turnStart", when: { cond: "statusesOnEnemies", statuses: ["exposed", "shaken", "bleeding"] }, effect: [{ op: "gainEnergy", n: 1 }] } as const;
    expect(relicOf({ triggers: [trigger], statics: [] })).toBe(
      "At the start of your turn, if Exposed, Shaken and Bleeding are each on at least one enemy, gain 1 energy.",
    );
    expect(relicOf({ triggers: [{ on: "cardDrawnPaired", when: null, effect: [{ op: "block", amount: 2 }] }], statics: [] })).toBe(
      "Whenever a card in your hand becomes Paired, gain 2 Block. A pair you draw counts once.",
    );
    expect(relicOf({ triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] })).toBe("Each card you draw is Paired.");
  });
});

describe("what a game calls a fight", () => {
  const relic = (passives: Passives): RelicDef => ({ id: relicId("test"), name: "Test", rarity: "common", passives });
  const on = (trigger: Passives["triggers"][number]) => relic({ statics: [], triggers: [trigger] });
  const said = (word?: string) => {
    const game = makeGame();
    const at: TextCtx = { game: word === undefined ? game : { ...game, words: { ...game.words!, encounter: word } }, combat: null };
    const turn = (n: number) => relicText(at, on({ on: "turnStart", when: { cond: "turnIs", turn: n }, effect: [draw(2)] }));
    return {
      first: turn(1),
      third: turn(3),
      start: relicText(at, on({ on: "encounterStart", when: null, effect: [draw(2)] })),
      count: relicText(at, on({ on: "turnStart", when: { cond: "compare", of: { count: "exhausted" }, atLeast: 2 }, effect: [draw(1)] })),
    };
  };

  it("is an encounter, its turns counted, where the game gives no word", () => {
    expect(said()).toEqual({
      first: "At the start of your turn, if it is turn 1, draw 2 cards.",
      third: "At the start of your turn, if it is turn 3, draw 2 cards.",
      start: "At the start of each encounter, draw 2 cards.",
      count: "At the start of your turn, if 2 or more cards are Exhausted this encounter, draw 1 card.",
    });
  });

  it("is the game's word where it gives one, and a trigger held to a turn says the turn", () => {
    expect(said("fight")).toEqual({
      first: "At the start of each fight, draw 2 cards.",
      third: "At the start of turn 3, draw 2 cards.",
      start: "At the start of each fight, draw 2 cards.",
      count: "At the start of your turn, if 2 or more cards are Exhausted this fight, draw 1 card.",
    });
  });
});

describe("intent text forms", () => {
  const action = (name: string, effect: Effect): ActionDef => ({ id: actionId("a"), name, effect });

  it("one attack reads as its name and number; other actions as name: what it does", () => {
    expect(actionText(tc, action("Bite", [{ op: "attack", amount: 2, times: 1 }]), "enemy")).toBe("Bite 2");
    expect(actionText(tc, action("Two Swings", [{ op: "attack", amount: 7, times: 2 }]), "enemy")).toBe("Two Swings 7x2");
    expect(actionText(tc, action("Size Up", [apply("grit", 1, { sel: "self" })]), "enemy")).toBe("Size Up: gains 1 Grit");
    const grows: Op = { op: "applyStatus", status: "grit", stacks: { base: 1, per: 1, of: { count: "statusStacks", status: "grit", target: { sel: "self" }, every: 6 } }, target: { sel: "self" } };
    expect(actionText(tc, action("Size Up", [grows]), "enemy")).toBe("Size Up: gains 1 or more Grit");
    const es = makeEs({ enemies: [{ statuses: { grit: 13 } }] });
    expect(actionText({ ...tc, combat: { es, ctx: ctxFrom({ src: "enemy", enemy: enemyUid(1) }) } }, action("Size Up", [grows]), "enemy")).toBe("Size Up: gains 3 Grit");
    expect(actionText(tc, action("Count the Money", [{ op: "gainBlock", amount: 10, target: { sel: "self" } }, apply("grit", 1, { sel: "self" })]), "enemy")).toBe(
      "Count the Money: gains 10 Block and 1 Grit",
    );
    expect(actionText(tc, action("Grab", [{ op: "attack", amount: 2, times: 1 }, apply("exposed", 2, { sel: "player" })]), "enemy")).toBe("Grab: 2 damage and 2 Exposed on you");
    expect(actionText(tc, action("Hold the Note", [apply("grit", 1, allEnemies)]), "enemy")).toBe("Hold the Note: every enemy gains 1 Grit");
    expect(actionText(tc, action("Fire", [dmg(2, { target: { sel: "player" } })]), "scene")).toBe("Fire: 2 damage to you");
    expect(actionText(tc, action("Hesitate", []), "enemy")).toBe("Hesitate");
  });

  it("a Scene's arrival reads as the arrival, with its cap outside combat", () => {
    expect(actionText(tc, action("Rats", [{ op: "summon", enemy: RAT, count: 1, upTo: 6 }]), "scene")).toBe("1 Sewer Rat arrives, up to 6 Sewer Rats");
    expect(actionText(tc, action("Rats", [{ op: "summon", enemy: RAT, count: 2, upTo: null }]), "scene")).toBe("2 Sewer Rats arrive");
  });

  it("an enemy's arrival keeps its name, as section 6.4 prints Big Sal's (VERIFY.md section 3)", () => {
    expect(actionText(tc, action("Call the Boys", [{ op: "summon", enemy: GOON, count: 1, upTo: 2 }]), "enemy")).toBe("Call the Boys: 1 Goon arrives, up to 2 Goons");
  });

  // The Her Mark 4c look, finding 7: a one-of-a-kind summon capped at one printed "Ashworth's Reflection arrives, up to
  // Ashworth's Reflection." on the house's wiki page. One of a kind reads by name, so its cap of one says what it means.
  it("a one-of-a-kind arrival capped at one says its name once", () => {
    const game = makeGame();
    const elite = { ...game.content.enemies[GOON]!, name: "Ashworth's Reflection", role: "elite" as const };
    const one: TextCtx = { game: { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [GOON]: elite } } }, combat: null };
    expect(actionText(one, action("Steps Out", [{ op: "summon", enemy: GOON, count: 1, upTo: 1 }]), "scene")).toBe("Ashworth's Reflection arrives, unless already in the fight");
    expect(actionText(one, action("Steps Out", [{ op: "summon", enemy: GOON, count: 1, upTo: 2 }]), "scene")).toBe("Ashworth's Reflection arrives, up to 2 Ashworth's Reflections");
  });
});

describe("numbers shown in combat come from the state the text is given (observe gives it rule 47's forecast)", () => {
  it("an enemy's attack intent counts its Grit and Shaken and your Exposed (the cellar's Bite 2 at 1 Shaken shows 1)", () => {
    const es = makeEs({ enemies: [{ statuses: { shaken: 1 } }, { statuses: { grit: 1 } }] });
    const bite = { id: actionId("bite"), name: "Bite", effect: [{ op: "attack", amount: 2, times: 1 }] } as const;
    const shown = (n: number) => actionText({ game: es.game, combat: { es, ctx: ctxFrom({ src: "enemy", enemy: enemyUid(n) }) } }, bite, "enemy");
    expect(shown(1)).toBe("Bite 1");
    expect(shown(2)).toBe("Bite 3");
    es.enc.player.statuses.exposed = 1;
    expect(shown(2)).toBe("Bite 4");
  });

  it("a card's damage counts your Grit, your Shaken and its target's Exposed; Skill damage counts none", () => {
    const es = makeEs({ enemies: [{ statuses: { exposed: 1 } }] });
    es.enc.player.statuses.grit = 1;
    const shown = (ctx: ReturnType<typeof cardCtx>) => effectText({ game: es.game, combat: { es, ctx } }, [dmg(9)], null);
    expect(shown(cardCtx(1))).toBe("Deal 15 damage.");
    expect(shown(cardCtx(null))).toBe("Deal 10 damage.");
    expect(shown(cardCtx(1, { attack: false }))).toBe("Deal 9 damage.");
  });

  it("an amount that scales shows the number it comes to now", () => {
    const es = makeEs({ enemies: [{ statuses: { exposed: 1, shaken: 1 } }] });
    es.enc.piles.window = [1, 2].map((n) => n as never);
    const ctx = cardCtx(1, { attack: false });
    const tcc: TextCtx = { game: es.game, combat: { es, ctx } };
    expect(effectText(tcc, [dmg(0, { amount: { base: 0, per: 3, of: { count: "windowSize" } } })], null)).toBe("Deal 6 damage.");
    expect(effectText(tcc, [dmg(0, { amount: { base: 4, per: 4, of: { count: "differentStatusesOn", target: chosen } } })], null)).toBe("Deal 12 damage.");
    // Before a target is chosen, a count read from the target keeps its printed form.
    expect(effectText({ game: es.game, combat: { es, ctx: cardCtx(null, { attack: false }) } }, [dmg(0, { amount: { base: 4, per: 4, of: { count: "differentStatusesOn", target: chosen } } })], null)).toBe(
      "Deal 4 damage, plus 4 for each different status on the target.",
    );
  });

  it("a counted number of hits shows the number, and a count of 0 keeps its words (tidy, 2026-12-06: \"Deal 5 damage 0 times.\")", () => {
    const es = makeEs({ enemies: [{}] });
    const combination = [dmg(5, { times: { base: 0, per: 1, of: { count: "playedThisTurn" } } })];
    const shown = () => effectText({ game: es.game, combat: { es, ctx: cardCtx(1, { attack: false }) } }, combination, null);
    expect(shown()).toBe("Deal 5 damage once for each card you played this turn.");
    es.enc.turnState.played = 1;
    expect(shown()).toBe("Deal 5 damage.");
    es.enc.turnState.played = 3;
    expect(shown()).toBe("Deal 5 damage 3 times.");
  });

  it("a counted amount that comes to 0 keeps its words, which say what the card waits on (tidy look, 2026-12-06: Paper Trail read \"Deal 0 damage.\")", () => {
    const es = makeEs({ enemies: [{}] });
    const shown = (effect: Effect) => effectText({ game: es.game, combat: { es, ctx: cardCtx(1, { attack: false }) } }, effect, null);
    const paperTrail = [dmg(0, { amount: { base: 0, per: 3, of: { count: "windowSize" } } })];
    const dutchCourage: Effect = [{ op: "gainGrit", n: { base: 0, per: 1, of: { count: "drunk" } } }];
    const snapJudgment: Effect = [{ op: "gainEnergy", n: { base: 0, per: 1, of: { count: "playedThisTurn" } } }];
    expect(shown(paperTrail)).toBe("Deal 3 damage for each card in your window.");
    expect(shown(dutchCourage)).toBe("Gain Grit equal to your Drunk.");
    expect(shown(snapJudgment)).toBe("Gain 1 energy for each card you played this turn.");
    es.enc.piles.window = [1, 2].map((n) => n as never);
    es.enc.player.drunk = 2;
    es.enc.turnState.played = 1;
    expect(shown(paperTrail)).toBe("Deal 6 damage.");
    expect(shown(dutchCourage)).toBe("Gain 2 Grit.");
    expect(shown(snapJudgment)).toBe("Gain 1 energy.");
  });

  it("rule 55: an arrival shows how many will come under the cap", () => {
    const es = makeEs({ enemies: [{ enemy: GOON }, {}] });
    const scene = { game: es.game, combat: { es, ctx: ctxFrom({ src: "scene" }) } };
    const call = { id: actionId("a"), name: "Call", effect: [{ op: "summon", enemy: GOON, count: 2, upTo: 2 }] } as const;
    expect(actionText(scene, call, "scene")).toBe("1 Goon arrives");
    es.enc.enemies.push({ ...es.enc.enemies[0]!, uid: enemyUid(3) });
    expect(actionText(scene, call, "scene")).toBe("No Goons arrive");
  });
});

// Regression (ask delve T5-unless-held, the second game's T5 r8): the King's intent read "gains 35 Guard, 4 Rise and
// mends 12, unless you have the bucket", as if the bucket stopped all of it, where it stops only the mend.
describe("an intent whose part a run condition stops now", () => {
  const action = (effect: Effect): ActionDef => ({ id: actionId("stand"), name: "Stand in the Dark", effect });
  const stand = action([
    { op: "gainBlock", amount: 35, target: { sel: "self" } },
    { op: "if", cond: { cond: "piece", kind: "bucket" as never, held: false }, then: [{ op: "gainBlock", amount: 12, target: { sel: "self" } }], else: [] },
  ] as unknown as Effect);
  const words = (heldParts?: "said" | "stopped") => {
    const g = makeGame();
    return { ...g, words: heldParts === undefined ? {} : { heldParts } } as typeof g;
  };
  const said = (heldParts: "said" | "stopped" | undefined, kit: readonly string[]): string => {
    const game = words(heldParts);
    const es = makeEs({ game });
    (es.run as { kit?: unknown }).kit = kit.map((kind) => ({ kind, name: kind }));
    return actionText({ game, combat: { es, ctx: ctxFrom({ src: "enemy", enemy: es.enc.enemies[0]!.uid } as never) } }, stand, "enemy");
  };

  it("says what lands, then what is stopped and why, where the game says so and the condition holds", () => {
    expect(said("stopped", ["bucket"])).toBe("Stand in the Dark: gains 35 Block. The kit holds the bucket, which stops “gains 12 Block”");
  });

  it("says the whole effect with its condition where the condition does not hold, or the game states nothing", () => {
    expect(said("stopped", [])).toBe("Stand in the Dark: gains 35 Block and unless the kit holds the bucket, gains 12 Block");
    expect(said(undefined, ["bucket"])).toBe(said("said", ["bucket"]));
  });
});

// Regression (ask beast T7-junk-words): the hard setting's junk said "Can never be removed." and nothing of the setting.
describe("the hard setting's junk", () => {
  it("says why it is in the deck where the game words it, and its lasting line where the game states none", () => {
    const g = makeGame();
    const junk = Object.values(g.content.cards).find((c) => c.type === "junk" && c.id === g.content.hardJunk);
    if (junk === undefined) throw new Error("the fixture has no hard junk");
    const line = "Hard's price: it takes a place in your hand, and nothing plays or removes it.";
    expect(cardText({ game: { ...g, words: { hardJunk: line } } as typeof g, combat: null }, junk, false)).toBe(line);
    expect(cardText({ game: g, combat: null }, junk, false)).not.toBe(line);
  });
});

// Builder B's line (harness unit HU, ask beast T7-junk-words): JunkCardDef.says was added to the content and no text
// read it, so a junk card still said only its rule.
describe("a junk card that says what it is for", () => {
  it("says first that it can't be played, where the game words that", () => {
    const g = makeGame();
    const junk = Object.values(g.content.cards).find((c) => c.type === "junk");
    if (junk === undefined) throw new Error("the fixture has no junk card");
    const said = (words: Partial<Words>): string => cardText({ game: { ...g, words } as typeof g, combat: null }, { ...junk, id: "other" } as CardDef, false);
    expect(said({ unplayed: "Can't be played." })).toBe(`Can't be played. ${said({})}`);
  });

  it("says it after its rule, and its rule alone where the content gives none", () => {
    const g = makeGame();
    const junk = Object.values(g.content.cards).find((c) => c.type === "junk");
    if (junk === undefined) throw new Error("the fixture has no junk card");
    const plain = cardText({ game: { ...g, words: {} } as typeof g, combat: null }, { ...junk, id: "other" } as CardDef, false);
    const says = "Dead air: nothing on it plays.";
    expect(cardText({ game: { ...g, words: {} } as typeof g, combat: null }, { ...junk, id: "other", says } as CardDef, false)).toBe(`${plain} ${says}`);
  });
});
