// What each pen card grows with: the pen's `scales` (LN14; synthesis 11.1, its `scales` row; X4-contract "What HJ
// added"), read against the card's own words by the plan's `scalesSaid` (B5.24-scales-said; the gate's
// `mechanic.scales-said`). T4 unit "words". The cards are the probe pack's 32 kinds as `cardDefOf` makes them, on the
// scaffold's chassis, with the real `pen` and a stand-in for the dare's words (the dare words its bet; its own test is
// the dare unit's), and then the probe pack itself with the real dare. Each break runs the same example on a planted
// copy and is shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, topTier } from "../../../packages/core/src/index.ts";
import { moduleData, moduleScalesOf } from "../../../packages/discover/src/scalers.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import check from "../../../harness/checks/mechanic/scales-said.check.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { plan } from "../bible/plan.ts";
import { game as pack } from "../content/index.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { KINDS, cardDefOf, kindId } from "../mechanics/pen/cards.ts";
import { pen } from "../mechanics/pen/index.ts";
import { penScales } from "../mechanics/pen/scales.ts";
import { penCardOpText } from "../mechanics/pen/words.ts";
import type { ScalesCount } from "../mechanics/types.ts";
import { DARE, SCALES_COUNTS } from "../mechanics/types.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "beast", plan, root: YARD, stamp, workers: 1, plant: null };

const KEYS = Object.keys(KINDS) as KindKey[];

/** The dare's bet in words of its own, so a dare card renders; nothing of the pen's. */
const bet: Mechanic = {
  id: DARE, role: "risk", secondWay: false, writes: [DARE], tuning: {}, rules: [], check: () => [], hooks: {},
  cardOp: { apply: () => {}, text: (_ev, _n, said) => `a dare on ${said(() => "")}` },
};

/** The 32 kinds on the scaffold's chassis, worded and stated by `defining` (the real pen, or a planted copy). */
function wordsGame(defining: Mechanic = pen): Game {
  const cards = { ...scaffold.content.cards, ...Object.fromEntries(KEYS.map((k) => [kindId(k), cardDefOf(k)])) };
  return { ...scaffold, content: { ...scaffold.content, cards }, rules: { ...scaffold.rules, mechanics: { defining, risk: bet } } };
}

/** `g` with its pen's words or its statement swapped (a planted copy). */
function planted(o: { readonly text?: NonNullable<Mechanic["cardOp"]>["text"]; readonly scales?: NonNullable<Mechanic["scales"]> }, g: Game = wordsGame()): Game {
  const was = g.rules.mechanics.defining;
  const defining: Mechanic = { ...was, cardOp: { apply: was.cardOp!.apply, text: o.text ?? was.cardOp!.text }, ...(o.scales === undefined ? {} : { scales: o.scales }) };
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining } } };
}

/** Raise the Stakes' statement dropped: it states nothing. */
const dropRaise: NonNullable<Mechanic["scales"]> = (g, c) => (c.id === kindId("raise_stakes") ? [] : penScales(g, c));

/** Section 11.1's `scales` row: the eleven scalers and what each grows with; every other kind, nothing. */
const GROWS: Readonly<Partial<Record<KindKey, readonly ScalesCount[]>>> = {
  raise_stakes: ["the pot"],
  heard_prize: ["the pot"],
  jump_cut: ["days on the door"],
  day_hundred: ["days on the door"],
  megaphone: ["your Hype"],
  unboxing: ["your Hype"],
  crowd_barrier: ["your Hype"],
  squeeze_in: ["things in the pen"],
  head_count: ["things in the pen"],
  pile_in: ["things in the pen"],
  mixed_company: ["kinds in the pen"],
};

/** A card's words at every tier of the game, as every screen reads them. */
function wordsAt(g: Game, card: CardDef): string[] {
  return Array.from({ length: topTier(g) + 1 }, (_, tier) => cardTextAt({ game: g, combat: null }, card, tier));
}

/** The counts a text says it grows with, by the plan's words for each (`plan.scalesSaid`), in `SCALES_COUNTS`' order. */
function saidIn(text: string): ScalesCount[] {
  const said = plan.scalesSaid ?? {};
  return SCALES_COUNTS.filter((c) => {
    const w = said[c];
    return w !== undefined && (typeof w === "string" ? text.toLowerCase().includes(w.toLowerCase()) : new RegExp(w.source, w.flags.replace(/g|y/g, "")).test(text));
  });
}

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
    wordsAt(g, card).forEach((text, tier) => {
      const says: readonly string[] = saidIn(text);
      for (const c of says) if (!states.includes(c)) out.push(`${card.name} at tier ${tier}: says ${c}, states ${states.join(", ") || "nothing"}`);
      for (const c of states) if (!says.includes(c)) out.push(`${card.name} at tier ${tier}: states ${c}, says ${says.join(", ") || "nothing"}`);
    });
  }
  return out;
}

describe("scales: what each pen card grows with (LN14)", () => {
  it("the 32 kinds: the eleven scalers of 11.1 state their counts, every other kind nothing", () => {
    const g = wordsGame();
    expect(KEYS).toHaveLength(32);
    for (const k of KEYS) expect([k, penScales(g, g.content.cards[kindId(k)]!)]).toEqual([k, GROWS[k] ?? []]);
    expect(KEYS.filter((k) => penScales(g, g.content.cards[kindId(k)]!).length > 0)).toHaveLength(plan.counts["scalers"]!);
  });

  it("the pen states it and words it: its `scales` is penScales and its card words are penCardOpText", () => {
    expect(pen.scales).toBe(penScales);
    expect(pen.cardOp?.text).toBe(penCardOpText);
  });

  it("every scaler's words say its count at both tiers, and no other kind's words say any count", () => {
    const g = wordsGame();
    for (const k of KEYS) {
      const words = wordsAt(g, g.content.cards[kindId(k)]!);
      expect(words).toHaveLength(2);
      for (const text of words) expect([k, text, saidIn(text)]).toEqual([k, text, GROWS[k] ?? []]);
    }
  });

  it("the adders say what they add and never a count: the pot, the days on the door and Hype", () => {
    const g = wordsGame();
    for (const k of ["prize", "week", "tally", "turn_up", "hype_man", "wait_for_it"] as const) {
      const words = wordsAt(g, g.content.cards[kindId(k)]!);
      expect([k, words.flatMap(saidIn)]).toEqual([k, []]);
      expect(words.join(" ")).toMatch(/in the pot|days on the door while someone is behind it|Hype/);
    }
  });

  it("read as the gate reads it, penScales agrees with every card's words at every tier", () => {
    expect(disagreements(wordsGame())).toEqual([]);
  });

  it("junk, the scaffold's plain cards and a dare's bet alone state nothing, and no card makes it throw", () => {
    const g = wordsGame();
    for (const c of Object.values(g.content.cards)) expect(() => penScales(g, c)).not.toThrow();
    const plain = Object.values(g.content.cards).filter((c) => !String(c.id).startsWith("beast_"));
    expect(plain.length).toBeGreaterThan(0);
    for (const c of plain) expect([c.name, penScales(g, c)]).toEqual([c.name, []]);
    expect(penScales(g, g.content.cards[kindId("bet_i_can")]!)).toEqual([]);
  });

  it("the gate's check, mechanic.scales-said, passes on the 32 kinds", async () => {
    const v = await check.run(wordsGame(), ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
    expect(v.examined).toBe(32);
  });
});

describe("breaks of the pen's statement and words", () => {
  it("break: a scaler's statement dropped (Raise the Stakes states nothing), caught by the agreement example and by mechanic.scales-said", async () => {
    const dropped = planted({ scales: dropRaise });
    expect(disagreements(dropped)).toEqual(["Raise the Stakes at tier 0: says the pot, states nothing", "Raise the Stakes at tier 1: says the pot, states nothing"]);
    const v = await check.run(dropped, ctx);
    expect([v.state, v.faults?.map((f) => `${f.code} ${f.path}`)]).toEqual(["fail", [`mechanic.scales-missed cards.${kindId("raise_stakes")}`]]);
  });

  it("break: an adder worded \"by the pot\" (A Prize Nobody Asked For), caught by the agreement example and by mechanic.scales-said", async () => {
    const byThePot = planted({ text: (ev, n, said) => (ev === "pot" ? `raise the prize by the pot and ${said(() => "")}` : penCardOpText(ev, n, said)) });
    expect(disagreements(byThePot)).toEqual(["A Prize Nobody Asked For at tier 0: says the pot, states nothing", "A Prize Nobody Asked For at tier 1: says the pot, states nothing"]);
    const v = await check.run(byThePot, ctx);
    expect(v.faults?.map((f) => `${f.code} ${f.path}`)).toEqual([`mechanic.scales-missed cards.${kindId("prize")}`]);
  });

  it("break: a scaler worded as an adder (Squeeze In's \"for each thing in the pen\" dropped), caught by the agreement example and by mechanic.scales-said", async () => {
    const quiet = planted({ text: (ev, n, said) => (ev === "barsByHeld" ? `put up ${said((k) => (k === 1 ? "bar" : "bars"))}` : penCardOpText(ev, n, said)) });
    expect(disagreements(quiet)).toEqual(["Squeeze In at tier 0: states things in the pen, says nothing", "Squeeze In at tier 1: states things in the pen, says nothing"]);
    const v = await check.run(quiet, ctx);
    expect(v.faults?.map((f) => `${f.code} ${f.path}`)).toEqual([`mechanic.scales-stray cards.${kindId("squeeze_in")}`]);
  });
});

describe("on the probe pack, with the real dare (the gate's reading)", () => {
  it("the pack's defining module is the pen, and mechanic.scales-said passes on its 32 kinds", async () => {
    expect(pack.rules.mechanics.defining).toBe(pen);
    expect(disagreements(pack)).toEqual([]);
    const v = await check.run(pack, ctx);
    expect([v.state, v.examined, v.faults ?? []]).toEqual(["pass", 32, []]);
  });

  it("the dare states what its part of a card grows with (LN38): nothing, so the measure reads the pen's statement for every card", () => {
    const risk = pack.rules.mechanics.risk!;
    expect(risk.scales).toBeDefined();
    const merged = moduleScalesOf(pack)!;
    for (const c of Object.values(pack.content.cards)) {
      expect([c.name, risk.scales!(pack, c)]).toEqual([c.name, []]);
      expect([c.name, merged(pack, c)]).toEqual([c.name, penScales(pack, c)]);
    }
  });

  it("break: a scaler's statement dropped on the pack, caught by mechanic.scales-said", async () => {
    const dropped = planted({ scales: dropRaise }, pack);
    expect(disagreements(dropped)).toEqual(["Raise the Stakes at tier 0: says the pot, states nothing", "Raise the Stakes at tier 1: says the pot, states nothing"]);
    const v = await check.run(dropped, ctx);
    expect([v.state, v.faults?.map((f) => f.code)]).toEqual(["fail", ["mechanic.scales-missed"]]);
  });
});
