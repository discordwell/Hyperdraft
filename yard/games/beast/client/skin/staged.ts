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
  /** `false`: his feet are in the picture and he stands near all the same (set.ts `nearer`). */
  readonly whole?: boolean;
};
export type Shade = readonly [dark: number, lit: number];

export type Person = {
  readonly at: At;
  readonly tall: number;
  readonly turn?: Turn;
  /** How afraid he is, 0 to 1: his hands go up to his head. */
  readonly thrown?: number;
  /** Somewhat afraid; asleep where he sits. */
  readonly gasps?: boolean;
  readonly sleeps?: boolean;
  readonly shade?: Shade;
};

/** Somebody else of the cast, by the key of his figure (cast.ts): his middle, how tall he is, and how far into a blow. */
export type Other = { readonly who: string; readonly at: At; readonly tall: number; readonly turn?: Turn; readonly blow?: number };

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
  readonly people?: readonly Person[];
  readonly others?: readonly Other[];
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
  /** Where the crowd of a card for the audience stands, which is else before him. */
  readonly crowd?: "beyond" | "away";
};

export const STAGED: Readonly<Record<string, Staged>> = {
  // From just behind one of them, low down: he bursts at us over his head.
  surprise: {
    kind: "scare", eye: { from: [0, -0.24, 2], to: [0, 0.15, 0], sees: 29 }, middle: [0.5, 0.4],
    him: { at: [0, 0.09, -0.11], stance: { jaw: 1, eyes: 1.4, bow: 0.25, near: [46, 31, 26], far: [-46, 31, 26], wide: 1, curl: 0.2 } },
    people: [{ at: [0.01, -0.36, 1.08], tall: 0.5, turn: [Math.PI + 0.28], thrown: 0.45, shade: [0x2b1236, 0x2b1236] }],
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
    people: [{ at: [0.8, 0.45, -1], tall: 0.6, turn: [-0.2], gasps: true }],
    things: [{ name: "tall_crate", at: [0.82, -0.05, -0.36], turn: [-0.5], size: 1.05 }],
  },
  // Close on one hand round one bar, by the light of the spark that sits on it and nothing else.
  steel_bars: {
    kind: "bars", tone: 3, eye: { from: [0.06, 0.1, 1.02], to: [0.02, 0.04, 0], sees: 35 }, middle: [0.49, 0.48], floor: null,
    things: [{ name: "grip", at: [-0.12, -0.08, 0.02], size: 0.95 }, { name: "bar", at: [0.04, 0, 0.02] }],
    lamp: { sky: 0.03, key: 0.02, rim: 0.03, spark: [[0.03, 0.2, 0.18], 1.1, 0xffd27a] },
    marks: [["sparks", 0.52, 0.45, 0.68]],
  },
  // From the floor: the shut box fills the picture, his eyes and his teeth in the slot of its handle, and one of them on its lid.
  cardboard_box: {
    kind: "bars", tone: 1, eye: { from: [0.16, -0.1, 1.9], to: [0, 0.33, 0.3], sees: 34 }, middle: [0.5, 0.6],
    him: { at: [-0.06, 0.02, -0.07], stance: { liftNear: 40, liftFar: 40, jaw: 0.1 }, looks: -0.5, whole: false },
    things: [{ name: "shut_box", at: [0, 0.09, 0.42] }],
    people: [{ at: [-0.27, 0.62, 0.32], tall: 0.32, turn: [0.5, 0.35, -0.15] }],
  },
  // One of them near and calm, looking at us; he stands behind him as a tall dark shape, the moment before he turns.
  look_behind: {
    kind: "scare", eye: { from: [-0.05, -0.1, 2.4], to: [-0.05, 0.07, 0], sees: 30 }, middle: [0.5, 0.45], burst: [0.6, 0.3],
    him: { at: [-0.15, 0.1, -0.7], size: 1.75, looks: -0.35, stance: { yaw: -0.3, jaw: 0.3, nod: 0.2, bow: 0.2, tilt: 0.16, near: [30, -20, 20], far: [-26, -14, 34], curl: 1 }, shade: [0x3a1030, 0xfff3c8] },
    people: [{ at: [-0.25, -0.24, 0.7], tall: 0.62, turn: [0.45] }],
  },
  // From far down a dark hall: he stands in the lit doorway with his hand on the cord, and three pairs of eyes near us see him.
  lights_out: {
    kind: "scare", eye: { from: [0, -0.1, 4], to: [0, 0, 0], sees: 21 }, middle: [0.5, 0.45], burst: [0.3, 0.2], edge: null,
    him: { at: [-0.06, -0.04, -0.31], stance: { jaw: 1.3, near: [38, 40, 20], far: [-34, -20, 10], curl: 1 }, holds: { name: "cord" }, shade: [0x1c0c26, 0xfff3c8] },
    things: [{ name: "doorway", at: [0, 0.02, 0], shade: [0x170b20, 0x170b20] }, { name: "eyes", at: [-0.42, -0.02, 2], size: 0.8 }, { name: "eyes", at: [0.42, 0.06, 2], size: 0.65, turn: [0, 0, 0.1] }, { name: "eyes", at: [-0.3, -0.24, 2.2], size: 0.7, turn: [0, 0, 0.1] }],
  },
  // From the floor, straight up: he is in the air over us, belly first, and they go every way.
  stage_dive: {
    kind: "scare", tone: 2, eye: { from: [0, -0.06, 1.4], to: [0, 0.05, 0], sees: 47 }, middle: [0.5, 0.45],
    him: { at: [-0.04, 0.05, -0.08], turn: [0, 0.75, 0.1], stance: { jaw: 1, eyes: 1.2, near: [46, 26, 16], far: [-46, 20, 16], wide: 1, stepNear: -0.4, stepFar: 0.4, curl: 0.1 } },
    people: [{ at: [-0.72, -0.4, 0.1], tall: 0.55, turn: [Math.PI + 0.6, 0, 0.5], thrown: 0.8, shade: [0x3a1a08, 0x3a1a08] }, { at: [0.72, -0.4, 0.1], tall: 0.55, turn: [Math.PI, 0, -0.5], thrown: 0.8, shade: [0x3a1a08, 0x3a1a08] }],
  },
  // From behind him on the stage, looking out: his back, both fists up, and the crowd beyond.
  hype_man: {
    kind: "crowd", eye: { from: [0, 0, 2.6], to: [0, 0.12, 0], sees: 27 }, middle: [0.5, 0.45], crowd: "beyond",
    him: { at: [0, 0, 0.11], turn: [Math.PI], stance: { near: [38, 48, 10], far: [-38, 48, 10], curl: 1.6, wide: 0.6 } },
  },
  // As loud as it goes, and then the one he is on.
  turn_it_up: {
    kind: "crowd", eye: { from: [0, 0.02, 2.6], to: [0, 0.08, 0], sees: 32 }, middle: [0.5, 0.5], crowd: "away",
    him: { at: [0.44, 0.45, 0], size: 0.52, stance: { yaw: 0, jaw: 1.2, near: [36, 48, 6], far: [-40, 40, 6] } },
    things: [{ name: "columns", at: [-0.14, -0.12, 0], size: 0.66 }],
  },
  // From far off and low: one of them is small in a round spot of torch light, and his shadow is all over the wall beside it.
  found_you: {
    kind: "scare", tone: 1, eye: { from: [0, -0.2, 3], to: [0, 0.02, 0], sees: 26 }, middle: [0.5, 0.5], burst: [0.24, 0.66], edge: null,
    him: { at: [-0.13, -0.02, -0.9], size: 1.75, looks: -0.9, stance: { yaw: -0.6, jaw: 1, near: [34, 44, 26], far: [-46, 30, 24], curl: 1.4 }, shade: [0x7a2a0c, 0xfff3bd] },
    people: [{ at: [-0.56, -0.26, 0.2], tall: 0.46, turn: [0.6], gasps: true, thrown: 0.6 }],
    things: [{ name: "spot", at: [-0.62, -0.28, -0.6], size: 0.75 }],
  },
  // From the floor: the bed across the top, his eyes and his grin in the dark under it, and somebody's feet near us.
  under_bed: {
    kind: "dread", eye: { from: [0, -0.3, 2.2], to: [0, 0, 0], sees: 28 }, middle: [0.45, 0.65],
    him: { at: [-0.2, -0.62, -0.47], size: 1.5, stance: { jaw: 0.5, tilt: 0.2, nod: -0.1 }, looks: 0.5, shade: [0x120818, 0xfff3c8] },
    people: [{ at: [0.4, 0.25, 0.9], tall: 0.7, turn: [0.6] }],
    things: [{ name: "bed", at: [0, 0.0, 0.1] }],
  },
  // From straight above: two open hands heaped with odd things, held up to us, and his eyes behind them.
  give_away: {
    kind: "gift", eye: { from: [0, 1.7, 1.1], to: [0, 0.28, 0.34], sees: 34 }, middle: [0.5, 0.5],
    him: { at: [-0.05, 0, -0.11], stance: { yaw: 0, nod: -0.5, near: [30, 14, 46], far: [-30, 14, 46], curl: 0, jaw: 0.1 }, palms: [[1.4, 0, 0], [1.4, 0, 0]] },
    things: [{ name: "teddy", at: [-0.21, 0.3, 0.52], size: 1.2, turn: [0.2, -0.9, 0.25] }, { name: "parcel", at: [0.2, 0.3, 0.48], size: 1.25, turn: [0.4, -0.8] }, { name: "dice", at: [0.02, 0.42, 0.66], size: 0.8, turn: [0, -0.8] }, { name: "ticket", at: [0.02, 0.3, 0.42], size: 1.1, turn: [0.2, -0.9, 0.5] }],
  },
  // The rules fill the picture from edge to edge: his fingers on both sides, and his eyes over the top.
  read_rules: {
    kind: "desk", eye: { from: [0, 0.05, 2.2], to: [0, 0.05, 0], sees: 26 }, middle: [0.5, 0.45],
    him: { at: [0, 0.13, -0.31], stance: { yaw: 0, eyes: 1.4 } },
    things: [{ name: "rules", at: [0, -0.12, 0.4], size: 0.85 }, { name: "clasp", at: [-0.62, 0, 0.42], size: 0.9 }, { name: "clasp", at: [0.62, 0, 0.42], size: 0.9, turn: [0, 0, Math.PI] }],
  },
  // His hand is nearly on the glass, waving, and he is a long way behind it.
  hello: {
    kind: "scare", tone: 1, eye: { from: [0.05, 0.12, 1.6], to: [0.02, 0.12, 0], sees: 42 }, middle: [0.5, 0.45], burst: [0.64, 0.45],
    him: { at: [0.32, 0, -0.5], stance: { yaw: -0.1, jaw: 0.9, tilt: 0.1, near: [40, -10, 16], far: [-30, -8, 10] } },
    things: [{ name: "wave", at: [-0.24, 0.05, 0.4], size: 0.92, turn: [0, 0, 0.16] }],
  },
  // Out of his own box on a spring, all arms.
  jump_scare: {
    kind: "scare", tone: 2, eye: { from: [0, -0.1, 3], to: [0, 0.1, 0], sees: 25 }, middle: [0.5, 0.45], burst: [0.5, 0.4],
    him: { at: [0, 0.32, -0.07], size: 0.76, turn: [0, 0.1, -0.2], stance: { jaw: 1, eyes: 1.4, near: [46, 34, 14], far: [-46, 30, 14], stepNear: 1, stepFar: 0.8, wide: 1, curl: -0.2 } },
    things: [{ name: "spring_box", at: [0, -0.28, -0.05], size: 0.9 }],
    people: [{ at: [-0.62, 0.05, -0.3], tall: 0.44, turn: [0.6, 0, 0.6], gasps: true, thrown: 0.8 }],
  },
  // From above: he is all under his shield, but for what sticks out of it.
  take_cover: {
    kind: "block", eye: { from: [0, 2.6, 0.5], to: [0, 0, 0.12], sees: 21 }, middle: [0.5, 0.5],
    him: { at: [0, -0.3, 0], stance: { bow: 0.9, crouch: 0.6, wide: 1, near: [52, 4, 22], far: [-52, 4, 22], stepNear: 0.9, stepFar: 0.9 } },
    things: [{ name: "shield", at: [-0.08, 0.28, 0.2], size: 1.08, turn: [0, -1.35] }],
  },
  // From the side: his back against the bars, one foot before the other, and the thing in there behind him.
  lean_on_it: {
    kind: "bars", tone: 0, eye: { from: [0, 0, 3], to: [0.1, -0.02, 0], sees: 22 }, middle: [0.5, 0.5], floor: 0.9,
    him: { at: [-0.04, 0.01, -0.28], turn: [-1.0, 0, -0.2], stance: { near: [6, 2, 30], far: [-8, -6, 30], stepNear: 0.1, stepFar: 0.35, turn: 0.7, jaw: 0.3, curl: 1 } },
    things: [{ name: "bar", at: [0.36, 0, -0.1] }, { name: "bar", at: [0.52, 0, -0.1] }, { name: "bar", at: [0.68, 0, -0.1] }, { name: "bar", at: [0.84, 0, -0.1] }],
    people: [{ at: [0.7, 0.02, -0.5], tall: 0.86, turn: [-0.2] }],
  },
  // His two hands, held together, and the thing asleep in them.
  hold_still: {
    kind: "calm", eye: { from: [0, 0.5, 1.7], to: [0, 0.02, 0], sees: 26 }, middle: [0.5, 0.5],
    things: [{ name: "cupped", at: [0, -0.12, 0] }],
    people: [{ at: [0, 0.06, 0.04], tall: 0.5, turn: [0.28, -0.35, 0.22], sleeps: true, thrown: 0.1 }],
  },
  // What his telephone sees: the two of them in its screen, and his hand round it.
  selfie: {
    kind: "scare", tone: 1, eye: { from: [0, 0.1, 2.4], to: [0, 0.1, 0], sees: 27 }, middle: [0.52, 0.5],
    him: { at: [-0.05, 0.02, -0.09], size: 0.8, stance: { jaw: 0.8, tilt: 0.25, near: [40, 26, 20], far: [-20, 10, 10] } },
    people: [{ at: [-0.27, 0.08, 0.1], tall: 0.5, turn: [0.4, 0, 0.1], gasps: true }],
    things: [{ name: "phone_up", at: [0, 0.1, 1], size: 0.62 }],
  },
  // From the floor among them: he comes down out of the dark like a house, feet first.
  bump: {
    kind: "scare", tone: 3, eye: { from: [0, -0.46, 0.95], to: [0.02, -0.1, 0], sees: 54 }, middle: [0.5, 0.5],
    him: { at: [0, 0, -0.11], stance: { wide: 0.8, jaw: 0.8, nod: 0.5, near: [44, 10, 14], far: [-44, 10, 14], stepNear: 0.7, liftNear: 14 } },
    people: [{ at: [-0.6, -0.32, 0.1], tall: 0.32, turn: [0.8, 0, 0.4], gasps: true, thrown: 1 }, { at: [0.62, -0.34, 0.05], tall: 0.32, turn: [-0.3, 0, -0.4], gasps: true, thrown: 1 }],
  },
  // The mask at arm's length, as big as we are, and what is behind it looks past its edge.
  creepy_mask: {
    kind: "scare", tone: 3, eye: { from: [0, 0.15, 1.7], to: [0, 0.14, 0], sees: 36 }, middle: [0.45, 0.45],
    him: { at: [0.04, 0.04, -0.11], looks: -0.3, stance: { yaw: 0, jaw: 0.4, tilt: -0.4, near: [40, -10, 20], far: [-18, 14, 46], curl: 1 } },
    things: [{ name: "mask", at: [-0.22, 0.14, 0.45], size: 1.1, turn: [0.15, 0, 0.14] }],
  },
  // From the bottom of the box: its four walls, and who has just taken the lid off.
  prize: {
    kind: "gift", eye: { from: [0, 0, 1.6], to: [0, 0, 0], sees: 36 }, middle: [0.5, 0.5],
    him: { at: [-0.04, -0.18, -0.41], turn: [0], stance: { yaw: 0, bow: 0.4, jaw: 1, eyes: 1.3, near: [40, 26, 30], far: [-40, 26, 30], curl: 1 } },
    things: [{ name: "gift_walls", at: [0, 0, 0.3], size: 0.95 }],
  },
  // The watch, his thumb on it, and nothing else.
  wait_for_it: {
    kind: "crowd", eye: { from: [0, 0.1, 1.5], to: [0, 0.08, 0], sees: 40 }, middle: [0.5, 0.45],
    things: [{ name: "stopwatch", at: [0.06, 0.02, 0], size: 2.4, turn: [0, 0, 0.12] }, { name: "grip", at: [-0.02, -0.28, 0.1], size: 1 }],
  },
  // From the wings: he bows to the ground, and the curtain is next to us.
  encore: {
    kind: "crowd", eye: { from: [0, 0, 3], to: [0, 0, 0], sees: 24 }, middle: [0.5, 0.5],
    him: { at: [-0.13, -0.02, 0.21], turn: [1.25], stance: { bow: 1.1, nod: 0.2, near: [30, -10, -24], far: [-20, -20, 40], jaw: 0.4 } },
    things: [{ name: "curtain", at: [-0.72, 0.1, 0.8], size: 1.5 }],
    marks: [["notes", 0.74, 0.3, 0.6]],
  },
  // From behind: the two of them sit it out side by side, one broad back and one small one.
  last_to_leave: {
    kind: "bars", tone: 3, eye: { from: [0, 0.05, 3], to: [0, -0.02, 0], sees: 25 }, middle: [0.5, 0.5], floor: 0.8,
    him: { at: [-0.04, -0.08, 0.11], turn: [Math.PI], stance: { stepNear: 1.4, stepFar: 1.4, near: [30, -20, 10], far: [-30, -20, 10], tilt: 0.12 } },
    people: [{ at: [0.48, -0.12, 0.3], tall: 0.5, turn: [Math.PI + 0.28, 0, 0.1] }],
    things: [{ name: "stool", at: [-0.3, -0.42, 0], size: 1.3 }, { name: "stool", at: [0.5, -0.42, 0], size: 0.8 }],
  },
  // A ring that goes round and round, and him sat in the middle of it with nothing to do.
  buffering: {
    kind: "desk", eye: { from: [0, 0, 3], to: [0, 0, 0], sees: 25 }, middle: [0.5, 0.5],
    him: { at: [0, -0.02, 0], size: 0.72, looks: 0.5, stance: { eyes: 0.5, jaw: 0, nod: 0.2, tilt: 0.25, near: [12, 6, 30], far: [-12, -4, 30], stepNear: 1.4, stepFar: 1.4, curl: 1.2 } },
    things: [{ name: "wheel", at: [0, 0, 0], size: 1.05 }],
  },
  // One finger of his, from the edge of the picture, on the shoulder of a thing that looks the other way.
  over_shoulder: {
    kind: "scare", tone: 3, eye: { from: [0, 0.1, 2], to: [0, 0.05, 0], sees: 30 }, middle: [0.45, 0.5], burst: [0.62, 0.4],
    people: [{ at: [-0.18, 0, 0], tall: 0.85, turn: [-0.5], thrown: 0.1 }],
    things: [{ name: "reaches", at: [0.2, 0.08, 0.25], size: 0.92 }],
  },
  // From straight above: the tray, and everybody round it.
  free_samples: {
    kind: "gift", eye: { from: [0, 1.9, 1.5], to: [0, 0, -0.03], sees: 26 }, middle: [0.5, 0.5],
    people: [{ at: [-0.52, 0, 0], tall: 0.5, turn: [0.28 + Math.PI / 2, -0.4] }, { at: [0.52, 0, 0], tall: 0.5, turn: [0.28 - Math.PI / 2, -0.4] }, { at: [0, 0, -0.36], tall: 0.5, turn: [0.28, -0.4] }],
    things: [{ name: "cake_tray", at: [0, 0.1, 0.12], turn: [0.1, 0.25] }],
  },
  // From down where the thing is: his hand comes down over it out of nowhere.
  got_you: {
    kind: "scare", tone: 2, eye: { from: [0, -0.3, 2], to: [0, 0.02, 0], sees: 33 }, middle: [0.5, 0.5],
    things: [{ name: "grab", at: [0, 0.16, 0], size: 1.15 }],
    people: [{ at: [0.02, -0.22, 0.05], tall: 0.42, turn: [0.28], gasps: true, thrown: 0.3 }],
  },
  // From behind them both: his arm round it, and the moon.
  there_there: {
    kind: "calm", eye: { from: [0, 0.05, 2.6], to: [0, 0.03, 0], sees: 24 }, middle: [0.5, 0.5],
    him: { at: [-0.2, -0.1, 0], turn: [Math.PI], stance: { tilt: 0.25, near: [26, -14, 14], far: [-46, 6, -8], curl: 0.6 } },
    people: [{ at: [0.36, -0.14, 0.12], tall: 0.6, turn: [Math.PI + 0.28, 0, 0.35], thrown: 0 }],
  },
  // Through the beads: he has lost his place.
  lose_count: {
    kind: "scare", tone: 1, eye: { from: [0, 0.12, 2.2], to: [0, 0.12, 0], sees: 25 }, middle: [0.5, 0.5],
    him: { at: [0, -0.04, -0.11], looks: 0.6, stance: { yaw: 0, jaw: 0.2, tilt: 0.15, eyes: 1.3 } },
    things: [{ name: "abacus", at: [0, 0.08, 0.6], size: 1.75 }],
  },
  // Into his open mouth, from very near.
  shout_out: {
    kind: "scare", tone: 1, eye: { from: [0, 0.06, 0.92], to: [0, 0.13, 0], sees: 40 }, middle: [0.5, 0.5],
    him: { at: [0, 0, 0], stance: { yaw: 0, jaw: 1.7, nod: -0.25, eyes: 0.6, near: [40, 16, 22], far: [-40, 16, 22], curl: 0 }, palms: [[0, -0.8, 0], [0, 0.8, 0]] },
  },
  // From above: they stand close together on the floor, and his shadow has come over them.
  cold_spot: {
    kind: "dread", eye: { from: [0, 2.2, 1.6], to: [0, 0, 0], sees: 26 }, middle: [0.5, 0.5],
    him: { at: [0, -0.2, -0.2], size: 1.15, turn: [0, -1.1], stance: { yaw: 0, jaw: 0.6, near: [46, 30, 10], far: [-46, 30, 10], curl: 1 }, shade: [0x0c0614, 0x9fe6ff] },
    people: [{ at: [-0.26, 0, 0.42], tall: 0.36, turn: [0.6, -0.4] }, { at: [0.26, 0, 0.42], tall: 0.36, turn: [0, -0.4] }, { at: [0, 0, 0.56], tall: 0.36, turn: [0.28, -0.4] }],
  },
  // The rope is up: the one who is in looks back at the one who is not.
  plus_one: {
    kind: "scare", tone: 2, eye: { from: [0, -0.02, 2.6], to: [0, -0.02, 0], sees: 25 }, middle: [0.5, 0.5], burst: [0.6, 0.4],
    him: { at: [-0.34, 0, -0.3], turn: [0.7], stance: { jaw: 0.5, near: [44, 18, 16], far: [-26, -18, 14], curl: 0.2 } },
    people: [{ at: [0.36, 0.02, 0], tall: 0.5, turn: [-0.3], gasps: true }],
    things: [{ name: "rope", at: [0.1, -0.12, 0.45], size: 0.85, turn: [0.15] }],
  },
  // Very near: his finger and thumb hold the rule along the bars.
  measure: {
    kind: "bars", tone: 1, eye: { from: [0.2, 0.1, 1.4], to: [0, 0.05, 0], sees: 34 }, middle: [0.5, 0.5], floor: null,
    things: [{ name: "bar", at: [-0.36, 0, -0.1] }, { name: "bar", at: [0, 0, -0.1] }, { name: "bar", at: [0.36, 0, -0.1] }, { name: "ruler", at: [0, 0.06, 0.08], size: 1.5, turn: [0, 0, 0.06] }, { name: "grip", at: [-0.36, -0.06, 0.05], size: 0.8 }],
  },
  // Head first in the bin: what is seen of him is what is seen of anybody.
  bargain_bin: {
    kind: "scare", tone: 1, eye: { from: [0, 0, 3], to: [0, 0, 0], sees: 26 }, middle: [0.5, 0.45],
    him: { at: [0.23, 0.18, 0.05], size: 0.85, turn: [0.6, 0, Math.PI - 0.15], stance: { stepNear: 0.7, stepFar: -0.6, wide: 1 } },
    things: [{ name: "bin", at: [0.02, -0.34, 0.1], size: 2 }, { name: "teddy", at: [-0.62, 0.2, 0], size: 0.8, turn: [0.2, 0, 0.7] }, { name: "ticket", at: [0.6, 0.24, 0], size: 0.8, turn: [0.2, 0, -0.6] }],
  },
  // From the side: nose to nose.
  dont_flinch: {
    kind: "crowd", eye: { from: [0, 0.14, 2], to: [0, 0.14, 0], sees: 26 }, middle: [0.5, 0.5],
    him: { at: [-0.51, 0, 0.23], turn: [1.35], stance: { yaw: 0, bow: 0.25, nod: -0.2, eyes: 1.5, jaw: 0, near: [20, -20, 10], far: [-20, -20, 10] } },
    people: [{ at: [0.4, 0.14, 0.05], tall: 0.7, turn: [-1.1] }],
  },
  // From the air, as it sees him on its way in: a small man on the ground with two lit wands.
  last_one: {
    kind: "bars", tone: 1, eye: { from: [0, 1.5, 2.1], to: [0, 0.2, 0], sees: 28 }, middle: [0.5, 0.5], floor: null,
    him: { at: [0, -0.1, 0], stance: { yaw: 0, nod: -0.4, jaw: 0.6, near: [38, 44, 14], far: [-38, 44, 14], curl: 1.6 } },
    things: [{ name: "wands", at: [-0.36, 0.34, 0.16], size: 1.2, turn: [0, 0, 0.35] }, { name: "wands", at: [0.36, 0.34, 0.16], size: 1.2, turn: [0, 0, -0.35] }],
    people: [{ at: [-0.6, 0.72, 0.6], tall: 0.3, turn: [Math.PI + 0.6, -0.6], shade: [0x1e3c61, 0x1e3c61] }],
  },
  // Two bars, one across the other, and his face in what they leave.
  double_up: {
    kind: "bars", tone: 0, eye: { from: [0, 0.14, 1.9], to: [0, 0.14, 0], sees: 26 }, middle: [0.5, 0.5], floor: null,
    him: { at: [0, 0.03, -0.1], stance: { yaw: 0, jaw: 0, nod: 0.1, near: [40, 26, 30], far: [-40, 26, 30], curl: 1.2 } },
    things: [{ name: "dark_bar", at: [0, 0.0, 0.5], size: 1.3, turn: [0, 0, 0.8] }, { name: "dark_bar", at: [0, 0.0, 0.6], size: 1.3, turn: [0, 0, -0.8] }],
  },
  // Along the bars, from very near them: his pipe goes down the whole row.
  rattle: {
    kind: "bars", tone: 2, eye: { from: [-0.75, 0.12, 0.95], to: [0.45, 0.02, -0.1], sees: 40 }, middle: [0.5, 0.5], floor: null,
    things: [...[-0.5, -0.2, 0.1, 0.4, 0.7, 1, 1.3, 1.6, 1.9].map((x) => ({ name: "bar" as const, at: [x, 0, -0.1] as const })), { name: "grip", at: [-0.02, -0.14, 0.18], size: 0.62, turn: [0.3, 0, 0.2] }, { name: "pipe", at: [0.06, -0.02, 0.12], size: 0.9, turn: [0, 0, 1.2] }],
    people: [{ at: [1.08, 0.02, -0.5], tall: 0.8, turn: [-0.5], gasps: true, thrown: 0.8 }],
    marks: [["rings", 0.5, 0.3, 0.5]],
  },
  // He is the one in the cage, and the thing outside looks in.
  behind: {
    kind: "block", eye: { from: [0.3, 0.55, 3], to: [0, 0, 0], sees: 26 }, middle: [0.45, 0.5],
    him: { at: [-0.12, -0.12, 0], size: 0.8, stance: { yaw: 0.2, stepNear: 1.3, stepFar: 1.3, near: [34, 14, 32], far: [-34, 14, 32], jaw: 0.4, curl: 1.3 }, looks: 0.5 },
    things: [{ name: "small_cage", at: [-0.12, 0, 0], size: 0.95 }],
    people: [{ at: [0.54, -0.1, 0.7], tall: 0.5, turn: [Math.PI - 0.2] }],
  },
  // The lock as big as a house, its lamp lit.
  check_locks: {
    kind: "bars", tone: 1, eye: { from: [0.15, 0, 1.7], to: [0, 0.02, 0], sees: 32 }, middle: [0.5, 0.5], floor: null,
    things: [{ name: "bar", at: [-0.5, 0, -0.3] }, { name: "bar", at: [-0.17, 0, -0.3] }, { name: "bar", at: [0.17, 0, -0.3] }, { name: "bar", at: [0.5, 0, -0.3] }, { name: "lock", at: [0.06, 0, -0.05], size: 2 }, { name: "taps", at: [0.4, 0.1, 0.3], size: 0.9 }],
  },
  // From the ground at its foot: a tower of planks, and him on top of it.
  scaffolding: {
    kind: "bars", tone: 2, eye: { from: [0.35, -0.85, 2.1], to: [0, 1.42, 0], sees: 60 }, middle: [0.5, 0.45], floor: null,
    him: { at: [0, 2.2, 0.1], size: 1.7, stance: { nod: 0.7, bow: 0.4, jaw: 0.8, near: [40, 30, 20], far: [-34, 0, 26] } },
    things: [{ name: "tower", at: [0, 0.05, 0] }],
  },
  // One more, says his hand: they are as close in there as they can be.
  squeeze_in: {
    kind: "bars", tone: 1, eye: { from: [0, 0, 2.2], to: [0, 0, 0], sees: 26 }, middle: [0.55, 0.5], floor: null,
    people: [{ at: [0.1, 0.16, -0.1], tall: 0.5, turn: [0.5, 0, 0.3], gasps: true }, { at: [0.42, 0.2, -0.2], tall: 0.5, turn: [0.2, 0, -0.2], gasps: true }, { at: [0.3, -0.12, 0], tall: 0.5, turn: [0.28, 0, 0.1], gasps: true }, { at: [0.0, -0.2, -0.1], tall: 0.5, turn: [0.5, 0, -0.3], gasps: true }, { at: [0.58, -0.18, -0.1], tall: 0.5, turn: [0, 0, 0.2], gasps: true }],
    things: [{ name: "bar", at: [-0.02, 0, 0.3] }, { name: "bar", at: [0.2, 0, 0.3] }, { name: "bar", at: [0.42, 0, 0.3] }, { name: "bar", at: [0.64, 0, 0.3] }, { name: "shove", at: [-0.3, -0.05, 0.1], size: 1 }],
  },
  // From in there: he hands the drinks in, and everybody's back is to us.
  mixed_company: {
    kind: "bars", tone: 2, eye: { from: [0, 0.1, 2.2], to: [0, 0.05, 0], sees: 26 }, middle: [0.5, 0.45], floor: null,
    him: { at: [0, 0.02, -0.3], stance: { yaw: 0, jaw: 0.5, near: [16, -8, 44], far: [-16, -8, 44], curl: 0 }, palms: [[1.3, 0, 0], [1.3, 0, 0]] },
    things: [{ name: "drinks", at: [0, -0.07, 0.3], size: 1.15 }, { name: "bar", at: [-0.36, 0, 0.1] }, { name: "bar", at: [0.36, 0, 0.1] }],
    people: [{ at: [-0.36, -0.24, 0.9], tall: 0.42, turn: [Math.PI + 0.1], shade: [0x1a2f52, 0x1a2f52] }, { at: [0.36, -0.24, 0.9], tall: 0.42, turn: [Math.PI + 0.5], shade: [0x1a2f52, 0x1a2f52] }],
  },
  // The whole room jumps: his foot shuts the door.
  slam: {
    kind: "bars", tone: 2, eye: { from: [0, -0.15, 2.8], to: [0, -0.02, 0], sees: 25, tips: 0.2 }, middle: [0.5, 0.5], floor: null,
    him: { at: [-0.36, 0, 0], turn: [1.2, 0, 0.35], stance: { stepNear: 1.5, stepFar: -0.2, bow: -0.3, near: [40, 16, 6], far: [-40, 10, -6], jaw: 1 } },
    things: [{ name: "door", at: [0.34, 0, 0], size: 1.5, turn: [-0.5] }],
    marks: [["star", 0.6, 0.55, 0.8]],
  },
  // Every one of them at once, and his two hands on the lid.
  pile_in: {
    kind: "bars", tone: 0, eye: { from: [0, 0.1, 2.4], to: [0, 0.02, 0], sees: 27 }, middle: [0.5, 0.5], floor: 0.9,
    people: [{ at: [-0.3, -0.24, 0], tall: 0.46, turn: [0.4, 0, 1.2], gasps: true }, { at: [0.3, -0.26, 0], tall: 0.46, turn: [0.1, 0, -1.4], gasps: true }, { at: [0, -0.2, 0.1], tall: 0.46, turn: [0.28, 0, 3], gasps: true }, { at: [-0.16, 0.02, 0.05], tall: 0.46, turn: [0.28, 0, 0.5], gasps: true }, { at: [0.2, 0.0, 0.05], tall: 0.46, turn: [0.28, 0, -0.6], gasps: true }],
    things: [{ name: "small_cage", at: [0, -0.12, 0], size: 0.95 }, { name: "clasp", at: [-0.3, 0.42, 0.42], size: 0.9, turn: [0, 0, -1.57] }, { name: "clasp", at: [0.3, 0.42, 0.42], size: 0.9, turn: [0, 0, -1.57] }],
  },
  // Over his shoulder: the list in his hand, and all of them in a row.
  head_count: {
    kind: "bars", tone: 2, eye: { from: [0.1, 0.35, 1.9], to: [0.1, 0.02, -0.6], sees: 34 }, middle: [0.5, 0.45], floor: 0.62,
    him: { at: [-0.42, -0.12, 0.35], turn: [Math.PI - 0.4], stance: { nod: 0.1, near: [20, 0, 30], far: [-22, 10, 40] } },
    things: [{ name: "clicker", at: [0.02, 0.0, 0.5], size: 0.8, turn: [-0.2, -0.3, -0.1] }],
    people: [{ at: [0.0, 0.06, -0.6], tall: 0.5 }, { at: [0.42, 0.02, -0.6], tall: 0.5 }, { at: [0.84, 0.06, -0.6], tall: 0.5, gasps: true }],
  },
  // A wall of it, and him before it with his arms out.
  wall_of_sound: {
    kind: "bars", tone: 2, eye: { from: [0, -0.3, 2.8], to: [0, 0.12, 0], sees: 32 }, middle: [0.5, 0.5], floor: 0.86,
    him: { at: [0, -0.14, 0.6], size: 0.72, turn: [Math.PI], stance: { near: [46, 20, 4], far: [-46, 20, 4], curl: 0, wide: 0.8 } },
    things: [-0.78, -0.26, 0.26, 0.78].flatMap((x) => [-0.16, 0.53, 1.22].map((y) => ({ name: "speaker_box" as const, at: [x, y, -0.4] as const }))),
    marks: [["rings", 0.2, 0.4, 0.5], ["rings", 0.8, 0.4, 0.5]],
  },
  // From below, as the street sees it: himself on the front page, held up as high as he can.
  previously_on: {
    kind: "scare", tone: 3, eye: { from: [0, -0.15, 2.4], to: [0, 0.1, 0], sees: 32 }, middle: [0.55, 0.45], burst: [0.6, 0.4],
    him: { at: [-0.45, -0.05, 0], stance: { yaw: 0.2, jaw: 1.3, near: [44, 40, 20], far: [-34, 10, 10], curl: 1.2 } },
    things: [{ name: "front_page", at: [-0.1, 0.18, 0.25], turn: [-0.15, 0, -0.1] }, { name: "own_head", at: [0.37, 0.1, 0.62], turn: [-0.15, 0, -0.1] }],
  },
  // His eyes, and nothing else of him, have just gone back to it.
  double_take: {
    kind: "scare", tone: 2, eye: { from: [0, 0.29, 0.95], to: [0, 0.27, 0], sees: 20 }, middle: [0.5, 0.45],
    him: { at: [0, 0, 0], looks: 1, stance: { yaw: 0, eyes: 1.6, jaw: 0, tilt: 0.08 } },
  },
  // Up from the floor in the middle of them all.
  peer_pressure: {
    kind: "scare", tone: 1, eye: { from: [0, 0, 2.3], to: [0, 0, 0], sees: 31 }, middle: [0.5, 0.5], burst: [0.5, 0.5],
    him: { at: [0, 0.28, -0.1], size: 0.9, turn: [0, 0.5, Math.PI], stance: { yaw: 0, jaw: 0.8, near: [30, -10, 10], far: [-30, -10, 10] } },
    people: [{ at: [-0.72, 0.1, 0.1], tall: 0.62, turn: [0.28, 0.3, -1.4] }, { at: [0.72, 0.1, 0.1], tall: 0.62, turn: [0.28, 0.3, 1.4] }, { at: [-0.42, -0.42, 0.1], tall: 0.62, turn: [0.28, 0.2, -0.5] }, { at: [0.42, -0.42, 0.1], tall: 0.62, turn: [0.28, 0.2, 0.5] }],
  },
  // Its own kind, it thinks, till it sees whose arm that is.
  never_seen: {
    kind: "scare", tone: 2, eye: { from: [0, 0.05, 2], to: [0, 0.02, 0], sees: 28 }, middle: [0.5, 0.45], burst: [0.42, 0.4],
    things: [{ name: "puppet", at: [0.2, -0.18, 0.1], size: 1.4, turn: [-0.7] }, { name: "sleeve", at: [0.2, -0.34, 0.05], size: 1.1 }],
    people: [{ at: [-0.36, 0.05, 0], tall: 0.72, turn: [0.9], gasps: true }],
  },
  // Both hands to his cheeks: this is the face he makes for them.
  reaction_shot: {
    kind: "block", eye: { from: [0, 0.16, 1.25], to: [0, 0.1, 0], sees: 36, tips: -0.12 }, middle: [0.5, 0.5],
    him: { at: [0, 0, 0], stance: { yaw: 0, jaw: 1.3, eyes: 1.7, near: [30, 12, 30], far: [-30, 12, 30], curl: -0.3 }, palms: [[0, -1.2, 0], [0, 1.2, 0]] },
    marks: [["finder", 0.5, 0.5, 1]],
  },
  // Straight down into it: four flaps, two hands, and a light from the bottom.
  unboxing: {
    kind: "scare", tone: 1, eye: { from: [0, 0, 2], to: [0, 0, 0], sees: 32 }, middle: [0.5, 0.5], burst: [0.5, 0.5],
    things: [{ name: "from_over", at: [0, 0, 0], size: 0.85 }, { name: "clasp", at: [-0.62, 0.02, 0.2], size: 0.9 }, { name: "clasp", at: [0.62, 0.02, 0.2], size: 0.9, turn: [0, 0, Math.PI] }],
    marks: [["stars", 0.5, 0.46, 0.62]],
  },
  // The barrier runs from beside us to the end of the hall, and he leans on the far end of it.
  crowd_barrier: {
    kind: "bars", tone: 1, eye: { from: [-0.75, 0.2, 1.7], to: [0.1, -0.04, 0], sees: 36 }, middle: [0.55, 0.5], floor: 0.6,
    things: [{ name: "barrier", at: [-0.42, -0.2, 0.75], size: 1.15, turn: [0.75] }, { name: "barrier", at: [0.0, -0.2, 0.35], size: 1.15, turn: [0.75] }, { name: "barrier", at: [0.42, -0.2, -0.05], size: 1.15, turn: [0.75] }],
    him: { at: [0.32, 0, -0.5], turn: [-0.5], stance: { jaw: 0.6, near: [28, 4, 38], far: [-28, 4, 38], bow: 0.35 } },
  },
  // Through the fan, from the side the wind comes out of.
  cool_down: {
    kind: "block", eye: { from: [0, 0.1, 2], to: [0, 0.08, 0], sees: 28 }, middle: [0.5, 0.45],
    him: { at: [0, -0.06, -0.4], looks: 0, stance: { yaw: 0, eyes: 0.15, jaw: 0.3, nod: -0.3 } },
    things: [{ name: "fan", at: [0, -0.42, 0.3], size: 1.75 }],
    marks: [["frost", 0.5, 0.5, 1.1]],
  },
  // From the side: what he calls goes out small, and comes back as high as the picture.
  air_horn: {
    kind: "scare", tone: 0, eye: { from: [0, 0.08, 2.6], to: [0, 0.08, 0], sees: 27 }, middle: [0.45, 0.45], burst: [0.2, 0.4],
    him: { at: [-0.52, 0, 0], turn: [1.0], stance: { yaw: 0, jaw: 1.5, eyes: 1.2, bow: 0.05, near: [30, 22, 16], far: [-30, 22, 16], curl: 0.3 } },
    things: [{ name: "echo", at: [1.0, 0.1, 0], size: 1 }],
  },
  // From the side: a small mouth at one end, and what comes out of the other.
  louder: {
    kind: "crowd", eye: { from: [0, 0.1, 2.4], to: [0, 0.08, 0], sees: 27 }, middle: [0.55, 0.45],
    him: { at: [-0.46, 0, 0], turn: [1.2], stance: { yaw: 0, jaw: 1.2, bow: 0.15, near: [16, 10, 40], far: [-16, 0, 40], curl: 1 } },
    things: [{ name: "gramophone", at: [0.16, 0.02, 0.1], size: 2.1, turn: [0.3, 0, 0.15] }],
  },
  // From the front row: the bar bends, and so does he.
  bet_i_can: {
    kind: "crowd", eye: { from: [0, -0.4, 2.3], to: [0, 0.1, 0], sees: 32 }, middle: [0.5, 0.45],
    him: { at: [0, -0.02, 0], stance: { yaw: 0, crouch: 0.6, wide: 1, eyes: 1.4, jaw: 0, near: [26, 44, 8], far: [-26, 44, 8], curl: 1.6 } },
    things: [{ name: "barbell", at: [0, 0.42, 0.06], size: 1.5 }],
  },
  // They have left his hand, and are nearly in our lap.
  double_dare: {
    kind: "crowd", eye: { from: [0, 0.1, 1.8], to: [0, 0.08, 0], sees: 34 }, middle: [0.5, 0.45],
    him: { at: [0.3, 0.04, -0.7], stance: { yaw: -0.3, jaw: 0.8, near: [30, -10, 10], far: [-34, 20, 44], curl: -0.1 } },
    things: [{ name: "die", at: [-0.22, 0.2, 0.55], size: 0.95, turn: [0.5, 0.4, 0.2] }, { name: "die", at: [0.16, -0.12, 0.8], size: 0.95, turn: [-0.6, 0.3, -0.4] }],
  },
  // A sleeve with nobody's arm in it, and the two cards it hands him. All of it lies in the middle strip, the most a card of seven lines shows.
  nothing_up: {
    kind: "crowd", eye: { from: [0, 0, 2.3], to: [0, 0, 0], sees: 27 }, middle: [0.5, 0.5], crowd: "away",
    things: [
      { name: "empty_sleeve", at: [0.08, 0.03, 0], size: .73, turn: [0.1, -0.62, -1.28] },
      { name: "one_card", at: [-0.27, 0.01, 0.3], size: 0.55, turn: [0.35, 0, 0.42] },
      { name: "one_card", at: [-0.51, -0.02, 0.1], size: 0.55, turn: [-0.45, 0, -0.3] },
    ],
  },
  // What he sees through his glasses.
  sneak_peek: {
    kind: "desk", eye: { from: [0, 0, 2.2], to: [0, 0, 0], sees: 27 }, middle: [0.5, 0.5], edge: null,
    things: [{ name: "two_rounds", at: [0, 0, -0.2] }],
    people: [{ at: [-0.2, -0.02, 0], tall: 0.44, turn: [0.9] }, { at: [0.26, 0.06, -0.05], tall: 0.36, turn: [-0.3] }],
  },
  // It sleeps next to us, and he goes past it on the tips of his toes.
  quiet_set: {
    kind: "calm", eye: { from: [0, -0.1, 2.6], to: [0, 0.02, 0], sees: 25 }, middle: [0.5, 0.5],
    him: { at: [0.22, 0.04, -0.5], turn: [-0.9], stance: { up: 0, bow: 0.3, stepNear: 0.9, stepFar: -0.3, liftNear: 8, near: [10, 12, 34], far: [-34, 24, 6], jaw: 0, eyes: 1.2, curl: 1.2 } },
    people: [{ at: [-0.36, -0.12, 0.7], tall: 0.5, turn: [0.5, 0, 0.35], sleeps: true, thrown: 0 }],
    marks: [["zz", 0.26, 0.24, 0.34]],
  },
  // Behind his own two hands, with room for one eye.
  peekaboo: {
    kind: "scare", tone: 1, eye: { from: [0, 0.15, 1.7], to: [0, 0.13, 0], sees: 32 }, middle: [0.5, 0.45], burst: [0.5, 0.4],
    him: { at: [0, 0.0, -0.2], stance: { yaw: 0, eyes: 1.4, jaw: 0.6, near: [30, -10, 10], far: [-30, -10, 10] } },
    things: [{ name: "wave", at: [-0.26, -0.02, 0.42], size: 0.8, turn: [Math.PI, 0, 0.06] }, { name: "wave", at: [0.3, -0.1, 0.42], size: 0.8, turn: [Math.PI, 0, -0.35] }],
  },
  // From high up: one of them in a hard round light on a bare floor, and its shadow is longer than it is.
  musical_chairs: {
    kind: "dread", eye: { from: [0, 2, 2.1], to: [0.04, -0.12, -0.06], sees: 23 }, middle: [0.5, 0.5],
    things: [{ name: "spot", at: [0.04, -0.3, -0.06], size: 1.25, turn: [0, -Math.PI / 2] }],
    people: [{ at: [-0.24, 0.02, 0.24], tall: 0.55, turn: [0.5, -0.2], gasps: true, thrown: 0.7 }, { at: [0.09, -0.27, -0.2], tall: 1.05, turn: [0.28, -Math.PI / 2, -0.62], thrown: 0.7, shade: [0x3a2458, 0x3a2458] }],
  },
  // From the side: he is all the way down to it with both hands out, and it has stars for eyes.
  short_circuit: {
    kind: "scare", tone: 2, eye: { from: [0, 0, 2.6], to: [0, 0, 0], sees: 26 }, middle: [0.45, 0.5], burst: [0.3, 0.5],
    him: { at: [0.5, 0.05, -0.1], size: 1.05, turn: [-0.95], stance: { yaw: 0, bow: 0.65, crouch: 0.4, jaw: 0.9, nod: -0.2, near: [26, 22, 40], far: [-26, 22, 40], curl: 0 } },
    people: [{ at: [-0.52, -0.5, 0.1], tall: 1.5, turn: [0.5] }],
    things: [-0.585, -0.515].map((x) => ({ name: "star" as const, at: [x, 0.14, 0.3] as const, size: 0.09, shade: [0xffb000, 0xffb000] as const })),
  },
  // His wall: every night of it, and the stroke he is at.
  tally_marks: {
    kind: "bars", tone: 2, eye: { from: [0, 0, 1.8], to: [0, 0, 0], sees: 32 }, middle: [0.5, 0.5], floor: null,
    things: [{ name: "grip", at: [0.12, -0.24, 0.1], size: 0.95 }, { name: "chalk", at: [0.17, -0.02, 0.2], size: 1.4, turn: [0, 0, 1.2] }],
    marks: [["tally", 0.2, 0.24, 0.32], ["tally", 0.4, 0.2, 0.32], ["tally", 0.62, 0.24, 0.32], ["tally", 0.82, 0.2, 0.32], ["tally", 0.2, 0.52, 0.32]],
  },
  // From the ground: it is only a thumb, but it is a big one.
  like_sub: {
    kind: "crowd", eye: { from: [-0.2, -0.5, 2.1], to: [0, 0.18, 0], sees: 40 }, middle: [0.5, 0.45],
    things: [{ name: "thumb", at: [0.05, -0.1, 0], size: 2.5, turn: [0.2] }],
    marks: [["stars", 0.76, 0.3, 0.5]],
  },
  // From behind the camera: its back, its lamp, and him a long way off in the light.
  going_live: {
    kind: "crowd", eye: { from: [0, 0.1, 2.4], to: [0, 0.06, 0], sees: 28 }, middle: [0.5, 0.5], crowd: "away",
    him: { at: [0.26, -0.02, -0.9], size: 0.85, stance: { yaw: -0.2, jaw: 1, near: [44, 30, 10], far: [-44, 10, 14], curl: 0 } },
    things: [{ name: "film_camera", at: [-0.26, -0.02, 0.6], size: 0.95, turn: [0.25] }],
  },
  // From behind him, sat on the floor before his ring of light.
  live_stream: {
    kind: "crowd", eye: { from: [0, 0, 2.6], to: [0, 0.02, 0], sees: 27 }, middle: [0.5, 0.5], crowd: "away",
    him: { at: [0, -0.18, 0.2], size: 0.95, turn: [Math.PI], stance: { stepNear: 1.4, stepFar: 1.4, near: [34, 26, 14], far: [-30, -20, 20], tilt: 0.14 }, shade: [0x120c34, 0x120c34] },
    things: [{ name: "halo", at: [0, 0.12, -0.4], size: 1 }],
    marks: [["hearts", 0.8, 0.3, 0.5]],
  },
  // From the roof: he goes round, and they go everywhere.
  mosh_pit: {
    kind: "scare", tone: 1, eye: { from: [0, 1.9, 1.5], to: [0, 0, 0], sees: 27 }, middle: [0.5, 0.5], burst: [0.5, 0.5],
    him: { at: [0, -0.1, 0], turn: [0, 0, 0.16], stance: { yaw: 0.5, nod: -0.2, jaw: 0.8, wide: 1, near: [52, 14, 10], far: [-52, 14, 10], curl: 0.4 } },
    people: [{ at: [-0.72, 0, -0.2], tall: 0.36, turn: [0.28, -0.9, 1.1], gasps: true, thrown: 1 }, { at: [0.7, 0, -0.26], tall: 0.36, turn: [0.28, -0.9, -0.9], gasps: true, thrown: 1 }, { at: [-0.56, 0, 0.42], tall: 0.36, turn: [0.28, -0.9, 2.2], gasps: true, thrown: 1 }, { at: [0.6, 0, 0.4], tall: 0.36, turn: [0.28, -0.9, -2.2], gasps: true, thrown: 1 }],
  },
  // It is under the bell when he rings it.
  ringing_ears: {
    kind: "dread", eye: { from: [0, -0.35, 2], to: [0, 0.04, 0], sees: 32 }, middle: [0.5, 0.5],
    things: [{ name: "hand_bell", at: [0, 0.42, 0], size: 3 }],
    people: [{ at: [0, -0.345, 0.1], tall: 0.3, turn: [0.28], gasps: true, thrown: 0.2 }],
    marks: [["rings", 0.8, 0.5, 0.6]],
  },
  // It walks by itself, till one sees the feet.
  speaker_stack: {
    kind: "bars", tone: 1, eye: { from: [0, -0.1, 2.8], to: [0, 0.08, 0], sees: 28 }, middle: [0.5, 0.5], floor: 0.86,
    him: { at: [0, -0.02, -0.12], stance: { yaw: 0.2, near: [32, 6, 40], far: [-32, 2, 40], stepNear: 0.5, stepFar: -0.4, curl: 1 } },
    things: [{ name: "speaker_box", at: [0, 0.0, 0.42], size: 0.95, turn: [0.15, 0, 0.04] }, { name: "speaker_box", at: [-0.02, 0.62, 0.4], size: 0.85, turn: [0.05, 0, -0.06] }],
  },
  // From out in the dark: a tent with a lamp in it, and what the lamp shows of who is in there.
  overnight: {
    kind: "dread", eye: { from: [0, -0.05, 2.8], to: [0, -0.02, 0], sees: 26 }, middle: [0.5, 0.5],
    him: { at: [0.02, -0.08, -0.02], size: 0.78, stance: { yaw: -0.4, near: [34, 40, 16], far: [-40, 30, 16], jaw: 0.6, curl: 1.3 }, shade: [0x5a2a10, 0xfff3c8] },
    things: [{ name: "tent", at: [0, 0.03, 0], size: 0.95 }],
    people: [{ at: [0.62, -0.3, 0.6], tall: 0.36, turn: [Math.PI - 0.2] }],
  },
  // From the pillow: two feet under the blanket, and who stands at the end of the bed.
  night_terrors: {
    kind: "dread", eye: { from: [0, 0.12, 2.3], to: [0, 0.02, 0], sees: 29 }, middle: [0.5, 0.45],
    him: { at: [0, 0.02, -0.6], size: 1.15, stance: { yaw: 0, nod: 0.25, jaw: 0.4, near: [36, 10, 30], far: [-36, 10, 30], curl: 1.4 }, shade: [0x120818, 0xfff3c8] },
    things: [{ name: "bed_foot", at: [0, -0.26, 0.5], size: 0.85 }],
  },
  // A bulb, and what cannot keep away from it.
  flicker: {
    kind: "dread", eye: { from: [0, 0, 2], to: [0, 0.02, 0], sees: 30 }, middle: [0.5, 0.5],
    things: [{ name: "bulb", at: [-0.06, -0.06, 0], size: 2.5 }],
    people: [{ at: [0.42, -0.1, 0.1], tall: 0.56, turn: [-0.6, 0, -0.2], thrown: 0.4 }],
    marks: [["glow", 0.46, 0.56, 0.9]],
  },
  // The torch is under his chin.
  ghost_story: {
    kind: "dread", eye: { from: [0, 0.0, 1.6], to: [0, 0.12, 0], sees: 32 }, middle: [0.5, 0.45],
    him: { at: [0, 0, 0], stance: { yaw: 0, jaw: 0.7, eyes: 1.3, nod: 0.1, near: [8, -2, 40], far: [-34, 22, 26], curl: 1.4 } },
    things: [{ name: "flashlight", at: [0.04, -0.2, 0.42], size: 1.1, turn: [0, 0, Math.PI / 2] }],
    lamp: { from: [0, -3, 2.4], key: 1.6, sky: 0.12, rim: 0.3 },
  },
  // His eyes in one gap of the slats and his grin in the next, in the brown of his own fur (2026-12-25: a slat hid the furry one's eyes).
  monster_vents: {
    kind: "dread", eye: { from: [0, 0, 1.9], to: [0, 0, 0], sees: 30 }, middle: [0.5, 0.5],
    him: { at: [0, -0.2, -0.3], size: 1.75, stance: { yaw: 0, jaw: 0.6, near: [30, -10, 10], far: [-30, -10, 10] }, shade: [0x7a4018, 0xfff3c8] },
    things: [{ name: "grille", at: [0, 0, 0.12], size: 0.95 }],
  },
  // A hill in the bed, with eyes.
  under_covers: {
    kind: "block", eye: { from: [0, -0.05, 2.4], to: [0, 0, 0], sees: 27 }, middle: [0.5, 0.5],
    things: [{ name: "den", at: [0, -0.14, 0], size: 0.9 }, { name: "own_head", at: [0, -0.14, 0.4], size: 1.24, turn: [0, 0.06, 0] }],
    people: [{ at: [0.24, 0.42, 0], tall: 0.36, turn: [0, 0.2, -0.15] }],
  },
  // Down the row of them: each has it from the one behind and tells the next, and the last, who is next to us, has heard the worst of it.
  across_hall: {
    kind: "dread", eye: { from: [0, 0.05, 2.4], to: [0, 0, 0], sees: 28 }, middle: [0.5, 0.5],
    people: [{ at: [-0.78, 0.08, -0.1], tall: 0.6, turn: [1.1, 0, -0.25], gasps: true, thrown: 0 }, { at: [-0.14, 0.02, 0.05], tall: 0.68, turn: [1.0, 0, -0.25], gasps: true, thrown: 0.45 }, { at: [0.6, 0, 0.2], tall: 0.78, turn: [0.28, 0, 0.1], gasps: true, thrown: 1 }],
    marks: [["rings", 0.29, 0.52, 0.2], ["rings", 0.58, 0.52, 0.26]],
  },
  // From the end of his own arm, over everybody's heads.
  group_photo: {
    kind: "crowd", eye: { from: [0.2, 1.1, 1.7], to: [0, 0.1, 0], sees: 34, tips: 0.12 }, middle: [0.5, 0.5], crowd: "away",
    him: { at: [0, 0, 0], stance: { yaw: 0, nod: -0.4, jaw: 1, near: [42, 6, 14], far: [-42, 6, 14] } },
    people: [{ at: [-0.42, 0, 0.18], tall: 0.56, turn: [0.28, -0.4, 0.2] }, { at: [0.44, 0, 0.18], tall: 0.56, turn: [0.28, -0.4, -0.2], gasps: true }, { at: [-0.16, -0.12, 0.4], tall: 0.42, turn: [0.28, -0.4] }],
    marks: [["flash", 0.86, 0.14, 0.4]],
  },
  // From over the balloon, down its string.
  bring_friend: {
    kind: "scare", tone: 1, eye: { from: [0.1, 1.9, 1.0], to: [0, 0.2, 0], sees: 36 }, middle: [0.5, 0.45], burst: [0.6, 0.6],
    him: { at: [0.2, -0.3, 0], stance: { yaw: -0.1, nod: -0.7, jaw: 0.8, near: [30, -8, 10], far: [-18, 44, 22], curl: 1.4 } },
    things: [{ name: "balloon", at: [-0.05, 0.42, 0.28], size: 1.35, turn: [0, 0.1, 0.1] }],
    people: [{ at: [0.66, -0.2, 0.2], tall: 0.4, turn: [0, -0.7] }],
  },
  // Along the row as it falls, toward us.
  domino: {
    kind: "scare", tone: 3, eye: { from: [-0.5, 0.35, 1.9], to: [0.05, -0.04, 0], sees: 32 }, middle: [0.5, 0.5], burst: [0.7, 0.3],
    things: [
      ...([[0.72, 1.1], [0.5, 0.92], [0.28, 0.7], [0.06, 0.46], [-0.16, 0.22], [-0.4, 0]] as const).map(([x, falls]) => ({ name: "domino" as const, at: [x - 0.2 * falls, -0.1 - 0.09 * falls, 0.2 - x * 0.9 + 0.16 * falls] as const, size: 0.95, turn: [-0.85, falls] as const })),
      { name: "taps", at: [0.62, 0.1, -0.35], size: 1.5 },
    ],
    people: [{ at: [-0.62, -0.2, 0.8], tall: 0.36, turn: [Math.PI - 0.5], gasps: true }],
  },
  // He has hold of the post, and the wind has hold of him.
  brace: {
    kind: "block", eye: { from: [0, 0, 2.8], to: [0, 0, 0], sees: 26 }, middle: [0.5, 0.5],
    him: { at: [0.06, 0.08, 0], turn: [0.5, 0, -1.35], stance: { near: [16, 44, 20], far: [-10, 46, 22], jaw: 0.9, eyes: 1.5, stepNear: 0.5, stepFar: -0.6, wide: 0.6, curl: 1.4 } },
    things: [{ name: "dark_bar", at: [0.56, 0, 0.14] }],
    marks: [["dash", 0.12, 0.3, 0.3], ["dash", 0.16, 0.74, 0.3]],
  },
  // The sign is for whoever is behind us.
  not_you: {
    kind: "bars", tone: 1, eye: { from: [0, -0.2, 1.8], to: [0, 0.1, 0], sees: 34 }, middle: [0.5, 0.45], floor: null,
    him: { at: [0.26, -0.02, -0.5], looks: 0, stance: { yaw: -0.2, jaw: 0, eyes: 0.6, near: [20, 16, 36], far: [-28, 10, 40], curl: 1.4 } },
    things: [{ name: "stop_sign", at: [-0.1, -0.42, 0.45], size: 1.6, turn: [0, 0, 0.1] }],
  },
  // From the side: he brings the cupboard, and there is the door it goes in front of.
  carry_set: {
    kind: "bars", tone: 0, eye: { from: [0, 0.05, 2.9], to: [0, 0.14, 0], sees: 30 }, middle: [0.5, 0.5], floor: 0.88,
    him: { at: [-0.3, -0.14, 0], size: 0.8, turn: [1.0], stance: { stepNear: 0.9, stepFar: -0.8, near: [28, 48, 8], far: [-28, 48, 8], jaw: 0.4, curl: 1 } },
    things: [{ name: "cupboard", at: [-0.26, 0.52, 0.05], size: 0.85, turn: [0.35, 0, -0.08] }, { name: "shut_door", at: [0.78, 0.12, -0.3], size: 1.05, turn: [-0.35] }],
  },
  // One arm along the shelf, and all that was on it.
  clear_shelves: {
    kind: "block", eye: { from: [0, 0.05, 2], to: [0, 0.05, 0], sees: 30 }, middle: [0.5, 0.5],
    things: [{ name: "shelves", at: [0, 0.08, -0.15] }, { name: "shove", at: [-0.08, -0.02, 0.12], size: 0.72, turn: [0, 0, 0.3] }, { name: "teddy", at: [0.14, 0.02, 0.1], size: 0.62, turn: [0.2, 0, -0.5] }, { name: "parcel", at: [0.36, 0.1, 0.1], size: 0.7, turn: [0.3, 0, -0.9] }, { name: "bin", at: [0.56, -0.12, 0.15], size: 0.6, turn: [0, 0, -1.1] }],
    marks: [["dash", 0.3, 0.3, 0.2]],
  },
  // As a waiter brings it: a tray on his fingers, and bars on it with a bow round them.
  bars_house: {
    kind: "bars", tone: 0, eye: { from: [0, -0.05, 2], to: [0, 0.02, 0], sees: 29 }, middle: [0.5, 0.5], floor: null,
    things: [{ name: "gift_bars", at: [0.02, 0.18, 0], size: 1.05, turn: [0.2] }, { name: "salver", at: [0.02, -0.12, 0.05], size: 1 }],
    marks: [["stars", 0.76, 0.28, 0.4]],
  },
  // On the top of the hill, throwing it away.
  giveaway: {
    kind: "gift", eye: { from: [0, -0.45, 2.7], to: [0, 0.1, 0], sees: 32 }, middle: [0.5, 0.45],
    him: { at: [0, 0.32, 0], size: 0.72, stance: { yaw: 0, jaw: 1, near: [40, 40, 14], far: [-40, 40, 14], curl: -0.3, wide: 0.8 } },
    things: [{ name: "heap", at: [0, -0.2, 0.05], size: 0.95 }],
    marks: [["money", 0.2, 0.28, 0.5], ["money", 0.8, 0.28, 0.5]],
  },
  // Elbows on the table: his fist, and its foot.
  bet_cant: {
    kind: "scare", tone: 3, eye: { from: [0, 0.08, 2], to: [0, 0, 0], sees: 28 }, middle: [0.5, 0.45], burst: [0.5, 0.35],
    things: [{ name: "table", at: [0, -0.4, 0] }, { name: "wrestles", at: [-0.12, -0.02, 0.05], size: 0.95 }],
    people: [{ at: [0.32, -0.04, 0], tall: 0.62, turn: [-0.4], gasps: true }],
  },
  // His open paw, and a stack of money in it.
  pay_you_to_get_in: {
    kind: "scare", tone: 3, eye: { from: [0, 0.3, 2], to: [0, 0, 0], sees: 28 }, middle: [0.5, 0.45], burst: [0.42, 0.42],
    things: [{ name: "pays", at: [-0.2, -0.06, 0.1], size: 1.02 }],
    people: [{ at: [0.36, 0, 0], tall: 0.7, turn: [-0.4], gasps: true }],
  },
  // From under the cup, which is bigger than he is.
  winner_takes: {
    kind: "crowd", eye: { from: [0, -0.5, 2.2], to: [0, 0.34, 0], sees: 42 }, middle: [0.5, 0.5],
    him: { at: [0, -0.12, -0.1], stance: { yaw: 0, nod: -0.5, jaw: 1, near: [22, 48, 14], far: [-22, 48, 14], curl: 0.4 } },
    things: [{ name: "cup", at: [0, 0.62, 0.12], size: 1.7 }],
    marks: [["confetti", 0.18, 0.34, 0.6], ["confetti", 0.84, 0.34, 0.6]],
  },
  // The lamp comes down till there is only as much light as it stands in.
  lights_low: {
    kind: "dread", eye: { from: [0, 0, 2.2], to: [0, 0, 0], sees: 29 }, middle: [0.5, 0.5],
    things: [{ name: "low_lamp", at: [0, 0.3, 0], size: 1 }],
    people: [{ at: [0, -0.32, 0.05], tall: 0.36, turn: [0.28] }],
    marks: [["glow", 0.5, 0.84, 0.7]],
  },
  // It is a very small house, or he is very glad.
  house: {
    kind: "gift", eye: { from: [0, 0, 2.3], to: [0, 0.02, 0], sees: 32 }, middle: [0.5, 0.5],
    him: { at: [0, 0.06, -0.4], size: 1.25, stance: { yaw: 0, jaw: 0.8, nod: 0.25, near: [34, 0, 34], far: [-34, 0, 34], curl: 1 } },
    things: [{ name: "house", at: [0, -0.36, 0.45], size: 1, turn: [0.25] }],
    people: [{ at: [0.42, -0.3, 0.7], tall: 0.24, turn: [-0.4] }],
  },
  // He rides it.
  go_viral: {
    kind: "crowd", eye: { from: [0, -0.1, 2.8], to: [0, 0.06, 0], sees: 28 }, middle: [0.5, 0.45],
    him: { at: [-0.16, 0.24, 0], size: 0.72, turn: [0.9, 0, -0.35], stance: { jaw: 1, near: [44, 40, 6], far: [-26, -6, 30], stepNear: 1.3, stepFar: 1.1, curl: 0.4 } },
    things: [{ name: "cannon", at: [0.02, -0.08, 0], size: 1.5, turn: [0.2, 0, 0.42] }],
    marks: [["confetti", 0.78, 0.2, 0.7]],
  },
  // What he sees from the stage: every one of them on its feet.
  crowd_wild: {
    kind: "crowd", eye: { from: [0, 0.3, 2.4], to: [0, 0, 0], sees: 30 }, middle: [0.5, 0.45], crowd: "away",
    him: { at: [0, -0.42, 1], size: 0.7, turn: [Math.PI], stance: { near: [38, 46, 10], far: [-38, 46, 10], curl: 0 }, shade: [0x0c1036, 0x0c1036] },
    people: [-0.8, -0.4, 0, 0.4, 0.8].flatMap((x, k) => [{ at: [x, 0.36 + (k % 2) * 0.05, -0.5] as const, tall: 0.42, turn: [0.28 - x * 0.4] as const, gasps: true, thrown: (k % 2) * 0.6 }, { at: [x + 0.2, 0.02 - (k % 2) * 0.05, -0.1] as const, tall: 0.42, turn: [0.28 - x * 0.4] as const, gasps: true, thrown: 0.4 }].slice(0, k === 4 ? 1 : 2)),
  },
  // The curtain is open as far as his face is wide.
  big_reveal: {
    kind: "scare", tone: 2, eye: { from: [0, 0.14, 1.7], to: [0, 0.14, 0], sees: 28 }, middle: [0.5, 0.48], burst: [0.5, 0.45],
    him: { at: [0, 0, -0.2], size: 1.1, stance: { yaw: 0, jaw: 1, eyes: 1.3, near: [22, -10, 10], far: [-22, -10, 10] } },
    things: [{ name: "curtain_gap", at: [0, 0.12, 0.25], size: 0.72 }],
  },
  // Dark glasses, his arms folded, and a star as big as the stage behind him.
  megaphone: {
    kind: "crowd", eye: { from: [0, 0.06, 2.4], to: [0, 0.06, 0], sees: 29 }, middle: [0.5, 0.5], crowd: "away",
    him: { at: [0, -0.06, 0.1], size: 0.86, stance: { yaw: 0, jaw: 0.7, tilt: 0.12, near: [34, 46, 10], far: [-26, -6, 20], curl: 1 }, holds: { name: "shades" } },
    things: [{ name: "star", at: [0, 0.03, -0.5], size: 1.4 }],
  },
  // One of them, and one of them again: the second stands a little beside itself.
  knitted: {
    kind: "dread", eye: { from: [0, 0.02, 2.4], to: [0, 0.02, 0], sees: 27 }, middle: [0.5, 0.5],
    people: [{ at: [0.42, 0.06, -0.3], tall: 0.95, turn: [0.28], shade: [0x8878c4, 0xd9d0f6] }, { at: [-0.24, -0.02, 0.1], tall: 0.88, turn: [0.28] }],
    marks: [["frost", 0.1, 0.24, 0.3], ["frost", 0.88, 0.24, 0.3]],
  },
  // The moment before they meet.
  make_noise: {
    kind: "crowd", eye: { from: [0, 0, 2.4], to: [0, 0.08, 0], sees: 30 }, middle: [0.5, 0.5],
    him: { at: [0, 0, 0], stance: { yaw: 0, jaw: 1.2, eyes: 0.2, near: [50, 14, 10], far: [-50, 14, 10], curl: 1 } },
    things: [{ name: "cymbal", at: [0.56, 0.14, 0.2], size: 1, turn: [-0.75] }, { name: "cymbal", at: [-0.56, 0.14, 0.2], size: 1, turn: [0.75] }],
  },
  // The lock, near; what it locks, far off and small.
  hundred_days: {
    kind: "bars", tone: 2, eye: { from: [0, 0, 2], to: [0, 0, 0], sees: 30 }, middle: [0.5, 0.5], floor: 0.72,
    things: [{ name: "lock", at: [-0.2, 0.02, 0.4], size: 1.25, turn: [0.3, 0, -0.06] }, { name: "taps", at: [-0.12, 0.3, 0.4], size: 0.7, turn: [0, 0, 0] }, { name: "small_cage", at: [0.42, -0.1, -0.9], size: 0.55, turn: [-0.3] }],
    people: [{ at: [0.42, -0.1, -0.9], tall: 0.42, turn: [0.1] }],
  },
  // It is late, and that is a large cup.
  night_shift: {
    kind: "desk", eye: { from: [0, 0.1, 2], to: [0, 0.08, 0], sees: 30 }, middle: [0.5, 0.55],
    him: { at: [0, -0.02, -0.35], stance: { yaw: 0, nod: 0.1, eyes: 0.42, jaw: 0, near: [30, -40, 10], far: [-30, -40, 10] } },
    things: [{ name: "big_mug", at: [0, -0.32, 0.35], size: 0.85 }],
  },
  // From the side: it has the edge by its legs and nothing under it, and he bends down to see how it does.
  cut_to_black: {
    kind: "scare", tone: 3, eye: { from: [0, 0, 2.6], to: [0, 0, 0], sees: 28 }, middle: [0.5, 0.5], burst: [0.62, 0.55],
    him: { at: [-0.4, 0.28, 0], size: 0.72, turn: [0.95], stance: { yaw: 0, bow: 0.7, nod: 0.3, jaw: 0.6, near: [24, -4, 26], far: [-24, 4, 20] } },
    things: [{ name: "ledge", at: [-0.18, -0.08, 0] }, { name: "holds_on", at: [-0.15, -0.06, 0.2] }],
    people: [{ at: [0.26, -0.3, 0.05], tall: 0.66, turn: [0, 0, 0.3], gasps: true, thrown: 0.9 }],
  },
  // From the floor before his feet: his back is against the door, and what is behind it looks out over him.
  final_round: {
    kind: "bars", tone: 2, eye: { from: [0, -0.35, 2], to: [0, 0.12, 0], sees: 38 }, middle: [0.5, 0.5], floor: null,
    him: { at: [0, -0.04, 0], stance: { yaw: 0, crouch: 0.5, wide: 1.4, jaw: 0.3, eyes: 1.3, near: [62, 30, -4], far: [-62, 30, -4], stepNear: 0.8, stepFar: 0.8, curl: 0 }, palms: [[-1.4, 0, 0], [-1.4, 0, 0]] },
    things: [{ name: "forced_door", at: [0, 0.18, -0.35], size: 0.84 }],
  },
  // Three of them at the door, and one is far too big.
  trick_or_treat: {
    kind: "dread", eye: { from: [0, -0.2, 2.3], to: [0, 0.02, 0], sees: 28 }, middle: [0.5, 0.5],
    things: [{ name: "sheeted", at: [0, 0.06, 0], size: 0.98 }, { name: "grin", at: [0, 0.12, 0.32], size: 1.05 }, { name: "sheeted", at: [-0.56, -0.26, 0.25], size: 0.4, turn: [0.3] }, { name: "sheeted", at: [0.56, -0.26, 0.25], size: 0.4, turn: [-0.3] }, { name: "pumpkin", at: [0.2, -0.3, 0.5], size: 0.8 }],
  },
  // Nobody gets past these two.
  front_row: {
    kind: "crowd", eye: { from: [0, -0.1, 2.4], to: [0, 0.03, 0], sees: 29 }, middle: [0.5, 0.5], crowd: "away",
    him: { at: [0, -0.12, 0.3], size: 0.62, stance: { yaw: 0, jaw: 0.9, near: [30, -10, 10], far: [-30, -10, 10] } },
    people: [{ at: [-0.6, -0.42, 0], tall: 1.65, turn: [0.28] }, { at: [0.6, -0.42, 0], tall: 1.65, turn: [0.28] }],
    things: [-0.6, 0.6].map((x) => ({ name: "shades" as const, at: [x - 0.1, 0.215, 0.02] as const, size: 0.72 })),
  },
  // A heart in both his paws, and it is all for the one in the middle.
  superfan: {
    kind: "crowd", eye: { from: [0, 0.02, 1.9], to: [0, -0.02, 0], sees: 32 }, middle: [0.5, 0.45], crowd: "away",
    things: [{ name: "heart_hands", at: [0, 0, 0.2], size: 0.95 }],
    people: [{ at: [0, -0.1, -0.5], tall: 0.6, turn: [0.28] }],
    marks: [["hearts", 0.84, 0.24, 0.5]],
  },
  // Down the carpet to where he comes from, and he waves to both sides of it.
  premiere: {
    kind: "scare", tone: 3, eye: { from: [0, 0.35, 2.9], to: [0, -0.06, 0], sees: 26 }, middle: [0.5, 0.45], burst: [0.5, 0.3],
    him: { at: [0, 0.1, -0.5], size: 0.85, stance: { yaw: 0, jaw: 0.9, near: [46, 44, 4], far: [-30, 6, 20], stepNear: 0.7, stepFar: -0.4 } },
    things: [{ name: "carpet", at: [0, -0.33, 0], size: 0.9 }],
    marks: [["flash", 0.2, 0.26, 0.6], ["flash", 0.8, 0.34, 0.5]],
  },
  // Close, from the side: his thumb and two fingers turn the knob past its last mark, in the red of the lamp.
  eleven: {
    kind: "crowd", eye: { from: [0.1, 0, 1.6], to: [0.02, 0.02, 0], sees: 40 }, middle: [0.5, 0.5], crowd: "away",
    things: [{ name: "knob", at: [0.05, -0.02, 0] }, { name: "pinch", at: [0.05, -0.02, 0.05] }],
    lamp: { sky: 0.8, key: 0.9, spark: [[0.4, 0.3, 0.4], 0.8, 0xff4a3a] },
  },
  // It has his teeth. So has the next one.
  contagious: {
    kind: "dread", eye: { from: [0, 0.04, 2], to: [0, 0.02, 0], sees: 30 }, middle: [0.5, 0.5],
    people: [{ at: [0, -0.9, 0.1], tall: 2.3, turn: [0.28] }, { at: [-0.62, -0.42, -0.2], tall: 1.3, turn: [0.28] }, { at: [0.62, -0.42, -0.2], tall: 1.3, turn: [0.28] }],
    things: [{ name: "grin", at: [-0.125, -0.005, 0.34], size: 0.34 }, { name: "grin", at: [-0.66, 0.085, -0.04], size: 0.22 }, { name: "grin", at: [0.54, 0.085, -0.04], size: 0.22 }],
  },
  // It sleeps, and he fills it up.
  nightmare_fuel: {
    kind: "dread", eye: { from: [0, 0.05, 2], to: [0, 0.06, 0], sees: 35 }, middle: [0.5, 0.5],
    things: [{ name: "pouring", at: [0.13, 0.42, 0.05], size: 0.95 }, { name: "funnel", at: [-0.18, 0.06, 0.05], size: 0.6 }],
    people: [{ at: [-0.2, -0.24, 0], tall: 0.72, turn: [0.28], sleeps: true }],
  },
  // Two frames of one film.
  double_feature: {
    kind: "dread", eye: { from: [0, 0, 2.3], to: [0, 0, 0], sees: 28, tips: 0.22 }, middle: [0.5, 0.5],
    things: [{ name: "film", at: [0, 0, 0], size: 1 }],
    him: { at: [-0.37, -0.03, 0.1], size: 0.56, stance: { yaw: 0, jaw: 1, near: [30, 40, 14], far: [-30, 40, 14], curl: 0.4 } },
    people: [{ at: [0.37, 0, 0.1], tall: 0.5, turn: [0.28], gasps: true, thrown: 0.6 }],
  },
  // From the side: he goes first, and nobody lets go.
  conga_line: {
    kind: "scare", tone: 2, eye: { from: [0, 0, 2.6], to: [0, 0, 0], sees: 26, tips: -0.06 }, middle: [0.5, 0.5], burst: [0.7, 0.4],
    him: { at: [0.42, 0, 0], size: 0.9, turn: [1.15], stance: { stepNear: 1.1, stepFar: -0.4, near: [30, 40, 10], far: [-30, 30, 30], bow: -0.2, jaw: 1 } },
    people: [{ at: [-0.02, -0.02, 0.1], tall: 0.56, turn: [1.15], gasps: true }, { at: [-0.4, 0.06, 0.05], tall: 0.56, turn: [1.15], gasps: true, thrown: 0.4 }, { at: [-0.78, -0.02, 0], tall: 0.56, turn: [1.15], gasps: true }],
  },
  // There is always room for one more.
  packed_house: {
    kind: "bars", tone: 1, eye: { from: [0, 1.7, 1.25], to: [0, 0, 0.02], sees: 29 }, middle: [0.5, 0.5], floor: null,
    things: [{ name: "tin", at: [0, 0, 0], size: 0.95 }],
    people: [-0.42, -0.14, 0.14, 0.42].map((x) => ({ at: [x * 1.1, 0.13, 0.1] as const, tall: 0.54, turn: [0.28, -1.2, 0] as const })),
  },
  // They have never been so quick about anything: he at one end of it and it at the other.
  help_me_out: {
    kind: "bars", tone: 0, eye: { from: [0, 0, 2.7], to: [0, 0, 0], sees: 26 }, middle: [0.5, 0.5], floor: 0.86,
    him: { at: [-0.4, -0.05, 0], size: 0.85, turn: [0.9], stance: { stepNear: 0.8, stepFar: -0.6, near: [26, 40, 30], far: [-20, 40, 36], jaw: 0.6 } },
    things: [{ name: "bar", at: [0.04, 0.3, 0.2], size: 0.9, turn: [0, 0, Math.PI / 2] }],
    people: [{ at: [0.42, -0.02, 0.24], tall: 0.56, turn: [0.6] }],
  },
  // Nobody can say who is winning.
  cage_match: {
    kind: "block", eye: { from: [0, 0, 2.3], to: [0, 0, 0], sees: 30 }, middle: [0.5, 0.5],
    things: [{ name: "small_cage", at: [0, 0, 0], size: 0.8, turn: [0.12] }, { name: "fray", at: [0, 0, 0.08], size: 0.8 }],
    marks: [["stars", 0.78, 0.26, 0.4]],
  },
  // It is still a cage.
  deluxe_cage: {
    kind: "bars", tone: 1, eye: { from: [0, 0, 2.3], to: [0, 0.03, 0], sees: 30 }, middle: [0.5, 0.5], floor: null,
    things: [{ name: "gilt_cage", at: [0, 0, 0], size: 0.95 }],
    people: [{ at: [0, -0.1, 0], tall: 0.44, turn: [0.28] }],
    marks: [["stars", 0.76, 0.26, 0.45]],
  },
  // All of it at once, and round a corner.
  warehouse: {
    kind: "scare", tone: 1, eye: { from: [0, 0.05, 2.9], to: [0, 0.24, 0], sees: 33 }, middle: [0.5, 0.5], burst: [0.55, 0.4],
    him: { at: [-0.5, -0.06, 0], size: 0.8, turn: [1.2], stance: { stepNear: 1.1, stepFar: -1.1, bow: 0.4, near: [26, 16, 40], far: [-26, 16, 40], jaw: 0.8 } },
    things: [{ name: "trolley", at: [0.18, 0.06, 0], size: 0.85 }],
  },
  // Cut through the ground: how deep it lies, and how deep that is.
  bury_tape: {
    kind: "desk", eye: { from: [0, 0, 2.5], to: [0, 0, 0], sees: 30 }, middle: [0.5, 0.5],
    him: { at: [-0.44, 0.4, 0], size: 0.62, turn: [0.7], stance: { bow: 0.4, near: [20, 0, 34], far: [-16, 10, 36], curl: 1.4 }, holds: { name: "shovel", size: 0.9, grip: "both" } },
    things: [{ name: "soil", at: [0, -0.32, 0], size: 1 }, { name: "tape", at: [0.08, -0.38, 0.12], size: 0.95, turn: [0, 0, 0.3] }],
  },
  // On one foot, on a ball, and all three in the air.
  triple_dog: {
    kind: "crowd", eye: { from: [0, -0.1, 2.6], to: [0, 0.12, 0], sees: 34 }, middle: [0.5, 0.5], crowd: "away",
    him: { at: [0, 0.14, 0], size: 0.7, stance: { yaw: 0, nod: -0.2, jaw: 0.6, near: [40, 20, 14], far: [-40, 20, 14], liftNear: 26, stepNear: 1 } },
    things: [{ name: "ball", at: [0, -0.42, 0], size: 0.8 }, { name: "bone", at: [-0.46, 0.5, 0.1], size: 0.75, turn: [0, 0, 0.7] }, { name: "bone", at: [0, 0.76, 0.1], size: 0.75, turn: [0, 0, 0.1] }, { name: "bone", at: [0.46, 0.5, 0.1], size: 0.75, turn: [0, 0, -0.7] }],
  },
  // Down it goes, and he goes after it.
  jumble_sale: {
    kind: "gift", eye: { from: [0, 0.9, 2.5], to: [0, 0, 0], sees: 30 }, middle: [0.5, 0.5],
    him: { at: [-0.22, 0.22, 0.1], size: 0.72, turn: [0.9, 0, -0.5], stance: { near: [40, 44, 6], far: [-34, 40, 10], stepNear: 1.5, stepFar: 1.4, jaw: 1.1, bow: -0.2 } },
    things: [{ name: "slide", at: [0, -0.1, 0], size: 1 }, { name: "teddy", at: [0.32, -0.02, 0.12], size: 0.7, turn: [0, 0, -0.9] }, { name: "parcel", at: [0.6, -0.2, 0.12], size: 0.7, turn: [0.2, 0, -0.4] }],
  },
  // Gone, and not down yet.
  mic_drop: {
    kind: "calm", eye: { from: [0, 0, 2], to: [0, 0, 0], sees: 31 }, middle: [0.5, 0.5],
    things: [{ name: "let_go", at: [0.02, 0.24, 0], size: 0.95 }, { name: "mic", at: [0.06, -0.22, 0.1], size: 1.9, turn: [0.3, 0, 0.5] }],
    marks: [["dash", 0.42, 0.68, 0.16, 1.5]],
  },
  // Low in the hall: a long snout out between the bars, and the rope that has it.
  got_your_nose: {
    kind: "hall", eye: { from: [-1.5, 0.05, 3.3], to: [-0.6, -0.08, 0.5], sees: 21 }, middle: [0.55, 0.54], burst: [0.4, 0.24],
    others: [{ who: "enemy/beast_scp_939+curls", at: [-0.15, 0.2, 0.28], tall: 1.4, turn: [0.8] }],
    things: [
      { name: "noose", at: [-0.52, -0.26, 0.78], turn: [-0.35, 0.35] },
      ...[-1.14, -0.78, -0.42, -0.06, 0.3].map((x) => ({ name: "bar", at: [x, 0.15, 0.6], size: 1.3 }) as const),
    ],
  },
  // Down one side of the rope: SCP-939 has its near end and SCP-682 its far one, and the cage's door is between them.
  tug_of_war: {
    kind: "bars", tone: 1, eye: { from: [-1.1, 0.5, 2.5], to: [0.0, -0.1, -0.3], sees: 32 }, middle: [0.5, 0.52], floor: 0.45,
    others: [{ who: "enemy/beast_a3_scp_682+lowers", at: [1.1, 0.0, -1.66], tall: 1.2, turn: [0.45] }, { who: "enemy/beast_scp_939+springs", at: [-0.66, -0.02, 0.22], tall: 1.0, turn: [-Math.PI + 0.35] }],
    things: [{ name: "tug_rope", at: [0, 0, 0] }, { name: "way_out", at: [0.25, 0.3, -0.4], size: 1.1, turn: [-0.87] }],
  },
  // A side of the cage that turns about its middle: what stands on the one side of it goes in as what is on the other comes out.
  switcheroo: {
    kind: "bars", tone: 2, eye: { from: [0, 0.38, 3.2], to: [0, 0.02, 0], sees: 26 }, middle: [0.45, 0.4], floor: 0.6,
    others: [{ who: "enemy/beast_a2_scp_049", at: [-0.36, 0.02, 0.24], tall: 0.95, turn: [0.6] }, { who: "enemy/beast_a2_scp_3199", at: [0.45, 0.06, -0.2], tall: 1.1, turn: [0.5] }],
    things: [{ name: "turn_gate", at: [0, 0.12, 0] }],
    marks: [["arrow", 0.19, 0.8, 0.24, 3.3], ["arrow", 0.81, 0.32, 0.24]],
  },
};
