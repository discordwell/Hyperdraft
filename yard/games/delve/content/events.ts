// Block world's events (A4 r3, the author of act three, 2026-12-19): the map's stops with nobody to fight, each drawn at
// random from a pool as the run comes to it, each a choice with a price.
//
// 2026-12-19, LN469 (the owner: "events kinda suck, there should be a random pool, each with like 2-3 options.
// guaranteed getting a card really loses its luster in the end."), LN480 (the maintainer's reading): an event is drawn at
// random from the act's pool, it offers two or three choices, and no choice simply hands over a card. Every choice but a
// plain "Walk on" costs something (health, gold, ore, a card of the deck) or is a gamble whose outcomes its words name.
// The events the acts held before are in the pool: Keld's bench, which gave a Cairn, a Drystone Wall or a Lampstone for
// nothing, now makes a Cairn or a Drystone Wall for gold, and the Lampstone comes out of a seam for health or a gamble;
// the story's pieces with nobody to fight (bible/story.ts: Keld's Cottage, A Lampstone Seam, Marl's Chalk, An Old Camp,
// A Laid Table, The Low Sky) are events with their own way in.
//
// The course module plays them (mechanics/course/events.ts): which event stands at a stop, what each choice costs and
// gives, and the gamble's roll. The map's kind is content/map.ts `bench`. Every number here is a draft's (A6 tunes them).

import type { Line, Speaker } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";

/** Who keeps an event, where somebody does: their bust stands on its page (client views.tsx `HOSTS`). */
export type EventHost = "smith" | "trader" | "surveyor";

/**
 * One change a choice makes to the run:
 * - `hp`: health lost (below 0) or healed (above 0, no more than is missing);
 * - `gold`: gold paid (below 0) or found;
 * - `ore`: ore of the act's own metal (its seam's), paid or found;
 * - `raise`: raises the forge owes for nothing (Keld's Commission's `free`), each one tier, as the act's ore could pay;
 * - `card`: a card made, at the tier an offer of the act would bring it (core `offerTier`);
 * - `lose`: a card of the deck of this kind taken out, its lowest tier first;
 * - `keepsake`: a keepsake drawn from those the run does not hold, common to rare.
 */
export type Change =
  | { readonly k: "hp"; readonly n: number }
  | { readonly k: "gold"; readonly n: number }
  | { readonly k: "ore"; readonly n: number }
  | { readonly k: "raise"; readonly n: number }
  | { readonly k: "card"; readonly kind: KindKey }
  | { readonly k: "lose"; readonly kind: KindKey }
  | { readonly k: "keepsake" };

/** One way a gamble falls: its odds against the others, what it gives or takes, and what is said as it falls. */
export type Outcome = { readonly weight: number; readonly gets: readonly Change[]; readonly says: string };

/**
 * A choice: the words on its button, what it costs (taken first, and only where the run can pay all of it), and what it
 * gives, or a gamble. `says` is said once it is taken, for a choice that is no gamble.
 */
export type EventChoice = {
  readonly label: string;
  readonly pays: readonly Change[];
  readonly gets: readonly Change[] | { readonly bet: readonly Outcome[] };
  readonly says?: string;
};

export type EventDef = {
  readonly id: string;
  readonly name: string;
  /** The acts whose maps may hold it. */
  readonly acts: readonly (1 | 2 | 3)[];
  /** Who keeps it, where somebody does. */
  readonly host?: EventHost;
  /** Its way in, as the page says it under its name: the narrator's, or its keeper's own words. */
  readonly opening: Line;
  /** The story's piece it tells, where the story has one (bible/story.ts), so a run that meets it reads as intended. */
  readonly scene?: string;
  readonly choices: readonly EventChoice[];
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
const n = (text: string): Line => ({ by: "narrator", text });
const say = (by: Speaker, text: string): Line => ({ by, text });

/** A story piece's way in, by its key (bible/story.ts): one place holds its words. */
function openingOf(key: string): Line {
  const o = story.scenes.find((s) => s.key === key)?.opening;
  if (o === undefined) throw new Error(`content/events.ts: the story has no piece ${key} with a way in`);
  return o;
}

/**
 * The pool, act by act. Each act's maps draw from the events that name it, one a stop, none twice in a run. Draft
 * numbers: a health price near what a plain fight of the act takes, gold near a card's price at the trader, ore a raise's
 * price at the act's forge (course tuning `forgeOre`: 3, 4 and 6).
 */
export const EVENTS: readonly EventDef[] = [
  {
    id: "cottage", name: "Keld's Cottage", acts: [1], host: "smith", scene: "a1.cottage", opening: openingOf("a1.cottage"),
    choices: [
      { label: "Dig out her anvil", pays: [lose(6)], gets: [{ k: "raise", n: 1 }], says: "You dig the anvil out for Keld. She'll raise a card for you at the forge, for nothing." },
      {
        label: "Look for her money tin", pays: [], gets: { bet: [
          { weight: 2, gets: [gold(35)], says: "You find the tin, and Keld tells you to keep it." },
          { weight: 1, gets: [lose(6)], says: "The heap slides, and a stone lands on your foot." },
        ] },
      },
      WALK_ON,
    ],
  },
  {
    id: "seam", name: "A Lampstone Seam", acts: [1], scene: "a1.seam", opening: openingOf("a1.seam"),
    choices: [
      { label: "Chip out one piece", pays: [lose(4)], gets: [card("lamp")], says: "The rocks twitch, but the piece comes free." },
      {
        label: "Take the whole seam", pays: [], gets: { bet: [
          { weight: 1, gets: [card("lamp"), gold(25)], says: "You get the whole seam out, and the rocks never move." },
          { weight: 1, gets: [lose(10)], says: "The rocks wake up, and you run with nothing." },
        ] },
      },
      WALK_ON,
    ],
  },
  {
    // Keld's bench as the map held it before (content/map.ts `BENCH`): her stone cards, now for gold.
    id: "bench", name: "Keld's Bench", acts: [1, 2, 3], host: "smith", opening: say("smith", "I can make you one thing out of stone. Stone costs, mind."),
    choices: [
      { label: "Have her make a Cairn", pays: [pay(45)], gets: [card("cairn")], says: "Keld sets the last stone on the Cairn and hands it over." },
      { label: "Have her make a Drystone Wall", pays: [pay(35)], gets: [card("wall")], says: "Keld lays you a Drystone Wall, dry and tight." },
      WALK_ON,
    ],
  },
  {
    // The tinker of Act 1's Caught Out (bible/story.ts a1.tinker), with his pack.
    id: "tinker", name: "The Tinker", acts: [1, 2], opening: n("A tinker has his pack open by the road, full of odd things."),
    choices: [
      { label: "Buy something", pays: [pay(60)], gets: [{ k: "keepsake" }], says: "He wraps it in a rag and wishes you luck." },
      { label: "Swap him a Brace for something", pays: [{ k: "lose", kind: "brace" }], gets: [{ k: "keepsake" }], says: "He looks the Brace over and hands you something from the bottom of his pack." },
      WALK_ON,
    ],
  },
  {
    id: "well", name: "A Dry Well", acts: [1, 2], opening: n("There's an old well here, long dry, and coins shine at the bottom of it."),
    choices: [
      {
        label: "Climb down for the coins", pays: [], gets: { bet: [
          { weight: 2, gets: [gold(40)], says: "You climb back up with a pocket full of coins." },
          { weight: 1, gets: [lose(8)], says: "The rope gives, and you fall the last of the way." },
        ] },
      },
      {
        label: "Throw a coin in and wish", pays: [pay(10)], gets: { bet: [
          { weight: 1, gets: [heal(15)], says: "You feel better at once." },
          { weight: 1, gets: [], says: "Nothing happens." },
        ] },
      },
      WALK_ON,
    ],
  },
  {
    id: "chalk", name: "Marl's Chalk", acts: [2], scene: "a2.chalk", opening: openingOf("a2.chalk"),
    choices: [
      { label: "Dig where it points", pays: [lose(8)], gets: [ore(4)], says: "Under the arrow is a pocket of lake-iron." },
      {
        label: "Follow the arrow down", pays: [], gets: { bet: [
          { weight: 1, gets: [{ k: "keepsake" }], says: "At the end of the tunnel is something somebody left behind." },
          { weight: 1, gets: [lose(10)], says: "The tunnel ends in a den, and the den is full." },
        ] },
      },
      WALK_ON,
    ],
  },
  {
    id: "camp", name: "An Old Camp", acts: [2], scene: "a2.camp", opening: openingOf("a2.camp"),
    choices: [
      {
        label: "Sleep a while", pays: [], gets: { bet: [
          { weight: 3, gets: [heal(16)], says: "You sleep, and nothing comes." },
          { weight: 1, gets: [lose(6)], says: "Something comes in the night and bites." },
        ] },
      },
      { label: "Carry the pan up to Tansy", pays: [lose(4)], gets: [gold(45)], says: "It's a long climb, and Tansy pays well for the pan." },
      WALK_ON,
    ],
  },
  {
    id: "cups", name: "Tansy's Cups", acts: [2, 3], host: "trader", opening: say("trader", "Three cups and one stone. Find the stone and I'll double your money."),
    choices: [
      {
        label: "Bet 30 gold", pays: [pay(30)], gets: { bet: [
          { weight: 1, gets: [gold(60)], says: "You find the stone, and Tansy pays up." },
          { weight: 1, gets: [], says: "Wrong cup. Tansy keeps the gold." },
        ] },
      },
      {
        label: "Bet 80 gold on her best piece", pays: [pay(80)], gets: { bet: [
          { weight: 1, gets: [{ k: "keepsake" }], says: "You find the stone, and Tansy hands over her best piece." },
          { weight: 1, gets: [], says: "Wrong cup. Tansy keeps the gold." },
        ] },
      },
      WALK_ON,
    ],
  },
  {
    id: "melt", name: "Keld's Fire", acts: [2, 3], host: "smith", opening: say("smith", "Give me an old tool and I'll melt it down into something better."),
    choices: [
      { label: "Give her a Pick", pays: [{ k: "lose", kind: "pick" }], gets: [{ k: "raise", n: 1 }], says: "She melts the Pick down. She'll raise a card for you at the forge, for nothing." },
      { label: "Give her a Mattock", pays: [{ k: "lose", kind: "mattock" }], gets: [{ k: "raise", n: 2 }], says: "She melts the Mattock down. She'll raise two cards for you at the forge, for nothing." },
      WALK_ON,
    ],
  },
  {
    id: "table", name: "A Laid Table", acts: [3], scene: "a3.table", opening: openingOf("a3.table"),
    choices: [
      {
        label: "Sit down and eat", pays: [], gets: { bet: [
          { weight: 2, gets: [heal(15)], says: "It's all still good." },
          { weight: 1, gets: [lose(6)], says: "The bread is stone, and you break a tooth on it." },
        ] },
      },
      { label: "Take the silver", pays: [lose(6)], gets: [gold(70)], says: "The King's folk catch you at it, but you get away with the silver." },
      WALK_ON,
    ],
  },
  {
    id: "sky", name: "The Low Sky", acts: [3], scene: "a3.sky", opening: openingOf("a3.sky"),
    choices: [
      { label: "Dig out one star", pays: [lose(8)], gets: [ore(6)], says: "The star comes out of the sky as a lump of roots-metal." },
      { label: "Dig out two stars", pays: [lose(18)], gets: [ore(12)], says: "Two stars come down as roots-metal, and rock comes down with them." },
      WALK_ON,
    ],
  },
];

/** The pool's events by id. */
export const EVENT_BY_ID: ReadonlyMap<string, EventDef> = new Map(EVENTS.map((e) => [e.id, e]));

/** The map's tooltip for an event's stop (core `StopDoes` event `says`): before it is reached nobody knows which. */
export const EVENT_SAYS = "Something you'll come across. Each choice there costs you something, or is a gamble.";
