// Brings a body's joints to where a blow has them (blows.ts), and its feet to where a stride has them. It goes by the names
// of the bones (follow.ts), and does with those a file has: a limb of two parts bends at its elbow or its knee, so that a
// hand reaches and a foot stays on the ground; an arm in one piece is turned and pushed out from where it hangs, a leg in
// one piece is set out from the hip and drawn as long as it takes.

import * as THREE from "three";
import type { Aimed, Told } from "../../stage/director.ts";
import { shaken } from "../../stage/weight.ts";
import type { Blow, Borne, Foot, Hand, Pose, Sinks } from "./blows.ts";
import { BLOWS, SEEN } from "./blows.ts";
import type { Fallen } from "./falls.ts";
import type { fingersOf } from "./features.ts";
import type { Copying } from "./copies.ts";
import type { Jaws } from "./hinge.ts";
import type { Limb, Stands } from "./limbs.ts";
import { REACH, bends, limbOf, move, put, standsOf } from "./limbs.ts";
import { LEGS } from "./legs.ts";
import { cornerOf, holderOf, isWeapon, meshesOf, settle } from "./read.ts";
import type { Risen } from "./rises.ts";
import type { Stride } from "./steps.ts";

type Swing = NonNullable<Told["swing"]>;
/** How he stands ready (blows.ts `waits`): for which blow of his own, and how far, 0 to 1. */
export type Stance = { readonly blow: Blow | null; readonly far: number };
/** As he sets out in a blow, that one or another; and how much further open his breath has what is on a hinge, degrees. */
export type Ready = Stance & { readonly breath: number; /** What he copies as he stands (copies.ts), laid over that. */ readonly copies?: Copying | null };
const UNREADY: Ready = { blow: null, far: 0, breath: 0 };
type Part = keyof Pose;
const PARTS = ["hips", "trunk", "head", "front", "back", "hand", "holds", "other", "bears", "rides", "grips", "carved"] as const satisfies readonly Part[];
/** What he bears as it stands beside him at rest. */
const STOOD: Borne = { ahead: 0, up: 0, tips: 0 };
/** What a pose has of the parts it says nothing of. */
const ABSENT: Partial<Record<Part, object | number>> = { bears: STOOD, rides: STOOD, grips: { hand: 0, other: 0 }, carved: 0 };

const rad = THREE.MathUtils.degToRad, deg = THREE.MathUtils.radToDeg, lerp = THREE.MathUtils.lerp;
const part = (u: number, from: number, to: number): number => Math.min(1, Math.max(0, (u - from) / (to - from)));
const soft = (u: number): number => u * u * (3 - 2 * u);

type Words = Readonly<Record<string, number>>;
/** What stands in one alone is 0 in the other. */
const mixed = (x: Words, y: Words, k: number): Words => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((n) => [n, lerp(x[n] ?? 0, y[n] ?? 0, k)]));
/** From one pose to another, each part as far as `by` has it. */
function between(a: Pose, b: Pose, by: (part: Part) => number): Pose {
  const all = PARTS.map((name) => {
    const x: number | object = a[name] ?? ABSENT[name]!, y: number | object = b[name] ?? ABSENT[name]!, k = by(name);
    if (typeof x === "number") return [name, lerp(x, y as number, k)];
    return [name, mixed(x as Words, y as Words, k)];
  });
  return Object.fromEntries(all) as Pose;
}
/** A pose with `far` of what sinks further in it, of each part of him or of all. */
function sunk(a: Pose, by: Sinks, far: number | Felt): Pose {
  const all = PARTS.map((name) => {
    const x: number | object = a[name] ?? ABSENT[name]!, k = typeof far === "number" ? far : far[name], more = by[name] as number | Readonly<Record<string, number>> | undefined;
    if (more === undefined) return [name, x];
    return [name, typeof x === "number" ? x + (more as number) * k : Object.fromEntries(Object.entries(x).map(([n, v]) => [n, (v as number) + ((more as Record<string, number>)[n] ?? 0) * k]))];
  });
  return Object.fromEntries(all) as Pose;
}

/** When each part of him goes, in the time from drawn back to the blow, and from the blow to standing: the hips first and what he carries last; and back, what he carries first and the foot he stepped out with last. */
const STRIKES: Readonly<Record<Part, readonly [number, number]>> = { front: [0, 0.8], back: [0, 0.9], hips: [0, 0.92], head: [0, 1], trunk: [0.08, 1], other: [0, 1], hand: [0.12, 1], holds: [0.2, 1], bears: [0, 1], rides: [0, 0.9], grips: [0, 0.6], carved: [0.82, 1] };
const GATHERS: Readonly<Record<Part, readonly [number, number]>> = { hand: [0, 0.8], holds: [0, 0.8], other: [0, 0.8], trunk: [0.05, 0.85], head: [0, 0.7], hips: [0.1, 0.95], back: [0.3, 1], front: [0.35, 1], bears: [0.1, 1], rides: [0.1, 1], grips: [0.2, 1], carved: [0.3, 1] };

/** How much sooner his hand is off what he bears than it is down, as he falls. */
const OFF_IT = 3;
const lerpBorne = (a: Borne, b: Borne, k: number): Borne => mixed(a, b, k) as Borne;

/** How far of a kind of body whose arm hangs in one piece it can be pushed out, and whose leg is one piece it can be set out and drawn, as shares of its height and of the leg. */
const ONE = { out: 0.13, step: 1.3, tips: { flat: 0.3, heel: 0.7 }, long: [0.72, 1.3], sinks: 0.07 } as const;
/** What a Block does to one who has struck at it: his trunk and what he struck with are thrown up and back off it. */
const THROWN: Sinks = { hips: { ahead: -0.07 }, trunk: { bent: -34, turned: -14 }, head: { down: 12 }, hand: { at: 34, out: -0.1 }, holds: 40, other: { at: 24, out: -0.1 } };
/**
 * How he brings what a blow ends in up or down to where it is to land: his hands so far at the most, a foot so far, in his
 * heights; what he carries laid so much steeper at the most, degrees; and for each of his heights that is wanting his trunk
 * so many degrees nearer to upright, so much of them at the most, and his hips so much higher.
 */
const RAISES = { hands: 0.16, borne: 0.3, foot: 0.18, lays: 38, trunk: 75, bends: [-20, 26], hips: 0.22, sinks: [-0.05, 0.09] } as const;
/** How far up whoever he strikes a blow goes that does not say (blows.ts `Blow.at`), by what ends there, as a share of that one's height. */
const AT = { weapon: 0.56, hands: 0.62, head: 0.42, foot: 0.42, borne: 0.62, trunk: 0.5, nothing: 0 } as const;
/** How far behind the very first of it what a blow ends in still meets her with, in his heights. */
const FACE = 0.03;
/** How much of the way up to where it lands is how he lays what he carries, where a blow does not say (blows.ts `Blow.tips`). */
const TIPS = 0.6;
/** How long the arm is of one whose file has it all in one with what it carries, and where its shoulder is over the chest, in his heights. */
const ARM = 0.36, SHOULDER = [0.1, 0.17] as const;
/** From his ankle to the ball of his foot, and to the end of his heel, in his heights: what he stands on with the other end up. */
const BALL = 0.09, HEEL = 0.05;
/** How much higher his ankle is then, in his heights. */
const tipped = (heel: number): number => Math.sin(Math.abs(heel)) * (heel > 0 ? BALL : HEEL);

/** How late on its way to her what he has on a hinge shuts: the greater, the later. */
const SHUTS = 7;

/** An arm: with an elbow; in one piece from the shoulder; or the two hands and what they hold in one piece. */
type Arm = { readonly side: 1 | -1 } & (
  | { readonly as: "bends"; readonly limb: Limb }
  | { readonly as: "hangs"; readonly bone: THREE.Object3D; readonly rest: Stands; /** From the shoulder to its hand. */ readonly way: THREE.Vector3 }
  | { readonly as: "holds"; readonly bone: THREE.Object3D; readonly rest: Stands }
);
type Leg = { readonly side: 1 | -1 } & (
  | { readonly as: "bends"; readonly limb: Limb }
  | { readonly as: "hangs"; readonly bone: THREE.Object3D; readonly rest: Stands; /** From the hip to its sole. */ readonly way: THREE.Vector3 }
);

/** What a blow does to a body, by the way it takes one. */
export const HURTS = {
  /** His trunk goes back off it and his head after, what he holds is thrown up, and his knees give. */
  thrown: { hips: { ahead: -0.05, down: 0.08 }, trunk: { bent: -28, turned: -12 }, head: { down: -20 }, front: { ahead: 0.02 }, back: { ahead: -0.05 }, hand: { at: 34, out: 0.08 }, other: { at: 26, out: 0.12 }, bears: { ahead: -0.03, up: 0.02, tips: -9 }, rides: { ahead: -0.06, tips: 9 } },
  /** One who is long and thin folds over it, where it found him: his middle goes back from under him and his knees give, and his chest, his head and his arms come on over that. */
  folds: { hips: { ahead: -0.145, down: 0.16 }, trunk: { bent: 25, turned: -4 }, head: { down: 20 }, front: { ahead: 0.03 }, back: { ahead: -0.04 }, hand: { at: 22, out: 0.05 }, other: { at: 20, out: 0.05 }, bears: { ahead: -0.03, up: 0.02, tips: -9 }, rides: { ahead: -0.06, tips: 9 } },
  /** One as stiff as a door rocks back on his heels with all he has, and nothing of him gives but his knees, a little. */
  rocks: { hips: { ahead: -0.05, down: 0.1 }, trunk: { bent: -17, turned: -8 }, front: { ahead: 0.02 }, back: { ahead: -0.05 }, hand: { at: 9, out: 0.02 }, holds: 13, other: { at: 14, out: 0.05 } },
} as const satisfies Readonly<Record<string, Sinks>>;
export type HurtBy = keyof typeof HURTS;
type Feels = Readonly<Record<Part, readonly [late: number, takes: number, keeps: number]>>;
/**
 * When a blow gets to each part of him, ms after it lands, and how long it takes to have it whole there; and how much
 * longer than the stage bends him it is on it, above 1: his chest goes at once and is first to be back, his knees give under
 * that, what he holds comes after, and his head goes last and is up last.
 */
const THROWN_BACK: Feels = { trunk: [-18, 58, 1], front: [0, 50, 1], back: [0, 50, 1], hips: [14, 66, 1.3], hand: [10, 60, 1.2], other: [10, 60, 1.2], holds: [10, 60, 1.2], bears: [10, 60, 1.2], head: [36, 74, 1.8], rides: [14, 66, 1.3], grips: [0, 50, 1], carved: [0, 50, 1] };
/** One who folds has it from his middle out. */
const FEELS: Readonly<Record<HurtBy, Feels>> = { thrown: THROWN_BACK, rocks: THROWN_BACK, folds: { ...THROWN_BACK, hips: THROWN_BACK.trunk, trunk: [8, 66, 1.3] } };
/** How far into a blow that hit him each part of him is: 1 as far as an ordinary one has it. */
export type Felt = Readonly<Record<Part, number>>;
/** How much of him is the blow's, 0 to 1. */
const most = (far: Felt): number => Math.min(1, Math.max(...Object.values(far)));
const UNHURT: Felt = { hips: 0, trunk: 0, head: 0, front: 0, back: 0, hand: 0, holds: 0, other: 0, bears: 0, rides: 0, grips: 0, carved: 0 };
/**
 * What tells how far each part of him is into the blow he took last, picture after picture: `bend`, how far the stage
 * bends him by it, 0 to 1; `whole`, what that is of a blow so big; `ms`, how long ago it landed, or undefined for one that
 * is there at once. The next one finds each part of him where the last has it.
 */
export function feels(by: HurtBy): (bend: number, whole: number, ms?: number) => Felt {
  let felt = UNHURT, from = UNHURT, was = Number.POSITIVE_INFINITY;
  return (bend, whole, ms) => {
    if (bend <= 0) {
      was = Number.POSITIVE_INFINITY;
      return (felt = from = UNHURT);
    }
    if (ms !== undefined && ms < was) from = felt;
    was = ms ?? was;
    return (felt = Object.fromEntries(PARTS.map((name) => {
      const [late, takes, keeps] = FEELS[by][name];
      return [name, lerp(from[name], whole * bend ** (SEEN / keeps), ms === undefined ? 1 : soft(part(ms, late, late + takes)))];
    })) as Felt);
  };
}
/** And how far that is turned as it goes up, towards upright, degrees. */
const THROWS_UP = 38;

/** Where the hand that carries nothing sinks to on one who lies on his back, from its shoulder, in his heights: towards his feet, down, and to the one who plays. */
const SINKS = { down: 0.2, under: 0.05, before: 0.12 } as const;
/** How high over the floor his wrist is with the hand on it, and how far out from under his shoulder he props himself on it, in his heights; and how far towards his feet it is while he only lies. */
const PALM = 0.035, PROPS = 0.08, LAID = 0.24, ELBOW = 0.1, LIFTS = 0.09;

/** How long his hand stays out after what it gave, a share of the time he is held in it; and how small a thing is that is not there. */
const GIVEN = 0.3, NONE = 1e-4;

/** What hangs on him that his other hand goes to in a blow (blows.ts `Blow.takes`), and how far it is hitched up now, 0 to 1. */
type Taken = { readonly thing: string; readonly pulls: number };
/** How far up that is, in his heights. */
const HITCH = 0.07;

export type Struck = {
  /** Has each part of him as far into a blow that hit him as `far` says, out of how he stood ready for his own. */
  takes(far: Felt, stood: Stance): void;
  /** Has him going down into how he sits as he lies (falls.ts `Fall.ends`), each part of him so far, out of a blow that has him `far`, and out of how he stood ready. */
  sinks(ends: Pose, by: NonNullable<Fallen["sinks"]>, far: Felt, stood: Stance): void;
  /**
   * Has him in a blow, by what the stage says of it; `legs`: how much of his legs is the blow's, 0 to 1 (the rest is his
   * walk's); `ready`: how he stood ready for it.
   */
  strikes(blow: Blow, swing: Swing, legs: number, ready?: Ready): void;
  /** Has him getting up (rises.ts), `by` of the way from one of its poses to the next: null is how he stands, or `lies`, how his fall left him. */
  rises(from: Risen, to: Risen, by: number, lies: Pose | null): void;
  /** Once he is laid over: the hand that carries nothing sunk on to his belly so far, the other on the floor beside him, and that one with his weight on it as he gets up, 0 to 1. `through`: how far each leg (legs.ts) goes through the ground; it is laid on it. */
  rests(limp: number, props: number, through: ReadonlyMap<string, number>): void;
  /** Once he is laid over: has a hand of his so far on its way to where it stands as `to` says, its arm after it and his elbow that way. Whether it is one. */
  lays(hand: THREE.Object3D, to: Stands, far: number, elbow: readonly [number, number, number] | null): boolean;
  /** Has the hand that holds what is on a hinge go with it as he only stands, and what he bears stand where it stands. `out`: how far he holds that out for what is in it to be seen, 0 to 1. */
  holdsOn(out: number): void;
  /** His feet as a stride has them, where he has knees. `lands`: sets all of him down on them, before what he bears is placed. */
  readonly steps: ((stride: Stride, lands: () => void) => void) | null;
  /** Where a blow ends as he stands in it now: which corner of him that is, how far ahead of his own place, in the figure's units, and how high over his ground, in his heights; null for one that ends nowhere. */
  ends(blow: Blow): End | null;
  /** Has him bring a blow so much higher from now on, in his heights, than its row has it. */
  lifts(blow: Blow, by: number): void;
  /** How high over his ground a blow is to land on one who stands so, in his heights. */
  wants(blow: Blow, to: Aimed): number;
};
export type End = { readonly mesh: THREE.Mesh; readonly corner: number; readonly ahead: number; readonly up: number };

/** What a body is turned and moved by, from the outside in (cast.ts), and which way it strikes, 1 to the right. */
export type Frames = { readonly root: THREE.Object3D; readonly over: THREE.Object3D; readonly round: THREE.Object3D; readonly model: THREE.Object3D; readonly toward: 1 | -1 };
type Of = {
  /** In the units of `root`; his front's turn from the one who plays, radians; how far his face is turned from that already, degrees. */
  readonly height: number;
  readonly ground: number;
  readonly front: number;
  readonly looks: number;
  /** How much of what a pose takes his hips down is his (read.ts `Figure`). */
  readonly crouch: number;
  /** How much of what his trunk does his head goes along with, and whether what he holds keeps its broad side to us (read.ts `Figure`). */
  readonly nape: number;
  readonly broad: boolean;
  readonly jaws: Jaws | null;
  /** What he bears (read.ts `Figure`), and its pieces, each on its pin. */
  readonly bears: string | null;
  readonly loose: readonly Jaws[];
  /** The board he hangs in the air on, which hand of his is in a pocket, and how his fingers are shut (read.ts `Figure`, features.ts). */
  readonly rides: string | null;
  readonly pocket: { readonly hand: string; readonly on: string } | null;
  readonly fingers: ReturnType<typeof fingersOf>;
  /** How he takes a blow. */
  readonly hurt: HurtBy;
};
/** How a thing he bears goes along with him over the floor: off it by so much, in his heights, its top so far ahead and swaying so far with his steps, degrees. */
const BORNE = { up: 0.05, tips: 3, sways: 2.2 } as const;
/** How far ahead of where it stands he has it for what is in it to be seen beside him, in his heights. */
const OUT = 0.05;
/** How much of the length of his arm he has it at, at the most. */
const HOLDS = 0.99;
/** How much of the way his hips are turned his knees are, his feet on a board. */
const KNEES = 0.5;
/** A foot that stands so much higher than the floor stands on something, in his heights. */
const STANDS_ON = 0.04;

/**
 * `hold`: has a bone back where the clips have it before each frame (cast.ts `turner`), and tells where that is; `down`: how
 * far its lowest point is over the floor now.
 */
export function strikerOf({ root, over, round, model, toward }: Frames, is: Of, hold: (bone: THREE.Object3D) => { readonly at: THREE.Vector3; readonly turn: THREE.Quaternion }, down: () => number): Struck {
  settle(root);
  const { height: tall, ground, crouch, jaws, loose, hurt } = is, boneOf = (name: string): THREE.Object3D | null => model.getObjectByName(name) ?? null;
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  const about = (axis: THREE.Vector3, angle: number): THREE.Quaternion => new THREE.Quaternion().setFromAxisAngle(axis, angle);
  /** A way in the picture's plane: `angle` over level towards whom he strikes. */
  const way = (angle: number, z = 0): THREE.Vector3 => new THREE.Vector3(toward * Math.cos(rad(angle)), Math.sin(rad(angle)), z);
  const angleOf = (v: THREE.Vector3): number => deg(Math.atan2(v.y, v.x * toward));
  /** `angle`, or a whole turn from it, whichever is nearer to `near`. */
  const nearest = (angle: number, near: number): number => angle + 360 * Math.round((near - angle) / 360);

  const spine = ["hips", "body", "chest"].flatMap((name) => boneOf(name) ?? []).slice(0, 2), crown = boneOf("crown");
  const share = spine.length === 2 ? [0.55, 0.45] : [1];
  const middle = standsOf(spine.at(-1) ?? model, root).at;
  /** Which side of his body a joint is on: 1 for his left. */
  const sideOfBody = (at: THREE.Vector3): 1 | -1 => (at.clone().sub(middle).applyQuaternion(about(Y, -is.front)).x >= 0 ? 1 : -1);

  // What he carries: its far end and its middle from where it is held.
  const carried = meshesOf(model).filter(isWeapon), corner = new THREE.Vector3(), inside = (mesh: THREE.Mesh, i: number): THREE.Vector3 => root.worldToLocal(cornerOf(mesh, i, corner));
  const every = (mesh: THREE.Mesh, step: number, use: (at: THREE.Vector3, i: number) => void): void => {
    for (let i = 0; i < mesh.geometry.getAttribute("position").count; i += step) use(inside(mesh, i), i);
  };
  const weaponBone = ((): THREE.Object3D | null => {
    for (const mesh of carried) if (mesh instanceof THREE.SkinnedMesh) return boneOf(holderOf(mesh, 0));
    return null;
  })();
  /** What is on a hinge and in his other hand ends nowhere of its own: it is the other's length he lays. The far half of a rod is part of that. */
  const first = jaws === null || jaws.hand === null ? carried : carried.filter((mesh) => holderOf(mesh, 0) !== jaws.bone.name);
  function farOf(from: THREE.Vector3, of = carried, toward_: THREE.Vector3 | null = null): { readonly end: THREE.Vector3; readonly middle: THREE.Vector3; readonly near: number } | null {
    const end = from.clone(), sum = new THREE.Vector3();
    let n = 0, near = Number.POSITIVE_INFINITY;
    for (const mesh of of) every(mesh, 1, (at) => {
      near = Math.min(near, at.distanceTo(from));
      if (at.distanceToSquared(from) > end.distanceToSquared(from) && (toward_ === null || at.clone().sub(from).dot(toward_) > 0)) end.copy(at);
      sum.add(at);
      n++;
    });
    return n === 0 ? null : { end: end.sub(from), middle: sum.divideScalar(n).sub(from), near };
  }

  const kneed = LEGS.map((name) => {
    const side = name.slice(3), bones = ["leg", "shin", "shoe"].map((b) => boneOf(b + side));
    return bones.every((b) => b !== null) ? (bones as unknown as Limb["bones"]) : null;
  });
  const legs: readonly Leg[] = LEGS.flatMap((name, i): readonly Leg[] => {
    const bone = boneOf(name), bones = kneed[i]!;
    if (bone === null) return [];
    const rest = standsOf(bone, root), side = sideOfBody(rest.at);
    if (bones !== null) return [{ side, as: "bends", limb: limbOf(bones, root) }];
    // Its sole: the middle of what hangs on it and is on the floor.
    const sum = new THREE.Vector3();
    let n = 0;
    for (const mesh of meshesOf(model)) if (!isWeapon(mesh)) every(mesh, 1, (at, k) => {
      if (at.y > ground + 0.05 * tall || holderOf(mesh, k) !== name) return;
      sum.add(at);
      n++;
    });
    if (n === 0) return [];
    return [{ side, as: "hangs", bone, rest, way: sum.divideScalar(n).setY(ground).sub(rest.at) }];
  });
  /** How high over the floor each foot of one with knees stands at rest: his sole may be on what stands there with him, the rail of a frame. */
  const stands = new Map(legs.map((leg): readonly [Leg, number] => {
    if (leg.as !== "bends") return [leg, 0];
    let sole = Number.POSITIVE_INFINITY;
    for (const mesh of meshesOf(model)) if (!isWeapon(mesh)) every(mesh, 3, (at, i) => void (at.y < sole && holderOf(mesh, i) === leg.limb.bones[2].name && (sole = at.y)));
    const up = (sole - ground) / tall;
    return [leg, up > STANDS_ON && up < 1 ? up : 0];
  }));
  const anklesUp = (leg: Leg): number => (leg.as === "bends" ? leg.limb.rest[2].at.y - ground - stands.get(leg)! * tall : 0);
  const footAt = (leg: Leg): THREE.Vector3 => (leg.as === "bends" ? leg.limb.rest[2].at.clone() : leg.rest.at.clone().add(leg.way));
  // The one that stands nearer to whom he strikes steps out.
  const [front, back] = legs.toSorted((a, b) => (footAt(b).x - footAt(a).x) * toward);

  const arms: readonly Arm[] = ([1, -1] as const).flatMap((k): readonly Arm[] => {
    const upper = boneOf(`sleeve${k}`);
    if (upper === null) return [];
    const bones = [upper, boneOf(`fore${k}`), boneOf(`fist${k}`)], rest = standsOf(upper, root), side = sideOfBody(rest.at);
    if (bones.every((b) => b !== null)) return [{ side, as: "bends", limb: limbOf(bones as unknown as Limb["bones"], root) }];
    const far = new THREE.Vector3();
    for (const mesh of meshesOf(model)) every(mesh, 3, (at, i) => {
      if (holderOf(mesh, i) === upper.name && at.sub(rest.at).lengthSq() > far.lengthSq()) far.copy(at);
    });
    return [{ side, as: "hangs", bone: upper, rest, way: far }];
  });
  // The arm that strikes: whose hand has what he carries, or is nearest to it; else the one nearer to whom he strikes.
  const holdsWeapon = (arm: Arm): boolean => {
    for (let o = weaponBone; o !== null; o = o.parent) if (arm.as === "bends" && arm.limb.bones.includes(o)) return true;
    return false;
  };
  const near = (arm: Arm): number => (arm.as === "bends" ? (farOf(arm.limb.rest[2].at)?.near ?? 0) : Number.POSITIVE_INFINITY);
  const armOfItsOwn = ((): Arm | null => {
    if (weaponBone === null || arms.some(holdsWeapon) || arms.some((arm) => near(arm) < 0.06 * tall)) return null;
    const rest = standsOf(weaponBone, root), far = farOf(rest.at)!, side = sideOfBody(rest.at);
    // Held where it hangs from, it is two hands and what they hold; else an arm with it at its end.
    return far.near < 0.05 * tall ? { side: -1, as: "holds", bone: weaponBone, rest } : { side, as: "hangs", bone: weaponBone, rest, way: far.middle };
  })();
  const pocketed = arms.find((arm) => arm.as === "bends" && arm.limb.bones[2].name === is.pocket?.hand), hidden = pocketed === undefined || is.pocket === null ? null : boneOf(is.pocket.on);
  const striking = armOfItsOwn ?? arms.find(holdsWeapon) ?? arms.filter((arm) => arm !== pocketed).toSorted((a, b) => near(a) - near(b) || a.side - b.side)[0] ?? null, idle = arms.find((arm) => arm !== striking) ?? null;
  const gripOf = (arm: Arm | null): Stands | null => (arm === null ? null : arm.as === "bends" ? arm.limb.rest[2] : arm.rest);
  const grip = gripOf(striking), weaponRest = weaponBone === null ? null : standsOf(weaponBone, root), says = weaponBone?.userData["tip"] as readonly [number, number, number] | undefined;
  /** What he strikes with is the end his file calls the tip: of a hammer that stands on its shaft, the head, however much longer the shaft is under his hand (`shaft`, 0 for anything else). Such a one lies as its shaft does, and runs through his hand along that. */
  const { weapon, shaft } = ((): { readonly weapon: ReturnType<typeof farOf>; readonly shaft: number } => {
    const far = grip === null || weaponBone === null ? null : farOf(grip.at, first);
    if (far === null || says === undefined) return { weapon: far, shaft: 0 };
    const along = new THREE.Vector3(...says).normalize().applyQuaternion(about(Y, is.front)), under = -far.end.dot(along);
    return under < 0.5 * far.end.length() ? { weapon: far, shaft: 0 } : { weapon: { ...far, end: along.clone().multiplyScalar(farOf(grip!.at, first, along)!.end.dot(along)) }, shaft: under };
  })();
  const second = gripOf(idle), both = idle !== null && idle.as === "bends" && (hidden !== null || (weaponRest !== null && near(idle) < 0.07 * tall)) ? idle : null;
  /** He stands with it set on the floor before him, and holds on to it. */
  const planted = weapon !== null && grip !== null && Math.abs(grip.at.y + weapon.end.y - ground) < 0.03 * tall;
  /** What his other hand has hold of: the same, or what is on a hinge to it; or what of him its pocket is on. */
  const theirs = hidden ?? (both !== null && jaws !== null && both.limb.bones[2].name === jaws.hand ? jaws.bone : weaponBone), theirsRest = theirs === null ? null : standsOf(theirs, root);
  const heldAt = both === null || theirsRest === null ? null : second!.at.clone().sub(theirsRest.at).applyQuaternion(theirsRest.turn.clone().invert());
  /** Where that hand holds it now. */
  const gripNow = (): THREE.Vector3 | null => {
    if (theirs === null || heldAt === null) return null;
    const now = standsOf(theirs, root);
    return heldAt.clone().applyQuaternion(now.turn).add(now.at);
  };
  /** Its fist turned as what it holds is. */
  const fistGoes = (limb: Limb): void => put(limb.bones[2], standsOf(theirs!, root).turn.multiply(theirsRest!.turn.clone().invert()).multiply(limb.rest[2].turn), root);
  const twists = striking === null ? 1 : -striking.side;

  const chest = standsOf(spine.at(-1) ?? model, root);
  /** Where the arm hangs from now, and how long it is. */
  const shoulderOf = (arm: Arm): THREE.Vector3 => {
    if (arm.as === "bends") return standsOf(arm.limb.bones[0], root).at;
    if (arm.as === "hangs") return standsOf(arm.bone, root).at;
    const now = standsOf(spine.at(-1) ?? model, root), out = new THREE.Vector3(arm.side * SHOULDER[0] * tall, SHOULDER[1] * tall, 0).applyQuaternion(about(Y, is.front));
    return now.at.clone().add(out.applyQuaternion(now.turn.clone().multiply(chest.turn.clone().invert())));
  };
  const longOf = (arm: Arm): number => (arm.as === "bends" ? arm.limb.long[0] + arm.limb.long[1] : arm.as === "hangs" ? arm.way.length() : ARM * tall);
  /** Out from his body at an arm's shoulder, on the level. */
  const outward = (at: THREE.Vector3): THREE.Vector3 => {
    const now = standsOf(spine.at(-1) ?? model, root).at, out = at.clone().sub(now).setY(0);
    return out.lengthSq() < 1e-8 ? out.set(0, 0, 0) : out.normalize();
  };

  const hung = Object.values(BLOWS).flatMap((blow: Blow) => [blow.takes, blow.gives?.thing].flatMap((name) => (name === undefined ? [] : (boneOf(name) ?? []))));
  const board = ((bone) => (bone === null ? null : { bone, rest: standsOf(bone, root) }))(is.rides === null ? null : boneOf(is.rides));
  const bones = [...new Set([...hung, ...(board === null ? [] : [board.bone]), ...spine, ...(crown === null ? [] : [crown]), ...(weaponBone === null ? [] : [weaponBone]), ...arms.flatMap((arm) => (arm.as === "bends" ? arm.limb.bones : [arm.bone])), ...legs.flatMap((leg) => (leg.as === "bends" ? leg.limb.bones : [leg.bone]))])];
  for (const bone of bones) hold(bone);
  const headRest = crown === null ? null : standsOf(crown, root).turn;

  const handOf = (arm: Arm | null): Hand => {
    if (arm === null) return { at: 0, out: 1, aside: 0, up: 0 };
    const from = shoulderOf(arm), to = arm.as === "bends" ? arm.limb.rest[2].at : arm.as === "hangs" ? from.clone().add(arm.way) : arm.rest.at, reach = to.clone().sub(from);
    return { at: angleOf(reach), out: Math.hypot(reach.x, reach.y) / longOf(arm), aside: 0, up: 0 };
  };
  const standing = (leg: Leg | undefined): Foot => (leg === undefined ? { ahead: 0, up: 0, heel: 0 } : { ahead: (footAt(leg).x * toward) / tall, up: stands.get(leg)!, heel: 0 });
  /** How he stands, in the words of a pose. */
  const rests: Pose = {
    hips: { ahead: 0, down: 0, faces: 90 - Math.abs(deg(is.front)) }, trunk: { bent: 0, turned: 0 }, head: { faces: 90 - Math.abs(deg(is.front)) - is.looks, down: 0 },
    front: standing(front), back: standing(back), hand: handOf(striking), holds: weapon === null ? 0 : angleOf(weapon.end), other: handOf(idle),
  };
  /** The same place, its angles counted the way round that is nearest to where another has them. */
  const nearTo = (pose: Pose, to: Pose): Pose => ({ ...pose, hand: { ...pose.hand, at: nearest(pose.hand.at, to.hand.at) }, holds: nearest(pose.holds, to.holds), other: { ...pose.other, at: nearest(pose.other.at, to.other.at) } });
  const restsBy = (pose: Pose): Pose => nearTo(rests, pose);
  /** How he stands as he is ready so far. */
  const standsReady = ({ blow, far }: Stance): Pose => (blow?.waits === undefined || far === 0 ? rests : between(restsBy(blow.drawn), blow.waits.pose, () => far));

  /** He goes down out of what he bears (falls.ts): his hand is off it, and neither hand goes into the floor. */
  let leaves = false;
  /** How far his trunk is turned from how he stands. */
  const leant = (): THREE.Quaternion => standsOf(spine.at(-1) ?? model, root).turn.multiply(chest.turn.clone().invert());
  /** Where an arm's hand is to be. */
  const handAt = (arm: Arm, { at, out, aside, up }: Hand): THREE.Vector3 => {
    const from = shoulderOf(arm);
    const to = from.clone().addScaledVector(way(at), out * longOf(arm)).addScaledVector(outward(from), aside * tall).addScaledVector(Y, up * tall);
    return leaves ? to.setY(Math.max(to.y, ground + PALM * tall)) : to;
  };
  /** How far his hand is to him or from him out of the picture's plane as he stands, which no pose says, as his trunk has it now. */
  const outOfPlane = new Map(arms.map((arm) => [arm, arm.as === "bends" ? arm.limb.rest[2].at.clone().sub(handAt(arm, handOf(arm))) : new THREE.Vector3()]));
  /** Whether his file names his joints (joints.ts): then he stands in it as he was posed, and his elbows and knees bend the way they do there, whatever he does. */
  const posed = legs.some((leg) => leg.as === "bends" && leg.limb.bones[0].userData["joint"] !== undefined);
  /** Where a limb's middle joint goes for that, from `from` to `to`: off its line as it stands at rest, brought there the shortest way, so that no limb is ever twisted inside out. `turned`: what it hangs on, from how that stands at rest. */
  const bentAs = ({ rest: [upper, middle, end] }: Limb, from: THREE.Vector3, to: THREE.Vector3, turned: THREE.Quaternion): THREE.Vector3 => {
    const line = end.at.clone().sub(upper.at), was = line.clone().applyQuaternion(turned).normalize(), off = middle.at.clone().sub(upper.at.clone().add(end.at).multiplyScalar(0.5));
    // One that is all but straight as he stands says nothing of it: a knee goes to the front.
    if (off.clone().addScaledVector(line, -off.dot(line) / line.lengthSq()).length() < 0.05 * line.length()) off.set(0, 0, line.length()).applyQuaternion(about(Y, is.front));
    off.applyQuaternion(turned);
    return off.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(was, to.clone().sub(from).normalize())).add(from.clone().add(to).multiplyScalar(0.5));
  };
  /** Bends an arm's elbow or turns it whole, so that its hand is at `to`. */
  function reaches(arm: Arm, to: THREE.Vector3, at: number): void {
    const from = shoulderOf(arm);
    if (arm.as === "bends") {
      // The elbow hangs under the line from shoulder to hand, a little out from his side.
      const elbow = posed ? bentAs(arm.limb, from, to, leant()) : from.clone().add(to).multiplyScalar(0.5).add(way(at - 90).multiplyScalar(0.5 * tall)).addScaledVector(outward(from), 0.2 * tall);
      const { bones: [, , fist], rest } = arm.limb;
      put(fist, bends(arm.limb, to, elbow, root).multiply(rest[2].turn), root);
      return;
    }
    if (arm.as === "holds") return;
    const goes = to.clone().sub(from), long = goes.length(), was = arm.way.clone().normalize();
    // It hangs a little out of the picture's plane, and goes on doing so.
    goes.normalize().setZ(goes.z + 0.5 * was.z).normalize();
    const turned = about(Y, round.rotation.y - is.front), hung = was.applyQuaternion(turned);
    put(arm.bone, new THREE.Quaternion().setFromUnitVectors(hung, goes).multiply(turned).multiply(arm.rest.turn), root);
    const more = THREE.MathUtils.clamp(long - arm.way.length(), -ONE.out * tall, ONE.out * tall);
    move(arm.bone, from.addScaledVector(goes, more), root);
  }

  // What he bears in his other hand: where it stands at rest, the box it fills, and where his hand has hold of it.
  const borne = ((): { readonly bone: THREE.Object3D; readonly limb: Limb; readonly rest: Stands; readonly middle: THREE.Vector3; readonly corners: readonly THREE.Vector3[] } | null => {
    const bone = is.bears === null ? null : boneOf(is.bears);
    if (bone === null || idle === null || idle.as !== "bends" || bone.parent !== idle.limb.bones[2]) return null;
    const box = new THREE.Box3();
    for (const mesh of meshesOf(model)) every(mesh, 1, (at, i) => void (holderOf(mesh, i).startsWith(bone.name) && box.expandByPoint(at)));
    const { min, max } = box;
    return { bone, limb: idle.limb, rest: standsOf(bone, root), middle: box.getCenter(new THREE.Vector3()), corners: [min.x, max.x].flatMap((x) => [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new THREE.Vector3(x, y, z)))) };
  })();
  /** How he has it in this frame before any blow: where it stands, or as his way over the floor has it. */
  let goesWith: Borne = STOOD, heldOut = 0;
  /** Has it so, never in the floor, no further from him than his arm is long, his hand on it. `held`: how much of his hold there still is, 0 to 1. */
  function bears(p: Borne, held = 1): void {
    if (borne === null) return;
    const { bone, limb, rest, middle, corners } = borne, turn = about(X, rad(p.leans ?? 0)).multiply(about(Z, -toward * rad(p.tips))), at = middle.clone().add(new THREE.Vector3(toward * (p.ahead + heldOut), p.up, p.out ?? 0).multiplyScalar(tall));
    const placed = (point: THREE.Vector3): THREE.Vector3 => point.clone().sub(middle).applyQuaternion(turn).add(at);
    at.y += Math.max(0, ground - Math.min(...corners.map((c) => placed(c).y)));
    if (held > 0) {
      const from = standsOf(limb.bones[0], root).at, most = (limb.long[0] + limb.long[1]) * HOLDS, off = placed(limb.rest[2].at).sub(from), level = Math.sqrt(Math.max(0, most * most - off.y * off.y - off.z * off.z));
      at.x += (THREE.MathUtils.clamp(off.x, -level, level) - off.x) * held;
      const hand = standsOf(limb.bones[2], root), grip = hand.at.lerp(placed(limb.rest[2].at), held);
      reaches(idle!, grip, angleOf(grip.clone().sub(from)));
      put(limb.bones[2], hand.turn.slerp(turn.clone().multiply(limb.rest[2].turn), held), root);
    }
    put(bone, turn.clone().multiply(rest.turn), root);
    move(bone, placed(rest.at), root);
  }

  /**
   * Lays what he carries so that its far end is `angle` over level ahead of where it is held, and that far (`slides`, in his heights) back through his hand.
   * `slides` null: he leans on it, its end on the floor however low his hand is.
   */
  function lays(asked: number, slides: number | null): void {
    if (striking === null || weapon === null || grip === null || striking.as === "hangs") return;
    const bone = striking.as === "bends" ? striking.limb.bones[2] : striking.bone, { at: held, turn: now } = standsOf(bone, root), long = weapon.end.length();
    const steepest = slides === null ? -deg(Math.asin(THREE.MathUtils.clamp((held.y - ground) / long, 0, 1))) : -180, angle = asked < 0 && asked > -90 ? Math.max(asked, steepest) : asked;
    const lies = weapon.end.clone().normalize().applyQuaternion(now.clone().multiply(grip.turn.clone().invert()));
    put(bone, new THREE.Quaternion().setFromUnitVectors(lies, way(angle, 0)).multiply(now), root);
    // What would go through the floor runs up through his hands instead, its end along the floor.
    const steep = Math.sin(rad(angle)), under = ground - standsOf(bone, root).at.y - steep * long, stood = ground - standsOf(bone, root).at.y + steep * shaft;
    const slid = slides === null ? 0 : under > 0 && steep < -0.3 && angle < 0 ? Math.max(slides, under / -steep / tall) : shaft > 0 && stood > 0 && steep > 0.3 ? Math.min(slides, -stood / steep / tall) : slides;
    if (slid !== 0 && weaponBone !== null && weaponBone !== bone) move(weaponBone, standsOf(weaponBone, root).at.addScaledVector(way(angle), -slid * tall), root);
    if (weaponBone === null || weaponRest === null || weaponBone === bone) return;
    if (is.broad) {
      // The vane of a feather is a stick from its edge: it stays in the picture's plane, and the shaft turns in his fist.
      const tilts = about(Z, toward * rad(angle - angleOf(weapon.end))), end = weapon.end.clone().normalize().applyQuaternion(tilts);
      put(weaponBone, new THREE.Quaternion().setFromUnitVectors(end, way(angle)).multiply(tilts).multiply(weaponRest.turn), root);
    }
    if (holdsWeapon(striking)) return;
    // What hangs on a bone beside the hand goes with the hand.
    const by = standsOf(bone, root), moved = by.turn.clone().multiply(grip.turn.clone().invert());
    put(weaponBone, moved.clone().multiply(weaponRest.turn), root);
    move(weaponBone, weaponRest.at.clone().sub(grip.at).applyQuaternion(moved).add(by.at), root);
  }

  /** Sets a foot on the floor, or off it, its knee over its toes. */
  function treads(leg: Leg, foot: Foot, faces: number, z: number): void {
    const heel = rad(foot.heel), to = new THREE.Vector3(toward * (foot.ahead + (1 - Math.cos(heel)) * BALL) * tall, ground + (foot.up + tipped(heel)) * tall, z);
    const turned = about(Y, faces - is.front);
    if (leg.as === "bends") {
      to.y += anklesUp(leg);
      // Further off than his leg is long it comes along on the floor, and never leaves it.
      const from = standsOf(leg.limb.bones[0], root).at, most = (leg.limb.long[0] + leg.limb.long[1]) * REACH, level = Math.sqrt(Math.max(0, most * most - (to.y - from.y) ** 2 - (z - from.z) ** 2));
      to.x = from.x + THREE.MathUtils.clamp(to.x - from.x, -level, level);
      const knee = posed ? bentAs(leg.limb, from, to, turned) : from.clone().add(to).multiplyScalar(0.5).add(new THREE.Vector3(0, 0, 1).applyQuaternion(about(Y, faces)).multiplyScalar(0.5 * tall)).add(way(20).multiplyScalar(0.2 * tall));
      bends(leg.limb, to, knee, root);
      put(leg.limb.bones[2], about(X, -rad(foot.sole ?? 0)).multiply(about(Z, -toward * -heel)).multiply(turned).multiply(leg.limb.rest[2].turn), root);
      return;
    }
    const from = standsOf(leg.bone, root).at, was = leg.way.clone().applyQuaternion(turned), most = ONE.step * was.length();
    to.x = from.x + THREE.MathUtils.clamp(to.x - from.x, -most, most);
    const goes = to.clone().sub(from), whole = new THREE.Quaternion().setFromUnitVectors(was.clone().normalize(), goes.clone().normalize());
    // It hangs from under his coat: turned part of the way and pushed the rest, its sole stays nearly level. One that is off the floor is seen whole: it is turned all the way and is as long as it is.
    const air = soft(part(foot.up, 0.02, 0.12)), tips = lerp(foot.heel > 0 ? ONE.tips.heel : ONE.tips.flat, 1, air), turn = new THREE.Quaternion().slerp(whole, tips);
    const long = lerp(THREE.MathUtils.clamp(-goes.y / -was.clone().applyQuaternion(turn).y, ...ONE.long), Math.min(1, goes.length() / was.length()), air);
    to.lerp(from.clone().addScaledVector(goes.normalize(), long * was.length()), air);
    put(leg.bone, turn.clone().multiply(turned).multiply(leg.rest.turn), root);
    leg.bone.scale.y = long;
    move(leg.bone, to.sub(was.applyQuaternion(turn).multiplyScalar(long)), root);
  }
  /** Has the board he hangs in the air on so, and both his feet on it: on its toes where a heel is up. */
  function boards({ ahead, up, tips }: Borne, feet: readonly (readonly [Leg, Foot, number])[], facing: number): void {
    // Where all of him is: up in the air, and leaning as he goes.
    const { bone, rest } = board!, tips_ = about(Z, toward * rad(tips)), turn = over.quaternion.clone().multiply(tips_), at = rest.at.clone().add(new THREE.Vector3(toward * ahead * tall, up * tall, 0));
    const on = (point: THREE.Vector3): THREE.Vector3 => {
      const lies = point.clone().sub(rest.at).applyQuaternion(tips_).add(at);
      return lies.setY(lies.y - ground).applyQuaternion(over.quaternion).add(over.position);
    };
    put(bone, turn.clone().multiply(rest.turn), root);
    move(bone, on(rest.at), root);
    for (const [leg, { heel }] of feet) {
      if (leg.as !== "bends") continue;
      const [, , ankle] = leg.limb.rest, toes = new THREE.Vector3(...((leg.limb.bones[2].userData["tip"] as [number, number, number] | undefined) ?? [0, 0, 1])).applyQuaternion(about(Y, is.front)), toe = ankle.at.clone().add(toes.clone().multiplyScalar(round.scale.x));
      const lifts = about(toes.setY(0).normalize().cross(new THREE.Vector3(0, -1, 0)).normalize(), rad(heel));
      const to = on(ankle.at.clone().sub(toe).applyQuaternion(lifts).add(toe)), from = standsOf(leg.limb.bones[0], root).at;
      bends(leg.limb, to, bentAs(leg.limb, from, to, about(Y, (facing - is.front) * KNEES)), root);
      put(leg.limb.bones[2], turn.clone().multiply(lifts).multiply(leg.limb.rest[2].turn), root);
    }
  }
  /** How much further his hips have to come down for a foot of his to reach the floor there. */
  const tooHigh = (leg: Leg, foot: Foot, z: number): number => {
    if (leg.as !== "bends") return 0;
    const from = standsOf(leg.limb.bones[0], root).at, most = (leg.limb.long[0] + leg.limb.long[1]) * REACH, heel = rad(foot.heel);
    const across = Math.hypot(from.x - toward * (foot.ahead + (1 - Math.cos(heel)) * BALL) * tall, from.z - z), up = from.y - ground - anklesUp(leg) - (foot.up + tipped(heel)) * tall;
    return Math.min(ONE.sinks * tall, Math.max(0, up - Math.sqrt(Math.max(0, most * most - across * across))));
  };

  /** Puts him there. `on`: how much of it is not how he stands, 0 to 1; `walks`: how much of his legs is his walk's; `slid`: how far what he carries has run back through his hand; `own`: how much of how near his hands and feet are to him and from him is as he has them himself, 0 to 1, for a pose that is near to how he stands; `whole`: how much of it is taken over from how the clips have him however near to that it is. */
  function pose(p: Pose, frees: boolean, on: number, walks: number, slid: number | null = 0, own = 0, takes: Taken | null = null, whole = 0): void {
    // How much of him is in the pose; the rest of him is as he stands and breathes.
    const mine = Math.max(whole, soft(part(on, 0, 0.35))), stood = mine < 1 ? bones.map((bone) => ({ bone, at: bone.position.clone(), turn: bone.quaternion.clone() })) : [];
    round.rotation.y += toward * rad(rests.hips.faces - p.hips.faces);
    const facing = round.rotation.y;
    const shift = (ahead: number, by: number): void => {
      model.position.add(new THREE.Vector3(toward * ahead * tall, -by, 0).applyQuaternion(about(Y, -facing)).divideScalar(round.scale.x));
      settle(root);
    };
    shift(p.hips.ahead * (1 - walks), p.hips.down * crouch * tall * (1 - walks));
    const under = (leg: Leg, { out = 0 }: Foot): number => {
      const hip = standsOf(leg.as === "bends" ? leg.limb.bones[0] : leg.bone, root).at.z;
      return lerp(footAt(leg).z, hip * 1.25, on * (1 - own)) + out * tall;
    };
    const feet = [...(front ? [[front, p.front, under(front, p.front)] as const] : []), ...(back ? [[back, p.back, under(back, p.back)] as const] : [])];
    if (walks < 1 && board === null) shift(0, Math.max(0, ...feet.map(([leg, foot, z]) => tooHigh(leg, foot, z))) * (1 - walks));
    spine.forEach((bone, i) => {
      put(bone, about(Y, twists * rad(p.trunk.turned) * share[i]!).multiply(standsOf(bone, root).turn), root);
      put(bone, about(Z, -toward * rad(p.trunk.bent) * share[i]!).multiply(standsOf(bone, root).turn), root);
    });
    if (crown !== null && headRest !== null) {
      const looks = about(Z, -toward * rad(p.head.down)).multiply(about(Y, toward * rad(rests.head.faces - p.head.faces))).multiply(headRest);
      put(crown, is.nape > 0 ? looks.slerp(leant().multiply(headRest), is.nape) : looks, root);
    }
    if (striking !== null) {
      // Two hands in one piece with what they hold do together what a free one would have done.
      const one = striking.as === "holds" && frees, to = handAt(striking, one ? p.other : p.hand);
      if (striking.as === "holds") {
        // How much higher they go is beside how far they can be pushed out.
        const at = standsOf(striking.bone, root).at, high = (one ? p.other : p.hand).up * tall, by = to.sub(at).setY(to.y - high);
        move(striking.bone, at.add(by.clampLength(0, 1.5 * ONE.out * tall)).setY(at.y + high), root);
      } else {
        if (posed) to.add(outOfPlane.get(striking)!.clone().applyQuaternion(leant()).multiplyScalar(lerp(1 - on, 1, own)));
        reaches(striking, planted ? to.lerp(gripOf(striking)!.at, own) : to, p.hand.at);
      }
      lays(one ? p.other.at : planted ? lerp(p.holds, rests.holds, own) : p.holds, slid);
    }
    if (idle !== null) {
      const free = both === null || frees ? 1 : 0, to = handAt(idle, p.other), thing = takes === null ? null : boneOf(takes.thing);
      const grips = free === 0 || on < 1 ? gripNow() : null;
      if (grips !== null) to.lerp(grips, free === 0 ? 1 : 1 - on);
      if (thing !== null) {
        // Up and to him by a hitch, and his hand with it.
        const at = standsOf(thing, root), hitch = new THREE.Vector3(toward * 0.02, HITCH, 0).multiplyScalar(tall * takes!.pulls);
        move(thing, at.at.clone().add(hitch), root);
        to.lerp(at.at.add(hitch).addScaledVector(way(0), 0.02 * tall).add(new THREE.Vector3(0, -0.1, 0.07).multiplyScalar(tall)), on);
      }
      if (posed && free === 1) to.add(outOfPlane.get(idle)!.clone().applyQuaternion(leant()));
      reaches(idle, to, free === 0 ? angleOf(to.clone().sub(shoulderOf(idle))) : p.other.at);
      // Round it, his fist is turned as it is.
      if (posed && free === 0 && thing === null && idle.as === "bends" && theirs !== null) fistGoes(idle.limb);
    }
    if (board !== null) boards(p.rides ?? STOOD, feet, facing);
    else if (walks < 1) for (const [leg, foot, z] of feet) {
      const bones = leg.as === "bends" ? leg.limb.bones : [leg.bone], were = bones.map((b) => b.quaternion.clone()), hung = bones[0]!.position.clone();
      // The foot he steps out with points where he goes; the other stays as it stood.
      treads(leg, foot, lerp(is.front, facing, leg === front ? 1 : lerp(0.4, 1, own)), z);
      if (walks > 0) bones.forEach((b, i) => b.quaternion.slerp(were[i]!, walks));
      if (walks > 0 && leg.as === "hangs") {
        leg.bone.scale.y = lerp(leg.bone.scale.y, 1, walks);
        leg.bone.position.lerp(hung, walks);
      }
    }
    if (p.carved !== undefined) is.fingers?.("carved", p.carved * mine);
    if (is.fingers !== null && p.grips !== undefined) for (const [arm, shut] of [[striking, p.grips.hand], [idle, p.grips.other]] as const) if (arm?.as === "bends") is.fingers(arm.limb.bones[2].name.endsWith("-1") ? -1 : 1, shut * mine);
    // Out of how he stands, and back into it.
    const has = lerpBorne(goesWith, p.bears ?? STOOD, mine);
    for (const { bone, at, turn } of stood) {
      bone.quaternion.slerpQuaternions(turn, bone.quaternion.clone(), mine);
      bone.position.lerpVectors(at, bone.position.clone(), mine);
      bone.scale.y = lerp(1, bone.scale.y, mine);
    }
    if (borne !== null && !leaves) {
      settle(root);
      bears(has);
    }
    if (walks < 1 && legs.some((leg) => leg.as === "hangs")) over.position.y -= down() * (1 - walks);
  }

  const lifts = new Map<Blow, number>();
  /** A pose as a blow lands with what ends there brought `by` of his heights higher. */
  function lifted(blow: Blow, p: Pose, by: number): Pose {
    if (by === 0) return p;
    const { ends = "weapon" } = blow, clamp = THREE.MathUtils.clamp, hips = { ...p.hips, down: p.hips.down - clamp(by * RAISES.hips, ...RAISES.sinks) };
    if (ends === "foot") return { ...p, front: { ...p.front, up: p.front.up + clamp(by, -RAISES.foot, RAISES.foot) } };
    if (ends === "borne") return { ...p, hips, bears: { ...(p.bears ?? STOOD), up: (p.bears?.up ?? 0) + clamp(by, -RAISES.borne, RAISES.borne) } };
    const trunk = { ...p.trunk, bent: p.trunk.bent - clamp(by * RAISES.trunk, ...RAISES.bends) }, lays = ends === "weapon" && weapon !== null ? by * (blow.tips ?? TIPS) : 0, up = clamp(by - lays, -RAISES.hands, RAISES.hands);
    const steeper = weapon === null ? 0 : clamp(deg(Math.asin(clamp((lays * tall) / weapon.end.length(), -1, 1))), -RAISES.lays, RAISES.lays);
    return { ...p, hips, trunk, hand: { ...p.hand, up: p.hand.up + up }, other: { ...p.other, up: p.other.up + up }, holds: p.holds + steeper };
  }

  /** His pose at a moment of a blow, and how much of it is not how he stands. */
  function poseAt(blow: Blow, { at, left, held = 0, went = 0, gone = 0, off = 0, till }: Swing, { blow: next, far, copies }: Ready): { readonly pose: Pose; readonly on: number; readonly slid?: number } {
    const keeps = blow.waits?.keeps === true, rest = keeps ? blow.waits!.pose : restsBy(blow.drawn);
    const drawnBack = (): { readonly pose: Pose; readonly on: number } => {
      const k = 1 - (1 - Math.min(1, at * 2)) ** 2;
      if (far === 0 && !copies) return { pose: between(rest, blow.drawn, () => k), on: k };
      const waits = nearTo(standsReady({ blow: next, far }), blow.drawn), stands = (copies?.adds ?? []).reduce((p, [by, much]) => sunk(p, by, much), waits), to = copies?.other;
      const from = to ? between(stands, { ...stands, other: { ...to.to, at: nearest(stands.other.at, to.to.at) } }, () => to.far) : stands;
      return { pose: between(from, blow.drawn, () => k), on: lerp(Math.max(far, to?.far ?? 0), 1, k) };
    };
    // How far round to whom he strikes: from when he is drawn back, or from before that, so that the one goes over into the other.
    const u = blow.begins === undefined || till === undefined ? Math.max(0, at * 2 - 1) : Math.max(0, 1 - till / blow.begins);
    if (u === 0) return drawnBack();
    // The foot he pushed off with stays where it stood as he set out, and both where they stand from the blow on, however the stage carries him.
    const behind = blow.drawn.back.ahead - went * (1 - (blow.drags ?? 0)), stays = (p: Pose): Pose => ({ ...p, back: { ...p.back, ahead: behind - gone }, front: { ...p.front, ahead: p.front.ahead - gone } });
    const sinks = blow.shakes === true ? shaken(held) : blow.gives === undefined ? 1 - (1 - held) ** 2 : soft(part(held, GIVEN, 1)), sank = sunk(sunk(blow.lands, blow.hangs, sinks * (1 - off)), THROWN, off);
    const goesRound = (p: Pose): Pose => {
      if (blow.rounds === undefined) return p;
      const k = soft(part(u, ...STRIKES.other)), { other: a } = blow.drawn, { other: b } = to;
      return { ...p, other: { at: b.at * k, out: lerp(-a.out, b.out, k), aside: p.other.aside + blow.rounds * Math.sin(Math.PI * k), up: p.other.up } };
    };
    const lands = blow.gives === undefined ? sank : { ...sank, other: between(sank, { ...sank, other: blow.gives.fetches }, () => sinks).other }, to = stays(lifted(blow, lands, lifts.get(blow) ?? 0));
    if (left >= 1) {
      const from = at < 0.5 ? drawnBack() : { pose: blow.drawn, on: 1 };
      return { pose: goesRound(between(from.pose, to, (name) => (name === "hand" || name === "holds" ? part(u, ...STRIKES[name]) ** 1.6 : soft(part(u, ...STRIKES[name]))))), on: Math.max(from.on, soft(u)), slid: (blow.slides ?? 0) * soft(part(u, 0.4, 1)) };
    }
    const g = 1 - left, home = between(to, rest, (name) => soft(part(g, ...GATHERS[name])));
    // He takes the foot up to set it back under him.
    return { pose: { ...home, front: { ...home.front, up: home.front.up + 0.05 * Math.sin(Math.PI * part(g, ...GATHERS.front)) } }, on: keeps ? 1 : soft(left), slid: (blow.slides ?? 0) * soft(left) };
  }

  /** How far what he has on a hinge stands open at a moment of a blow. */
  function openAt({ jaws: opens }: Blow, { at, left }: Swing, { blow: next, far, breath }: Ready): number {
    const { drawn, lands } = opens ?? { drawn: 0, lands: 0 };
    if (at <= 0.5) return lerp(far * (next?.waits?.open ?? 0) + breath, drawn, 1 - (1 - at * 2) ** 2);
    return left >= 1 ? lerp(drawn, lands, (at * 2 - 1) ** SHUTS) : lands * soft(left);
  }

  /** Bent by a blow that has him `far`, out of how he stood ready. What he leans on stays under his hands, its end on the floor. */
  const bentOutOf = (stance: Stance, far: Felt): Pose => {
    const stood = standsReady(stance), { hand, holds = stood.holds > 90 ? -THROWS_UP : THROWS_UP, ...by }: Sinks = HURTS[hurt];
    return sunk(stood, planted ? by : { ...by, hand, holds }, far);
  };
  const ENDS = { weapon: /^$/, head: /^crown/, hands: /^(fist|curl|thumb|weapon-hold|weapon-arm)/, borne: is.bears === null ? /^$/ : new RegExp(`^${is.bears}`), trunk: /^(hips|body|chest)/, foot: /^(shoe|leg|shin)/ } as const;
  return {
    strikes(blow, told, legs, ready = UNREADY) {
      const swing = blow.looses === true ? { ...told, at: Math.min(1, 2 * told.at) } : told;
      const { pose: p, on, slid } = poseAt(blow, swing, ready);
      settle(root);
      const { held = 0, left } = swing, given = blow.gives === undefined || swing.at < 1 ? null : boneOf(blow.gives.thing);
      // What he gave is out of his hand; the next one comes with it from where he had it.
      given?.scale.setScalar(Math.max(NONE, left < 1 ? soft(part(1 - left, 0, 0.3)) : 0));
      jaws?.opens(openAt(blow, swing, ready));
      // One pull, up at once and let go by the time he is let go.
      pose(p, blow.frees === true || (swing.at <= 0.5 && (ready.copies?.other?.far ?? 0) > 0), on, 1 - legs, slid, 0, blow.takes === undefined ? null : { thing: blow.takes, pulls: Math.sin(Math.PI * Math.sqrt(held)) * left }, ready.copies?.on);
    },
    takes(far, stood) {
      settle(root);
      const { blow, far: ready } = stood;
      for (const piece of loose) piece.opens((piece.by.gape ?? 0) * Math.min(1, far.holds));
      jaws?.opens(lerp(jaws.now() + ready * (blow?.waits?.open ?? 0), jaws.by.gape ?? 0, Math.min(1, far.holds)));
      pose(bentOutOf(stood, far), ready > 0 && blow?.waits?.keeps === true, Math.max(most(far), ready), 0, 0, 1 - ready, ready === 0 || blow?.takes === undefined ? null : { thing: blow.takes, pulls: 0 }, most(far));
    },
    sinks(ends, { legs: sits, trunk, head, hands, holds = 0 }, far, stood) {
      settle(root);
      jaws?.opens(lerp(stood.far * (stood.blow?.waits?.open ?? 0), jaws.by.gape ?? 0, Math.min(1, far.holds)));
      const was = bentOutOf(stood, far);
      // His free hand goes down to the floor by the nearer way, wherever he had it: from behind him not up and over his head.
      const from = { ...was, other: { ...was.other, at: nearest(was.other.at, ends.other.at) } };
      const share = { hips: sits, front: sits, back: sits, trunk, head, hand: hands, other: hands, holds, bears: 0, rides: sits, grips: hands, carved: hands } satisfies Record<Part, number>;
      leaves = borne !== null;
      // All of the way down is his here, whatever his coat takes of a blow's.
      pose(between(from, { ...ends, hips: { ...ends.hips, down: ends.hips.down / (crouch || 1) } }, (name) => share[name]), sits > 0, Math.max(most(far), sits, stood.far), 0, 0, 1 - stood.far);
      leaves = false;
      // What he bore is let go where the blow has it, and stands up again from there while it opens.
      for (const piece of loose) piece.opens((piece.by.gape ?? 0) * Math.min(1, far.holds));
      settle(root);
      bears(lerpBorne(from.bears ?? STOOD, STOOD, hands), 1 - soft(Math.min(1, OFF_IT * hands)));
    },
    rises(from, to, by, lies) {
      settle(root);
      const pose_ = (key: Risen, other: Risen): Pose => key.pose ?? (key.at === 0 && lies !== null ? { ...lies, hips: { ...lies.hips, down: lies.hips.down / (crouch || 1) } } : restsBy(other.pose ?? rests));
      const on = (key: Risen): number => (key.pose !== null || (key.at === 0 && lies !== null) ? 1 : 0);
      const a = pose_(from, to), b = pose_(to, from), near = nearTo(b, a);
      jaws?.opens(jaws.now());
      pose(between(a, near, () => by), true, lerp(on(from), on(to), by), 0, null);
    },
    rests(limp, props, through) {
      settle(root);
      for (const leg of legs) {
        const under = through.get(leg.side === 1 ? "leg1" : "leg-1") ?? 0;
        if (leg.as !== "bends" || under <= 0) continue;
        const [, shin, shoe] = leg.limb.bones, foot = standsOf(shoe, root), turn = foot.turn.clone(), knee = standsOf(shin, root).at.clone();
        bends(leg.limb, foot.at.clone().setY(foot.at.y + under), knee.setY(knee.y + under), root);
        put(shoe, turn, root);
      }
      if (limp > 0 && idle !== null && idle.as === "bends") {
        const from = shoulderOf(idle), hand = standsOf(idle.limb.bones[2], root), to = from.clone().add(new THREE.Vector3(toward * SINKS.down, -SINKS.under, SINKS.before).multiplyScalar(tall));
        reaches(idle, hand.at.lerp(to.setY(Math.max(to.y, ground + PALM * tall)), limp), 0);
      }
      const far = Math.max(limp, props);
      if (striking !== null && striking.as === "bends" && far > 0) {
        const { bones } = striking.limb, were = bones.map((bone) => bone.quaternion.clone()), hand = standsOf(bones[2], root), high = shoulderOf(striking);
        // The shoulder he lies on is pushed up, not through the floor.
        move(bones[0], high.clone().setY(lerp(high.y, Math.max(high.y, ground + LIFTS * tall), limp)), root);
        const from = shoulderOf(striking), to = new THREE.Vector3(from.x + toward * lerp(LAID, -PROPS, props) * tall, ground + PALM * tall, from.z + PROPS * tall);
        // His elbow out to his side, off the floor: it does not hang where he lies.
        bends(striking.limb, to, from.clone().add(to).multiplyScalar(0.5).add(new THREE.Vector3(0, ELBOW * tall, 2 * ELBOW * tall)), root);
        put(bones[2], hand.turn, root);
        bones.forEach((bone, i) => bone.quaternion.slerpQuaternions(were[i]!, bone.quaternion.clone(), far));
      }
    },
    lays(hand, to, far, elbow) {
      const arm = arms.find((a) => a.as === "bends" && a.limb.bones[2] === hand);
      if (arm === undefined || arm.as !== "bends") return false;
      const now = standsOf(hand, root), at = now.at.clone().lerp(to.at, far), out = standsOf(arm.limb.bones[1], root).at;
      if (elbow !== null) out.lerp(shoulderOf(arm).add(at).multiplyScalar(0.5).add(new THREE.Vector3(-toward * elbow[0], elbow[1], elbow[2]).normalize().multiplyScalar(0.5 * tall)), far);
      bends(arm.limb, at, out, root);
      put(hand, now.turn.slerp(to.turn, far), root);
      return true;
    },
    holdsOn(out) {
      goesWith = STOOD;
      heldOut = OUT * out;
      bears(STOOD);
      const at = both === null || (jaws === null && hidden === null) ? null : gripNow();
      if (at === null || both === null) return;
      reaches(both, at, angleOf(at.clone().sub(shoulderOf(both))));
      fistGoes(both.limb);
    },
    steps: board === null && legs.length === 2 && legs.every((leg) => leg.as === "bends") ? (stride, lands) => {
      settle(root);
      legs.forEach((leg, i) => {
        if (leg.as !== "bends") return;
        const hip = standsOf(leg.limb.bones[0], root).at, long = hip.y - ground, swings = stride.legs[i]!, ahead = lerp(footAt(leg).x * toward, hip.x * toward + 0.9 * long * Math.sin(swings), Math.min(1, stride.on));
        treads(leg, { ahead: ahead / tall, up: stride.lifts[i]! * 0.09 + stands.get(leg)! * (1 - Math.min(1, stride.on)), heel: Math.max(0, -deg(swings)) * 0.9 }, round.rotation.y, hip.z * 1.1);
      });
      lands();
      settle(root);
      if (borne === null) return;
      const on = Math.min(1, stride.on);
      goesWith = { ahead: 0, up: BORNE.up * on, tips: BORNE.tips * on + BORNE.sways * Math.sin(stride.legs[0]! - stride.legs[1]!) * on };
      bears(goesWith);
    } : null,
    lifts(blow, by) {
      lifts.set(blow, by);
    },
    wants: (blow, { rises, tall: high }) => rises + (blow.at ?? AT[blow.ends ?? "weapon"]) * high,
    ends(blow) {
      if (blow.ends === "nothing") return null;
      const what = blow.ends ?? "weapon", points = what === "weapon" ? carried : meshesOf(model).filter((m) => !isWeapon(m) || what === "hands");
      const all: { readonly mesh: THREE.Mesh; readonly corner: number; readonly ahead: number; readonly up: number }[] = [];
      settle(root);
      for (const mesh of points) every(mesh, 2, (at, i) => {
        if (what === "weapon" || ENDS[what].test(holderOf(mesh, i))) all.push({ mesh, corner: i, ahead: at.x * toward, up: (at.y - ground) / tall });
      });
      const ahead = all.reduce((most, c) => Math.max(most, c.ahead), Number.NEGATIVE_INFINITY), first = all.filter((c) => c.ahead > ahead - FACE * tall), middle = first.reduce((sum, c) => sum + c.up, 0) / first.length;
      // A sole, or the side of a crate, meets her with all of it: the middle of that is where it lands.
      const end = first.reduce<End | null>((near, c) => (near === null || Math.abs(c.up - middle) < Math.abs(near.up - middle) ? c : near), null);
      return end && { ...end, ahead };
    },
  };
}
