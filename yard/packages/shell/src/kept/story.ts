// A kept run as its page tells it (the owner, 2026-12-24: "we should store run histories locally but only on demand"). It is
// made once, in the build that played the run (tell.ts), and lies beside the run's log as data (shelf.ts): games change every
// day, and a later build cannot step an older run again. Everything it names it names whole, a card by its face as it was
// drawn then, so nothing on the page is looked up in a pack that may have gone on without it. Pure: no DOM, no store.

import type { CardFace } from "../game.ts";
import type { MapFacts } from "../page.ts";

/** A card of the story: a name in its `faces`. */
export type CardKey = string;

/** What a step gave and took. Health and gold as they changed; `better`: cards of the deck that were made better, as they are now. */
export type Got = {
  readonly hp?: number;
  readonly most?: number;
  readonly gold?: number;
  readonly cards?: readonly CardKey[];
  readonly gone?: readonly CardKey[];
  readonly better?: readonly CardKey[];
  readonly relics?: readonly string[];
  readonly lost?: readonly string[];
};

/** A turn of a fight: what was done in it, in order, equal things once with their count, and the health it cost. */
export type TurnTold = { readonly n: number; readonly did: readonly { readonly name: string; readonly n: number; readonly card?: string }[]; readonly cost: number };

/** One of the foes of a fight. `foe`: its own id, which its picture goes by. */
export type FoeTold = { readonly foe: string | null; readonly name: string; readonly n: number };

export type FightTold = {
  readonly t: "fight";
  readonly id: string | null;
  readonly name: string;
  readonly foes: readonly FoeTold[];
  /** The hero's health as it began, where that is known, and what the fight cost of it (less than nothing: it gave some). */
  readonly from?: number;
  readonly cost: number;
  /** How many turns it took, 0 where nothing says it; and what was done in each, where the run could be stepped and says its turns. */
  readonly took: number;
  readonly result: "won" | "lost" | "away" | null;
  readonly turns: readonly TurnTold[];
  /** What it gave and took beside what it cost: money, cards and relics from its first turn to its end, and health that came as it ended. Absent: nothing. */
  readonly got?: Got;
};

/** A page that laid things out to take: a reward, a shop's shelf. */
export type OfferTold = { readonly t: "offer"; readonly shop: boolean; readonly cards: readonly CardKey[]; readonly relics: readonly string[]; readonly got: Got };

/** Something else done at a stop, told as done ("Fixed Ollie"). `of`: what else could have been done there, where it was a choice. `name`: "" where the stop is named by it. */
export type DeedTold = { readonly t: "deed"; readonly name: string; readonly of: readonly string[]; readonly got: Got };

export type PartTold = FightTold | OfferTold | DeedTold;

/** What a game whose run travels on no map of stops says of one itself (`GameClient.kept.stop`). */
export type StopSaid = {
  /** The place, by the game's own name for it, and where in the game's picture of it, as shares of that. */
  readonly at?: string;
  readonly spot?: readonly [number, number];
  readonly kind?: string;
  readonly name?: string;
  /** The day of the act it was. */
  readonly day?: number;
  /** Where else he could have gone that day, by name. */
  readonly of?: readonly string[];
};

/** A stop of the way: a place on the act's map, or a day of a run that travels on none, with what its game says of that. */
export type StopTold = Pick<StopSaid, "spot" | "day" | "of"> & { readonly act: number; readonly at: string | null; readonly kind: string | null; readonly name: string | null; readonly parts: readonly PartTold[] };

/** An act's map as the run left it, with the stops it stood on, in order. */
export type ActTold = { readonly act: number; readonly map: MapFacts };

export type KeptStory = {
  readonly v: 1;
  readonly acts: readonly ActTold[];
  readonly stops: readonly StopTold[];
  readonly faces: Readonly<Record<CardKey, CardFace>>;
  readonly relics: Readonly<Record<string, { readonly name: string; readonly text: string }>>;
  /** What the run ended with; null for a game whose observation does not say. `out`: a card that stayed out of the last fight (game.ts `kept.out`). */
  readonly end: { readonly hp: number; readonly most: number; readonly gold: number; readonly deck: readonly { readonly card: CardKey; readonly n: number; readonly out?: true }[]; readonly relics: readonly string[] } | null;
  /** The story goes to the run's end; false where this build could step only the first part of it. */
  readonly whole: boolean;
  /** No step of it could be told, for it was begun on another build than it ended on: it has what the run's last page showed and what its last line says. */
  readonly summed?: true;
  /** The answer to "Why did I lose?", in its lines, once it was asked. */
  readonly why?: readonly string[];
  /** The run as the game itself wrote it down, for the game's own page (game.ts `KeptOwn`): the rest of the story is empty then. */
  readonly own?: unknown;
};

/** Whether a step gave or took anything. */
export const gave = (g: Got): boolean => Object.keys(g).length > 0;

/** A story as it was stored, or null for one of another version, and for nonsense. */
export function storyOf(text: string | null): KeptStory | null {
  if (text === null) return null;
  try {
    const v = JSON.parse(text) as Partial<KeptStory> | null;
    return v !== null && typeof v === "object" && v.v === 1 && Array.isArray(v.acts) && Array.isArray(v.stops) && typeof v.faces === "object" && typeof v.relics === "object" ? (v as KeptStory) : null;
  } catch {
    return null;
  }
}
