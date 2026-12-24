// What the detective strikes with where it is not his fist: the thing his card's painting shows, a small solid of its own
// (public/things, made by tools/relief/things.py) in the hand of whichever body he stands in. Which card has which is
// theme data (shared/theme/poses.ts `THING_OF`); here is how he carries each, draws it back and brings it down. The
// director says when (`Rig.holds`), and standing.ts draws it.

import * as THREE from "three";
import type { ThingId } from "../shared/theme/poses.ts";
import type { Body } from "./body.ts";
import { loadThing } from "./body.ts";
import type { Strike } from "./body-file.ts";
import { JOINTS } from "./body-file.ts";

type Use = {
  /** How far up from where his forearm points it points, in radians: as he carries it, drawn back, and as it lands. */
  readonly carried: number;
  readonly wound: number;
  readonly lands: number;
  /** From his fist to its far end, in his paintings' pixels. */
  readonly reach: number;
  /** It goes to pieces on the last man it is brought down on, and these are the colours of them. */
  readonly breaks?: readonly number[];
  /** He points it at the man from where he stands, and does not go to him: only its shot moves it. */
  readonly aims?: true;
  /** He throws it from where he stands, and it is this colour as it flies. */
  readonly flies?: number;
  /** What his body does with it, in the body of his painted blow. */
  readonly strike: Strike;
};

/** Brought down over a man: his arm comes from above, and his shoulders and hips go down after it. */
const DOWN: Strike = {
  wound: { root: { y: -0.1 }, hips: { across: -16, up: 4 }, chest: { y: -0.26, z: 0.16 }, head: { y: 0.2, z: -0.1 }, upA: { z: 0.1 } },
  past: { root: { y: 0.05 }, hips: { across: 14, up: -14 }, chest: { y: 0.14, z: -0.12 }, head: { y: -0.08, z: 0.06 }, upA: { z: -0.1 }, loA: { z: -0.1 }, coatA: { z: -0.06 }, coatB: { z: -0.06 } },
};
/** Held out level, and thrown up by the shot. */
const KICKS: Strike = {
  wound: { hips: { across: -6 }, chest: { y: -0.1, z: 0.03 }, head: { y: 0.06 }, upA: { z: -0.08 } },
  past: { hips: { across: -8 }, chest: { y: -0.08, z: 0.07 }, head: { z: 0.03 }, upA: { z: 0.06 }, loA: { z: 0.2 }, coatA: { z: 0.06 }, coatB: { z: 0.06 } },
};

/** What he keeps in his coat hangs from his fist as it comes out; what he has caught up in the room he has over his shoulder. */
const COAT = -1.3;
const SHOULDER = 1.9;

export const USES: Readonly<Record<ThingId, Use>> = {
  gun: { carried: COAT, wound: 0.25, lands: -0.05, reach: 130, aims: true, strike: KICKS },
  sap: { carried: COAT, wound: 2.3, lands: -0.3, reach: 138, strike: DOWN },
  bottle: { carried: COAT, wound: 2.3, lands: -0.2, reach: 134, breaks: [0x7a2f10, 0xb8561c, 0xe9a35a], strike: DOWN },
  book: { carried: COAT, wound: 1.9, lands: 0.1, reach: 128, strike: DOWN },
  plank: { carried: SHOULDER, wound: 2.1, lands: -0.25, reach: 298, strike: DOWN },
  candlestick: { carried: SHOULDER, wound: 2.2, lands: -0.3, reach: 174, strike: DOWN },
  leg: { carried: SHOULDER, wound: 2.1, lands: -0.25, reach: 238, strike: DOWN },
  chair: { carried: SHOULDER, wound: 2.1, lands: -0.35, reach: 298, breaks: [0x683218, 0x924e26, 0xc47c42], strike: DOWN },
  cue: { carried: SHOULDER, wound: 2.1, lands: -0.1, reach: 373, aims: true, strike: KICKS },
  stick: { carried: 0.2, wound: 1.7, lands: 0, reach: 187, flies: 0xb0281f, strike: DOWN },
};

/** How he strikes with it: `out` at a man, or `down` between his feet at one along the floor, where it lies out before his fist. */
export type Struck = "out" | "down";
export const struckIn = (pose: string): Struck | null => (pose === "boot" ? "out" : pose === "low" ? "down" : null);
const LIES = 1.5;

/** How tall he is in his paintings, in their pixels. */
const TALL = 790;
/** How much further than his fist a blow with it goes, in his heights: it meets the man with its last part, not its tip. */
export const furtherBy = (thing: ThingId): number => (0.85 * USES[thing].reach) / TALL;

/** A thing in his hand this frame: `out`, 0 while it is not there yet or gone again, 1 whole. */
export type Holds = { readonly thing: ThingId; readonly out: number };

const ease = (u: number): number => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;

/**
 * How far up from his forearm it points. In the body of his blow (`since` it was cut to): it comes round with the blow; a gun
 * comes level with his arm, and is thrown up from there by its shot (`shot`). In any other: carried, or `drawn` back so far,
 * 0 to 1, or with `left` of the way home from the blow still to go.
 */
export function turnOf(thing: ThingId, m: { readonly strikes: Struck | null; readonly since: number; readonly shot: boolean; readonly drawn: number; readonly left: number }): number {
  const u = USES[thing];
  if (m.strikes === null) {
    const drawn = ease(m.drawn / 0.7);
    return u.carried + (u.wound - u.carried) * drawn + (u.lands - u.carried) * m.left * (1 - drawn);
  }
  if (m.shot) return u.lands + 0.5 * Math.exp(-7 * m.since);
  const k = ease((m.since + 0.03) / 0.08);
  const lands = m.strikes === "down" ? LIES : u.lands;
  return lands + (0.55 * u.wound - lands) * (1 - k);
}

const fists = new WeakMap<Body, THREE.Vector3>();

/** The middle of his striking fist as it is painted, from his feet. */
function fistOf(body: Body): THREE.Vector3 {
  let at = fists.get(body);
  if (at === undefined) {
    const [p, bone, weight] = (["position", "bone", "weight"] as const).map((n) => body.geometry.getAttribute(n)) as [THREE.BufferAttribute, THREE.BufferAttribute, THREE.BufferAttribute];
    const hand = JOINTS.indexOf("handA");
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) if (bone.getX(i) === hand && weight.getX(i) > 0.6) box.expandByPoint(v.fromBufferAttribute(p, i));
    at = box.isEmpty() ? body.joints[hand]!.clone() : box.getCenter(new THREE.Vector3());
    fists.set(body, at);
  }
  return at;
}

const T = new THREE.Matrix4();

/** How far behind his fist a thing lies that is still behind his coat or his back, in his painting's pixels. */
const BEHIND = 190;
/** How far round he has it there, in radians: its far end points away from us. */
const ROUND = 1.45;

/**
 * Where a thing stands that points `turn` up from his forearm, its grip in his fist: `joints` as he is posed (body.ts
 * `pose`). One that is not all `out` yet comes round from behind him, its far end last.
 */
export function inHand(body: Body, joints: readonly THREE.Matrix4[], h: Holds, turn: number, to: THREE.Matrix4): THREE.Matrix4 {
  const at = fistOf(body);
  const hid = 1 - h.out;
  return to
    .copy(joints[JOINTS.indexOf("handA")]!)
    .multiply(T.makeTranslation(at.x, at.y, at.z - BEHIND * Math.min(1, 3 * hid)))
    .multiply(T.makeRotationZ((body.points.loA ?? 0) + turn))
    .multiply(T.makeRotationY(ROUND * hid));
}

const made = new Map<ThingId, Body>();

export const thingBody = (thing: ThingId): Body | null => made.get(thing) ?? null;

let asked = false;
/** Fetches them all, behind everybody's bodies: until one has come his hand is empty. */
export function askThings(): void {
  if (asked) return;
  asked = true;
  for (const thing of Object.keys(USES) as ThingId[]) void loadThing(`things/${thing}`).then((b) => b !== null && made.set(thing, b));
}

/** Where its far end is as his blow with it lands, from his feet, in his painting's pixels: `body` is the one of the blow. */
export function endOf(body: Body, thing: ThingId, strikes: Struck): { readonly x: number; readonly up: number } {
  const at = fistOf(body);
  const to = (body.points.loA ?? 0) + (strikes === "down" ? LIES : USES[thing].lands);
  return { x: at.x + USES[thing].reach * Math.cos(to), up: at.y + USES[thing].reach * Math.sin(to) };
}
