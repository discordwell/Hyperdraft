// The fall's words (T4 unit fall-words; synthesis 8.1, 8.3, 11.6, 13): every card at both tiers and every keepsake,
// worded from its data under the game's tuning, as every screen reads them (core `cardTextAt`, `relicText`); the tier's
// word; the fall's rules as each fork arm plays. Promise 27 is shown on the named cards, and each break runs the same
// example on a planted copy and is shown caught. The cards are the fixture's (test/helpers/fixture.ts) until the pack
// lands.
//
// The look-alike example reads each card's fate from its kind (a follower and a laid source stand on the board, a trick
// is spent), as the gate's engine reading finds them once a turn has ended: that reading plays a fight, which waits on
// the fall-run and ink units' stubs.

import { describe, expect, it } from "vitest";
import type { CardDef, Game } from "../../../packages/core/src/index.ts";
import { cardTextAt, mechTierWord, relicText, rulesOf, topTier } from "../../../packages/core/src/index.ts";
import { cardWords } from "../../../harness/checks/content/card-words.check.ts";
import type { WordsSeen } from "../../../harness/checks/page/look-alike.check.ts";
import { actionCards, wordsAlike } from "../../../harness/checks/page/look-alike.check.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { NAMED_CARDS, UNPRACTISED } from "../content/cards.ts";
import { cardDefOf, cardOf, faceAt, idOf } from "../mechanics/fall/data.ts";
import { fall } from "../mechanics/fall/index.ts";
import { RIVAL_RULES } from "../mechanics/fall/rival.ts";
import { FALL_TUNING, fallTuning } from "../mechanics/fall/tuning.ts";
import { fallCardText, fallRelicText, fallRules, fallTierWord } from "../mechanics/fall/words.ts";
import type { CardKind, FallTuning, PelagicTuning } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { KEEPSAKE_RELICS, failsItsCheck, game, withFallModule } from "./helpers/fixture.ts";

/** `g` under one of the fall's fork arms (a value by path, 14.3). */
const tuned = (g: Game, arm: Partial<FallTuning>): Game => {
  const tuning = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, [FALL]: { ...fallTuning(g), ...arm } } } as PelagicTuning } };
};

/** A named card as the game holds it. */
const cardIn = (g: Game, key: string): CardDef => g.content.cards[idOf(key) as keyof typeof g.content.cards]!;

/** The fall's rules as `g` holds the fall. */
const rulesIn = (g: Game) => rulesOf(g, g.rules.mechanics.defining);

/** A card's words at a tier, as every screen reads them. */
const words = (g: Game, def: CardDef, tier: number): string => cardTextAt({ game: g, combat: null }, def, tier);

/** A text's sentences, each number as #. */
const masked = (text: string): string[] => (text.match(/[^.!?]+[.!?]/g) ?? [text]).map((s) => s.trim().replace(/\d+/g, "#"));

// ---- the words ---------------------------------------------------------------------------------------------------------

/** 8.1, 11.4 and 11.6 as the fall words them: plain, then practised (one entry when both tiers say the same). */
const SAID: Readonly<Record<string, readonly [string] | readonly [string, string]>> = {
  grouper: ["A 2/3 follower.", "Shell 1."],
  goatfish: ["When it joins, look at the top card of your deck; you may put it on the bottom.", "When it joins or eats, look at the top card of your deck; you may put it on the bottom."],
  rockfish: ["A 2/2 follower.", "It may strike or eat the turn it joins."],
  "curl-up": ["Your biggest follower gets +0/+3 this round.", "Your biggest follower gets +0/+3 this round. If it lives through the hunt's turn, it eats up to 1."],
  nip: ["2 damage to a foe.", "2 damage to a foe. A foe it kills leaves 1 more in the fall."],
  "source-glow": ["Gives Glow mana. When it is laid, the floor glows this round."],
  "source-drift": ["Gives Drift mana."],
  "source-heat": ["Gives Heat mana."],
  lanternfish: ["Shoal.", "Shoal. When it dies, a fry (1/1, Shoal) joins."],
  hatchetfish: ["Shoal.", "Shoal. Shell 1."],
  moray: ["A 3/2 follower.", "Through."],
  "firefly-squid": ["Shoal. When it joins, the biggest kin is Dazzled.", "Shoal. When it joins or dies, the biggest kin is Dazzled."],
  "lantern-shark": ["Your other Shoal strikers get +1 power. When three or more Shoal followers strike, a fry (1/1, Shoal) joins.", "Your other Shoal strikers get +1 power. When three or more Shoal followers strike, a fry (1/1, Shoal) joins. When it joins, a fry joins."],
  "spawning-run": ["Two fry (1/1, Shoal) join.", "Two fry (1/1, Shoal) join. The biggest kin is Dazzled."],
  dazzle: ["The two biggest kin are Dazzled.", "The two biggest kin are Dazzled. Draw a card."],
  "sea-cucumber": ["Gulp 3.", "Gulp 3. When it dies, what it ate this fight goes back into the fall."],
  grenadier: ["Rich 1.", "Rich 1. Gulp 1."],
  "brittle-star": ["Gulp 3.", "Gulp 3. It may strike or eat the turn it joins."],
  "sea-lily": ["Tend 2.", "Tend 2. Rich 2."],
  "feather-star": ["When it joins, look at the top two cards of your deck; put any of them on the bottom.", "Tend 1. When it joins, look at the top two cards of your deck; put any of them on the bottom."],
  "pelican-eel": ["Through. Your Gulp followers get +2/+2 for each bite, not +1/+1.", "Through. Gulp 2. Your Gulp followers get +2/+2 for each bite, not +1/+1, this one too."],
  settle: ["Put 3 into the fall.", "Put 3 into the fall. Your biggest follower eats up to 1 now and does not rest."],
  sinking: ["Your smallest follower dies. Draw a card.", "Your smallest follower dies. Put 2 into the fall. Draw a card."],
  gobble: ["Your biggest follower eats up to 3 now and does not rest.", "Your biggest follower eats up to 3 now and does not rest. Your smallest follower eats up to 1 now and does not rest."],
  "what-falls": ["Double the fall.", "Double the fall. Draw a card."],
  "scaly-snail": ["Shell 1.", "Shell 1. Tend 1."],
  "vent-shrimp": ["Tend 1.", "Tend 1. When it dies, Vent 1."],
  "tube-worms": ["Tend 2.", "Tend 2. Shell 1."],
  "vent-keeper": ["Shell 1. At the end of your turn, Vent as much as you put down this turn.", "Shell 1. At the end of your turn, Vent as much as you put down this turn. It vents before your strikes."],
  jet: ["3 damage to a foe.", "3 damage to a foe. Vent 1."],
  spout: ["Vent 4.", "Vent 4. Draw a card."],
  "hot-plume": ["Vent the whole fall.", "Put 1 into the fall. Vent the whole fall."],
  "slime-eel": ["Shoal. Rich 2.", "Shoal. Rich 2. Gulp 1."],
  "glass-shrimp": ["Shoal. Gulp 1.", "Shoal. Gulp 1. Rich 1."],
  "hairy-crab": ["Tend 2.", "Tend 2. When it lives through the hunt's turn, it eats up to 1 now and does not rest."],
  "scale-worm": ["Shell 1. Tend 1.", "Shell 1. Tend 1. Rich 1."],
  pyrosome: ["Shoal. When it strikes with two or more other Shoal followers, Vent 1.", "Shoal. When it joins, a fry (1/1, Shoal) joins. When it strikes with two or more other Shoal followers, Vent 1."],
  "hot-light": ["The floor glows this round. Vent 1 for each Shoal follower you have.", "The floor glows this round. A fry (1/1, Shoal) joins. Vent 1 for each Shoal follower you have."],
  "feel-around": ["Draw two cards.", "Draw two cards. Add one mana of any colour."],
  grab: ["A kin is Grabbed.", "A kin is Grabbed. Draw a card."],
  "change-colour": ["Add one mana of any colour.", "Add one mana of any colour. Draw a card."],
  "black-water": ["The hunter takes 3 for each ink this fight.", "The hunter takes 3 for each ink this fight. If you ink this turn, it takes 3 more as your next turn starts."],
  "jet-away": ["Stop the next hit on Maren this round.", "Stop the next hit on Maren this round. When it stops one, draw a card."],
  "out-of-the-cloud": ["This round your followers get +1/+0 for each ink this fight.", "This round your followers get +1/+0 for each ink this fight. Stop the next hit on Maren this round."],
  "long-jet": ["2 damage to a kin, and 1 more for each ink this fight.", "2 damage to a kin, and 1 more for each ink this fight. A foe it kills leaves 1 more in the fall."],
  "pick-through": ["Look at the top three cards of your deck; put any of them on the bottom. If you looked at your deck already this turn, draw a card.", "Look at the top three cards of your deck; put any of them on the bottom. If you looked at your deck already this turn, draw a card. Add one mana of any colour."],
  krill: ["Shoal. Rich 1.", "Shoal. Rich 1. It may strike or eat the turn it joins."],
  "flashlight-fish": ["When it joins, two fry (1/1, Shoal) join.", "When it joins, two fry (1/1, Shoal) join. When it dies, a fry joins."],
  barreleye: ["When three or more Shoal followers strike, draw a card.", "When it joins, the biggest kin is Dazzled. When three or more Shoal followers strike, draw a card."],
  "light-up": ["Your followers get +1/+0 this round.", "Your followers get +1/+0 this round. Draw a card."],
  "little-fry": ["A fry (1/1, Shoal) joins. Draw a card.", "A fry (1/1, Shoal) joins. The biggest kin is Dazzled. Draw a card."],
  "reef-edge": ["Gives Glow mana. When it is laid, the floor glows next round."],
  "dim-water": ["Gives Glow or Drift mana. It gives nothing the turn it is laid."],
  "tripod-fish": ["When it lives through the hunt's turn, it eats up to 1 now and does not rest.", "Gulp 1. When it lives through the hunt's turn, it eats up to 1 now and does not rest."],
  "basket-star": ["Gulp 2. Rich 2.", "Gulp 2. Rich 2. Through."],
  "drop-off": ["Gives Drift mana. When it is laid, put 1 into the fall."],
  "warm-silt": ["Gives Drift or Heat mana. It gives nothing the turn it is laid."],
  limpet: ["Shell 1.", "Shell 1. Rich 1."],
  "squat-lobster": ["When it strikes, Vent 1.", "Shell 1. When it strikes, Vent 1."],
  eelpout: ["When it dies, Vent 1.", "When it dies, Vent 1. It may strike or eat the turn it joins."],
  "vent-octopus": ["Shell 1. When it lives through the hunt's turn, Vent 1.", "Shell 1. Tend 1. When it lives through the hunt's turn, Vent 1."],
  "boil-up": ["Put 2 into the fall. Vent 1.", "Put 2 into the fall. Vent 1. Draw a card."],
  "hot-seep": ["Gives Heat mana. When it is laid, Vent 1."],
  "warm-shallows": ["Gives Glow or Heat mana. It gives nothing the turn it is laid."],
};

/** 8.3's keepsakes as the fall and the ink word them, by name. */
const KEPT: Readonly<Record<string, string>> = {
  "Glass Bottle": "The first follower of yours to die each fight leaves 3 more in the fall.",
  "Mussel Shell": "+6 most health.",
  "Old Shell": "An ink's bill takes half the health, rounded down.",
  Squirt: "When you ink, each kin takes 1 for each ink this fight.",
  "Comb of Light": "Each fight starts with 1 in the fall for each colour among your sources.",
  "Shark Tooth": "Your first striker each turn has Through.",
  "Hollow Stone": "Eating does not rest a follower: your strikers and guards eat up to 2 as they act. The hunt's Eats take twice as much.",
  "Warm Stone": "Vent deals 1 more for each food.",
  "Lantern Shard": "Shoal gives +2 for each other Shoal striker, not +1.",
  Blot: "On an inked turn the hunt does not eat.",
  "Bill Chip": "Your first striker each fight has Through and +2/+0.",
  "Scrap of Glim's Light": "Your floor glows every round.",
};

describe("the fall's card words (8.1, 11.6)", () => {
  it("every card says itself at every tier in whole sentences, the fall's words and never the chassis's", () => {
    for (const def of actionCards(game))
      for (let tier = 0; tier <= topTier(game); tier++) {
        const text = words(game, def, tier);
        expect([def.id, tier, text]).toEqual([def.id, tier, fallCardText(game, def, tier)]);
        expect(text).toMatch(/^[A-Z0-9+].*[.]$/);
        expect(text).not.toMatch(/Pocket|undefined|NaN|\[object|\s{2}/);
      }
  });

  it("the slice's cards say what 8.1, 11.4 and 11.6 give them, at both tiers", () => {
    for (const [key, said] of Object.entries(SAID)) {
      const def = cardIn(game, key);
      expect([key, words(game, def, 0), words(game, def, 1)]).toEqual([key, said[0], said[1] ?? said[0]]);
    }
  });

  it("the words follow the data: a number changed on a card is changed in its words", () => {
    const jet = NAMED_CARDS["jet"]!;
    const five = { ...jet, data: { ...jet.data, faces: [jet.data.faces[0], jet.data.faces[1]].map((f) => ({ ...f, does: [{ do: "damage" as const, n: 5, to: "aimed" as const }] })) as unknown as typeof jet.data.faces } };
    const def = cardDefOf("jet", five);
    const g: Game = { ...game, content: { ...game.content, cards: { ...game.content.cards, [def.id]: def } } };
    expect(words(g, def, 0)).toBe("5 damage to a foe.");
  });

  it("a card with no fall data has no words of the fall's", () => {
    const junk = Object.values(game.content.cards).find((c) => c.type === "junk")!;
    expect(fallCardText(game, junk, 0)).toBeNull();
  });

  it("F10's numbers arm words the practised face it plays: one number raised", () => {
    const g = tuned(game, { practice: "numbers" });
    expect(words(g, cardIn(g, "nip"), 1)).toBe("3 damage to a foe.");
    expect(words(g, cardIn(g, "grouper"), 1)).toBe("A 3/3 follower.");
  });

  it("F5's arms word the Pelican Eel as each plays", () => {
    const eel = (arm: FallTuning["eel"]): readonly string[] => {
      const g = tuned(game, { eel: arm });
      return [words(g, cardIn(g, "pelican-eel"), 0), words(g, cardIn(g, "pelican-eel"), 1)];
    };
    expect(eel("doubled")).toEqual(["Through. Your other followers get +2/+2 for each bite, not +1/+1.", "Through. Gulp 2. Your other followers get +2/+2 for each bite, not +1/+1."]);
    expect(eel("grows")).toEqual(["Through. It gets +1/+1 for each food, as much as you put down this turn.", "Through. Gulp 2. It gets +1/+1 for each food, as much as you put down this turn."]);
  });

  it("the tier's word: plain, then practised", () => {
    expect([mechTierWord(game, 0), mechTierWord(game, 1)]).toEqual(["plain", "practised"]);
    expect(fall.tierWord).toBe(fallTierWord);
    expect(fall.cardText).toBe(fallCardText);
    expect(fall.relicText).toBe(fallRelicText);
  });
});

describe("the keepsakes' words (8.3)", () => {
  it("every keepsake says its one rule, the ink's two in the fall's words", () => {
    const tc = { game, combat: null };
    expect(Object.fromEntries(KEEPSAKE_RELICS.map((r) => [r.name, relicText(tc, r)]))).toEqual(KEPT);
  });

  it("F14's free arm words Hollow Stone with no cost and Lantern Shard as it then plays", () => {
    const g = tuned(game, { keepsPlace: "free" });
    const said = (name: string): string => relicText({ game: g, combat: null }, KEEPSAKE_RELICS.find((r) => r.name === name)!);
    expect(said("Hollow Stone")).toBe("Eating does not rest a follower: your strikers and guards eat up to 2 as they act.");
    expect(said("Lantern Shard")).toBe("It does nothing in this game.");
  });
});

describe("the fall's rules (13)", () => {
  it("one rule a line, each id once, each a whole sentence or two, worded from the tuning", () => {
    const rules = rulesIn(game);
    expect(new Set(rules.map((r) => r.id)).size).toBe(rules.length);
    for (const r of rules) {
      expect(r.id).toMatch(/^fall\.[a-z-]+$/);
      expect(r.text).toMatch(/^[A-Z].*[.]$/);
      expect(r.text).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(rules).toEqual(fallRules(fallTuning(game)));
    expect(fall.rules).toEqual(fallRules(FALL_TUNING));
  });

  it("each fork arm's rules say the rule it plays", () => {
    const text = (arm: Partial<FallTuning>, id: string): string | undefined => rulesIn(tuned(game, arm)).find((r) => r.id === `fall.${id}`)?.text;
    const ids = (arm: Partial<FallTuning>): string[] => rulesIn(tuned(game, arm)).map((r) => r.id);
    expect(ids({ foe: "rival" })).toEqual([...ids({}), ...RIVAL_RULES.map((r) => r.id)]);
    expect(ids({ bite: { ...FALL_TUNING.bite, form: "byRule" } })).not.toContain("fall.bite-price");
    expect(text({ hunterFeed: { form: "heals", heal: FALL_TUNING.hunterFeed.heal } }, "hunter-feeds")).toContain(`heals ${FALL_TUNING.hunterFeed.heal}`);
    expect(text({ bold: "flat" }, "bold-rise")).not.toContain("Through");
    expect(text({ opening: "seven" }, "opening")).toContain("7 cards");
    expect(text({ opening: "seven" }, "hand-limit")).toBe("The hand's limit is 7 cards; above it, the extra are spent at the end of your turn: the ones you pick, then the newest.");
    expect(text({ opening: "noDraw" }, "opening")).toContain("you draw none");
  });
});

// ---- promise 27 and the breaks -------------------------------------------------------------------------------------------

/** The named cards 11.6 gives a practised form: all but the basic sources and those `UNPRACTISED` lists for the pool unit. */
const PRACTISED = Object.keys(NAMED_CARDS).filter((k) => NAMED_CARDS[k]!.line !== "basic" && !UNPRACTISED.includes(k));

/**
 * Promise 27, as `g` plays and words its cards: each practised face differs from the plain one in more than a number,
 * and its words say a sentence the plain words do not, numbers aside (LN2063c: never one number by a little).
 */
function practisedDoesMore(g: Game): void {
  for (const key of PRACTISED) {
    const def = cardIn(g, key);
    const fc = cardOf(g, def.id)!;
    const face = (tier: number): string => JSON.stringify(faceAt(g, fc, tier)).replace(/\d+/g, "#");
    expect([key, face(1)]).not.toEqual([key, face(0)]);
    const plain = masked(words(g, def, 0));
    expect([key, masked(words(g, def, 1)).filter((s) => !plain.includes(s))]).not.toEqual([key, []]);
  }
}

/** The look-alike gate's fate for a card, by its kind: a follower and a laid source stand on the board, a trick is spent. */
const FATE: Readonly<Record<CardKind, string>> = { follower: "board", source: "board", trick: "discard" };

/** No two cards open alike and part differently (`page.look-alike`), read on `g`'s words at tier 0. */
function openingsTell(g: Game): void {
  const seen: WordsSeen[] = actionCards(g).map((def) => {
    const fc = cardOf(g, def.id);
    return { id: def.id, name: def.name, text: words(g, def, 0), fate: fc === null ? null : FATE[fc.kind] };
  });
  expect(wordsAlike(seen)).toEqual([]);
}

/** Every card at every tier within the words a card holds (`content.card-words`), as the gate reads them. */
function withinTheLine(read: readonly { readonly card: string; readonly tier: number; readonly words: number }[]): void {
  expect(read.length).toBeGreaterThan(0);
  expect(read.filter((r) => r.words > TARGETS["cards.words"].value)).toEqual([]);
}

describe("promise 27 and the words' breaks", () => {
  it("promise 27: a practised card does something its plain form does not", () => {
    practisedDoesMore(game);
    // The cards 11.6 leaves to the pool unit say the same at both tiers until it designs their practised forms.
    for (const key of UNPRACTISED) expect([key, words(game, cardIn(game, key), 1)]).toEqual([key, words(game, cardIn(game, key), 0)]);
  });

  it("break: one number raised (F10's numbers arm), caught by promise 27's example", () => {
    failsItsCheck(() => practisedDoesMore(tuned(game, { practice: "numbers" })));
  });

  it("no two cards open alike and part differently", () => {
    openingsTell(game);
  });

  it("break: two cards opening alike, caught by page.look-alike", () => {
    // A trick worded from the wrong card: Dazzle says the Firefly Squid's words, and the squid stands where Dazzle is spent.
    const squid = cardIn(game, "firefly-squid");
    const dazzle = idOf("dazzle");
    const planted = withFallModule(game, { cardText: (g, card, tier, held) => fallCardText(g, card.id === dazzle ? squid : card, tier, held) });
    failsItsCheck(() => openingsTell(planted));
  });

  it("every card at every tier holds within the words a card holds", async () => {
    withinTheLine(await cardWords(game));
  });

  it("break: a card over budget, caught by content.card-words", async () => {
    // Each card's words with the whole rule of every keyword they name, where a keyword's tooltip should say it.
    const RULE_OF: Readonly<Record<string, string>> = { Vent: "fall.vent", Shell: "fall.shell", Tend: "fall.tend", Gulp: "fall.gulp", Shoal: "fall.shoal", Rich: "fall.rich", Through: "fall.through" };
    const planted = withFallModule(game, {
      cardText: (g, card, tier, held) => {
        const base = fallCardText(g, card, tier, held);
        if (base === null) return null;
        const rules = rulesIn(g);
        return [base, ...Object.entries(RULE_OF).flatMap(([w, id]) => (base.includes(w) ? [rules.find((r) => r.id === id)!.text] : []))].join(" ");
      },
    });
    const read = await cardWords(planted);
    failsItsCheck(() => withinTheLine(read));
  });
});
