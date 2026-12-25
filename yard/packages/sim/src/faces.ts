// A game's cards as genre.ts reads them: the words the page prints, and how strong a card looks by itself, which is what its
// face adds up to in the sim's oldest table (`PRIOR_WEIGHTS`: a point of damage, of Block, a card drawn, what it costs)
// against the game's other cards. No run of the game was counted for it.
//
// A kit file (kit.ts).

import * as core from "@yard/core";
import type { CardId, Game } from "@yard/core";
import * as policy from "../src/policy.ts";
import { PRIOR_RATES, PRIOR_WEIGHTS } from "../src/run-policy.ts";
import { type Face, Reading } from "./genre.ts";

/** How rare a card is says how strong it is, to somebody who knows such games; and what it adds up to, by so much for each step from the middle. */
const RARE: Readonly<Record<string, number>> = { starter: 0.6, common: 1, uncommon: 1.3, rare: 1.7, special: 0.8 }, STEP = 0.3;
/** A card made better is worth so much more. */
const BETTER = 0.5;
/** Junk is worse than nothing. */
const JUNK = -1;

/** What each card adds up to, against the others of its rarity: 0 in the middle, 1 a step above. */
function adding(game: Game): (card: CardId) => number {
  const shares = policy.sharesOf([]), weights = policy.priorWeights(game, PRIOR_WEIGHTS);
  const sum = (card: CardId): number => policy.dot(weights, policy.cardFeatures(game, card, false, PRIOR_RATES, shares));
  const by = new Map<string, number[]>();
  for (const c of Object.values(game.content.cards)) if (c.type !== "junk") by.set(c.rarity, [...(by.get(c.rarity) ?? []), sum(c.id)]);
  const middle = new Map([...by].map(([rarity, all]) => {
    const mean = all.reduce((a, b) => a + b, 0) / all.length;
    return [rarity, { mean, step: Math.sqrt(all.reduce((n, x) => n + (x - mean) ** 2, 0) / all.length) }] as const;
  }));
  return (card) => {
    const its = middle.get(game.content.cards[card]?.rarity ?? "");
    return its === undefined || its.step < 1e-9 ? 0 : Math.max(-2, Math.min(2, (sum(card) - its.mean) / its.step));
  };
}

export class Faces {
  private readonly game: Game;
  private readonly adds: (card: CardId) => number;
  private readonly starters: ReadonlySet<string>;
  private readonly plain = new Map<CardId, Face>();
  private readonly known = new Map<string, Face>();
  private read: Reading | null = null;

  constructor(game: Game) {
    this.game = game;
    this.adds = adding(game);
    this.starters = new Set(game.content.starterDeck);
  }

  /** What the words of the game's cards bind together, read once. */
  get reading(): Reading {
    return (this.read ??= new Reading(Object.values(this.game.content.cards).filter((c) => c.type !== "junk").map((c) => this.printed(c.id))));
  }

  /** A card as the wiki prints it. */
  private printed(id: CardId): Face {
    let f = this.plain.get(id);
    if (f === undefined) {
      const def = this.game.content.cards[id]!, words = core.cardTextAt({ game: this.game, combat: null }, def, 0);
      f = { id, words, looks: 1, ...(def.type !== "junk" && def.symbols.length > 0 ? { tags: def.symbols.map(String) } : {}), ...(this.starters.has(id) || def.rarity === "starter" ? { starter: true } : {}) };
      this.plain.set(id, f);
    }
    return f;
  }

  /** A card as somebody weighs it who knows such games. */
  of({ card, tier }: { readonly card: CardId; readonly tier: number }): Face {
    const key = `${card}/${tier}`;
    let f = this.known.get(key);
    if (f === undefined) {
      const its = this.printed(card), def = this.game.content.cards[card]!;
      const looks = def.type === "junk" ? JUNK : (RARE[its.starter === true ? "starter" : def.rarity] ?? 1) * (1 + STEP * this.adds(card)) + (tier > 0 ? BETTER : 0);
      this.known.set(key, (f = { ...its, looks }));
    }
    return f;
  }
}
