// The places an event is dug at, a swing at a time (2026-12-22): "One more swing is more ore, and something hears it"
// (own.md), on a page between fights. Each is a cut through the rock, block by block. Wren stands in the open part of
// it, a swing breaks one block that touches open space, and every swing is a noise the act hears.
//
// A face is drawn here as text, a letter a block, so what lies where is read off it:
//
//   _  open: she stands here            .  plain stone            #  rock no pick opens
//   g  gold, an amount in the site's own range for the block, known once open space touches it
//   ,  a loose stone: it falls once the block under it is gone, and what is loose on top of it with it
//   S  something asleep. It is never dug; it wakes once it has heard enough of the swings it hears
//   ?  plain stone to look at, and in some of them is a mark that says who drew the arrow
//   >  the block an arrow is chalked on        D  what lies past it
//
// and any other letter is one of the site's own finds (`finds`).
//
// How a site is played is mechanics/course/digsite.ts's. Every number here is a draft, set by runs of the test players.
//
// The stakes go up with the act: what lies at the end of it, and what wakes. 2026-12-22, counted at twenty doors of whole
// Hard runs an act: a careful hand walks on from a site of Acts 2 and 3 about once in three times, most often on the
// act's first rows, where each noise is heard by every fight still ahead.

import type { KindKey } from "../mechanics/course/kinds.ts";
import type { Amount, Change } from "./events.ts";
import type { FoeKey } from "./foes.ts";

/** What a block of the face holds in plain sight: what it is, and what it gives. */
export type Find = { readonly is: "lamp" | "chest" | "star" | "bread" | "goblet" | "silver" | "dish" | "knife"; readonly gives: Change };

/** The gold in a block `deep` blocks below open rock's first row, in an act: at least, and at most. */
export type GoldAt = (deep: number, act: number) => readonly [number, number];

/**
 * What a sleeper does awake. `waits`: he goes ahead through the rock and stands in the next room (noise/waits.ts), `level`
 * levels heavy, and each after him makes him `grows` levels heavier instead.
 * `bites`: he takes that much health as she climbs out past him, by the act.
 */
export type Woken = { readonly k: "waits"; readonly foe: FoeKey; readonly level: number; readonly grows: number } | { readonly k: "bites"; readonly hp: readonly [number, number, number] };

/**
 * Which swings a sleeper hears: those on the blocks that touch his own, those below him in a shaft, or every one. `turns`:
 * every one too, and each of them wakes a swing after the one before him, from the left.
 */
export type Hears = "touching" | "below" | "all" | "turns";

/**
 * An arrow somebody chalked: as likely as not it is `true`, and its block gives `gives`; or it leads into a den, which
 * bites for `bites` as it opens, sends its owner on (`DigDef.woken`), and has `hoard` past it. `marks` of the `?` blocks
 * hide a mark that says which.
 */
export type Arrow = { readonly gives: Amount; readonly bites: number; readonly hoard: Find; readonly marks: number };

export type DigDef = {
  /** The faces it may have, one drawn for each stop. All of one site are of one size. */
  readonly faces: readonly (readonly string[])[];
  readonly gold?: GoldAt;
  /** What each of the face's own letters is. */
  readonly finds: Readonly<Record<string, Find>>;
  readonly hears: Hears;
  /** The swings a sleeper hears before he wakes; where they wake in turn, the first of them. */
  readonly wakes: number;
  readonly woken: Woken;
  /** The way out is a climb: a noise for each block she dug on the way in. */
  readonly climb: boolean;
  /** The health a loose stone takes as it falls on her. */
  readonly falls?: number;
  readonly arrow?: Arrow;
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
  gold: () => [6, 10],
  finds: { "*": { is: "lamp", gives: { k: "card", kind: "lamp" } } },
  hears: "touching",
  wakes: 2,
  woken: { k: "waits", foe: "pebble", level: 1, grows: 2 },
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
  gold: (deep, act) => (act === 1 ? [7 + 2 * deep, 10 + 3 * deep] : [12 + 5 * deep, 16 + 6 * deep]),
  finds: { "*": { is: "chest", gives: { k: "keepsake" } } },
  hears: "below",
  wakes: 2,
  woken: { k: "bites", hp: [5, 10, 10] },
  climb: true,
};

/**
 * A Chalk Arrow (Act 2): do you believe the arrow? It points down. As likely as not a miner drew it, and lake-iron lies under
 * it; or something with claws did. One of the four blocks round her hides a mark that says who, and each costs a swing to
 * look in. A den she knows of is still a den with something in it.
 */
const CHALK: DigDef = {
  faces: [["#?#?#", "?___?", "##>##", "##D##"]],
  finds: {},
  hears: "all",
  wakes: 1,
  woken: { k: "waits", foe: "crawler", level: 3, grows: 2 },
  climb: false,
  arrow: { gives: { k: "ore", n: 6 }, bites: 12, hoard: { is: "chest", gives: { k: "keepsake" } }, marks: 1 },
};

/**
 * A Laid Table (Act 3): what do you need most? Five dishes, each one swing. Every dish wakes the next guest, whichever it
 * was: the first is light, and each after him makes him who waits heavier.
 */
const TABLE: DigDef = {
  faces: [
    ["SSSSS", "bosdk", "_____"],
    ["SSSSS", "skbod", "_____"],
    ["SSSSS", "dbkso", "_____"],
  ],
  finds: {
    b: { is: "bread", gives: { k: "hp", n: 15 } },
    o: { is: "goblet", gives: { k: "ore", n: 6 } },
    s: { is: "silver", gives: { k: "gold", n: 75 } },
    d: { is: "dish", gives: { k: "keepsake" } },
    k: { is: "knife", gives: { k: "raise", n: 1 } },
  },
  hears: "turns",
  wakes: 1,
  woken: { k: "waits", foe: "hound", level: 1, grows: 3 },
  climb: false,
};

/**
 * The Low Sky (Act 3): pay in noise or in health? A star struck out from under loose stones brings them down on her. A
 * way up beside them, a swing a block, lets her knock them out first; at the fifth swing the King's lookout hears. The
 * smallest star (`a`) holds up one stone, and the two richer ones (`b`, `c`) two each.
 */
const SKY: DigDef = {
  faces: [
    ["...,S,.", ".,.,.,.", ".a.b.c.", "_______"],
    [".,S,...", ".,.,.,.", ".b.c.a.", "_______"],
    [",...S.,", ",.,...,", "b.a...c", "_______"],
  ],
  finds: {
    a: { is: "star", gives: { k: "ore", n: 4 } },
    b: { is: "star", gives: { k: "ore", n: 5 } },
    c: { is: "star", gives: { k: "ore", n: 7 } },
  },
  hears: "all",
  wakes: 5,
  woken: { k: "waits", foe: "hornblower", level: 2, grows: 2 },
  climb: false,
  falls: 7,
};

export const DIGS = { seam: SEAM, well: WELL, chalk: CHALK, table: TABLE, sky: SKY } as const satisfies Readonly<Record<string, DigDef>>;
export type DigKey = keyof typeof DIGS;
