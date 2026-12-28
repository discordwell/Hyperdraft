// Automatic takes: what gives something for no price, or pays for itself, so that whoever is offered it takes it in every
// deck. Found in two ways that have to agree: by what a card gives back over what it takes from the turn (`gives`: energy and
// cards, played with plenty and with little), and by the health it saves in three places, to the starting deck in Act 1 and
// to the decks runs have by Act 2 and by Act 3 (`saves`, the fits of tried.ts).

import type { CardDef, Game } from "@yard/core";
import { cardTextAt } from "@yard/core";
import { LoopFinder, mix } from "@yard/sim";
import type { Threads } from "./many.ts";
import type { Said, Trial } from "./tried.ts";
import { worths } from "./tried.ts";
import type { Bag, Look, Post, Trail } from "./turns.ts";
import { pieces } from "./turns.ts";

const isThing = (x: string): boolean => x.startsWith("*");
const LENT = 150;

/** Energy and cards a card gives over what it costs, itself counted as one card: nought replaces itself, one is a card or an energy more. Its better side after the plain one. */
export function gives(game: Game, seed = 1): Map<string, readonly [number, number]> {
  const finder = new LoopFinder(game);
  finder.measure(seed);
  const out = new Map<string, readonly [number, number]>();
  for (const id of pieces(game).cards) {
    const c = game.content.cards[id as never] as CardDef;
    if (c.type === "habit" || c.type === "junk") continue;
    const net = (kind: string, face: { readonly cost: number }): number => (finder.feeds.get(kind) ?? 0) - face.cost - 1;
    // The finder plays the better face alone where the plain one does nothing it does not: its own is asked where it was not.
    out.set(id, [finder.feeds.has(id) ? net(id, c.base) : Math.min(net(`${id}+`, c.upgraded), net(`${id}+`, c.base)), net(`${id}+`, c.upgraded)]);
  }
  return out;
}
/** What the card itself says it takes besides energy: gone for the fight, health, noise, a card thrown away. */
export function price(game: Game, id: string): string {
  const said = cardTextAt({ game, combat: null }, game.content.cards[id as never] as CardDef, game.content.tuning.starterTier ?? 0);
  const of = [[/\bused up\b|\bexhaust|\bburns?\b|\bsnap\b/i, "gone for the fight"], [/\blose \d+ (?:health|hp)|\bcosts? \d+ health|\btake \d+ damage/i, "health"], [/\bdiscard/i, "a card thrown away"], [/\bloud \d/i, "noise"], [/\bnext turn\b.*\b(?:less|fewer)\b|\bdraw \d+ fewer/i, "the next turn"]] as const;
  return of.flatMap(([re, what]) => (re.test(said) ? [what] : [])).join(", ");
}

/** The three places a card is weighed in. */
export const PLACES = ["the starting deck, Act 1", "a run's deck, Act 2", "a run's deck, Act 3 on"] as const;
export type Weighed = { readonly name: string; readonly all: Said; readonly at: readonly Said[]; readonly fights: number };

/** Boards of the three places, out of whole runs. */
function boardsOf(game: Game, trails: readonly Trail[], each: number, seed: number): { readonly place: number; readonly deck: Bag; readonly at: Post }[] {
  const starts = [...(game.content.starterDeck as readonly string[])];
  const all = trails.flatMap((t) => t.fights.map((f) => ({ t: t.run, f })));
  const out: { place: number; deck: Bag; at: Post }[] = [];
  for (const place of [0, 1, 2]) {
    const of = all.filter(({ f }) => (place === 2 ? f.act >= 3 : f.act === place + 1)).sort((a, b) => mix(seed, a.t, a.f.foes) - mix(seed, b.t, b.f.foes)).slice(0, each);
    for (const [i, { f }] of of.entries()) out.push({ place, deck: place === 0 ? starts : [...f.deck, ...f.things.map((x) => `*${x}`)], at: { fight: f.fight, act: f.act, seed: mix(seed, place, i) % 1_000_000 } });
  }
  return out;
}

export type Weighing = { readonly fights: number; readonly look: Look; readonly free: boolean; readonly seed: number; readonly each?: number; /** Pieces put into a deck at once. */ readonly some?: number };
/** What each of `names` saves of every 100 health a fight costs, in each of the three places. */
export async function saves(threads: Threads, id: string, game: Game, trails: readonly Trail[], names: readonly string[], { fights, look, free, seed, each = 12, some = 4 }: Weighing): Promise<{ readonly rows: readonly Weighed[]; readonly cost: readonly number[] }> {
  const boards = boardsOf(game, trails, each, seed);
  const per = Math.max(2, Math.round(fights / Math.max(1, boards.length)));
  const jobs = boards.flatMap((b, i) => Array.from({ length: per }, (_, k) => {
    const n = Math.min(some, names.length, some < 3 ? mix(seed, i, k, 9) % (some + 1) : some);
    const add = new Set<string>();
    for (let j = 0; j < n * 4 && add.size < n; j++) {
      const x = names[mix(seed, i, k, j) % names.length]!;
      if (!(isThing(x) && b.deck.includes(x))) add.add(x);
    }
    return { board: i, add: [...add], deck: [...add, ...b.deck], at: { ...b.at, seed: b.at.seed + 1000 * k } };
  }));
  const size = 4;
  const parts = Array.from({ length: Math.ceil(jobs.length / size) }, (_, i) => jobs.slice(i * size, (i + 1) * size));
  const done = (await threads.many("posts", parts.map((p) => ({ game: id, free, look, turns: 25, thick: 1, lent: LENT, of: p.map(({ deck, at }) => ({ deck, at })) })))).flat();
  const trials: Trial[] = jobs.flatMap((j, i) => (done[i] === null || done[i] === undefined ? [] : [{ board: j.board, changed: j.add.map((x) => [x, 1] as const), cost: done[i]!.won ? Math.min(done[i]!.cost, LENT) : LENT }]));
  const w = worths(trials, boards.map((b) => ({ act: b.place + 1, tier: "any" })));
  const rows = Object.entries(w.by).map(([name, x]): Weighed => ({ name, all: x.all, at: [1, 2, 3].map((a) => x.acts[a] ?? { saves: 0, give: 1 }), fights: x.fights }));
  return { rows: rows.sort((a, b) => b.all.saves - a.all.saves), cost: [1, 2, 3].map((a) => w.cost[`${a}/any`] ?? 0) };
}
