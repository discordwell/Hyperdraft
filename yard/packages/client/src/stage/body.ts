// A person's own 3D body, made from his painting (tools/relief/bodies.py; how: cast/README.md): his parts (head, coat,
// arms, what he holds) as closed rounded solids in the painting's own pixels, with the cloth carried on where another part
// lay over it and a back in his outline's colours, hung on joints. Each painted pose has a body of its own, so every fold
// is the painter's; this file loads them, moves their joints, and carries one pose over into the next by the joints the two
// have in common. The stage's figure (standing.ts) draws them.

import * as THREE from "three";
import { ahead } from "../shared/assets/ahead.ts";
import { fileAt } from "../shared/assets/carried.ts";
import { JOINTED_FALL_MS } from "./director.ts";
import { MADE } from "./made.ts";
import { loadRelief } from "./relief.ts";

const made: ReadonlySet<string> = new Set(MADE);
const FIGHTERS: ReadonlySet<string> = new Set(MADE.filter((f) => f.startsWith("char.")).map((f) => f.split(".")[1]!));

/** Whether a person (by whose paintings he wears, catalog.ts `artIdOf`) fights as a body of his own. */
export const hasBody = (id: string): boolean => FIGHTERS.has(id);
/** Whether this one painting has a body: all that someone who only stands by or waits is asked. */
export const isMade = (file: string): boolean => made.has(file);

/** A painting people stand in: a fighter's rest, or the one painting of someone who stands by (`person.<id>`). */
const isRest = (file: string): boolean => file.endsWith(".idle") || file.startsWith("person.");

/** The joints, in the order bodies.py writes them; each turns with the one it hangs on. */
export const JOINTS = ["root", "hips", "chest", "head", "upA", "loA", "handA", "upB", "loB", "handB", "coatA", "coatB", "legA", "shinA", "legB", "shinB"] as const;
export type Joint = (typeof JOINTS)[number];
const HANGS: Readonly<Record<Joint, Joint | null>> = { root: null, hips: "root", chest: "hips", head: "chest", upA: "chest", loA: "upA", handA: "loA", upB: "chest", loB: "upB", handB: "loB", coatA: "chest", coatB: "chest", legA: "hips", shinA: "legA", legB: "hips", shinB: "legB" };

/** What a joint does: radians about x (nod), y (turn: positive turns the front to the screen's right) and z (positive leans left); the hips also go across and up, in the painting's pixels. */
type Turn = { readonly x?: number; readonly y?: number; readonly z?: number; readonly across?: number; readonly up?: number };
type Pose = Partial<Record<Joint, Turn>>;

/** A blow of a person's own, where the common one does not do (cast/<id>.json `strike`): how he is wound up, and how far past the painted blow he comes before he settles in it. */
export type Strike = { readonly wound?: Pose; readonly past?: Pose };

/**
 * A blow, a flinch or a fall that has no painting, made of the body he stands in (cast/<id>.json `acts`, by the pose's name):
 * how he is drawn back through the wind-up, how he stands as it lands, and how far past that he comes before he settles.
 * Every turn is from the painting of his rest. The act `move` is what he does on a turn he strikes nobody (a man claps, a
 * woman waves), over and back `beats` times a second between `wound` and `lands` for as long as his turn lasts.
 */
export type Act = { readonly wound?: Pose; readonly lands: Pose; readonly past?: Pose; readonly beats?: number };

/** What a body's file says of it, beside its mesh (bodies.py `build`). */
type Head = {
  readonly w: number;
  readonly h: number;
  readonly tall: number;
  readonly n: number;
  readonly t: number;
  readonly joints: readonly (readonly [number, number, number])[];
  readonly tips: readonly (readonly [number, number])[];
  readonly holds: "A" | "B" | "";
  readonly arms: string;
  readonly ankles: readonly (readonly [number, number] | null)[];
  readonly soles: readonly (readonly [number, number, number])[];
  readonly sheet: readonly [number, number];
  /** Each part's box in the painting, and its front (full size) and back (a quarter) on the sheet. */
  readonly tiles: readonly (readonly [number, number, number, number, number, number])[];
  /** His shadow on the sheet: where, how large, the painting's pixels in one of its own, and how far past the painting it goes. */
  readonly shade: readonly [number, number, number, number, number, number];
  readonly strike?: Strike;
  readonly acts?: Readonly<Record<string, Act>>;
  readonly clasp?: boolean;
};

export type Body = {
  readonly geometry: THREE.BufferGeometry;
  /** Each part's front with what lay hidden, its back, and the shadow he throws. */
  readonly sheet: THREE.Texture;
  /** Where each joint sits, in the painting's pixels from the feet, up and toward the viewer positive. */
  readonly joints: readonly THREE.Vector3[];
  /** Which way each limb points, radians in the picture's plane. */
  readonly points: Readonly<Partial<Record<Joint, number>>>;
  readonly holds: "A" | "B" | "";
  /** The arms that are parts of their own ("AB"): one painted on his body is not moved, or its hand would leave its sleeve. */
  readonly arms: string;
  /** The ankle of each leg that is a part of its own (A, B): his feet are planted by them, and he walks on them. */
  readonly ankles: readonly (THREE.Vector3 | null)[];
  readonly tall: number;
  /** Where he stands: each foot's left, right and floor, from the feet's middle. */
  readonly soles: readonly { readonly left: number; readonly right: number; readonly up: number }[];
  /** His thrown shadow as a flat shape. */
  readonly shadow: THREE.BufferGeometry;
  readonly strike: Strike | null;
  readonly acts: Readonly<Record<string, Act>>;
  /** Both his hands hold one thing (cast/<id>.json `clasp`): `holds` moves it and the other hand stays on it. Coming home they are on it at once. */
  readonly clasp: boolean;
};

type Feet = { readonly x: number; readonly y: number };

const read = new Map<string, Body | null>();
const asked = new Map<string, Promise<Body | null>>();
/** Everyone's rest first: a blow's body waits until whoever stands in the room can be seen, and the hand is painted. */
let rests: Promise<unknown> = Promise.resolve();

/** The blows' bodies still to fetch. */
const blows: { readonly file: string; readonly go: () => Promise<unknown> }[] = [];
/** The poses most turns come to, which go first: a blow struck, a guard, a blow taken. */
const OFTEN: readonly string[] = ["boot", "guard", "hurt"];
let fetching = false;

/**
 * Fetches them one at a time and beside the sounds: a figure's are 1.3 MB, and on the owner's line the first blow would
 * have no sound for sixteen seconds behind them. Until a blow's body has come he strikes from his rest.
 */
async function fetchBlows(): Promise<void> {
  if (fetching) return;
  fetching = true;
  await Promise.resolve();
  await rests;
  await ahead.settled();
  const rank = (file: string): number => {
    const i = OFTEN.indexOf(file.split(".").slice(2).join("."));
    return i < 0 ? OFTEN.length : i;
  };
  while (blows.length > 0) {
    blows.sort((a, b) => rank(a.file) - rank(b.file));
    await blows.shift()!.go();
  }
  fetching = false;
}

export const bodyOf = (file: string): Body | null => read.get(file) ?? null;

/** Whether a painting's body can be drawn: ready, still coming, or none made (or its file did not load). */
export function bodyState(file: string): "ready" | "coming" | "none" {
  if (read.has(file)) return read.get(file) === null ? "none" : "ready";
  return made.has(file) ? "coming" : "none";
}

/** The body of a painting by its file's name, asked for once; null where it has none. `feet`: the feet in the painting. */
export function loadBody(file: string, feet: Feet): Promise<Body | null> {
  let p = asked.get(file);
  if (p === undefined) {
    const get = () => fetchBody(file, feet).catch((e: unknown) => (console.error(`no body for ${file}:`, e), null));
    if (!made.has(file)) p = Promise.resolve(null);
    else if (file.endsWith(".idle")) {
      p = ahead.hold(get());
      rests = Promise.all([rests, p]);
    } else {
      p = new Promise((done) => blows.push({ file, go: () => get().then(done) }));
      void fetchBlows();
    }
    p = p.then((b) => {
      read.set(file, b);
      return b;
    });
    asked.set(file, p);
  }
  return p;
}

async function fetchBody(file: string, feet: Feet): Promise<Body> {
  const [bin, sheet] = await Promise.all([fetch(fileAt(`bodies/${file}.bin`)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(file)))), new THREE.TextureLoader().loadAsync(fileAt(`bodies/${file}.webp`)), loadRelief(file)]);
  const { head, mesh } = await unpack(bin);
  sheet.flipY = false;
  sheet.colorSpace = THREE.NoColorSpace;
  sheet.anisotropy = 4;
  return bodyFrom(head, mesh, sheet, feet);
}

/** A mesh as bodies.py packs it: corners in the painting's pixels, whose part and which side they are, what hides them, and their joints. */
export type Mesh = {
  /** Across, down and toward the viewer. */
  readonly at: Float32Array;
  readonly part: Uint8Array;
  readonly back: Uint8Array;
  readonly hidden: Float32Array;
  readonly bone: Float32Array;
  readonly weight: Float32Array;
  readonly index: Uint16Array;
};

/** Reads bodies.py `pack`: each number is a step from the one before (low bytes, then high bytes), all of it pressed. */
export async function unpack(bin: ArrayBuffer): Promise<{ readonly head: Head; readonly mesh: Mesh }> {
  const size = new DataView(bin).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, size))) as Head;
  const raw = new Uint8Array(await new Response(new Blob([bin.slice(4 + size)]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
  const { n, t } = head;
  let o = 0;
  const step = (v: number): number => (v & 1 ? -(v + 1) / 2 : v / 2);
  const run = (count: number, bytes: 1 | 2, put: (i: number, v: number) => void): void => {
    let v = 0;
    for (let i = 0; i < count; i++) {
      v += step(raw[o + i]! + (bytes === 2 ? raw[o + count + i]! * 256 : 0));
      put(i, v);
    }
    o += count * bytes;
  };
  const mesh: Mesh = { at: new Float32Array(n * 3), part: new Uint8Array(n), back: new Uint8Array(n), hidden: new Float32Array(n), bone: new Float32Array(n * 3), weight: new Float32Array(n * 3), index: new Uint16Array(t * 3) };
  for (let k = 0; k < 3; k++) run(n, 2, (i, v) => void (mesh.at[i * 3 + k] = v / 4));
  run(n, 1, (i, v) => {
    mesh.part[i] = v >> 1;
    mesh.back[i] = v & 1;
  });
  run(n, 1, (i, v) => void (mesh.hidden[i] = v / 15));
  for (let k = 0; k < 3; k++) run(n, 1, (i, v) => void (mesh.bone[i * 3 + k] = v));
  for (let k = 0; k < 3; k++) run(n, 1, (i, v) => void (mesh.weight[i * 3 + k] = v));
  // They are packed as rounded fiftieths, three that may come to 49 or 51: a corner two hundredths short of whole is drawn
  // that much nearer his feet than the one beside it, and a coat's hem comes out in teeth.
  for (let i = 0; i < n * 3; i += 3) {
    const all = mesh.weight[i]! + mesh.weight[i + 1]! + mesh.weight[i + 2]!;
    for (let k = i; k < i + 3; k++) mesh.weight[k] = mesh.weight[k]! / all;
  }
  let high = 0;
  for (let i = 0; i < t * 3; i++) {
    const v = high - (raw[o + i]! + raw[o + t * 3 + i]! * 256);
    mesh.index[i] = v;
    if (v === high) high++;
  }
  return { head, mesh };
}

/** Rows of the shadow's shape, so it can bend at the waist with him. */
const ROWS = 10;

function bodyFrom(head: Head, m: Mesh, sheet: THREE.Texture, feet: Feet): Body {
  const { n } = head;
  const [wide, high] = head.sheet;
  const position = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const fold = new Float32Array(n * 2);
  const side = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = m.at[i * 3]!;
    const y = m.at[i * 3 + 1]!;
    const [x0, y0, fx, fy, bx, by] = head.tiles[m.part[i]!]!;
    const back = m.back[i]! === 1;
    position.set([x - feet.x, feet.y - y, m.at[i * 3 + 2]!], i * 3);
    uv.set(back ? [(bx + (x - x0 + 0.5) / 4) / wide, (by + (y - y0 + 0.5) / 4) / high] : [(fx + x - x0 + 0.5) / wide, (fy + y - y0 + 0.5) / high], i * 2);
    fold.set([(x + 0.5) / head.w, (y + 0.5) / head.h], i * 2);
    side.set([m.back[i]!, m.hidden[i]!], i * 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setAttribute("foldUv", new THREE.BufferAttribute(fold, 2));
  geometry.setAttribute("side", new THREE.BufferAttribute(side, 2));
  geometry.setAttribute("bone", new THREE.BufferAttribute(m.bone, 3));
  geometry.setAttribute("weight", new THREE.BufferAttribute(m.weight, 3));
  geometry.setIndex(new THREE.BufferAttribute(m.index, 1));
  geometry.computeVertexNormals();

  const [sx, sy, sw, sh, scale, pad] = head.shade;
  const shadow = new THREE.PlaneGeometry(1, 1, 1, ROWS);
  const at = shadow.getAttribute("position");
  const st = shadow.getAttribute("uv");
  for (let i = 0; i < at.count; i++) {
    const u = at.getX(i) + 0.5;
    const d = 0.5 - at.getY(i);
    at.setXYZ(i, u * sw * scale - pad - feet.x, feet.y - (d * sh * scale - pad), 0);
    st.setXY(i, (sx + u * sw) / wide, (sy + d * sh) / high);
  }

  const joints = head.joints.map(([x, y, z]) => new THREE.Vector3(x - feet.x, feet.y - y, z));
  const j = (name: Joint): THREE.Vector3 => joints[JOINTS.indexOf(name)]!;
  const tip = (i: number): THREE.Vector3 => new THREE.Vector3(head.tips[i]![0] - feet.x, feet.y - head.tips[i]![1], 0);
  const way = (a: THREE.Vector3, b: THREE.Vector3): number => Math.atan2(b.y - a.y, b.x - a.x);
  return {
    geometry,
    sheet,
    joints,
    shadow,
    points: {
      hips: way(j("hips"), j("chest")), chest: way(j("chest"), j("head")), head: way(j("head"), tip(2)),
      upA: way(j("upA"), j("loA")), loA: way(j("loA"), j("handA")), handA: way(j("handA"), tip(0)),
      upB: way(j("upB"), j("loB")), loB: way(j("loB"), j("handB")), handB: way(j("handB"), tip(1)),
    },
    holds: head.holds,
    arms: head.arms,
    ankles: head.ankles.map((p) => (p === null ? null : new THREE.Vector3(p[0] - feet.x, feet.y - p[1], 0))),
    tall: head.tall,
    soles: head.soles.map(([a, b, y]) => ({ left: a - feet.x, right: b - feet.x, up: feet.y - y })),
    strike: head.strike ?? null,
    acts: head.acts ?? {},
    clasp: head.clasp ?? false,
  };
}

/** What moves a body this frame. */
export type Move = {
  readonly file: string;
  /** Seconds on the idles' clock, and since the pose shown was cut to. */
  readonly now: number;
  readonly since: number;
  /** His lean (radians, positive to the screen's right), and which way he faces: 1 right, -1 left. */
  readonly lean: number;
  readonly side: 1 | -1;
  /** The body he had in the pose before this one, and how much of it is left (1 to 0) where the stage times the change itself. */
  readonly was: Body | null;
  readonly left: number | null;
  /** Where he is in his walk: how many strides in, of how many. */
  readonly stride: { readonly at: number; readonly of: number } | null;
  /** A turn of the whole figure beside what the blow gives him, radians. */
  readonly turn?: number;
  /** In his standing body, the pose he does by its joints because it has no painting (`Act`), and the one he has just done; "" for none. */
  readonly does?: string;
  readonly did?: string;
  /** The blow he is winding up for, and how far into the wind-up he is, 0 to 1. */
  readonly winds?: { readonly pose: string; readonly at: number } | null;
};

const ease = (u: number): number => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
/** From 1 at rest's start, over, and back to 0: a thing flung that settles. */
const settle = (t: number, rate: number, swing: number): number => Math.exp(-t * rate) * Math.cos(t * swing);
const clamp = (v: number, most: number): number => Math.max(-most, Math.min(most, v));

/** How anyone strikes, as one who faces left: his shoulders turned away with the arm drawn back, then through and a little past the painted blow. */
const BLOW: Required<Strike> = {
  wound: { root: { y: 0.1 }, chest: { y: 0.24 }, head: { y: -0.2 }, coatA: { z: -0.12 }, coatB: { z: 0.12 } },
  past: { root: { y: -0.05 }, chest: { y: -0.12 }, head: { y: 0.08 }, coatA: { z: 0.06 }, coatB: { z: 0.1 } },
};

/** The same movement by one who faces the other way. */
const mirrored = (p: Pose): Pose => Object.fromEntries(Object.entries(p).map(([j, t]) => [j.replace(/[AB]$/, (s) => (s === "A" ? "B" : "A")), { ...t, y: -(t.y ?? 0), z: -(t.z ?? 0), across: -(t.across ?? 0) }]));

/** What a painted pose is, by its name: a blow, a blow taken, or a way of standing he goes over into and home from. */
const BLOWS = /^(attack\d?|contact|boot|force)$/;
const HURTS = /^(hit|hurt|stagger|defeat)$/;

/** The poses a standing body can do by its joints; `move` only where he has one of his own (`Act`). */
export const canAct = (pose: string, body: Body | null = null): boolean => /^(attack\d?|hit|defeat)$/.test(pose) || (pose === "move" && body?.acts["move"] !== undefined);

/** How anyone who faces left strikes, flinches and falls by his joints, where cast/<id>.json has no `acts` of his own for it. */
const ACTS: Readonly<Record<"attack" | "hit" | "defeat", Act>> = {
  attack: {
    wound: { chest: { z: -0.12, y: 0.16 }, head: { z: 0.06, y: -0.12 }, loA: { z: -0.3 }, loB: { z: -0.3 } },
    lands: { hips: { across: -22, up: -8 }, chest: { z: 0.2, y: -0.1 }, head: { z: -0.06 }, upA: { z: -0.3 }, upB: { z: -0.3 }, coatA: { z: -0.16 }, coatB: { z: -0.16 } },
    past: { chest: { z: 0.05 }, head: { z: -0.03 } },
  },
  hit: { lands: { hips: { across: 16, up: -10 }, chest: { z: -0.17, y: 0.1 }, head: { z: -0.16, y: 0.06 }, upA: { z: -0.34 }, loA: { z: -0.2 }, upB: { z: 0.3 }, loB: { z: 0.2 }, coatA: { z: 0.12 }, coatB: { z: 0.12 } } },
  // He goes over backward, his knees giving under him, and lies on the floor.
  defeat: { lands: { root: { z: -1.34, across: -230, up: 74 }, hips: { up: -70 }, chest: { z: 0.2 }, head: { z: -0.16 }, upA: { z: -0.5 }, loA: { z: -0.3 }, upB: { z: -0.12 }, loB: { z: -0.1 }, coatA: { z: 0.1 }, coatB: { z: 0.1 } } },
};

/**
 * On his way home from an act, `left` of it still to go: every turn the short way round, so an arm that came over his head
 * goes straight down, and brought before him for most of the way, so it does not pass through him.
 */
const homeward = (p: Pose, left: number): Pose => Object.fromEntries(Object.entries(p).map(([j, t]) => [j, { ...t, z: round(t.z ?? 0) * left, x: (t.x ?? 0) * left, y: (t.y ?? 0) * (j.endsWith("A") || j.endsWith("B") ? Math.min(1, left * 3) : left), across: (t.across ?? 0) * left, up: (t.up ?? 0) * left }]));

/** What he does for a pose with no painting: his own, a second blow like his first where he has only one, or anyone's. */
function actOf(body: Body, pose: string, dir: 1 | -1): Act {
  const own = body.acts[pose] ?? (pose.startsWith("attack") ? (body.acts["attack"] ?? body.acts["attack1"]) : undefined);
  if (own !== undefined) return own;
  const all = ACTS[pose.startsWith("attack") ? "attack" : (pose as "hit" | "defeat")];
  // The pixels are an ordinary man's; a figure twice as tall goes twice as far.
  const k = body.tall / 790;
  const sized = (p: Pose): Pose => Object.fromEntries(Object.entries(dir === -1 ? p : mirrored(p)).map(([j, t]) => [j, { ...t, across: (t.across ?? 0) * k, up: (t.up ?? 0) * k }]));
  return { lands: sized(all.lands), ...(all.wound ? { wound: sized(all.wound) } : {}), ...(all.past ? { past: sized(all.past) } : {}) };
}

/** Seconds he takes to go down by his joints, and how far down he is `s` seconds into it: faster and faster, with a small bounce as he lands. */
const FALLS = JOINTED_FALL_MS / 1000;
export const down = (s: number): number => (s < FALLS ? (s / FALLS) ** 2 : 1 - 0.05 * settle(s - FALLS, 9, 20) * Math.min(1, (s - FALLS) * 30));

/** A stride: how far a foot goes forward and back and how high it is lifted as it comes (shares of his height), his arms against his legs and his coat after them (radians). */
const STRIDE = { foot: 0.1, lift: 0.028, arm: 0.1, coat: 0.06 } as const;

/** How far he is into and out of a walk: he comes out of standing into the first stride, and back into it at the last. */
const under = (s: { readonly at: number; readonly of: number }): number => Math.min(1, s.at * 3, (s.of - s.at) * 3);

/** What a walk does to him above his legs: his arms swing against them and his coat trails. */
function walking(s: { readonly at: number; readonly of: number }, dir: 1 | -1): Pose {
  // He comes out of standing into the first stride, and back into it at the last.
  const k = under(s);
  const swing = Math.sin(s.at * Math.PI);
  return {
    upA: { z: -dir * STRIDE.arm * swing * k },
    upB: { z: dir * STRIDE.arm * swing * k },
    chest: { y: 0.06 * swing * k },
    coatA: { z: -dir * STRIDE.coat * k },
    coatB: { z: -dir * STRIDE.coat * k },
  };
}

type Point = { readonly x: number; readonly y: number };

/**
 * How far a painted limb's two halves turn so that it reaches from `from` to `to`, or as near as it is long. Its middle bends
 * the way it is painted, or `dir`'s way where it is painted straight.
 */
function folded(limb: { readonly hip: Point; readonly knee: Point; readonly ankle: Point; readonly thigh: number; readonly shin: number }, from: Point, to: Point, dir: 1 | -1, tall: number): { readonly upper: number; readonly lower: number } {
  const { hip, knee, ankle, thigh, shin } = limb;
  const far = Math.min(thigh + shin - 0.01, Math.max(Math.abs(thigh - shin) + 0.01, Math.hypot(to.x - from.x, to.y - from.y)));
  const way = Math.atan2(to.y - from.y, to.x - from.x);
  const angle = (reach: number): number => Math.acos(Math.max(-1, Math.min(1, (thigh * thigh + reach * reach - shin * shin) / (2 * thigh * reach))));
  // Which side of the line from end to end its middle is painted on, and how far off it.
  const long = Math.hypot(ankle.x - hip.x, ankle.y - hip.y);
  const off = (ankle.x - hip.x) * (knee.y - hip.y) - (ankle.y - hip.y) * (knee.x - hip.x);
  const painted = angle(long);
  const bent = Math.abs(off) > 0.02 * tall * long ? Math.sign(off) : dir;
  // One painted straight but a little the wrong way starts from where it is painted, and goes over as it bends.
  const wrong = off * bent < 0 ? 2 * painted * Math.exp(-Math.max(0, angle(far) - painted) / Math.max(0.03, painted)) : 0;
  const at = way + bent * (angle(far) - wrong);
  const kx = from.x + thigh * Math.cos(at);
  const ky = from.y + thigh * Math.sin(at);
  return {
    upper: round(at - Math.atan2(knee.y - hip.y, knee.x - hip.x)),
    lower: round(Math.atan2(from.y + far * Math.sin(way) - ky, from.x + far * Math.cos(way) - kx) - Math.atan2(ankle.y - knee.y, ankle.x - knee.x)),
  };
}

/** What a hand does when the other one moves a thing they both hold (`clasp`): it stays where it is painted on it. */
function gripping(body: Body, turns: Pose, dir: 1 | -1): Pose {
  if (!body.clasp || body.holds === "" || body.arms.length < 2) return {};
  const one = body.holds;
  const other = one === "A" ? "B" : "A";
  const at = (j: Joint): THREE.Vector3 => body.joints[JOINTS.indexOf(j)]!;
  const [hip, knee, ankle] = [at(`up${other}`), at(`lo${other}`), at(`hand${other}`)];
  let to: Point = ankle;
  let turned = 0;
  for (const j of [`hand${one}`, `lo${one}`, `up${one}`] as const) {
    const z = turns[j]?.z ?? 0;
    const by = at(j);
    const [x, y] = [to.x - by.x, to.y - by.y];
    to = { x: by.x + x * Math.cos(z) - y * Math.sin(z), y: by.y + x * Math.sin(z) + y * Math.cos(z) };
    turned += z;
  }
  const limb = { hip, knee, ankle, thigh: Math.hypot(knee.x - hip.x, knee.y - hip.y), shin: Math.hypot(ankle.x - knee.x, ankle.y - knee.y) };
  const { upper, lower } = folded(limb, hip, to, dir, body.tall);
  return { [`up${other}`]: { ...turns[`up${one}`], z: upper }, [`lo${other}`]: { ...turns[`lo${one}`], z: round(lower - upper) }, [`hand${other}`]: { ...turns[`hand${one}`], z: round(turned - lower) } };
}

/**
 * His legs' turns, and his hips no higher than his legs reach: each foot stays where it is painted, or steps as he walks,
 * whatever his hips do over it, and the knee takes up the rest (it bends the way it is painted, forward where it is
 * painted straight).
 */
export function planted(body: Pick<Body, "joints" | "ankles" | "tall">, hips: Turn, stride: Move["stride"], dir: 1 | -1): Pose {
  const out: Partial<Record<Joint, Turn>> = {};
  const lean = hips.z ?? 0;
  const pelvis = body.joints[JOINTS.indexOf("hips")]!;
  const legs: { side: "A" | "B"; hip: THREE.Vector3; knee: THREE.Vector3; ankle: THREE.Vector3; hx: number; hy: number; ax: number; ay: number; thigh: number; shin: number }[] = [];
  let over = 0;
  for (const [i, side] of (["A", "B"] as const).entries()) {
    const ankle = body.ankles[i];
    if (ankle === undefined || ankle === null) continue;
    const hip = body.joints[JOINTS.indexOf(`leg${side}`)]!;
    const knee = body.joints[JOINTS.indexOf(`shin${side}`)]!;
    const x = hip.x - pelvis.x;
    const y = hip.y - pelvis.y;
    const hx = pelvis.x + (hips.across ?? 0) + x * Math.cos(lean) - y * Math.sin(lean);
    const hy = pelvis.y + (hips.up ?? 0) + x * Math.sin(lean) + y * Math.cos(lean);
    let ax = ankle.x;
    let ay = ankle.y;
    if (stride !== null) {
      const u = (stride.at + i) * Math.PI;
      ax += dir * STRIDE.foot * body.tall * Math.sin(u) * under(stride);
      ay += STRIDE.lift * body.tall * Math.max(0, Math.cos(u)) * under(stride);
    }
    const thigh = Math.hypot(knee.x - hip.x, knee.y - hip.y);
    const shin = Math.hypot(ankle.x - knee.x, ankle.y - knee.y);
    const reach = thigh + shin - 0.01;
    over = Math.max(over, hy - ay - Math.sqrt(Math.max(0, reach * reach - (ax - hx) ** 2)));
    legs.push({ side, hip, knee, ankle, hx, hy, ax, ay, thigh, shin });
  }
  if (legs.length === 0) return out;
  out.hips = { ...hips, up: (hips.up ?? 0) - over };
  for (const { side, hip, knee, ankle, hx, hy: high, ax, ay, thigh, shin } of legs) {
    const { upper, lower } = folded({ hip, knee, ankle, thigh, shin }, { x: hx, y: high - over }, { x: ax, y: ay }, dir, body.tall);
    out[`leg${side}`] = { z: upper - lean };
    out[`shin${side}`] = { z: lower - upper };
  }
  return out;
}

/** The most of him the joints turn away from the painter's view, his body and his head beside it: past it a face shows its unpainted side. */
const MOST = { body: 0.32, head: 0.24 } as const;

const plus = (a: Turn | undefined, b: Turn | undefined, k = 1): Turn => ({ x: (a?.x ?? 0) + (b?.x ?? 0) * k, y: (a?.y ?? 0) + (b?.y ?? 0) * k, z: (a?.z ?? 0) + (b?.z ?? 0) * k, across: (a?.across ?? 0) + (b?.across ?? 0) * k, up: (a?.up ?? 0) + (b?.up ?? 0) * k });
const sum = (a: Pose, b: Pose, k = 1): Pose => Object.fromEntries(JOINTS.map((j) => [j, plus(a[j], b[j], k)]));

/** The nearest way round from one direction to another. */
const round = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** The furthest a limb is turned from where it is painted, at each joint: past it a sleeve shows where it was cut. A blow needs more of an arm than the way home does. */
const BEND = { blow: { up: 1.3, lo: 1.3, hand: 0.7 }, home: { up: 0.4, lo: 0.55, hand: 0.3 } } as const;

/**
 * What puts `to`'s limbs where `from`'s were: each turned to point the way his did, his hips where they stood. Into a blow
 * the arm that holds his weapon follows the one that held it, so the blow comes out of where the weapon was.
 */
export function carriedOver(from: Body, to: Body, into: "blow" | "home"): Pose {
  const cross = into === "blow" && from.holds !== "" && to.holds !== "" && from.holds !== to.holds;
  const his = (j: Joint): Joint => (cross && /[AB]$/.test(j) ? ((j.slice(0, -1) + (j.endsWith("A") ? "B" : "A")) as Joint) : j);
  const world: Partial<Record<Joint, number>> = {};
  const out: Partial<Record<Joint, Turn>> = {};
  // One who lies along the ground and is painted turned right round has nothing to carry over: he would rear up on the way.
  if (Math.abs(round((from.points.hips ?? 0) - (to.points.hips ?? 0))) > Math.PI / 2) return out;
  for (const j of JOINTS) {
    const now = to.points[j];
    if (now === undefined) continue;
    const by = round((from.points[his(j)] ?? now) - now);
    const up = world[HANGS[j]!] ?? 0;
    if (into === "home" && to.clasp && /[AB]$/.test(j)) {
      world[j] = up;
      continue;
    }
    const most = j === "hips" || j === "chest" ? 0.7 : j === "head" ? 0.6 : BEND[into][j.slice(0, -1) as "up" | "lo" | "hand"];
    const z = j === "chest" || j === "head" ? clamp(by, most) - up : clamp(by - up, most);
    world[j] = up + z;
    out[j] = { z };
  }
  const a = from.joints[1]!;
  const b = to.joints[1]!;
  out.hips = { ...out.hips, across: clamp(a.x - b.x, 0.14 * to.tall), up: clamp(a.y - b.y, 0.16 * to.tall) };
  // A hung coat hangs: it does not lean with the shoulders it lies on.
  for (const c of ["coatA", "coatB"] as const) out[c] = { z: -0.3 * (world.chest ?? 0) };
  return out;
}

/** Every joint's turn this frame. */
export function turnsOf(body: Body, m: Move): Pose {
  const kind = m.file.split(".")[2] ?? "";
  const blow = BLOWS.test(kind);
  // Augie has paintings that face left (`char.augie.boot.left`); everyone else faces the way his side does.
  const dir = m.file.endsWith(".left") ? -1 : m.side;
  const t = m.now;
  const s = Math.max(0, m.since);
  // At rest he shifts his weight, looks about a little behind it, and his arms and cloth follow late.
  const sway = Math.sin(t * 0.9);
  const late = Math.sin(t * 0.9 - 0.7);
  const breath = Math.sin(t * 1.7);
  const rest: Pose = {
    root: { y: 0.03 * sway },
    hips: { y: 0.05 * sway },
    chest: { y: 0.09 * sway, x: 0.012 * breath },
    head: { y: -0.1 * late, x: 0.02 * breath },
    upA: { z: 0.018 * breath, y: 0.03 * late },
    loA: { z: 0.02 * late },
    upB: { z: -0.018 * breath, y: 0.03 * late },
    loB: { z: -0.02 * late },
    coatA: { y: -0.05 * late, z: 0.02 * late - 0.5 * m.lean },
    coatB: { y: -0.05 * late, z: 0.02 * late - 0.5 * m.lean },
  };
  let out = rest;
  const before = m.was === null ? null : carriedOver(m.was, body, blow ? "blow" : "home");
  const does = m.does ?? "";
  if (does !== "") {
    // No painting of it: he does it by his joints, from where he stands.
    const act = actOf(body, does, dir);
    if (does === "move") {
      const back = 0.5 + 0.5 * Math.cos(s * 2 * Math.PI * (act.beats ?? 1.5));
      out = sum(sum(rest, act.wound ?? {}, back * ease(s / 0.15)), act.lands, (1 - back) * ease(s / 0.15));
    } else if (does === "defeat") out = sum(sum(rest, act.lands, down(s)), actOf(body, "hit", dir).lands, 1 - Math.min(1, s / 0.12));
    else if (does === "hit") {
      const from = m.did === undefined || m.did === "" ? null : actOf(body, m.did, dir).lands;
      out = sum(rest, act.lands, 0.8 + 0.2 * settle(s, 7, 14));
      if (from !== null) out = sum(out, from, 0.4 * (1 - ease(s / 0.09)));
    } else {
      const u = ease((s + 0.012) / 0.07);
      out = sum(sum(sum(rest, act.wound ?? {}, 1 - u), act.lands, u), act.past ?? {}, u * (1 - ease((s - 0.1) / 0.3)));
    }
    return limits(body, out, m, null);
  }
  if (!blow && !HURTS.test(kind)) {
    // Drawn back to strike, he winds up: his shoulders turn away and his arm lifts, his eyes stay on you.
    const back = Math.max(-0.12, Math.min(0.3, -dir * m.lean));
    const winds = m.winds ?? null;
    const wound = winds === null ? undefined : actOf(body, winds.pose, dir).wound;
    // Up fast, then slower and slower: still moving when the blow lets go.
    if (winds !== null && wound !== undefined) out = sum(out, wound, 0.88 * ease(winds.at / 0.7) + 0.12 * winds.at);
    else out = sum(out, { chest: { y: -dir * back * 1.3 }, head: { y: dir * back * 1.1 }, upA: { z: dir * back * 0.7 }, loA: { z: dir * back * 0.4 } });
    // Out of a blow he comes home from where it left him, his arms a little after his body.
    const left = m.left ?? 1 - ease(s / 0.3);
    if (m.did !== undefined && m.did !== "" && left > 0) out = sum(out, homeward(actOf(body, m.did, dir).lands, (m.did === "hit" ? 0.8 : m.did === "move" ? 0.4 : 1) * left));
    if (before !== null && left > 0) out = sum(out, before, (kind === "idle" ? 0.7 : 0.35) * left);
    if (m.stride !== null) out = sum(out, walking(m.stride, dir));
  } else if (blow) {
    // The stage cuts to a strike as it lands, so the arm comes through at once; a raise (one with a contact painting to
    // come) takes its time.
    const raise = kind !== "contact" && made.has(m.file.replace(/\w+$/, "contact"));
    const through = raise ? 0.16 : 0.07;
    const u = ease((s + 0.012) / through);
    const rest = 1 - ease((s - through - 0.03) / 0.3);
    const its = (p: "wound" | "past"): Pose => body.strike?.[p] ?? (dir === -1 ? BLOW[p] : mirrored(BLOW[p]));
    const wound = its("wound");
    const past = its("past");
    out = sum(sum(out, wound, 1 - u), past, u * rest);
    if (before !== null) out = sum(out, before, 0.62 * (1 - u));
  } else {
    // The blow turns him away from it: his body first, then his head, his arms and his coat, each swinging back to the painted flinch.
    const a = -dir;
    const f = 0.5 + 0.5 * settle(s, 5, 9);
    out = sum(out, {
      root: { y: a * 0.06 * f },
      hips: { y: a * 0.05 * f },
      chest: { y: a * 0.14 * f, x: -0.05 * f },
      head: { y: a * 0.08 * settle(Math.max(0, s - 0.03), 6, 12), x: -0.05 * settle(s, 7, 12) },
      upA: { z: -0.16 * settle(s, 6, 11), y: a * 0.06 * f },
      loA: { z: -0.14 * settle(Math.max(0, s - 0.03), 6, 12) },
      handA: { z: -0.12 * settle(Math.max(0, s - 0.05), 6, 14) },
      upB: { z: 0.16 * settle(s, 6, 11), y: a * 0.06 * f },
      loB: { z: 0.13 * settle(Math.max(0, s - 0.03), 6, 12) },
      handB: { z: 0.12 * settle(Math.max(0, s - 0.05), 6, 14) },
      coatA: { y: -a * 0.12 * f, z: 0.1 * settle(s, 4, 8) },
      coatB: { y: -a * 0.12 * f, z: 0.1 * settle(s, 4, 8) },
    });
    if (before !== null) out = sum(out, before, 0.35 * (1 - ease((s + 0.012) / (kind === "defeat" ? 0.28 : 0.09))));
  }
  return limits(body, out, m, blow || HURTS.test(kind) ? null : m.stride);
}

/** The turns as he can take them: only the limbs cut free move, his second hand stays on what both hold, no turn goes past the paint, and his feet are planted. */
function limits(body: Body, out: Pose, m: Move, stride: Move["stride"]): Pose {
  const dir = m.file.endsWith(".left") ? -1 : m.side;
  for (const arm of ["A", "B"] as const) if (!body.arms.includes(arm)) for (const j of ["up", "lo", "hand"] as const) (out as Partial<Record<Joint, Turn>>)[`${j}${arm}`] = {};
  Object.assign(out, gripping(body, out, dir));
  // Never past the views the paint holds.
  const y = (j: Joint): number => out[j]?.y ?? 0;
  const whole = y("root") + y("hips") + y("chest");
  const k = Math.min(1, MOST.body / Math.max(1e-6, Math.abs(whole)));
  const held: Partial<Record<Joint, Turn>> = { ...out };
  for (const j of ["root", "hips", "chest"] as const) held[j] = { ...out[j], y: y(j) * k };
  held.head = { ...out.head, y: clamp(y("head"), MOST.head) };
  Object.assign(held, planted(body, held.hips ?? {}, stride, dir));
  held.root = { ...held.root, y: (held.root?.y ?? 0) + (m.turn ?? 0) };
  return held;
}

const T = new THREE.Matrix4();
const R = new THREE.Matrix4();
const E = new THREE.Euler();

/** The joints' matrices for a pose: each turns about its own place, carried by the one it hangs on. */
export function pose(body: Body, turns: Pose, out: THREE.Matrix4[]): void {
  JOINTS.forEach((j, i) => {
    const at = body.joints[i]!;
    const r = turns[j];
    const m = out[i]!.makeTranslation(at.x + (r?.across ?? 0), at.y + (r?.up ?? 0), at.z).multiply(R.makeRotationFromEuler(E.set(r?.x ?? 0, r?.y ?? 0, r?.z ?? 0, "YXZ"))).multiply(T.makeTranslation(-at.x, -at.y, -at.z));
    const up = HANGS[j];
    if (up !== null) m.premultiply(out[JOINTS.indexOf(up)]!);
  });
}

/** How far a body reaches from its feet in a pose its joints make, in the painting's pixels: to each side and how high up there, and the top of his head. */
export type Reach = { readonly left: number; readonly leftUp: number; readonly right: number; readonly rightUp: number; readonly head: { readonly x: number; readonly up: number } };

const reaches = new WeakMap<Body, Map<string, Reach>>();

/** Where he reaches as an act of his lands (`Act.lands`): what a blow is aimed by, as a painted one is by its outline. */
export function reachIn(body: Body, does: string, side: 1 | -1): Reach {
  let had = reaches.get(body);
  if (had === undefined) reaches.set(body, (had = new Map()));
  let r = had.get(does);
  if (r === undefined) {
    const at = JOINTS.map(() => new THREE.Matrix4());
    pose(body, limits(body, sum({}, actOf(body, does, side).lands), { file: "", now: 0, since: 0, lean: 0, side, was: null, left: null, stride: null }, null), at);
    const [p, bone, weight] = (["position", "bone", "weight"] as const).map((n) => body.geometry.getAttribute(n)) as [THREE.BufferAttribute, THREE.BufferAttribute, THREE.BufferAttribute];
    const v = new THREE.Vector3();
    const q = new THREE.Vector3();
    const o = { left: 0, leftUp: 0, right: 0, rightUp: 0, x: 0, up: 0 };
    for (let i = 0; i < p.count; i++) {
      q.set(0, 0, 0);
      for (let k = 0; k < 3; k++) if (weight.getComponent(i, k) > 0) q.addScaledVector(v.fromBufferAttribute(p, i).applyMatrix4(at[bone.getComponent(i, k)]!), weight.getComponent(i, k));
      if (q.x < o.left) [o.left, o.leftUp] = [q.x, q.y];
      if (q.x > o.right) [o.right, o.rightUp] = [q.x, q.y];
      if (q.y > o.up && bone.getX(i) === JOINTS.indexOf("head")) [o.x, o.up] = [q.x, q.y];
    }
    r = { left: o.left, leftUp: o.leftUp, right: o.right, rightUp: o.rightUp, head: { x: o.x, up: o.up } };
    had.set(does, r);
  }
  return r;
}
