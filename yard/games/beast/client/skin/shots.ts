// How each card's picture is taken (stills.ts draws it): he plays the card's own act (acts.ts), stopped on one frame, with
// what he does it to, cut close on both; or it is staged, from a place of its own (staged.ts). One row a card, there or here. No three here.
//
// The ground says what kind of card it is before a word is read: a scare is hot, a card for the cage is by day, a calm is a
// night, a card for the audience is a stage; the hall is a scare nobody hears (2026-12-24, as ordered: "a blue corridor"). The thing is the D-Class, the first he meets, so that no picture gives a later
// one away.

import { STAGED, type Staged } from "./staged.ts";

export type Kind = "scare" | "hall" | "dread" | "bars" | "calm" | "block" | "crowd" | "gift" | "desk";

/** A place in the picture: across from the side his back is on to the side he faces, and down from the top, each 0 to 1. */
export type Spot = readonly [across: number, down: number];
/** Something in the picture: where its middle is, and how tall it is by the picture's height. */
export type Put = readonly [across: number, down: number, tall: number];

/** What is drawn on it by hand, its size by the picture's height. */
export type MarkName = "star" | "rings" | "zz" | "hearts" | "notes" | "sparks" | "flash" | "stars" | "confetti" | "money" | "frost" | "arrow" | "finder" | "glow" | "dash" | "tally";
export type Mark = readonly [name: MarkName, across: number, down: number, size: number, turn?: number];

export type Shot = {
  readonly kind: Kind;
  /** Which of the kind's inks it stands on, so that two of a kind side by side are not one picture. */
  readonly tone: number;
  /** The frame of the act, 0 to 1; the blow lands on .5. */
  readonly at: number;
  /** How much of his height the picture shows, top to bottom. */
  readonly view: number;
  /** Where the middle of his face stands. */
  readonly face: Spot;
  /** How much further he is turned to us, in radians. */
  readonly turn: number;
  readonly things: readonly Put[];
  readonly marks: readonly Mark[];
  /** Where the ground's rays come from, where that is not the first of the things. */
  readonly burst: Spot | null;
  /** The line round everything, where it is not its kind's: another colour, or none (null). */
  readonly edge?: string | null;
  /** Where the floor begins, down from the top, where it is not its kind's; null for none. */
  readonly floor?: number | null;
  /** Where the audience's heads are, on a ground that has them. */
  readonly crowd: "before" | "beyond" | "away";
  /** Taken from a place of its own, or null: his act, from straight before him. */
  readonly staged: Staged | null;
};

const ONE: readonly Put[] = [[0.8, 0.5, 0.8]];

const PLAIN: Omit<Shot, "kind"> = { tone: 0, at: 0.5, view: 0.72, face: [0.36, 0.47], turn: 0.3, things: [], marks: [], burst: null, crowd: "before", staged: null };
const KINDS: Partial<Readonly<Record<Kind, Partial<Omit<Shot, "kind">>>>> = {
  scare: { things: ONE },
  block: { view: 0.8, face: [0.36, 0.47], things: [[0.86, 0.34, 0.56]] },
  gift: { at: 0.4, view: 0.7, face: [0.36, 0.4], things: [[0.82, 0.52, 0.66]] },
};

type Row = readonly [Kind, Partial<Omit<Shot, "kind">>?];

/** The cards pictured in their own act; the others are in staged.ts. */
export const SHOTS: Readonly<Record<string, Row>> = {
  thumbnail: ["scare", { tone: 2, view: 0.8, marks: [["arrow", 0.62, 0.24, 0.5]] }],
  boo: ["scare", { tone: 1, view: 0.8, face: [0.36, 0.5] }],
  dinner_gong: ["scare", { tone: 0, view: 0.98, face: [0.28, 0.36], things: [[0.6, 0.26, 0.4], [0.78, 0.24, 0.42], [0.95, 0.27, 0.44]], turn: 0.5, marks: [["rings", 0.72, 0.62, 0.5]] }],
  duck: ["block", { at: 0.8, view: 0.74, face: [0.36, 0.56], things: [[0.8, 0.46, 0.74]], marks: [["dash", 0.95, 0.4, 0.4]] }],
  gift_card: ["gift", { things: [], face: [0.46, 0.33], view: 0.72, marks: [["stars", 0.8, 0.5, 0.6]] }],
};

/**
 * The cards whose one thing stands by the top of their picture, and by its foot. A window that is lower than its picture, on
 * a phone and on a card of many words, shows that end of it and not the middle (../pictured.tsx). Regression (a phone's
 * hand, 2026-12-23): Duck showed his hair, with his face under the card's marks, and on some thirty more the title lay on
 * the eyes.
 */
export const BY_TOP: readonly string[] = [
  "found_you", "jump_scare", "look_behind", "gift_card", "bump", "scaffolding", "slam", "trick_or_treat", "premiere",
  "give_away", "crowd_barrier", "giveaway", "turn_it_up", "jumble_sale", "triple_dog", "winner_takes", "read_rules",
  "cold_spot", "mixed_company", "monster_vents", "bargain_bin", "plus_one", "carry_set", "lean_on_it", "bars_house",
  "go_viral", "surprise", "front_row", "speaker_stack", "hype_man", "put_up_bars", "creepy_mask", "lights_out", "shout_out",
  "wait_for_it", "reaction_shot", "double_up", "last_to_leave", "over_shoulder", "ghost_story", "house", "like_sub",
  "megaphone", "final_round", "previously_on", "switcheroo",
];
export const BY_FOOT: readonly string[] = [
  "duck", "under_bed", "under_covers", "ringing_ears", "lights_low", "bring_friend", "nightmare_fuel", "warehouse",
  "got_you", "bury_tape", "mic_drop", "got_your_nose",
];

/**
 * Where across the finished picture, from its left, the thing stands that a window narrower than the picture shows, where
 * that is not the middle its shot is built round. Regression (a desk's hand of ten, 2026-12-23): Found You! showed the
 * edge of his teeth, Duck half his grin, and Don't Flinch the gap between two faces.
 */
export const ACROSS: Readonly<Record<string, number>> = {
  duck: 0.44, hello: 0.54, dont_flinch: 0.34, encore: 0.56, found_you: 0.38, brace: 0.6, bet_cant: 0.56, there_there: 0.58,
  louder: 0.46, slam: 0.44, not_you: 0.55, help_me_out: 0.42, knitted: 0.46, double_feature: 0.36, turn_it_up: 0.58,
  plus_one: 0.46, jumble_sale: 0.46, dinner_gong: 0.6, boo: 0.58, domino: 0.55, lean_on_it: 0.44, going_live: 0.54,
  air_horn: 0.42, musical_chairs: 0.4, previously_on: 0.68, cut_to_black: 0.55, short_circuit: 0.36, across_hall: 0.76, carry_set: 0.42, front_row: 0.34, switcheroo: 0.4,
};

/** A shot taken from a place of its own. */
export function stagedShot(staged: Staged): Shot {
  const { kind, tone = 0, middle, burst = middle, marks = [], crowd = "before", edge, floor } = staged;
  return { ...PLAIN, kind, tone, face: middle, burst, marks, crowd, staged, ...(edge === undefined ? {} : { edge }), ...(floor === undefined ? {} : { floor }) };
}

/** The cards that have no picture of their own yet, and whose they show until it comes. */
export const BORROWED: Readonly<Record<string, string>> = { foot_in_the_door: "steel_bars", traffic_jam: "packed_house", stampede: "mosh_pit", hold_it_in: "quiet_set", just_a_rehearsal: "night_shift", pay_you_to_get_in: "bet_cant", leave_the_light_on: "across_hall" };

/** How a card's picture is taken, by its key in the pool; a card with no row yet is a scare. */
export function shotOf(card: string): Shot {
  const as = BORROWED[card] ?? card, staged = STAGED[as];
  if (staged !== undefined) return stagedShot(staged);
  const [kind, own] = SHOTS[as] ?? ["scare"];
  return { kind, ...PLAIN, ...KINDS[kind], ...own };
}
