// A player told what each card is worth on this build: at a reward it takes the card worth the most, or none where
// taking none is worth more. Between two worth the same it chooses as the player under it does, and everything else,
// the shop too, is that player's choice.
//
// The worths are found by playing (find-cards.ts) and kept in a file. A kit file (kit.ts).

import { readFileSync } from "node:fs";
import type { Game, Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";

/** What cards are worth to a run that is offered them, each against the usual choice there: 0 is no better and no worse. */
export type KnownCards = {
  readonly v: 1;
  /** The game's content by its own name: worths found on another game are refused. */
  readonly game: string;
  /** The runs they were found from. */
  readonly runs: number;
  /** Taking none of the cards offered. */
  readonly none: number;
  /** By card id. A card not here is worth 0. */
  readonly worth: Readonly<Record<string, number>>;
};

export function readKnownCards(file: string, game: Game): KnownCards {
  const t = JSON.parse(readFileSync(file, "utf8")) as KnownCards;
  if (t.v !== 1 || typeof t.none !== "number" || typeof t.worth !== "object") throw new Error(`${file} does not say what cards are worth`);
  if (t.game !== game.content.name) throw new Error(`${file} was found on ${t.game}, and this game is ${game.content.name}`);
  return t;
}

export class KnownCardsBot implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  private readonly known: KnownCards;
  constructor(inner: Bot, known: KnownCards) {
    this.inner = inner;
    this.known = known;
    this.name = `${inner.name}, cards known`;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const own = this.inner.decide(obs, model);
    if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") return own;
    const answers = obs.legal.flatMap((l) => (l.action.t === "takeCard" ? [{ key: l.key, worth: this.known.worth[l.action.card] ?? 0 }] : l.action.t === "skipCard" ? [{ key: l.key, worth: this.known.none }] : []));
    // A module's act on the same screen answers no offer: the cards are still there after it.
    const its = answers.find((a) => a.key === own.key);
    if (its === undefined) return own;
    // Of two worth the same, the one the player under it would take.
    return { ...own, key: answers.reduce((a, b) => (b.worth > a.worth ? b : a), its).key };
  }
}
