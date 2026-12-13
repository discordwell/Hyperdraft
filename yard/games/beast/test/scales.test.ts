// What each cage card grows with: the cage's `scales` (LN14; synthesis 8.7 and 13.1, its `scales` row; X4-contract
// "What HJ added"), read against the card's own words by the plan's `scalesSaid` (B5.24-scales-said; the gate's
// `mechanic.scales-said`). T4 unit "words". The cards are the probe pack's 53 kinds as `cardDefOf` makes them, on the
// scaffold's chassis, with the real `cage` and a stand-in for the dare's words (the dare words its own bet; its test is
// the dare unit's). Each break runs the same example on a planted copy and is shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, topTier } from "../../../packages/core/src/index.ts";
import { moduleData } from "../../../packages/discover/src/scalers.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import saidCheck from "../../../harness/checks/mechanic/scales-said.check.ts";
import scalesCheck from "../../../harness/checks/mechanic/scales.check.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { plan } from "../bible/plan.ts";
import { cage } from "../mechanics/cage/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, cardDefOf, kindId } from "../mechanics/cage/cards.ts";
import { GROWS_WITH, cageScales } from "../mechanics/cage/scales.ts";
import { cageCardText, cageOpText } from "../mechanics/cage/words.ts";
import type { ScalesCount } from "../mechanics/types.ts";
import { DARE, SCALES_COUNTS } from "../mechanics/types.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "beast", plan, root: YARD, stamp, workers: 1, plant: null };

const KEYS = Object.keys(KINDS) as KindKey[];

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

/** Section 8.7's `scales` and the three the architect added (Go Viral, Double Take, Previously On): 21 scalers; every other kind, nothing. */
const GROWS: Readonly<Partial<Record<KindKey, readonly ScalesCount[]>>> = {
  unboxing: ["your Hype"],
  crowd_barrier: ["your Hype"],
  big_reveal: ["your Hype"],
  cool_down: ["your Hype"],
  megaphone: ["your Hype"],
  go_viral: ["your Hype"],
  air_horn: ["the big noise this turn"],
  wall_of_sound: ["the big noise this turn"],
  make_noise: ["loud cards of 3 or more"],
  double_up: ["your bars"],
  rattle: ["your bars"],
  behind: ["your bars"],
  check_locks: ["your bars"],
  peer_pressure: ["the push in the cage"],
  squeeze_in: ["the push in the cage"],
  head_count: ["things in the cage"],
  mixed_company: ["classes in the cage"],
  reaction_shot: ["panic in the cage"],
  never_seen: ["statuses on it"],
  double_take: ["its Fright"],
  previously_on: ["cards drawn this turn"],
};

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
 * Behind the Bars' better face takes down three quarters of the bars (cards.ts: `up(50)`), and the plan's words for
 * "your bars" name only every bar and half of them (`plan.scalesSaid`). Its words say what it does, so at tier 1 they
 * say no count the plan knows until the plan's pattern reads a share of the bars: the change this unit asks of the
 * contract (its result). The gate passes either way, as it reads a count said at any tier. Once the plan reads it, this
 * gap closes by itself and the strict reading below holds for every card.
 */
const sharesRead = says("Take down three quarters of your bars, and gain that much Block.", (plan.scalesSaid ?? {})["your bars"] ?? "");
const gap = (k: KindKey, tier: number): boolean => !sharesRead && k === "behind" && tier === 1;

/**
 * Read as the gate reads it: every card that carries a module's data (`moduleData`), its words at each tier against
 * what the game's defining module states for it. One line a tier where the words say a count the statement leaves out,
 * or the statement names a count the words do not say. Empty when they agree.
 */
function disagreements(g: Game): string[] {
  const scales = g.rules.mechanics.defining.scales!;
  const out: string[] = [];
  for (const card of Object.values(g.content.cards).filter(moduleData)) {
    const states = scales(g, card);
    const key = String(card.id).replace(/^beast_/, "") as KindKey;
    wordsAt(g, card).forEach((text, tier) => {
      const heard: readonly string[] = saidIn(text);
      for (const c of heard) if (!states.includes(c)) out.push(`${card.name} at tier ${tier}: says ${c}, states ${states.join(", ") || "nothing"}`);
      for (const c of states) if (!heard.includes(c) && !gap(key, tier)) out.push(`${card.name} at tier ${tier}: states ${c}, says ${heard.join(", ") || "nothing"}`);
    });
  }
  return out;
}

describe("scales: what each cage card grows with (LN14)", () => {
  it("the 53 kinds: the 21 scalers state their counts, every other kind nothing, and the plan counts 21", () => {
    const g = wordsGame();
    expect(KEYS).toHaveLength(53);
    for (const k of KEYS) expect([k, cageScales(g, g.content.cards[kindId(k)]!)]).toEqual([k, GROWS[k] ?? []]);
    expect(KEYS.filter((k) => cageScales(g, g.content.cards[kindId(k)]!).length > 0)).toHaveLength(plan.counts["scalers"]!);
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

  it("every scaler's words say its count at both tiers, and no other kind's words say any count", () => {
    const g = wordsGame();
    for (const k of KEYS) {
      const words = wordsAt(g, g.content.cards[kindId(k)]!);
      expect(words).toHaveLength(2);
      words.forEach((text, tier) => expect([k, tier, text, saidIn(text)]).toEqual([k, tier, text, gap(k, tier) ? [] : (GROWS[k] ?? [])]));
    }
  });

  it("the adders say what they add and never a count: Hype, bars and Fright put on as a number", () => {
    const g = wordsGame();
    const adders: readonly KindKey[] = ["turn_it_up", "hype_man", "wait_for_it", "double_dare", "crowd_wild", "put_up_bars", "steel_bars", "lean_in_hard", "surprise", "bump"];
    for (const k of adders) {
      const words = wordsAt(g, g.content.cards[kindId(k)]!);
      expect([k, words.flatMap(saidIn)]).toEqual([k, []]);
      expect(words.join(" ")).toMatch(/Hype|bars|Frighten/);
    }
  });

  it("the phrases an adder could say by accident are said by none: Slam the Door's condition and A Hundred Days' hardest pusher", () => {
    const g = wordsGame();
    for (const k of ["slam", "hundred_days", "last_one", "duck", "hold_still"] as const) {
      const words = wordsAt(g, g.content.cards[kindId(k)]!);
      expect([k, words.flatMap(saidIn)]).toEqual([k, []]);
    }
    expect(wordsAt(g, g.content.cards[kindId("hundred_days")]!)[0]).toMatch(/pushes hardest/);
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
    expect(disagreements(dropped)).toEqual(["Peer Pressure at tier 0: says the push in the cage, states nothing", "Peer Pressure at tier 1: says the push in the cage, states nothing"]);
    const v = await saidCheck.run(dropped, ctx);
    expect([v.state, v.faults?.map((f) => `${f.code} ${f.path}`)]).toEqual(["fail", [`mechanic.scales-missed cards.${kindId("peer_pressure")}`]]);
  });

  it("break: an adder worded \"for each Hype\" (Hype Man), caught by the agreement example and by mechanic.scales-said", async () => {
    const forEach: NonNullable<Mechanic["cardText"]> = (g, c, tier) => {
      const text = cageCardText(g, c, tier);
      return c.id === kindId("hype_man") && text !== null ? text.replace(/Gain (\d+) Hype\./, "Gain $1 Hype, and 1 more for each Hype.") : text;
    };
    const worded = planted({ cardText: forEach });
    expect(disagreements(worded)).toEqual(["Hype Man at tier 0: says your Hype, states nothing", "Hype Man at tier 1: says your Hype, states nothing"]);
    const v = await saidCheck.run(worded, ctx);
    expect(v.faults?.map((f) => `${f.code} ${f.path}`)).toEqual([`mechanic.scales-missed cards.${kindId("hype_man")}`]);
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
