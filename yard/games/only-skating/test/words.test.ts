// The line's words (unit line-words; synthesis sections 2, 8 and 11.1; B5.21-card-words, B5.29-look-alike): every
// card that carries `mech.line` at both tiers, the twelve parts' words and the line's rules. The cards are the probe
// pack's 31 kinds as `cards.ts` makes them, in the line's fixture game (test/helpers/fixture.ts: the scaffold's
// chassis, the real `line` and `debt` and their tunings). The gate's own readers are used where a gate reads the
// words: `content.card-words` and `page.look-alike`'s `wordsAlike`. Each break runs the same example on a planted copy
// and is shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, setPath, topTier } from "../../../packages/core/src/index.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import { TARGETS } from "../../../harness/targets.ts";
import cardWordsCheck, { cardWords as gateCardWords } from "../../../harness/checks/content/card-words.check.ts";
import { workshopFaults } from "../../../harness/checks/engine/player-text-words.check.ts";
import type { WordsSeen } from "../../../harness/checks/page/look-alike.check.ts";
import lookAlike, { wordsAlike } from "../../../harness/checks/page/look-alike.check.ts";
import { plan } from "../bible/plan.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { CARD_KEYS, PART_KEYS, card } from "../content/keys.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { lineDataOf } from "../mechanics/line/cards.ts";
import { line } from "../mechanics/line/index.ts";
import { spinTimes } from "../mechanics/line/landing.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { lineCardText, lineRules, partWords, rulesAt } from "../mechanics/line/words.ts";
import { fixture, withLine, withTuning } from "./helpers/fixture.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "only-skating", plan, root: YARD, stamp, workers: 1, plant: null };
/**
 * A root whose manifest names no client (ask T7-lookalike-fixture): with the slice's client named, page.look-alike's
 * sweep drew the line's fixture game through the client's engine, which observes with the real pack and threw on the
 * fixture's foes. The fixture's words are read off the engine alone.
 */
const noClient: Ctx = { ...ctx, root: new URL("./fixtures/no-client", import.meta.url).pathname };

/** `g` with one path of its content set (core `setPath`, as a fork's arm sets it). */
const withPath = (g: Game, path: string, value: unknown): Game => ({ ...g, content: setPath(g.content, path.split("."), value) as Game["content"] });

/** The fixture with the line's words swapped (a planted copy). */
const wordedBy = (cardText: NonNullable<Mechanic["cardText"]>): Game => withLine({ ...(line as unknown as Mechanic), cardText });

const game = fixture;
const cardOf = (g: Game, k: CardKey): CardDef => g.content.cards[card(k)]!;
const textAt = (k: CardKey, tier: number, g: Game = game): string => cardTextAt({ game: g, combat: null }, cardOf(g, k), tier);

/** Section 8's words, as the line says them, at tiers 0 and 1 (a fix adds 3 to a trick and 1 to a reader's step). */
const WORDS: Readonly<Partial<Record<CardKey, readonly [string, string]>>> = {
  ollie: ["+6 to the line.", "+9 to the line."],
  boneless: ["+4 to the line. Gain 4 Block.", "+7 to the line. Gain 4 Block."],
  kickflip: ["+7 to the line. A flip.", "+10 to the line. A flip."],
  heelflip: ["+3 to the line. A flip.", "+6 to the line. A flip."],
  pressure_flip: ["+5 to the line. A flip. Rattle a foe.", "+8 to the line. A flip. Rattle a foe."],
  late_flip: ["+4 to the line, and 5 more if the line is spinning. A flip.", "+7 to the line, and 6 more if the line is spinning. A flip."],
  roll_away: ["+3 to the line, and 6 more for each flip in the line.", "+6 to the line, and 7 more for each flip in the line."],
  fifty_fifty: ["+4 to the line. A grind. Gain 4 Block.", "+7 to the line. A grind. Gain 4 Block."],
  boardslide: ["+3 to the line. A grind. Gain 6 Block.", "+6 to the line. A grind. Gain 6 Block."],
  nosegrind: ["+6 to the line. A grind. Gain 8 Block.", "+9 to the line. A grind. Gain 8 Block."],
  crooked_grind: ["+4 to the line. A grind. If the line has ridden, draw 1 card.", "+7 to the line. A grind. If the line has ridden, draw 1 card."],
  pop_out: ["+3 to the line, and 6 more for each grind in the line.", "+6 to the line, and 7 more for each grind in the line."],
  tail_grab: ["+4 to the line. A grab with 1 Hold.", "+7 to the line. A grab with 1 Hold."],
  melon: ["+3 to the line. A grab with 1 Hold. Draw 1 card.", "+6 to the line. A grab with 1 Hold. Draw 1 card."],
  stalefish: ["+2 to the line. A grab with 2 Hold.", "+5 to the line. A grab with 2 Hold."],
  hang_on: ["+3 to the line, and 6 more for each turn the line has ridden.", "+6 to the line, and 7 more for each turn the line has ridden."],
  frontside_180: ["+3 to the line. A spin of a half turn.", "+6 to the line. A spin of a half turn."],
  kick_turn: ["+3 to the line. A spin of a half turn. Gain 3 Block.", "+6 to the line. A spin of a half turn. Gain 3 Block."],
  three_sixty: ["+4 to the line. A spin of two half turns.", "+7 to the line. A spin of two half turns."],
  five_forty: ["+5 to the line. A spin of three half turns.", "+8 to the line. A spin of three half turns."],
  wind_up: ["If the line has a spin trick when it lands, it turns a half turn more.", "If the line has a spin trick when it lands, it turns a half turn more. Draw 1 card."],
  owe_it: ["+3 to the line, and 4 more for each gift of the gods you have.", "+6 to the line, and 5 more for each gift of the gods you have."],
  ask_them: ["You owe one more debt. Gain 2 energy. Draw 2 cards.", "You owe one more debt. Gain 2 energy. Draw 3 cards."],
  borrowed_air: ["+3 to the line. A spin of two half turns. You owe one more debt.", "+6 to the line. A spin of two half turns. You owe one more debt."],
  everybody_falls: ["+10 to the line, and 10 more if your line has bailed this fight.", "+13 to the line, and 11 more if your line has bailed this fight."],
  scout_the_spot: [
    "Look at the top 3 cards of your draw pile and take the best. If you scouted already this turn, take all 3.",
    "Look at the top 3 cards of your draw pile and take the best. If you scouted already this turn, take all 3. Draw 1 card.",
  ],
  mixtape: ["+2 to the line, and 2 more for each kind of trick in the line.", "+5 to the line, and 3 more for each kind of trick in the line."],
  bail_out: ["Take half the line out as Block.", "Take half the line out as Block. Draw 1 card."],
  carve: ["+4 to the line. Slow a foe.", "+7 to the line. Slow a foe."],
};

/** Every kind's words and where it is once played, as `page.look-alike` reads them: a played card goes to the discard pile, one with Exhaust is used up, junk is never played. */
function seen(g: Game, tier: number): WordsSeen[] {
  return Object.values(g.content.cards).map((c) => ({
    id: c.id,
    name: c.name,
    text: cardTextAt({ game: g, combat: null }, c, tier),
    fate: c.type === "junk" ? null : (tier > 0 ? c.upgraded : c.base).keywords.includes("exhaust") ? "exhausted" : "discard",
  }));
}

describe("a card's words, from its line data and its face", () => {
  it("the line words every card that carries line data, at both tiers, as section 8 says them; Brace and Lockdown are the chassis's", () => {
    expect(topTier(game)).toBe(1);
    expect(line.cardText).toBe(lineCardText);
    const worded = CARD_KEYS.filter((k) => lineDataOf(k) !== null);
    expect(worded.sort()).toEqual(Object.keys(WORDS).sort());
    for (const k of worded) expect([k, textAt(k, 0), textAt(k, 1)]).toEqual([k, ...WORDS[k]!]);
    for (const k of ["brace", "lockdown"] as const) {
      expect(lineCardText(game, cardOf(game, k), 0)).toBeNull();
      expect([textAt(k, 0), textAt(k, 1)]).toEqual(k === "brace" ? ["Gain 5 Block.", "Gain 8 Block."] : ["Gain 11 Block.", "Gain 14 Block."]);
    }
  });

  it('a trick\'s words begin "+N to the line", N its face\'s number at each tier; a card that is no trick never begins so', () => {
    for (const k of CARD_KEYS) {
      const d = lineDataOf(k);
      for (const tier of [0, 1] as const) {
        const text = textAt(k, tier);
        if (d?.trick === true) expect([k, text]).toEqual([k, expect.stringMatching(new RegExp(`^\\+${d.adds[tier]} to the line[.,]`))]);
        else expect([k, text]).toEqual([k, expect.not.stringMatching(/^\+/)]);
        expect(text).not.toMatch(/not built|undefined|NaN|\[object|\.\.|  /);
      }
    }
  });

  it("the words follow the card's data: a number moved on a face, a kind changed or a Hold added moves its words", () => {
    const moved = withPath(withPath(game, "cards.kickflip.base.effect.0.n", 8), "cards.kickflip.mech.line.adds", [8, 11]);
    expect(textAt("kickflip", 0, moved)).toBe("+8 to the line. A flip.");
    const kind = withPath(game, "cards.kickflip.mech.line.kind", "grind");
    expect(textAt("kickflip", 1, kind)).toBe("+10 to the line. A grind.");
    const hold = withPath(game, "cards.tail_grab.mech.line.hold", 2);
    expect(textAt("tail_grab", 0, hold)).toBe("+4 to the line. A grab with 2 Hold.");
    const stepped = withPath(game, "cards.pop_out.mech.line.reader.per", [9, 10]);
    expect(textAt("pop_out", 0, stepped)).toBe("+3 to the line, and 9 more for each grind in the line.");
  });

  it("the words follow the forks' switches: Roll Away at seven a flip, a second Scout that draws one", () => {
    const seven = withTuning({ quickLine: "seven" });
    expect([textAt("roll_away", 0, seven), textAt("roll_away", 1, seven)]).toEqual(["+3 to the line, and 7 more for each flip in the line.", "+6 to the line, and 8 more for each flip in the line."]);
    const drawOne = withTuning({ scoutTwice: "drawOne" });
    expect(textAt("scout_the_spot", 0, drawOne)).toBe("Look at the top 3 cards of your draw pile and take the best. If you scouted already this turn, also draw 1 card.");
  });
});

describe("content.card-words: a card's words fit its face", () => {
  it(`every card the game deals, at every tier, is inside cards.words, read as the gate reads it`, async () => {
    const read = await gateCardWords(game);
    expect(read).toHaveLength(Object.keys(game.content.cards).length * 2);
    const v = await cardWordsCheck.run(game, ctx);
    expect(v.state, v.evidence).toBe("pass");
    expect(v.value).toBeLessThanOrEqual(TARGETS["cards.words"].value);
  });

  it("break: a card past the budget (Scout the Spot's words said three times over), caught by content.card-words", async () => {
    const long = wordedBy((g, c, tier) => (c.id === card("scout_the_spot") ? Array(3).fill(lineCardText(g, c, tier)).join(" ") : lineCardText(g, c, tier)));
    const v = await cardWordsCheck.run(long, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.path)).toEqual([`content cards.${card("scout_the_spot")}`]);
  });
});

describe("page.look-alike: no two cards open alike and differ in what stays or leaves", () => {
  it("the pack's words list no look-alike pair at either tier, read by the gate's own reader and by the check playing each card", async () => {
    for (const tier of [0, 1]) expect(wordsAlike(seen(game, tier))).toEqual([]);
    // Past the game's own form ("+N to the line."), the flips all open "A flip.": alike, and none leaves.
    expect(textAt("kickflip", 0).split(". ")[1]).toBe(textAt("heelflip", 0).split(". ")[1]);
    const v = await lookAlike.run(game, noClient);
    expect(v.state, v.evidence).toBe("pass");
  });

  it("break: two cards opening alike that differ in what stays (Heelflip made to exhaust), caught by page.look-alike", async () => {
    const exhausts = withPath(withPath(game, "cards.heelflip.base.keywords", ["exhaust"]), "cards.heelflip.upgraded.keywords", ["exhaust"]);
    expect(textAt("heelflip", 0, exhausts)).toBe("+3 to the line. A flip. Exhaust.");
    const pairs = wordsAlike(seen(exhausts, 0));
    expect(pairs.some((p) => p.includes("Kickflip and Heelflip open alike") && p.includes('"A flip."'))).toBe(true);
    const v = await lookAlike.run(exhausts, noClient);
    expect(v.state).toBe("fail");
    expect((v.entries ?? []).map((e) => e.path).filter((p) => p.includes("Kickflip and Heelflip"))).toEqual([
      'words: Kickflip and Heelflip open alike ("A flip."), and once its turn has ended Kickflip is at discard and Heelflip at exhausted',
    ]);
  });
});

describe("the parts' words", () => {
  it("each of the twelve parts says what it does, at the line's and the debt's numbers, in a player's words", () => {
    const said = PART_KEYS.map((k) => partWords(k));
    expect(said).toEqual([
      "Your second spin trick each turn turns a half turn more.",
      "Every new line starts with 1 Hold.",
      "Every grind that gives Block gives 2 more.",
      "Your first trick each turn adds 3 more, if it has a kind.",
      "Your first trick each turn adds 2 more if the line has ridden.",
      "Every half turn you spin gives 1 Block.",
      "A landing with all four kinds of trick in it deals a quarter more.",
      "A bail keeps a third of the line.",
      "The first bail each fight does not happen.",
      "Every trick adds 1 more for each gift of the gods you have.",
      "A Bailiff comes in at half his health.",
      "While a Bailiff stands, every trick adds 2 more.",
    ]);
    expect(workshopFaults(PART_KEYS.map((k) => ({ where: `relics.${k}.says`, text: partWords(k) })))).toEqual([]);
  });

  it("a part's numbers are the tuning's: Bell-Metal Bearings on the first spin trick, trucks at 3, the Receipt at a third", () => {
    const t = { ...LINE_TUNING, bellMetal: "first" as const, parts: { ...LINE_TUNING.parts, trucksBlock: 3, patchworkKinds: 3 } };
    const at = (k: PartKey) => partWords(k, t, { ...DEBT_TUNING, receipt: 1 / 3 });
    expect([at("bell_metal_bearings"), at("organ_pipe_trucks"), at("patchwork_deck"), at("bailiffs_receipt")]).toEqual([
      "Your first spin trick each turn turns a half turn more.",
      "Every grind that gives Block gives 3 more.",
      "A landing with three kinds of trick in it deals a quarter more.",
      "A Bailiff comes in at a third of his health.",
    ]);
  });
});

describe("the line's rules", () => {
  it("one entry a rule, each with an id of the line's and words a player reads, at the line's numbers", () => {
    const rules = lineRules();
    expect(line.rules).toEqual(rules);
    expect(new Set(rules.map((r) => r.id)).size).toBe(rules.length);
    for (const r of rules) expect([r.id, r.text]).toEqual([expect.stringMatching(/^line\.[a-z-]+$/), expect.stringMatching(/^[A-Z"].*\.$/)]);
    expect(workshopFaults(rules.map((r) => ({ where: r.id, text: r.text })))).toEqual([]);
    const text = (id: string) => rules.find((r) => r.id === id)!.text;
    expect(text("line.closing")).toContain(`${LINE_TUNING.closing} more for each turn it has ridden`);
    expect(text("line.spot")).toContain(`adds ${LINE_TUNING.spotBonus} more`);
    expect(text("line.spin")).toContain("Four half turns, a 720, land at ×4");
  });

  it("the spin rule says the landing's own multipliers, one to five half turns, on both arms of fork step-720", () => {
    for (const step720 of ["four", "curve"] as const) {
      const t = { ...LINE_TUNING, step720 };
      const spin = rulesAt(t).find((r) => r.id === "line.spin")!.text;
      for (const half of [1, 2, 3, 4, 5]) expect(spin).toContain(`×${Number(spinTimes(t, half).toFixed(2))}`);
    }
  });

  it("the rules follow the switches: the ride on fork unwind's other arm, an energy on fork ride-pays', a draw on fork draw-grows'", () => {
    const t = { ...LINE_TUNING, unwind: "turn" as const, ridePays: "energy" as const, drawGrows: "perFour" as const, closing: 3 };
    const rules = rulesAt(t);
    const text = (id: string) => rules.find((r) => r.id === id)?.text;
    expect(text("line.ride")).toContain("its spin does not");
    expect(text("line.closing")).toContain("3 more for each turn it has ridden");
    expect(text("line.ride-pays")).toBe("On a turn your line rode into, you have 1 more energy.");
    expect(text("line.draw-grows")).toBe("You draw 1 more card each turn for each 4 cards in your deck past 10.");
    expect(lineRules().map((r) => r.id)).not.toContain("line.ride-pays");
  });
});
