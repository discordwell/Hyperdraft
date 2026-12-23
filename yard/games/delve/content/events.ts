// Block world's events (A4 r3, the author of act three, 2026-12-19): the map's stops with nobody to fight, each drawn at
// random from a pool as the run comes to it, each a choice with a price.
//
// 2026-12-19, LN469 (the owner: "events kinda suck, there should be a random pool, each with like 2-3 options.
// guaranteed getting a card really loses its luster in the end."), LN480 (the maintainer's reading): an event is drawn at
// random from the act's pool, it offers two or three choices, and no choice simply hands over a card. Every choice but a
// plain "Walk on" costs something (health, gold, ore, a card of the deck) or is a gamble whose outcomes its words name.
// The events the acts held before are in the pool: the stonecutter's bench, which gave a Cairn, a Drystone Wall or a
// Lampstone for nothing, now sells a Cairn or a Drystone Wall, and the Lampstone comes out of a seam for health or a
// gamble; the story's pieces with nobody to fight (bible/story.ts: the cottage, A Lampstone Seam, A Chalk Arrow, An Old
// Camp, A Laid Table, The Low Sky) are events too.
//
// 2026-12-23, as asked: an event is a place. What a person did there the place does, and nobody is named; somebody stands
// in one only where its picture shows who he is and what he offers, as the tinker's two do.
//
// The course module plays them (mechanics/course/events.ts): which event stands at a stop, what each choice costs and
// gives, and the gamble's roll. The map's kind is content/map.ts `bench`. Every number here is a draft's (A6 tunes them).

import type { KindKey } from "../mechanics/course/kinds.ts";
import type { DigKey } from "./digs.ts";

/**
 * One change a choice makes to the run:
 * - `hp`: health lost (below 0) or healed (above 0, no more than is missing);
 * - `gold`: gold paid (below 0) or found;
 * - `ore`: ore of the act's own metal (its seam's), paid or found;
 * - `raise`: raises the forge owes for nothing (Keld's Commission's `free`), each one tier, as the act's ore could pay;
 * - `card`: a card made, at the tier an offer of the act would bring it (core `offerTier`);
 * - `picked`: a card of hers it takes (mechanics/course/changes.ts `pickedOut`): the second best she took or bought,
 *   never one she started with. A starter is no price: a run pays the trader to be rid of one (2026-12-23, a fresh player
 *   at the Tinker: "a Brace is a card I paid 75 gold to be rid of, so this choice costs less than nothing");
 * - `keepsake`: a keepsake drawn from those the run does not hold, common to rare, or a `rare` one.
 */
export type Change =
  | { readonly k: "hp"; readonly n: number }
  | { readonly k: "gold"; readonly n: number }
  | { readonly k: "ore"; readonly n: number }
  | { readonly k: "raise"; readonly n: number }
  | { readonly k: "card"; readonly kind: KindKey }
  | { readonly k: "picked" }
  | { readonly k: "keepsake"; readonly rare?: true };

/** A change that is so much of a thing. */
export type Amount = Extract<Change, { readonly n: number }>;

/** One way a gamble falls: its odds against the others, what it gives or takes, and what is said as it falls (`EventDef.opening`). */
export type Outcome = { readonly weight: number; readonly gets: readonly Change[]; readonly says?: string };

/**
 * A choice: the words on its button, what it costs (taken first, and only where the run can pay all of it), and what it
 * gives, or a gamble.
 */
export type EventChoice = {
  readonly label: string;
  readonly pays: readonly Change[];
  readonly gets: readonly Change[] | { readonly bet: readonly Outcome[] };
};

export type EventDef = {
  readonly id: string;
  readonly name: string;
  /** The acts whose maps may hold it. */
  readonly acts: readonly (1 | 2 | 3)[];
  /**
   * What is there, in one short sentence under its name. 2026-12-23, as asked: only where the picture and the buttons do
   * not show it, so a place that is dug, whose page is its picture, has none; and once a choice is taken only a gamble
   * that gave nothing says what happened, since the page shows what was given.
   */
  readonly opening?: string;
  /** The story's piece it tells, where the story has one (bible/story.ts), so a run that meets it reads as intended. */
  readonly scene?: string;
  /** Its choices; none at one that is dug. */
  readonly choices: readonly EventChoice[];
  /** The place it is dug at, a swing at a time (2026-12-22; content/digs.ts), where it is. */
  readonly dig?: DigKey;
};

/** Walk on: nothing paid, nothing taken. Every event has it, so a run can always pass one by. */
export const WALK_ON: EventChoice = { label: "Walk on", pays: [], gets: [] };

/** A choice's gamble, its ways of falling; null for a choice that is no gamble. */
export const betOf = (c: EventChoice): readonly Outcome[] | null => ("bet" in c.gets ? c.gets.bet : null);

/** What a choice that is no gamble gives; nothing for a gamble. */
export const givesOf = (c: EventChoice): readonly Change[] => ("bet" in c.gets ? [] : c.gets);

/** Whether a choice is Walk on's: it pays nothing and gives nothing. */
export const walksOn = (c: EventChoice): boolean => c.pays.length === 0 && betOf(c) === null && givesOf(c).length === 0;

const lose = (n: number): Change => ({ k: "hp", n: -n });
const heal = (n: number): Change => ({ k: "hp", n });
const pay = (n: number): Change => ({ k: "gold", n: -n });
const gold = (n: number): Change => ({ k: "gold", n });
const ore = (n: number): Change => ({ k: "ore", n });
const card = (kind: KindKey): Change => ({ k: "card", kind });

/**
 * The pool, act by act. Each act's maps draw from the events that name it, one a stop, none twice in a run. Draft
 * numbers: a health price near what a plain fight of the act takes, gold near a card's price at the trader, ore a raise's
 * price at the act's forge (course tuning `forgeOre`: 3, 4 and 6).
 */
export const EVENTS: readonly EventDef[] = [
  {
    id: "cottage", name: "A Flattened Cottage", acts: [1], scene: "a1.cottage", opening: "One huge footprint goes right across it.",
    choices: [
      { label: "Dig out the anvil", pays: [lose(6)], gets: [{ k: "raise", n: 1 }] },
      {
        label: "Look for the money tin", pays: [], gets: { bet: [
          { weight: 2, gets: [gold(35)] },
          { weight: 1, gets: [lose(6)], says: "The heap slides, and a stone lands on your foot." },
        ] },
      },
      WALK_ON,
    ],
  },
  {
    id: "seam", name: "A Lampstone Seam", acts: [1], scene: "a1.seam", dig: "seam", choices: [],
  },
  {
    // The bench as the map held it before (content/map.ts `BENCH`): its stone cards, now for gold.
    id: "bench", name: "A Stonecutter's Bench", acts: [1, 2, 3], opening: "Cut stone for sale, and a box for the money.",
    choices: [
      { label: "Buy a Cairn", pays: [pay(45)], gets: [card("cairn")] },
      { label: "Buy a Drystone Wall", pays: [pay(35)], gets: [card("wall")] },
      WALK_ON,
    ],
  },
  {
    // The tinker of Act 1's Caught Out (bible/story.ts a1.tinker), who walks the road and sells out of his pack.
    id: "tinker", name: "The Tinker", acts: [1, 2],
    choices: [
      { label: "Buy something", pays: [pay(60)], gets: [{ k: "keepsake" }] },
      { label: "Swap him a card", pays: [{ k: "picked" }], gets: [{ k: "keepsake", rare: true }] },
      WALK_ON,
    ],
  },
  {
    id: "well", name: "A Dry Well", acts: [1, 2], dig: "well", choices: [],
  },
  {
    id: "chalk", name: "A Chalk Arrow", acts: [2], scene: "a2.chalk", dig: "chalk", choices: [],
  },
  {
    id: "camp", name: "An Old Camp", acts: [2], scene: "a2.camp",
    choices: [
      {
        label: "Sleep a while", pays: [], gets: { bet: [
          { weight: 3, gets: [heal(16)] },
          { weight: 1, gets: [lose(6)], says: "Something comes in the night and bites." },
        ] },
      },
      { label: "Carry the pan up to the stall", pays: [lose(4)], gets: [gold(45)] },
      WALK_ON,
    ],
  },
  {
    // As many cups, here and in its picture (client/skin/cards.ts), as its odds say: 1 in 2 (2026-12-23, a fresh player: "three cups and one stone").
    id: "cups", name: "The Tinker's Cups", acts: [2, 3], opening: "Two cups and one stone.",
    choices: [
      {
        label: "Bet 30 gold", pays: [pay(30)], gets: { bet: [
          { weight: 1, gets: [gold(60)] },
          { weight: 1, gets: [], says: "Wrong cup." },
        ] },
      },
      {
        label: "Bet 80 gold on his best piece", pays: [pay(80)], gets: { bet: [
          { weight: 1, gets: [{ k: "keepsake" }] },
          { weight: 1, gets: [], says: "Wrong cup." },
        ] },
      },
      WALK_ON,
    ],
  },
  {
    // Until 2026-12-23 it took a Pick for one raise or a Mattock for two, which a run was glad to be rid of.
    id: "melt", name: "A Lit Forge", acts: [2, 3],
    choices: [
      { label: "Melt down a card", pays: [{ k: "picked" }], gets: [{ k: "raise", n: 3 }] },
      { label: "Melt down some gold", pays: [pay(50)], gets: [{ k: "raise", n: 1 }] },
      WALK_ON,
    ],
  },
  {
    id: "table", name: "A Laid Table", acts: [3], scene: "a3.table", dig: "table", choices: [],
  },
  {
    id: "sky", name: "The Low Sky", acts: [3], scene: "a3.sky", dig: "sky", choices: [],
  },
];

/** The pool's events by id. */
export const EVENT_BY_ID: ReadonlyMap<string, EventDef> = new Map(EVENTS.map((e) => [e.id, e]));

/** The map's tooltip for an event's stop (core `StopDoes` event `says`): before it is reached nobody knows which. */
export const EVENT_SAYS = "Something you'll come across. Each choice there costs you something, or is a gamble.";
