// A figure out of a file (read.ts), stood on the stage: a copy with bones and surfaces of its own over shapes and pictures
// it shares with the others of its kind. Its clips are its breath, its blow and how it takes one; its way across the stage
// (steps.ts) and its fall (falls.ts) are laid over them on its bones, by the names a file gives those: `hips`, `chest`,
// `crown`, `weapon…` for the arm with what it carries, `leg1` and `leg-1`. A bone a file has not is left out.

import * as THREE from "three";
import type { Swing } from "../../game.ts";
import type { Aimed, Told } from "../../stage/director.ts";
import type { Footing } from "../keyed.ts";
import { footingOf } from "../keyed.ts";
import type { Cast } from "../scene.tsx";
import { join } from "../shared.ts";
import type { Blow, BlowBy } from "./blows.ts";
import { BLOWS } from "./blows.ts";
import type { Behind, Dust } from "./copy.ts";
import { copyOf, LYING_LIT } from "./copy.ts";
import { crawler } from "./crawl.ts";
import type { Fall, Fallen, Falls } from "./falls.ts";
import { FALLS, fallBack } from "./falls.ts";
import { cornersOf, hanging } from "./hangs.ts";
import { jawsOf } from "./hinge.ts";
import type { Made } from "./features.ts";
import { blinkAt, faceOf, fingersOf, worn } from "./features.ts";
import type { Apart, Glance, Rolls } from "./joints.ts";
import { LEGS } from "./legs.ts";
import type { Stands as Stood } from "./limbs.ts";
import { move, put, standsOf } from "./limbs.ts";
import type { Piece, Pieces } from "./pieces.ts";
import { piecesOf } from "./pieces.ts";
import type { Among, Copy, Copying, Does } from "./copies.ts";
import { AMONG, copier, standsOver } from "./copies.ts";
import type { IdlesBy, Turns } from "./idles.ts";
import { TURNS, idler, manners } from "./idles.ts";
import type { Clips, Figure } from "./read.ts";
import { CLIPS, cornerOf, holderOf, isWeapon, meshesOf, settle } from "./read.ts";
import { showing } from "./shows.ts";
import type { End, HurtBy } from "./strike.ts";
import { feels, strikerOf } from "./strike.ts";
import { risenAt } from "./rises.ts";
import type { GoesBy } from "./steps.ts";
import { GOES } from "./steps.ts";

export type Stands = {
  /** How high its crown stands, and where its soles do, in the units the stage's figures are built in. */
  readonly height: number;
  readonly ground: number;
  /** How far its front is turned from the one who plays, degrees: below 0 to the left. */
  readonly turn: number;
  readonly falls: Falls;
  readonly goes: GoesBy;
  /** The mesh that comes to pieces as it lands. */
  readonly breaks?: string | undefined;
  /** What the file's colours are multiplied by, and what those of his clothes are in place of that. */
  readonly tint?: number | undefined;
  readonly coat?: number | undefined;
  /** What lies on them. */
  readonly dust?: Dust | undefined;
  /** Told as a foot of his comes down, whether he is on his way home, and whether it is the last of them, with which he stands. */
  readonly foot?: ((home: boolean, last: boolean) => void) | undefined;
  /** How it strikes (blows.ts), by what it strikes with where the stage names that, else by how (game.ts `Swing`). What stands in neither is `blow`. Absent: by the clip `attack` of its file. */
  readonly strikes?: Strikes | undefined;
  /** How it takes a blow (strike.ts `HURTS`). Absent: it is thrown back off it. */
  readonly hurt?: HurtBy | undefined;
  /** How far ahead of its middle it is taken to strike where only the time of its way is asked for, in the units it is built in. */
  readonly paces?: number | undefined;
  /** How far its face is turned out of its front towards whom it strikes as it stands, degrees. */
  readonly looks?: number | undefined;
  /** How far its front is turned from the one who plays, to the side it goes off to for good, degrees: less for one whose file shows nothing of its back. */
  readonly away?: number | undefined;
  /** How much of the light behind him is left on him as his blow lands, 0 to 1: one in flat plates turns them to it with his back, and all of each is as bright then as that lamp is. Absent: all of it. */
  readonly rim?: number | undefined;
  /** What it makes of a move of whoever plays, by its name, where it copies them (copies.ts). Absent: it does not. */
  readonly copies?: ((name: string) => Copy | null) | undefined;
  /** What it does once in a while as it only stands there and is not ready for a blow (idles.ts). Absent: it breathes. */
  readonly idles?: IdlesBy | undefined;
  /** The meshes left out of this one. */
  readonly without?: readonly string[] | undefined;
  /** How far out the rear rings of one on many feet stand, as a share of what its file has (crawl.ts): it has eaten. */
  readonly swells?: number | undefined;
};

/** How a body strikes, by a word of its game's or by the stage's (`Swing`). */
export type Strikes = { readonly blow: BlowBy } & { readonly [with_: string]: BlowBy };

const clamp = (n: number): number => Math.min(1, Math.max(0, n));
const soft = (n: number): number => THREE.MathUtils.smoothstep(n, 0, 1);
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

/** How far those of a kind who stand side by side differ: degrees, a share of the height, radians. */
const DIFFER = { turn: 13, size: 0.028, look: 0.24, bend: 0.07, holds: 0.1 } as const;

/**
 * And what tells two who come in one behind the other apart at a glance: the second starts on his other foot with longer
 * strides, and stands larger, further round, his weapon lower and his head the other way; the third the other way round.
 * A heavy one's weapon stays: a crook over his shoulder would stand high over him.
 */
const NEXT = { turn: 10, size: 0.05, look: 0.22, holds: 0.26, stride: 1.12 } as const;
/**
 * And no one of a kind stands larger than this, as the second does: what hangs over a foe's head hangs where that one ends (a game's `top`).
 * Regression (2026-12-25): the fifth trooper and the fifth Bailiff of an evening stood 7 in 100 larger, and reached into what hangs over them.
 */
const MOST = 1.03;
const SIDES = [0, 1, -1] as const;

/** How much further round than the rest of its kind each on many feet lies, one after another, degrees: they are all of a height, so that is what tells them apart first. */
const ASIDE = [0, 9, -8, 4, -12, 13] as const;
/** What the first of a kind finds out for the rest. */
type Kind = { footing?: Footing; pieces?: Pieces | null; stood: number; readonly among: Among; readonly turns: Turns };
const KINDS = new WeakMap<Figure, Kind>();

/** The clips, weighed against each other by how far it is into a blow, out of one and along its way. */
function clipsOf(model: THREE.Object3D, clips: Clips, phase: number) {
  const mixer = new THREE.AnimationMixer(model);
  const acts = Object.fromEntries(CLIPS.flatMap((name) => {
    const clip = clips[name];
    if (clip === undefined) return [];
    const action = mixer.clipAction(clip).play();
    action.paused = true;
    return [[name, action]];
  })) as Partial<Record<(typeof CLIPS)[number], THREE.AnimationAction>>;
  const show = (name: (typeof CLIPS)[number], at: number, weight: number): void => {
    const action = acts[name];
    if (action === undefined) return;
    action.time = Math.min(0.9999, at) * action.getClip().duration;
    action.setEffectiveWeight(weight);
  };
  return (time: number, blow: { readonly at: number; readonly weight: number }, bent: number, way: { readonly at: number; readonly weight: number }): void => {
    const hit = acts.hit ? soft(bent / 0.2) : 0, attack = acts.attack ? blow.weight * (1 - hit) : 0, walk = acts.walk ? way.weight * (1 - hit) * (1 - attack) : 0;
    const breath = clips.idle?.duration ?? 1;
    show("hit", bent, hit);
    show("attack", blow.at, attack);
    show("walk", way.at % 1, walk);
    show("idle", (time / breath + phase) % 1, 1 - hit - attack - walk);
    mixer.update(0);
  };
}

/** Bones to be turned further than the clips have them, about the figure's own axes, from where the clips left them this frame. */
function turner(model: THREE.Object3D) {
  type Held = { readonly bone: THREE.Object3D; readonly at: THREE.Vector3; readonly turn: THREE.Quaternion; readonly size: THREE.Vector3 };
  const held = new Map<string, Held>(), above = new THREE.Quaternion(), mine = new THREE.Quaternion(), by = new THREE.Quaternion();
  const boneOf = (name: string): Held | null => {
    const known = held.get(name);
    if (known !== undefined) return known;
    const bone = model.getObjectByName(name);
    if (bone === undefined) return null;
    const is = { bone, at: bone.position.clone(), turn: bone.quaternion.clone(), size: bone.scale.clone() };
    held.set(name, is);
    return is;
  };
  /** How the bone `of` stands turned in the figure. */
  const turnOf = (of: THREE.Object3D | null, into: THREE.Quaternion): THREE.Quaternion => {
    into.identity();
    for (let o = of; o !== null && o !== model; o = o.parent) into.premultiply(o.quaternion);
    return into;
  };
  return {
    // The mixer writes only what changed since it wrote last, so its own answer is put back before it is asked again.
    back(): void {
      for (const { bone, at, turn, size } of held.values()) {
        bone.position.copy(at);
        bone.quaternion.copy(turn);
        bone.scale.copy(size);
      }
    },
    keep(): void {
      for (const { bone, at, turn } of held.values()) {
        at.copy(bone.position);
        turn.copy(bone.quaternion);
      }
    },
    turn(name: string, axis: THREE.Vector3, angle: number): void {
      const it = angle === 0 ? null : boneOf(name);
      if (it === null) return;
      turnOf(it.bone.parent, above);
      by.setFromAxisAngle(axis, angle);
      mine.copy(above).invert().multiply(by).multiply(above);
      it.bone.quaternion.premultiply(mine);
    },
    hold: (bone: THREE.Object3D): { readonly at: THREE.Vector3; readonly turn: THREE.Quaternion } => boneOf(bone.name)!,
    /** Moves it down, in the file's lengths. */
    drop(name: string, down: number): void {
      const it = down === 0 ? null : boneOf(name);
      if (it === null) return;
      turnOf(it.bone.parent, above);
      it.bone.position.add(new THREE.Vector3(0, -down, 0).applyQuaternion(above.invert()));
    },
  };
}

/** The end of what it carries that is furthest to its front as its blow lands: where a shot leaves it. */
function mouthOf(model: THREE.Object3D, toward: 1 | -1): THREE.Object3D | null {
  let best: { readonly bone: THREE.Bone; readonly at: THREE.Vector3 } | null = null;
  const at = new THREE.Vector3();
  settle(model);
  for (const mesh of meshesOf(model)) if (mesh instanceof THREE.SkinnedMesh && isWeapon(mesh)) for (let i = 0; i < mesh.geometry.getAttribute("position").count; i += 3) {
    cornerOf(mesh, i, at);
    if (best === null || at.x * toward > best.at.x * toward) best = { bone: mesh.skeleton.bones[mesh.geometry.getAttribute("skinIndex").getX(i)]!, at: at.clone() };
  }
  if (best === null) return null;
  const mouth = new THREE.Object3D();
  mouth.name = "muzzle";
  mouth.position.copy(best.bone.worldToLocal(best.at));
  best.bone.add(mouth);
  return mouth;
}

/** For one who bears something in his other hand: the middle of that. What he strikes with shoots nothing, and what he sends comes from under this, a lid off a pot on the boil. */
function underLid(model: THREE.Object3D, bears: string | null): THREE.Object3D | null {
  const bone = bears === null ? undefined : model.getObjectByName(bears);
  if (bone === undefined) return null;
  settle(model);
  const all = new THREE.Box3(), at = new THREE.Vector3();
  for (const mesh of meshesOf(model)) if (mesh instanceof THREE.SkinnedMesh) for (let i = 0; i < mesh.geometry.getAttribute("position").count; i += 3) if (holderOf(mesh, i) === bone.name) all.expandByPoint(cornerOf(mesh, i, at));
  if (all.isEmpty()) return null;
  const mouth = new THREE.Object3D();
  mouth.name = "muzzle";
  mouth.position.copy(bone.worldToLocal(all.getCenter(at)));
  bone.add(mouth);
  return mouth;
}

const LYING_MS = 1e4;
/** In what share of its way down a thing of his is off him; and a piece of what he bears, off the rest of that. */
const LETS_GO = 0.12, PARTS = 0.3;
/** And in what share of it what he bears is broken, from when it goes (joints.ts `Hinge.late`). */
const BREAKS = 0.09;
/** Where he looks at a moment of it (joints.ts `Glance`), degrees. */
function glanceAt(all: readonly Glance[], by: number): readonly [turned: number, down: number] {
  const next = all.findIndex(([at]) => at > by), b = all.at(next)!, a = next === -1 ? b : all[Math.max(0, next - 1)]!, u = b[0] > a[0] ? soft(clamp((by - a[0]) / (b[0] - a[0]))) : 1;
  return [THREE.MathUtils.lerp(a[1], b[1], u), THREE.MathUtils.lerp(a[2], b[2], u)];
}
/** Where a thing that goes its own way is at a moment of that (joints.ts `Apart`). */
function apartAt({ goes }: Apart, by: number): readonly [number, number, number, number, number, number] {
  const next = goes.findIndex(([at]) => at > by), b = goes[next === -1 ? goes.length - 1 : next]!, a = goes[next === -1 ? goes.length - 1 : Math.max(0, next - 1)]!, u = b[0] > a[0] ? (by - a[0]) / (b[0] - a[0]) : 1;
  const of = (k: 1 | 2 | 3 | 4 | 5 | 6): number => THREE.MathUtils.lerp(a[k] ?? 0, b[k] ?? 0, u);
  return [of(1), of(2), of(3), of(4), of(5), of(6)];
}
/**
 * Where a round thing is that has left his hand, `by` of the way: down on its rim, its flat to the one who plays; off with
 * him behind it, and round towards that one; and over on its back, which it settles on. In shares of all of it.
 */
const ROLL = { drops: 0.26, goes: [0.2, 0.76], tips: [0.7, 0.94], out: 0.06, before: 0.05, thick: 0.034, leans: 0.1, rocks: 0.4 } as const;
/** `held`: how it stood in his hand at rest; `along`: the way from its joint to its middle, by that; `away`: 1 where it goes to the right. */
function rolledTo({ r, from = r, face, far, bend }: Rolls, by: number, held: Stood, along: THREE.Vector3, away: 1 | -1, tall: number, ground: number): Stood {
  const arm = from * tall, was = held.at.clone().addScaledVector(along.clone().applyQuaternion(held.turn), arm), about = (axis: THREE.Vector3, angle: number): THREE.Quaternion => new THREE.Quaternion().setFromAxisAngle(axis, angle);
  const drop = clamp(by / ROLL.drops), run = soft(clamp((by - ROLL.goes[0]) / (ROLL.goes[1] - ROLL.goes[0]))), tips = clamp((by - ROLL.tips[0]) / (ROLL.tips[1] - ROLL.tips[0]));
  const gone = far * tall * run, bent = bend * run, straight = gone * (bent > 1e-3 ? Math.sin(bent / 2) / (bent / 2) : 1), over = (tips * tips * Math.PI) / 2, rocks = Math.sin(tips * 20) * ROLL.rocks * (1 - tips) * tips;
  const at = new THREE.Vector3(was.x + away * (ROLL.out * tall * drop + straight * Math.cos(bent / 2)), 0, was.z + ROLL.before * tall * drop + straight * Math.sin(bent / 2)), lies = ground + r * tall * Math.cos(over) + ROLL.thick * tall * Math.sin(over);
  at.y = was.y + (lies - was.y) * drop * drop;
  const turn = held.turn.clone().premultiply(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...face).normalize(), Z), drop));
  turn.premultiply(about(Z, (-away * (ROLL.out * tall * drop + gone)) / (r * tall))).premultiply(about(Y, -away * bent)).premultiply(about(new THREE.Vector3(away * Math.cos(bent), 0, Math.sin(bent)), -away * (over - ROLL.leans * run * (1 - tips)) + rocks));
  return { at: at.addScaledVector(along.clone().applyQuaternion(turn), -arm), turn };
}
/** How far down in his fall his hands open; and how far shut one stays that was painted shut (joints.ts `Opens`). */
const OPENS = [0.06, 0.22] as const, LOOSE = 0.2;
/** From how great a blow on it is seen in his face, and from when it is all there (director.ts `Struck.big`). */
const PAINS = [0.18, 0.5] as const;
/** By when in his fall his last face is there, as shares of the time until all of him lies. */
const LAST = [0.6, 0.85] as const;
/** How far a light blow takes him out of how he stands, and the heaviest one, of what a blow does to a body (strike.ts `HURTS`); it is well up the numbers before it is much. The stage bends him less by a light one already (director.ts `bentAt`): this is not to take that off him twice. */
const LIGHT = 0.8, HEAVY = 1.6, MUCH = 1.4;
/** A piece's way from where it broke off: how fast it leaves, heights a second, and how fast it comes down; and how much more light it is in than he who lies there. */
const FLIES = { out: 1.1, up: 1.5, down: 9, lit: 2 } as const;
/** How far off the floor the board of one who hangs in the air is at its lowest, in his heights, and how long until it is down on that as he falls, ms; and how far it runs on from under him, in his heights. */
const FLOATS = { over: 0.03, down: 150, runs: 0.16 } as const;
/** How long he takes to stand ready for what he will do next, s. */
const READIES_S = 0.32;
/** How near to where it is to land a blow is brought, in his heights, and in how many goes at the most. */
const NEAR = 0.015, AIMS = 3;
/** How one whose file has no clip of it breathes: how long a breath is, s, and how far his chest goes with it, his head against it and his arms, radians. */
const BREATH = { long: 3.4, chest: 0.022, crown: 0.03, arms: 0.02 } as const;
const spread = (i: number, salt: number): number => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** The pieces of what it carried, lying in it unseen until they fly. */
function broken(root: THREE.Object3D, whole: THREE.SkinnedMesh, pieces: Pieces, size: number, ground: number) {
  const bone = root.getObjectByName(pieces.bone)!, group = new THREE.Group();
  // Its own wood, from both sides, and as light as it was: he lies in the dark by then, and it would be black splinters.
  const was = whole.material as THREE.MeshStandardMaterial, paint = was.clone();
  paint.side = THREE.DoubleSide;
  paint.color.multiplyScalar(FLIES.lit);
  paint.onBeforeCompile = was.onBeforeCompile;
  const all = pieces.all.map((piece: Piece) => {
    const mesh = new THREE.Mesh(join(piece.shape), paint);
    group.add(mesh);
    return { mesh, piece, from: new THREE.Vector3(), turn: new THREE.Quaternion(), flat: Math.max(0.01, new THREE.Box3().setFromBufferAttribute(piece.shape.getAttribute("position") as THREE.BufferAttribute).getSize(new THREE.Vector3()).toArray().sort((a, b) => a - b)[0]! / 2) };
  });
  group.visible = false;
  root.add(group);
  return (ms: number | null): void => {
    const on = ms !== null;
    if (on && !group.visible) {
      settle(root);
      const from = root.matrixWorld.clone().invert().multiply(bone.matrixWorld), grown = new THREE.Vector3();
      for (const it of all) {
        it.from.copy(it.piece.at).applyMatrix4(from);
        from.decompose(new THREE.Vector3(), it.turn, grown);
        it.mesh.scale.copy(grown);
      }
    }
    group.visible = on;
    whole.visible = !on;
    if (ms === null) return;
    all.forEach(({ mesh, from, turn, flat }, i) => {
      const s = ms / 1000, floor = ground + flat * size, up = size * FLIES.up * (0.25 + spread(i, 1)), g = size * FLIES.down;
      const lands = (up + Math.sqrt(up * up + 2 * g * Math.max(0, from.y - floor))) / g, t = Math.min(s, lands), slid = 1 - Math.exp(-Math.max(0, s - lands) * 9);
      const out = size * FLIES.out * (spread(i, 2) * 2 - 1);
      mesh.position.set(from.x + out * (t + 0.05 * slid), Math.max(floor, from.y + up * t - (g * t * t) / 2), from.z + size * 0.5 * (spread(i, 3) - 0.2) * t);
      mesh.quaternion.copy(turn).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(spread(i, 4) - 0.5, 0.3 * (spread(i, 5) - 0.5), spread(i, 6) - 0.5).normalize(), (t / lands) * Math.PI * (0.6 + spread(i, 7))));
    });
  };
}

/** Stands one of its kind on the stage. */
export function stand(figure: Figure, as: Stands): Cast {
  const kind = KINDS.get(figure) ?? { stood: 0, among: AMONG(), turns: TURNS() };
  KINDS.set(figure, kind);
  const n = kind.stood++, own = (0.13 + n * 0.618) % 1, differs = (by: number, salt: number): number => by * 2 * ((0.5 + n * [0.618, 0.755, 0.57, 0.43, 0.29][salt]!) % 1 - 0.5);
  const other = SIDES[n % SIDES.length]!;
  const size = (as.height / figure.tall) * Math.min(MOST, 1 + differs(DIFFER.size, 0) + NEXT.size * other), front = as.turn + differs(DIFFER.turn, 1) - NEXT.turn * other, faces = as.turn <= 0 ? -1 : 1;
  if (figure.crawl !== null) return crawler(figure, as, { n, own, size, front: as.turn + ASIDE[n % ASIDE.length]! });
  const behind: Behind = { value: 1 }, model = copyOf(figure, as, behind);
  // From the outside in: over in the picture's plane from its soles; round its upright; and the file, its soles at 0.
  const root = new THREE.Group(), over = new THREE.Group(), round = new THREE.Group();
  root.add(over);
  over.add(round);
  round.add(model);
  round.scale.setScalar(size);
  model.position.y = -figure.low;
  over.position.y = as.ground;
  round.rotation.y = THREE.MathUtils.degToRad(front);
  const show = clipsOf(model, figure.clips, own), bones = turner(model), goes = GOES[as.goes], { strikes } = as;
  const blowOf = (by: Swing | null | undefined, using: string | null | undefined): Blow | null => (strikes === undefined ? null : BLOWS[(using != null ? strikes[using] : undefined) ?? (by != null ? strikes[by] : undefined) ?? strikes.blow]);
  settle(root);
  const jaws = jawsOf(model, root, faces, figure.hinge), loose = figure.loose.flatMap((hinge) => jawsOf(model, root, faces, hinge) ?? []);
  const arms = [...new Set(meshesOf(model).filter((m) => isWeapon(m) && (jaws === null || !m.name.startsWith(jaws.bone.name))).flatMap((m) => (m instanceof THREE.SkinnedMesh ? [m.skeleton.bones[(m.geometry as THREE.BufferGeometry).getAttribute("skinIndex").getX(0)]!.name] : [])))];
  const pictures = showing(model, root, figure, faces);
  const still = { at: 0, weight: 0 };
  show(0, { at: 0.9999, weight: 1 }, 0, still);
  const muzzle = underLid(root, figure.bears) ?? mouthOf(root, faces);
  show(0, still, 0, still);
  bones.keep();
  const makes = figure.looks === null ? null : faceOf(model, figure.looks, as.turn, figure.tall), fingers = fingersOf(model, figure.curls);
  const body = strikes === undefined ? null : strikerOf({ root, over, round, model, toward: faces }, { height: as.height, ground: as.ground, front: round.rotation.y, looks: as.looks ?? 0, crouch: figure.crouch, nape: figure.nape, broad: figure.broad, jaws, bears: figure.bears, loose, hurt: as.hurt ?? "thrown", rides: figure.rides, pocket: figure.pocket, fingers }, bones.hold, () => lowest() - rests);
  // Without knees to sit down on, one who settles in a heap goes over whole.
  const kneed = LEGS.every((leg) => model.getObjectByName(leg.replace("leg", "shin")) !== undefined), fallOf = (asked: Fall): Fall => (asked.ends !== undefined && (body === null || !kneed) ? FALLS.fold : asked);
  /** How he goes down for good, how where he will be up again by himself, and which of them he is in or would be. */
  const forGood = fallOf(FALLS[as.falls]), forNow = fallOf(FALLS[fallBack(as.falls)]);
  let falls = forGood;
  // What he lifts off the floor to stand ready with leaves no shadow lying where it was.
  const lifts = Object.keys(strikes ?? {}).some((how) => blowOf(null, how)?.waits !== undefined);
  kind.footing ??= footingOf(root, root, lifts ? isWeapon : undefined);
  const breaks = as.breaks === undefined ? undefined : model.getObjectByName(as.breaks);
  if (breaks instanceof THREE.SkinnedMesh) {
    settle(root);
    kind.pieces ??= piecesOf(breaks);
  }
  const fly = breaks instanceof THREE.SkinnedMesh && kind.pieces ? broken(root, breaks, kind.pieces, as.height, as.ground) : null;
  const trunk = model.getObjectByName("chest") === undefined ? "body" : "chest", hangs = hanging(model, round, figure.hangs, figure.sits, forGood.tails), under = new THREE.Vector3();
  const mine = (all: typeof figure.points) => all.flatMap(({ mesh, at, leg }) => (as.without?.includes(mesh) ? [] : [{ mesh: model.getObjectByName(mesh) as THREE.Mesh, at, leg }]));
  const points = mine(figure.points), sides = forGood.broad ? mine(figure.sides) : [], at = new THREE.Vector3(), out = new THREE.Matrix4();
  /** Its lowest point as it is bent now, over the ground; `lain`: how far it is no longer its feet but the rest of it that it rests on, 0 to 1. */
  function lowest(lain = 0): number {
    settle(root);
    out.copy(root.matrixWorld).invert();
    let foot = Number.POSITIVE_INFINITY, trunk = Number.POSITIVE_INFINITY;
    for (const p of points) {
      const { y } = cornerOf(p.mesh, p.at, at).applyMatrix4(out);
      if (p.leg) foot = Math.min(foot, y);
      else trunk = Math.min(trunk, y);
    }
    let side = trunk;
    if (lain > 0) for (const p of sides) side = Math.min(side, cornerOf(p.mesh, p.at, at).applyMatrix4(out).y);
    return THREE.MathUtils.lerp(Math.min(foot, trunk), side, lain) - as.ground;
  }
  /** How far each leg goes through the ground as he lies: it is over his belt that he is laid on it. */
  function through(): ReadonlyMap<string, number> {
    settle(root);
    out.copy(root.matrixWorld).invert();
    const by = new Map<string, number>();
    for (const p of points) if (p.leg) by.set(p.leg, Math.max(by.get(p.leg) ?? 0, as.ground - cornerOf(p.mesh, p.at, at).applyMatrix4(out).y));
    return by;
  }
  const rests = lowest();
  /** How far behind his middle his heels are, as he stands. */
  const heel = ((): number => {
    if (forGood.heels === undefined) return 0;
    const all = points.flatMap((p) => (p.leg ? [cornerOf(p.mesh, p.at, new THREE.Vector3()).applyMatrix4(out)] : [])), sole = Math.min(...all.map((p) => p.y)) + 0.012 * as.height;
    return Math.max(0, ...all.flatMap((p) => (p.y < sole ? [-faces * p.x] : [])));
  })();
  // The board he hangs in the air on, where it is as he stands.
  const board = ((bone) => (bone === undefined ? null : { bone, stood: standsOf(bone, root) }))(figure.rides === null ? undefined : model.getObjectByName(figure.rides));
  let lies = 0, sunk = 0;
  /** How big the blow was that he took last. */
  let big = 0.5;
  const felt = feels(as.hurt ?? "thrown");
  let walked: Told["steps"] | null = null;
  /** A foot comes down at the end of every stride, the last as he stands. */
  function footfalls(steps: Told["steps"] | null): void {
    const was = walked;
    walked = steps;
    if (was && (steps ? steps.at >= was.at && Math.floor(steps.at) > Math.floor(was.at) : was.of - was.at < 1)) as.foot?.(was.way !== faces, !steps);
  }
  const looks = differs(DIFFER.look, 2) + NEXT.look * other, bend = differs(DIFFER.bend, 3), holds = differs(DIFFER.holds, 4) + (goes.jolt > 0 ? 0 : NEXT.holds * other);

  /** Bends each leg back from its hip, brought in under it by a share of how far it stands out. */
  function legs(back: readonly [number, number], close: number): void {
    LEGS.forEach((leg, i) => {
      const [aside, before] = figure.legs.apart[i] ?? [0, 0];
      bones.turn(leg, Z, -aside * close);
      bones.turn(leg, X, before * close + back[i]!);
    });
  }

  /** What brings each leg down onto the floor with the rest of him once he lies, where his fall says nothing of his knees or his feet: a turn about an axis of the figure. Found the first time he falls. */
  let laid: readonly { readonly axis: THREE.Vector3; readonly by: number }[] | null = null;
  function layLegs(): NonNullable<typeof laid> {
    const lying: Fallen = falls.at(LYING_MS, own);
    if (lying.shins !== undefined || falls.feet !== undefined || falls.ends !== undefined) return [];
    rest();
    fall(lying, LYING_MS, 1, null);
    settle(root);
    const inside = model.matrixWorld.clone().invert(), down = new THREE.Vector3(0, -1, 0).transformDirection(inside);
    return LEGS.map((leg) => {
      const none = { axis: down, by: 0 }, bone = model.getObjectByName(leg);
      if (bone === undefined) return none;
      // Its foot: what of it is furthest from the hip.
      const hip = standsOf(bone, model).at, foot = points.flatMap((p) => (p.leg === leg ? [cornerOf(p.mesh, p.at, new THREE.Vector3()).applyMatrix4(inside).sub(hip)] : [])).reduce<THREE.Vector3 | null>((far, p) => (far === null || p.lengthSq() > far.lengthSq() ? p : far), null);
      if (foot === null) return none;
      const long = foot.length(), high = (root.worldToLocal(model.localToWorld(foot.clone().add(hip))).y - as.ground) / size;
      const under = (by: number): number => Math.asin(Math.max(-1, Math.min(1, (foot.dot(down) + by) / long))), by = under(high) - under(0);
      return { axis: foot.cross(down).normalize(), by };
    });
  }

  // What goes its own way as he falls, and where each of it stands as he does; and what of that is off him now.
  const pieces = Object.entries(figure.apart).flatMap(([name, way]) => {
    const bone = model.getObjectByName(name);
    return bone === undefined || way.goes.length === 0 ? [] : (bones.hold(bone), [{ bone, way, lets: bone.parent?.name === figure.bears ? PARTS : LETS_GO, stood: standsOf(bone, root), cloth: name in figure.hangs ? cornersOf(model, bone) : [] }]);
  }).toSorted((a, b) => Number(isWeapon(a.bone)) - Number(isWeapon(b.bone))), gone = new Set<THREE.Object3D>();
  /** One whose hand goes its own way with an arm after it has all of it told in his file's exact lengths, from where he stands to the moment. */
  const armed = pieces.some(({ way }) => way.elbow !== undefined), heights = armed ? (as.height * figure.heights) / figure.tall : as.height;
  /** Each on its own way to the floor, `by` of it, 0 to 1. What he has let go of is where it was, wherever the hand has gone by then that had it. Cloth lies on the floor and not in it, for all of him is laid on the lowest of it. */
  function comesApart(by: number, left: number): void {
    if (armed) settle(root);
    const before = armed ? new Map(pieces.map(({ bone }) => [bone, standsOf(bone, root)])) : null;
    for (const { bone, way, lets, stood, cloth } of pieces) {
      if (falls.keeps?.test(bone.name)) continue;
      const k = soft(clamp((by - way.goes[0]![0]) / lets)) * left, now = before?.get(bone) ?? standsOf(bone, root);
      if (k === 0) continue;
      gone.add(bone);
      const [x, y, z, turned, tipped, round] = apartAt(way, clamp(by)), rad = THREE.MathUtils.degToRad;
      const to = stood.at.clone().add(at.set(-faces * x, y, z).multiplyScalar(heights)), tips = new THREE.Quaternion().setFromAxisAngle(X, rad(tipped)), over = new THREE.Quaternion().setFromAxisAngle(Z, -faces * rad(turned)), turn = new THREE.Quaternion().setFromAxisAngle(Y, -faces * rad(round)).multiply(way.tips ? tips.multiply(over) : over.multiply(tips)).multiply(stood.turn);
      if (body?.lays(bone, { at: to, turn }, k, way.elbow ?? null)) continue;
      put(bone, now.turn.slerp(turn, k), root);
      move(bone, now.at.lerp(to, k), root);
      if (cloth.length === 0) continue;
      const { at: lies } = standsOf(bone, root), low = Math.min(...cloth.map((c) => root.worldToLocal(bone.localToWorld(at.copy(c))).y)) - as.ground;
      if (low < 0) move(bone, lies.setY(lies.y - low * k), root);
    }
  }

  /** The board is no part of what he lies on: flat on its wheels, it runs on a little from where his feet were. */
  function runsOn(ms: number, left: number): void {
    if (board === null || ms <= 0) return;
    const { bone, stood } = board, k = soft(clamp(ms / FLOATS.down)) * left, now = standsOf(bone, root), to = stood.at.clone().add(at.set(faces * FLOATS.runs * as.height * (1 - Math.exp(-ms / 220)), 0, 0));
    put(bone, now.turn.slerp(stood.turn, k), root);
    move(bone, now.at.lerp(to, k), root);
  }

  // What of it is round, and the way from its joint to its middle.
  const round_ = ((): { readonly bone: THREE.Object3D; readonly by: Rolls; readonly stood: Stood; readonly along: THREE.Vector3 } | null => {
    const bone = figure.rolls === null || figure.bears === null ? undefined : model.getObjectByName(figure.bears), tip = (bone?.userData as { readonly tip?: readonly [number, number, number] } | undefined)?.tip;
    if (bone === undefined || tip === undefined) return null;
    const stood = standsOf(bone, root), upright = standsOf(bone, model).turn;
    return { bone, by: figure.rolls!, stood, along: new THREE.Vector3(...tip).normalize().applyQuaternion(upright.invert()) };
  })();
  function rollsOff(by: number, left: number): void {
    const k = soft(clamp(by / 0.05)) * left;
    if (round_ === null || k === 0) return;
    const { bone, by: rolls, stood, along } = round_, now = standsOf(bone, root), to = rolledTo(rolls, by, stood, along, faces === 1 ? -1 : 1, as.height, as.ground);
    put(bone, now.turn.slerp(to.turn, k), root);
    move(bone, now.at.lerp(to.at, k), root);
  }

  /** What he bears is bent so far, degrees, where it breaks, and stands up from the floor there, both its ends on that. */
  function breaks_(degrees: number): void {
    if (arms[0] !== undefined) bones.turn(arms[0], Z, faces * THREE.MathUtils.degToRad(degrees / 2));
    jaws?.opens(degrees);
  }
  /** Has him look after what he let go of, over his shoulder and down at it, `by` of it, 0 to 1. */
  function looksAfter(by: number, left: number): void {
    if (figure.glances.length === 0) return;
    const [turned, down] = glanceAt(figure.glances, by);
    bones.turn("crown", Y, -faces * THREE.MathUtils.degToRad(turned) * left);
    bones.turn("crown", X, THREE.MathUtils.degToRad(down) * left);
  }

  /** How what he held lay on the floor. */
  let lay: THREE.Quaternion | null = null;
  /** `rise`: as he gets up again, how much of his weight is on the hand under him, how far his feet carry him, and how much of what he held still lies there, 0 to 1. */
  function fall(fallen: Fallen, ms: number, left: number, rise: { readonly props: number; readonly feet: number; readonly lays: number } | null): void {
    const { props, feet } = rise ?? { props: 0, feet: 0 };
    const down = soft(clamp(Math.max(fallen.over, fallen.pitch) / 1.2 - 0.2)) * left;
    over.rotation.z = faces * fallen.over * figure.tips * left;
    round.rotation.y += -faces * fallen.round * left;
    model.rotation.x = fallen.pitch * left;
    // From where the blow that felled him has put his hips.
    const put = model.position.clone().setY(model.position.y + figure.low);
    model.position.set(0, -figure.legs.hip, 0).applyEuler(model.rotation).add(at.set(0, figure.legs.hip - figure.low, 0)).add(put);
    // One with knees goes down on those, his thighs under him, whatever his fall says of legs in one piece.
    const knees = fallen.knees * left, bent = fallen.shins ?? (kneed ? 1.35 * fallen.knees * (1 - 0.8 * down) : 0), back = kneed && fallen.shins === undefined ? -0.15 * knees : knees;
    legs([back, back], fallen.close * left);
    laid?.forEach(({ axis, by }, i) => bones.turn(LEGS[i]!, axis, by * down));
    bones.turn(trunk, X, fallen.chest * left);
    bones.turn("crown", X, fallen.crown * left);
    for (const arm of arms) bones.turn(arm, X, fallen.arm * left);
    for (const side of ["1", "-1"]) {
      bones.turn(`shin${side}`, X, bent * left);
      bones.turn(`sleeve${side}`, X, (fallen.arms ?? 0) * left);
    }
    // Over from his heels: those stay where they are, and the rest of him goes off behind them.
    if (falls.heels) over.position.x = -faces * heel * (1 - Math.cos(over.rotation.z));
    over.position.y = as.ground - (lowest((1 - (falls.feet ?? (fallen.shins === undefined ? 0.2 : 0.7))) * down * (1 - feet)) - rests);
    if (body && (fallen.limp || props > 0)) body.rests((fallen.limp ?? 0) * left, props, through());
    if (rise === null) {
      if (fallen.drops) drops(fallen.drops * left);
      lay = fallen.drops && dropped ? standsOf(dropped.bone, root).turn.clone() : null;
    } else if (fallen.drops && rise.lays > 0) drops(rise.lays, lay);
    runsOn(ms, left);
    const gone_ = ms / (falls.apart ?? falls.knocks.at(-1)!.at), late = jaws?.by.late;
    comesApart(gone_, left);
    if (falls.minds) looksAfter(clamp(gone_), left);
    if (jaws !== null && late !== undefined && !falls.keeps?.test(jaws.bone.name)) breaks_((jaws.by.shut ?? 0) * clamp((gone_ - late) / BREAKS) ** 0.6 * left);
    if (fallen.rolls) rollsOff(fallen.rolls, left);
    lies = Math.min(1, fallen.over / 1.3 + 0.8 * clamp(fallen.pitch)) * left * -faces;
    sunk = clamp(fallen.sinks?.legs ?? 0) * left;
  }

  /** What he has let go of: which way of its joint it is longest and which way it is thinnest, and points of it to lay it down by. */
  type Dropped = { readonly bone: THREE.Object3D; readonly along: THREE.Vector3; readonly thin: THREE.Vector3; readonly points: readonly { readonly mesh: THREE.Mesh; readonly at: number }[] };
  let dropped: Dropped | null | undefined;
  function droppedOf(): Dropped | null {
    const bone = arms[0] === undefined ? undefined : model.getObjectByName(arms[0]), held = meshesOf(model).filter(isWeapon);
    if (bone === undefined) return null;
    settle(root);
    const back = bone.matrixWorld.clone().invert(), all = held.filter((m) => m.name.startsWith(arms[0]!)).flatMap((m) => Array.from({ length: Math.ceil(m.geometry.getAttribute("position").count / 3) }, (_, i) => cornerOf(m, i * 3, new THREE.Vector3()).applyMatrix4(back)));
    const along = all.reduce((far, p) => (p.lengthSq() > far.lengthSq() ? p : far), new THREE.Vector3()).clone().normalize(), aside = new THREE.Vector3(0, 1, 0).cross(along).normalize(), up = along.clone().cross(aside);
    const wide = (d: THREE.Vector3): number => {
      const across = all.map((p) => p.dot(d));
      return Math.max(...across) - Math.min(...across);
    };
    const thin = Array.from({ length: 18 }, (_, i) => aside.clone().multiplyScalar(Math.cos((i * Math.PI) / 18)).addScaledVector(up, Math.sin((i * Math.PI) / 18))).reduce((a, b) => (wide(b) < wide(a) ? b : a));
    return { bone, along, thin, points: held.flatMap((mesh) => Array.from({ length: Math.ceil(mesh.geometry.getAttribute("position").count / 7) }, (_, i) => ({ mesh, at: i * 7 }))) };
  }
  /** What he held on its way out of his hands, `far` of it: on to its flat side before him, shut; or, as he takes it up again, still `as` it lay. */
  function drops(far: number, as_: THREE.Quaternion | null = null): void {
    dropped ??= droppedOf();
    if (dropped === null) return;
    const { bone, along, thin, points: held } = dropped;
    jaws?.opens(THREE.MathUtils.lerp(jaws.now(), jaws.by.shut ?? 0, far));
    settle(root);
    const now = standsOf(bone, root), long = along.clone().applyQuaternion(now.turn), up = thin.clone().applyQuaternion(now.turn), to = long.clone().setY(0).normalize(), basis = (x: THREE.Vector3, y: THREE.Vector3): THREE.Quaternion => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));
    const lies = as_ === null ? basis(to, new THREE.Vector3(0, Math.sign(up.y) || 1, 0)).multiply(basis(long, up).invert()) : as_.clone().multiply(now.turn.clone().invert());
    put(bone, new THREE.Quaternion().slerp(lies, far).multiply(now.turn), root);
    settle(root);
    out.copy(root.matrixWorld).invert();
    const under = held.reduce((low, p) => Math.min(low, cornerOf(p.mesh, p.at, at).applyMatrix4(out).y), Number.POSITIVE_INFINITY);
    // Down with it as he lets go; and up at once where it would be in the floor: its point stands on that, and it slips through his hand.
    move(bone, standsOf(bone, root).at.add(new THREE.Vector3(0, (as.ground - under) * (under < as.ground ? 1 : far), 0)), root);
  }

  /** `calm`: how much of him is his own to breathe with. */
  function breathes(time: number, calm: number): number {
    const at = (time / BREATH.long + own) * 2 * Math.PI, in_ = Math.sin(at), late = Math.sin(at - 0.9);
    bones.turn(trunk, X, -BREATH.chest * in_ * calm);
    bones.turn("crown", X, BREATH.crown * late * calm);
    for (const side of [1, -1]) bones.turn(`sleeve${side}`, Z, side * BREATH.arms * late * calm);
    const opens = (jaws?.by.breath ?? 0) * late * calm;
    jaws?.opens(opens);
    return opens;
  }

  /**
   * How far he stands ready for what he will do next (blows.ts `waits`): there in a moment, and at once where no time goes
   * by. `does`: he stands free for it, or is struck as he stands so; he goes, or goes down, and lets it go; it is the blow he sets out in, from there; or he has struck, and is out of it at once.
   */
  let waits: { readonly at: number; readonly far: number; readonly blow: Blow | null } = { at: 0, far: 0, blow: null };
  const copies = as.copies === undefined ? null : copier(kind.among, n, own, as.copies), idles = as.idles === undefined ? null : idler(kind.turns, n, own, as.idles), minds = manners();
  function readies(next: string | undefined, time: number, does: Does): void {
    const asked = next === undefined ? null : blowOf(null, next), blow = asked?.waits === undefined ? null : asked, last = waits.far === 0 ? blow : waits.blow;
    const his = blow !== null && blow === last, keeps = his && blow.waits?.keeps === true;
    const most = time === 0 ? 1 : Math.max(0, time - waits.at) / READIES_S, to = his && (does === "stands" || keeps) ? 1 : 0, nears = waits.far + THREE.MathUtils.clamp(to - waits.far, -most, most);
    waits = { at: time, blow: last, far: keeps ? nears : does === "done" ? 0 : does === "strikes" ? waits.far : nears };
  }

  /** The face he makes now. */
  function look(time: number, { told, hit, swing, blow, idle, free }: { readonly told: Told | null | undefined; readonly hit: number; readonly swing: Told["swing"] | null; readonly blow: Blow | null; readonly idle: Copying | null; readonly free: boolean }): Made {
    let made: Made = [];
    for (const [name, much] of Object.entries(told?.mood ?? {})) if (figure.looks?.faces[name] !== undefined) made = worn(made, name, much);
    const felled = told?.felled ?? null, last = figure.looks?.ends ?? falls.face ?? null;
    if (felled) {
      const by = Math.min(LYING_MS, felled.ms) / falls.knocks.at(-1)!.at;
      made = worn(made, "hurt", 1);
      return last === null || felled.back ? made : worn(made, last, soft(clamp((by - LAST[0]) / (LAST[1] - LAST[0]))));
    }
    if (waits.blow?.waits?.face !== undefined) made = worn(made, waits.blow.waits.face, soft(waits.far));
    if (idle?.face !== undefined) made = worn(made, idle.face, idle.on);
    // A blink says nothing, and is none while he is about to do something.
    if (free && time > 0 && figure.looks?.blinks != null) made = worn(made, "blink", blinkAt(time, figure.looks.blinks, own));
    if (swing && blow?.face !== undefined) made = worn(made, blow.face, soft(clamp(swing.at / 0.35)) * soft(swing.left));
    return worn(made, "hurt", clamp(hit * 1.6) * soft(clamp((big - PAINS[0]) / (PAINS[1] - PAINS[0]))));
  }

  /** How far he holds out what he bears for the picture in it to be seen. */
  let heldOut = { at: 0, far: 0 };
  /** Has the picture up that he is told of, or none, and the pane over it. */
  function shows(address: string | null, pane: boolean, time: number): void {
    const most = time === 0 ? 1 : Math.max(0, time - heldOut.at) / READIES_S;
    heldOut = { at: time, far: heldOut.far + THREE.MathUtils.clamp((address === null ? 0 : 1) - heldOut.far, -most, most) };
    pictures?.shows(address, pane, time);
  }

  /** Out of every blow and every stride, as the clips have it. */
  function stands(): void {
    over.position.set(0, as.ground, 0);
    over.rotation.z = 0;
    round.rotation.y = THREE.MathUtils.degToRad(front);
    model.rotation.set(0, 0, 0);
    model.position.set(0, -figure.low, 0);
  }
  /** As he stands in his clips before any of it. */
  function rest(): void {
    bones.back();
    show(0, still, 0, still);
    bones.keep();
    stands();
  }
  /** What of him each blow ends in as it lands, how far ahead of its middle, and how high it was to be there, in his heights. */
  const ends = new Map<Blow, { readonly want: number | null; readonly end: End | null }>();
  /** The same for one who stands so: brought as near to where it is to land on that one as he can. */
  function endOf(blow: Blow, to: Aimed | null): End | null {
    const want = to === null ? null : Math.round(body!.wants(blow, to) * 100) / 100, known = ends.get(blow);
    if (known !== undefined && (want === null || known.want === want)) return known.end;
    const tried = (by: number): End | null => {
      rest();
      body!.lifts(blow, by);
      body!.strikes(blow, { at: 1, left: 1 }, 1);
      return body!.ends(blow);
    };
    let end = tried(0);
    if (want !== null && end !== null && Math.abs(want - end.up) > NEAR) {
      // By as much as is wanting first, then by what that brought; no further than it goes on coming nearer.
      let best = { by: 0, off: want - end.up }, by = best.off;
      for (let i = 0; i < AIMS && Math.abs(best.off) > NEAR; i++) {
        const off: number = want - (tried(by)?.up ?? want);
        const brought = (best.off - off) / (by - best.by || 1), next = by + THREE.MathUtils.clamp(off / Math.max(0.2, brought), -0.3, 0.3);
        if (Math.abs(off) < Math.abs(best.off)) best = { by, off };
        else {
          by = (by + best.by) / 2;
          continue;
        }
        by = next;
      }
      end = tried(best.by);
    }
    ends.set(blow, { want, end });
    return end;
  }
  /** How far ahead of its middle a blow of it ends as it lands. */
  function reach(using: string | null, by?: Swing | null, to: Aimed | null = null): number {
    const blow = blowOf(by, using);
    if (by == null || blow === null || body === null) return as.paces ?? 0.3 * as.height;
    // All of his face would hide who he bites: he stops that much before her.
    return (endOf(blow, to)?.ahead ?? as.paces ?? 0) + ((blow.ends === "head" ? 0.05 : 0) - (blow.hooks ?? 0)) * as.height;
  }
  /** The blow it was drawn in last, once that is on its way. */
  let now: Blow | null = null;
  /** Where what it strikes with ends now, in the world, or null in no blow that ends anywhere. */
  function tip(at: THREE.Vector3): THREE.Vector3 | null {
    const end = now === null ? null : endOf(now, null);
    return end === null ? null : cornerOf(end.mesh, end.corner, at);
  }

  return {
    root,
    ...(muzzle === null ? {} : { muzzle }),
    footing: kind.footing,
    gait: other === 0 ? goes : { stride: goes.stride * NEXT.stride, jolt: goes.jolt },
    falls: forGood, fallsBack: forNow,
    ...(forNow.rises === undefined || body === null || !kneed ? {} : { rises: forNow.rises.ms }),
    lies: () => lies,
    sunk: () => sunk,
    ...(body === null ? {} : { strikes: true as const, answers: true as const, reach, tip }),
    ...(copies === null ? {} : { watchful: true as const }),
    animate(time, attack, hit, _act, told?: Told | null) {
      const felled = told?.felled ?? null, steps = felled ? null : (told?.steps ?? null), swing = felled ? null : (told?.swing ?? null);
      falls = felled?.back ? forNow : forGood;
      // Home from a blow he backs off with his front and what he carries towards her: a stride out, run the other way. Off for good he turns and goes.
      const flees = steps?.off === true && steps.way !== faces, backs = steps !== null && steps.way !== faces && !flees, trod = steps && (backs ? steps.of - steps.at : steps.at);
      const stride = steps && goes.at(trod!, steps.of, other === 0 ? 1 : -1);
      footfalls(steps);
      if (felled) laid ??= layLegs();
      // As he stands among the others of his kind; in his blow he is the clip's alone.
      const blow = swing && body ? blowOf(swing.by, swing.with) : null, calm = 1 - (swing ? soft(swing.left) * soft(swing.at / 0.12) : 0);
      now = swing && swing.at > 0.5 ? blow : null;
      if (now !== null && swing?.tall !== undefined) endOf(now, { rises: swing.rises ?? 0, tall: swing.tall });
      const does: Does = felled || hit > 0 || (swing && swing.at >= 0.5) ? "done" : swing ? "strikes" : steps ? "goes" : "stands", bowed = does === "done" || told?.over === undefined ? null : standsOver(told.over);
      const copied = bowed ?? copies?.(time, told?.saw, does) ?? minds(time, told?.mood, does) ?? idles?.(time, waits.far > 0 && does !== "done" && waits.blow?.waits?.easy !== true ? "strikes" : does) ?? null;
      const bent = !steps && !swing && hit > 0;
      readies(told?.ready, time, felled ? "goes" : bent ? "stands" : does);
      const stood = { blow: waits.blow, far: soft(waits.far) };
      if (pictures !== null) shows(felled ? null : (told?.shows ?? null), !felled && (told?.mood?.["pane"] ?? 0) > 0, time);
      bones.back();
      gone.clear();
      jaws?.opens(0);
      for (const piece of loose) piece.opens(0);
      show(time, swing ? { at: swing.at, weight: blow ? 0 : 1 - calm } : { at: 0.5 * attack, weight: told === undefined ? soft(attack / 0.2) : 0 }, body ? 0 : hit, steps ? { at: trod! / 2, weight: clamp(Math.min(steps.at, steps.of - steps.at) * 3) } : still);
      bones.keep();
      bones.turn("crown", Y, looks * calm);
      bones.turn(trunk, X, bend * calm);
      for (const arm of arms) bones.turn(arm, X, holds * calm);
      const breath = figure.clips.idle === undefined && !felled ? breathes(time, calm) : 0;
      stands();
      fingers?.(1, 0);
      fingers?.(-1, 0);
      fingers?.("carved", 0);
      if ((jaws && calm > 0 && !felled) || figure.bears !== null || (figure.pocket !== null && !felled)) {
        settle(root);
        body?.holdsOn(soft(heldOut.far));
      }
      lies = sunk = 0;
      let up = 0;
      if (stride && steps) {
        // His side to the one who plays as he goes.
        const turned = soft(clamp(Math.min(steps.at, steps.of - steps.at) * 1.6)), lean = stride.lean * (backs ? -0.35 : 1);
        round.rotation.y = flees ? THREE.MathUtils.lerp(round.rotation.y, -faces * THREE.MathUtils.degToRad(as.away ?? 50), turned) : round.rotation.y * (1 + goes.turns * (backs ? 0.4 : 1) * turned);
        up = stride.up * as.height * (backs ? 0.25 : 1);
        if (figure.rides !== null) over.rotation.z = steps.way * stride.lean;
        else if (figure.clips.walk === undefined && body?.steps) {
          model.rotation.set(lean, 0.5 * stride.twist, 0);
          bones.turn("crown", X, -0.6 * lean);
          model.position.y -= stride.gives * figure.tall;
          // At the end of a step neither leg may reach as far as the floor: he goes down on the foot he has nearest it.
          body.steps(stride, () => void (over.position.y -= Math.max(0, lowest() - rests)));
        } else if (figure.clips.walk === undefined) {
          model.rotation.set(lean, stride.twist, stride.rock);
          bones.turn(trunk, Y, -1.5 * stride.twist);
          bones.turn("crown", X, -0.6 * lean);
          legs([-stride.legs[0] - lean, -stride.legs[1] - lean], 0.75 * stride.on);
          bones.turn("hips", Z, -0.6 * stride.rock);
          bones.drop("hips", stride.gives * figure.tall);
          // Whichever foot is lowest stands on the floor.
          over.position.y -= lowest() - rests;
        }
        over.position.y += up;
      }
      if (figure.hover !== null) {
        const { rise, every } = figure.hover, over_ = (FLOATS.over + rise + rise * (time === 0 ? 0 : Math.sin((time / every + own) * 2 * Math.PI))) * as.height * (felled ? 1 - soft(clamp(felled.ms / FLOATS.down)) * felled.left : 1);
        up += over_;
        over.position.y += over_;
      }
      // On a board all of him is the blow's, however he is carried.
      const his = figure.rides === null ? 1 - (stride?.on ?? 0) : 1;
      if (swing && blow) body!.strikes(blow, swing, his, { ...stood, breath, copies: copied });
      // It is only shown in a blow: there as it lands, as far as it is in that pose.
      else if (body && !felled && told?.shoots && attack > 0) body.strikes(blowOf(null, null)!, { at: 1, left: attack, held: 1 }, 1);
      else if (body && !felled && !bent && (waits.far > 0 || copied !== null)) body.strikes(waits.far > 0 && waits.blow ? waits.blow : blowOf(null, null)!, { at: 0, left: 1 }, his, { ...stood, breath, copies: copied });
      const lift = (copied?.lift ?? 0) * as.height;
      up += lift;
      over.position.y += lift;
      // A blow finds him where he stands.
      const lands = falls.knocks.at(-1)!.at;
      if (told?.struck) big = told.struck.big;
      const far = felt(steps || swing ? 0 : clamp(hit), THREE.MathUtils.lerp(LIGHT, HEAVY, big ** MUCH), told?.struck?.ms), fallen = felled && falls.at(Math.min(LYING_MS, felled.ms), own);
      const rise = body && kneed && felled?.up !== undefined && falls.rises ? risenAt(falls.rises, felled.up) : null, left = rise ? THREE.MathUtils.lerp(rise.from.lies, rise.to.lies, rise.by) : (felled?.left ?? 0);
      if (body && rise) {
        bones.drop("body", (fallen!.into ?? 0) * left * figure.tall);
        body.rises(rise.from, rise.to, rise.by, falls.ends ?? null);
      } else if (body && felled && falls.ends && fallen?.sinks) {
        bones.drop("body", (fallen.into ?? 0) * felled.left * figure.tall);
        const { legs: sits, trunk: bent, head, hands, holds = 0 } = fallen.sinks, k = felled.left;
        body.sinks(falls.ends, { legs: sits * k, trunk: bent * k, head: head * k, hands: hands * k, holds: holds * k }, far, stood);
      } else if (body && (bent || (felled && waits.far > 0))) body.takes(far, stood);
      if (felled) fall(fallen!, Math.min(LYING_MS, felled.ms), left, rise && { props: THREE.MathUtils.lerp(rise.from.props, rise.to.props, rise.by), feet: soft(clamp(felled.up! * 4)), lays: THREE.MathUtils.lerp(rise.from.lays, rise.to.lays, rise.by) });
      // What he held is out of his hands, where he lets go of it. Hers, with nothing in them, are as she has them.
      if (felled && figure.rides === null && falls.keeps === undefined && figure.opens === null) for (const side of [1, -1] as const) fingers?.(side, soft(clamp((felled.ms / lands - OPENS[0]) / (OPENS[1] - OPENS[0]))) * left);
      // One who goes over with it still in his fist has that open once he lies, and his other hand is as it was.
      if (felled && falls.keeps === undefined) for (const side of [1, -1] as const) {
        const its = figure.opens?.[side];
        if (its !== undefined) fingers?.(side, (LOOSE - its.shut) * soft(clamp((felled.ms / (falls.apart ?? lands) - its.from) / its.over)) * left);
      }
      makes?.(look(time, { told, hit, swing, blow, idle: copied, free: does === "stands" && (waits.far === 0 || waits.blow?.waits?.keeps === true || waits.blow?.waits?.face === undefined) }));
      behind.value = THREE.MathUtils.lerp(swing && blow ? THREE.MathUtils.lerp(1, as.rim ?? 1, soft(swing.at) * clamp(swing.left * 2)) : 1, LYING_LIT, clamp(Math.abs(lies)));
      fly?.(felled && felled.left > 0.6 && felled.ms >= lands ? Math.min(LYING_MS, felled.ms) - lands : null);
      pictures?.follows();
      hangs?.(time, root.localToWorld(under.set(0, as.ground, 0)).y, felled ? (fallen!.spreads ?? 0) * left : 0, felled ? (fallen!.shuts ?? 0) * left : 0, gone);
      return [0, up];
    },
  };
}
