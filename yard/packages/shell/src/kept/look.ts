// What the page of a kept run reads of one state of a run (tell.ts). A game on packages/core gives nothing: its observation has
// all of it. A game with an observation of its own hands it over as `GameClient.kept.look`, from the same states its own pages
// are drawn from; without that it is told by its fights alone. Types only.

import type { Rarity } from "../game.ts";
import type { MapFacts } from "../page.ts";

/** A card. `uid`: a number it keeps as long as the run has it; without one, equal cards are only counted. `tier`: how often it was made better. */
export type CardLook = {
  readonly card: string;
  readonly name: string;
  readonly text: string;
  readonly type: string;
  readonly rarity: Rarity;
  readonly cost: number | null;
  readonly uid?: number;
  readonly tier?: number;
};

export type RelicLook = { readonly relic: string; readonly name: string; readonly text: string };

/** What a game's own answer is asked of (`GameClient.worksWith`): a card, as often made better as it is, or a thing by its id. */
export type Asked = { readonly card: string; readonly tier: number } | { readonly thing: string };
/** Whether two of a run's pieces have to do with each other, where the game knows it better than its words can be read. */
export type OwnAnswer = {
  /** Whether they do, whichever of the two is on offer. Never of two whose words do not say it: that is for the player to find out (BRIEF 5.237). */
  readonly together: (a: Asked, b: Asked) => boolean;
  /** Whether this one speaks of a kind of card, and says so too where he has none of them. */
  readonly names?: (a: Asked) => boolean;
};
/** One who stands beside the player and counts as what he keeps does; `art`: the key of its picture, where that is not `relic/<id>`. */
export type Beside = RelicLook & { readonly art?: string };

/** One of those who stand against the player. `foe`: the id its picture goes by, or null for one named in words. */
export type FoeLook = { readonly foe: string | null; readonly name: string; /** His number in the fight, by which one who comes later is known from those who were there. */ readonly uid?: number };

export type RunLook = {
  /** The act, from 1. */
  readonly act: number;
  /** The map of the act as it stands now, and where on it he is (`MapFacts.at`). Without a map each `day` is a stop. */
  readonly map?: MapFacts;
  readonly day?: number;
  readonly hp: number;
  readonly most: number;
  readonly gold: number;
  readonly deck: readonly CardLook[];
  readonly relics: readonly RelicLook[];
  /** The fight that is on: its turn, from 1, and who is in it. What he plays in it the engine's marks say (`RunMark` "play"). */
  readonly fight?: { readonly turn: number; readonly foes: readonly FoeLook[] };
  /** What lies there to be taken now: a reward, or what a shop still has on its shelf. */
  readonly offers?: { readonly shop: boolean; readonly cards: readonly CardLook[]; readonly relics: readonly RelicLook[] };
};
