// The line's words (unit line-words, T4 round 4; synthesis 2.2, 2.5, 6.3; LN495, LN450, LN494, LN637;
// B5.21-card-words, B5.29-look-alike): every card that carries `mech.line` at both tiers, the fourteen parts and the
// line's rules. The card words are read first on the words' bench (test/fixtures/words-bench.ts: the scaffold's chassis,
// cards of every shape 6.3's pack words, worded by `dataWords`), then on the pack's game once the pool and the pack
// load it. The gate's own readers are used where a gate reads the words: `content.card-words` and `page.look-alike`'s
// `wordsAlike`. Each break runs the same example on a planted copy and is shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, effectText, relicId, setPath, topTier, wordsOf } from "../../../packages/core/src/index.ts";
import type { Ctx } from "../../../packages/lint/src/types.ts";
import { TARGETS } from "../../../harness/targets.ts";
import cardWordsCheck from "../../../packages/lint/src/card-words.ts";
import { workshopFaults } from "../../../packages/lint/src/player-text-words.ts";
import type { WordsSeen } from "../../../packages/lint/src/look-alike.ts";
import lookAlike, { wordsAlike } from "../../../packages/lint/src/look-alike.ts";
import { plan } from "../bible/plan.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { cardFxOf } from "../mechanics/line/data.ts";
import { COUNTS, clauseWords } from "../mechanics/line/effects.ts";
import { PART_KEYS, card, part } from "../content/keys.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { POOL, lineDataOf } from "../mechanics/line/cards.ts";
import { spinTimes } from "../mechanics/line/bar.ts";
import { line } from "../mechanics/line/index.ts";
import { LINE_TUNING, lineTuning } from "../mechanics/line/tuning.ts";
import { partWords } from "../mechanics/line/parts.ts";
import { STYLE, GOD_TRICK_NAME, kindCount, lineCardText, lineRelicText, lineRules, numberWord, rulesAt, shareWord, symbolWords, trickOpWords } from "../mechanics/line/words.ts";
import type { LineTuning } from "../mechanics/types.ts";
import { read } from "./helpers/fight.ts";
import { handUid, lineState, plantFight, plantHand, playIn } from "./helpers/fixture.ts";
import { benchCard, benchGame, benchModule } from "./fixtures/words-bench.ts";

/** A pack card's line data by key (the pool's table). */
const cardDefOfKey = (k: CardKey) => lineDataOf(k)!;

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "only-skating", plan, root: YARD, stamp, workers: 1, plant: null };
/**
 * A root whose manifest names no client (ask T7-lookalike-fixture, carried from round 1): with the client named,
 * page.look-alike's sweep draws the game through the client's engine as well. The words are read off the engine alone.
 */
const noClient: Ctx = { ...ctx, root: new URL("./fixtures/no-client", import.meta.url).pathname };

/** The pack's game, loaded when a test asks: it waits on units pool and pack. */
const pack = async (): Promise<Game> => (await import("../content/index.ts")).game;

const bench = benchGame();
const textOf = (g: Game, c: CardDef, tier: number): string => cardTextAt({ game: g, combat: null }, c, tier);
const benchText = (key: string, tier: number, g: Game = bench): string => textOf(g, benchCard(g, key), tier);

/** `g` with one path of its content set (core `setPath`, as a fork's arm sets it). */
const withPath = (g: Game, path: string, value: unknown): Game => ({ ...g, content: setPath(g.content, path.split("."), value) as Game["content"] });

/** The bench with its module's words swapped (a planted copy). */
const benchWordedBy = (cardText: NonNullable<Mechanic["cardText"]>): Game => ({ ...bench, rules: { ...bench.rules, mechanics: { defining: { ...benchModule, cardText } } } });

/** Every kind's words and where it is once played, as `page.look-alike` reads them: a played card goes to the discard pile, one with Exhaust is used up. */
function seen(g: Game, tier: number): WordsSeen[] {
  return Object.values(g.content.cards).map((c) => ({
    id: c.id,
    name: c.name,
    text: textOf(g, c, tier),
    fate: c.type === "junk" ? null : (tier > 0 ? c.upgraded : c.base).keywords.includes("exhaust") ? "exhausted" : "discard",
  }));
}

/** Whether a card says itself where a landing sends it ("Land: put this on top of your draw pile", "This stays in the line when you land"): the look-alike reading plays each card alone and lands it, so it finds that card elsewhere than another flip. */
const saysWhere = (c: CardDef): boolean => (cardFxOf(c)?.fx ?? []).flat().some((x) => x.do.some((d) => d.act === "top" || d.act === "topAll" || d.act === "hand" || d.act === "redeal" || d.act === "stays"));

/**
 * Whether the pack is not asked about a pair: it names such a card, or it is found by a word alone ("for each foe
 * standing", "discard your hand"), which in this pool is said of the foes and the hand and not of the card.
 */
const goes = (g: Game, pair: string): boolean => pair.includes("only later do their words differ") || Object.values(g.content.cards).some((c) => saysWhere(c) && pair.includes(c.name));

/** Every card's words at every tier of a game. */
const allWords = (g: Game): { readonly name: string; readonly tier: number; readonly text: string }[] =>
  Object.values(g.content.cards).flatMap((c) => Array.from({ length: topTier(g) + 1 }, (_, tier) => ({ name: c.name, tier, text: textOf(g, c, tier) })));

/** A text's sentences. */
const sentences = (text: string): string[] => text.match(/(?:[^.]|\.(?=\d))+\./g)?.map((s) => s.trim()) ?? [];

/**
 * The sentences a card of the line may say in its own words (LN495: what it does, in the rule's own words, and nothing
 * that explains a rule): its points, with a reader's count in the plan's words; its symbols; a reader's Block; a card
 * act. Every other sentence is core's own words for an operation or a keyword of its face (`coreSaid`).
 */
const COUNT = `(?:for each blessing you hold|${Object.values(COUNTS).filter((c) => c.noun !== true).map((c) => c.said).join("|")})`;
const SYMBOL = String.raw`(?:a|two|three|four|five) (?:spins?|grinds?|hand tricks?|flips?)`;
const LINE_SENTENCE: readonly RegExp[] = [
  /^\+\d+ to the line\.$/,
  /^\+\d+ damage\.$/,
  new RegExp(String.raw`^\+\d+ to the line, plus [\d.]+ ${COUNT}\.$`),
  new RegExp(String.raw`^\+[\d.]+ to the line ${COUNT}\.$`),
  /^\+\d+ to the line, plus (?:half |twice |a \w+ of )?the Block of your grind tricks\.$/,
  /^Add (?:half |twice |a \w+ of )?the Block of your grind tricks to the line\.$/,
  new RegExp(String.raw`^${SYMBOL}(?:(?:, | and )${SYMBOL})*\.$`, "i"),
  new RegExp(String.raw`^Gain [\d.]+ Block ${COUNT}\.$`),
  new RegExp(String.raw`^Gain \d+ Block, plus [\d.]+ ${COUNT}\.$`),
  /^Your next spin trick this turn puts (?:one more spin|\w+ more spins) on the bar\.$/,
  /^Your Block lasts another turn\.$/,
  /^Your first wipe-out this fight costs nothing\.$/,
  /^Snap (?:a card|up to \w+ cards) from your hand\.$/,
  /^(?:One|Two) of each kind\.$/,
  /^Gain \d+ Block for each too\.$/,
  /^Ride: the same again\.$/,
];

/** Core's own words for each operation of a card's face at a tier that is no line operation, and for its keywords. */
function coreSaid(g: Game, c: CardDef, tier: number): string[] {
  if (c.type === "junk") return [];
  const face = tier > 0 ? c.upgraded : c.base;
  const ops = face.effect.filter((op) => !(op.op === "mech" && op.id === "line"));
  return [...ops.flatMap((op) => sentences(effectText({ game: g, combat: null }, [op], face))), "Pocket.", "Both.", `${wordsOf(g).exhaust ?? "Exhaust"}.`, ...(c.type === "habit" ? [`${STYLE}.`] : [])];
}

/** The registry's words for each clause of a card at a tier (effects.ts), a sentence each; and for one whose points are said with the card's own, for what else it does. */
const clausesSaid = (g: Game, c: CardDef, tier: number): string[] => (cardFxOf(c)?.fx[tier > 0 ? 1 : 0] ?? []).flatMap((x) => (x.do.length > 1 && x.do[0]!.act === "points" && x.do[0]!.per !== undefined ? [x, { ...x, do: x.do.slice(1) }] : [x])).flatMap((x) => sentences(clauseWords(x, c.type === "habit")));

/** Each sentence of a card's words that is neither the line's own form, nor a clause's, nor core's words for its face: empty when LN495 holds. */
const unsaid = (g: Game, c: CardDef, tier: number): string[] => sentences(textOf(g, c, tier)).filter((s) => !clausesSaid(g, c, tier).includes(s) && !LINE_SENTENCE.some((re) => re.test(s)) && !coreSaid(g, c, tier).includes(s));

/** The words of rules the shared core dropped (synthesis 17; LN637: no blessing says Hold): none is said again. */
const GONE = /\b(?:Hold|half turns?|bails?|bailed|Winded|Ridden|Breath|gifts?)\b/;

/** LN494's machine-written shape, read mechanically: a sentence that stacks three clauses or more with ", and". */
const stacked = (text: string): string[] => sentences(text).filter((s) => s.split(", and ").length > 2);

// ---- the small words --------------------------------------------------------------------------------------------------

describe("the small words every screen reads", () => {
  it("a count of symbols, a list of them with the card's own kind first, a share as a person says it", () => {
    expect([numberWord(1), numberWord(4), numberWord(12)]).toEqual(["one", "four", "12"]);
    expect([kindCount("spin", 1), kindCount("spin", 2), kindCount("hands", 1), kindCount("hands", 3)]).toEqual(["a spin", "two spins", "a hand trick", "three hand tricks"]);
    expect(symbolWords({ flip: 1, grind: 1 }, "flip")).toBe("a flip and a grind");
    expect(symbolWords({ flip: 1, grind: 1 })).toBe("a grind and a flip");
    expect(symbolWords({ spin: 2, hands: 1, flip: 1 }, "hands")).toBe("a hand trick, two spins and a flip");
    expect(symbolWords({})).toBe("");
    expect([0.1, 0.2, 0.5, 1 / 3, 0.37].map(shareWord)).toEqual(["a tenth", "a fifth", "half", "a third", "37%"]);
    expect(GOD_TRICK_NAME).toEqual({ seven20: "720", lastRail: "Last Rail", deadHang: "Dead Hang", fourUnder: "Four Under" });
  });
});

// ---- a card's words ----------------------------------------------------------------------------------------------------

/** The bench's words at tiers 0 and 1. */
const BENCH_WORDS: Readonly<Record<string, readonly [string, string]>> = {
  plain: ["+6 damage.", "+6 damage."],
  plain_block: ["+4 damage. Gain 4 Block.", "+4 to the line. A hand trick. Gain 4 Block."],
  flip_one: ["+9 to the line. A flip.", "+9 to the line. A flip. Draw 1 card."],
  flip_draw: ["+8 to the line. A flip. Draw 1 card.", "+8 to the line. A flip. Draw 1 card."],
  flip_grind: ["+6 to the line. A flip and a grind. Gain 3 Block.", "+6 to the line. A flip and a grind. Gain 3 Block."],
  spin_flip: ["+5 to the line. A spin and a flip.", "+5 to the line. Two spins and a flip."],
  spin_three: ["+6 to the line. Three spins.", "+6 to the line. Three spins."],
  hands_two: ["+3 to the line. Two hand tricks.", "+3 to the line. Three hand tricks."],
  hands_grind: ["+8 to the line. A hand trick and a grind. Gain 4 Block.", "+8 to the line. Two hand tricks and a grind. Gain 4 Block."],
  wind: [
    "+3 to the line. A spin. Your next spin trick this turn puts one more spin on the bar.",
    "+3 to the line. A spin. Your next spin trick this turn puts two more spins on the bar.",
  ],
  crust: ["Two grinds. Gain 6 Block. Your Block lasts another turn.", "Two grinds. Gain 6 Block. Your Block lasts another turn."],
  hang: ["+6 to the line. Three hand tricks. Your first wipe-out this fight costs nothing.", "+6 to the line. Three hand tricks. Your first wipe-out this fight costs nothing."],
  spin_reader: ["+3 to the line, plus 3 for each other spin on the bar. A spin.", "+3 to the line, plus 3 for each other spin on the bar. A spin."],
  grind_wall: ["A grind. Gain 3 Block for each other grind on the bar.", "Two grinds. Gain 3 Block for each other grind on the bar."],
  grind_reader: [
    "+2 to the line, plus 4 for each other grind on the bar. A grind. Gain 2 Block.",
    "+2 to the line, plus 4 for each other grind on the bar. A grind and a hand trick. Gain 2 Block.",
  ],
  flip_reader: ["+3 to the line, plus 5 for each other flip on the bar. A flip.", "+3 to the line, plus 5 for each other flip on the bar. A flip. Draw 1 card."],
  grip_reader: ["+2 to the line, plus 4 for each other hand trick you have a Grip for. A hand trick.", "+2 to the line, plus 4 for each other hand trick you have a Grip for. A hand trick."],
  grip_wall: [
    "+3 to the line. A hand trick. Gain 2 Block for each other hand trick you have a Grip for.",
    "+3 to the line. A hand trick and a grind. Gain 2 Block for each other hand trick you have a Grip for.",
  ],
  mix_reader: ["+2 to the line, plus 3 for each kind on the bar. A flip.", "+2 to the line, plus 3 for each kind on the bar. A flip and a spin."],
  ride_reader: ["+2 damage. +8 to the line for each ride on this line.", "Pocket. +2 to the line, plus 8 for each ride on this line. A hand trick."],
  block_reader: ["Add half the Block of your grind tricks to the line.", "Add half the Block of your grind tricks to the line."],
  god_reader: ["+3 damage. +3 to the line for each blessing you hold.", "+3 damage. +3 to the line for each blessing you hold. Draw 1 card."],
  debt_reader: ["+4 damage. +6 to the line for each debt let go this run.", "+4 damage. +6 to the line for each debt let go this run."],
  burst: ["Exhaust. +4 to the line. A flip. Gain 1 energy.", "Exhaust. +4 to the line. A flip. Gain 2 energy."],
  chassis: ["Gain 5 Block.", "Gain 5 Block. Draw 1 card."],
};

describe("a card's words, from its line data and its face", () => {
  it("every shape of card the pack words, at both tiers: its points, its symbols with its own kind first, its reader in the plan's words, its acts after core's operations", () => {
    expect(topTier(bench)).toBe(1);
    const keys = Object.values(bench.content.cards).map((c) => c.name);
    expect(keys.sort()).toEqual(Object.keys(BENCH_WORDS).sort());
    for (const [k, w] of Object.entries(BENCH_WORDS)) expect([k, benchText(k, 0), benchText(k, 1)]).toEqual([k, ...w]);
  });

  it("the words follow the card's data: a number moved on a face, a symbol added, a reader's step or count changed moves its words", () => {
    const id = (k: string): string => benchCard(bench, k).id;
    expect(benchText("flip_one", 0, withPath(bench, `cards.${id("flip_one")}.base.effect.0.n`, 11))).toBe("+11 to the line. A flip.");
    expect(benchText("flip_one", 0, withPath(bench, `cards.${id("flip_one")}.mech.line.symbols`, [{ flip: 2, spin: 1 }, { flip: 1 }]))).toBe("+9 to the line. Two flips and a spin.");
    expect(benchText("spin_reader", 1, withPath(bench, `cards.${id("spin_reader")}.mech.line.reader.per`, [3, 7]))).toBe("+3 to the line, plus 7 for each other spin on the bar. A spin.");
    const share = withPath(bench, `cards.${id("block_reader")}.mech.line.reader.per`, [1, 2]);
    expect([benchText("block_reader", 0, share), benchText("block_reader", 1, share)]).toEqual(["Add the Block of your grind tricks to the line.", "Add twice the Block of your grind tricks to the line."]);
    expect(benchText("grind_wall", 0, withPath(bench, `cards.${id("grind_wall")}.mech.line.reader.count`, "kinds"))).toBe("A grind. Gain 3 Block for each kind on the bar.");
  });

  it("LN495: every sentence a card of the line says is what it does, in the rule's words or core's, and none explains a rule", () => {
    for (const c of Object.values(bench.content.cards)) for (const tier of [0, 1]) expect([c.name, tier, unsaid(bench, c, tier)]).toEqual([c.name, tier, []]);
  });

  it("LN450, LN637, LN494: no card says a word of a dropped rule, and none stacks clauses with ', and'", () => {
    for (const { name, text } of allWords(bench)) {
      expect([name, text.match(GONE)?.[0] ?? null]).toEqual([name, null]);
      expect([name, stacked(text)]).toEqual([name, []]);
    }
  });

  it("the card operation's clause, as core words a face op by op, says what the card's words say", () => {
    const said = (n: number) => (noun: (k: number) => string) => `${n}${noun(n) === "" ? "" : ` ${noun(n)}`}`;
    expect(trickOpWords("trick", 9, said(9))).toBe("+9 to the line");
    expect(trickOpWords("windUp", 1, said(1))).toBe("your next spin trick this turn puts one more spin on the bar");
    expect(trickOpWords("scabOver", 1, said(1))).toBe("your Block lasts another turn");
    expect(trickOpWords("deathGrip", 1, said(1))).toBe("your first wipe-out this fight costs nothing");
    // The same clauses, as sentences, are the card's own words.
    expect(BENCH_WORDS["crust"]![0]).toContain("Your Block lasts another turn.");
  });

  it("the line words the cards that carry its data; a card of no kind it plays (junk) is the chassis's", () => {
    expect(line.cardText).toBe(lineCardText);
    expect(lineCardText(bench, { type: "junk", id: "j", name: "j", rarity: "special", leaves: "never" } as unknown as CardDef, 0)).toBeNull();
  });
});

// ---- the gate's readings ---------------------------------------------------------------------------------------------------

describe("content.card-words: a card's words fit its face", () => {
  it("every bench card, at every tier, is inside cards.words, read as the gate reads it", async () => {
    const v = await cardWordsCheck.run(bench, ctx);
    expect(v.state, v.evidence).toBe("pass");
    expect(v.value).toBeLessThanOrEqual(TARGETS["cards.words"].value);
  });

  it("break: a card past the budget (the Hands Block reader's words said three times over), caught by content.card-words", async () => {
    const long = benchWordedBy((g, c, tier, held) => {
      const own = benchModule.cardText!(g, c, tier, held);
      return c.name === "grip_wall" && own !== null ? Array(3).fill(own).join(" ") : own;
    });
    const v = await cardWordsCheck.run(long, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.path)).toEqual([`content cards.${benchCard(bench, "grip_wall").id}`]);
  });

  it("the pack: every card the game deals, at every tier, is inside cards.words", async () => {
    const g = await pack();
    const v = await cardWordsCheck.run(g, ctx);
    expect(v.state, v.evidence).toBe("pass");
    expect(v.value).toBeLessThanOrEqual(TARGETS["cards.words"].value);
  });

  // 2026-12-22, played: a wordy card's picture was a strip in a full hand. Measured on the page with eight cards held at
  // 1440 by 810, every rule of up to this many letters leaves its card a picture 48 px tall or more.
  const LETTERS = 110;
  it("the pack: every offered card's words leave it a picture in a full hand", async () => {
    const game = await pack();
    const said = (Object.keys(POOL) as CardKey[])
      .map((k) => game.content.cards[card(k)]!)
      .filter((c) => c !== undefined && c.rarity !== "special")
      .flatMap((c) => [0, 1].map((tier) => cardTextAt({ game, combat: null }, c, tier).replace(/[[\]]/g, "")));
    expect(said.length).toBeGreaterThan(300);
    expect(said.filter((t) => t.length > LETTERS)).toEqual([]);
  });
});

describe("page.look-alike: no two cards open alike and differ in what stays or leaves", () => {
  it("the bench lists no look-alike pair at either tier, read by the gate's own reader", () => {
    for (const tier of [0, 1]) expect(wordsAlike(seen(bench, tier))).toEqual([]);
    // Past the game's own form ("+N to the line."), two flips open "A flip.": alike, and neither leaves.
    expect(sentences(benchText("flip_one", 0))[1]).toBe(sentences(benchText("flip_draw", 0))[1]);
  });

  it("break: a card that exhausts says so last, as the chassis does, and opens alike with flips that stay; caught by page.look-alike's reader", () => {
    expect(benchText("burst", 0)).toBe("Exhaust. +4 to the line. A flip. Gain 1 energy.");
    const last = benchWordedBy((g, c, tier, held) => {
      const own = benchModule.cardText!(g, c, tier, held);
      return own !== null && own.startsWith("Exhaust. ") ? `${own.slice("Exhaust. ".length)} Exhaust.` : own;
    });
    expect(benchText("burst", 0, last)).toBe("+4 to the line. A flip. Gain 1 energy. Exhaust.");
    expect(wordsAlike(seen(last, 0))).toEqual([
      'words: flip_one and burst open alike ("A flip."), and once its turn has ended flip_one is at discard and burst at exhausted',
      'words: flip_draw and burst open alike ("A flip."), and once its turn has ended flip_draw is at discard and burst at exhausted',
    ]);
  });

  it("the pack: no card the line words opens alike with another and differs in what stays or leaves, read by the check playing each card", async () => {
    const g = await pack();
    const lines = Object.values(g.content.cards).filter((c) => lineCardText(g, c, 0) !== null).map((c) => c.name);
    const mine = (pair: string): boolean => !goes(g, pair) && lines.some((n) => pair.includes(` ${n} and `) || pair.includes(`: ${n} and `) || pair.includes(` and ${n} open`));
    for (const tier of [0, 1]) expect(wordsAlike(seen(g, tier)).filter(mine)).toEqual([]);
    const v = await lookAlike.run(g, noClient);
    expect((v.entries ?? []).map((e) => e.path).filter(mine), v.evidence).toEqual([]);
  });

  it("the pack: a reader's words say what playing it adds, read off the engine (the line's points, her Block)", async () => {
    const g = await pack();
    const plainFight = Object.values(g.content.cases).find((c) => {
      const l = c.mech?.["line"] as { readonly kinds?: readonly string[]; readonly ultimate?: string } | undefined;
      return c.act === 1 && c.tier === "normal" && l?.kinds !== undefined && !l.kinds.includes("grind") && l.ultimate === undefined;
    })!;
    // Each reader after the feeders that put its count on the bar (and Lean On It after two grind tricks' Block).
    const cases: readonly { readonly reader: CardKey; readonly before: readonly CardKey[] }[] = [
      { reader: "carve", before: ["three_sixty"] },
      { reader: "darkslide", before: ["fifty_fifty", "long_rail"] },
      { reader: "showboat", before: ["kickflip", "double_flip"] },
      { reader: "hold_tight", before: ["tail_grab", "hang_on"] },
      { reader: "dig_in", before: ["fifty_fifty", "long_rail"] },
      { reader: "late_grab", before: ["tail_grab", "hang_on"] },
      { reader: "lean_on_it", before: ["fifty_fifty", "boardslide"] },
    ];
    for (const c of cases) {
      const hand = [...c.before, c.reader];
      let s = plantHand(g, plantFight(plainFight.id, [...hand, "ollie", "ollie", "ollie"], {}, g), hand);
      for (const k of c.before) playIn(g, s, handUid(g, s, k));
      const l = lineState(g, s);
      const block = read(g, s).enc.player.block;
      const counts: Readonly<Record<string, number>> = { otherSpins: l.bar.spin, otherGrinds: l.bar.grind, otherFlips: l.bar.flip, handsWithGrip: Math.min(l.bar.hands, l.grip), grindBlock: c.before.reduce((n, k) => n + (POOL[k].block?.[0] ?? 0), 0) };
      const points = l.trickPoints + l.plainPoints;
      playIn(g, s, handUid(g, s, c.reader));
      const after = lineState(g, s);
      const text = textOf(g, g.content.cards[card(c.reader)]!, 0);
      const d = cardDefOfKey(c.reader);
      const n = counts[d.reader!.count]!;
      const own = /^\+(\d+) (?:to the line|damage)[.,]/.exec(text);
      const each = /to the line, plus ([\d.]+) for each |\+([\d.]+) to the line for each /.exec(text);
      const leans = /[Tt]he Block of your grind tricks/.test(text);
      // "Gain 5 Block, plus 4 for each …" is the card's own Block and the reader's in one sentence.
      const blockSaid = /Gain (?:(?<own>\d+) Block, plus )?(?<per>[\d.]+)(?: Block)? for each /.exec(text)?.groups;
      const addsSaid = Number(own?.[1] ?? 0) + (each === null ? 0 : Number(each[1] ?? each[2]) * n) + (leans ? n : 0);
      const blockGot = read(g, s).enc.player.block - block;
      const ownBlock = sentences(text).reduce((sum, x) => sum + Number(/^Gain (\d+) Block\.$/.exec(x)?.[1] ?? 0), 0);
      expect([c.reader, n > 0, after.trickPoints + after.plainPoints - points, blockGot]).toEqual([c.reader, true, addsSaid, ownBlock + Number(blockSaid?.["own"] ?? 0) + Number(blockSaid?.["per"] ?? 0) * n]);
    }
  });

  // Sign Here (debt/fight.ts, unit debt-fight) is worded by the chassis, Exhaust last: "Draw 2 cards. ... Exhaust." opens
  // alike with Scout's "Draw 2 cards.", and the one exhausts. Its own clause first, or the debt's words with Exhaust first,
  // clears it; then this is the whole pack's reading.
  it("the pack: page.look-alike lists no pair at all, the chassis's cards and Sign Here's among them", async () => {
    const g = await pack();
    for (const tier of [0, 1]) expect(wordsAlike(seen(g, tier)).filter((pair) => !goes(g, pair))).toEqual([]);
    const v = await lookAlike.run(g, noClient);
    expect((v.entries ?? []).filter((e) => !goes(g, e.path)), v.evidence).toEqual([]);
  });

  it("the pack: every card the line words follows LN495's sentences, says no dropped rule and stacks no clauses", async () => {
    const g = await pack();
    for (const c of Object.values(g.content.cards)) for (const tier of [0, 1]) if (lineCardText(g, c, tier) !== null) expect([c.name, tier, unsaid(g, c, tier)]).toEqual([c.name, tier, []]);
    for (const { name, text } of allWords(g)) expect([name, text.match(GONE)?.[0] ?? null, stacked(text)]).toEqual([name, null, []]);
  });
});

// ---- the parts ------------------------------------------------------------------------------------------------------------

describe("the parts' words", () => {
  it("each of the first fourteen says what it does at the line's numbers, in a player's words", () => {
    const words = PART_KEYS.slice(0, 14).map((k) => partWords(k, LINE_TUNING));
    expect(words).toEqual([
      "The second trick of a kind you play in a turn puts one more symbol of that kind on the bar.",
      "When you ride on, nothing comes off the bar, and what you have most of gets one more. When you land, one of it stays.",
      "Start each fight with 2 Grip, and 1 more for every three hand tricks in your deck.",
      "Gain 4 Block for each grind you put on the bar.",
      "Every landing deals a tenth more for each blessing you hold.",
      "Every trick adds 1 more to the line for each blessing you hold.",
      "If you end your turn with no Block, gain 10.",
      "Your first trick each turn adds 6 more to the line for each energy of its printed cost.",
      "Gain 3 Block for each spin you put on the bar.",
      "Each turn, gain 1 Block for every card your deck is short of 20.",
      "Draw 3 more cards on the first turn of a fight, and after every ride.",
      "Gain 20 Block for each Ultimate you land.",
      "Gain 15 Block when you land three kinds, and 40 when you land all four.",
      "Every landing deals 10 more, and 20 more for each ride on this line.",
    ]);
    expect(workshopFaults(words.map((text, i) => ({ where: `relics.${PART_KEYS[i]}.says`, text })))).toEqual([]);
    for (const text of words) expect([text, text.match(GONE)?.[0] ?? null, stacked(text)]).toEqual([text, null, []]);
  });

  it("a part's numbers are the tuning's: a number moved moves its words", () => {
    const t: LineTuning = { ...LINE_TUNING, parts: { ...LINE_TUNING.parts, bellMetal: 2, wheelsShare: 0.2, organTrucks: 3, trenchWheels: 5 } };
    const at = (k: PartKey) => partWords(k, t);
    expect([at("bell_metal_bearings"), at("gods_wheels"), at("organ_trucks"), at("trench_wheels")]).toEqual([
      "The second trick of a kind you play in a turn puts two more symbols of that kind on the bar.",
      "Every landing deals a fifth more for each blessing you hold.",
      "Gain 3 Block for each grind you put on the bar.",
      "Every landing deals 10 more, and 5 more for each ride on this line.",
    ]);
  });

  it("the line words each part as a relic by its id, at the game's tuning, and no other relic", () => {
    expect(line.relicText).toBe(lineRelicText);
    const relic = (id: string) => ({ id: relicId(id), name: id, rarity: "common" as const, passives: {} as never });
    expect(lineRelicText(bench, relic(part("toe_caps")))).toBe("Each turn, gain 1 Block for every card your deck is short of 20.");
    expect(lineRelicText(benchGame({ parts: { ...LINE_TUNING.parts, toeCaps: 15 } }), relic(part("toe_caps")))).toBe("Each turn, gain 1 Block for every card your deck is short of 15.");
    expect(lineRelicText(bench, relic("another_relic"))).toBeNull();
  });
});

// ---- the rules (they read bar.ts `spinTimes`: run once unit line-bar lands) -----------------------------------------------

describe("the line's rules", () => {
  it("one entry a rule, each with an id of the line's and sentences a player reads, at the line's numbers", () => {
    const rules = lineRules();
    expect(line.rules).toEqual(rules);
    expect(new Set(rules.map((r) => r.id)).size).toBe(rules.length);
    for (const r of rules) expect([r.id, r.text]).toEqual([expect.stringMatching(/^line\.[a-z0-9-]+$/), expect.stringMatching(/^[A-Z].*\.$/)]);
    expect(workshopFaults(rules.map((r) => ({ where: r.id, text: r.text })))).toEqual([]);
    for (const r of rules) expect([r.id, r.text.match(GONE)?.[0] ?? null, stacked(r.text)]).toEqual([r.id, null, []]);
    const text = (id: string) => rules.find((r) => r.id === id)!.text;
    expect(text("line.closing")).toContain("2, then 4, 8, 16, doubling each turn");
    expect(text("line.closing")).toContain("Your Block stops it.");
    expect(text("line.wipe-out")).toContain("you lose 4 more health and have one energy less next turn. You keep the line.");
    expect(text("line.spot-grind")).toBe("At a grind spot, gain 3 Block for each grind you put on the bar.");
    for (const k of ["line.last-rail", "line.dead-hang", "line.four-under", "line.lead"]) expect(rules.map((r) => r.id)).toContain(k);
  });

  it("the spin rules say the landing's own multipliers, one to five spins, at a spin spot too", () => {
    const t = LINE_TUNING;
    const rules = rulesAt(t);
    const spin = rules.find((r) => r.id === "line.spin")!.text;
    const spot = rules.find((r) => r.id === "line.spot-spin")!.text;
    for (const n of [1, 2, 3, 4]) {
      expect(spin).toContain(`×${Number(spinTimes(t, n, false).toFixed(2))}`);
      expect(spot).toContain(`×${Number(spinTimes(t, n, true).toFixed(2))}`);
    }
    expect(spin).toContain(`Four spins is a 720: ×${Number(spinTimes(t, 4, false).toFixed(2))}.`);
    expect(spin).toContain(`Each spin past four adds ${Number((spinTimes(t, 5, false) - spinTimes(t, 4, false)).toFixed(2))}.`);
    // 2026-12-19, LN605: the owner's figures, as the rule says them.
    expect(lineRules().find((r) => r.id === "line.spin")!.text).toBe("Spin multiplies a landing: ×1.25 for one spin, ×1.5 for two, ×1.75 for three. Four spins is a 720: ×4. Each spin past four adds 0.5.");
  });

  it("the rules follow the tuning, and are the game's own (core `rulesAt`)", () => {
    const text = (t: LineTuning, id: string) => rulesAt(t).find((r) => r.id === id)?.text;
    expect(text(LINE_TUNING, "line.landing")).toContain("The damage of plain cards goes on after that, and is not multiplied.");
    // LN665, LN666: the additions, said at the tuning's numbers.
    expect(text(LINE_TUNING, "line.mix")).toBe("Each symbol on the bar adds 0.25 to the multiplier, on top of spin's. Two kinds on the bar add 0.5 more. Three kinds add 1. All four add 2.");
    expect(text({ ...LINE_TUNING, closing: { ...LINE_TUNING.closing, first: 3 } }, "line.closing")).toContain("3, then 6, 12, 24");
    const moved = benchGame({ closing: { ...LINE_TUNING.closing, first: 3 } });
    expect(line.rulesAt!(moved)).toEqual(rulesAt({ ...LINE_TUNING, closing: { ...LINE_TUNING.closing, first: 3 } }));
  });

});

// ---- the gods' words the line's rows name (the data is unit debt-hub's) ----------------------------------------------------

describe("LN637: the blessings' names and words", () => {
  it("no blessing is named Grip, none says Hold, and none is named Speed", () => {
    for (const b of blessingsOf(DEBT_TUNING)) {
      expect([b.id, b.name]).not.toEqual([b.id, expect.stringMatching(/\b(?:Grip|Speed)\b/i)]);
      expect([b.id, /\bHold\b/.test(b.says)]).toEqual([b.id, false]);
      expect([b.id, stacked(b.says)]).toEqual([b.id, []]);
    }
  });
});

// ---- a sum of coin says who pays it ---------------------------------------------------------------------------------------

/**
 * Regression (2026-12-24): the Dumpster Key said "you can throw one of yours away for 30 coin", and two people who had never
 * seen it each believed that they would be paid 30.
 */
describe("a sum of coin in the game's words", () => {
  const ways = /\b(?:pay|pays|paying|costs?|takes?|lose|get|gain|leaves|you have|you hold|for you|there are|comes down with)\b/i;
  const sums = (text: string): string[] => sentences(`${text.replace(/\.$/, "")}.`).filter((x) => /\d+ (?:more )?coin/.test(x));
  it("says whether she pays it or gets it, on every part, every card and in every place's rule", async () => {
    const g = await pack(), { spotKeys, spotSays } = await import("../mechanics/line/spots.ts");
    const said = [
      ...PART_KEYS.map((k) => [k, partWords(k, lineTuning(g))] as const),
      ...allWords(g).map((c) => [c.name, c.text] as const),
      ...spotKeys().flatMap((k) => [false, true].flatMap((hard) => { const x = spotSays(k, hard); return x === null ? [] : [[k, x.says] as const, [k, x.rule] as const]; })),
    ].flatMap(([who, text]) => sums(text).map((x) => [who, x] as const));
    expect(said.length).toBeGreaterThan(20);
    expect(said.filter(([, x]) => !ways.test(x))).toEqual([]);
    expect(ways.test("When you skip a card, you can throw one of yours away for 30 coin.")).toBe(false);
  });
  it("the Dumpster Key says that she pays", async () => {
    expect(partWords("dumpster_key", lineTuning(await pack()))).toBe("When you skip a card, you can pay 30 coin to throw one of yours away.");
  });
});
