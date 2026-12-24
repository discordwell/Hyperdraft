// A figure out of a file that goes where a game's own poses put it. The game draws its figure in code and poses it by named
// joints; that one is posed as ever, unseen, and the bones of the file that carry the same names follow it, so every pose
// and trick the game has moves the new body, and the file holds no clip.
//
// How a bone follows. The file stands as the drawn one rests, or as near to that as its maker had it. What a joint does
// from its rest, the bone does from its own:
//   body, crown, board      go and turn by as much as the joint did
//   shoe                    stands on the board, on whichever side of that is up; one the pose takes off it keeps its own way up
//   fist                    goes as far as the joint did; a hand the pose lays on the board lies exactly there
//   sleeve+fore, leg+shin   are bent so that shoulder and hand, hip and sole are met (limbs of the file's own lengths)
// And what the drawn one has not: `hips`, fingers that close on the board (`curls`), and what swings (cloth.ts). An arm goes
// round the trunk and the thighs (elbows.ts), and for a hand that does not reach the board the whole of her goes down to it.
//
// The names: `stance` (all of it), `body`, `crown`, `board`, and on each side (`1` and `-1`) `sleeve`, `fore`, `fist`, `leg`,
// `shin`, `shoe`. A bone stands in the file by its middle joint's place and has the way to its end in `userData.tip`.

import * as THREE from "three";
import type { Cast } from "../scene.tsx";
import { swinging } from "./cloth.ts";
import { copyOf } from "./copy.ts";
import { type Elbows, elbows } from "./elbows.ts";
import type { Stands } from "./limbs.ts";
import { REACH, part, since, smooth } from "./limbs.ts";
import type { Figure } from "./read.ts";
import { cornerOf, holderOf, meshesOf, settle } from "./read.ts";

export type Follows = {
  /** How high its crown stands, as a share of how high the drawn one's does, and how far its file is to be turned about its upright, degrees. */
  readonly tall?: number | undefined;
  readonly turn?: number | undefined;
  /** What the file's colours are multiplied by. */
  readonly tint?: number | undefined;
};
/** Fingers: the joint they are on, and how far they close (radians) about which line of the file as the hand holds the board. */
type Curls = Readonly<Record<string, { readonly on: string; readonly about: readonly [number, number, number]; readonly most: number }>>;

const onBoard = (node: THREE.Object3D | null): boolean => node !== null && (node.name === "board" || onBoard(node.parent));
const UP = new THREE.Vector3(0, 1, 0);
/** How a board has turned under the feet on it. One that came half round is the same board from its other end: each foot stands on the end on its own side, its toes the way they were. */
function underfoot(was: Stands, board: Stands): THREE.Quaternion {
  const by = since(was, board);
  return new THREE.Vector3(1, 0, 0).applyQuaternion(by).x < -1e-3 ? by.multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.PI)) : by;
}

const SIDES = ["-1", "1"] as const;
const LIMBS = [["leg", "shin", "shoe"], ["sleeve", "fore", "fist"]] as const;
/** The joints of the drawn one that are read. */
const READ = ["body", "crown", "board", ...LIMBS.flat().flatMap((n) => SIDES.map((s) => n + s))];

/** How far a limb gives in its length for what it holds or stands on, times its own: past that a hand lets go. */
const GIVES = { arm: 1.15, leg: 1.06 } as const;
/** How much shorter than its width a hand is drawn as a whole fist, and how much longer one that is held out flat. */
const FIST = 0.45, FLAT = 0.09;
/** How far a free hand closes at the most, times how far one does that holds the board; and how far from its rest it is by then, as a share of her height. */
const RELAXED = 0.5, FLUNG = 0.16;
/** How long a hand takes to come onto the board and off it, seconds; after a gap in the time longer than the last it is where it is to be at once. */
const TAKES = 0.1, LETS_GO = 0.16, GAP = 0.12;
/** How fast she goes down to the board, a second: she is most of the way in a tenth. */
const SINKS = 20;
/** How far a fist closes, times how far a hand does that holds the board. */
const FISTED = 1.3;
/** Where the middle of a palm is, of the way from its wrist to its knuckles. */
const PALM = 0.42;
/** Which way the fingers of a hand lie that she stands on, out to its own side and to the one who plays; and how high its wrist is over the ground, in her heights. */
const PLANTED = { fingers: new THREE.Vector3(0.74, 0, 0.67).normalize(), wrist: 0.026 } as const;
/** How many corners of her trunk and her head are kept over the ground, with what she has on her back. */
const ASKED = 200;

/** Has the shapes of `figure` go where the joints of `drawn` (a rig of the game's, with a `stance` in it) are, at each call of what it answers with. `time` is what its cloth swings by. */
export function embody(drawn: THREE.Object3D, figure: Figure, as: Follows): (time: number) => void {
  const stance = drawn.getObjectByName("stance");
  if (stance === undefined) throw new Error("a figure to be followed has no joint `stance`");
  // Everything is reckoned where `stance` hangs, so what the game does to that carries the new body with it.
  const place = stance.parent!;
  settle(drawn);
  const unseen = meshesOf(stance);
  const { low: ground, high } = heightOf(unseen, place), model = copyOf(figure, as), size = ((high - ground) * (as.tall ?? 1)) / figure.tall, tall = (high - ground) * (as.tall ?? 1);
  model.scale.setScalar(size);
  model.position.y = ground - figure.low * size;
  model.rotation.y = THREE.MathUtils.degToRad(as.turn ?? 0);
  place.add(model);
  settle(place);

  const theirs = new Map<string, THREE.Object3D>(), bones = new Map<string, THREE.Object3D>();
  for (const name of READ) {
    const joint = stance.getObjectByName(name) ?? (name === "body" ? stance.getObjectByName("crown")?.parent : null);
    if (joint) theirs.set(name, joint);
  }
  for (const mesh of meshesOf(model)) if (mesh instanceof THREE.SkinnedMesh) for (const bone of mesh.skeleton.bones) bones.set(bone.name, bone);
  // Each bone is put where it stands by itself, so none hangs on another.
  for (const bone of bones.values()) model.attach(bone);

  const stood = { at: stance.position.clone(), turn: stance.quaternion.clone() }, asBuilt = stance.updateMatrix() ?? stance.matrix.clone();
  /** Where a joint of the drawn one is in its stance, as if the stance itself had stayed where it was built. */
  const placed = (joint: THREE.Object3D): Stands => {
    const at = joint.position.clone(), turn = joint.quaternion.clone();
    for (let over = joint.parent; over !== null && over !== stance; over = over.parent) {
      at.multiply(over.scale).applyQuaternion(over.quaternion).add(over.position);
      turn.premultiply(over.quaternion);
    }
    return { at: at.applyMatrix4(asBuilt), turn };
  };
  const inPlace = place.matrixWorld.clone().invert();
  const restOf = (bone: THREE.Object3D): Stands => {
    const at = new THREE.Vector3(), turn = new THREE.Quaternion();
    inPlace.clone().multiply(bone.matrixWorld).decompose(at, turn, new THREE.Vector3());
    return { at, turn };
  };
  const theirRest = new Map([...theirs].map(([n, joint]) => [n, placed(joint)])), rest = new Map([...bones].map(([n, bone]) => [n, restOf(bone)]));
  const theirNow = new Map(theirRest), now = new Map([...rest].map(([n, r]) => [n, { at: r.at.clone(), turn: r.turn.clone() }])), long = new Map<string, number>();
  const turned = model.quaternion.clone(), back = turned.clone().invert(), intoModel = model.updateMatrix() ?? model.matrix.clone().invert();

  const says = (figure.scene.userData as { readonly figure?: { readonly curls?: Curls } }).figure ?? {};
  const fingers = Object.entries(says.curls ?? {}).filter(([name, { on }]) => rest.has(name) && rest.has(on)).map(([name, { on, about, most }]) => ({ name, on, most, about: new THREE.Vector3(...about).applyQuaternion(turned).normalize(), hand: `fist${name.endsWith("-1") ? "-1" : "1"}` }));
  const limbs = LIMBS.flatMap((names) => SIDES.flatMap((side) => {
    const [a, b, c] = names.map((n) => n + side) as [string, string, string];
    return [a, b, c].every((n) => rest.has(n) && theirs.has(n)) ? [limbOf([a, b, c], rest)] : [];
  }));
  /** Corners of the file's that hang on one of these bones, each from its bone as that rests: put where the bone is now, they are where they are seen. */
  const cornersOn = (on: readonly string[], most: number): readonly Corner[] => cornersOf(figure, on, most).map(({ bone, at }) => {
    const r = rest.get(bone)!;
    return { bone, at: at.applyMatrix4(model.matrix).sub(r.at).applyQuaternion(r.turn.clone().invert()) };
  });
  const lowest = (corners: readonly Corner[]): number => {
    const at = new THREE.Vector3();
    return corners.reduce((low, { bone, at: from }) => Math.min(low, at.copy(from).applyQuaternion(now.get(bone)!.turn).y + now.get(bone)!.at.y), Number.POSITIVE_INFINITY);
  };
  const cloth = swinging(figure.hangs, bones, rest, now, { size, turned, tall, ground }), bent: Elbows = elbows(now, tall);
  const hung = Object.keys(figure.hangs).filter((name) => rest.has(name)).map((name) => ({ name, corners: cornersOn([name], ASKED / 4) }));

  /** How far the joint `name` has turned from its rest, and gone. */
  const turnOf = (name: string): THREE.Quaternion => since(theirRest.get(name)!, theirNow.get(name)!);
  const wentOf = (name: string): THREE.Vector3 => theirNow.get(name)!.at.clone().sub(theirRest.get(name)!.at);

  /** How much a hand holds the board: 1 where the pose has it on the edge of the deck, 0 a hand's breadth off it. */
  function holds(hand: string): number {
    const board = theirNow.get("board"), at = theirNow.get(hand);
    if (!board || !at) return 0;
    const from = at.at.clone().sub(board.at).applyQuaternion(board.turn.clone().invert()).divideScalar(tall);
    return 1 - smooth((Math.hypot(Math.max(0, Math.abs(from.x) - 0.45), Math.max(0, Math.abs(from.y) - 0.02), Math.max(0, Math.abs(from.z) - 0.1)) - 0.05) / 0.08);
  }

  /** How her trunk is turned from its rest: as far as the pose's is, and once that is bent far, to where the pose's points, for the two may not rest at the same lean. */
  function spine(): THREE.Quaternion {
    const turn = turnOf("body"), up = trunkAt(rest), to = trunkAt(theirNow), bent = up.clone().applyQuaternion(turn);
    return turn.premultiply(part(new THREE.Quaternion().setFromUnitVectors(bent, to), smooth((up.angleTo(bent) - 0.9) / 0.6)));
  }
  /** The trunk, and what is on it: the head looks where the pose has it look. */
  function trunk(turn: THREE.Quaternion): void {
    const body = now.get("body")!, was = rest.get("body")!;
    body.at.copy(was.at).add(wentOf("body"));
    body.turn.copy(was.turn).premultiply(turn);
    const on = (name: string, by: THREE.Quaternion, turns = true): void => {
      const it = now.get(name), r = rest.get(name);
      if (!it || !r) return;
      it.at.copy(r.at).sub(was.at).applyQuaternion(by).add(body.at);
      if (turns) it.turn.copy(r.turn).premultiply(by);
    };
    // The seat turns less than the shoulders do, and not at all once she goes over: the coat on it would stand up from her.
    const over = smooth((2 * Math.acos(Math.min(1, Math.abs(turn.w))) - 0.9) / 0.6);
    on("hips", part(turn, 0.3 * (1 - over)));
    for (const side of SIDES) {
      on(`sleeve${side}`, turn);
      on(`leg${side}`, part(turn, 0.35 + 0.55 * over), false);
    }
    on("crown", turn);
    now.get("crown")!.turn.copy(rest.get("crown")!.turn).premultiply(turnOf("crown"));
  }

  /** How far the pose has a foot off its place on the board: 0 on it, 1 off. */
  function looseOf(name: string): number {
    const [board, was, foot, stood] = [theirNow.get("board"), theirRest.get("board"), theirNow.get(name)!, theirRest.get(name)!];
    if (!board || !was) return 0;
    const on = stood.at.clone().sub(was.at).applyQuaternion(underfoot(was, board)).add(board.at);
    return smooth((on.distanceTo(foot.at) / tall - 0.03) / 0.06);
  }

  /** A sole on the board. */
  function shoe(name: string): void {
    const it = now.get(name), r = rest.get(name), board = now.get("board"), boardRest = rest.get("board");
    if (!it || !r) return;
    const own = turnOf(name).multiply(r.turn);
    if (!board || !boardRest) {
      it.at.copy(r.at).add(wentOf(name));
      it.turn.copy(own);
      return;
    }
    const by = underfoot(boardRest, board), up = UP.clone().applyQuaternion(by).y, over = smooth((0.2 - up) / 0.5);
    it.at.copy(r.at).sub(boardRest.at);
    // The board on its back: she stands on its belly, her toes over the edge they were over.
    it.at.y *= 1 - 1.92 * over;
    it.at.z *= 1 - 2 * over;
    it.at.applyQuaternion(by).add(board.at);
    it.turn.copy(r.turn).premultiply(by);
    // Where the pose takes a foot off the board, it comes off here too, and goes as far as that one did.
    const loose = looseOf(name);
    it.turn.slerp(own, Math.max(loose, smooth((0.35 - up) / 0.5)));
    it.at.lerp(r.at.clone().add(wentOf(name)), loose);
  }

  /** Which way a hand's fingers lie as it rests, and its palm: that is where they close to; and how far from its wrist they begin. */
  const palmOf = new Map(["fist-1", "fist1"].flatMap((hand) => {
    const long = fingers.filter((f) => f.hand === hand && f.name.startsWith("curl"));
    if (long.length === 0) return [];
    const along = new THREE.Vector3(), about = new THREE.Vector3(), wrist = rest.get(hand)!.at, knuckles = Math.max(...long.filter((f) => f.on === hand).map((f) => rest.get(f.name)!.at.distanceTo(wrist)));
    for (const f of long) {
      along.add(new THREE.Vector3(...(bones.get(f.name)!.userData["tip"] as [number, number, number])).applyQuaternion(rest.get(f.name)!.turn).normalize());
      about.add(f.about);
    }
    along.normalize();
    return [[hand, { along, palm: about.cross(along).normalize(), knuckles }] as const];
  }));
  /** How much she stands on each hand. */
  const planted = new Map<string, number>();
  /** Upside down, a hand that the pose has on the ground lies flat on it with its fingers spread, and all of her comes down until it does: her arms are not as long as the drawn ones. */
  const plants = (whole: THREE.Quaternion, upright: number): void => {
    planted.clear();
    const over = smooth(-(upright + 0.1) * 1.4);
    if (over === 0 || palmOf.size === 0) return;
    for (const hand of palmOf.keys()) {
      const { y } = theirNow.get(hand)!.at.clone().sub(stood.at).applyQuaternion(whole).add(stance.position);
      planted.set(hand, over * (1 - smooth(((y - ground) / tall - 0.13) / 0.12)));
    }
    const much = Math.max(...planted.values());
    if (much === 0) return;
    const low = Math.min(...[...planted].filter(([, w]) => w > 0).map(([hand]) => now.get(hand)!.at.y)), by = (ground + PLANTED.wrist * tall - low) * much;
    for (const { at } of now.values()) at.y += Math.max(by, Math.min(0, ground - lowest(solid)));
    for (const [hand, w] of planted) {
      const { along, palm } = palmOf.get(hand)!, out = hand.endsWith("-1") ? -1 : 1, lies = new THREE.Vector3(out, 1, 1).multiply(PLANTED.fingers);
      const frame = (x: THREE.Vector3, y: THREE.Vector3): THREE.Quaternion => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));
      now.get(hand)!.turn.slerp(frame(lies, UP.clone().negate()).multiply(frame(along, palm).invert()).multiply(rest.get(hand)!.turn), w);
    }
  };

  /** How much each hand was where the board has it, and when. */
  const lay = new Map<string, { much: number; time: number }>();
  /** A hand comes onto the board and off it in its own time: its rest is not where the drawn one's is, and it would jump. */
  function stays(hand: string, much: number, time: number): number {
    const was = lay.get(hand), gone = was ? time - was.time : 0;
    const now = was && gone >= 0 && gone < GAP ? THREE.MathUtils.clamp(much, was.much - gone / LETS_GO, was.much + gone / TAKES) : much;
    lay.set(hand, { much: now, time });
    return now;
  }

  /** A hand goes as far as the pose's; one that is far from its rest is where the pose has it (on the ground, against another hand), and one on the board lies on it just there. */
  function fist(name: string, time: number): void {
    const it = now.get(name), r = rest.get(name), board = now.get("board"), theirBoard = theirNow.get("board");
    if (!it || !r) return;
    const went = wentOf(name), there = theirNow.get(name)!.at;
    it.at.copy(r.at).add(went).lerp(there, smooth((went.length() / tall - 0.2) / 0.3));
    if (!board || !theirBoard) return;
    const from = there.clone().sub(theirBoard.at), lies = from.clone().add(board.at), arm = now.get(name.replace("fist", "sleeve"))!.at.clone().sub(lies).normalize();
    // It is its palm that comes to the edge it takes, not its wrist: an arm does not go through the wood.
    lies.addScaledVector(arm, holds(name) * PALM * (palmOf.get(name)?.knuckles ?? 0));
    it.at.lerp(lies, smooth(stays(name, Math.max(holds(name), 1 - smooth((from.length() / tall - 0.34) / 0.12)), time)));
  }

  /** How far she has gone down for a hand and for a foot, and when. */
  const down = { hand: new THREE.Vector3(), foot: new THREE.Vector3(), board: new THREE.Vector3(), time: Number.NEGATIVE_INFINITY };
  /** What a hand is short of the board by, she goes down: not in a handplant, where she stands on the other one. She goes there and comes up again as a body does, not from one picture to the next. */
  function goesDown(upright: number, time: number): void {
    const gone = time - down.time, share = gone >= 0 && gone < GAP ? 1 - Math.exp(-SINKS * gone) : 1;
    down.time = time;
    const to = new THREE.Vector3();
    for (const { c, a, long: [upper, lower], arm } of limbs) {
      const held = arm ? holds(c) : 0;
      if (held === 0) continue;
      const way = now.get(c)!.at.clone().sub(now.get(a)!.at), far = way.length(), short = far - (upper + lower) * 0.97;
      if (short > 0) to.addScaledVector(way, (held * short) / far);
    }
    to.clampLength(0, 0.2 * tall);
    down.board.lerp(to.clone().multiplyScalar(-smooth(-upright * 1.4)), share);
    lowers(down.hand.lerp(to.multiplyScalar(smooth(upright * 1.4)), share), 0.8);
    // Upside down on her other hand she cannot go to it: there the board comes to the hand, and her feet come with the board.
    for (const name of ["board", "shoe-1", "shoe1"]) now.get(name)?.at.add(down.board);
    for (const { c, arm } of limbs) if (arm) now.get(c)!.at.addScaledVector(down.board, smooth(holds(c)));
    to.set(0, 0, 0);
    // And for a foot that stands on the board where her leg is too short.
    for (const { c, a, long: [upper, lower], arm } of limbs) {
      if (arm) continue;
      const way = now.get(c)!.at.clone().sub(now.get(a)!.at), far = way.length(), short = far - (upper + lower) * REACH;
      if (short > 0) to.addScaledVector(way, ((1 - looseOf(c)) * short) / far);
    }
    lowers(down.foot.lerp(to.clampLength(0, 0.2 * tall), share), 1);
  }
  /** Whatever the pose is, her trunk, her head and what she has on her back lie on the ground and not in it. */
  const solid = cornersOn(["body", "crown", "hips"], ASKED);
  function lies(): void {
    const low = lowest(solid);
    if (low < ground) lowers(new THREE.Vector3(0, ground - low, 0), 1);
  }
  /** Upside down she stands on a hand: the ground is under its fingers and not over them. */
  const palms = cornersOn(["fist-1", "fist1", ...fingers.map(({ name }) => name)], ASKED);
  function onHands(upright: number): void {
    const up = Math.max(0, ground - lowest(palms)) * smooth(-upright * 1.4);
    if (up > 0) for (const { at } of now.values()) at.y += up;
  }
  /** All of her but her feet and hands goes by so much, her seat by a `share` of it. */
  function lowers(by: THREE.Vector3, share: number): void {
    for (const name of ["body", "crown", "sleeve-1", "sleeve1"]) now.get(name)?.at.add(by);
    for (const name of ["hips", "leg-1", "leg1"]) now.get(name)?.at.addScaledVector(by, share);
  }

  /** Bends a limb so that its ends are met, its middle joint out to where the file has it, or, the further it goes, the pose. `whole`: how all of her is turned. */
  function bend(limb: Limb, whole: THREE.Quaternion, time: number): void {
    const { a, b, c, arm, long: [upper, lower] } = limb, from = now.get(a)!, middle = now.get(b)!, to = now.get(c)!;
    const way = to.at.clone().sub(from.at), far = Math.max(1e-6, way.length()), along = way.divideScalar(far), most = (upper + lower) * REACH;
    const gives = far > most ? Math.min(arm ? GIVES.arm : GIVES.leg, far / most) : 1, [l1, l2] = [upper * gives, lower * gives], end = Math.min(far, most * gives);
    if (far > end) to.at.copy(from.at).addScaledVector(along, end);
    const up = THREE.MathUtils.clamp((end * end + l1 * l1 - l2 * l2) / (2 * end), -l1, l1), out = Math.sqrt(Math.max(0, l1 * l1 - up * up));
    const level = (v: THREE.Vector3): THREE.Vector3 => v.addScaledVector(along, -v.dot(along)).normalize();
    // The turn of her whole body comes first: reckoned from upright, a limb that points the other way could turn any way round, and jumps.
    const was = limb.along.clone().applyQuaternion(whole), facing = was.dot(along);
    const aside = limb.aside.clone().applyQuaternion(whole).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(was, along));
    if (arm) aside.applyQuaternion(part(turnOf("body"), 0.5));
    level(aside);
    const [p, q, r] = [a, b, c].map((n) => theirNow.get(n)!.at) as [THREE.Vector3, THREE.Vector3, THREE.Vector3], line = r.clone().sub(p).normalize(), theirs = q.clone().sub(p);
    theirs.addScaledVector(line, -theirs.dot(line)).applyQuaternion(whole);
    const share = Math.max(0.75 * smooth(r.distanceTo(theirRest.get(c)!.at) / (0.22 * tall)), smooth((-0.1 - facing) / 0.55));
    if (theirs.length() > 0.01 * tall && share > 0) level(aside.multiplyScalar(1 - share).addScaledVector(theirs.normalize(), share));
    if (arm && out > 0.01 * tall) bent.clear(a, { from: from.at, along, up, out, hand: to.at }, aside, time);
    middle.at.copy(from.at).addScaledVector(along, up).addScaledVector(aside, out);
    const turns = (name: string, was: THREE.Vector3, one: THREE.Vector3, other: THREE.Vector3): void => void now.get(name)!.turn.copy(rest.get(name)!.turn).premultiply(whole).premultiply(new THREE.Quaternion().setFromUnitVectors(was.clone().applyQuaternion(whole), other.clone().sub(one).normalize()));
    turns(a, limb.ways[0], from.at, middle.at);
    turns(b, limb.ways[1], middle.at, to.at);
    // A hand goes on the way its arm points.
    if (arm) to.turn.copy(rest.get(c)!.turn).premultiply(since(rest.get(b)!, middle));
    long.set(a, gives).set(b, gives);
  }

  /** How far a hand is closed: on the board, or as the pose has it (a fist is drawn shorter than it is wide, a flat hand longer); a free one goes loose as soon as it is off its rest, where it is spread. */
  function closed(hand: string): number {
    const { x, y } = theirs.get(hand)!.scale, shut = 1 - y / x;
    return (1 - (planted.get(hand) ?? 0)) * Math.max(holds(hand), FISTED * Math.min(1, shut / FIST), RELAXED * smooth(wentOf(hand).length() / (FLUNG * tall)) * (1 - smooth(-shut / FLAT)));
  }
  function closes(): void {
    for (const { name, on, most, about, hand } of fingers) {
      const it = now.get(name)!, r = rest.get(name)!, over = now.get(on)!, by = since(rest.get(on)!, over);
      it.at.copy(r.at).sub(rest.get(on)!.at).applyQuaternion(by).add(over.at);
      it.turn.copy(r.turn).premultiply(by).premultiply(new THREE.Quaternion().setFromAxisAngle(about.clone().applyQuaternion(by).normalize(), most * closed(hand)));
    }
  }

  return (time) => {
    for (const [name, joint] of theirs) theirNow.set(name, placed(joint));
    trunk(spine());
    const board = now.get("board");
    if (board && theirs.has("board")) {
      board.at.copy(rest.get("board")!.at).add(wentOf("board"));
      board.turn.copy(rest.get("board")!.turn).premultiply(turnOf("board"));
    }
    for (const side of SIDES) {
      shoe(`shoe${side}`);
      fist(`fist${side}`, time);
    }
    const whole = stance.quaternion.clone().multiply(stood.turn.clone().invert());
    const upright = UP.clone().applyQuaternion(whole).y;
    goesDown(upright, time);
    for (const { at, turn } of now.values()) {
      at.sub(stood.at).applyQuaternion(whole).add(stance.position);
      turn.premultiply(whole);
    }
    lies();
    // Her legs before her arms, which go round them.
    for (const limb of limbs) bend(limb, whole, time);
    plants(whole, upright);
    closes();
    onHands(upright);
    cloth(time);
    for (const { name, corners } of hung) now.get(name)!.at.y += Math.max(0, ground - lowest(corners));
    for (const [name, bone] of bones) {
      const { at, turn } = now.get(name)!;
      bone.position.copy(at).applyMatrix4(intoModel);
      bone.quaternion.copy(turn).premultiply(back);
      bone.scale.set(1, long.get(name) ?? 1, 1);
    }
    for (const mesh of unseen) mesh.visible = false;
  };
}

/** The same for one that stands on the stage. */
export function follow(driver: Cast, figure: Figure, as: Follows): Cast {
  driver.animate(0, 0, 0, null, null);
  const pose = embody(driver.root, figure, as);
  pose(0);
  return {
    ...driver,
    animate(...told) {
      const went = driver.animate(...told);
      pose(told[0]);
      return went;
    },
  };
}

type Corner = { readonly bone: string; readonly at: THREE.Vector3 };
/** About so many corners of a figure that hang on these bones most, as they rest in its file. */
function cornersOf({ scene }: Figure, on: readonly string[], most: number): readonly Corner[] {
  scene.updateMatrixWorld(true);
  const into = scene.matrixWorld.clone().invert(), all = meshesOf(scene).flatMap((mesh) => Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => ({ mesh, i })).filter(({ i }) => on.includes(holderOf(mesh, i)))), every = Math.max(1, Math.floor(all.length / most));
  return all.filter((_, k) => k % every === 0).map(({ mesh, i }) => ({ bone: holderOf(mesh, i), at: cornerOf(mesh, i, new THREE.Vector3()).applyMatrix4(into) }));
}

/** Which way a trunk points, from its hips to its head. */
const trunkAt = (all: ReadonlyMap<string, Stands>): THREE.Vector3 => all.get("crown")!.at.clone().sub(all.get("body")!.at).normalize();

/** A limb of two parts as its file has it: its joints' names, how long each part is and which way it goes, the way from its first joint to its last, and the way its middle one stands out of that. */
type Limb = { readonly a: string; readonly b: string; readonly c: string; readonly arm: boolean; readonly long: readonly [number, number]; readonly ways: readonly [THREE.Vector3, THREE.Vector3]; readonly along: THREE.Vector3; readonly aside: THREE.Vector3 };
function limbOf([a, b, c]: readonly [string, string, string], rest: ReadonlyMap<string, Stands>): Limb {
  const [p, q, r] = [a, b, c].map((n) => rest.get(n)!.at) as [THREE.Vector3, THREE.Vector3, THREE.Vector3], arm = c.startsWith("fist");
  const along = r.clone().sub(p), long = along.length(), aside = q.clone().sub(p);
  along.divideScalar(long);
  aside.addScaledVector(along, -aside.dot(along));
  // One that is made nearly straight still has to know where it bends: a knee to the front, an elbow down and back.
  const usual = arm ? new THREE.Vector3(0.5, -1, -0.2) : new THREE.Vector3(-1, 0.1, 0.55);
  usual.addScaledVector(along, -usual.dot(along)).normalize();
  return { a, b, c, arm, long: [p.distanceTo(q), q.distanceTo(r)], ways: [q.clone().sub(p).normalize(), r.clone().sub(q).normalize()], along, aside: aside.addScaledVector(usual, 0.06 * long).normalize() };
}

/** How low and how high the drawn one stands, but for what it stands on. */
function heightOf(meshes: readonly THREE.Mesh[], place: THREE.Object3D): { readonly low: number; readonly high: number } {
  const into = place.matrixWorld.clone().invert(), at = new THREE.Vector3();
  let low = Number.POSITIVE_INFINITY, high = Number.NEGATIVE_INFINITY;
  for (const mesh of meshes) {
    const shape = (mesh.geometry as THREE.BufferGeometry).getAttribute("position"), board = onBoard(mesh);
    for (let i = 0; i < shape.count; i++) {
      const { y } = at.fromBufferAttribute(shape, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(into);
      low = Math.min(low, y);
      if (!board) high = Math.max(high, y);
    }
  }
  return { low, high };
}
