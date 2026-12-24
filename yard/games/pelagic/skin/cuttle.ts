// The cuttlefish as one flat shape, for her arms (client/board/ink) and for its card (shots/c.ts): it hangs upright, 200 high
// about 0,0, its body over its head and its arms down. What it wears is told: the same animal, each time in other stripes.

export const CUTTLE = {
  /** Its fin, all round the body as a skirt. */
  fin: "M0 -99C40 -99 65 -62 62 -14C60 22 47 40 34 42L-34 42C-47 40 -60 22 -62 -14C-65 -62 -40 -99 0 -99Z",
  body: "M0 -88C31 -88 47 -54 45 -14C43 17 33 32 25 36L-25 36C-33 32 -43 17 -45 -14C-47 -54 -31 -88 0 -88Z",
  /** Across the body, as a zebra's: each one bends its own way. */
  stripes: ["M-30 -62Q-12 -72 4 -62T32 -60", "M-42 -34Q-20 -46 0 -34T43 -36", "M-45 -6Q-22 -18 2 -6T45 -8", "M-38 20Q-18 10 2 20T38 18"],
  head: "M-33 46C-34 30 -20 26 0 26S34 30 33 46C32 62 18 68 0 68S-32 62 -33 46Z",
  arms: ["M-23 58Q-34 76 -27 96", "M-11 63Q-17 80 -11 99", "M0 64Q3 82 -1 100", "M11 63Q18 80 12 99", "M23 58Q35 76 28 96"],
  eyes: [-23, 23],
  /** Its pupil is a W. */
  pupil: "M-7 -2Q-3.5 6 0 0T7 -2",
} as const;
/** Its coats: the skin, and the stripes over it. One for each colour, and the one it wears while nobody has told it. */
export const COATS = {
  glow: ["#f7f0a0", "#8a6a1c"],
  drift: ["#c7a4ff", "#51309a"],
  heat: ["#ffa24d", "#8f2f14"],
  plain: ["#8fe0c8", "#14585c"],
} as const;
export type Coat = keyof typeof COATS;
