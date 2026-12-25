// The scaling measure's parts (BRIEF 5.24; harness unit HJ-A): scalers read from content as data, a fight read to a set
// turn, and the judgement (self-starting, arranged, rides, dead; routes merged; shares of the strongest player's wins).

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardDef, CardFace, Game } from "@yard/core";
import { cardId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { touching } from "../src/scalers.ts";
import type { HandRead, Reading, RoutesMeasured, ScalerRead } from "../src/index.ts";
import { ROUTE_SHAPE, cardScaler, curveOf, gainOf, handShare, judge, labJob, lateByFight, likeness, readingOf, rides, routesOf, scalersOf, shaped, startOf, verdictOf, windowMean } from "../src/index.ts";

const cards = noir.content.cards as Readonly<Record<string, CardDef>>;
const scalerOf = (id: string) => cardScaler(noir, cards[id]!, null);

// ---- the judgement, on readings made by hand --------------------------------------------------------------------

const LINE = 2.5;
/** The share of filler hands that may start a scaler (the target `bold.spike-proved`'s value). */
const SHARE = 0.2;
const r = (g: number): Reading => ({ deck: [], curve: { dealt: [], fights: [] }, late: 10 * g, early: 10, growth: g, own: g, lo: g, hi: g });
/** `n` hands, `k` of them taking the scaler over the line (and none clearing it without the scaler). */
const handsOf = (k: number, n = 24): HandRead[] => Array.from({ length: n }, (_, i) => ({ with: i < k ? LINE + 0.5 : 1.5, without: 1.2 }));
const read = (id: string, partners: string[], g: { alone: number; filler: number; partners: number; without: number; hands?: HandRead[] }, multiplies: ScalerRead["multiplies"] = null): ScalerRead => ({
  scaler: { id, kind: "card", reads: ["a count"], adds: [], by: "ops", how: "" },
  alone: r(g.alone),
  filler: { draws: [], with: r(g.filler), without: r(1), hands: g.hands ?? handsOf(0) },
  partners: { cards: partners, with: r(g.partners), without: r(g.without), candidates: 1, among: "not self-starting" },
  multiplies,
  cost: null,
});
const measured = (reads: ScalerRead[], decks: string[][] = []): RoutesMeasured => ({
  tool: "discover:routes",
  game: "x",
  line: LINE,
  contentHash: "h",
  difficulty: "hard",
  shape: ROUTE_SHAPE,
  pilot: "t2",
  fights: [],
  census: { scalers: reads.map((x) => x.scaler), unread: [] },
  starter: ["s"],
  base: r(1),
  reads,
  runs: { player: "p", players: [{ name: "p", runs: decks.length, wins: decks.length }], runs: decks.length, wins: decks.length, decks: decks.map((cards, seed) => ({ seed, won: true, act: 3, cards: ["s", ...cards], added: cards })) },
});

describe("the judgement", () => {
  // Ask T3-rides-by-damage (the second game): its starter holds the scaler and one partner, so every deck read as
  // riding the arranged route by construction; a partner counts only beyond the copies the starter deals.
  // Bug 2026-12-11: every deck was told as riding a route whose parts the starter already holds.
  it("reads a deck as riding an arranged route only with a partner beyond the starter's own copies", () => {
    const route = { scalers: ["d"], partners: ["c"], kind: "arranged" as const, starts: [] };
    expect(rides(["c", "d", "x"], route, ["x"])).toBe(false);
    expect(rides(["c", "c", "d"], route, ["c"])).toBe(true);
    const reads = [read("d", ["c"], { alone: 1, filler: 1, partners: 4, without: 1 })];
    const m = measured(reads, [["x"], ["x"], ["c"], ["y"]]);
    const starter = { ...m, runs: { ...m.runs!, decks: m.runs!.decks.map((d) => ({ ...d, cards: [...d.cards, "d", "c"].sort() })) } };
    expect(judge(starter, LINE, 4, SHARE).routes.find((x) => x.id === "d")!.share).toBe(0.25);
  });

});
