// Whom he does it to in each card's picture (2026-12-25): "at least two of three an SCP". Until then it was a D-class on every
// one of them, and a hand showed five men in orange in a breach full of SCPs. The first two acts' own, since those are met
// before most cards are. A card that is not here has the D-class still, for some of them are about people.

/** Each card's by their keys (cast.ts, without `enemy/beast_`), in the order they stand in the picture; one of them again where it has more. */
export const PREY: Readonly<Record<string, readonly string[]>> = {
  duck: ["gorilla"], found_you: ["a2_hider"], hello: ["hut"], jump_scare: ["penguin"], lean_on_it: ["hut"], hold_still: ["tapper"], bump: ["squonk", "a2_robot"], last_one: ["penguin"], peer_pressure: ["a2_brass"],
  never_seen: ["a2_hider"], house: ["hut"], rattle: ["gorilla"], behind: ["a2_robot"], squeeze_in: ["a2_grub", "penguin", "balloons", "lizard", "a2_robot"], mixed_company: ["a2_robot", "a2_gull"],
  pile_in: ["gorilla", "penguin", "hut", "squonk", "lizard"], head_count: ["lizard", "penguin", "a2_robot"], last_to_leave: ["penguin"], over_shoulder: ["gorilla"], sneak_peek: ["a2_brass", "a2_brass"],
  musical_chairs: ["hut", "a2_robot"], free_samples: ["lizard", "a2_gull", "penguin"], got_you: ["a2_robot"], there_there: ["squonk"], cut_to_black: ["penguin"], dont_flinch: ["a2_brass"], cold_spot: ["lizard", "penguin", "squonk"],
  look_behind: ["a2_robot"], overnight: ["gorilla"], flicker: ["squonk"], under_bed: ["penguin"], under_covers: ["squonk"], across_hall: ["a2_gull"], nightmare_fuel: ["gorilla"], double_feature: ["a2_robot"],
  plus_one: ["penguin"], group_photo: ["squonk", "a2_robot", "gorilla"], bring_friend: ["a2_brass"], domino: ["penguin"], conga_line: ["a2_gull"], packed_house: ["balloons"], help_me_out: ["gorilla"], deluxe_cage: ["a2_grub"],
  hundred_days: ["lizard"], bet_cant: ["penguin"], lights_low: ["balloons"], knitted: ["a2_robot"], dinner_gong: ["a2_gull", "hut", "gorilla"], boo: ["a2_robot"], cardboard_box: ["a2_hider"],
};

/** How tall each stands beside a man, whose height in the picture is 1: not as in a room, where a gull comes up to his knee, but so that one knows at a glance who it is. */
export const STANDS: Readonly<Record<string, number>> = {
  a2_brass: 0.94, a2_grub: 0.74, a2_gull: 0.72, a2_hider: 1.08, a2_robot: 0.94, balloons: 0.96, gorilla: 0.92, hut: 1.04, lizard: 0.7, penguin: 0.9, squonk: 0.72, tapper: 1.14,
};
