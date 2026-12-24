// Cards and keepsakes that ask for each other: each half is worth taking alone, and the two together do far more. A run that
// holds one half as an act begins is shown the other more often from then on (mechanics/fall/pairs.ts; how much more is
// `offers.other` of the tuning). No offer says why it came, and neither half names the other.

/** The two halves, by key. A half may stand in more pairs than one. */
export const PAIRS: readonly (readonly [string, string])[] = [
  ["kettle", "warm-stone"],
  ["nine-brains", "ambergris"],
  ["the-bloom", "message-in-a-bottle"],
  ["black-smoker", "kettle"],
  ["black-smoker", "warm-stone"],
  ["vampire-squid", "inkwell"],
  ["orange-roughy", "lantern-shard"],
];
