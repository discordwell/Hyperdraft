// How a foe is written: its row and its moves. The rows stand in act1.ts, act2.ts and act3.ts, every number as Hard plays
// it; content/foes.ts takes Regular's from them and makes the game's enemies.
//
// A move is what it does, in order: a hit on Daisy, a hit on a carriage (core's attack flagged with a `CarFlag`, which the
// train's `beforeBlock` meets), Block, Strength for every foe, or a word to the train (mechanics/types.ts `TrainEnemyEv`:
// Drag, a boarding, a carriage set alight and the rest, each with one row in mechanics/train/foe-words/). `grow` is
// Strength the foe gives itself after the move, and 1 more for each `PRESS` it has by then (content/foes.ts), so its hits
// grow with the moves it has made and never with a turn count. Its plate says the number each move will give.
//
// A row that ends in `grown:` holds the numbers the foe has against the whole pool of cards the game is designed for (its
// health; its hits, in the order of its moves): this build deals 41 kinds, and against those numbers a fight of Act 3 cost
// a good deck a third of its health. They come back as the cards do.
//
// A foe's own standing rules (it stands in the way, it flies, it pricks, it goes mad) are its `data`, each a field of
// `FoeData` with its badge; no move says one. Those of content/foes.ts `HARDS` are Hard's alone, and a foe whose numbers
// on Hard make room for one says what Regular has in their place (`regular`).
//
// Every attack says how it is done (`how`), and no other move does (core content lint). Names are the story's where it
// names the foe (bible/story.ts) and cow puns where it does not. A key keeps no word of the title (keys.ts).

import type { HowDone, NonEmpty } from "../../../../packages/core/src/index.ts";
import type { CarFlag, FoeData, TrainEnemyEv } from "../../mechanics/types.ts";

/** One thing a move does, in its order. `through`: what the carriage can't hold of the hit goes on into the next one behind. */
export type Does =
  | { readonly hit: number; readonly times?: number; readonly car?: CarFlag; readonly through?: true }
  | { readonly train: TrainEnemyEv; readonly n?: number }
  | { readonly block: number }
  | { readonly everyFoe: number };

/** A move: its name, how its hits are done (only a move that hits), what it does in order, and the Strength it gives its foe after (and `PRESS`'s). */
export type Move = { readonly name: string; readonly how?: HowDone; readonly does: readonly Does[]; readonly grow?: number };

/**
 * A foe: its name, its core role, its health, its train data, a first move that is not repeated, and its cycle.
 * `waits`: what one of two does while the other makes that first move, before its own. `apart`: how many moves further
 * into its order each next one of its kind starts; 1 where it does not say. A room may set a foe's own start (fights/).
 */
export type FoeRow = {
  readonly name: string;
  readonly role: "regular" | "elite" | "boss";
  readonly hp: number;
  readonly data: FoeData;
  readonly waits?: Move;
  readonly first?: Move;
  readonly cycle: NonEmpty<Move>;
  /**
   * What Regular has in place of its share of the numbers here (content/foes.ts `regularOf`). `hitBps`: its share of each
   * hit, in ten thousandths, where that is not its act's: for a foe that was made to hit harder on Hard alone.
   */
  readonly regular?: Partial<Pick<FoeRow, "hp" | "waits" | "first" | "cycle">> & { readonly hitBps?: number };
  readonly apart?: number;
  /** The foe whose pictures it has: for one of two that are one kind to a player and differ by what they go for. */
  readonly drawnAs?: string;
  /** For a boss: how large it stands, and what it goes on, which is how it moves and sounds until it has rows of its own for that (client/rail/foes.json, client/heard.ts). */
  readonly stands?: Stands;
};
/** What a foe goes on: rails of its own, the road beside the line, the water, or the sky. */
export type Ground = "rails" | "road" | "water" | "sky";
/** `tall`: how many times as tall as other foes. `under`: it stands under her engine, and a train of its own goes under hers (client/rail/copies.ts). */
export type Stands = { readonly tall: number; readonly on: Ground; readonly under?: true };
export type FoeRows = Readonly<Record<string, FoeRow>>;

/** A hit on Daisy, and one on a carriage. */
export const hit = (n: number, times?: number): Does => (times === undefined ? { hit: n } : { hit: n, times });
export const onCar = (n: number, car: CarFlag, through?: true): Does => ({ hit: n, car, ...(through === undefined ? {} : { through }) });
export const block = (n: number): Does => ({ block: n });
/** Every foe gains so much Strength, the one that says it among them. */
export const everyFoe = (n: number): Does => ({ everyFoe: n });
/** A word to the train, with its number where it has one. */
export const word = (ev: TrainEnemyEv, n = 0): Does => ({ train: ev, n });
export const drag = (n: number): Does => word("drag", n);
export const move = (name: string, how: HowDone | null, does: readonly Does[], grow = 0): Move => ({ name, ...(how === null ? {} : { how }), does, ...(grow === 0 ? {} : { grow }) });
