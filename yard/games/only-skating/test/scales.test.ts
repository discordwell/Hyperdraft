// What each card the line fires grows with: the line's `scales` (synthesis 11.1 and 13.7; X4-contract "What HJ
// added"), read against the card's own words by the plan's `scalesSaid` (B5.24-scales-said; the gate's
// `mechanic.scales-said`), and against what the landing counts. Unit line-words. The cards are the probe pack's 31
// kinds as `cards.ts` makes them, in the line's fixture game (test/helpers/fixture.ts). Each break runs the same
// example on a planted copy and is shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, topTier } from "../../../packages/core/src/index.ts";
import { moduleData } from "../../../packages/discover/src/scalers.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import saidCheck from "../../../harness/checks/mechanic/scales-said.check.ts";
import scalesCheck from "../../../harness/checks/mechanic/scales.check.ts";
import { plan } from "../bible/plan.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, STARTER, card } from "../content/keys.ts";
import { lineDataOf } from "../mechanics/line/cards.ts";
import { line } from "../mechanics/line/index.ts";
import { trickWorth } from "../mechanics/line/landing.ts";
import { GRABS, SAID, lineScales } from "../mechanics/line/scales.ts";
import type { CardLine, LineCount } from "../mechanics/types.ts";
import { LINE_COUNTS, SCALE_COUNTS } from "../mechanics/types.ts";
import { fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { FX, fixture, plantHand, withLine, withTuning } from "./helpers/fixture.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "only-skating", plan, root: YARD, stamp, workers: 1, plant: null };

/** The fixture with the line's statement swapped (a planted copy). */
const statedBy = (scales: NonNullable<Mechanic["scales"]>): Game => withLine({ ...(line as unknown as Mechanic), scales });

const game = fixture;
const cardOf = (k: CardKey, g: Game = game): CardDef => g.content.cards[card(k)]!;
const textAt = (k: CardKey, tier: number, g: Game = game): string => cardTextAt({ game: g, combat: null }, cardOf(k, g), tier);

/** 13.7: the seven scalers and their counts; every other card, nothing. */
const GROWS: Readonly<Partial<Record<CardKey, readonly string[]>>> = {
  pop_out: [SCALE_COUNTS.grinds],
  roll_away: [SCALE_COUNTS.flips],
  hang_on: [SCALE_COUNTS.held],
  late_flip: [SCALE_COUNTS.spinning],
  mixtape: [SCALE_COUNTS.kinds],
  everybody_falls: [SCALE_COUNTS.bails],
  owe_it: [SCALE_COUNTS.gifts],
};

/** Whether a text says a plan's words: a phrase in any case, or a pattern (as the gate reads them). */
function says(text: string, w: string | RegExp): boolean {
  return typeof w === "string" ? text.toLowerCase().includes(w.toLowerCase()) : new RegExp(w.source, w.flags.replace(/g|y/g, "")).test(text);
}

/**
 * Read as the gate reads it: every card that carries a module's data (`moduleData`), its words at each tier against
 * what the line states for it, by the plan's words. One line a tier where the words say a count the statement leaves
 * out, or the statement names a count the words do not say. Empty when they agree.
 */
function disagreements(g: Game, said: Readonly<Record<string, string | RegExp>> = plan.scalesSaid ?? {}): string[] {
  const scales = g.rules.mechanics.defining.scales!;
  const out: string[] = [];
  for (const c of Object.values(g.content.cards).filter(moduleData)) {
    const states = scales(g, c);
    for (let tier = 0; tier <= topTier(g); tier++) {
      const text = cardTextAt({ game: g, combat: null }, c, tier);
      const heard = Object.keys(said).filter((count) => says(text, said[count]!));
      for (const x of heard) if (!states.includes(x)) out.push(`${c.name} at tier ${tier}: says ${x}, states ${states.join(", ") || "nothing"}`);
      for (const x of states) if (!heard.includes(x)) out.push(`${c.name} at tier ${tier}: states ${x}, says ${heard.join(", ") || "nothing"}`);
    }
  }
  return out;
}

/** The counts a card's line data raises as it joins the line: its kind, the kinds, Hold, spin (types.ts `LineCount`). */
function raises(d: CardLine | null): LineCount[] {
  if (d === null || !d.trick) return [];
  return [
    ...(d.kind === null ? [] : (["kinds"] as const)),
    ...(d.kind === "grind" ? (["grinds"] as const) : []),
    ...(d.kind === "flip" ? (["flips"] as const) : []),
    ...(d.kind === "grab" || (d.hold ?? 0) > 0 ? (["held"] as const) : []),
    ...(d.kind === "spin" || (d.half ?? 0) > 0 ? (["spinning"] as const) : []),
  ];
}

/** What a reader's words say it adds with `n` of its count: "+A to the line, and P more for each ..." is A + P·n; "... if ..." is A, and P once n is above 0. */
function saidWorth(text: string, n: number): number {
  const m = /^\+(\d+) to the line, and (\d+) more (for each|if) /.exec(text);
  if (m === null) throw new Error(`no reader's words: ${text}`);
  return Number(m[1]) + (m[3] === "if" ? (n > 0 ? Number(m[2]) : 0) : Number(m[2]) * n);
}

/** The reader's worth as the landing counts it: `before` played in order at a rail (no flip, grab or spin bonus), then the reader. */
function playedWorth(g: Game, before: readonly CardKey[], reader: CardKey): number {
  const hand = [...before, reader];
  let s = plantHand(g, fightOf(g, FX.rail, [...hand, ...STARTER]), hand);
  for (const k of hand) s = play(g, s, inHand(g, s, k)[0]!).state;
  const l = lineIn(g, s);
  return trickWorth(read(g, s), l, l.tricks.find((t) => t.key === reader)!);
}

describe("scales: what each card the line fires grows with (13.7)", () => {
  it("the seven readers state their counts, every other card nothing, and the plan counts seven scalers", () => {
    expect(line.scales).toBe(lineScales);
    for (const k of CARD_KEYS) expect([k, lineScales(game, cardOf(k))]).toEqual([k, GROWS[k] ?? []]);
    expect(CARD_KEYS.filter((k) => lineScales(game, cardOf(k)).length > 0)).toHaveLength(plan.counts["scalers"]!);
  });

  it("a reader's words are the plan's words for its count, and every count has words in the plan", () => {
    for (const c of LINE_COUNTS) expect([c, plan.scalesSaid?.[SCALE_COUNTS[c]]]).toEqual([c, SAID[c]]);
    expect(Object.keys(plan.scalesSaid ?? {}).sort()).toEqual([...Object.values(SCALE_COUNTS), GRABS.scale].sort());
  });

  it("read as the gate reads it: every statement agrees with its card's words at both tiers, and mechanic.scales and mechanic.scales-said pass", async () => {
    expect(disagreements(game)).toEqual([]);
    const carried = Object.values(game.content.cards).filter(moduleData);
    expect(carried).toHaveLength(CARD_KEYS.length - 2);
    for (const check of [scalesCheck, saidCheck]) {
      const v = await check.run(game, ctx);
      expect([check.id, v.state, v.examined], v.evidence).toEqual([check.id, "pass", carried.length]);
    }
  });

  it("promise 5: no reader counts a card the starter holds; no statement names a count a starter card raises", () => {
    const raised = new Set([...new Set(STARTER)].flatMap((k) => raises(lineDataOf(k))));
    expect([...raised]).toEqual([]);
    const stated = new Set(CARD_KEYS.flatMap((k) => lineScales(game, cardOf(k))));
    for (const c of LINE_COUNTS) if (raised.has(c)) expect(stated.has(SCALE_COUNTS[c])).toBe(false);
    // The same reading catches a starter that raised one: an Ollie made a grind raises what Mixtape and Pop Out state.
    const grind = raises({ ...lineDataOf("ollie")!, kind: "grind" });
    expect(grind.map((c) => SCALE_COUNTS[c]).filter((c) => stated.has(c))).toEqual([SCALE_COUNTS.kinds, SCALE_COUNTS.grinds]);
  });

  it("on fork hold-reader's other arm, Hang On states grabs in the line and its words say so, in that arm's words", () => {
    const grabs = withTuning({ holdReader: "grabs" });
    expect(lineScales(grabs, cardOf("hang_on", grabs))).toEqual([GRABS.scale]);
    expect(plan.scalesSaid?.[GRABS.scale]).toBe(GRABS.said);
    expect(disagreements(grabs)).toEqual([]);
  });

  it("a reader's words say what the landing counts it for, the Held Line's on hold-reader's other arm too", () => {
    const cases: readonly { readonly g: Game; readonly before: readonly CardKey[]; readonly reader: CardKey; readonly n: number }[] = [
      { g: game, before: ["kickflip", "heelflip"], reader: "roll_away", n: 2 },
      { g: game, before: ["fifty_fifty", "boardslide"], reader: "pop_out", n: 2 },
      { g: game, before: ["kickflip", "fifty_fifty", "tail_grab"], reader: "mixtape", n: 3 },
      { g: game, before: ["three_sixty"], reader: "late_flip", n: 1 },
      { g: withTuning({ holdReader: "grabs" }), before: ["tail_grab", "stalefish"], reader: "hang_on", n: 2 },
      { g: game, before: [], reader: "everybody_falls", n: 0 },
      { g: game, before: [], reader: "owe_it", n: 0 },
    ];
    for (const c of cases) expect([c.reader, playedWorth(c.g, c.before, c.reader)]).toEqual([c.reader, saidWorth(textAt(c.reader, 0, c.g), c.n)]);
  });

  it("on fork quick-line's seven arm, Roll Away's words say 7 a flip and the landing counts 7 a flip", () => {
    // Red until the landing reads a reader's step through `readerAt` (scales.ts), as the words do: landing.ts
    // `trickWorth` reads the card's own step, so this arm plays as the built one (15 where its words say 17).
    const seven = withTuning({ quickLine: "seven" });
    expect(textAt("roll_away", 0, seven)).toBe("+3 to the line, and 7 more for each flip in the line.");
    expect(playedWorth(seven, ["kickflip", "heelflip"], "roll_away")).toBe(saidWorth(textAt("roll_away", 0, seven), 2));
  });
});

describe("breaks, each caught by the gate's own reading", () => {
  it("break: a reader's statement dropped (Pop Out states nothing), caught by mechanic.scales-said", async () => {
    const planted = statedBy((g, c) => (c.id === card("pop_out") ? [] : lineScales(g, c)));
    expect(disagreements(planted)).toEqual(["Pop Out at tier 0: says grinds in the line, states nothing", "Pop Out at tier 1: says grinds in the line, states nothing"]);
    const v = await saidCheck.run(planted, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => [f.code, f.path])).toEqual([["mechanic.scales-missed", `cards.${card("pop_out")}`]]);
  });

  it("break: a statement of another count (Roll Away states grinds), caught by mechanic.scales-said", async () => {
    const planted = statedBy((g, c) => (c.id === card("roll_away") ? [SCALE_COUNTS.grinds] : lineScales(g, c)));
    const v = await saidCheck.run(planted, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code).sort()).toEqual(["mechanic.scales-missed", "mechanic.scales-stray"]);
  });
});
