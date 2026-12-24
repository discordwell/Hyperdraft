// Three decks that stood before the Front Gate (2026-12-23, asked for so: a way to set out at the last fight, with a deck
// a run really came there with). Each is a whole run's of the strongest test player's, on Hard: the cards and the trophies it held
// as it came to the gate, the Hard rooms it had been in, and the health the Doorman left it. One beat him with much to
// spare, one with 1 health, one is of another kind. Nothing here is dealt in a run.

export type GateDeck = {
  readonly id: string;
  /** Its kind of deck, in the game's own word for it (deck-kinds.ts). */
  readonly name: string;
  /** Its cards, a card made better with a plus after it. */
  readonly cards: readonly string[];
  readonly trophies: readonly string[];
  /** The Hard rooms the run went into: what stands in every other one waits at the gate (content/map.ts `passed`). */
  readonly fought: readonly string[];
  /** The health it had left as the fight was won. */
  readonly left: number;
  /** The three of its cards it is shown by. */
  readonly shows: readonly [string, string, string];
};

const STARTER = ["put_up_bars", "put_up_bars", "put_up_bars", "surprise+", "surprise+", "surprise+", "surprise+", "buffering"] as const;

export const GATE_DECKS: readonly GateDeck[] = [
  {
    id: "dread",
    name: "Chills",
    // prettier-ignore
    cards: [...STARTER, "duck", "duck", "hello", "bring_friend", "clear_shelves", "contagious", "domino", "dont_flinch", "double_feature+", "flicker", "flicker+", "ghost_story+", "gift_card", "jump_scare+", "look_behind", "peekaboo+", "prize", "prize", "selfie", "stage_dive", "steel_bars", "superfan", "superfan"],
    trophies: ["clipboard", "studio_audience", "seekers_lamp", "hard_hat", "snack_bag", "found_footage", "mixed_bag", "collector_shelf", "folding_chairs", "gift_bag", "biscuit", "prize_wheel"],
    fought: ["room_1048", "a2_clockworks", "a2_rot", "a3_mask"],
    left: 56,
    shows: ["contagious", "ghost_story+", "superfan"],
  },
  {
    id: "show",
    name: "The Show",
    // prettier-ignore
    cards: [...STARTER, "duck", "duck", "hello", "boo", "cardboard_box", "check_locks", "check_locks+", "check_locks+", "crowd_wild", "crowd_wild", "got_you", "house", "jump_scare+", "live_stream", "over_shoulder+", "peekaboo+", "peekaboo+", "selfie", "short_circuit", "unboxing", "winner_takes"],
    trophies: ["clipboard", "bedtime", "ring_light", "second_camera", "donation_box", "sticky_note", "echo_chamber", "boombox", "feedback_loop", "padlock", "gift_bag"],
    fought: ["room_1048", "a2_surgery", "a3_machine_room"],
    left: 1,
    shows: ["live_stream", "crowd_wild", "winner_takes"],
  },
  {
    id: "giveaway",
    name: "The Giveaway",
    // prettier-ignore
    cards: [...STARTER, "duck+", "duck+", "hello+", "cardboard_box", "check_locks+", "clear_shelves", "double_dare", "gift_card+", "gift_card+", "gift_card+", "give_away", "got_you+", "knitted+", "mic_drop+", "packed_house", "prize+", "read_rules", "selfie+", "steel_bars+", "wait_for_it", "winner_takes+"],
    trophies: ["toolbox", "teleprompter", "name_tags", "seekers_lamp", "clipboard", "sticky_note", "boombox", "snack_bag", "clown_car", "prop_box", "night_vision", "collector_shelf"],
    fought: ["room_1048", "a2_surgery", "a3_reptile"],
    left: 62,
    shows: ["give_away", "gift_card+", "clear_shelves"],
  },
];

/**
 * Three that came to the end of Act 1 (2026-12-24), of whole runs of the same player's on Hard: one of quiet cards, one of
 * bars and one that makes noise. `left` is what SCP-939 left a player of the counts with it, the middle one of five fights.
 */
const AT_939: readonly GateDeck[] = [
  {
    id: "chills",
    name: "Chills",
    cards: [...STARTER, "duck+", "duck+", "hello+", "dont_flinch", "flicker+", "ghost_story+", "give_away", "give_away", "prize+"],
    trophies: ["clipboard", "gaffer", "clicker", "turnstile"],
    fought: ["room_1048"],
    left: 67,
    shows: ["flicker+", "ghost_story+", "dont_flinch"],
  },
  {
    id: "bars",
    name: "Bars",
    cards: [...STARTER, "duck", "duck", "hello", "bet_cant+", "help_me_out", "last_one+", "over_shoulder+", "scaffolding+", "steel_bars+"],
    trophies: ["clipboard", "snack_bag"],
    fought: ["room_1048"],
    left: 64,
    shows: ["over_shoulder+", "scaffolding+", "last_one+"],
  },
  {
    id: "crowd",
    name: "The Crowd",
    cards: [...STARTER, "duck", "duck", "hello", "boo", "conga_line+", "double_dare", "free_samples+", "help_me_out+", "lights_low", "pile_in+", "pile_in+"],
    trophies: ["snack_bag", "biscuit", "clipboard"],
    fought: [],
    left: 40,
    shows: ["conga_line+", "pile_in+", "help_me_out+"],
  },
];

/** Three that came to the same end in the same runs, before SCP-2006: one with few cards and those twice, one of quiet cards and a wide one. */
const AT_2006: readonly GateDeck[] = [
  {
    id: "giveaway",
    name: "The Giveaway",
    cards: [...STARTER, "duck", "duck", "hello", "bargain_bin", "bargain_bin", "clear_shelves", "dont_flinch", "gift_card", "hundred_days", "knitted+", "take_cover+"],
    trophies: ["snack_bag", "glow_stick", "padlock"],
    fought: ["room_1048"],
    left: 65,
    shows: ["bargain_bin", "gift_card", "clear_shelves"],
  },
  {
    id: "chills",
    name: "Chills",
    cards: [...STARTER, "duck", "duck", "hello", "flicker", "knitted", "night_terrors", "overnight", "peekaboo", "prize"],
    trophies: ["creepy_doll", "donation_box", "reading_glasses", "toolbox"],
    fought: [],
    left: 59,
    shows: ["night_terrors", "flicker", "overnight"],
  },
  {
    id: "show",
    name: "The Show",
    cards: ["put_up_bars", "put_up_bars", "put_up_bars", "surprise", "surprise+", "surprise+", "surprise+", "buffering", "duck", "duck", "hello", "big_reveal", "cool_down", "crowd_barrier", "crowd_wild", "ghost_story", "help_me_out", "last_to_leave", "lights_low", "lights_low", "tally_marks"],
    trophies: ["gift_bag", "clipboard", "donation_box", "must_go"],
    fought: ["room_173", "room_1048"],
    left: 52,
    shows: ["big_reveal", "crowd_wild", "ghost_story"],
  },
];

/** The decks that stood before each boss of Act 1 who has a page to set out at, by his room's key: `boss_939` is `?variant=boss-939`. */
export const ACT_ONE_DECKS = { boss_939: AT_939, boss_2006: AT_2006 } as const satisfies Readonly<Record<string, readonly GateDeck[]>>;

/**
 * Three that came to the end of Act 2 (2026-12-24), of whole runs of the same player's on Hard: one of quiet cards, one of
 * many small ones and one that makes noise. `left` as Act 1's.
 */
const AT_1471: readonly GateDeck[] = [
  {
    id: "chills",
    name: "Chills",
    cards: [...STARTER, "duck", "duck", "hello", "bury_tape", "double_feature+", "flicker", "flicker+", "going_live", "knitted+", "night_terrors", "overnight", "peekaboo+", "premiere", "prize", "steel_bars", "thumbnail", "under_covers"],
    trophies: ["creepy_doll", "donation_box", "reading_glasses", "toolbox", "found_footage", "ring_light", "indoor", "teleprompter", "blackout"],
    fought: ["room_096", "a2_surgery"],
    left: 32,
    shows: ["night_terrors", "double_feature+", "flicker+"],
  },
  {
    id: "crowd",
    name: "The Crowd",
    // prettier-ignore
    cards: [...STARTER, "duck", "duck", "hello", "bet_cant+", "boo", "cold_spot", "conga_line+", "double_dare", "flicker", "free_samples+", "ghost_story", "help_me_out", "help_me_out+", "help_me_out+", "lights_low", "musical_chairs", "pile_in+", "pile_in+", "pile_in+", "reaction_shot"],
    trophies: ["snack_bag", "biscuit", "clipboard", "commentary", "gaffer", "night_vision", "name_tags"],
    fought: ["a2_surgery"],
    left: 41,
    shows: ["conga_line+", "pile_in+", "musical_chairs"],
  },
  {
    id: "show",
    name: "The Show",
    cards: [...STARTER, "duck", "duck", "hello", "big_reveal", "cool_down", "crowd_barrier", "crowd_wild", "dont_flinch", "found_you", "ghost_story+", "help_me_out", "last_to_leave+", "lights_low", "lights_low", "premiere", "prize", "tally_marks"],
    trophies: ["gift_bag", "clipboard", "donation_box", "must_go", "seekers_lamp", "gaffer"],
    fought: ["room_173", "room_1048", "a2_surgery"],
    left: 37,
    shows: ["big_reveal", "premiere", "crowd_wild"],
  },
];

/** The same three before SCP-3199, with what each has left there. */
const LEFT_3199 = [12, 66, 57] as const;
const AT_3199: readonly GateDeck[] = AT_1471.map((d, i) => ({ ...d, left: LEFT_3199[i]! }));

/** Those before each boss of Act 2 who has a page: `boss_1471` is `?variant=boss-1471`. */
export const ACT_TWO_DECKS = { boss_1471: AT_1471, boss_3199: AT_3199 } as const satisfies Readonly<Record<string, readonly GateDeck[]>>;
