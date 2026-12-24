// The cards' pictures that are taken from a place of their own (set.ts stands them, shots.ts has the rest): where the eye
// stands and how much it sees, who is there and in what stance, what stands about, and the lamp. No three here.
//
// 2026-12-23, as asked: "the images get samey ... Give me some different shots, different angles, slightly different styles.
// person facing the camera and smiling is fine as a default but it can't just be that." So a picture shows what somebody
// does in the game, each from its own place, and two that are the same shape in black are one too many. The ground still
// says what kind of card it is, one thing stands large in the middle two thirds, and the lower right corner is the noise mark's.
//
// Lengths are his heights: he stands at 0, 0, 0 with his feet at -0.5; x is to the right, y up, z toward us. Angles are radians.

import type { Stance } from "./motions.ts";
import type { PropName } from "./props.ts";
import type { SceneryName } from "./scenery.ts";
import type { Kind, Mark, Spot } from "./shots.ts";

export type At = readonly [x: number, y: number, z: number];
/** Turned about its upright, toward us, and in the picture's plane. */
export type Turn = readonly [about: number, over?: number, aside?: number];

export type Body = {
  readonly at?: At;
  readonly turn?: Turn;
  readonly size?: number;
  /** Over his own at rest (motions.ts `READY`), but facing us. */
  readonly stance?: Partial<Stance>;
  /** How each of his hands is turned on its arm, the one to the right first, where the stance's `curl` does not do. */
  readonly palms?: readonly [At, At];
  readonly holds?: { readonly name: PropName; readonly size?: number; readonly grip?: "near" | "far" | "both" };
  /** Where his eyes are: 0 at us, 1 to the right, -1 to the left. */
  readonly looks?: number;
  /** He is a shape in this colour, his eyes and his teeth in the other. */
  readonly shade?: Shade;
};
export type Shade = readonly [dark: number, lit: number];

export type Moth = {
  readonly at: At;
  readonly tall: number;
  readonly turn?: Turn;
  /** The moment of its wings' beat, in seconds, and how far they are thrown up, 0 to 1. */
  readonly beat?: number;
  readonly thrown?: number;
  /** Its mouth open; its eyes shut. */
  readonly gasps?: boolean;
  readonly sleeps?: boolean;
  readonly shade?: Shade;
};

export type Thing = { readonly name: PropName | SceneryName; readonly at: At; readonly size?: number; readonly turn?: Turn; readonly shade?: Shade };

export type Lamp = {
  /** The main light: where it comes from, and how strong, 1 as in every other picture. */
  readonly from?: At;
  readonly key?: number;
  /** The light from everywhere, and the cool one from behind. */
  readonly sky?: number;
  readonly rim?: number;
  /** A small one in the picture: where, how strong, and its colour. */
  readonly spark?: readonly [at: At, bright: number, color: number];
};

export type Staged = {
  readonly kind: Kind;
  readonly tone?: number;
  /** Where the eye stands, what it looks at, how many degrees it sees from top to bottom, and how far it is tipped. */
  readonly eye: { readonly from: At; readonly to: At; readonly sees: number; readonly tips?: number };
  readonly him?: Body;
  readonly moths?: readonly Moth[];
  readonly things?: readonly Thing[];
  readonly lamp?: Lamp;
  /** What the picture is about, for a place that shows a part of it; where the rays come from, if from elsewhere. */
  readonly middle: Spot;
  readonly burst?: Spot;
  /** The line round everything: another colour than its kind's, or none. */
  readonly edge?: string | null;
  /** Where the floor begins, down from the top; null for none in sight. */
  readonly floor?: number | null;
  readonly marks?: readonly Mark[];
  readonly dark?: boolean;
  /** Where the crowd of a card for the audience stands, which is else before him. */
  readonly crowd?: "beyond" | "away";
};

export const STAGED: Readonly<Record<string, Staged>> = {
  // From just behind the moth, low down: he bursts at us between its wings.
  surprise: {
    kind: "scare", eye: { from: [0, -0.24, 2], to: [0, 0.15, 0], sees: 29 }, middle: [0.5, 0.4],
    him: { at: [0, 0.09, -0.11], stance: { jaw: 1, eyes: 1.4, bow: 0.25, near: [46, 31, 26], far: [-46, 31, 26], wide: 1, curl: 0.2 } },
    moths: [{ at: [0.01, -0.36, 1.08], tall: 0.5, turn: [Math.PI + 0.28], beat: 0.35, thrown: 0.45, shade: [0x2b1236, 0x2b1236] }],
    lamp: { from: [0, 1, 5], key: 1.4 },
  },
  // From inside the cage, looking out: he pushes the last bar in with both hands, his grin in the gap.
  put_up_bars: {
    kind: "bars", eye: { from: [0, 0.12, 1.9], to: [0, 0.14, 0], sees: 27 }, middle: [0.5, 0.45], floor: null,
    him: { at: [-0.2, 0, -0.11], stance: { yaw: 0.35, twist: 0.2, turn: -0.35, jaw: 0.8, tilt: -0.1, near: [34, 26, 34], far: [16, -6, 42], held: [0, 0, -0.1] }, palms: [[-1.4, 0, 0], [-1.4, 0, 0]], holds: { name: "one_bar" } },
    things: [{ name: "dark_bar", at: [-0.37, 0, 0.8] }, { name: "dark_bar", at: [0.38, 0, 0.8] }],
  },
  // From behind him, whole, down to his feet: his back and a shoulder shove the crate.
  lean_in_hard: {
    kind: "bars", tone: 2, eye: { from: [0.1, 0.2, 2.6], to: [0.4, 0.02, 0], sees: 31 }, middle: [0.45, 0.5], floor: 0.8,
    him: { at: [0.13, 0, 0.28], turn: [2.1], stance: { bow: 0.5, nod: 0.2, crouch: 0.2, near: [26, 14, 38], far: [-28, 18, 38], stepNear: 0.6, stepFar: -0.7 }, palms: [[-1.4, 0, 0], [-1.4, 0, 0]] },
    moths: [{ at: [0.8, 0.45, -1], tall: 0.6, turn: [-0.2], gasps: true }],
    things: [{ name: "tall_crate", at: [0.82, -0.05, -0.36], turn: [-0.5], size: 1.05 }],
  },
  // Close on one hand and one bar, by the light of the sparks.
  steel_bars: {
    kind: "bars", tone: 3, eye: { from: [0.05, 0.12, 1.05], to: [0, 0.06, 0], sees: 36 }, middle: [0.5, 0.5], floor: null,
    things: [{ name: "grip", at: [0, -0.1, 0.02], size: 0.95 }, { name: "bar", at: [0, 0, 0] }, { name: "dark_bar", at: [0.42, 0, -0.2] }, { name: "dark_bar", at: [-0.42, 0, -0.3] }],
    lamp: { sky: 0.35, key: 0.15, rim: 0.4, spark: [[0.06, 0.36, 0.2], 2, 0xffd27a] },
    marks: [["sparks", 0.505, 0.16, 0.66]],
  },
  // From the floor: the shut box fills the picture, his eyes and his teeth in the slot of its handle, and the moth at its lid.
  cardboard_box: {
    kind: "bars", tone: 1, eye: { from: [0.16, -0.1, 1.9], to: [0, 0.28, 0.3], sees: 34 }, middle: [0.5, 0.6],
    him: { at: [-0.06, 0.02, -0.07], stance: { liftNear: 40, liftFar: 40, jaw: 0.1 }, looks: -0.5 },
    things: [{ name: "shut_box", at: [0, 0.09, 0.42] }],
    moths: [{ at: [-0.27, 0.66, 0.32], tall: 0.4, turn: [0.5, 0.35, -0.15] }],
  },
  // The moth near and calm, looking at us; he stands behind it as a tall dark shape, the moment before it turns.
  look_behind: {
    kind: "scare", eye: { from: [-0.05, -0.1, 2.4], to: [-0.05, 0.07, 0], sees: 30 }, middle: [0.5, 0.45], burst: [0.6, 0.3],
    him: { at: [-0.15, 0.1, -0.7], size: 1.75, looks: -0.35, stance: { yaw: -0.3, jaw: 0.3, nod: 0.2, bow: 0.2, tilt: 0.16, near: [30, -20, 20], far: [-26, -14, 34], curl: 1 }, shade: [0x3a1030, 0xfff3c8] },
    moths: [{ at: [-0.25, -0.24, 0.7], tall: 0.62, beat: 0.5, turn: [0.45] }],
  },
};
