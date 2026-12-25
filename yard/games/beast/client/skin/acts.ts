// What the Beast does for each card (BRIEF 5.99, 2026-12-22: "He actually positions himself and you see, in full 3D, him
// just taking a swing or doing something that represents the attack"): every card's blow is seen. One row a card: the
// motion, what is in his hand and how big it is, where he goes for it, and what flies. Cards that share a motion differ by
// what he holds and its size. The motions are in motions.ts, the things he holds in props.ts, what flies in flies.ts, and
// his body, which plays a row, in hero.ts. No three here: the beats read the table too (beats.tsx).
//
// Where he goes says who runs from whom. The cage stands between him and the room and the things run left into it, so for
// a scare he goes round behind the thing and it runs from him; a `front` act is a kindness (a hug, a gift, a picture).
// test/hero-acts.test.ts holds every card of the pack to a row of its own, and no two rows alike.

import type { FlyName } from "./flies.ts";
import { LANDS, MOTIONS, type Lets, type MotionName } from "./motions.ts";
import type { PropName } from "./props.ts";

/**
 * Where he goes: `behind` the thing the card aims at, on its far side, facing the cage; `front`, on its near side, facing
 * it; `over` it, down onto it from above; the `end` of the room, past its last thing; by the `cage`, or at its `door`,
 * which hangs on its far side; or `home`, where he stands.
 */
export type Stand = "behind" | "front" | "over" | "end" | "cage" | "door" | "home";

export type CardAct = {
  readonly motion: MotionName;
  /** What he holds or wears for it; absent, his bare hands. */
  readonly hand?: PropName;
  /** Its size, 1 as it is built. */
  readonly size?: number;
  /** Where he goes, where it is not where the motion goes. */
  readonly stand?: Stand;
  /** What flies, where it is not what the motion lets fly. */
  readonly fly?: FlyName;
  /** What becomes of what he holds on the blow, where it is not what the motion does with it. */
  readonly lets?: Lets;
};

/** How long a whole act runs, and how far in its blow lands, the moment the card's first effect shows (ms at Normal). */
export const ACT_MS = 640;
export const ACT_LEAD = 320;
/** How long he goes after what ran in, as far as the cage's door, sees it in there and walks home (as asked, 2026-12-25). It holds up nothing: his next card has him from where he is. */
export const CHASE_MS = 2000;

/** A card's own act, by its key (mechanics/cage/pool). */
export const ACTS: Readonly<Record<string, CardAct>> = {
  // ---- the starter
  surprise: { motion: "pounce" },
  put_up_bars: { motion: "bars", hand: "bars", fly: "clang" },
  duck: { motion: "duck" },
  hello: { motion: "wave", stand: "end", fly: "voice" },

  // ---- the plain finds
  found_you: { motion: "point", hand: "flashlight", stand: "front", fly: "beam" },
  jump_scare: { motion: "pop", hand: "popper", size: 1.4, stand: "behind", fly: "confetti" },
  steel_bars: { motion: "weld", hand: "torch" },
  take_cover: { motion: "duck", hand: "shield" },
  read_rules: { motion: "read", hand: "scroll" },
  previously_on: { motion: "read", hand: "front_page", size: 0.6, stand: "behind" },
  lights_out: { motion: "lights", hand: "cord", fly: "dark" },
  lean_on_it: { motion: "slam", fly: "dust" },
  hold_still: { motion: "hush", stand: "cage" },
  selfie: { motion: "selfie", hand: "phone" },
  double_take: { motion: "point", hand: "shades", stand: "front", fly: "none" },
  creepy_mask: { motion: "pounce", hand: "mask" },
  never_seen: { motion: "pounce", hand: "puppet" },
  cardboard_box: { motion: "bars", hand: "carton" },
  over_shoulder: { motion: "tiptoe", hand: "foam_hand" },
  sneak_peek: { motion: "tiptoe", hand: "binoculars", stand: "cage", fly: "none" },
  quiet_set: { motion: "hush", hand: "quiet_sign" },
  night_shift: { motion: "dare", hand: "mug" },

  // ---- the finds of 2026-12-24, each in a gesture that was there: the tap on tiptoe, his weight on the door, the dance.
  got_your_nose: { motion: "tiptoe", stand: "front" },
  tug_of_war: { motion: "slam", stand: "door", fly: "dust" },
  switcheroo: { motion: "dance", stand: "behind", fly: "none" },
  // The three of the door: his foot down in it, his arms round the whole cage, and flat down as they come out over him.
  foot_in_the_door: { motion: "stomp", stand: "door", fly: "none" },
  traffic_jam: { motion: "hug", stand: "cage", fly: "none" },
  stampede: { motion: "duck", stand: "door", fly: "dust" },
  just_a_rehearsal: { motion: "wave", hand: "megaphone", stand: "cage", fly: "none" },
  pay_you_to_get_in: { motion: "gift", hand: "cheque", stand: "front", fly: "money" },
  leave_the_light_on: { motion: "gift", hand: "pizza", stand: "home", fly: "none" },

  // ---- the cage and the marks
  last_one: { motion: "point", hand: "wands", stand: "cage", fly: "none" },
  prize: { motion: "gift", hand: "prize" },
  house: { motion: "gift", hand: "house", size: 1.3, stand: "end" },
  slam: { motion: "slam", hand: "door", stand: "door", fly: "bang" },
  hundred_days: { motion: "slam", hand: "lock", stand: "door", fly: "sparks" },
  peekaboo: { motion: "pounce", hand: "pop_eyes" },
  musical_chairs: { motion: "lights", hand: "spotlight", stand: "end", fly: "beam" },
  short_circuit: { motion: "wave", stand: "front", fly: "stars" },
  free_samples: { motion: "gift", hand: "tray", stand: "end", fly: "crumbs" },
  got_you: { motion: "tiptoe", hand: "grabber" },
  there_there: { motion: "hug", hand: "teddy", stand: "cage" },
  lose_count: { motion: "read", hand: "abacus", stand: "front" },
  cut_to_black: { motion: "hush", hand: "stop_sign", stand: "end", fly: "none" },
  tally_marks: { motion: "weld", hand: "chalk", fly: "crumbs" },
  final_round: { motion: "slam", hand: "plank", stand: "door", fly: "bang" },
  trick_or_treat: { motion: "pounce", hand: "pumpkin", stand: "end" },

  // ---- the Show
  turn_it_up: { motion: "dare", hand: "chart" },
  hype_man: { motion: "dance", hand: "towel" },
  wait_for_it: { motion: "hush", hand: "stopwatch" },
  shout_out: { motion: "shout", hand: "mic", stand: "behind" },
  thumbnail: { motion: "selfie", hand: "frame" },
  unboxing: { motion: "pop", hand: "open_box", stand: "behind", fly: "stars" },
  crowd_barrier: { motion: "bars", hand: "barrier" },
  cool_down: { motion: "hush", hand: "fan", fly: "frost" },
  reaction_shot: { motion: "selfie", hand: "camera", stand: "cage" },
  like_sub: { motion: "wave", hand: "thumb", stand: "end", fly: "stars" },
  going_live: { motion: "point", hand: "live_lamp", stand: "home", fly: "none" },
  live_stream: { motion: "selfie", hand: "tripod", stand: "home", fly: "hearts" },
  go_viral: { motion: "pop", hand: "cannon", stand: "home", fly: "confetti" },
  crowd_wild: { motion: "wave", hand: "pompoms", stand: "home", fly: "confetti" },
  big_reveal: { motion: "lights", hand: "curtain", stand: "end", fly: "stars" },
  megaphone: { motion: "dance", hand: "shades", stand: "home", fly: "stars" },
  front_row: { motion: "stomp", hand: "shades", stand: "home", fly: "dust" },
  superfan: { motion: "wave", hand: "big_finger", stand: "home", fly: "hearts" },
  premiere: { motion: "point", hand: "spotlight", size: 1.2, stand: "behind", fly: "beam" },

  // ---- the Volume
  make_noise: { motion: "bang", hand: "cymbals", stand: "end", fly: "rings" },
  air_horn: { motion: "shout", stand: "home", fly: "rings" },
  // 2026-12-24: all of it out at once, in the shout that was there until its own comes with his new body.
  hold_it_in: { motion: "shout", stand: "cage", fly: "rings" },
  wall_of_sound: { motion: "bars", hand: "speaker", fly: "rings" },
  // 2026-12-24: aimed, so he brings the horn to the one that hears him from now on.
  louder: { motion: "shout", hand: "gramophone", size: 1.2 },
  encore: { motion: "dance", hand: "guitar", stand: "end", fly: "notes" },
  mosh_pit: { motion: "stomp", hand: "headband", stand: "end", fly: "dust" },
  stage_dive: { motion: "stomp", stand: "over", fly: "bang" },
  ringing_ears: { motion: "bang", hand: "hand_bell", stand: "end", fly: "rings" },
  speaker_stack: { motion: "bars", hand: "speaker_stack", size: 1.1, fly: "rings" },
  eleven: { motion: "lights", hand: "dial", size: 1.2, fly: "rings" },
  mic_drop: { motion: "dare", hand: "mic", size: 1.7, stand: "end", fly: "bang", lets: "drops" },

  // ---- the Dread
  under_bed: { motion: "tiptoe", hand: "bed_sheet" },
  cold_spot: { motion: "shout", stand: "end", fly: "frost" },
  look_behind: { motion: "point", stand: "front", fly: "none" },
  overnight: { motion: "tiptoe", hand: "lantern", stand: "end" },
  night_terrors: { motion: "pounce", hand: "nightcap" },
  flicker: { motion: "lights", hand: "bulb", stand: "end", fly: "flicker" },
  boo: { motion: "pounce", hand: "ghost" },
  ghost_story: { motion: "read", hand: "story_book", stand: "end", fly: "frost" },
  monster_vents: { motion: "tiptoe", hand: "vent" },
  under_covers: { motion: "duck", hand: "blanket" },
  across_hall: { motion: "hush", stand: "front", fly: "frost" },
  contagious: { motion: "shout", hand: "hanky", stand: "end", fly: "slime" },
  nightmare_fuel: { motion: "pop", hand: "jerrycan", stand: "cage", fly: "slime" },
  double_feature: { motion: "point", hand: "projector", stand: "end", fly: "beam" },

  // ---- the crowd
  bump: { motion: "stomp", stand: "end", fly: "dust" },
  plus_one: { motion: "hug", hand: "ticket" },
  lean_in_hard: { motion: "slam", hand: "crate_seat", fly: "dust" },
  head_count: { motion: "read", hand: "clicker", stand: "cage" },
  squeeze_in: { motion: "slam", hand: "plunger", fly: "none" },
  mixed_company: { motion: "gift", hand: "drinks", stand: "cage", fly: "crumbs" },
  peer_pressure: { motion: "hug", hand: "pointers", stand: "behind" },
  group_photo: { motion: "selfie", hand: "old_camera", size: 1.15, stand: "cage" },
  bring_friend: { motion: "hug", hand: "balloon" },
  domino: { motion: "bars", hand: "domino", stand: "behind", fly: "bang" },
  pile_in: { motion: "wave", hand: "flags", stand: "cage", fly: "none" },
  conga_line: { motion: "dance", hand: "maracas", stand: "end", fly: "notes" },
  packed_house: { motion: "slam", hand: "full_sign", stand: "door", fly: "bang" },
  help_me_out: { motion: "gift", hand: "toolbox", stand: "cage", fly: "none" },

  // ---- the build
  double_up: { motion: "bars", hand: "crossed_bars", size: 1.1 },
  rattle: { motion: "bang", hand: "pipe", fly: "sparks" },
  behind: { motion: "duck", hand: "bar_panel" },
  check_locks: { motion: "weld", hand: "lock", fly: "none" },
  scaffolding: { motion: "bars", hand: "scaffold", size: 1.15 },
  measure: { motion: "weld", hand: "ruler", fly: "none" },
  brace: { motion: "bars", hand: "plank" },
  not_you: { motion: "point", hand: "stop_sign", stand: "cage", fly: "none" },
  carry_set: { motion: "bars", hand: "cupboard", size: 0.6 },
  cage_match: { motion: "dare", hand: "gloves", stand: "cage", fly: "bang" },
  deluxe_cage: { motion: "bars", hand: "gold_bars", fly: "stars" },

  // ---- the giveaway
  give_away: { motion: "gift", hand: "parcel", stand: "home" },
  bargain_bin: { motion: "gift", hand: "bin", stand: "behind", fly: "crumbs" },
  gift_card: { motion: "gift", hand: "envelope", stand: "home" },
  clear_shelves: { motion: "bang", hand: "broom", stand: "home", fly: "crumbs" },
  bars_house: { motion: "bars", hand: "gift_bars", fly: "stars" },
  warehouse: { motion: "pop", hand: "crate", size: 1.3, stand: "end", fly: "parcels" },
  giveaway: { motion: "wave", hand: "cheque", stand: "home", fly: "money" },
  bury_tape: { motion: "bang", hand: "shovel", stand: "home", fly: "dust" },

  // ---- the dares
  last_to_leave: { motion: "dare", hand: "camp_chair", stand: "cage", fly: "none" },
  dont_flinch: { motion: "dare", hand: "pegs", stand: "home", fly: "none" },
  nothing_up: { motion: "empty" },
  bet_i_can: { motion: "dare", hand: "barbell", stand: "end", fly: "dust" },
  double_dare: { motion: "gift", hand: "dice", stand: "home", fly: "none" },
  bet_cant: { motion: "point", hand: "big_glove", stand: "behind", fly: "none" },
  winner_takes: { motion: "dare", hand: "cup", stand: "end", fly: "confetti" },
  triple_dog: { motion: "dare", hand: "bone", size: 1.2, stand: "home", fly: "none" },

  // ---- the Shop's
  lights_low: { motion: "lights", hand: "lampshade", stand: "end", fly: "dim" },
  knitted: { motion: "dare", hand: "up_2", size: 1.25, stand: "front", fly: "none" },
  jumble_sale: { motion: "gift", hand: "armful", stand: "end", fly: "parcels" },
  dinner_gong: { motion: "bang", hand: "alarm", size: 1.05, stand: "end", fly: "rings" },

  // ---- Hard's junk: his video is stuck
  buffering: { motion: "hush", hand: "spinner" },
};

/** What a group's cards share, for a card with no row yet: a new card stands in with it until it has its own. */
const FAMILY: Readonly<Record<string, CardAct>> = {
  starter: { motion: "pounce" },
  plain: { motion: "pounce" },
  cage: { motion: "bars", hand: "bars" },
  marks: { motion: "tiptoe" },
  show: { motion: "wave", stand: "home" },
  volume: { motion: "shout", hand: "megaphone", stand: "end" },
  dread: { motion: "tiptoe" },
  crowd: { motion: "wave", stand: "home" },
  build: { motion: "bars", hand: "bars" },
  giveaway: { motion: "gift", hand: "prize", stand: "home" },
  dare: { motion: "dare", stand: "home" },
  variety: { motion: "wave", stand: "home" },
};

/** Acts that are no card's: he goes after what ran in as far as the cage's door and walks home round it, he throws the cage's door shut, the run's last blow lays him out, and a fight won has his thumb up. */
const OWN: Readonly<Record<string, CardAct>> = {
  "act:chase": { motion: "chase", stand: "home", fly: "none" },
  "act:door": { motion: "slam", hand: "door", stand: "door", fly: "bang" },
  "act:falls": { motion: "falls" },
  "act:sits": { motion: "sits" },
  "act:dozes": { motion: "dozes" },
  "act:door-wins": { motion: "slam", hand: "door", stand: "door", fly: "boom" },
  "act:thumb": { motion: "thumb", hand: "thumb_up", size: 1.25 },
  // An ordinary fight won (2026-12-23, as asked: the thumb is for a boss alone).
  "act:leans": { motion: "leans" },
  "act:over-there": { motion: "over_there", hand: "finger", size: 1.25 },
  "act:wipes": { motion: "wipes", hand: "hanky", size: 1.1 },
  "act:so-tall": { motion: "so_tall", hand: "flat_hand", size: 1.25 },
  "act:counts-3": { motion: "counts", hand: "up_3", size: 1.25 },
  "act:counts-4": { motion: "counts", hand: "up_4", size: 1.25 },
  "act:counts-5": { motion: "counts", hand: "up_5", size: 1.25 },
  "act:rears": { motion: "rears", hand: "air_horn", size: 1.25 },
  "act:from-inside": { motion: "shout", stand: "home" },
};
/** A card that would take him somewhere, played while the cage stands over him (Switcheroo, 2026-12-24): he cries out from in there. */
export const FROM_INSIDE = "act:from-inside";
export const CHASE = "act:chase";
export const DOOR = "act:door";
export const FALLS = "act:falls";
/** The door that wins the fight, and his thumb up to his camera after it (../last-door.ts; 2026-12-23, as asked). */
export const DOOR_WINS = "act:door-wins";
export const THUMB = "act:thumb";
/**
 * What he does into the lens as a fight is won, by the word its picture stands so in (foe-acts.ts `STANCES`; ../last-door.ts
 * `wonAct` says which). The thumb is a boss's (2026-12-23, as asked).
 */
export const WON = {
  won_thumb: THUMB, won_leans: "act:leans", won_there: "act:over-there", won_wipes: "act:wipes", won_tall: "act:so-tall",
  won_3: "act:counts-3", won_4: "act:counts-4", won_5: "act:counts-5",
} as const;
export type Won = keyof typeof WON;
/** Back in his cell after a lost run he sits on its floor, till the next run has him up (body/mends.ts `sits`); by what the page calls it, and the act. For the body out of the file alone. */
export const SITS = "sits", SITS_THERE = "act:sits";
/** Where he sits then: the bar of his cell he has a paw round, and how high, from his feet in the heights the page draws him in (../rewind.tsx `LockedUp`); its lock hangs under his paw, and he looks at it. */
export const HIS_BAR = { across: 0.18, paw: 0.475, lock: 0.32 } as const;
/** SCP-914's Wrong Copy asleep: down on the floor as he sits. */
export const DOZES = "act:dozes";
/** On the title, pressed himself (2026-12-23, as asked): up on his toes with his horn over his head, and how long, in ms. */
export const REARS = "act:rears", REARS_MS = 900;
/** How long the last blow's fall runs, in ms at Normal: he is down in the first fifth (motions.ts `LANDS`) and lies through the rest, past the page's turn. */
export const FALLS_MS = 2400;
/** How long after the blow that ends the run he goes over, for it is seen on him first; and then he is on the floor, in ms at Normal. */
export const FALLS_AFTER = 140, FLOOR_AFTER = FALLS_AFTER + LANDS * FALLS_MS;

/** After a card's name in a pose beat: what he did makes a thing run in, so he stays by it until it does, and chases it. */
const STAYS = "+stays";
export const staying = (card: string): string => card + STAYS;
export const stays = (name: string): boolean => name.endsWith(STAYS);

/** A card's key in the pool: its id without the pack's prefix. */
export const keyOf = (card: string): string => card.replace(/^beast_/, "").replace(STAYS, "");

/** Whether he does it where he stands. */
export const atHome = (row: CardAct): boolean => (row.stand ?? MOTIONS[row.motion].stand) === "home";

/** Whether he goes to a thing for it: the one the card aims at, or the last of the room's. */
export const goesTo = (row: CardAct): boolean => { const stand = row.stand ?? MOTIONS[row.motion].stand; return stand !== "home" && stand !== "cage" && stand !== "door"; };

/** Whether a card has a row of its own. */
export const hasAct = (card: string): boolean => ACTS[keyOf(card)] !== undefined;

/** What SCP-914's Wrong Copy does after him (aped.ts): his act for that card with what he held, from where it stands, and nothing flies. */
const APED = "aped:";
export const apedAct = (card: string): string => APED + card.replace(STAYS, "");

/** The act a pose beat's name means: a card's, one of his own, or null for a pose that is none (`attack`, `play`). */
export function actNamed(name: string, group?: string): CardAct | null {
  if (name.startsWith(APED)) { const his = actNamed(name.slice(APED.length), group); return his === null ? null : { ...his, stand: "home", fly: "none" }; }
  return ACTS[keyOf(name)] ?? OWN[name] ?? (name.startsWith("beast_") ? (FAMILY[group ?? ""] ?? FAMILY["plain"]!) : null);
}
