// What the page and its sounds have to know of each foe beside his picture (painted-spans.ts, skin/cutouts/who.ts): how his
// feet, his armour and his fall are heard, and what a blow of his does to her where it is the last one of her run.

import type { Swing } from "../../../packages/shell/src/game.ts";
import type { SkateSound } from "../audio/patches.ts";
import { looksLike } from "../content/keys.ts";
import { BOOT } from "./skin/below/names.ts";
import type { Downed } from "./skin/tricks.ts";

/** A foot of his where it comes down; `grows`: each one louder than the last by so much, dB. */
export type Tread = { readonly sound: SkateSound; readonly rate?: number; readonly gain?: number; readonly grows?: number };
/** What of him is heard last of all as he lies. */
export type Lies = "foe.door" | "foe.heap" | "foe.lid" | "foe.gun" | "foe.rod" | "foe.hammer";
type Heard = {
  /** Absent for one on no feet of his own: he is heard to come (heard.ts). */
  readonly tread?: Tread;
  /** What he wears, with a blow that strikes him. */
  readonly plate?: "foe.plate" | "foe.scrap";
  readonly lies?: Lies;
};
const boots = (rate = 1): Heard => ({ tread: { sound: "foe.step.man", rate } });
const heavy = (rate = 1): Heard => ({ tread: { sound: "foe.step.heavy", rate } });
/** In steel, or of it: the Unbending, the Oathless, and the Collector's dead. */
const steel = (rate = 1, lies?: Lies): Heard => ({ tread: { sound: "foe.step.iron", rate }, plate: "foe.plate", ...(lies === undefined ? {} : { lies }) });

const HEARD: Readonly<Partial<Record<string, Heard>>> = {
  trooper: boots(), unpaid: boots(), sergeant: boots(), front_trooper: boots(), deep_trooper: boots(), privateer: boots(),
  // An officer's heels ring a little higher than his men's, and a nun has felt on.
  provost: boots(1.12), marshal: boots(1.06), wright: boots(0.9), huntsman: boots(0.94), sister: { tread: { sound: "foe.step.felt" } },
  // Worn hooves, wet rags, the tips of small hooves like a dancer's shoes, and bare feet, too quick for somebody that round.
  skinner: { tread: { sound: "foe.step.hoof", rate: 0.86 } }, weeper: { tread: { sound: "foe.step.wet" } }, heel: { tread: { sound: "foe.step.hoof", rate: 1.5, gain: -3 } }, two_for_one: { tread: { sound: "foe.step.wet", rate: 1.5, gain: -2 } },
  bailiff_spin: heavy(), bailiff_grind: heavy(), bailiff_hands: heavy(), bailiff_flip: heavy(),
  brute: heavy(), prizefighter: heavy(), brother: heavy(1.1), swarm_mother: heavy(), crawler: { tread: { sound: "foe.step.many" } },
  // The Cook's lid goes over on its rim and settles.
  cook: { ...heavy(), lies: "foe.lid" },
  knight: steel(1, "foe.hammer"), knight_captain: steel(0.92, "foe.hammer"), oathless: steel(1, "foe.door"),
  // A cathedral comes down with all of its weight.
  shrine_walker: { tread: { sound: "case.floor", rate: 0.6, gain: -5, grows: 3 } },
  // The Collector's. The Magnet is hung with everything that was loose.
  attendant: steel(1.12), crater_attendant: steel(1.12), deep_attendant: steel(1.12), seer: steel(1.2), critic: steel(1, "foe.gun"), mummer: steel(0.84),
  framer: { ...heavy(), plate: "foe.scrap", lies: "foe.heap" }, lord: steel(0.92, "foe.rod"),
};
const heardAs = (foe: string): Heard => HEARD[foe] ?? HEARD[looksLike(foe)] ?? {};
const nameOf = (key: string): string => key.slice(key.lastIndexOf("/") + 1).split("~")[0]!;

/** How whoever is drawn under a key is heard to walk, or null. */
export const treadOf = (key: string): Tread | null => heardAs(nameOf(key)).tread ?? null;
/** What a foe wears, as it is heard where he is struck and as he lies. */
export const wornBy = (foe: string): Pick<Heard, "plate" | "lies"> => heardAs(foe);

/** Whose feet the picture of this fight tells as they come down (skin/goes.ts): they are not heard a second time with his blow. */
let walking: ReadonlySet<string> = new Set();
export const walkIn = (these: Iterable<string>): void => void (walking = new Set(these));
export const walksHimself = (foe: string): boolean => walking.has(foe) || walking.has(looksLike(foe));

/** Whether a foe hangs in the air as she stands, so that she needs nothing under her feet. The owner, 31 December 2026: "remember that Velvet can't touch the ground!" */
export const hangsInAir = (foe: string): boolean => foe === "velvet" || foe === "receiver";
/** Whether a foe holds something up before his head as he stands: where there is no room over that, what he will do stands behind his head. */
export const raisesOf = (foe: string): boolean => foe === "pay_wagon" || foe === "cook" || foe === "velvet" || foe === "receiver";
/** Who has only his voice as far as she is who rides by: the colonel on his wagon, and his trumpet. */
export const hasTrumpet = (foe: string): boolean => foe === "pay_wagon";

/**
 * What each kind of blow does to her where it is the last of her run (skin/tricks.ts `Downed`), by what it is made with
 * (blows.ts `withOf`) or how the stage has it done: whatever is put into her, swung level at her or flies over to her has her
 * over backwards, and what comes over the top beats her down. Regression (filmed, 2026-12-25): a point, teeth or a boot had
 * her folded up on her hands and knees first, and she sat up from there to go over on her back: two falls.
 */
const DOWNS: Readonly<Record<string, Downed>> = {
  blow: "under", club: "under", hatchet: "under", hook: "under",
  bite: "back", throw: "back", shot: "back", sweep: "back", raise: "back", knife: "back", fist: "back", bottle: "back", water: "back", gun: "back", flame: "back", earth: "back", reach: "back",
  [BOOT]: "back", grab: "back", shake: "back", whistle: "back", order: "back", guard: "back",
};
/** And who does it otherwise: `all`, whatever he does. A crate with all of him behind it, or both his fists at once, have her off her feet; a sign comes down on her on its pole. */
const DOWNS_BY: Readonly<Partial<Record<string, Readonly<Record<string, Downed>>>>> = {
  trooper: { blow: "back", club: "back" }, unpaid: { blow: "back", club: "back" }, sergeant: { blow: "back", club: "back" }, front_trooper: { blow: "back", club: "back" }, deep_trooper: { blow: "back", club: "back" },
  attendant: { blow: "back", club: "back" }, crater_attendant: { blow: "back", club: "back" }, deep_attendant: { blow: "back", club: "back" },
  pay_wagon: { blow: "back" }, critic: { blow: "back" }, velvet: { blow: "back" }, lord: { blow: "back", reach: "under", order: "under", carts: "under", pieces: "under" },
  knight: { turn: "back", wall: "back" }, knight_captain: { turn: "back", wall: "back" }, oathless: { offer: "back", back: "back" }, framer: { straighten: "back", frames: "back" }, mummer: { fist: "under", cue: "back" },
  skinner: { all: "back" }, weeper: { all: "under" }, heel: { all: "back" }, two_for_one: { all: "thrown" },
  brute: { blow: "thrown", fist: "thrown", grab: "thrown" }, cook: { knife: "under", grab: "under", gong: "back" }, prizefighter: { all: "thrown" }, receiver: { all: "thrown" },
  no_spin: { all: "under" }, no_grind: { all: "under" }, no_hands: { all: "under" }, no_flip: { all: "under" },
};
export function downsHer(foe: string, using: string | undefined, swing: Swing): Downed {
  const own = DOWNS_BY[foe] ?? DOWNS_BY[looksLike(foe)], does: Readonly<Record<string, Downed>> = { ...DOWNS, ...own };
  return own?.["all"] ?? (using === undefined ? undefined : does[using]) ?? does[swing] ?? does["blow"]!;
}
