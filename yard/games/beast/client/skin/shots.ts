// How each card's picture is taken (stills.ts draws it): he plays the card's own act (acts.ts), stopped on one frame, with
// what he does it to, cut close on both; or it is staged, from a place of its own (staged.ts). One row a card, there or here. No three here.
//
// The ground says what kind of card it is before a word is read: a scare is hot, with a thing jumping out of its skin; a
// card for the cage has the cage in it; a calm is a night with the thing asleep in it; a card for the audience is a stage with
// the crowd before him. One thing where the card is for one, three where it is for every loose one. The thing is the hall
// moth, the first he meets, so that no picture gives a later one away.

import { STAGED, type Staged } from "./staged.ts";

export type Kind = "scare" | "dread" | "bars" | "calm" | "block" | "crowd" | "gift" | "desk";

/** A place in the picture: across from the side his back is on to the side he faces, and down from the top, each 0 to 1. */
export type Spot = readonly [across: number, down: number];
/** Something in the picture: where its middle is, and how tall it is by the picture's height. */
export type Put = readonly [across: number, down: number, tall: number];

/** What is drawn on it by hand, its size by the picture's height. */
export type MarkName = "star" | "rings" | "zz" | "hearts" | "notes" | "sparks" | "flash" | "shiver" | "sweat" | "stars" | "confetti" | "money" | "frost" | "slime" | "arrow" | "beam" | "finder" | "glow" | "dash" | "tally" | "glass" | "chute";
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
  /** Whether they stand before him; else he is before them. */
  readonly before: boolean;
  readonly cage: Put | null;
  readonly marks: readonly Mark[];
  /** The lights are out: all dark but round his face. */
  readonly dark: boolean;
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
const EVERY: readonly Put[] = [[0.72, 0.36, 0.5], [0.91, 0.32, 0.46], [0.83, 0.74, 0.54]];
const CAGE: Put = [0.74, 0.62, 1.06];
const CAUGHT: readonly Put[] = [[0.74, 0.6, 0.56]];
const HEADS: readonly Put[] = [[0.66, 0.42, 0.4], [0.84, 0.46, 0.42], [0.74, 0.76, 0.46]];

const PLAIN: Omit<Shot, "kind"> = { tone: 0, at: 0.5, view: 0.72, face: [0.36, 0.47], turn: 0.3, things: [], before: false, cage: null, marks: [], dark: false, burst: null, crowd: "before", staged: null };
const KINDS: Readonly<Record<Kind, Partial<Omit<Shot, "kind">>>> = {
  scare: { things: ONE },
  dread: { things: [[0.82, 0.56, 0.62]], marks: [["shiver", 0.82, 0.56, 0.7]] },
  bars: { view: 0.8, face: [0.28, 0.43], things: CAUGHT, cage: CAGE },
  calm: { view: 0.8, face: [0.3, 0.46], things: [[0.76, 0.7, 0.56]], cage: CAGE, marks: [["zz", 0.8, 0.3, 0.36]] },
  block: { view: 0.8, face: [0.36, 0.47], things: [[0.86, 0.34, 0.56]] },
  crowd: { view: 0.8, face: [0.5, 0.43] },
  gift: { at: 0.4, view: 0.7, face: [0.36, 0.4], things: [[0.82, 0.52, 0.66]] },
  desk: { view: 0.68, face: [0.42, 0.46] },
};

type Row = readonly [Kind, Partial<Omit<Shot, "kind">>?];

/** The cards pictured in their own act; the others are in staged.ts. */
export const SHOTS: Readonly<Record<string, Row>> = {
  // ---- for one loose thing: it jumps out of its skin
  found_you: ["scare", { tone: 1, turn: 0.55, things: [[0.84, 0.42, 0.7]], marks: [["glow", 0.78, 0.82, 0.6]] }],
  jump_scare: ["scare", { tone: 2, marks: [["confetti", 0.74, 0.24, 0.66]] }],
  previously_on: ["scare", { tone: 3 }],
  selfie: ["scare", { tone: 1, view: 0.78, marks: [["finder", 0.5, 0.5, 1]] }],
  double_take: ["scare", { tone: 2, turn: 0.5 }],
  creepy_mask: ["scare", { tone: 3, view: 0.62 }],
  peer_pressure: ["scare", { tone: 1, turn: 0.5 }],
  never_seen: ["scare", { tone: 2 }],
  unboxing: ["scare", { tone: 1, marks: [["stars", 0.66, 0.24, 0.8]] }],
  over_shoulder: ["scare", { tone: 3, at: 0.36 }],
  peekaboo: ["scare", { tone: 1, view: 0.8, face: [0.36, 0.54] }],
  short_circuit: ["scare", { tone: 2, at: 0.43, marks: [["sparks", 0.64, 0.3, 0.6]] }],
  got_you: ["scare", { tone: 2, at: 0.43 }],
  lose_count: ["scare", { tone: 1, turn: 0.4 }],
  shout_out: ["scare", { tone: 1, marks: [["rings", 0.62, 0.5, 0.6]] }],
  thumbnail: ["scare", { tone: 2, view: 0.8, marks: [["arrow", 0.62, 0.24, 0.5]] }],
  premiere: ["scare", { tone: 3, turn: 0.5 }],
  stage_dive: ["scare", { tone: 2, at: 0.43, face: [0.42, 0.4], things: [[0.84, 0.72, 0.7]] }],
  boo: ["scare", { tone: 1, view: 0.8, face: [0.36, 0.5] }],
  plus_one: ["scare", { tone: 2, turn: 0.6 }],
  bring_friend: ["scare", { tone: 1, at: 0.43, view: 0.95, face: [0.4, 0.6] }],
  domino: ["scare", { tone: 3 }],
  bargain_bin: ["scare", { tone: 1 }],
  bet_cant: ["scare", { tone: 3, turn: 0.4 }],

  // ---- for every loose thing: all of them do
  hello: ["scare", { tone: 1, things: EVERY }],
  lights_out: ["scare", { dark: true, things: EVERY }],
  bump: ["scare", { tone: 3, at: 0.6, things: EVERY }],
  big_reveal: ["scare", { tone: 2, things: EVERY }],
  air_horn: ["scare", { things: EVERY, marks: [["rings", 0.6, 0.5, 0.6]] }],
  mosh_pit: ["scare", { tone: 1, at: 0.43, things: EVERY, view: 0.8 }],
  conga_line: ["scare", { tone: 2, things: EVERY, marks: [["notes", 0.5, 0.2, 0.6]] }],
  cut_to_black: ["scare", { tone: 3, dark: true, things: EVERY }],
  dinner_gong: ["scare", { tone: 0, view: 0.98, face: [0.28, 0.36], things: [[0.6, 0.26, 0.4], [0.78, 0.24, 0.42], [0.95, 0.27, 0.44]], turn: 0.5, marks: [["rings", 0.72, 0.62, 0.5]] }],
  warehouse: ["scare", { tone: 1, at: 0.43, things: EVERY }],

  // ---- the ones that creep: a night with eyes in it
  under_bed: ["dread"],
  trick_or_treat: ["dread", { things: EVERY, marks: [] }],
  cold_spot: ["dread", { things: EVERY, marks: [["frost", 0.6, 0.5, 0.6]] }],
  musical_chairs: ["dread", { things: EVERY, marks: [["notes", 0.62, 0.24, 0.6]] }],
  overnight: ["dread", { at: 0.43, marks: [["glow", 0.6, 0.5, 0.8]] }],
  night_terrors: ["dread"],
  flicker: ["dread", { marks: [["glow", 0.62, 0.8, 0.9]] }],
  ghost_story: ["dread"],
  monster_vents: ["dread", { at: 0.6 }],
  across_hall: ["dread", { at: 0.6 }],
  contagious: ["dread", { things: EVERY, marks: [["slime", 0.6, 0.55, 0.6]] }],
  nightmare_fuel: ["dread", { marks: [["slime", 0.7, 0.6, 0.6]] }],
  double_feature: ["dread", { turn: 0.5, marks: [["glow", 0.9, 0.76, 0.6]] }],
  ringing_ears: ["dread", { turn: 0.6, marks: [["rings", 0.6, 0.6, 0.6]] }],
  lights_low: ["dread", { marks: [["glow", 0.62, 0.94, 1]] }],
  // Under Observation: the thing behind one-way glass, his camera's red light over it.
  knitted: ["dread", { turn: 0.5, view: 0.84, face: [0.29, 0.4], things: [[0.76, 0.56, 0.62]], marks: [["shiver", 0.76, 0.56, 0.62], ["glass", 0.76, 0.52, 0.86]] }],

  // ---- for the cage: it is in the picture
  double_up: ["bars", { tone: 1, at: 0.44, view: 0.95, face: [0.28, 0.52] }],
  squeeze_in: ["bars", { tone: 1, at: 0.38, things: HEADS }],
  mixed_company: ["bars", { tone: 2, things: HEADS }],
  crowd_barrier: ["bars", { tone: 1, at: 0.55, view: 0.88, face: [0.27, 0.36] }],
  wall_of_sound: ["bars", { tone: 2, at: 0.55, view: 0.88, face: [0.27, 0.36], marks: [["rings", 0.72, 0.6, 0.5]] }],
  tally_marks: ["bars", { tone: 2, at: 0.43, marks: [["tally", 0.74, 0.42, 0.5]] }],
  packed_house: ["bars", { tone: 1, things: HEADS }],
  measure: ["bars", { tone: 1, at: 0.43 }],
  not_you: ["bars", { tone: 1, view: 0.95, face: [0.27, 0.5] }],
  carry_set: ["bars", { at: 0.55, view: 0.95, face: [0.25, 0.38] }],
  bars_house: ["bars", { tone: 1, at: 0.56, view: 0.88, face: [0.27, 0.38], marks: [["hearts", 0.5, 0.3, 0.4]] }],
  scaffolding: ["bars", { tone: 2, at: 0.55, view: 0.95, face: [0.25, 0.38] }],
  deluxe_cage: ["bars", { tone: 1, at: 0.55, view: 0.95, face: [0.25, 0.38], marks: [["stars", 0.56, 0.24, 0.7]] }],
  speaker_stack: ["bars", { tone: 1, view: 0.95, face: [0.25, 0.46], marks: [["rings", 0.72, 0.5, 0.6]] }],
  help_me_out: ["bars"],
  rattle: ["bars", { tone: 2, at: 0.6, marks: [["star", 0.62, 0.66, 0.7], ["rings", 0.74, 0.5, 0.5]] }],
  slam: ["bars", { tone: 2, view: 0.9, marks: [["star", 0.56, 0.5, 1]] }],
  pile_in: ["bars", { things: HEADS, view: 0.95, face: [0.28, 0.52] }],
  last_one: ["bars", { tone: 1 }],
  hundred_days: ["bars", { tone: 2, view: 0.9 }],
  check_locks: ["bars", { tone: 1, at: 0.43 }],
  last_to_leave: ["bars", { view: 0.95, face: [0.27, 0.56] }],
  head_count: ["bars", { tone: 2, things: HEADS }],

  // ---- hush: it is asleep
  hold_still: ["calm"],
  there_there: ["calm", { turn: 0.5, marks: [["hearts", 0.6, 0.2, 0.44], ["zz", 0.86, 0.26, 0.3]] }],
  quiet_set: ["calm", { view: 0.82, face: [0.42, 0.48] }],
  mic_drop: ["calm", { view: 0.88, face: [0.4, 0.56] }],

  // ---- for himself: it comes at him and he is behind something
  duck: ["block", { at: 0.8, view: 0.74, face: [0.36, 0.56], things: [[0.74, 0.24, 0.52]], marks: [["dash", 0.93, 0.26, 0.4]] }],
  take_cover: ["block", { at: 0.43, marks: [["star", 0.72, 0.4, 0.6]] }],
  lean_on_it: ["block", { at: 0.6, face: [0.3, 0.45], things: CAUGHT, cage: CAGE }],
  behind: ["block", { at: 0.43 }],
  reaction_shot: ["block", { marks: [["finder", 0.5, 0.5, 1]] }],
  cool_down: ["block", { marks: [["frost", 0.5, 0.4, 0.8]] }],
  under_covers: ["block", { at: 0.8 }],
  brace: ["block", { at: 0.6, view: 0.9, face: [0.36, 0.4] }],
  cage_match: ["block"],
  clear_shelves: ["block", { turn: 0.6, marks: [["dash", 0.7, 0.8, 0.4]] }],

  // ---- for the audience: a stage, and the crowd before him
  crowd_wild: ["crowd"],
  turn_it_up: ["crowd"],
  hype_man: ["crowd"],
  wait_for_it: ["crowd"],
  go_viral: ["crowd", { marks: [["confetti", 0.9, 0.2, 0.7]] }],
  going_live: ["crowd", { turn: 0.5 }],
  group_photo: ["crowd", { view: 0.9, face: [0.44, 0.5], marks: [["flash", 0.86, 0.3, 0.5]] }],
  megaphone: ["crowd", { marks: [["rings", 0.92, 0.4, 0.5]] }],
  make_noise: ["crowd", { turn: 0.6 }],
  louder: ["crowd", { marks: [["rings", 0.95, 0.3, 0.5]] }],
  live_stream: ["crowd", { view: 0.95, face: [0.46, 0.5], marks: [["hearts", 0.85, 0.3, 0.6]] }],
  front_row: ["crowd"],
  superfan: ["crowd", { marks: [["hearts", 0.2, 0.2, 0.6]] }],
  eleven: ["crowd"],
  like_sub: ["crowd"],
  encore: ["crowd", { marks: [["notes", 0.8, 0.3, 0.7]] }],
  bet_i_can: ["crowd", { view: 1, face: [0.5, 0.56] }],
  double_dare: ["crowd", { at: 0.4, turn: 0.5 }],
  dont_flinch: ["crowd", { at: 0.42, view: 0.72, face: [0.36, 0.6], things: [[0.83, 0.46, 0.74]], marks: [["sweat", 0.83, 0.2, 0.4]] }],
  winner_takes: ["crowd", { view: 1.05, face: [0.5, 0.6], marks: [["confetti", 0.2, 0.3, 0.7]] }],
  triple_dog: ["crowd", { view: 0.9, face: [0.44, 0.54] }],
  final_round: ["crowd", { view: 0.9, face: [0.46, 0.38], turn: 0.6 }],

  // ---- given away
  prize: ["gift", { face: [0.36, 0.36] }],
  house: ["gift", { view: 0.8, things: EVERY }],
  free_samples: ["gift", { things: EVERY, face: [0.36, 0.36] }],
  give_away: ["gift", { things: [], face: [0.46, 0.33], view: 0.72 }],
  gift_card: ["gift", { things: [], face: [0.46, 0.33], view: 0.72, marks: [["stars", 0.8, 0.5, 0.6]] }],
  // Down the Chute: an armful of odd things, and the Site's own chute to tip it into.
  jumble_sale: ["gift", { things: [], face: [0.32, 0.36], view: 0.76, marks: [["chute", 0.76, 0.6, 0.8]] }],
  giveaway: ["gift", { things: EVERY, marks: [["money", 0.72, 0.4, 0.9]] }],

  // ---- for the hand and the deck
  read_rules: ["desk"],
  sneak_peek: ["desk"],
  night_shift: ["desk", { view: 0.82, face: [0.4, 0.56] }],
  bury_tape: ["desk", { turn: 0.6 }],
  buffering: ["desk"],
};

/** How a card's picture is taken, by its key in the pool; a card with no row yet is a scare. */
export function shotOf(card: string): Shot {
  const staged = STAGED[card];
  if (staged !== undefined) {
    const { kind, tone = 0, middle, burst = middle, marks = [], dark = false, crowd = "before", edge, floor } = staged;
    return { ...PLAIN, kind, tone, face: middle, burst, marks, dark, crowd, staged, ...(edge === undefined ? {} : { edge }), ...(floor === undefined ? {} : { floor }) };
  }
  const [kind, own] = SHOTS[card] ?? ["scare"];
  return { kind, ...PLAIN, ...KINDS[kind], ...own };
}
