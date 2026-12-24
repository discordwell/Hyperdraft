// What each cage card grows with: the cage's `scales` (LN14; synthesis 8.7 and 13.1, its `scales` row; X4-contract
// "What HJ added"), read against the card's own words by the plan's `scalesSaid` (B5.24-scales-said; the gate's
// `mechanic.scales-said`). T4 unit "words". The cards are the probe pack's 53 kinds as `cardDefOf` makes them, on the
// scaffold's chassis, with the real `cage` and a stand-in for the dare's words (the dare words its own bet; its test is
// the dare unit's). Each break runs the same example on a planted copy and is shown caught. A3 r1: the probe's kinds as
// the pool rewrites them, each growing with what the skeleton names (content/pool/skeleton.ts `reads`); the pool's new
// kinds are each part's to test, and the gate's mechanic.scales-said reads every card of the pack.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, topTier } from "../../../packages/core/src/index.ts";
import { moduleData } from "../../../packages/discover/src/scalers.ts";
import type { Ctx } from "../../../packages/lint/src/types.ts";
import saidCheck from "../../../packages/lint/src/mechanic/scales-said.ts";
import scalesCheck from "../../../packages/lint/src/mechanic/scales.ts";
import { game as beast } from "../content/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { plan } from "../bible/plan.ts";
import { cage } from "../mechanics/cage/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, cardDefOf, kindId } from "../mechanics/cage/cards.ts";
import { GROWS_WITH, cageScales } from "../mechanics/cage/scales.ts";
import { cageCardText, cageOpText } from "../mechanics/cage/words.ts";
import type { ScalesCount } from "../mechanics/types.ts";
import { DARE, SCALES_COUNTS } from "../mechanics/types.ts";
import { CARDS as SKELETON } from "../content/pool/skeleton.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "beast", plan, root: YARD, stamp, workers: 1, plant: null };

/** The probe's 53 kinds, as the pool's parts rewrite them (A3 r1). */
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => (SKELETON as Readonly<Record<string, { readonly probe: boolean } | undefined>>)[k]?.probe === true);

/** The dare's bet in words of its own, so a dare card renders; nothing of the cage's. */
const bet: Mechanic = {
  id: DARE, role: "risk", secondWay: false, writes: [DARE], tuning: {}, rules: [], check: () => [], hooks: {}, scales: () => [],
  cardOp: { apply: () => {}, text: (_ev, _n, said) => `dare: the next door shuts on ${said(() => "")} or more` },
};

/** The 53 kinds on the scaffold's chassis, worded and stated by `defining` (the real cage, or a planted copy). */
function wordsGame(defining: Mechanic = cage): Game {
  const cards = { ...scaffold.content.cards, ...Object.fromEntries(KEYS.map((k) => [kindId(k), cardDefOf(k)])) };
  return { ...scaffold, content: { ...scaffold.content, cards }, rules: { ...scaffold.rules, mechanics: { defining, risk: bet } } };
}

/** `g` with its cage's words or its statement swapped (a planted copy). */
function planted(o: { readonly cardText?: NonNullable<Mechanic["cardText"]>; readonly scales?: NonNullable<Mechanic["scales"]> }, g: Game = wordsGame()): Game {
  const was = g.rules.mechanics.defining;
  const defining: Mechanic = { ...was, ...(o.cardText === undefined ? {} : { cardText: o.cardText }), ...(o.scales === undefined ? {} : { scales: o.scales }) };
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining } } };
}

/**
 * What each of the probe's kinds grows with: the skeleton's `reads` (A3 r1, the synthesis's "Reads" column), section
 * 8.7's twenty-two with Head Count now reading heads (synthesis 9.2) and Lean In Hard a heads reader (P-crowd).
 */
const GROWS: Readonly<Partial<Record<KindKey, readonly ScalesCount[]>>> = {
  ...Object.fromEntries(
    KEYS.flatMap((k) => {
      const reads = (SKELETON as Readonly<Record<string, { readonly reads: ScalesCount | null }>>)[k]!.reads;
      return reads === null ? [] : [[k, [reads]]];
    }),
  ),
  // Its better face pays for every card drawn this turn past his five (2026-12-22).
  check_locks: ["cards drawn this turn", "cells shut this fight"],
};

/** A card with one tier's face on both, so a statement reads that face alone. */
function faceOnly(card: CardDef, tier: number): CardDef {
  if (card.type === "junk") return card;
  const face = tier > 0 ? card.upgraded : card.base;
  return { ...card, base: face, upgraded: face } as CardDef;
}

/** A card's words at every tier of the game, as every screen reads them. */
function wordsAt(g: Game, card: CardDef): string[] {
  return Array.from({ length: topTier(g) + 1 }, (_, tier) => cardTextAt({ game: g, combat: null }, card, tier));
}

/** Whether a text says a plan's words: a phrase in any case, or a pattern (as the gate reads them). */
function says(text: string, w: string | RegExp): boolean {
  return typeof w === "string" ? text.toLowerCase().includes(w.toLowerCase()) : new RegExp(w.source, w.flags.replace(/g|y/g, "")).test(text);
}

/** The counts a text says it grows with, by the plan's words for each (`plan.scalesSaid`), in `SCALES_COUNTS`' order. */
function saidIn(text: string): ScalesCount[] {
  const said = plan.scalesSaid ?? {};
  return SCALES_COUNTS.filter((c) => said[c] !== undefined && says(text, said[c]));
}

/**
 * Read as the gate reads it: every card that carries a module's data (`moduleData`), its words at each tier against
 * what the game's defining module states for that tier's face (2026-12-22: Selfie reads Starstruck on its better face
 * alone). One line a tier where the words say a count the statement leaves out, or the statement names a count the words
 * do not say. Empty when they agree.
 */
function disagreements(g: Game): string[] {
  const scales = g.rules.mechanics.defining.scales!;
  const out: string[] = [];
  for (const card of Object.values(g.content.cards).filter(moduleData)) {
    wordsAt(g, card).forEach((text, tier) => {
      const states = scales(g, faceOnly(card, tier));
      const heard: readonly string[] = saidIn(text);
      for (const c of heard) if (!states.includes(c)) out.push(`${card.name} at tier ${tier}: says ${c}, states ${states.join(", ") || "nothing"}`);
      for (const c of states) if (!heard.includes(c)) out.push(`${card.name} at tier ${tier}: states ${c}, says ${heard.join(", ") || "nothing"}`);
    });
  }
  return out;
}

describe("scales: what each cage card grows with (LN14)", () => {
  // A3 r1 (2026-12-17): the plan now counts the decided pool's scalers, which test/plan.test.ts holds the pack within
  // while A3's authors write it; this test holds the probe's 53 kinds until they do.
  it("the 53 kinds: the 34 scalers state their counts, every other kind nothing", () => {
    const g = wordsGame();
    expect(KEYS).toHaveLength(53);
    for (const k of KEYS) expect([k, cageScales(g, g.content.cards[kindId(k)]!)]).toEqual([k, GROWS[k] ?? []]);
    expect(KEYS.filter((k) => cageScales(g, g.content.cards[kindId(k)]!).length > 0)).toHaveLength(34); // 2026-12-24: four fewer, whose faces read no count now, You Won a House! among them; 2026-12-22: the better faces of the two prizes, Take Cover, Put Up Bars, Duck, Hello, Everybody! and Slam the Door, and three cards that read this turn and hand; Bump in the Night no more
  });

  // Regression (2026-12-22): four rebuilt cards said a count in words the plan did not know, or stated one they no longer said.
  it("every card of the pack says what it grows with, and grows with what it says", async () => {
    const v = await saidCheck.run(beast, ctx);
    expect([v.state, v.faults?.map((f) => f.message) ?? []]).toEqual(["pass", []]);
  });

  it("the cage states it and words it: its `scales` is cageScales, its `cardText` cageCardText, its card words cageOpText", () => {
    expect(cage.scales).toBe(cageScales);
    expect(cage.cardText).toBe(cageCardText);
    expect(cage.cardOp?.text).toBe(cageOpText);
  });

  it("every count it names has the plan's words, and every word that grows names a count of `SCALES_COUNTS`", () => {
    for (const c of SCALES_COUNTS) expect([c, plan.scalesSaid?.[c] !== undefined]).toEqual([c, true]);
    for (const [ev, c] of Object.entries(GROWS_WITH)) expect([ev, SCALES_COUNTS.includes(c)]).toEqual([ev, true]);
  });

  it("every scaler's words say its count at each tier whose face reads it, and no other kind's words say any count", () => {
    const g = wordsGame();
    for (const k of KEYS) {
      const card = g.content.cards[kindId(k)]!;
      const words = wordsAt(g, card);
      expect(words).toHaveLength(2);
      words.forEach((text, tier) => expect([k, tier, text, saidIn(text)]).toEqual([k, tier, text, cageScales(g, faceOnly(card, tier))]));
    }
  });

  it("the adders say what they add and never a count: Hype, bars and Fright put on as a number", () => {
    const g = wordsGame();
    const adders: readonly KindKey[] = ["crowd_wild", "steel_bars", "surprise"];
    for (const k of adders) {
      const words = wordsAt(g, g.content.cards[kindId(k)]!);
      expect([k, words.flatMap(saidIn)]).toEqual([k, []]);
      expect(words.join(" ")).toMatch(/Hype|bars|Frighten/);
    }
  });

  it("the phrases an adder could say by accident are said by none: Slam the Door's condition at its plain face and A Hundred Days' what pushes hardest", () => {
    const g = wordsGame();
    for (const k of ["slam", "hundred_days", "last_one", "bump"] as const) {
      // Slam the Door's better face grows with the heads it shuts in (2026-12-22).
      const words = wordsAt(g, g.content.cards[kindId(k)]!).slice(0, k === "slam" ? 1 : 2);
      expect([k, words.flatMap(saidIn)]).toEqual([k, []]);
    }
    expect(wordsAt(g, g.content.cards[kindId("hundred_days")]!)[0]).toMatch(/what pushes hardest/);
    expect(wordsAt(g, g.content.cards[kindId("slam")]!)[0]).toMatch(/if the bars hold/i);
  });

  it("read as the gate reads it, cageScales agrees with every card's words at every tier", () => {
    expect(disagreements(wordsGame())).toEqual([]);
  });

  it("junk, the scaffold's plain cards and a dare's bet alone state nothing, and no card makes it throw", () => {
    const g = wordsGame();
    for (const c of Object.values(g.content.cards)) expect(() => cageScales(g, c)).not.toThrow();
    const plain = Object.values(g.content.cards).filter((c) => !String(c.id).startsWith("beast_"));
    expect(plain.length).toBeGreaterThan(0);
    for (const c of plain) expect([c.name, cageScales(g, c)]).toEqual([c.name, []]);
    expect(cageScales(g, g.content.cards[kindId("bet_i_can")]!)).toEqual([]);
  });

  it("the gate's checks, mechanic.scales and mechanic.scales-said, pass on the 53 kinds", async () => {
    const g = wordsGame();
    const stated = await scalesCheck.run(g, ctx);
    expect([stated.state, stated.faults ?? []]).toEqual(["pass", []]);
    const v = await saidCheck.run(g, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
    expect(v.examined).toBe(53);
  });
});

describe("breaks of the cage's statement and words", () => {
  /** Peer Pressure's statement dropped: it states nothing. */
  const dropPeer: NonNullable<Mechanic["scales"]> = (g, c) => (c.id === kindId("peer_pressure") ? [] : cageScales(g, c));

  it("break: a scaler's statement dropped (Peer Pressure states nothing), caught by the agreement example and by mechanic.scales-said", async () => {
    const dropped = planted({ scales: dropPeer });
    expect(disagreements(dropped)).toEqual(["Peer Pressure at tier 0: says the push of everything else, states nothing", "Peer Pressure at tier 1: says the push of everything else, states nothing"]);
    const v = await saidCheck.run(dropped, ctx);
    expect([v.state, v.faults?.map((f) => `${f.code} ${f.path}`)]).toEqual(["fail", [`mechanic.scales-missed cards.${kindId("peer_pressure")}`]]);
  });

  it("break: an adder worded \"for each Hype\" (The Crowd Goes Wild), caught by the agreement example and by mechanic.scales-said", async () => {
    const forEach: NonNullable<Mechanic["cardText"]> = (g, c, tier) => {
      const text = cageCardText(g, c, tier);
      return c.id === kindId("crowd_wild") && text !== null ? text.replace(/Gain (\d+) Hype\./, "Gain $1 Hype, +1 for each Hype.") : text;
    };
    const worded = planted({ cardText: forEach });
    expect(disagreements(worded)).toEqual(["The Crowd Goes Wild at tier 0: says your Hype, states nothing", "The Crowd Goes Wild at tier 1: says your Hype, states nothing"]);
    const v = await saidCheck.run(worded, ctx);
    expect(v.faults?.map((f) => `${f.code} ${f.path}`)).toEqual([`mechanic.scales-missed cards.${kindId("crowd_wild")}`]);
  });

  it("break: a scaler worded as an adder (Head Count's \"for each thing in the cage\" dropped), caught by the agreement example and by mechanic.scales-said", async () => {
    const flat: NonNullable<Mechanic["cardText"]> = (g, c, tier) => {
      const text = cageCardText(g, c, tier);
      return c.id === kindId("head_count") && text !== null ? text.replace(" for each thing in the cage", "") : text;
    };
    const worded = planted({ cardText: flat });
    expect(disagreements(worded)).toEqual(["Head Count at tier 0: states things in the cage, says nothing", "Head Count at tier 1: states things in the cage, says nothing"]);
    const v = await saidCheck.run(worded, ctx);
    expect(v.faults?.map((f) => `${f.code} ${f.path}`)).toEqual([`mechanic.scales-stray cards.${kindId("head_count")}`]);
  });

  it("break: the statement gone from both modules, caught by mechanic.scales", async () => {
    const { scales: _gone, ...rest } = cage;
    const { scales: _none, ...dare } = bet;
    void _gone;
    void _none;
    const g = wordsGame(rest as Mechanic);
    const v = await scalesCheck.run({ ...g, rules: { ...g.rules, mechanics: { defining: rest as Mechanic, risk: dare as Mechanic } } }, ctx);
    expect([v.state, v.faults?.map((f) => f.code)]).toEqual(["fail", ["mechanic.scales-unstated"]]);
  });
});
