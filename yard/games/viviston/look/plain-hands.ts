// A plain hand of hers in all that it does, by its picture: said apart from what draws it (`high-arms.ts`), for what a page needs is asked for before that is here (`needs.ts`).
/** The bare hands, their forearm coming from the left. `wrist` is where the picture begins, `whole` where it is wholly there: at both the column, the middle and half the width of the forearm. `palm`: the middle of the palm. `wide`: how wide it is over the knuckles as seen straight on them; all of them are drawn so that this is the same (asked for so, 2026-12-23). `hand`: from this column on it is a hand; before that its forearm is drawn in, to be as slender as the arm. */
export const HANDS = {
  /* without the veins of the painted ones, for at this size they are noise (`body/calm.py`). Round a hull */ 'bare-grip': { wrist: [127, 187.5, 71.5], whole: [165, 196, 75.5], palm: [300, 230], wide: 225, hand: 240 },
  /* it hangs over a thing from above, the fingers before it */ 'hand-hold': { wrist: [156, 104.5, 52.5], whole: [190, 110, 53.5], palm: [351, 139], wide: 194, hand: 300 },
  /* straight on from its arm, open and at ease: it hangs */ 'hand-rest': { wrist: [26, 224, 57], whole: [74, 227.5, 54.5], palm: [300, 236], wide: 205, hand: 150 },
  /* it strikes */ 'bare-fist': { wrist: [74, 159.5, 72.5], whole: [108, 165.4, 74], palm: [286, 204], wide: 235, hand: 240 }, 'bare-open': { wrist: [41, 253, 56], whole: [89, 257.5, 53.5], palm: [270, 260], wide: 187, hand: 150 }, 'hand-lies': { wrist: [105, 167, 53], whole: [153, 159.5, 58.5], palm: [240, 170], wide: 185, hand: 175 },
  /* it has nothing to do */ 'hand-hang': { wrist: [6, 75.5, 57], whole: [50, 73.5, 53.5], palm: [222, 138], wide: 163, hand: 135 }, /* and with no strength left, grey already */ 'hand-tired': { wrist: [6, 75.5, 58.5], whole: [50, 76.5, 60.5], palm: [250, 130], wide: 163, hand: 135 },
} as const;
/** The hands whose thumb is a picture of its own, and that. */
export const THUMBS = { 'bare-grip': 'bare-thumb', 'hand-hold': 'hold-thumb' } as const;
/** The pictures of a plain hand of hers, in all that it does. */
export const handNames = (): readonly string[] => [...Object.keys(HANDS), ...Object.values(THUMBS)];
