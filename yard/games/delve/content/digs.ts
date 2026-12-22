// The places an event is dug at, a swing at a time (2026-12-22): "One more swing is more ore, and something hears it"
// (own.md), on a page between fights. Each is a cut through the rock, block by block. Wren stands in the open part of
// it, a swing breaks one block that touches open space, and every swing is a noise the act hears.
//
// A face is drawn here as text, a letter a block, so what lies where is read off it:
//
//   _  open: she stands here            .  plain stone            #  rock no pick opens
//   g  gold, an amount in the site's own range for the block, known once open space touches it
//   *  what the site is dug for: a card, or a keepsake
//   S  something asleep. It is never dug; it wakes once it has heard `wakes` of the swings it hears
//
// How a site is played is mechanics/course/digsite.ts's. Every number here is a draft, set by runs of the test players.

import type { KindKey } from "../mechanics/course/kinds.ts";
import type { ActOneFoeKey } from "./act1/foes.ts";

/** What a face is dug for: a card made, or a keepsake drawn from those the run does not hold. */
export type Prize = { readonly k: "card"; readonly kind: KindKey } | { readonly k: "keepsake" };

/** The gold in a block `deep` blocks below open rock's first row: at least, and at most. */
export type GoldAt = (deep: number) => readonly [number, number];

/**
 * What a sleeper does awake. `waits`: he goes ahead through the rock and stands in the next room (noise/waits.ts), and
 * each after him makes him `grows` levels heavier instead.
 * `bites`: he takes that much health as she climbs out past him, by the act.
 */
export type Woken = { readonly k: "waits"; readonly foe: ActOneFoeKey; readonly grows: number } | { readonly k: "bites"; readonly hp: readonly [number, number, number] };

/** Which swings a sleeper hears: those on the blocks that touch his own, or those below him in a shaft. */
export type Hears = "touching" | "below";

export type DigDef = {
  /** The faces it may have, one drawn for each stop. All of one site are of one size. */
  readonly faces: readonly (readonly string[])[];
  readonly gold: GoldAt;
  readonly prize: Prize;
  readonly hears: Hears;
  /** The swings a sleeper hears before he wakes. */
  readonly wakes: number;
  readonly woken: Woken;
  /** The way out is a climb: a noise for each block she dug on the way in. */
  readonly climb: boolean;
};

/** The noise of one swing, as a count of noises (an ore dug in a fight makes one). */
export const SWING_NOISE = 1;

/**
 * A Lampstone Seam (Act 1): which way through? The heart glows at the far side. The short way to it, five swings, wakes a
 * stone that sleeps beside it; a way of seven or eight wakes none. The splinters near her are safe. (The faces were found
 * by a search over random ones that kept those with both ways.)
 */
const SEAM: DigDef = {
  faces: [
    ["_..S*.", "_gg.g.", "_.S.g.", "_gg..."],
    ["_g..gg", "_.gS*.", "_..S..", "_gg..."],
    ["_.g..g", "_..S.g", "_..S*.", "_gg.g."],
    ["_g.gg.", "_.S..g", "_.....", "_.gS*g"],
    ["_.....", "_g.S*g", "_g.Sg.", "_.g.g."],
  ],
  gold: () => [8, 14],
  prize: { k: "card", kind: "lamp" },
  hears: "touching",
  wakes: 2,
  woken: { k: "waits", foe: "pebble", grows: 2 },
  climb: false,
};

/**
 * A Dry Well (Acts 1 and 2): how deep? Each step down holds more than the one above it, and a chest lies at the bottom.
 * The way up is a noise a step, past everything her digging woke.
 */
const WELL: DigDef = {
  faces: [
    ["#_#", "#gS", "Sg#", "#g#", "Sg#", "#g#", "#*#"],
    ["#_#", "Sg#", "#g#", "#gS", "Sg#", "#g#", "#*#"],
    ["#_#", "#g#", "#gS", "Sg#", "#gS", "#g#", "#*#"],
  ],
  gold: (deep) => [5 + 2 * deep, 8 + 3 * deep],
  prize: { k: "keepsake" },
  hears: "below",
  wakes: 2,
  woken: { k: "bites", hp: [4, 7, 7] },
  climb: true,
};

export const DIGS = { seam: SEAM, well: WELL } as const satisfies Readonly<Record<string, DigDef>>;
export type DigKey = keyof typeof DIGS;
