// Finds what each card is worth on a build, from runs whose cards were drawn at random at each reward (play-build.ts
// `--draft random:P`, reading.ts `drawnOf`). Written for the player who knows the cards (known-cards.ts).

import type { Content } from "@yard/core";
import { createHash } from "node:crypto";
import type { KitRow } from "./kit-row.ts";
import type { KnownCards } from "./known-cards.ts";
import { TOOK_NONE, drawnOf } from "./reading.ts";

/**
 * The runs that find them. `player`: the strongest without its lookahead between fights, which costs as little as a
 * twelfth as much; where both were tried its cards were as good. `narrow`: with a narrower search too, where the `first`
 * few runs of `player` cost more than `dear` seconds each. `from`: where their seeds begin, far from those a table is
 * played on. `runs`: on seeds no worths were found on, told what 400 runs said the strongest player won 85 of 100 on one
 * game, told what 62 said 38, and untold 13; on another, told what 327 said, 20 of 38, and untold 3. A game whose runs are
 * slow stops after `minutes`, with `least` at least: that few say little.
 */
export const FIND = { player: "strongest --bot t2", narrow: "strongest --bot t2 --beam 3 --max-steps 5000", dear: 10, first: 8, from: 5000, runs: 400, least: 120, minutes: 10 } as const;

/** The chance that a run whose cards are drawn takes one at all. */
export const TAKE = 0.75;

/** The least the true differences between cards are taken to be, as a share of the luck in what the runs said: no two cards are quite alike. */
const LEAST = 0.1;

/**
 * The cards' worths. Each is what the runs said, drawn towards 0 by how much of what they said may be luck: with `spread`
 * the size of the true differences between cards, guessed from all of them together, a card the runs hardly met keeps
 * little of its number, and where all the numbers could be luck every card keeps next to nothing.
 */
export function worthsOf(game: string, rows: readonly KitRow[]): KnownCards {
  const said = drawnOf(rows.map((row) => ({ arm: { arm: "drawn", who: "strongest", quick: false, take: TAKE }, row })));
  const all = [...said].filter(([, d]) => d.se > 0);
  const weights = all.reduce((s, [, d]) => s + 1 / d.se ** 2, 0);
  const beyond = all.reduce((s, [, d]) => s + (d.gain / d.se) ** 2 - 1, 0);
  const spread = Math.max(LEAST * all.length, beyond) / weights;
  const worth = new Map(all.map(([id, d]) => [id, (d.gain * spread) / (spread + d.se ** 2)]));
  const none = worth.get(TOOK_NONE) ?? 0;
  worth.delete(TOOK_NONE);
  return { v: 1, game, runs: rows.length, none, worth: Object.fromEntries([...worth].sort(([a, x], [b, y]) => y - x || a.localeCompare(b))) };
}

/** A name for a build's cards as they play: it stays while nothing but their names and words changes. */
export function cardsHash(content: Pick<Content, "cards">): string {
  const plays = Object.entries(content.cards)
    .map(([id, card]) => [id, Object.fromEntries(Object.entries(card).filter(([k]) => k !== "name" && k !== "says"))] as const)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  return createHash("sha256").update(JSON.stringify(plays)).digest("hex").slice(0, 10);
}
