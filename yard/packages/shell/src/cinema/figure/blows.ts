// How a body strikes, by a word its game's table gives each kind of blow (the game's own bodies' table; stage/director.ts
// `Told.swing` says when): a row for each, of where its joints are drawn back, as the blow lands, and what sinks further
// while it is held there. From there they go back to how he stands. strike.ts brings the joints of a body there, whichever
// of them its file has: a new body, or a new blow, is a row and no code.
//
// Lengths are shares of his height, from his own place on the floor; `ahead` is towards whom he strikes. Angles are degrees.

/** Where a hand is, from its shoulder: the angle of its arm over level ahead (90 up, 180 behind him), how much of the arm's length it is out, how far to the outside of the shoulder, and how much higher than all that. */
export type Hand = { readonly at: number; readonly out: number; readonly aside: number; readonly up: number };
/** A foot: how far ahead, how high its sole, and how far its heel is up over its toes; and for one who sits, how far out it is to the one who plays, and how far its sole is turned to him, degrees. */
export type Foot = { readonly ahead: number; readonly up: number; readonly heel: number; readonly out?: number; readonly sole?: number };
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
  /** For one who bears a thing in that other hand (`Borne`): how he has it. Absent: where it stands beside him at rest, or as near to that as his arm lets it. */
  readonly bears?: Borne;
  /** For one who hangs in the air on a board (joints.ts `ridesIn`): how that is, `tips` its end towards whom he strikes up; both his feet stay on it, `heel` alone counts of them. Absent: as it hangs there. */
  readonly rides?: Borne;
  /** How far his hands are shut, where they have fingers (fingers.ts): the one that strikes, and the other. Absent: open as they are. */
  readonly grips?: { readonly hand: number; readonly other: number };
  /** And how far those of a hand carved at the end of what he carries are, more than painted (below 0: open). They stay as drawn nearly all the way to her, and go at the very end. */
  readonly carved?: number;
};
/**
 * How he has a thing in his other hand that is as large as he is and stands on the floor round him, a frame, a door
 * (joints.ts `bearsIn`): how far ahead of its place at rest, how high over that, and how far its top leans ahead, degrees.
 * It stays in its plane however he turns, his hand stays on it, and it never goes into the floor. One he can lift, a lid, is
 * besides that so far out to the one who plays, and its top leans so far to him, degrees: -90, and it lies on its face.
 */
export type Borne = { readonly ahead: number; readonly up: number; readonly tips: number; readonly out?: number; readonly leans?: number };
/** What is added to a pose, part by part. */
export type Sinks = { readonly [K in keyof Pose]?: Required<Pose>[K] extends number ? number : { readonly [N in keyof Required<Pose>[K]]?: number } };

export type Blow = {
  /** Drawn back, his weight on the back foot; and as it lands, the back foot where it stood, so that of it only the heel counts there. */
  readonly drawn: Pose;
  readonly lands: Pose;
  /** What more of it there is by the end of the time he is held in it. */
  readonly hangs: Sinks;
  /** What ends in whom he strikes; absent, what he carries; `borne`, what he has in his other hand; `trunk`, all of the front of him. A blow with none of him in it ends nowhere. */
  readonly ends?: "head" | "hands" | "foot" | "borne" | "trunk" | "nothing";
  /** The face he makes for it, by its name in his file (joints.ts `Looks`). */
  readonly face?: string;
  /** The other hand lets go of what he carries for it. */
  readonly frees?: true;
  /** What flies off it goes over to her in the second half of its time: it is struck by then, and he stays in it until that is with her. */
  readonly looses?: true;
  /** How far what he carries runs back through his hand by the time it lands, in his heights: a long thing ends where he strikes and not behind it. Below 0 it runs out through it, and he has it by its end: a long hammer let fly. */
  readonly slides?: number;
  /** His other hand, drawn back level behind him, goes round to it level and out at his side, so far in the middle of its way, in his heights: a gate on its hinge. */
  readonly rounds?: number;
  /** How far past whoever he strikes it ends, in his heights: it takes hold of that one from behind. */
  readonly hooks?: number;
  /** How much of the way he is carried in his back foot comes along with him over the floor: 0 for one who pushes off with it; more on felt, and for one so short in the leg that it would be drawn out long behind him. */
  readonly drags?: number;
  /** How far up whoever he strikes it goes, a share of that one's height: absent, at the body, or with a foot at the shins. */
  readonly at?: number;
  /** How much of the way up to there is his by how he lays what he carries, 0 to 1: the rest his hands go up. Absent: a little more than half. */
  readonly tips?: number;
  /** How long before it lands he begins to come round with it, in the times any other blow takes for that: more for one with half a circle to go, or it is at its end within one picture. He is still drawing back as he does. */
  readonly begins?: number;
  /** What he carries is two things on a hinge (hinge.ts): how far that stands open, degrees more than in his file, as he is drawn back, and as it lands. It stays open nearly all the way there and shuts at the very end, once, and stays so till he is home. */
  readonly jaws?: { readonly drawn: number; readonly lands: number; };
  /** How he stands while it is what he will do next (`Told.ready`): where his joints are then, and how far what is on a hinge stands open, degrees more than in his file. Absent: as ever. */
  readonly waits?: { readonly pose: Pose; readonly open: number; readonly face?: string; /** He has no other way to stand by then: what strikes him finds him so, and so he falls. */ readonly keeps?: true; /** It strikes nobody by his own hand: till then he does now and then what he does as he only stands there (idles.ts). */ readonly easy?: true };
  /** He has hold of whom he strikes and shakes them for the time he is held in it (the stage's weight.ts `shaken`): `hangs` is how he has them pulled to him, and the other way pushed off. */
  readonly shakes?: true;
  /** The other hand goes to this thing that hangs on him, by its joint's name (joints.ts `Hangs`), and hitches it up as the blow lands. */
  readonly takes?: string;
  /** This thing that hangs on him (as `takes`) has left his other hand as the blow lands; that hand is here by the end of the time he is held in it, and comes home with the next one. */
  readonly gives?: { readonly thing: string; readonly fetches: Hand };
};

const foot = (ahead: number, heel = 0, up = 0): Foot => ({ ahead, up, heel });
const hand = (at: number, out: number, aside = 0): Hand => ({ at, out, aside, up: 0 });
/** On his hip, near enough. */
const HIP = hand(-67, 0.7);

/** On something as high as her knees, leant back a little. */
const SEATED: Pose = { hips: { ahead: -0.1, down: 0.155, faces: 52 }, trunk: { bent: 4, turned: 0 }, head: { faces: 34, down: 4 }, front: foot(0.13, 0), back: foot(0.04, 0), hand: hand(-52, 0.62, 0.05), holds: 0, other: hand(-90, 0.9), grips: { hand: 0.4, other: 0.4 } };

/** He waits for his cue with his boards wide open before him. */
const AGAPE = { pose: { hips: { ahead: -0.03, down: 0.045, faces: 46 }, trunk: { bent: -9, turned: -4 }, head: { faces: 26, down: 0 }, front: foot(0.16), back: foot(-0.15), hand: hand(26, 0.82), holds: 44, other: hand(-30, 0.8) }, open: 70 } as const satisfies Blow["waits"];

export const BLOWS = {
  /** Two hands to a long point, from the hip: the back leg straight behind it, all of him one line. */
  lunge: {
    drawn: { hips: { ahead: -0.07, down: 0.05, faces: 38 }, trunk: { bent: -6, turned: -28 }, head: { faces: 20, down: 4 }, front: foot(0.13), back: foot(-0.15), hand: hand(-40, 0.8), holds: 6, other: hand(-20, 0.7) },
    lands: { hips: { ahead: 0.08, down: 0.12, faces: 34 }, trunk: { bent: 39, turned: 32 }, head: { faces: 14, down: -10 }, front: foot(0.21), back: foot(0, 32), hand: hand(-2, 0.98), holds: -3, other: hand(5, 0.95) },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 4 }, hand: { out: 0.06 }, holds: -3 },
  },
  /** The other end of a long thing, brought round past his shoulder at her head. */
  butt: {
    drawn: { hips: { ahead: -0.07, down: 0.03, faces: 52 }, trunk: { bent: -8, turned: -34 }, head: { faces: 22, down: 2 }, front: foot(0.12), back: foot(-0.15), hand: hand(-150, 0.5), holds: 74, other: hand(20, 0.6) },
    lands: { hips: { ahead: 0.06, down: 0.1, faces: 26 }, trunk: { bent: 31, turned: 40 }, head: { faces: 14, down: -4 }, front: foot(0.19), back: foot(0, 36), hand: hand(14, 1.05), holds: 158, other: hand(-10, 0.8) },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 5 }, hand: { at: -5 }, holds: 8 },
    begins: 1.9,
  },
  /** A hammer that stands beside him as high as he is, by one as stiff as a door: up over his shoulder, and over and down on whoever it is, its shaft running out through his fist. While he waits for it he has it off the floor and leaning over to that one, clear of what stands over his head. */
  fells: {
    drawn: { hips: { ahead: -0.07, down: 0.1, faces: 60 }, trunk: { bent: -15, turned: -24 }, head: { faces: 40, down: 0 }, front: foot(0.13), back: foot(-0.13), hand: hand(62, 1), holds: 142, other: hand(-112, 0.92, 0.04) },
    lands: { hips: { ahead: 0.05, down: 0.12, faces: 44 }, trunk: { bent: 19, turned: 30 }, head: { faces: 30, down: 0 }, front: foot(0.2), back: foot(0, 20), hand: hand(4, 1.05), holds: -4, other: hand(-128, 0.92, 0.06), grips: { hand: 0, other: 1 } },
    hangs: { hips: { ahead: 0.01 }, trunk: { bent: 4 }, hand: { at: -5 }, holds: -8 },
    slides: -0.42, tips: 0.8,
    waits: { pose: { hips: { ahead: -0.02, down: 0.03, faces: 57 }, trunk: { bent: -5, turned: -9 }, head: { faces: 50, down: 0 }, front: foot(0.08), back: foot(-0.12), hand: hand(20, 1.05, 0.06), holds: 72, other: hand(-98, 0.92) }, open: 0 },
  },
  /** The same one draws himself together behind his own planks, his hammer set down close before him and his free arm across them, and then all of that front comes on at whoever it is. */
  walls: {
    drawn: { hips: { ahead: -0.06, down: 0.3, faces: 50 }, trunk: { bent: -7, turned: 0 }, head: { faces: 40, down: 0 }, front: foot(0.08), back: foot(-0.14), hand: hand(-30, 0.8), holds: 88, other: hand(-52, 0.72, 0.06), grips: { hand: 0, other: 1 } },
    lands: { hips: { ahead: 0.11, down: 0.2, faces: 26 }, trunk: { bent: 13, turned: -10 }, head: { faces: 20, down: 0 }, front: foot(0.2), back: foot(0, 18), hand: hand(-92, 0.8, 0.05), holds: 88, other: hand(-62, 0.6, 0.06), grips: { hand: 0, other: 1 } },
    hangs: { hips: { ahead: 0.015 }, trunk: { bent: 4 } },
    ends: "trunk", at: 0.95, frees: true,
    waits: { pose: { hips: { ahead: 0, down: 0.42, faces: 48 }, trunk: { bent: 12, turned: 4 }, head: { faces: 40, down: 0 }, front: foot(0.09), back: foot(-0.13), hand: hand(-28, 0.7, 0.02), holds: 90, other: hand(-50, 0.72, 0.03), grips: { hand: 0, other: 1 } }, open: 0 },
  },
  /** The same one is slow to come round: he waits with his side to whoever it is and his free arm out behind him, and brings all of him round with it, level and stiff, like a gate. */
  gates: {
    drawn: { hips: { ahead: -0.03, down: 0.08, faces: 92 }, trunk: { bent: 0, turned: 22 }, head: { faces: 60, down: 0 }, front: foot(0.08), back: foot(-0.1), hand: hand(-36, 0.84), holds: 90, other: hand(-180, 0.9), grips: { hand: 0, other: 1 } },
    lands: { hips: { ahead: 0.07, down: 0.12, faces: 26 }, trunk: { bent: 6, turned: -30 }, head: { faces: 20, down: 0 }, front: foot(0.17), back: foot(0, 18), hand: hand(-120, 0.8, 0.05), holds: 88, other: hand(0, 1.05), grips: { hand: 0, other: 1 } },
    hangs: { hips: { faces: -8 }, trunk: { turned: -6 } },
    ends: "hands", frees: true, rounds: 0.22,
    waits: { pose: { hips: { ahead: 0, down: 0.03, faces: 84 }, trunk: { bent: 0, turned: 14 }, head: { faces: 70, down: 0 }, front: foot(0.08), back: foot(-0.09), hand: hand(-36, 0.86), holds: 90, other: hand(-150, 0.9, 0.04) }, open: 0 },
  },
  /** With something long in his hand, from over his shoulder down on whoever it is. */
  chop: {
    drawn: { hips: { ahead: -0.08, down: 0.02, faces: 44 }, trunk: { bent: -16, turned: -30 }, head: { faces: 24, down: -2 }, front: foot(0.14), back: foot(-0.15), hand: hand(118, 1), holds: 158, other: hand(6, 0.8) },
    lands: { hips: { ahead: 0.06, down: 0.13, faces: 34 }, trunk: { bent: 36, turned: 56 }, head: { faces: 18, down: -10 }, front: foot(0.19), back: foot(0, 32), hand: hand(-22, 1.08), holds: -14, other: hand(-140, 0.8, 0.06) },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 6 }, hand: { at: -8 }, holds: -10 },
  },
  /** A long blade in one hand, from behind him over his head and down through whoever it is; it lies up on his shoulder till then. As in `chop`, that shoulder is so far ahead of his chin as it lands that his arm goes past under his face. */
  great: {
    drawn: { hips: { ahead: -0.1, down: 0.03, faces: 48 }, trunk: { bent: -20, turned: -32 }, head: { faces: 26, down: 4 }, front: foot(0.12, 0, 0.03), back: foot(-0.17), hand: hand(124, 1.05), holds: 196, other: hand(-24, 0.8) },
    lands: { hips: { ahead: 0.1, down: 0.16, faces: 34 }, trunk: { bent: 40, turned: 56 }, head: { faces: 18, down: -10 }, front: foot(0.23), back: foot(0, 36), hand: hand(-24, 1.08), holds: -24, other: hand(-150, 0.8, 0.06) },
    hangs: { hips: { ahead: 0.02, down: 0.03 }, trunk: { bent: 9 }, head: { down: -5 }, hand: { at: -12 }, holds: -16 },
    waits: { pose: { hips: { ahead: -0.03, down: 0.01, faces: 50 }, trunk: { bent: -5, turned: -12 }, head: { faces: 34, down: 4 }, front: foot(0.11), back: foot(-0.13), hand: hand(-12, 0.52, 0.12), holds: 138, other: hand(-34, 0.86) }, open: 0 },
  },
  /** The same blade from where such a swing has left it: its point low behind him, back across whoever it is and up. */
  back: {
    drawn: { hips: { ahead: -0.07, down: 0.07, faces: 62 }, trunk: { bent: 6, turned: -44 }, head: { faces: 26, down: 2 }, front: foot(0.14), back: foot(-0.16), hand: hand(-142, 0.95, 0.1), holds: -164, other: hand(-20, 0.7) },
    lands: { hips: { ahead: 0.09, down: 0.07, faces: 28 }, trunk: { bent: 12, turned: 54 }, head: { faces: 16, down: -8 }, front: foot(0.2), back: foot(0, 34), hand: hand(-5, 1.08), holds: 32, other: hand(-160, 0.75, 0.08) },
    hangs: { hips: { ahead: 0.02 }, trunk: { turned: 6 }, hand: { at: 6 }, holds: 18 },
    waits: { pose: { hips: { ahead: -0.02, down: 0.035, faces: 58 }, trunk: { bent: 12, turned: -24 }, head: { faces: 32, down: 8 }, front: foot(0.13), back: foot(-0.12), hand: hand(-116, 0.88, 0.12), holds: -126, other: hand(-34, 0.8) }, open: 0 },
  },
  /** What his free hand has he holds out to whoever it is, further than he can and a little under her nose; what he carries stays where it was. */
  offer: {
    drawn: { hips: { ahead: -0.03, down: 0.01, faces: 54 }, trunk: { bent: -4, turned: 14 }, head: { faces: 34, down: 14 }, front: foot(0.08), back: foot(-0.1), hand: hand(-96, 0.95), holds: -74, other: hand(-46, 0.6) },
    lands: { hips: { ahead: 0.08, down: 0.07, faces: 42 }, trunk: { bent: 24, turned: -18 }, head: { faces: 22, down: -6 }, front: foot(0.2), back: foot(0, 20), hand: hand(-104, 0.95), holds: -84, other: hand(4, 1.12) },
    hangs: { trunk: { bent: -14, turned: 16 }, head: { down: 12 } },
    ends: "nothing", frees: true, gives: { thing: "hang-paper", fetches: hand(-64, 0.44, 0.08) },
  },
  /** Something heavy, up behind him and over and down in a half circle, his weight coming after it. */
  heave: {
    drawn: { hips: { ahead: -0.08, down: 0.03, faces: 48 }, trunk: { bent: -16, turned: -26 }, head: { faces: 30, down: -4 }, front: foot(0.12), back: foot(-0.15), hand: hand(118, 1.12), holds: 140, other: hand(-52, 0.9, 0.1) },
    lands: { hips: { ahead: 0.1, down: 0.14, faces: 40 }, trunk: { bent: 51, turned: 40 }, head: { faces: 26, down: -8 }, front: foot(0.17), back: foot(0, 34), hand: hand(-10, 1.12), holds: -18, other: hand(-108, 0.9, 0.03) },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 5 }, head: { down: 4 }, hand: { at: -9 }, holds: -8 },
    drags: 0.4,
  },
  /** With his mouth, and all of his belly behind it: what he carries hangs under his chin before him, for an arm in one piece that went behind him with it would be there within one picture. */
  bite: {
    drawn: { hips: { ahead: -0.09, down: 0.06, faces: 46 }, trunk: { bent: -20, turned: 0 }, head: { faces: 30, down: -26 }, front: foot(0.1), back: foot(-0.08), hand: hand(-72, 0.9), holds: -66, other: hand(-98, 0.9, 0.04) },
    lands: { hips: { ahead: 0.17, down: 0.09, faces: 36 }, trunk: { bent: 54, turned: 0 }, head: { faces: 20, down: -22 }, front: foot(0.24), back: foot(0, 16), hand: hand(-86, 0.9), holds: -68, other: hand(-118, 0.9, 0.04) },
    hangs: { hips: { ahead: 0.03, down: 0.02 }, trunk: { bent: 4 }, head: { down: 20 } },
    ends: "head", frees: true, drags: 0.4,
  },
  /** His free fist, straight from the shoulder. */
  punch: {
    drawn: { hips: { ahead: -0.07, down: 0.03, faces: 40 }, trunk: { bent: -8, turned: 34 }, head: { faces: 18, down: 4 }, front: foot(0.12), back: foot(-0.15), hand: hand(-70, 0.7), holds: -60, other: hand(166, 0.55) },
    lands: { hips: { ahead: 0.07, down: 0.1, faces: 30 }, trunk: { bent: 31, turned: -40 }, head: { faces: 14, down: -2 }, front: foot(0.17), back: foot(0, 36), hand: hand(-130, 0.7, 0.04), holds: -110, other: hand(8, 1.1) },
    hangs: { hips: { ahead: 0.02, down: 0.015 }, trunk: { bent: 4 }, other: { at: -3 } },
    ends: "hands", frees: true,
  },
  /** By the jacket: his free arm out for it, and once he has it his weight goes back with it. */
  grab: {
    drawn: { hips: { ahead: -0.06, down: 0.07, faces: 34 }, trunk: { bent: 2, turned: 20 }, head: { faces: 16, down: 6 }, front: foot(0.12), back: foot(-0.15), hand: hand(-100, 0.85, 0.06), holds: -90, other: hand(62, 0.95, 0.1) },
    lands: { hips: { ahead: 0.08, down: 0.13, faces: 30 }, trunk: { bent: 47, turned: -34 }, head: { faces: 12, down: -12 }, front: foot(0.14), back: foot(0, 36), hand: hand(-168, 0.85, 0.08), holds: -168, other: hand(-6, 1.25) },
    hangs: { hips: { ahead: -0.1, down: 0.03 }, trunk: { bent: -28, turned: 24 }, other: { out: -0.35, at: -8 } },
    ends: "hands", frees: true,
  },
  /** For hands that never leave what they hold: the other end of it round behind whoever it is, and all of him hauled back with it. */
  hitch: {
    drawn: { hips: { ahead: -0.05, down: 0.04, faces: 48 }, trunk: { bent: -4, turned: -26 }, head: { faces: 20, down: 4 }, front: foot(0.13), back: foot(-0.15), hand: hand(-20, 0.6), holds: 96, other: hand(20, 0.6) },
    lands: { hips: { ahead: 0.09, down: 0.09, faces: 30 }, trunk: { bent: 30, turned: 30 }, head: { faces: 14, down: -6 }, front: foot(0.2), back: foot(0, 34), hand: hand(16, 1.1), holds: 172, other: hand(-4, 0.9) },
    hangs: { hips: { ahead: -0.13, down: 0.03 }, trunk: { bent: -30, turned: -18 }, hand: { at: -18, out: -0.35 }, holds: 14 },
    hooks: 0.12,
  },
  /** For the same hands: the point of it in the strap over her shoulder, and she is shaken on the end of it: his whole shoulder goes back and forward with it, his arms long as he pulls and short as he pushes, so that the point stays where it has her. */
  strap: {
    drawn: { hips: { ahead: -0.06, down: 0.03, faces: 48 }, trunk: { bent: -8, turned: -18 }, head: { faces: 20, down: 2 }, front: foot(0.13), back: foot(-0.15), hand: hand(-14, 0.55), holds: 72, other: hand(-8, 0.5) },
    lands: { hips: { ahead: 0.05, down: 0.05, faces: 32 }, trunk: { bent: 13, turned: 20 }, head: { faces: 16, down: -6 }, front: foot(0.2), back: foot(0, 26), hand: hand(10, 0.95), holds: 46, other: hand(14, 0.9) },
    hangs: { hips: { ahead: -0.13, down: 0.05 }, trunk: { bent: -26, turned: -24 }, head: { down: -6 }, hand: { at: 0, out: 0.12 }, holds: 4 },
    at: 0.78, shakes: true, hooks: 0.05,
  },
  /** A hook over her and hauled in. */
  haul: {
    drawn: { hips: { ahead: -0.07, down: 0.02, faces: 40 }, trunk: { bent: -12, turned: -34 }, head: { faces: 22, down: 0 }, front: foot(0.14), back: foot(-0.15), hand: hand(100, 1), holds: 110, other: hand(12, 0.85) },
    lands: { hips: { ahead: 0.05, down: 0.1, faces: 32 }, trunk: { bent: 33, turned: 34 }, head: { faces: 16, down: -4 }, front: foot(0.18), back: foot(0, 28), hand: hand(16, 1.05), holds: -14, other: hand(-4, 0.9) },
    hangs: { hips: { ahead: -0.12, down: 0.05 }, trunk: { bent: -34, turned: -20 }, hand: { at: -14, out: -0.35 }, holds: 8, other: { at: -20, out: -0.2 } },
  },
  /** A pole as long as he is, with a hook to it, from where it lies on his shoulder once over his head and down on her, and hauled in: it is drawn back as he stands, so he only rises under it. */
  crook: {
    drawn: { hips: { ahead: -0.05, down: 0.03, faces: 50 }, trunk: { bent: -10, turned: -22 }, head: { faces: 26, down: 2 }, front: foot(0.14), back: foot(-0.15), hand: hand(38, 0.9, 0.04), holds: 128, other: hand(-38, 0.55) },
    lands: { hips: { ahead: 0.05, down: 0.1, faces: 34 }, trunk: { bent: 30, turned: 30 }, head: { faces: 18, down: -4 }, front: foot(0.19), back: foot(0, 30), hand: hand(8, 1, 0.08), holds: -12, other: hand(-100, 0.5, 0.04) },
    hangs: { hips: { ahead: -0.08, down: 0.04 }, trunk: { bent: -22, turned: -14 }, hand: { at: -12, out: -0.25 }, holds: 6 },
    slides: 0.138,
    waits: { pose: { hips: { ahead: 0, down: 0.06, faces: 46 }, trunk: { bent: 15, turned: -9 }, head: { faces: 20, down: -8 }, front: foot(0.2), back: foot(-0.16), hand: hand(20, 0.64, 0.04), holds: 160, other: hand(-14, 0.92) }, open: 0 },
  },
  /** Two boards on a hinge, one in either hand: he waits for her with them as wide as they go, all of him leant back from between them, and claps them shut on her, level. */
  cue: {
    drawn: { hips: { ahead: -0.07, down: 0.06, faces: 52 }, trunk: { bent: -16, turned: -10 }, head: { faces: 26, down: -6 }, front: foot(0.16), back: foot(-0.16), hand: hand(38, 0.8), holds: 62, other: hand(-30, 0.8) },
    lands: { hips: { ahead: 0.09, down: 0.12, faces: 44 }, trunk: { bent: 30, turned: 8 }, head: { faces: 22, down: -4 }, front: foot(0.22), back: foot(0, 30), hand: hand(2, 1), holds: 6, other: hand(-10, 0.9) },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 5 }, holds: -6 },
    jaws: { drawn: 104, lands: -21 }, waits: AGAPE,
  },
  /** The same twice over: up on his toes with the boards past upright and past his knees, and down on her with all of him behind them. */
  cues: {
    drawn: { hips: { ahead: -0.1, down: -0.03, faces: 58 }, trunk: { bent: -28, turned: -14 }, head: { faces: 28, down: -14 }, front: foot(0.12, 0, 0.07), back: foot(-0.18, 14), hand: hand(74, 1.05), holds: 96, other: hand(-46, 1) },
    lands: { hips: { ahead: 0.16, down: 0.17, faces: 40 }, trunk: { bent: 44, turned: 10 }, head: { faces: 20, down: -10 }, front: foot(0.3), back: foot(0, 40), hand: hand(0, 1.12), holds: 2, other: hand(-8, 1) },
    hangs: { hips: { ahead: 0.03, down: 0.03 }, trunk: { bent: 8 }, holds: -10 },
    jaws: { drawn: 150, lands: -21 }, waits: AGAPE,
  },
  /** The same boards all but shut, one stick, from over his shoulder and round and flat down on her. */
  slap: {
    drawn: { hips: { ahead: -0.07, down: 0.02, faces: 34 }, trunk: { bent: -14, turned: -34 }, head: { faces: 20, down: 0 }, front: foot(0.13), back: foot(-0.15), hand: hand(70, 1), holds: 126, other: hand(58, 0.85) },
    lands: { hips: { ahead: 0.07, down: 0.13, faces: 42 }, trunk: { bent: 40, turned: 26 }, head: { faces: 22, down: -6 }, front: foot(0.19), back: foot(0, 32), hand: hand(-8, 1), holds: -14, other: hand(-20, 0.9) },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 6 }, hand: { at: -6 }, holds: -8 },
    jaws: { drawn: 26, lands: -21 },
    waits: { pose: { hips: { ahead: -0.04, down: 0.04, faces: 46 }, trunk: { bent: -8, turned: -8 }, head: { faces: 36, down: 0 }, front: foot(0.22), back: foot(-0.2), hand: hand(4, 0.94), holds: 82, other: hand(-20, 0.86) }, open: -20 },
  },
  /** A bow, from the hip and all the way down, one foot put before him and what he carries swept out behind his back: whoever would strike him strikes over him. */
  bow: {
    drawn: { hips: { ahead: 0, down: -0.01, faces: 50 }, trunk: { bent: -12, turned: 0 }, head: { faces: 26, down: -14 }, front: foot(0.1), back: foot(-0.12), hand: hand(-4, 0.7), holds: -34, other: hand(-10, 0.7) },
    lands: { hips: { ahead: -0.13, down: 0.1, faces: 46 }, trunk: { bent: 106, turned: 0 }, head: { faces: 30, down: 110 }, front: foot(0.26), back: foot(-0.16), hand: hand(-160, 0.95), holds: -178, other: hand(-120, 0.8) },
    hangs: { trunk: { bent: 1 } },
    ends: "nothing", jaws: { drawn: 0, lands: -21 },
  },
  /** Low and wide, all of him turning with it. */
  sweep: {
    drawn: { hips: { ahead: -0.05, down: 0.1, faces: 62 }, trunk: { bent: 14, turned: -48 }, head: { faces: 26, down: 0 }, front: foot(0.16), back: foot(-0.2), hand: hand(-168, 0.95), holds: -168, other: hand(-20, 0.8) },
    lands: { hips: { ahead: 0.06, down: 0.15, faces: 18 }, trunk: { bent: 34, turned: 46 }, head: { faces: 12, down: -10 }, front: foot(0.24), back: foot(-0.2, 26), hand: hand(-36, 1.05), holds: -14, other: hand(160, 0.8, 0.06) },
    hangs: { hips: { down: 0.02, faces: -10 }, trunk: { turned: 14, bent: 4 }, holds: 4 },
  },
  /** With a scraper as long as he is, in both fists before him: its blade drawn back behind his heels, along the floor and up at her. He keeps his front to the one who plays: it is his arms that swing it and not his back. */
  scrape: {
    drawn: { hips: { ahead: -0.05, down: 0.03, faces: 54 }, trunk: { bent: -9, turned: -8 }, head: { faces: 44, down: 0 }, front: foot(0.09), back: foot(-0.07), hand: hand(-28, 0.56), holds: -130, other: hand(10, 0.6) },
    lands: { hips: { ahead: 0.05, down: 0.06, faces: 62 }, trunk: { bent: 17, turned: -6 }, head: { faces: 36, down: -6 }, front: foot(0.11), back: foot(-0.02, 24), hand: hand(-46, 0.86), holds: 3, other: hand(-60, 0.6) },
    hangs: { hips: { ahead: 0.02, down: 0.01 }, trunk: { bent: 4 }, holds: 5 },
    drags: 1, tips: 0.8,
  },
  /** The same along the ground to her wheels, and drawn back to him with his weight on it: what lay before him comes away. */
  wipe: {
    drawn: { hips: { ahead: -0.05, down: 0.03, faces: 54 }, trunk: { bent: -5, turned: -8 }, head: { faces: 42, down: 4 }, front: foot(0.09), back: foot(-0.07), hand: hand(-30, 0.56), holds: -122, other: hand(10, 0.6) },
    lands: { hips: { ahead: 0.06, down: 0.08, faces: 60 }, trunk: { bent: 24, turned: -6 }, head: { faces: 34, down: 2 }, front: foot(0.13), back: foot(-0.03, 26), hand: hand(-34, 0.95), holds: -21, other: hand(-60, 0.6) },
    hangs: { hips: { ahead: -0.07, down: 0.01 }, trunk: { bent: -13 }, hand: { at: -26, out: -0.34 }, holds: 0 },
    drags: 1, tips: 0.8, at: 0.05,
    waits: { pose: { hips: { ahead: -0.06, down: 0.05, faces: 56 }, trunk: { bent: 24, turned: -8 }, head: { faces: 36, down: 16 }, front: foot(0.09), back: foot(-0.07), hand: hand(-42, 0.78), holds: -65, other: hand(-20, 0.7) }, open: 0 },
  },
  /** The scraper in one fist, the other hand gone to the coil of rope on his shoulder. */
  rope: {
    drawn: { hips: { ahead: -0.05, down: 0.03, faces: 58 }, trunk: { bent: -10, turned: -6 }, head: { faces: 52, down: 8 }, front: foot(0.08), back: foot(-0.07), hand: hand(-30, 0.6), holds: -118, other: hand(10, 0.6) },
    lands: { hips: { ahead: 0.04, down: 0.05, faces: 62 }, trunk: { bent: 9, turned: -4 }, head: { faces: 34, down: -4 }, front: foot(0.11), back: foot(-0.03, 20), hand: hand(-40, 0.92), holds: -4, other: hand(-60, 0.6) },
    hangs: { hips: { ahead: 0.01 }, trunk: { bent: -7 }, head: { down: -4 }, holds: 4 },
    drags: 1, tips: 0.8, takes: "hang-rope",
    waits: { pose: { hips: { ahead: -0.03, down: 0.01, faces: 60 }, trunk: { bent: -7, turned: -10 }, head: { faces: 34, down: -4 }, front: foot(0.08), back: foot(-0.07), hand: hand(-37, 0.8), holds: -73, other: hand(-40, 0.5) }, open: 0 },
  },
  /** One who stands in a frame as high as he is, a hand on its side, a mallet in the other: he has it hanging crooked till then and his eye along it; the mallet comes up from low behind him at her, and it hangs straight as that lands. */
  straighten: {
    drawn: { hips: { ahead: -0.05, down: 0.03, faces: 56 }, trunk: { bent: -8, turned: -14 }, head: { faces: 38, down: 4 }, front: foot(0.12), back: foot(-0.13), hand: hand(-128, 0.92, 0.05), holds: -150, other: hand(6, 0.9), bears: { ahead: 0, up: 0.05, tips: -13 } },
    lands: { hips: { ahead: 0.06, down: 0.09, faces: 52 }, trunk: { bent: 22, turned: 12 }, head: { faces: 30, down: -6 }, front: foot(0.2), back: foot(0, 28), hand: hand(-14, 1), holds: 8, other: hand(6, 0.9), bears: { ahead: 0.05, up: 0.03, tips: 0 } },
    hangs: { hips: { ahead: 0.02, down: 0.015 }, trunk: { bent: 4 }, hand: { at: 8 }, holds: 10 },
    waits: { pose: { hips: { ahead: -0.03, down: 0.02, faces: 60 }, trunk: { bent: -9, turned: -4 }, head: { faces: 44, down: 6 }, front: foot(0.13), back: foot(-0.11), hand: hand(-66, 0.94), holds: -70, other: hand(6, 0.9), bears: { ahead: 0, up: 0, tips: -6 } }, open: 0 },
  },
  /** The same with all he has: the mallet stands up before him till then, and comes over the top and down on her as on a nail. */
  nail: {
    drawn: { hips: { ahead: -0.07, down: 0, faces: 56 }, trunk: { bent: -16, turned: -20 }, head: { faces: 36, down: -2 }, front: foot(0.13), back: foot(-0.14), hand: hand(74, 1.02), holds: 138, other: hand(6, 0.9), bears: { ahead: -0.02, up: 0.04, tips: -5 } },
    lands: { hips: { ahead: 0.08, down: 0.13, faces: 50 }, trunk: { bent: 36, turned: 20 }, head: { faces: 28, down: -8 }, front: foot(0.21), back: foot(0, 32), hand: hand(2, 1.02), holds: -16, other: hand(6, 0.9), bears: { ahead: 0.09, up: 0.04, tips: 9 } },
    hangs: { hips: { ahead: 0.02, down: 0.025 }, trunk: { bent: 6 }, hand: { at: -9 }, holds: -12, bears: { tips: 3 } },
    waits: { pose: { hips: { ahead: -0.03, down: 0.01, faces: 58 }, trunk: { bent: -7, turned: -12 }, head: { faces: 38, down: 2 }, front: foot(0.13), back: foot(-0.12), hand: hand(24, 0.82), holds: 104, other: hand(6, 0.9) }, open: 0 },
  },
  /** The frame itself, from where he stands: off the floor and held out at her till then, the mallet out of its way behind him; drawn in to him, and thrust out as far as his arm goes, so that she is in it. */
  frames: {
    drawn: { hips: { ahead: -0.06, down: 0.05, faces: 58 }, trunk: { bent: -10, turned: 14 }, head: { faces: 40, down: 0 }, front: foot(0.12), back: foot(-0.15), hand: hand(-112, 0.92, 0.05), holds: -118, other: hand(6, 0.9), bears: { ahead: -0.04, up: 0.05, tips: -8 } },
    lands: { hips: { ahead: 0.09, down: 0.08, faces: 46 }, trunk: { bent: 22, turned: -26 }, head: { faces: 28, down: -8 }, front: foot(0.22), back: foot(0, 34), hand: hand(-148, 0.9, 0.06), holds: -150, other: hand(6, 1), bears: { ahead: 0.42, up: 0.12, tips: 9 } },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: 4 }, bears: { ahead: 0.03, tips: 2 } },
    ends: "nothing",
    waits: { pose: { hips: { ahead: 0.01, down: 0.03, faces: 52 }, trunk: { bent: 8, turned: -12 }, head: { faces: 34, down: -4 }, front: foot(0.16), back: foot(-0.13), hand: hand(-104, 0.94, 0.04), holds: -108, other: hand(6, 1), bears: { ahead: 0.16, up: 0, tips: 4 } }, open: 0 },
  },
  /** His boot on the low rail of it, and that at her shins. */
  shove: {
    drawn: { hips: { ahead: -0.04, down: 0.03, faces: 54 }, trunk: { bent: 2, turned: -6 }, head: { faces: 32, down: 6 }, front: foot(0.06, 8, 0.13), back: foot(-0.08), hand: hand(-96, 0.94), holds: -100, other: hand(6, 0.9), bears: { ahead: -0.02, up: 0.03, tips: 4 } },
    lands: { hips: { ahead: 0.08, down: 0.03, faces: 44 }, trunk: { bent: -11, turned: -6 }, head: { faces: 26, down: 10 }, front: foot(0.47, -40, 0.22), back: foot(0), hand: hand(-116, 0.92, 0.04), holds: -120, other: hand(6, 0.95), bears: { ahead: 0.1, up: 0.04, tips: -17 } },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: -3 } },
    ends: "foot", frees: true, drags: 0.6,
  },
  /** From a board in the air, the other hand in a pocket all the while: her palm drawn back to her shoulder, and the whole of her turned in behind it, flat against whoever it is. */
  pushes: {
    drawn: { hips: { ahead: -0.05, down: 0, faces: 62 }, trunk: { bent: -10, turned: -14 }, head: { faces: 54, down: -2 }, front: foot(0), back: foot(0), hand: hand(-168, 0.5), holds: 0, other: hand(-90, 0.9), rides: { ahead: -0.02, up: 0.005, tips: 7 } },
    lands: { hips: { ahead: 0.1, down: 0.02, faces: 26 }, trunk: { bent: 27, turned: 26 }, head: { faces: 24, down: -8 }, front: foot(0), back: foot(0), hand: hand(-30, 0.99), holds: 0, other: hand(-90, 0.9), rides: { ahead: 0.05, up: 0.01, tips: -9 } },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: 4, turned: 5 }, hand: { out: 0.02 } },
    ends: "hands", at: 0.66, face: "cold",
    waits: { pose: { hips: { ahead: -0.03, down: 0.005, faces: 58 }, trunk: { bent: -9, turned: -10 }, head: { faces: 52, down: 4 }, front: foot(0), back: foot(0), hand: hand(-158, 0.56), holds: 0, other: hand(-90, 0.9), rides: { ahead: 0, up: 0.004, tips: 6 }, grips: { hand: 0.2, other: 0 } }, open: 0, face: "cold" },
  },
  /** The same hand held out, open, palm up, and what is wanted of whoever it is lies in it: it stays out as that goes over (`Beat.sends`), and a little further as it is there. */
  proffers: {
    drawn: { hips: { ahead: 0, down: 0.005, faces: 46 }, trunk: { bent: 4, turned: 10 }, head: { faces: 32, down: 2 }, front: foot(0), back: foot(0), hand: hand(-36, 0.9), holds: 0, other: hand(-90, 0.9), rides: { ahead: -0.01, up: 0, tips: 3 } },
    lands: { hips: { ahead: 0.06, down: 0.01, faces: 34 }, trunk: { bent: 13, turned: 20 }, head: { faces: 26, down: 2 }, front: foot(0), back: foot(0), hand: hand(-14, 0.98), holds: 0, other: hand(-90, 0.9), rides: { ahead: 0.02, up: 0, tips: -3 } },
    hangs: { trunk: { bent: -2 }, hand: { at: 4 } },
    ends: "hands", at: 0.5, face: "warm",
    waits: { pose: { hips: { ahead: 0.01, down: 0.005, faces: 42 }, trunk: { bent: 7, turned: 14 }, head: { faces: 30, down: 4 }, front: foot(0), back: foot(0), hand: hand(-28, 0.96), holds: 0, other: hand(-90, 0.9) }, open: 0, face: "warm" },
  },
  /** One who is held up by her collar, everything of her hanging from it: hauled up by it, her head thrown back, as what has hold of her reaches out of her. */
  hauled: {
    drawn: { hips: { ahead: 0, down: -0.01, faces: 60 }, trunk: { bent: 14, turned: 0 }, head: { faces: 44, down: 34 }, front: foot(0, 26), back: foot(0, 30), hand: hand(-84, 0.98), holds: 0, other: hand(-88, 0.98), rides: { ahead: 0, up: -0.012, tips: -4 }, grips: { hand: 0.42, other: 0.4 } },
    lands: { hips: { ahead: 0.03, down: -0.06, faces: 48 }, trunk: { bent: -26, turned: 0 }, head: { faces: 40, down: -34 }, front: foot(0, 44), back: foot(0, 48), hand: hand(-122, 0.94, 0.04), holds: 0, other: hand(-126, 0.94, 0.04), rides: { ahead: -0.02, up: 0.004, tips: 9 }, grips: { hand: -0.1, other: 0.1 } },
    hangs: { trunk: { bent: 10 }, head: { down: 20 } },
    ends: "nothing", frees: true, face: "bare",
    waits: { pose: { hips: { ahead: 0, down: -0.036, faces: 58 }, trunk: { bent: 7, turned: 0 }, head: { faces: 50, down: 18 }, front: foot(0, 44), back: foot(0, 52), hand: hand(-108, 0.97, 0.05), holds: 0, other: hand(-88, 0.98), rides: { ahead: 0, up: -0.014, tips: -3 }, grips: { hand: 0.42, other: 0.4 } }, open: 0, face: "bare", keeps: true },
  },
  /** She sits, as high as her knees, her shins hanging before it and one hand open in her lap; no blow, only a way to be where nobody fights. */
  seated: {
    drawn: SEATED, lands: SEATED, hangs: {}, ends: "nothing", face: "warm",
    waits: { pose: SEATED, open: 0, face: "warm", keeps: true },
  },
  /** A cleaver as broad as a door, from behind his ear over the top and down through whoever it is; the lid in his other hand goes out behind him against it. */
  cleave: {
    drawn: { hips: { ahead: -0.07, down: 0.02, faces: 50 }, trunk: { bent: -14, turned: -26 }, head: { faces: 28, down: -4 }, front: foot(0.15), back: foot(-0.17), hand: hand(108, 1), holds: 172, other: hand(-30, 0.9), bears: { ahead: 0.02, up: 0.05, tips: 12, out: 0, leans: 0 } },
    lands: { hips: { ahead: 0.07, down: 0.12, faces: 42 }, trunk: { bent: 32, turned: 30 }, head: { faces: 22, down: -6 }, front: foot(0.24), back: foot(0, 30), hand: hand(-2, 1), holds: 8, other: hand(-150, 0.9), bears: { ahead: -0.07, up: 0.13, tips: -26, out: 0, leans: 0 } },
    hangs: { hips: { ahead: 0.02, down: 0.03 }, trunk: { bent: 6 }, hand: { at: -10 }, holds: -16, bears: { up: 0.02 } },
    face: "roar",
  },
  /** The lid: up beside him with its hollow to her till then and the cleaver down out of its way; over her head and down on her like on a pot. */
  clap: {
    drawn: { hips: { ahead: -0.07, down: 0.02, faces: 62 }, trunk: { bent: -12, turned: 12 }, head: { faces: 30, down: 2 }, front: foot(0.14), back: foot(-0.16), hand: hand(-104, 0.9, 0.05), holds: -96, other: hand(30, 0.9), bears: { ahead: 0.3, up: 0.5, tips: -60, out: 0.42, leans: -30 } },
    lands: { hips: { ahead: 0.09, down: 0.1, faces: 24 }, trunk: { bent: 26, turned: -34 }, head: { faces: 20, down: 2 }, front: foot(0.24), back: foot(0, 30), hand: hand(-134, 0.88, 0.06), holds: -120, other: hand(4, 1), bears: { ahead: 1.1, up: 0.32, tips: -92, out: 0.34, leans: -84 } },
    hangs: { hips: { ahead: 0.02, down: 0.03 }, trunk: { bent: 5 }, bears: { up: -0.04 } },
    ends: "borne", hooks: 0.2, at: 0.9, face: "roar",
    waits: { pose: { hips: { ahead: -0.02, down: 0.02, faces: 58 }, trunk: { bent: -4, turned: 4 }, head: { faces: 34, down: 4 }, front: foot(0.14), back: foot(-0.14), hand: hand(-74, 0.94, 0.03), holds: -78, other: hand(20, 0.9), bears: { ahead: 0.02, up: 0.3, tips: -30, out: 0.16, leans: -24 } }, open: 0 },
  },
  /** The same lid off a pot on the boil: he has it over that at arm's length till then, his face away from what will come out; lifts it, for all to see, halfway up; and has it off, and leans away from it himself. */
  dips: {
    drawn: { hips: { ahead: -0.03, down: 0.03, faces: 55 }, trunk: { bent: 1, turned: -4 }, head: { faces: 104, down: 0 }, front: foot(0.165), back: foot(-0.155), hand: hand(-108, 0.9, 0.05), holds: -98, other: hand(18, 1), bears: { ahead: 0.56, up: 0.32, tips: -66, out: 0.25, leans: -54 } },
    lands: { hips: { ahead: -0.04, down: 0.02, faces: 60 }, trunk: { bent: -10, turned: 8 }, head: { faces: 118, down: -6 }, front: foot(0.17), back: foot(-0.16), hand: hand(-112, 0.9, 0.05), holds: -100, other: hand(40, 1), bears: { ahead: 0.42, up: 0.5, tips: -40, out: 0.2, leans: -30 } },
    hangs: { trunk: { bent: -5 }, bears: { up: 0.04 } },
    ends: "nothing", face: "worry",
    waits: { pose: { hips: { ahead: 0.01, down: 0.03, faces: 48 }, trunk: { bent: 9, turned: -16 }, head: { faces: 104, down: 0 }, front: foot(0.17), back: foot(-0.14), hand: hand(-92, 0.92, 0.04), holds: -88, other: hand(-10, 1), bears: { ahead: 0.6, up: 0.06, tips: -92, out: 0.28, leans: -80 } }, open: 0, face: "worry" },
  },
  /** What calls the next one to him, and strikes nobody: the lid held up before him by its handle, and the flat of what is in his other hand against the rim of it. */
  gongs: {
    drawn: { hips: { ahead: -0.03, down: 0.02, faces: 34 }, trunk: { bent: -8, turned: -30 }, head: { faces: 24, down: -6 }, front: foot(0.15), back: foot(-0.15), hand: hand(112, 0.9), holds: 128, other: hand(10, 1), bears: { ahead: 1, up: 0.36, tips: -62, out: 0.26, leans: 0 } },
    lands: { hips: { ahead: 0.02, down: 0.04, faces: 28 }, trunk: { bent: 6, turned: -30 }, head: { faces: 24, down: -2 }, front: foot(0.16), back: foot(-0.15), hand: hand(44, 0.6, 0.1), holds: 6, other: hand(10, 1), bears: { ahead: 1, up: 0.3, tips: -72, out: 0.26, leans: 0 } },
    hangs: { trunk: { bent: -4 }, holds: 34, bears: { tips: -12 } },
    ends: "nothing", face: "roar",
  },
  /** A long rod with a little carved hand at its end, and a train over his other arm that stays out behind him: the hand is drawn back open, and has her by the collar and off his floor. Till then it is held out at her, as wide as it goes. */
  prods: {
    drawn: { hips: { ahead: -0.035, down: 0, faces: 60 }, trunk: { bent: -10, turned: -14 }, head: { faces: 42, down: 0 }, front: foot(0.1), back: foot(-0.03), hand: hand(-34, 0.66), holds: 9, other: hand(182, 0.93), grips: { hand: 0, other: 0.1 }, carved: -0.55 },
    lands: { hips: { ahead: 0.1, down: 0.1, faces: 50 }, trunk: { bent: 17, turned: 12 }, head: { faces: 34, down: 2 }, front: foot(0.27), back: foot(-0.03, 22), hand: hand(-12, 1), holds: -4, other: hand(168, 0.96), grips: { hand: 0, other: 0.35 }, carved: 0.95 },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 3 }, hand: { at: 4 }, holds: 5 },
    face: "cold",
    waits: { pose: { hips: { ahead: 0.02, down: 0.02, faces: 54 }, trunk: { bent: 7, turned: 6 }, head: { faces: 38, down: -4 }, front: foot(0.14), back: foot(-0.03), hand: hand(-20, 0.96), holds: 3, other: hand(176, 0.95), grips: { hand: 0, other: 0.1 }, carved: -0.55 }, open: 0 },
  },
  /** He calls for what is to come, and it comes down on her: the rod high over his head, finger on thumb; it snaps as he brings the rod down and holds it out at her. Till then he has it upright beside him. */
  snaps: {
    drawn: { hips: { ahead: -0.03, down: 0, faces: 60 }, trunk: { bent: -26, turned: -12 }, head: { faces: 50, down: -8 }, front: foot(0.1), back: foot(-0.03), hand: hand(56, 0.96), holds: 98, other: hand(182, 0.94), grips: { hand: 0, other: 0.2 }, carved: 1.15 },
    lands: { hips: { ahead: 0.06, down: 0.07, faces: 52 }, trunk: { bent: 12, turned: 10 }, head: { faces: 36, down: 2 }, front: foot(0.22), back: foot(-0.03, 18), hand: hand(-4, 1), holds: 1, other: hand(170, 0.96), grips: { hand: 0, other: 0.4 }, carved: 0.1 },
    hangs: { trunk: { bent: 4 }, holds: -4 },
    ends: "nothing", face: "cold",
    waits: { pose: { hips: { ahead: 0, down: 0, faces: 60 }, trunk: { bent: -18, turned: -6 }, head: { faces: 58, down: 8 }, front: foot(0.095), back: foot(-0.02), hand: hand(-20, 0.72), holds: 52, other: hand(181, 0.94), carved: 1.15 }, open: 0, easy: true },
  },
  /** He tips what hangs before him over on to her: the rod up at it, its hand open under the edge, and down with it in one sweep, out of a step. Till then he has it up there and looks along it. */
  tips: {
    drawn: { hips: { ahead: -0.03, down: 0, faces: 60 }, trunk: { bent: -20, turned: -12 }, head: { faces: 50, down: -14 }, front: foot(0.1), back: foot(-0.03), hand: hand(44, 0.95), holds: 66, other: hand(182, 0.93), grips: { hand: 0, other: 0.1 }, carved: -0.4 },
    lands: { hips: { ahead: 0.08, down: 0.1, faces: 50 }, trunk: { bent: 20, turned: 12 }, head: { faces: 34, down: 6 }, front: foot(0.24), back: foot(-0.03, 22), hand: hand(-16, 1), holds: -5, other: hand(166, 0.96), grips: { hand: 0, other: 0.35 }, carved: 0.5 },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 4 }, holds: -4 },
    face: "cold",
    waits: { pose: { hips: { ahead: -0.01, down: 0, faces: 58 }, trunk: { bent: -13, turned: -4 }, head: { faces: 46, down: -8 }, front: foot(0.12), back: foot(-0.03), hand: hand(18, 0.95), holds: 40, other: hand(179, 0.94), grips: { hand: 0, other: 0.1 }, carved: -0.4 }, open: 0, easy: true },
  },
  /** He lets go of what he has on a chain up there: the rod straight up with its hand shut on it, a tug, and out at her with the fingers wide. Till then he has it by the chain. */
  drops: {
    drawn: { hips: { ahead: 0, down: 0, faces: 60 }, trunk: { bent: -24, turned: -8 }, head: { faces: 54, down: -10 }, front: foot(0.095), back: foot(-0.02), hand: hand(38, 0.96), holds: 86, other: hand(182, 0.94), grips: { hand: 0, other: 0.1 }, carved: 1.05 },
    lands: { hips: { ahead: 0.05, down: 0.05, faces: 54 }, trunk: { bent: 8, turned: 8 }, head: { faces: 38, down: 0 }, front: foot(0.2), back: foot(-0.03, 14), hand: hand(-8, 1), holds: 4, other: hand(172, 0.95), grips: { hand: 0, other: 0.35 }, carved: -0.55 },
    hangs: { trunk: { bent: 3 }, holds: -3 },
    face: "cold",
    waits: { pose: { hips: { ahead: 0, down: 0, faces: 60 }, trunk: { bent: -17, turned: -5 }, head: { faces: 52, down: -6 }, front: foot(0.095), back: foot(-0.02), hand: hand(14, 0.86), holds: 74, other: hand(181, 0.94), carved: 1.05 }, open: 0, easy: true },
  },
  /** A quill as long as he is, by the middle of it, level as a lance is, its feather back under his arm: he has it so till then, his eye along it, and it is one short stab out of a long step. */
  stars: {
    drawn: { hips: { ahead: -0.07, down: 0.05, faces: 54 }, trunk: { bent: -6, turned: -20 }, head: { faces: 30, down: 2 }, front: foot(0.12), back: foot(-0.18), hand: hand(-16, 0.5), holds: -2, other: HIP },
    lands: { hips: { ahead: 0.1, down: 0.12, faces: 46 }, trunk: { bent: 38, turned: 24 }, head: { faces: 22, down: -4 }, front: foot(0.27), back: foot(0, 30), hand: hand(-6, 1), holds: -6, other: HIP },
    hangs: { hips: { ahead: 0.02, down: 0.02 }, trunk: { bent: 4 }, hand: { out: 0.05 } },
    face: "sour",
    waits: { pose: { hips: { ahead: -0.03, down: 0.02, faces: 58 }, trunk: { bent: -3, turned: -10 }, head: { faces: 32, down: 4 }, front: foot(0.14), back: foot(-0.14), hand: hand(-20, 0.62), holds: 0, other: HIP }, open: 0, face: "sour" },
  },
  /** The same from where he stands, as one strikes out a word: its nib low before him till then, clear of his own feet, back past those, and up through whatever she has said to the end of his arm, so that what is on it flies off at her. */
  cut: {
    drawn: { hips: { ahead: -0.05, down: 0.01, faces: 58 }, trunk: { bent: -8, turned: -20 }, head: { faces: 34, down: 0 }, front: foot(0.13), back: foot(-0.14), hand: hand(-4, 0.72), holds: -142, other: HIP },
    lands: { hips: { ahead: 0.05, down: 0.04, faces: 50 }, trunk: { bent: 20, turned: 18 }, head: { faces: 26, down: -4 }, front: foot(0.2), back: foot(0, 20), hand: hand(8, 1), holds: 4, other: HIP },
    hangs: { trunk: { bent: 3 }, hand: { at: 8 }, holds: 22 },
    looses: true, face: "sour",
    waits: { pose: { hips: { ahead: -0.03, down: 0.01, faces: 60 }, trunk: { bent: -5, turned: -12 }, head: { faces: 34, down: 0 }, front: foot(0.11), back: foot(-0.12), hand: hand(-6, 0.9), holds: -66, other: HIP }, open: 0 },
  },
  /** Its nib up before his eyes, and his thumb to that: he has it up till then, and looks for what is wrong with it. */
  sharpen: {
    drawn: { hips: { ahead: 0, down: 0.01, faces: 60 }, trunk: { bent: -3, turned: -8 }, head: { faces: 42, down: 0 }, front: foot(0.1), back: foot(-0.1), hand: hand(-26, 0.66), holds: 74, other: hand(-10, 0.5) },
    lands: { hips: { ahead: 0, down: 0.02, faces: 62 }, trunk: { bent: 5, turned: -24 }, head: { faces: 36, down: -4 }, front: foot(0.1), back: foot(-0.1), hand: hand(-42, 0.62), holds: 80, other: hand(46, 1) },
    hangs: { head: { down: 6 }, other: { at: 8 } },
    ends: "nothing", frees: true, face: "blink",
    waits: { pose: { hips: { ahead: -0.01, down: 0, faces: 62 }, trunk: { bent: -5, turned: 0 }, head: { faces: 44, down: -10 }, front: foot(0.08), back: foot(-0.09), hand: hand(-14, 0.84), holds: 88, other: HIP }, open: 0 },
  },
  /** Something thrown: the arm far behind, and the whole of him over his front foot after it. */
  throw: {
    drawn: { hips: { ahead: -0.13, down: 0.05, faces: 58 }, trunk: { bent: -24, turned: -36 }, head: { faces: 22, down: -8 }, front: foot(0.2, 0, 0.06), back: foot(-0.14), hand: hand(152, 1.05), holds: 160, other: hand(24, 1) },
    lands: { hips: { ahead: 0.14, down: 0.03, faces: 26 }, trunk: { bent: 32, turned: 44 }, head: { faces: 16, down: -10 }, front: foot(0.18), back: foot(-0.16, 62), hand: hand(12, 1.1), holds: 0, other: hand(-160, 0.8, 0.05) },
    hangs: { hips: { ahead: 0.03, down: 0.03 }, trunk: { bent: 14, turned: 6 }, hand: { at: -48 }, holds: -50 },
    ends: "nothing",
  },
  /** Levelled at his eye, on both feet, and knocked back by it. */
  shot: {
    drawn: { hips: { ahead: -0.03, down: 0.03, faces: 62 }, trunk: { bent: 2, turned: -8 }, head: { faces: 10, down: 8 }, front: foot(0.16), back: foot(-0.16), hand: hand(-34, 0.8), holds: -30, other: hand(-20, 0.85) },
    lands: { hips: { ahead: 0, down: 0.05, faces: 62 }, trunk: { bent: 6, turned: 0 }, head: { faces: 6, down: 10 }, front: foot(0.18), back: foot(-0.18), hand: hand(5, 1), holds: 0, other: hand(2, 0.95) },
    hangs: { hips: { ahead: -0.05 }, trunk: { bent: -13 }, hand: { at: 4, out: -0.12 }, head: { down: -6 } },
    ends: "nothing",
  },
  /** His boot, his weight back over the leg he stands on. */
  kick: {
    drawn: { hips: { ahead: -0.02, down: 0.02, faces: 44 }, trunk: { bent: 10, turned: -10 }, head: { faces: 20, down: 4 }, front: foot(0.02, 10, 0.17), back: foot(-0.06), hand: hand(-60, 0.8), holds: -40, other: hand(-30, 0.75) },
    lands: { hips: { ahead: 0.12, down: 0.03, faces: 22 }, trunk: { bent: -24, turned: 8 }, head: { faces: 12, down: 12 }, front: foot(0.52, -62, 0.36), back: foot(0), hand: hand(-150, 0.85, 0.08), holds: -140, other: hand(8, 0.8, 0.08) },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: -5 } },
    ends: "foot", frees: true,
  },
  /** The same with what he carries left lying on his shoulder. */
  hoof: {
    drawn: { hips: { ahead: -0.03, down: 0.02, faces: 46 }, trunk: { bent: 4, turned: -8 }, head: { faces: 22, down: 4 }, front: foot(0.02, 10, 0.17), back: foot(-0.06), hand: hand(-16, 0.4), holds: 160, other: hand(-60, 0.36) },
    lands: { hips: { ahead: 0.1, down: 0.03, faces: 26 }, trunk: { bent: -20, turned: 8 }, head: { faces: 14, down: 12 }, front: foot(0.52, -62, 0.36), back: foot(0), hand: hand(0, 0.46), holds: 168, other: hand(-34, 0.5, 0.04) },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: -4 } },
    ends: "foot", frees: true,
  },
  /** The same with both hands on what he carries, held up before him out of the way of his leg: a thing too broad to lie on a shoulder. */
  boot: {
    drawn: { hips: { ahead: -0.04, down: 0.03, faces: 46 }, trunk: { bent: 4, turned: -6 }, head: { faces: 24, down: 4 }, front: foot(0.04, 8, 0.13), back: foot(-0.07), hand: hand(14, 0.72), holds: 66, other: hand(-20, 0.7) },
    lands: { hips: { ahead: 0.1, down: 0.04, faces: 30 }, trunk: { bent: -13, turned: 6 }, head: { faces: 18, down: 10 }, front: foot(0.5, -54, 0.27), back: foot(0), hand: hand(34, 0.82), holds: 82, other: hand(0, 0.8) },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: -3 }, holds: 4 },
    ends: "foot", jaws: { drawn: 0, lands: 34 },
  },
  /** The same by one who has a thing as long as himself before him: his arm goes back with it, and it trails behind him, so that nothing of it is between his boot and whom he kicks. */
  shoos: {
    drawn: { hips: { ahead: -0.04, down: 0.03, faces: 50 }, trunk: { bent: 2, turned: -8 }, head: { faces: 28, down: 4 }, front: foot(0.04, 8, 0.13), back: foot(-0.07), hand: hand(-96, 0.82, 0.1), holds: -148, other: HIP },
    lands: { hips: { ahead: 0.1, down: 0.04, faces: 34 }, trunk: { bent: -14, turned: 4 }, head: { faces: 22, down: 8 }, front: foot(0.5, -54, 0.27), back: foot(0), hand: hand(-146, 0.8, 0.12), holds: -160, other: HIP },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: -3 }, holds: -4 },
    ends: "foot", face: "sour",
  },
  /** The same by one too heavy to lean back from it: low, all of him upright over the leg he stands on. */
  stomp: {
    drawn: { hips: { ahead: -0.04, down: 0.03, faces: 48 }, trunk: { bent: 6, turned: -10 }, head: { faces: 26, down: 6 }, front: foot(0.06, 8, 0.15), back: foot(-0.08), hand: hand(-30, 0.95), holds: -10, other: hand(-50, 0.85, 0.06) },
    lands: { hips: { ahead: 0.09, down: 0.04, faces: 34 }, trunk: { bent: -9, turned: 12 }, head: { faces: 22, down: 10 }, front: foot(0.46, -38, 0.25), back: foot(0), hand: hand(14, 1), holds: 24, other: hand(-108, 0.9, 0.06) },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: -3 } },
    ends: "foot", frees: true, drags: 0.6,
  },
  /** The same by one with a long blade in one hand: it trails low behind him, out of the way of his leg, and what his other hand has goes back out of it. */
  tread: {
    drawn: { hips: { ahead: -0.04, down: 0.03, faces: 48 }, trunk: { bent: 4, turned: -12 }, head: { faces: 26, down: 6 }, front: foot(0.06, 8, 0.15), back: foot(-0.08), hand: hand(-112, 0.9, 0.12), holds: -122, other: hand(-20, 0.7) },
    lands: { hips: { ahead: 0.09, down: 0.04, faces: 34 }, trunk: { bent: -9, turned: -6 }, head: { faces: 22, down: 10 }, front: foot(0.46, -38, 0.25), back: foot(0), hand: hand(-132, 0.92, 0.12), holds: -142, other: hand(4, 0.72, 0.08) },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: -3 }, hand: { at: -6 } },
    ends: "foot", frees: true, drags: 0.6,
  },
  /** The same by one with short stiff legs and a hammer that stands before them: he has it up and out of the way, and his boot stays low. */
  tramps: {
    drawn: { hips: { ahead: -0.03, down: 0.05, faces: 54 }, trunk: { bent: 4, turned: 0 }, head: { faces: 40, down: 0 }, front: foot(0.05, 8, 0.05), back: foot(-0.08), hand: hand(40, 0.95), holds: 116, other: hand(-112, 0.9, 0.04) },
    lands: { hips: { ahead: 0.07, down: 0.05, faces: 44 }, trunk: { bent: -8, turned: 0 }, head: { faces: 36, down: 0 }, front: foot(0.32, -26, 0.09), back: foot(0), hand: hand(62, 1), holds: 124, other: hand(-120, 0.9, 0.06) },
    hangs: { hips: { ahead: 0.02 }, trunk: { bent: -2 } },
    ends: "foot", frees: true, drags: 0.6,
  },
  /** Fingers in his mouth, his chest out behind them, the other arm out at her. */
  whistle: {
    drawn: { hips: { ahead: 0, down: 0.03, faces: 40 }, trunk: { bent: 14, turned: 0 }, head: { faces: 22, down: 16 }, front: foot(0.08), back: foot(-0.08), hand: hand(-80, 0.95), holds: -80, other: hand(-10, 0.5) },
    lands: { hips: { ahead: 0.05, down: -0.01, faces: 22 }, trunk: { bent: -17, turned: -10 }, head: { faces: 14, down: -14 }, front: foot(0.1, 14), back: foot(-0.08, 14), hand: hand(-142, 1, 0.08), holds: -142, other: hand(38, 0.44) },
    hangs: { trunk: { bent: -5 }, head: { down: -6 } },
    ends: "nothing", frees: true,
  },
  /** An arm straight up, for others: he himself stands where he is. */
  order: {
    drawn: { hips: { ahead: -0.02, down: 0.03, faces: 48 }, trunk: { bent: 8, turned: 8 }, head: { faces: 30, down: 8 }, front: foot(0.08), back: foot(-0.08), hand: hand(-84, 0.95), holds: -80, other: hand(-60, 0.7) },
    lands: { hips: { ahead: 0.02, down: -0.01, faces: 52 }, trunk: { bent: -6, turned: -12 }, head: { faces: 24, down: -8 }, front: foot(0.1), back: foot(-0.08), hand: hand(-96, 0.95), holds: -90, other: hand(84, 1.1) },
    hangs: { other: { at: 6 }, trunk: { bent: -2 } },
    ends: "nothing", frees: true,
  },
  /** The same for hands that never leave what they hold: he turns to those behind him, and has it up over his head and on past it, the way they are to go. */
  rally: {
    drawn: { hips: { ahead: 0.02, down: 0.04, faces: 82 }, trunk: { bent: -4, turned: -14 }, head: { faces: 128, down: 2 }, front: foot(0.09), back: foot(-0.12), hand: hand(-52, 0.7), holds: 118, other: hand(-60, 0.7) },
    lands: { hips: { ahead: -0.01, down: -0.01, faces: 76 }, trunk: { bent: -9, turned: 8 }, head: { faces: 122, down: -10 }, front: foot(0.15), back: foot(-0.13), hand: hand(74, 1.2), holds: 62, other: hand(40, 0.9) },
    hangs: { hips: { faces: -26 }, trunk: { bent: 6, turned: 10 }, head: { faces: -96, down: 6 }, hand: { at: -34 }, holds: -48 },
    ends: "nothing",
  },
  /** He has others do it: his trumpet at his mouth, he shouts to those behind him while his other arm sends them all at whoever it is. Till then he has it up beside him, his finger and his face on her. */
  sends: {
    drawn: { hips: { ahead: 0.01, down: 0.02, faces: 70 }, trunk: { bent: -2, turned: 10 }, head: { faces: 74, down: 2 }, front: foot(0.17), back: foot(-0.16), hand: hand(128, 0.42), holds: 160, other: hand(44, 0.6), grips: { hand: 0, other: 0 } },
    lands: { hips: { ahead: 0.03, down: 0.03, faces: 66 }, trunk: { bent: 3, turned: -8 }, head: { faces: 104, down: -6 }, front: foot(0.2), back: foot(-0.16), hand: hand(118, 0.42), holds: 160, other: hand(2, 1.1), grips: { hand: 0, other: 0 } },
    hangs: { trunk: { bent: 4 }, other: { at: -5 }, hips: { ahead: 0.01 } },
    ends: "nothing", frees: true, face: "shout",
    waits: { pose: { hips: { ahead: 0, down: 0.01, faces: 68 }, trunk: { bent: -3, turned: 0 }, head: { faces: 46, down: -3 }, front: foot(0.17), back: foot(-0.16), hand: hand(172, 0.5, 0.1), holds: 128, other: hand(-2, 0.95), grips: { hand: 0, other: 0 } }, open: 0, easy: true },
  },
  /** He has a gun do it: his arm is up as high as it goes till then, and comes down on whoever it is as it is off. */
  fires: {
    drawn: { hips: { ahead: -0.02, down: 0, faces: 62 }, trunk: { bent: -9, turned: 4 }, head: { faces: 34, down: -4 }, front: foot(0.16), back: foot(-0.16), hand: hand(-118, 0.95, 0.1), holds: -96, other: hand(104, 1.05), grips: { hand: 0, other: 0 } },
    lands: { hips: { ahead: 0.05, down: 0.05, faces: 56 }, trunk: { bent: 14, turned: -10 }, head: { faces: 26, down: -8 }, front: foot(0.22), back: foot(-0.16, 12), hand: hand(-150, 0.95, 0.12), holds: -128, other: hand(-3, 1.1), grips: { hand: 0, other: 0 } },
    hangs: { hips: { ahead: 0.01, down: 0.01 }, trunk: { bent: 4 }, other: { at: -7 } },
    ends: "nothing", frees: true, face: "shout",
    waits: { pose: { hips: { ahead: -0.01, down: 0, faces: 64 }, trunk: { bent: -5, turned: 2 }, head: { faces: 36, down: -2 }, front: foot(0.16), back: foot(-0.16), hand: hand(-112, 0.95, 0.1), holds: -90, other: hand(84, 1.05), grips: { hand: 0, other: 0 } }, open: 0, easy: true },
  },
  /** He blows at her from where he stands: his trumpet up at his mouth and round to her, all of him behind it. */
  blares: {
    drawn: { hips: { ahead: -0.04, down: 0.03, faces: 62 }, trunk: { bent: -8, turned: 2 }, head: { faces: 40, down: -8 }, front: foot(0.18), back: foot(-0.18), hand: hand(70, 0.4), holds: 60, other: hand(-60, 0.6), grips: { hand: 0, other: 0 } },
    lands: { hips: { ahead: 0.06, down: 0.05, faces: 40 }, trunk: { bent: 12, turned: 14 }, head: { faces: 24, down: 2 }, front: foot(0.22), back: foot(-0.2, 14), hand: hand(38, 0.42), holds: -4, other: hand(-70, 0.6), grips: { hand: 0, other: 0 } },
    hangs: { hips: { ahead: 0.01 }, trunk: { bent: 2 }, hand: { at: 3 } },
    frees: true, face: "shout",
  },
  /** One too heavy to go down on his knees behind it: where he stands, his head drawn in and what he has before it. */
  hunch: {
    drawn: { hips: { ahead: 0, down: 0.01, faces: 46 }, trunk: { bent: -4, turned: 0 }, head: { faces: 26, down: 0 }, front: foot(0.11), back: foot(-0.13), hand: hand(-50, 0.8), holds: 0, other: hand(-50, 0.8) },
    lands: { hips: { ahead: -0.03, down: 0.05, faces: 40 }, trunk: { bent: 20, turned: 6 }, head: { faces: 24, down: 18 }, front: foot(0.14), back: foot(-0.14), hand: hand(16, 0.95), holds: 20, other: hand(-8, 0.75) },
    hangs: { hips: { down: 0.01 }, head: { down: 4 } },
    ends: "nothing",
  },
  /** Down behind what he has, both arms before his face. */
  guard: {
    drawn: { hips: { ahead: 0.02, down: 0.01, faces: 44 }, trunk: { bent: -4, turned: 0 }, head: { faces: 26, down: 0 }, front: foot(0.1), back: foot(-0.14), hand: hand(-50, 0.7), holds: 20, other: hand(-40, 0.7) },
    lands: { hips: { ahead: -0.05, down: 0.13, faces: 34 }, trunk: { bent: 22, turned: 0 }, head: { faces: 18, down: 16 }, front: foot(0.16), back: foot(-0.2, 18), hand: hand(20, 0.62), holds: 84, other: hand(38, 0.62) },
    hangs: { hips: { down: 0.02 }, head: { down: 6 } },
    ends: "nothing",
  },
} as const satisfies Readonly<Record<string, Blow>>;
export type BlowBy = keyof typeof BLOWS;

/** The stage bends him less by a small blow already (director.ts `bentAt`), so what it says is raised by this power: the smallest blow is still seen on one who stands as still as an Attendant. */
export const SEEN = 0.6;
