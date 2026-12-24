// The Beast's motions (acts.ts names one for each card): each is three stances, the wind-up, the blow and what it settles
// into, and how he gets there. hero.ts plays them: it walks him there, brings him into the blow on its frame, and home.
//
// A stance is drawn with what he acts on to his right; hero.ts mirrors it where that is on his left. Turns are in
// radians, hands in his build's units from the middle of his suit (a hundred is his height: his shoulders at 23, 9, his
// mouth at 0, 22, 28, his eyes at 0, 37, 28, his feet at -40); what he holds is turned in the picture, not on his body.

import type { Stand } from "./acts.ts";
import type { FlyName } from "./flies.ts";
import { WALKS_FAR, WALKS_OFF } from "../room-door.ts";

export type Spot = readonly [x: number, y: number, z: number];

export type Stance = {
  /** How far he is turned from facing us toward what he acts on. */
  readonly yaw: number;
  /** His body: tipped sideways (back is positive), bent forward, twisted at the waist. */
  readonly lean: number;
  readonly bow: number;
  readonly twist: number;
  /** His head: down is positive, turned toward it, tipped back. */
  readonly nod: number;
  readonly turn: number;
  readonly tilt: number;
  /** His mouth, 0 shut to 1 wide open, and his eyes, 0 shut, 1 as they are. */
  readonly jaw: number;
  readonly eyes: number;
  /** Down into his knees (0 to 1; below 0 he stretches up), and off the floor, in his heights. */
  readonly crouch: number;
  readonly up: number;
  /** The whole of him turned over about his middle: sideways, and toward us. */
  readonly roll: number;
  readonly pitch: number;
  /** His hands, and how far their fingers curl forward. */
  readonly near: Spot;
  readonly far: Spot;
  readonly curl: number;
  /** His feet: swung forward, and lifted. `near` is the side of what he acts on. */
  readonly stepNear: number;
  readonly stepFar: number;
  readonly liftNear: number;
  readonly liftFar: number;
  /** How wide he stands. */
  readonly wide: number;
  /** How what he holds is turned, in the picture: toward us, about its upright, and in the picture's plane. */
  readonly held: Spot;
};

export const READY: Stance = {
  yaw: 0.55, lean: 0, bow: 0.04, twist: 0, nod: 0, turn: 0, tilt: 0, jaw: 0.1, eyes: 1, crouch: 0, up: 0, roll: 0, pitch: 0,
  near: [38, -8, 24], far: [-36, -8, 20], curl: 0.4, stepNear: 0, stepFar: 0, liftNear: 0, liftFar: 0, wide: 0, held: [0, 0, 0],
};
const st = (over: Partial<Stance>): Stance => ({ ...READY, ...over });

/** What a motion may do of its own on top of its stances: `t` through the act, `k` into the blow, `o` after it. */
export type Moment = {
  readonly t: number;
  /** 0 as he winds up, 1 on the blow's own frame. */
  readonly k: number;
  /** 0 on the blow, 1 when he is home again. */
  readonly o: number;
  /** The blows landed, and whether they are all in. */
  readonly landed: number;
};
export type Loose = { -readonly [K in keyof Stance]: Stance[K] extends Spot ? [number, number, number] : number };

/** What he holds leaves his hand on the blow: thrown to where he aims, left standing where the blow put it, or let fall. */
export type Lets = "throws" | "leaves" | "drops";

export type Motion = {
  /** How he goes: at a run, in one leap, on tiptoe. */
  readonly go: "run" | "leap" | "creep";
  readonly stand: Stand;
  readonly fly: FlyName;
  readonly wind: Stance;
  readonly hit: Stance;
  readonly hold: Stance;
  /** The hand what he holds is in: his near one, his far one, or both, or it is worn on his head. */
  readonly grip: "near" | "far" | "both" | "head";
  readonly lets?: Lets;
  /** Whether he passes in front of the row (his kindnesses) and not behind it. */
  readonly front?: boolean;
  /** Whether he stays as it leaves him, and never goes home from it. */
  readonly lies?: boolean;
  /** He walks out of the picture to his left and does not come back: how far he is by `t`, in his heights. */
  readonly off?: (t: number) => number;
  /** Whether his face is to the lens, however his body is turned; its nod and its tilt stay. */
  readonly lens?: boolean;
  /** How much further to the right he stands than his place (places.ts), in his heights. */
  readonly by?: number;
  readonly more?: (s: Loose, m: Moment) => void;
};

const { sin, cos, PI, abs, max } = Math;

/** His head and his eyes on the open door across the yard, his arms down (`walksOff`). */
const LOOKS = st({ yaw: 0.75, lean: 0.03, nod: -0.1, turn: 0.25, jaw: 0.05, eyes: 1.15, near: [34, -26, 16], far: [-34, -26, 14], curl: 0.5 });

/** Turned to his camera on the floor at his left, his thumb up to it, beside his face and never before it (`thumb`). */
const PROUD = st({ yaw: -0.42, lean: -0.05, bow: -0.1, nod: -0.06, tilt: -0.1, jaw: 0.75, eyes: 1.12, crouch: -0.12, near: [43, -3, 20], far: [-38, -12, 12], curl: 1.5, wide: 0.3 });
// An ordinary fight won (2026-12-23, as asked): what he does into the lens, by what the fight was (../last-door.ts `wonAct`).
/** His arm on the cage's top rail and his feet crossed (`leans`). */
const EASY = st({ yaw: 0.1, lean: -0.17, tilt: 0.16, jaw: 0.8, eyes: 1.1, crouch: -0.05, near: [44, 17, 12], far: [-33, -13, 16], curl: 1.2, stepFar: 0.34 });
/** A finger over his shoulder at who is in the cell beside him (`over_there`). */
const THERE = st({ yaw: -0.2, lean: 0.08, bow: -0.06, nod: 0.04, tilt: 0.2, jaw: 0.85, eyes: 1.15, near: [36, 15, 20], far: [-35, -12, 16], curl: 1.5, wide: 0.2, held: [0, 0, -1.8] });
/** Bent a little, his cloth to his brow (`wipes`). */
const PHEW = st({ yaw: 0.05, lean: 0.1, bow: 0.02, nod: -0.05, tilt: -0.16, jaw: 0.5, eyes: 0.55, crouch: 0.3, near: [34, -20, 24], far: [-29, 47, 20], curl: 0.9, wide: 0.3, held: [0, 0, 0.35] });
/** On his toes, a flat hand as high as he goes (`so_tall`). */
const TALL = st({ yaw: 0.1, lean: 0.04, bow: -0.12, tilt: 0.1, jaw: 0.95, eyes: 1.4, crouch: -0.4, near: [45, 49, 12], far: [-32, -14, 14], curl: 1.5, wide: 0.12 });
/** As many fingers up as he shut in (`counts`). */
const MANY = st({ yaw: -0.08, lean: 0.06, bow: -0.06, tilt: 0.14, jaw: 0.85, eyes: 1.2, near: [45, 17, 20], far: [-35, -12, 16], curl: 1.5, wide: 0.25 });
/** He flat on his back, his arms out over his head (`falls`), and how far into the move he lands. */
const FLAT = st({ yaw: 0.95, lean: 0.06, bow: -0.08, nod: -0.12, tilt: 0.1, near: [40, 30, 6], far: [-40, 26, 4], curl: 0, wide: 0.35 });
export const LANDS = 0.19;

/** The one hop as he is there with it. */
const hopOf = (m: Moment): number => { const u = (m.t - 0.15) / 0.18; return u > 0 && u < 1 ? sin(u * PI) : 0; };

export type MotionName =
  | "pounce" | "shout" | "wave" | "pop" | "gift" | "bars" | "duck" | "selfie" | "tiptoe" | "weld"
  | "hug" | "slam" | "point" | "stomp" | "read" | "lights" | "dance" | "bang" | "hush" | "dare" | "chase" | "falls" | "thumb" | "rears"
  | "nose" | "haul" | "whirl"
  | "leans" | "over_there" | "wipes" | "so_tall" | "counts" | "walksOff";

export const MOTIONS: Readonly<Record<MotionName, Motion>> = {
  // Pounce, bars, duck and weld are the second hand's (Codex, 2026-12-22), kept as the better of two of each.
  // Jumps out at it: small behind it, then all of him at once, claws up and mouth open.
  pounce: {
    go: "run", stand: "behind", fly: "bang", grip: "near",
    wind: st({ yaw: 0.28, crouch: 1.05, bow: 0.5, nod: 0.38, jaw: 0, eyes: 0.25, near: [22, -14, 34], far: [-22, -18, 31], curl: 1, stepNear: 0.22, stepFar: -0.2, wide: 0.05 }),
    hit: st({ yaw: 0.5, crouch: -0.18, up: 0.11, lean: -0.28, bow: -0.02, nod: -0.23, jaw: 1, eyes: 1.42, near: [38, 40, 20], far: [-38, 43, 14], curl: 0.78, stepNear: 0.42, stepFar: -0.42, wide: 0.38 }),
    hold: st({ yaw: 0.58, crouch: 0.06, lean: -0.16, bow: 0.12, nod: -0.08, jaw: 0.9, eyes: 1.28, near: [37, 34, 29], far: [-36, 37, 23], curl: 0.95, stepNear: 0.34, stepFar: -0.33, wide: 0.34 }),
    more: (s, m) => {
      if (m.o > 0) {
        const ring = sin(m.o * 38) * max(0, 1 - 2.2 * m.o);
        for (const h of [s.near, s.far]) h[1] += 4 * ring;
        s.lean += 0.025 * ring;
      }
    },
  },
  // Shouts at it down what he holds, his whole body behind the word.
  shout: {
    go: "run", stand: "end", fly: "voice", grip: "near",
    wind: st({ yaw: 0.7, lean: 0.34, bow: -0.16, nod: -0.3, jaw: 0.2, crouch: 0.25, near: [22, 26, 34], far: [-40, 4, -8], stepNear: 0.25, held: [0, 0, 0.35] }),
    hit: st({ yaw: 0.95, lean: -0.22, bow: 0.2, nod: -0.04, jaw: 1, eyes: 0.5, near: [18, 29, 44], far: [-44, 10, -14], curl: 0.8, stepNear: 0.5, stepFar: -0.45, wide: 0.2, held: [0, 0, 0] }),
    hold: st({ yaw: 0.95, lean: -0.16, bow: 0.22, jaw: 0.9, eyes: 0.6, near: [18, 29, 44], far: [-44, 6, -14], curl: 0.8, stepNear: 0.45, stepFar: -0.4, wide: 0.2, held: [0, 0, 0.03] }),
    more: (s, m) => { if (m.o > 0 && m.o < 0.5) { s.lean += 0.02 * sin(m.o * 150); s.held[2] += 0.05 * sin(m.o * 170); } },
  },
  // Both arms over his head, side to side, jumping: everybody can see him.
  wave: {
    go: "leap", stand: "home", fly: "stars", grip: "near",
    wind: st({ yaw: 0.3, crouch: 0.8, bow: 0.2, jaw: 0.3, near: [40, -22, 14], far: [-40, -22, 14] }),
    hit: st({ yaw: 0.25, crouch: -0.3, up: 0.12, jaw: 0.9, eyes: 1.15, nod: -0.16, near: [38, 40, 14], far: [-38, 40, 14], curl: 0, stepNear: 0.2, stepFar: 0.2, wide: 0.5, held: [0, 0, -0.3] }),
    hold: st({ yaw: 0.25, jaw: 0.8, nod: -0.08, near: [38, 40, 14], far: [-38, 40, 14], curl: 0, wide: 0.25, held: [0, 0, 0] }),
    more: (s, m) => {
      const w = m.o > 0 ? sin(m.o * PI * 5) * max(0, 1 - 1.3 * m.o) : 0;
      s.lean += 0.24 * w; s.near[0] += 10 * w; s.far[0] += 10 * w; s.held[2] -= 0.5 * w; s.up += 0.05 * abs(w);
    },
  },
  // Holds it out, winces, and it goes off.
  pop: {
    go: "run", stand: "behind", fly: "confetti", grip: "both",
    wind: st({ yaw: 0.6, lean: 0.16, crouch: 0.4, turn: -0.5, eyes: 0.3, jaw: 0, near: [30, 4, 38], far: [8, 0, 42], stepNear: 0.2, held: [0, 0, 0.15] }),
    hit: st({ yaw: 0.6, lean: 0.36, bow: -0.14, turn: 0.1, jaw: 1, eyes: 1.4, up: 0.06, near: [44, 22, 30], far: [20, 4, 40], stepNear: 0.6, stepFar: -0.2, liftNear: 5, wide: 0.2, held: [0, 0, 0.45] }),
    hold: st({ yaw: 0.5, lean: 0.2, jaw: 0.8, eyes: 1.2, near: [44, 26, 26], far: [16, 8, 40], wide: 0.25, held: [0, 0, 0.6] }),
  },
  // Hands it over: from behind his back, and out to them with a bow.
  gift: {
    go: "run", stand: "front", fly: "stars", grip: "both", lets: "throws", front: true,
    wind: st({ yaw: 0.6, lean: 0.3, twist: -0.5, crouch: 0.35, jaw: 0.3, near: [4, -8, 38], far: [-22, -12, 34], stepNear: 0.2 }),
    hit: st({ yaw: 0.75, lean: -0.3, bow: 0.3, twist: 0.35, jaw: 0.7, near: [36, 16, 34], far: [14, 12, 44], curl: 0, stepNear: 0.6, stepFar: -0.4, wide: 0.15 }),
    hold: st({ yaw: 0.45, lean: -0.06, bow: 0.24, jaw: 0.6, near: [46, 6, 22], far: [-44, 6, 22], curl: -0.4, wide: 0.2 }),
  },
  // Swings it up over his shoulder and slams it onto the cage.
  bars: {
    go: "run", stand: "cage", fly: "sparks", grip: "both", lets: "leaves",
    wind: st({ yaw: 0.5, lean: 0.34, bow: -0.16, crouch: -0.08, nod: -0.24, jaw: 0.18, near: [18, 48, 29], far: [-24, 42, 23], stepNear: 0.5, liftNear: 7, held: [0, 0, 0.72] }),
    hit: st({ yaw: 0.88, lean: -0.4, bow: 0.34, crouch: 0.42, nod: 0.2, jaw: 0.95, eyes: 0.48, near: [39, 3, 34], far: [13, -6, 43], stepNear: 0.56, stepFar: -0.58, wide: 0.28, held: [0, 0, -0.08] }),
    hold: st({ yaw: 0.72, lean: 0.04, bow: 0.08, crouch: 0.08, jaw: 0.48, eyes: 0.8, near: [31, -13, 34], far: [5, -16, 39], stepFar: -0.2, held: [0, 0, -0.02] }),
    more: (s, m) => {
      if (m.o > 0.3 && m.o < 0.68) {
        const w = abs(sin((m.o - 0.3) * PI * 5.4));
        s.near[0] -= 13 * w; s.far[0] += 13 * w; s.lean += 0.03 * w;
      }
    },
  },
  // Down behind his arm, eyes shut, small.
  duck: {
    go: "run", stand: "home", fly: "none", grip: "near",
    wind: st({ yaw: 0.5, crouch: -0.28, up: 0.04, eyes: 1.35, jaw: 0.58, near: [40, 28, 21], far: [-38, 28, 15], curl: 0.02 }),
    hit: st({ yaw: 0.66, crouch: 1.16, bow: 0.43, lean: 0.16, nod: 0.42, jaw: 0, eyes: 0.04, near: [28, 39, 47], far: [-30, 7, 29], curl: 0.38, wide: 0.4, held: [0, 0, 0.12] }),
    hold: st({ yaw: 0.58, crouch: 0.94, bow: 0.34, nod: 0.22, turn: 0.18, jaw: 0, eyes: 0.22, near: [25, 32, 44], far: [-29, 10, 29], curl: 0.5, wide: 0.38, held: [0, 0, 0.07] }),
    more: (s, m) => { if (m.o > 0 && m.o < 0.5) { s.twist += 0.05 * sin(m.o * 110); s.near[1] += 1.4 * sin(m.o * 58); } },
  },
  // Shoulder to shoulder with it, the camera out at arm's length, two fingers up.
  selfie: {
    go: "run", stand: "front", fly: "flash", grip: "far", front: true,
    wind: st({ yaw: -0.15, lean: 0.05, crouch: 0.1, jaw: 0.2, eyes: 0.8, near: [34, 0, 24], far: [-34, 20, 34], held: [0, 0.5, 0] }),
    hit: st({ yaw: -0.3, lean: -0.26, tilt: -0.3, jaw: 0.75, eyes: 1.25, near: [32, 42, 26], far: [-42, 36, 30], curl: 0, stepNear: 0.1, liftFar: 9, stepFar: -0.4, wide: 0.1, held: [0, 0.75, 0.1] }),
    hold: st({ yaw: -0.2, lean: -0.16, tilt: 0.26, jaw: 0.5, eyes: 1.1, near: [30, 40, 28], far: [-38, 30, 34], curl: 0, held: [0, 0.6, 0.05] }),
  },
  // Up behind it on his toes, a finger out, and one tap on the shoulder.
  tiptoe: {
    go: "creep", stand: "behind", fly: "tap", grip: "near",
    wind: st({ yaw: 0.7, lean: 0.12, crouch: 0.35, bow: 0.2, nod: -0.06, jaw: 0, eyes: 1.2, near: [22, 26, 36], far: [-22, 24, 34], curl: 1, liftFar: 8, stepFar: 0.3, held: [0, 0, 0.5] }),
    hit: st({ yaw: 0.9, lean: -0.34, crouch: 0.1, bow: 0.2, nod: 0.1, jaw: 0.35, eyes: 1.35, near: [14, 28, 42], far: [-16, 18, 40], curl: 0.2, stepFar: -0.7, liftFar: 8, held: [0, 0, -0.6] }),
    hold: st({ yaw: 0.6, lean: 0.14, bow: 0.1, nod: 0.06, jaw: 0, eyes: 0.45, near: [12, 18, 40], far: [-10, 17, 42], curl: 0.9, liftNear: 5, held: [0, 0, 0.6] }),
  },
  // Bent to the work, one hand steady on it, and it spits.
  weld: {
    go: "run", stand: "cage", fly: "sparks", grip: "near",
    wind: st({ yaw: 0.58, crouch: 0.1, bow: 0.14, lean: 0.28, nod: 0.02, jaw: 0.05, eyes: 1.05, near: [24, 22, 42], far: [-22, 4, 31], held: [0, 0, 0.68] }),
    hit: st({ yaw: 0.82, crouch: 0.3, bow: 0.38, lean: -0.14, nod: 0.2, jaw: 0.08, eyes: 0.42, near: [34, 13, 45], far: [4, 1, 43], stepNear: 0.36, stepFar: -0.32, wide: 0.24, held: [0, 0, -0.4] }),
    hold: st({ yaw: 0.8, crouch: 0.28, bow: 0.34, lean: -0.1, nod: 0.1, jaw: 0.22, eyes: 0.48, near: [33, 17, 43], far: [4, 5, 42], stepNear: 0.34, stepFar: -0.3, wide: 0.22, held: [0, 0, -0.35] }),
    more: (s, m) => { if (m.k >= 1 && m.o < 0.58) { s.near[1] += 3.5 * sin(m.o * 92); s.near[0] += 2.5 * cos(m.o * 128); s.lean += 0.02 * sin(m.o * 74); } },
  },
  // Arms wide, and round it.
  hug: {
    go: "run", stand: "front", fly: "hearts", grip: "far", front: true,
    wind: st({ yaw: 0.75, lean: 0.14, bow: -0.1, jaw: 0.6, eyes: 1.1, near: [40, 26, 22], far: [-40, 24, 26], curl: 0, stepNear: 0.3, wide: 0.15 }),
    hit: st({ yaw: 1.05, lean: -0.34, bow: 0.24, tilt: -0.32, jaw: 0.3, eyes: 0.08, near: [26, 12, 40], far: [10, -2, 46], curl: 1.1, liftFar: 12, stepFar: -0.8, up: 0.03 }),
    hold: st({ yaw: 1, lean: -0.28, bow: 0.22, tilt: -0.22, jaw: 0.4, eyes: 0.1, near: [26, 14, 40], far: [12, 2, 46], curl: 1.1, liftFar: 8, stepFar: -0.6 }),
    more: (s, m) => { if (m.o > 0 && m.o < 0.5) { const w = sin(m.o * PI * 6); s.lean += 0.07 * w; s.far[1] += 5 * w; } },
  },
  // His whole weight thrown at the door, shoulder first.
  slam: {
    go: "run", stand: "cage", fly: "bang", grip: "both", lets: "leaves",
    wind: st({ yaw: 0.8, lean: 0.5, twist: -0.3, crouch: 0.3, jaw: 0.3, near: [-6, 10, 40], far: [-34, 14, 24], stepNear: 0.7, liftNear: 9 }),
    hit: st({ yaw: 1.2, lean: -0.62, bow: 0.1, tilt: 0.2, crouch: 0.2, jaw: 0.6, eyes: 0.06, near: [30, 20, 34], far: [22, 4, 42], stepNear: 0.2, stepFar: -0.95, wide: 0.1 }),
    hold: st({ yaw: 1.1, lean: -0.5, bow: 0.1, crouch: 0.35, jaw: 0.8, eyes: 0.5, near: [30, 14, 34], far: [22, 0, 42], stepNear: 0.25, stepFar: -0.9, wide: 0.1 }),
    more: (s, m) => { if (m.o > 0.1 && m.o < 0.5) s.stepFar += 0.25 * sin(m.o * 60); },
  },
  // One arm all the way out: that one.
  point: {
    go: "run", stand: "front", fly: "beam", grip: "near",
    wind: st({ yaw: 0.5, lean: 0.28, twist: -0.3, jaw: 0, eyes: 0.6, near: [4, 34, 36], far: [-34, -14, 10], stepNear: 0.35, liftNear: 5, held: [0, 0, 0.9] }),
    hit: st({ yaw: 0.9, lean: -0.2, twist: 0.3, jaw: 0.85, eyes: 1.35, nod: -0.04, near: [46, 18, 34], far: [-36, -14, 6], curl: 0, stepNear: 0.55, stepFar: -0.35, wide: 0.2, held: [0, 0, 0] }),
    hold: st({ yaw: 0.8, lean: -0.12, twist: 0.2, jaw: 0.5, eyes: 1.2, near: [46, 22, 32], far: [-36, -14, 6], curl: 0, stepNear: 0.4, stepFar: -0.3, wide: 0.2, held: [0, 0, 0.06] }),
  },
  // As high as he goes, and down with both feet.
  stomp: {
    go: "leap", stand: "end", fly: "dust", grip: "head",
    wind: st({ yaw: 0.4, up: 0.3, crouch: -0.2, jaw: 0.7, eyes: 1.3, near: [38, 46, 8], far: [-38, 46, 4], stepNear: 0.8, stepFar: 0.8, liftNear: 8, liftFar: 8 }),
    hit: st({ yaw: 0.4, crouch: 1.1, bow: 0.24, jaw: 0.5, eyes: 0.4, near: [44, -8, 14], far: [-44, -8, 10], wide: 0.7 }),
    hold: st({ yaw: 0.45, crouch: 0.2, jaw: 0.8, near: [42, 14, 20], far: [-42, 16, 14], wide: 0.5 }),
    more: (s, m) => { if (m.o > 0 && m.o < 0.4) s.up += 0.06 * abs(sin(m.o * PI * 5)) * (1 - 2.4 * m.o); },
  },
  // Reads it out, a finger on the line.
  read: {
    go: "run", stand: "home", fly: "none", grip: "far",
    wind: st({ yaw: 0.2, lean: 0.08, nod: 0.24, jaw: 0, eyes: 0.6, near: [20, 0, 40], far: [-12, 2, 42], held: [-0.25, 0.1, 0.12] }),
    hit: st({ yaw: 0.25, lean: 0.12, nod: -0.02, turn: 0.15, jaw: 0.7, eyes: 1.2, near: [34, 42, 24], far: [-14, 10, 44], curl: 0, stepNear: 0.3, liftNear: 3, held: [-0.1, 0.05, 0.05] }),
    hold: st({ yaw: 0.2, lean: -0.05, nod: 0.18, jaw: 0.4, eyes: 0.8, near: [16, 8, 44], far: [-14, 6, 44], curl: 0.2, held: [-0.2, 0.1, 0.1] }),
    more: (s, m) => { if (m.o > 0.1 && m.o < 0.7) { s.jaw += 0.4 * sin(m.o * 55); s.near[0] += 5 * sin(m.o * 32); } },
  },
  // Reaches up for it and pulls it all the way down.
  lights: {
    go: "run", stand: "home", fly: "dark", grip: "near",
    wind: st({ yaw: 0.3, crouch: -0.4, up: 0.06, nod: -0.34, jaw: 0.2, near: [30, 50, 14], far: [-34, 6, 20], curl: 0.8, liftFar: 8, stepFar: -0.4 }),
    hit: st({ yaw: 0.35, crouch: 0.85, lean: -0.16, bow: 0.16, nod: 0.05, jaw: 0.75, eyes: 1.4, near: [36, 0, 30], far: [-42, 26, 14], curl: 1, wide: 0.35 }),
    hold: st({ yaw: 0.3, crouch: 0.4, bow: 0.1, jaw: 0.5, eyes: 1.4, near: [32, 6, 34], far: [-30, 30, 30], curl: 1, wide: 0.3 }),
  },
  // Dances, hips and knees, and round.
  dance: {
    go: "run", stand: "home", fly: "notes", grip: "near",
    wind: st({ yaw: -0.35, lean: 0.24, crouch: 0.3, jaw: 0.5, near: [36, 10, 26], far: [-34, 30, 20], liftFar: 9, held: [0, 0, 0.4] }),
    hit: st({ yaw: 0.6, lean: -0.26, crouch: 0.1, jaw: 0.9, eyes: 0.6, near: [36, 40, 18], far: [-36, 0, 26], liftNear: 12, stepNear: 0.4, wide: 0.2, held: [0, 0, -0.4] }),
    hold: st({ yaw: 0.2, crouch: 0.2, jaw: 0.7, near: [36, 26, 24], far: [-36, 26, 24], wide: 0.25 }),
    more: (s, m) => {
      const u = m.o > 0 ? m.o * PI * 5 : -m.k * PI;
      const w = m.o > 0 ? max(0, 1 - 1.2 * m.o) : 0;
      s.lean += 0.28 * w * sin(u); s.yaw += 0.5 * w * sin(u); s.up += 0.04 * w * abs(sin(u));
      s.near[1] += 16 * w * sin(u); s.far[1] -= 16 * w * sin(u); s.liftNear += 10 * w * max(0, sin(u)); s.liftFar += 10 * w * max(0, -sin(u)); s.held[2] += 0.5 * w * sin(u);
    },
  },
  // A big round swing, and it rings.
  bang: {
    go: "run", stand: "cage", fly: "rings", grip: "both",
    wind: st({ yaw: 0.55, lean: 0.4, twist: -0.7, crouch: 0.2, jaw: 0.4, near: [-8, 20, 40], far: [-38, 22, 14], stepNear: 0.6, liftNear: 7, held: [0, 0, 1.1] }),
    hit: st({ yaw: 0.85, lean: -0.3, twist: 0.5, crouch: 0.35, jaw: 0.9, eyes: 0.2, near: [40, 10, 28], far: [22, 2, 40], stepNear: 0.3, stepFar: -0.6, wide: 0.25, held: [0, 0, -0.35] }),
    hold: st({ yaw: 0.75, lean: 0.1, twist: 0.1, jaw: 0.6, eyes: 0.3, near: [36, 16, 30], far: [12, 8, 42], stepFar: -0.3, wide: 0.25, held: [0, 0, -0.1] }),
    more: (s, m) => { if (m.o > 0 && m.o < 0.6) { const w = (1 - m.o / 0.6) * sin(m.o * 160); s.lean += 0.035 * w; s.tilt += 0.09 * w; s.held[2] += 0.1 * w; } },
  },
  // A finger to his mouth, and the other hand pressing it all down.
  hush: {
    go: "run", stand: "home", fly: "none", grip: "far",
    wind: st({ yaw: 0.45, crouch: -0.2, jaw: 0.4, eyes: 1.3, near: [38, 38, 18], far: [-34, 34, 20], curl: 0 }),
    hit: st({ yaw: 0.55, crouch: 0.4, bow: 0.22, nod: 0.12, jaw: 0, eyes: 0.6, near: [6, 20, 42], far: [-36, 16, 32], curl: 0.15, wide: 0.15 }),
    hold: st({ yaw: 0.55, crouch: 0.6, bow: 0.28, nod: 0.06, turn: 0.2, jaw: 0, eyes: 0.9, near: [6, 20, 42], far: [-36, 12, 34], curl: 0.15, wide: 0.15 }),
    more: (s, m) => { if (m.o > 0.05 && m.o < 0.6) s.turn += 0.3 * sin(m.o * 22); },
  },
  // Chest out, feet apart: go on, then.
  dare: {
    go: "run", stand: "home", fly: "stars", grip: "near",
    wind: st({ yaw: 0.4, crouch: 0.6, bow: 0.24, jaw: 0, eyes: 0.6, near: [26, -18, 32], far: [-26, -18, 30], curl: 1 }),
    hit: st({ yaw: 0.4, crouch: -0.3, bow: -0.22, nod: -0.16, jaw: 0.7, eyes: 0.8, near: [34, 47, 14], far: [-32, -14, 14], curl: 0.8, wide: 0.55 }),
    hold: st({ yaw: 0.4, crouch: -0.12, bow: -0.16, nod: -0.08, jaw: 0.4, eyes: 0.7, near: [36, 42, 18], far: [-32, -14, 14], curl: 0.8, wide: 0.5 }),
    more: (s, m) => { if (m.o > 0.1 && m.o < 0.6) s.near[1] += 5 * sin(m.o * 34); },
  },
  // Down to it on his toes till his face is as low as its own, and a finger on the end of its nose, which it stays on.
  nose: {
    go: "creep", stand: "front", fly: "tap", grip: "near",
    wind: st({ yaw: 0.85, crouch: 0.75, bow: 0.2, lean: 0.12, nod: -0.05, jaw: 0, eyes: 1.35, near: [18, 36, 34], far: [-32, 2, 26], curl: 0.8, stepNear: 0.2, stepFar: -0.3, held: [0, 0, -0.5] }),
    hit: st({ yaw: 0.9, crouch: 0.75, bow: 0.3, lean: -0.24, nod: -0.02, jaw: 0.5, eyes: 1.4, near: [24, 48, 36], far: [-36, 16, 14], curl: 0.8, stepNear: 0.45, stepFar: -0.6, wide: 0.1, held: [0, 0, -2.25] }),
    hold: st({ yaw: 0.8, crouch: 0.7, bow: 0.28, lean: -0.2, nod: 0, tilt: -0.2, jaw: 0.9, eyes: 0.6, near: [24, 47, 36], far: [-36, 16, 14], curl: 0.8, stepNear: 0.45, stepFar: -0.6, wide: 0.1, held: [0, 0, -2.2] }),
    more: (s, m) => { if (m.o > 0 && m.o < 0.5) { const w = sin(m.o * PI * 8); s.held[2] += 0.12 * w; s.near[1] += 2 * w; s.tilt += 0.06 * w; } },
  },
  // Both hands on the rope, his heels in the floor, and back with all of him: one long pull and a short one after it.
  haul: {
    go: "run", stand: "door", fly: "dust", grip: "both",
    wind: st({ yaw: 0.85, lean: -0.36, bow: 0.16, crouch: 0.15, jaw: 0.1, eyes: 1.1, near: [44, 8, 34], far: [22, 4, 42], stepNear: 0.6, stepFar: -0.3, wide: 0.2 }),
    hit: st({ yaw: 0.85, lean: 0.6, bow: -0.1, crouch: 0.55, nod: -0.2, jaw: 0.6, eyes: 0.04, near: [26, 4, 38], far: [4, 0, 42], stepNear: 0.85, stepFar: 0.35, liftNear: 3, wide: 0.3, held: [0, 0, -0.5] }),
    hold: st({ yaw: 0.8, lean: 0.48, bow: -0.06, crouch: 0.45, nod: -0.12, jaw: 0.75, eyes: 0.3, near: [30, 5, 37], far: [8, 1, 42], stepNear: 0.8, stepFar: 0.3, wide: 0.3, held: [0, 0, -0.4] }),
    more: (s, m) => { if (m.o > 0.08 && m.o < 0.42) { const w = sin(((m.o - 0.08) / 0.34) * PI); s.lean += 0.16 * w; s.near[0] -= 6 * w; s.far[0] -= 6 * w; s.eyes -= 0.25 * w; } },
  },
  // Once round on one foot, an arm out at each side, and on the blow he faces where it goes.
  whirl: {
    go: "run", stand: "behind", fly: "dust", grip: "near",
    wind: st({ yaw: 0.2, crouch: 0.5, twist: -0.5, jaw: 0.2, eyes: 1.2, near: [30, 2, 40], far: [-44, 4, -6], curl: 1, wide: 0.2 }),
    hit: st({ yaw: 0.2, crouch: -0.15, up: 0.05, lean: -0.1, jaw: 0.9, eyes: 1.4, near: [54, 12, 8], far: [-54, 12, 8], curl: 1, liftFar: 12, stepFar: -0.4 }),
    hold: st({ yaw: 0.2, crouch: 0.2, lean: 0.1, tilt: 0.2, jaw: 0.6, eyes: 1.3, near: [46, 8, 20], far: [-46, 8, 20], curl: 0.6, wide: 0.4 }),
    more: (s, m) => { const u = 0.7 * Math.min(1, max(0, (m.t - 0.28) / 0.22)) + 0.3 * Math.min(1, m.o / 0.42); s.yaw -= 2 * PI * u * u * (3 - 2 * u); },
  },
  // Home behind what ran, arms up, roaring all the way.
  chase: {
    go: "run", stand: "home", fly: "none", grip: "near",
    wind: st({ jaw: 1, eyes: 1.3, near: [34, 40, 26], far: [-34, 42, 22], curl: 0.9 }),
    hit: st({ jaw: 1, eyes: 1.3, near: [34, 40, 26], far: [-34, 42, 22], curl: 0.9 }),
    hold: st({ jaw: 0.6, near: [36, 20, 28], far: [-36, 22, 24], curl: 0.9 }),
  },
  // Down, and up as high as he goes: his horn over his head, his mouth wide, the other hand a claw.
  rears: {
    go: "run", stand: "home", fly: "voice", grip: "near",
    wind: st({ yaw: 0.35, crouch: 0.85, bow: 0.34, nod: 0.24, jaw: 0, eyes: 0.6, near: [28, -12, 32], far: [-30, -14, 28], curl: 0.8, wide: 0.2, held: [0, 0, -0.5] }),
    hit: st({ yaw: 0.3, crouch: -0.5, up: 0.05, bow: -0.2, nod: -0.24, jaw: 1, eyes: 1.35, near: [27, 50, 14], far: [-38, 34, 18], curl: 0.7, stepNear: 0.2, stepFar: -0.15, wide: 0.5, held: [0, 0, 0.12] }),
    hold: st({ yaw: 0.3, crouch: -0.42, bow: -0.16, nod: -0.2, jaw: 0.95, eyes: 1.25, near: [27, 49, 15], far: [-38, 32, 20], curl: 0.75, stepNear: 0.18, stepFar: -0.12, wide: 0.46, held: [0, 0, 0.06] }),
    more: (s, m) => { if (m.o > 0 && m.o < 0.5) { const w = sin(m.o * 150) * (1 - 2 * m.o); s.lean += 0.03 * w; s.tilt += 0.05 * w; s.held[2] += 0.08 * w; } },
  },
  // Off his feet and over onto his back, away from what hit him: one bounce, his legs drop, and he lies there, eyes shut.
  falls: {
    go: "run", stand: "home", fly: "none", grip: "near", lies: true, wind: FLAT, hit: FLAT, hold: FLAT,
    more: (s, m) => {
      const u = m.t / LANDS, down = Math.min(1, u) ** 2, after = max(0, u - 1);
      const bounce = after > 0 && after < 0.8 ? sin((after / 0.8) * PI) : 0;
      const legs = u < 1 ? down : max(0, 1 - after / 1.1) ** 2;
      s.roll = 1.5 * down - 0.13 * bounce;
      s.up = 0.14 * sin(Math.min(1, u) * PI) - 0.2 * down + 0.06 * bounce;
      s.stepNear = 1.15 * legs; s.stepFar = 0.75 * legs;
      s.eyes = u < 1 ? 1.4 : 0.05;
      s.jaw = u < 1 ? 1 : 0.35 + 0.4 * bounce;
    },
  },
  // Won: back in his place he turns to his camera and out goes his thumb, with a hop as it is there, and there it stays.
  thumb: {
    go: "run", stand: "home", fly: "none", grip: "near", lies: true, wind: PROUD, hit: PROUD, hold: PROUD,
    more: (s, m) => {
      const hop = hopOf(m);
      s.up += 0.05 * hop; s.near[1] += 7 * hop; s.near[2] += 4 * hop; s.jaw += 0.2 * hop;
    },
  },
  // One more look at the open door, and he turns his back on it and walks, heavy, out of the picture.
  walksOff: {
    go: "run", stand: "home", fly: "none", grip: "near", lies: true, wind: LOOKS, hit: LOOKS, hold: LOOKS,
    off: (t) => WALKS_FAR * max(0, (t * WALKS_OFF.ms - WALKS_OFF.turns) / (WALKS_OFF.out - WALKS_OFF.turns)),
  },
  leans: { go: "run", stand: "cage", by: 0.16, fly: "none", grip: "near", lies: true, lens: true, wind: EASY, hit: EASY, hold: EASY, more: (s, m) => { s.lean -= 0.05 * hopOf(m); } },
  // His finger jabs twice at them.
  over_there: {
    go: "run", stand: "home", fly: "none", grip: "near", lies: true, lens: true, wind: THERE, hit: THERE, hold: THERE,
    more: (s, m) => { const jab = m.t > 0.16 && m.t < 0.5 ? abs(sin(((m.t - 0.16) / 0.17) * PI)) : 0; s.near[0] += 7 * jab; s.lean -= 0.04 * jab; },
  },
  // Once across his brow with it, and he stays there.
  wipes: {
    go: "run", stand: "home", fly: "none", grip: "far", lies: true, lens: true, wind: PHEW, hit: PHEW, hold: PHEW,
    more: (s, m) => { const w = max(0, 1 - max(0, m.t - 0.16) / 0.3); s.far[0] += 14 * sin(w * PI); s.nod -= 0.08 * w; s.jaw += 0.2 * w; },
  },
  so_tall: { go: "run", stand: "home", fly: "none", grip: "near", lies: true, lens: true, wind: TALL, hit: TALL, hold: TALL, more: (s, m) => { s.up += 0.06 * hopOf(m); } },
  counts: { go: "run", stand: "home", fly: "none", grip: "near", lies: true, lens: true, wind: MANY, hit: MANY, hold: MANY, more: (s, m) => { const hop = hopOf(m); s.up += 0.05 * hop; s.near[1] += 7 * hop; } },
};
