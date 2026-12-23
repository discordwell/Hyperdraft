// How a body strikes, by a word its game's table gives each kind of blow (the game's own bodies' table; stage/director.ts
// `Told.swing` says when): a row for each, of where its joints are drawn back, as the blow lands, and what sinks further
// while it is held there. From there they go back to how he stands. strike.ts brings the joints of a body there, whichever
// of them its file has: a new body, or a new blow, is a row and no code.
//
// Lengths are shares of his height, from his own place on the floor; `ahead` is towards whom he strikes. Angles are degrees.

/** Where a hand is, from its shoulder: the angle of its arm over level ahead (90 up, 180 behind him), how much of the arm's length it is out, and how far to the outside of the shoulder. */
export type Hand = { readonly at: number; readonly out: number; readonly aside: number };
/** A foot: how far ahead, how high its sole, and how far its heel is up over its toes. */
export type Foot = { readonly ahead: number; readonly up: number; readonly heel: number };
export type Pose = {
  /** The pelvis: ahead of where it stands at rest, down from there, and which way it faces: 0 at whom he strikes, 90 at the one who plays. */
  readonly hips: { readonly ahead: number; readonly down: number; readonly faces: number };
  /** Bent forward over the hips, and the shoulders turned past them, the one of the arm that strikes put forward. */
  readonly trunk: { readonly bent: number; readonly turned: number };
  /** Which way his face is, as `hips.faces`, and how far it is down. */
  readonly head: { readonly faces: number; readonly down: number };
  readonly front: Foot;
  readonly back: Foot;
  /** The arm that strikes, or that carries what he has. */
  readonly hand: Hand;
  /** How what he carries lies: its far end over level ahead. */
  readonly holds: number;
  /** The other arm; one that holds on to what he carries goes with that, where the blow does not let it go (`Blow.frees`). */
  readonly other: Hand;
};
/** What is added to a pose, part by part. */
export type Sinks = { readonly [K in keyof Pose]?: Pose[K] extends number ? number : { readonly [N in keyof Pose[K]]?: number } };

export type Blow = {
  /** Drawn back, his weight on the back foot; and as it lands. */
  readonly drawn: Pose;
  readonly lands: Pose;
  /** What more of it there is by the end of the time he is held in it. */
  readonly hangs: Sinks;
  /** What ends in whom he strikes; absent, what he carries. A blow with none of him in it ends nowhere. */
  readonly ends?: "head" | "hands" | "foot" | "nothing";
  /** The other hand lets go of what he carries for it. */
  readonly frees?: true;
};

const foot = (ahead: number, heel = 0, up = 0): Foot => ({ ahead, up, heel });
const hand = (at: number, out: number, aside = 0): Hand => ({ at, out, aside });

export const BLOWS = {
  /** Two hands to a long point, from the hip: the back leg straight behind it, all of him one line. */
  lunge: {
    drawn: { hips: { ahead: -0.07, down: 0.05, faces: 38 }, trunk: { bent: -5, turned: -28 }, head: { faces: 20, down: 4 }, front: foot(0.13), back: foot(-0.22), hand: hand(-118, 0.62), holds: 6, other: hand(-20, 0.7) },
    lands: { hips: { ahead: 0.17, down: 0.13, faces: 34 }, trunk: { bent: 30, turned: 30 }, head: { faces: 14, down: 2 }, front: foot(0.33), back: foot(-0.4, 32), hand: hand(-24, 0.94), holds: -5, other: hand(-5, 0.95) },
    hangs: { hips: { ahead: 0.02, down: 0.025 }, trunk: { bent: 4 }, hand: { out: 0.05 }, holds: -3 },
  },
  /** Something heavy, up behind him and over and down in a half circle, his weight coming after it. */
  heave: {
    drawn: { hips: { ahead: -0.07, down: 0.04, faces: 44 }, trunk: { bent: -16, turned: -34 }, head: { faces: 26, down: -4 }, front: foot(0.12), back: foot(-0.2), hand: hand(128, 0.95), holds: 150, other: hand(-20, 0.8) },
    lands: { hips: { ahead: 0.14, down: 0.13, faces: 40 }, trunk: { bent: 40, turned: 34 }, head: { faces: 24, down: 6 }, front: foot(0.3), back: foot(-0.3, 30), hand: hand(-14, 1), holds: -24, other: hand(-150, 0.8) },
    hangs: { hips: { ahead: 0.015, down: 0.03 }, trunk: { bent: 6 }, head: { down: 6 }, hand: { at: -9 }, holds: -8 },
  },
  /** With his mouth, and all of his belly behind it: what he carries is out of its way. */
  bite: {
    drawn: { hips: { ahead: -0.08, down: 0.07, faces: 46 }, trunk: { bent: -20, turned: 10 }, head: { faces: 30, down: -26 }, front: foot(0.12), back: foot(-0.2), hand: hand(-150, 0.8, 0.1), holds: -120, other: hand(30, 0.8, 0.1) },
    lands: { hips: { ahead: 0.24, down: 0.12, faces: 30 }, trunk: { bent: 38, turned: 0 }, head: { faces: 14, down: 4 }, front: foot(0.28), back: foot(-0.3, 34), hand: hand(-165, 0.95, 0.1), holds: -150, other: hand(-24, 0.7) },
    hangs: { hips: { ahead: 0.03, down: 0.02 }, trunk: { bent: 5 }, head: { down: 12 } },
    ends: "head", frees: true,
  },
} as const satisfies Readonly<Record<string, Blow>>;
export type BlowBy = keyof typeof BLOWS;
