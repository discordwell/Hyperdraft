// A sound scaling measure for any game, and the planted ones made from it (the bold checks' plants). The result names
// the game's own cards, so a plant runs on whatever game it is given: two arranged routes with partners of their own,
// one dead scaler, and twelve read wins split between the two routes. It passes `bold.spike-proved`, `bold.routes` and
// `bold.one-route`; each plant breaks it one way.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { Reading, RoutesMeasured, ScalerRead } from "../../../packages/discover/src/routes.ts";
import { ROUTE_SHAPE } from "../../../packages/discover/src/routes.ts";
import type { Ctx, Game } from "../../checks/types.ts";
import { TARGETS } from "../../targets.ts";

/** A reading of a deck whose growth is `g`. */
export function reading(g: number): Reading {
  return { deck: [], curve: { dealt: [], fights: [] }, late: 10 * g, early: 10, growth: g, own: g, lo: g - 0.2, hi: g + 0.2 };
}

/** The game's first playable cards, by id: the fixture's scalers, partners and starter. */
function cardsOf(game: Game): string[] {
  return Object.entries(game.content.cards as Readonly<Record<string, { readonly type?: string }>>)
    .filter(([, c]) => c.type !== "junk")
    .map(([id]) => id)
    .sort();
}

/** One scaler's readings: alone, among filler, with its partners and its partners without it. */
export function scalerRead(id: string, partners: readonly string[], g: { alone: number; filler: number; partners: number; without: number; hands?: readonly number[] }): ScalerRead {
  // Each hand's growth with the scaler as given (its filler reading by default), and without it at 1.
  return {
    scaler: { id, kind: "card", reads: ["a count"], adds: [], by: "ops", how: "a planted reading" },
    alone: reading(g.alone),
    filler: { draws: [], with: reading(g.filler), without: reading(1), hands: (g.hands ?? Array.from({ length: 24 }, () => g.filler)).map((w) => ({ with: w, without: 1 })) },
    partners: { cards: partners, with: reading(g.partners), without: reading(g.without), candidates: 8, among: "not self-starting" },
    multiplies: null,
    cost: { pays: 3, gives: 0.2, won: 0.5, wonFiller: 0.3 },
  };
}

export type Fixture = { readonly result: RoutesMeasured; readonly a: string; readonly b: string; readonly pa: string; readonly pb: string };

/** The sound result: scalers `a` and `b` arranged with partners `pa` and `pb`, a third dead, and wins split between the two. */
export function soundRoutes(game: Game, gameId: string): Fixture {
  const [a, b, c, pa, pb, s1, s2] = cardsOf(game) as [string, string, string, string, string, string, string];
  const line = TARGETS["routes.line"].value;
  const arranged = { alone: line / 2, filler: line / 2 + 0.1, partners: line * 1.6, without: line / 2 };
  const deck = (scaler: string, partner: string): string[] => [s1, s2, scaler, partner].sort();
  const decks = Array.from({ length: 12 }, (_, i) => {
    const cards = i % 2 === 0 ? deck(a, pa) : deck(b, pb);
    return { seed: i, won: true, act: 3, cards, added: cards.filter((x) => x !== s1 && x !== s2) };
  });
  const result: RoutesMeasured = {
    tool: "discover:routes",
    game: gameId,
    line,
    contentHash: contentHash(game.content),
    difficulty: "hard",
    shape: ROUTE_SHAPE,
    pilot: "t2",
    fights: ["a boss"],
    census: { scalers: [], unread: [] },
    starter: [s1, s2],
    base: reading(1),
    reads: [scalerRead(a, [pa], arranged), scalerRead(b, [pb], arranged), scalerRead(c, [], { alone: 1, filler: 1, partners: 1.2, without: 1 })],
    runs: { player: "the reference", players: [{ name: "the reference", runs: 30, wins: 12 }], runs: 30, wins: 12, decks },
  };
  return { result: { ...result, census: { scalers: result.reads.map((r) => r.scaler), unread: [] } }, a, b, pa, pb };
}

/** Writes a result where the bold checks read it, in a plant's own runs folder, and points the context there. */
export function plantRoutes(ctx: Ctx, plant: string, result: RoutesMeasured): Ctx {
  const runs = join(ctx.root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const file = join(runs, ctx.gameId, "lab", "routes.json");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(result));
  return { ...ctx, plant, runs };
}
