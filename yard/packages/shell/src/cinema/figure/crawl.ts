// A long low body of rings on many feet (joints.ts `crawlIn`): how it breathes and grinds what it holds in its teeth, runs,
// rears up and throws itself at whom it bites, bunches up from a blow, and rolls on to its back with its legs limp. It has no
// joint of a man's, so nothing of strike.ts, limbs.ts or legs.ts is in it: only what the stage tells of it (Cast.animate).
//
// Its joints, side by side in its file: `crown` (skull and upper teeth), `ring2` … (one to each plate behind it), `weapon`
// (the lower jaw), `stone` (what is in its teeth), `foot0`, `foot1` … (even ones on the side to the one who plays, from the
// front back), `feel-1`, `feeltip-1`, `feel1`, `feeltip1`, and `body` and `hips` in the middle. Lengths are its own height.

import * as THREE from "three";
import type { Told } from "../../stage/director.ts";
import type { Cast } from "../scene.tsx";
import { SEEN } from "./blows.ts";
import type { Stands } from "./cast.ts";
import { LYING_LIT, copyOf } from "./copy.ts";
import { FALLS } from "./falls.ts";
import { hanging } from "./hangs.ts";
import type { Figure } from "./read.ts";
import { cornerOf, settle } from "./read.ts";
import { GOES } from "./steps.ts";

type Spot = { readonly at: THREE.Vector3; readonly turn: THREE.Quaternion };
type Joint = { readonly bone: THREE.Object3D; readonly rest: Spot; readonly now: Spot; /** Where its far end is, from it. */ readonly tip: THREE.Vector3 };

const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (x: number): number => THREE.MathUtils.smoothstep(x, 0, 1);
const mix = THREE.MathUtils.lerp, RAD = Math.PI / 180, TURN = Math.PI * 2, sin = Math.sin;
const Y = new THREE.Vector3(0, 1, 0);
const about = (axis: THREE.Vector3, angle: number): THREE.Quaternion => new THREE.Quaternion().setFromAxisAngle(axis, angle);
/** A number of 0 to 1 that is this one's `i`th. */
const chance = (own: number, i: number): number => {
  const x = sin(own * 531.7 + i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/** Its way: how far it goes while each foot steps once, the share of that a foot stands, and how high it is lifted. What it goes while a foot stands, the foot goes back under it: it holds the ground. */
const GO = { stride: 0.64, stands: 0.5, up: 0.12 } as const;
/** Drawn back its head goes up so far, degrees; and as it throws itself at her its front half goes up in one line so steeply, its head level again. */
const REARS = 52, CLIMBS = 44;
/** How far it throws itself, and how high its mouth comes for whoever stands as high as it does (`Told.swing.rises`), and at the most. */
const LUNGES = 0.42, LEAPS = { over: 0.18, most: 1.25 } as const;
/**
 * How one after another of them stands: how far its front is up off the ground (a share of drawn back), how far its head is
 * turned to one side and laid over, degrees, and how far its jaw hangs. Each looks about from there, now here, now there.
 */
const STANDS = [
  { up: 0.03, aside: -5, over: 0, open: 0 },
  { up: 0.3, aside: 15, over: 5, open: 7 },
  { up: 0.12, aside: -14, over: -9, open: 2 },
  { up: 0.19, aside: 5, over: 9, open: 12 },
  { up: 0, aside: 21, over: -4, open: 0 },
] as const;
const LOOKS = { aside: 10, up: 0.13, over: 6, turns: 0.45 } as const;
/** How wide its jaw goes for a bite, degrees, for the next of several, and as it calls. */
const GAPES = { bite: 38, again: 26, call: 46 } as const;
/**
 * Its own way in (game.ts `OwnMove`): up out of a hole behind its place, over the lip of it and down on to its feet there.
 * From how far up the picture and how far back, in its heights, how big it is there, and how far its legs run on the way.
 */
export const SURFACES = "surfaces";
/** And its way out, where the ground is taken from under it: tail first back into that hole, its feet still running, and down in it (`down`, in its heights). */
export const SINKS = "sinks";
const HOLE = { up: 0.3, back: 0.9, big: 0.5, runs: 1.3, down: 0.6 } as const;
/**
 * How much of the swelling (cast.ts `Stands.swells`) each of its rings has, by how far back it is, 0 to 1: none in its head, most before its tail.
 * It grows evenly and its rings stand closer than they grew (`PACKED`), so no plate stands far off the one before it: the hide under them is not painted.
 */
const SWOLLEN = (s: number): number => smooth(s / 0.75) * (1 - 0.5 * smooth((s - 0.8) / 0.2)), PACKED = 0.82;
/** It eats of the place it stands in (game.ts `OwnMove`): its front goes up over what it takes, comes down on it, and its jaw works so many times. */
export const EATS = "eats";
const MEAL = { up: 0.8, taken: 0.32, gape: 40, chews: 3, chew: 26 } as const;
/** How long it goes on calling once it is home, s. */
const CALLS_ON = 0.4;
/**
 * How much of the light behind it is on it as it stands. Its plates stand open like shutters to that side as it rears, throws itself
 * at her or bunches up, and the lamps there throw no shadow: all in between them would be as bright rose as that lamp is, so then it is left
 * the least of it, as one that lies is (`LYING_LIT`).
 */
const STANDING_LIT = 0.6;
/**
 * How each leg lies once it is dead, in the order of its feet, degrees: how far in over the belly (minus: out over its edge), how far
 * forward (minus: back), and how much further its foot is bent. No two alike. And how high over its foot a leg grows out of it.
 */
const LIMP = [
  [14, 22, 66],
  [18, -36, 30],
  [-14, -40, -34],
  [24, 10, 52],
  [22, -18, 56],
  [6, 14, 60],
  [-10, -50, 34],
  [-12, 20, -28],
  [18, -6, 78],
  [26, -34, 26],
] as const;
const HIP = 0.19;
/** As long as it lies there, ms. */
const LIES_MS = 1e4;

/** `n`: the how-manieth of its kind it is; `own`: its own number, 0 to 1; `size`: a length of its file on the stage; `front`: how it is turned there, degrees. */
export function crawler(figure: Figure, as: Stands, { n, own, size: built, front }: { readonly n: number; readonly own: number; readonly size: number; readonly front: number }): Cast {
  let size = built;
  const toward = as.turn <= 0 ? -1 : 1, behind = { value: 1 }, model = copyOf(figure, as, behind), root = new THREE.Group(), round = new THREE.Group();
  root.add(round);
  round.add(model);
  round.scale.setScalar(size);
  model.position.y = -figure.low;
  round.position.y = as.ground;
  const stands = THREE.MathUtils.degToRad(front);
  round.rotation.y = stands;
  // Poses are thought in the stage's own ways (x to the right, z to the one who plays), from the ground under its middle, in its heights.
  const tall = figure.tall, turned = about(Y, stands), back = turned.clone().invert();
  const joints = new Map<string, Joint>();
  model.traverse((bone) => {
    const { joint, tip } = bone.userData as { readonly joint?: unknown; readonly tip?: readonly [number, number, number] };
    if (typeof joint !== "string" || joint === "stance" || joint.startsWith("hang")) return;
    const spot = (): Spot => ({ at: bone.position.clone().setY(bone.position.y - figure.low).divideScalar(tall).applyQuaternion(turned), turn: bone.quaternion.clone().premultiply(turned) });
    joints.set(joint, { bone, rest: spot(), now: spot(), tip: new THREE.Vector3(...(tip ?? [0, 0, 0])).divideScalar(tall).applyQuaternion(turned) });
  });
  const at = (name: string): Joint => joints.get(name)!;
  const numbered = (kind: RegExp): string[] => [...joints.keys()].filter((name) => kind.test(name)).sort((a, b) => Number(/\d+$/.exec(a)![0]) - Number(/\d+$/.exec(b)![0]));
  const rings = ["crown", ...numbered(/^ring\d+$/)].map(at), feet = numbered(/^foot\d+$/).map(at), N = rings.length;
  const jaw = at("weapon"), stone = joints.get("stone"), feelers = ["-1", "1"].flatMap((side) => (joints.has(`feel${side}`) && joints.has(`feeltip${side}`) ? [{ base: at(`feel${side}`), end: at(`feeltip${side}`), late: side === "1" ? 2.1 : 0 }] : []));
  /** The way it lies along, to its head; the level line across it, about which it bends up; and to the side of it that is seen. */
  const ahead = rings[0]!.rest.at.clone().sub(rings.at(-1)!.rest.at).setY(0).normalize(), bends = ahead.clone().cross(Y).normalize(), near = bends.clone().multiplyScalar(bends.z < 0 ? -1 : 1);
  /** Which way about `ahead` a leg on the near side goes in under it: 1 against it, -1 with it. */
  const inside = ahead.clone().cross(Y).dot(near) > 0 ? -1 : 1;
  const along = (p: THREE.Vector3): number => p.clone().sub(rings[0]!.rest.at).dot(ahead);
  /** The ring that stays where it is as its front goes up; the one over each foot; and each foot's own side of the middle. */
  const keeps = Math.min(N - 1, figure.crawl!.root - 1);
  const over = feet.map(({ rest }) => rings.reduce((best, ring, k) => (k > 0 && Math.abs(along(ring.rest.at) - along(rest.at)) < Math.abs(along(rings[best]!.rest.at) - along(rest.at)) ? k : best), 1));
  // One that has eaten its fill: its rear rings and what is under them stand out as far as `swells` says, each its own part of that, and push
  // the others apart; its feet stay on the ground, further out and thicker.
  if (as.swells !== undefined) {
    const was = rings.map(({ rest }) => rest.at.clone()), by = rings.map((_, k) => 1 + (as.swells! - 1) * SWOLLEN(k / (N - 1)));
    for (let k = 1; k < N; k++) {
      const gap = was[k]!.clone().sub(was[k - 1]!).multiplyScalar(PACKED * (by[k - 1]! + by[k]!) / 2);
      rings[k]!.rest.at.copy(rings[k - 1]!.rest.at).add(gap).setY(was[k]!.y * by[k]!);
    }
    const moved = rings[0]!.rest.at.clone().add(rings.at(-1)!.rest.at).sub(was[0]!).sub(was.at(-1)!).setY(0).divideScalar(2);
    const carries = (joint: Joint, k: number, wide: number, high: number): void => {
      const from = joint.rest.at.clone().sub(was[k]!), out = from.dot(near);
      joint.rest.at.copy(rings[k]!.rest.at).add(from.addScaledVector(near, out * (wide - 1)).setY(0)).setY((joint.rest.at.y) * high);
      joint.bone.scale.multiplyScalar(high);
    };
    feet.forEach((foot, i) => {
      const k = over[i]!, y = foot.rest.at.y;
      carries(foot, k, by[k]!, 1 + (by[k]! - 1) * 0.55);
      foot.rest.at.y = y * (1 + (by[k]! - 1) * 0.55);
    });
    for (const [name, k] of [["body", keeps - 1], ["hips", keeps]] as const) if (joints.has(name)) carries(at(name), k, by[k]!, by[k]!);
    rings.forEach(({ bone }, k) => bone.scale.multiplyScalar(by[k]!));
    for (const { rest } of joints.values()) rest.at.sub(moved);
  }
  const hangs = hanging(model, round, figure.hangs), under = new THREE.Vector3();
  const bearing = STANDS[n % STANDS.length]!;
  /** The `k`th place it looks to. */
  const looksTo = (k: number): readonly [aside: number, up: number, over: number] => [LOOKS.aside * (2 * chance(own, 3 * k + 90) - 1), LOOKS.up * chance(own, 3 * k + 91), LOOKS.over * (2 * chance(own, 3 * k + 92) - 1)];
  const pace = (as.swells === undefined ? 1 : 0.6) * (0.88 + 0.24 * chance(own, 1)), late = own * TURN;

  const P = rings.map(() => new THREE.Vector3()), R = rings.map(() => new THREE.Quaternion());
  /** Where something at rest at `p` is, that ring `k` has taken with it. */
  const carried = (k: number, p: THREE.Vector3): THREE.Vector3 => p.clone().sub(rings[k]!.rest.at).applyQuaternion(R[k]!).add(P[k]!);
  const puts = ({ rest, now }: Joint, p: THREE.Vector3, by: THREE.Quaternion): void => {
    now.at.copy(p);
    now.turn.copy(rest.turn).premultiply(by);
  };

  /** What it is doing: each 0 to 1, but for its way (`gone` of `all`, in its heights), how high whom it bites stands, and the time. */
  type Does = { readonly time: number; readonly way: { readonly gone: number; readonly all: number; readonly dir: 1 | -1 } | null; readonly rears: number; readonly throws: number; readonly gapes: number; readonly worries: number; readonly calls: number; readonly rises: number; readonly hurt: number; readonly rolls: number; readonly shuts: number; readonly drops: number; readonly down: boolean };
  const STILL: Does = { time: 0, way: null, rears: 0, throws: 0, gapes: 0, worries: 0, calls: 0, rises: 0, hurt: 0, rolls: 0, shuts: 0, drops: 0, down: false };

  function pose(does: Does): void {
    const { time, way, throws, calls, hurt, shuts, down } = does, t = time * pace, live = down ? 0 : 1, rears = Math.max(does.rears, calls);
    // ---- its way: a wave goes through the rings, each foot a step behind the one before it
    const on = way === null ? 0 : live * smooth(way.gone / 0.12) * smooth((way.all - way.gone) / 0.12), beat = way === null ? 0 : (way.dir * way.gone * TURN) / GO.stride + late;
    const breath = live * (1 - on) * (1 - hurt) * (1 - rears) * (1 - throws);
    // Now and then it starts, all along itself: no two at once.
    const twitch = ((): number => {
      const every = 3.1 + 2.3 * own, k = Math.floor(t / every + own), since = (t / every + own - k) * every - every * 0.6 * chance(own, k + 3);
      return time === 0 || since < 0 || since > 0.42 ? 0 : breath * sin((since / 0.42) * Math.PI) * sin(since * 46);
    })();
    // It looks here for a while, and then there, all at once.
    const every = 2.6 + 2.2 * chance(own, 5), place = t / every + own * 3, from_ = looksTo(Math.floor(place) - 1), to_ = looksTo(Math.floor(place)), gone = smooth(((place - Math.floor(place)) * every) / LOOKS.turns);
    const [aside_, up_, over_] = [bearing.aside, bearing.up, bearing.over].map((b, i) => breath * (b + mix(from_[i]!, to_[i]!, gone))) as [number, number, number];
    // ---- how each ring is turned, from the front back
    for (let k = 0; k < N; k++) {
      const s = k / (N - 1), lift = Math.pow(clamp(1 - k / keeps), 1.25);
      // Drawn back it stands up like a snake, its head highest. As it strikes its front half goes up and out in one line, steepest in its shoulders.
      let pitch = REARS * RAD * (rears + up_) * lift + throws * (1 - rears) * CLIMBS * RAD * (k === 0 ? 0.5 : k <= keeps ? smooth(1.32 * (1 - (k - 1) / keeps) + 0.12) : 0.25);
      pitch += hurt * (k === 0 ? 0.42 : 0.24 * (1 - s) ** 2 - 0.2 * s * s);
      pitch += 0.06 * on * sin(beat - k * 0.85 + 1) + breath * (0.018 * sin(t * 1.9 - k * 0.55 + late) + (k === 0 ? 0.026 * sin(t * 0.83 + late) : 0)) + 0.03 * twitch * (1 - s) + calls * 0.05 * sin(t * 34 - k * 0.9) * (1 - s);
      // On its back it shuts itself up: head and tail come in over the belly.
      pitch -= shuts * (0.5 - s) * 1.15;
      const yaw = breath * 0.05 * (1 - s) * sin(t * 0.61 + late) + 0.05 * on * sin(beat * 0.5 - k * 0.6) + does.worries * 0.12 * (1 - s) ** 2 + 0.05 * twitch * (1 - s) ** 2 + aside_ * RAD * (1 - s) ** 1.4;
      R[k]!.copy(about(Y, yaw)).multiply(about(bends, pitch)).multiply(about(ahead, over_ * RAD * (1 - s) ** 2));
    }
    // ---- where each is, one after another out from the one that stays; it draws itself together for a blow and stretches in it
    P[keeps]!.copy(rings[keeps]!.rest.at);
    const close = 1 - 0.16 * hurt - 0.1 * rears - 0.06 * shuts;
    const next = (from: number, to: number): void => {
      const way_ = rings[to]!.rest.at.clone().sub(rings[from]!.rest.at), far = way_.dot(ahead);
      way_.addScaledVector(ahead, far * ((to < from ? 1 + 0.1 * throws : 1) * close - 1));
      P[to]!.copy(way_.applyQuaternion(R[from]!.clone().slerp(R[to]!, 0.5)).add(P[from]!));
    };
    for (let k = keeps - 1; k >= 0; k--) next(k + 1, k);
    for (let k = keeps + 1; k < N; k++) next(k - 1, k);
    const goes = toward * (LUNGES * throws - 0.1 * rears * (1 - throws) - 0.06 * hurt);
    rings.forEach((_, k) => {
      const s = k / (N - 1);
      P[k]!.x += goes;
      P[k]!.y += 0.03 * on * sin(beat - k * 0.85) + breath * 0.007 * sin(t * 1.9 - k * 0.55 - 1 + late) + hurt * 0.09 * sin(Math.PI * Math.min(1, s * 1.15)) + 0.014 * Math.abs(twitch);
    });
    // ---- thrown at her: all of it leaves the ground for as much as its mouth is still under her
    const mouth = carried(0, jaw.rest.at.clone().add(jaw.tip)), wants = Math.min(LEAPS.most, does.rises + LEAPS.over), jumps = throws * Math.max(0, wants - mouth.y) * (does.rises > 0 ? 1 : 0) + 0.22 * hurt * sin(Math.PI * clamp(hurt * 0.8));
    if (jumps > 0) for (const p of P) p.y += jumps;
    // ---- over on to its back, about the line it lies along
    const rho = does.rolls * 173 * RAD, rolled = about(ahead, -rho * Math.sign(near.dot(bends)) * 1);
    if (rho > 0) {
      const middle = P[keeps]!.clone();
      for (let k = 0; k < N; k++) {
        P[k]!.sub(middle).applyQuaternion(rolled).add(middle);
        R[k]!.premultiply(rolled);
      }
    }
    rings.forEach((ring, k) => puts(ring, P[k]!, R[k]!));
    for (const [name, k] of [["body", keeps - 1], ["hips", keeps]] as const) if (joints.has(name)) puts(at(name), carried(k, at(name).rest.at), R[k]!);
    // ---- its jaw grinds as it stands (what it holds keeps it from shutting), gapes for the bite, hangs when it is hit
    const spell = live * smooth((sin(t * 0.52 + late * 2) + 0.35) / 0.5), chews = breath * spell * (0.5 - 0.5 * Math.cos(t * 5.2)), slides = breath * spell * sin(t * 5.2 + 0.6) * 0.016;
    const gape = (does.gapes + 20 * hurt + 7 * chews + 26 * shuts + 5 * on + 5 * Math.abs(twitch) + breath * bearing.open) * RAD, jawBy = R[0]!.clone().multiply(about(bends, -gape));
    if (!down) {
      // Its chin rests on the ground: as it opens there it is the skull that goes up.
      const chin = jaw.tip.clone().applyQuaternion(jawBy).y + carried(0, jaw.rest.at).y, deep = jaw.rest.at.y + jaw.tip.y - chin;
      if (deep > 0) for (let k = 0; k < Math.min(4, N); k++) {
        P[k]!.y += deep * (1 - k / 4);
        puts(rings[k]!, P[k]!, R[k]!);
      }
    }
    const jawAt = carried(0, jaw.rest.at).addScaledVector(near, slides);
    puts(jaw, jawAt, jawBy);
    dropped = does.drops;
    if (stone !== undefined) {
      const from = stone.rest.at.clone().sub(jaw.rest.at).applyQuaternion(jawBy).add(jawAt), by = jawBy.clone().multiply(about(bends, gape * 0.35 + breath * 0.05 * sin(t * 5.2)));
      // What it held drops out of a mouth that lies open, before it, and rolls over once.
      if (does.drops > 0) {
        const u = does.drops, lies = stone.rest.at;
        from.set(lies.x + toward * 0.22 * u, Math.max(0.09, lies.y + 0.5 * u - 1.1 * u * u), lies.z + 0.18 * u);
        by.copy(about(new THREE.Vector3(0, 0, 1), -toward * 2.75 * smooth(u * 1.3)));
      }
      puts(stone, from, by);
    }
    // ---- its feelers lie on the ground and go over it to and fro; what is flung or lifted takes them along
    for (const { base, end, late: after } of feelers) {
      // The one on the side that is seen hangs as its head goes up: raised, it would lie across the open mouth.
      const seen = base.rest.at.clone().sub(rings[0]!.rest.at).dot(near) > 0;
      const from = carried(0, base.rest.at).lerp(base.rest.at.clone().sub(jaw.rest.at).applyQuaternion(jawBy).add(jawAt), 0.5), loose = live * (1 - 0.5 * on);
      const sweeps = (behind: number): number => sin(t * 0.93 + after + late - behind), flung = 0.55 * hurt + rears * (seen ? -0.9 : 0.35) - 0.1 * throws - 0.3 * shuts + 0.1 * on + calls * 0.25 * sin(t * 30 + after);
      const one = about(Y, loose * 0.16 * sweeps(0)).multiply(R[0]!.clone().slerp(new THREE.Quaternion(), down ? 0 : 0.7 * (1 - throws))).multiply(about(bends, flung * 0.55));
      const two = about(Y, loose * 0.27 * sweeps(0.9) + 0.2 * does.worries).multiply(one).multiply(about(bends, flung * 0.5));
      const knee = end.rest.at.clone().sub(base.rest.at).applyQuaternion(one).add(from);
      if (!down) knee.y = Math.max(knee.y, 0.02);
      puts(base, from, one);
      puts(end, knee, two);
    }
    // ---- its feet
    feet.forEach((foot, i) => {
      const k = over[i]!, far = i % 2, pair = i >> 1, { rest } = foot, held = carried(k, rest.at), stands_ = rest.at.clone(), by = new THREE.Quaternion();
      if (down) {
        // In the air they still run for a moment. Then each goes limp, one after another: over from where it grows out, and bent once more at its foot.
        const [over_, back_, bent] = LIMP[i % LIMP.length]!, u = smooth(clamp(shuts * 1.5 - 0.35 * chance(own, i + 20))), runs = does.rolls * (1 - u) * 0.42 * sin(does.rolls * 19 - pair * 1.3 + far * Math.PI);
        const inward = ahead.clone().multiplyScalar(inside * (far ? 1 : -1)), lean = about(bends, back_ * RAD * u + runs).multiply(about(inward, over_ * RAD * u)), grows = rest.at.clone().addScaledVector(Y, HIP * foot.bone.scale.y);
        puts(foot, carried(k, rest.at.clone().sub(grows).applyQuaternion(lean).add(grows)), R[k]!.clone().multiply(lean).multiply(about(inward, bent * RAD * u)));
        return;
      }
      // Along the ground: back under it while it stands, as fast as it goes itself; up and forward while it swings. Those of a side run one after another, the other side half a step off.
      const phase = (((beat / TURN - pair * 0.24 - far * 0.5) % 1) + 1) % 1, swings = phase > GO.stands, u = swings ? (phase - GO.stands) / (1 - GO.stands) : phase / GO.stands, long = GO.stride * GO.stands;
      stands_.x += toward * on * long * (swings ? smooth(u) - 0.5 : 0.5 - u);
      stands_.y += on * (swings ? GO.up * sin(Math.PI * u) : 0);
      // As it stands, one or another is lifted and set down again.
      const every = 1.7 + 1.9 * chance(own, i + 60), turn = t / every + chance(own, i + 80), since = (turn - Math.floor(turn)) * every;
      if (since < 0.22 && chance(own, Math.floor(turn) + i * 7) > 0.55) stands_.y += breath * 0.055 * sin((since / 0.22) * Math.PI);
      stands_.x += goes * 0.45;
      // One whose ring is lifted further than it reaches comes off the ground with it and is drawn in.
      const off = smooth((held.y - rest.at.y - 0.06) / 0.14);
      held.addScaledVector(ahead, -0.05 * rears).y += 0.03;
      stands_.lerp(held, off);
      puts(foot, stands_, by.slerp(R[k]!, off * 0.85));
    });
  }

  /** How far what it held is out of its mouth and on the floor, 0 to 1. */
  let dropped = 0;
  /** Onto its bones. `lies`: the points of it by which it lies on the floor; none for one that stands on its feet. */
  function draw(lies: readonly { readonly mesh: THREE.Mesh; readonly at: number }[] | null): void {
    for (const { bone, now } of joints.values()) {
      bone.position.copy(now.at).applyQuaternion(back).multiplyScalar(tall).setY(bone.position.y);
      bone.position.y = now.at.y * tall + figure.low;
      bone.quaternion.copy(now.turn).premultiply(back);
    }
    round.position.y = as.ground;
    if (lies === null) return;
    settle(root);
    const inside = root.matrixWorld.clone().invert(), p = new THREE.Vector3();
    let low = Number.POSITIVE_INFINITY;
    for (const point of lies) low = Math.min(low, cornerOf(point.mesh, point.at, p).applyMatrix4(inside).y);
    round.position.y += as.ground - low;
    // What it held lies on the floor by itself, however high its own back has it.
    if (stone !== undefined) stone.bone.position.y -= (dropped * (as.ground - low)) / size;
  }
  const points = figure.points.map(({ mesh, at: i, leg }) => ({ mesh: model.getObjectByName(mesh) as THREE.Mesh, at: i, leg })), plates = points.filter(({ leg }) => leg === null);

  // One that is swollen stands as high as it is to with all of that on it.
  if (as.swells !== undefined) {
    pose(STILL);
    draw(null);
    settle(root);
    const p = new THREE.Vector3(), high = plates.reduce((most, { mesh, at: i }) => Math.max(most, cornerOf(mesh, i, p).y), as.ground) - as.ground;
    size *= (figure.tall * built) / high;
    round.scale.setScalar(size);
  }

  const goes = GOES[as.goes], falls = FALLS[as.falls];
  let walked: Told["steps"] | null = null, lies = 0, called = 0, toldAt = 0;
  /** A rush ends: its feet are heard. */
  function footfalls(steps: Told["steps"] | null): void {
    const was = walked;
    walked = steps;
    if (was && (steps ? steps.at >= was.at && Math.floor(steps.at) > Math.floor(was.at) : was.of - was.at < 1)) as.foot?.(was.way !== toward, !steps);
  }
  /** How far ahead of its middle its teeth are as it bites. */
  const reach = ((): number => {
    pose({ ...STILL, throws: 1, rises: 1 });
    return Math.max(0, toward * jaw.now.at.clone().add(jaw.tip.clone().applyQuaternion(jaw.now.turn.clone().multiply(jaw.rest.turn.clone().invert()))).x) * tall * size;
  })();
  pose(STILL);
  draw(null);

  return {
    root,
    gait: goes,
    falls,
    lies: () => lies,
    strikes: true,
    answers: true,
    reach: () => reach,
    // Those on the side that is seen; on its back it has a shadow wherever a plate of it lies.
    feet: () => feet.filter((_, i) => i % 2 === 0).map(({ rest, now }) => [now.at.x * tall * size * root.scale.x, lies !== 0 ? 0 : (now.at.y - rest.at.y) * tall * size + root.position.y, 0.16 * tall * size] as const),
    plays: (name) => (name === SURFACES || name === SINKS ? "goes" : name === EATS),
    animate(time, _attack, hit, act, told) {
      const felled = told?.felled ?? null, steps = felled ? null : (told?.steps ?? null), swing = felled ? null : (told?.swing ?? null);
      footfalls(steps);
      let does: Does = { ...STILL, time };
      round.rotation.y = stands;
      const comes = act?.name === SURFACES && !felled, sinks = act?.name === SINKS && !felled, out = comes ? smooth(act.at / 0.8) : sinks ? 1 - smooth(act.at / 0.75) : 1;
      if (out < 1 || root.scale.x < 1) {
        root.position.set(0, (HOLE.up * (1 - out) - (sinks ? HOLE.down * smooth(act.at * 2 - 1) : 0)) * tall * size, -HOLE.back * (1 - out) * tall * size);
        root.scale.setScalar(mix(HOLE.big, 1, out));
      }
      if (felled) {
        const { over: rolls, close: shuts } = falls.at(Math.min(LIES_MS, felled.ms), own);
        does = { ...does, down: felled.left > 0.02, rolls: rolls * felled.left, shuts: shuts * felled.left, drops: clamp((felled.ms - 40) / 260) * felled.left, hurt: Math.max(0, 1 - felled.ms / 160) };
      } else {
        const u = swing ? clamp(swing.at * 2 - 1) : 0, left = swing ? smooth(swing.left) : 0, again = swing?.again === true;
        // It has bitten, and calls the others: up on its hind feet, so backwards on its way home, and there until whom it called comes up.
        if (swing) called = swing.with === "order" && swing.at >= 1 ? clamp((1 - swing.left) * 2.2) : 0;
        else if (steps?.way === toward || time === 0) called = 0;
        if (swing || steps) toldAt = time;
        const calls = called * (1 - smooth((time - toldAt - CALLS_ON) / 0.4));
        // From one bite to the next it stays up at her board, and only its jaw opens.
        const throws = swing ? (swing.at >= 1 ? left : again ? 1 - 0.18 * sin(Math.PI * u) : u ** 1.6) : 0, rears = swing && !again && swing.at < 1 ? (swing.at <= 0.5 ? smooth(swing.at * 2) : 1 - smooth(u * 1.4)) : 0;
        const gapes = swing === null ? 0 : swing.at >= 1 ? 0 : again ? GAPES.again * (1 - smooth((u - 0.72) / 0.28)) * smooth((1 - swing.at) * 6) : GAPES.bite * rears + GAPES.bite * (1 - rears) * (1 - smooth((u - 0.8) / 0.2));
        const { held = 0 } = swing ?? {}, worries = swing && swing.at >= 1 ? sin(held * 9 + swing.left * 14) * left : 0;
        const way = steps ? { gone: ((steps.gone ?? 0) * 1) / (tall * size), all: (steps.all ?? 0) / (tall * size), dir: steps.way === toward ? (1 as const) : (-1 as const) } : null;
        if (steps) round.rotation.y = stands * (1 + goes.turns * smooth(Math.min(steps.at, steps.of - steps.at) * 1.6) * (steps.way === toward ? 1 : 0.4));
        // Out of its hole its head comes first, high over the lip, and its feet run until it is down.
        const climbs = comes || sinks ? sin(Math.PI * clamp(act.at / 0.92)) ** 1.5 : 0, runs = comes || sinks ? { gone: HOLE.runs * (comes ? out : 1 - out), all: HOLE.runs, dir: comes ? (1 as const) : (-1 as const) } : null;
        // Its meal: up with its mouth open, down on it, and then it chews, its head going from side to side.
        const meal = act?.name === EATS ? act.at : 0, over = meal === 0 ? 0 : smooth(meal / (MEAL.taken * 0.6)) * (1 - smooth((meal - MEAL.taken * 0.6) / (MEAL.taken * 0.4))), chewing = clamp((meal - MEAL.taken) / (1 - MEAL.taken)), chews = meal === 0 ? 0 : sin(chewing * Math.PI * MEAL.chews) ** 2;
        does = { ...does, way: way ?? runs, throws, rears: Math.max(rears, 0.62 * climbs, MEAL.up * over), calls, gapes: gapes + GAPES.call * calls + 24 * climbs + MEAL.gape * over + MEAL.chew * chews, worries: worries + (meal === 0 ? 0 : 0.9 * sin(chewing * TURN) * (1 - chewing)), rises: (swing?.rises ?? 0) / (tall * size), hurt: swing || steps ? 0 : clamp(hit) ** SEEN * mix(0.55, 1.35, (told?.struck?.big ?? 0.5) ** 1.2) };
      }
      pose(does);
      behind.value = mix(STANDING_LIT, LYING_LIT, smooth(3 * Math.max(does.rolls, does.throws, does.rears, does.calls, does.hurt)));
      lies = felled ? smooth(does.rolls * 1.4) * -toward * 0.45 : 0;
      draw(!does.down || does.rolls < 0.04 ? null : does.rolls < 0.6 ? points : plates);
      hangs?.(time, root.localToWorld(under.set(0, as.ground, 0)).y);
      return [0, 0];
    },
  };
}
