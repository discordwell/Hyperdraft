// A person's own 3D body, made from his painting (tools/relief/bodies.py; how: cast/README.md): his parts (head, coat,
// arms, what he holds) as closed rounded solids in the painting's own pixels, with the cloth carried on where another part
// lay over it and a back in his outline's colours, hung on joints. Each painted pose has a body of its own, so every fold
// is the painter's; this file loads them, moves their joints, and carries one pose over into the next by the joints the two
// have in common. The stage's figure (standing.ts) draws them.

import * as THREE from "three";
import { ahead } from "../shared/assets/ahead.ts";
import { fileAt } from "../shared/assets/carried.ts";
import { MADE } from "./made.ts";
import { loadRelief } from "./relief.ts";

const made: ReadonlySet<string> = new Set(MADE);
const PEOPLE: ReadonlySet<string> = new Set(MADE.map((f) => f.split(".")[1]!));

/** Whether a person (by whose paintings he wears, catalog.ts `artIdOf`) fights as a body of his own. */
export const hasBody = (id: string): boolean => PEOPLE.has(id);

/** The joints, in the order bodies.py writes them; each turns with the one it hangs on. */
export const JOINTS = ["root", "hips", "chest", "head", "upA", "loA", "handA", "upB", "loB", "handB", "coatA", "coatB"] as const;
export type Joint = (typeof JOINTS)[number];
const HANGS: Readonly<Record<Joint, Joint | null>> = { root: null, hips: "root", chest: "hips", head: "chest", upA: "chest", loA: "upA", handA: "loA", upB: "chest", loB: "upB", handB: "loB", coatA: "chest", coatB: "chest" };

/** What a joint does: radians about x (nod), y (turn: positive turns the front to the screen's right) and z (positive leans left); the hips also go across and up, in the painting's pixels. */
type Turn = { readonly x?: number; readonly y?: number; readonly z?: number; readonly across?: number; readonly up?: number };
type Pose = Partial<Record<Joint, Turn>>;

/** A blow of a person's own, where the common one does not do (cast/<id>.json `strike`): how he is wound up, and how far past the painted blow he comes before he settles in it. */
export type Strike = { readonly wound?: Pose; readonly past?: Pose };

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
  readonly soles: readonly (readonly [number, number, number])[];
  readonly sheet: readonly [number, number];
  /** Each part's box in the painting, and its front (full size) and back (a quarter) on the sheet. */
  readonly tiles: readonly (readonly [number, number, number, number, number, number])[];
  /** His shadow on the sheet: where, how large, the painting's pixels in one of its own, and how far past the painting it goes. */
  readonly shade: readonly [number, number, number, number, number, number];
  readonly strike?: Strike;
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
  readonly tall: number;
  /** Where he stands: each foot's left, right and floor, from the feet's middle. */
  readonly soles: readonly { readonly left: number; readonly right: number; readonly up: number }[];
  /** His thrown shadow as a flat shape. */
  readonly shadow: THREE.BufferGeometry;
  readonly strike: Strike | null;
  /** Both his hands hold one thing (cast/<id>.json `clasp`): coming home they are on it at once, or it would leave one of them. */
  readonly clasp: boolean;
};

type Feet = { readonly x: number; readonly y: number };

const read = new Map<string, Body | null>();
const asked = new Map<string, Promise<Body | null>>();
/** Everyone's rest first: a blow's body waits until whoever stands in the room can be seen. */
let rests: Promise<unknown> = Promise.resolve();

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
    const get = () => ahead.hold(fetchBody(file, feet)).catch((e: unknown) => (console.error(`no body for ${file}:`, e), null));
    if (!made.has(file)) p = Promise.resolve(null);
    else if (file.endsWith(".idle")) {
      p = get();
      rests = Promise.all([rests, p]);
    } else p = Promise.resolve().then(() => rests).then(get);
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
  for (let k = 0; k < 3; k++) run(n, 1, (i, v) => void (mesh.weight[i * 3 + k] = v / 50));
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
    tall: head.tall,
    soles: head.soles.map(([a, b, y]) => ({ left: a - feet.x, right: b - feet.x, up: feet.y - y })),
    strike: head.strike ?? null,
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
  /** A turn of the whole figure beside what the blow gives him, radians. */
  readonly turn?: number;
};

const ease = (u: number): number => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
/** From 1 at rest's start, over, and back to 0: a thing flung that settles. */
const settle = (t: number, rate: number, swing: number): number => Math.exp(-t * rate) * Math.cos(t * swing);
const clamp = (v: number, most: number): number => Math.max(-most, Math.min(most, v));

/** How anyone strikes: his shoulders turned away with the arm drawn back, then through and a little past the painted blow. */
const BLOW: Required<Strike> = {
  wound: { root: { y: 0.1 }, chest: { y: 0.24 }, head: { y: -0.2 }, coatA: { z: -0.12 }, coatB: { z: 0.12 } },
  past: { root: { y: -0.05 }, chest: { y: -0.12 }, head: { y: 0.08 }, coatA: { z: 0.06 }, coatB: { z: 0.1 } },
};

/** The most of him the joints turn away from the painter's view, his body and his head beside it: past it a face shows its unpainted side. */
const MOST = { body: 0.32, head: 0.24 } as const;

const plus = (a: Turn | undefined, b: Turn | undefined, k = 1): Turn => ({ x: (a?.x ?? 0) + (b?.x ?? 0) * k, y: (a?.y ?? 0) + (b?.y ?? 0) * k, z: (a?.z ?? 0) + (b?.z ?? 0) * k, across: (a?.across ?? 0) + (b?.across ?? 0) * k, up: (a?.up ?? 0) + (b?.up ?? 0) * k });
const sum = (a: Pose, b: Pose, k = 1): Pose => Object.fromEntries(JOINTS.map((j) => [j, plus(a[j], b[j], k)]));

/** The nearest way round from one direction to another. */
const round = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** The furthest a limb is turned from where it is painted, at each joint: past it a sleeve shows where it was cut. A blow needs more of an arm than the way home does. */
const BEND = { blow: { up: 1.3, lo: 1.3, hand: 0.7 }, home: { up: 0.5, lo: 0.6, hand: 0.3 } } as const;

/**
 * What puts `to`'s limbs where `from`'s were: each turned to point the way his did, his hips where they stood. Into a blow
 * the arm that holds his weapon follows the one that held it, so the blow comes out of where the weapon was.
 */
export function carriedOver(from: Body, to: Body, into: "blow" | "home"): Pose {
  const cross = into === "blow" && from.holds !== "" && to.holds !== "" && from.holds !== to.holds;
  const his = (j: Joint): Joint => (cross && /[AB]$/.test(j) ? ((j.slice(0, -1) + (j.endsWith("A") ? "B" : "A")) as Joint) : j);
  const world: Partial<Record<Joint, number>> = {};
  const out: Partial<Record<Joint, Turn>> = {};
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
  const t = m.now;
  const s = Math.max(0, m.since);
  // At rest he shifts his weight, looks about a little behind it, and his arms and cloth follow late.
  const sway = Math.sin(t * 0.9);
  const late = Math.sin(t * 0.9 - 0.7);
  const breath = Math.sin(t * 1.7);
  let out: Pose = {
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
  const before = m.was === null ? null : carriedOver(m.was, body, kind.startsWith("attack") || kind === "contact" ? "blow" : "home");
  if (kind === "idle" || kind === "recover") {
    // Drawn back to strike, he winds up: his shoulders turn away and his arm lifts, his eyes stay on you.
    const back = Math.max(-0.12, Math.min(0.3, -m.side * m.lean));
    out = sum(out, { chest: { y: -m.side * back * 1.3 }, head: { y: m.side * back * 1.1 }, upA: { z: m.side * back * 0.7 }, loA: { z: m.side * back * 0.4 } });
    // Out of a blow he comes home from where it left him, his arms a little after his body.
    const left = m.left ?? 1 - ease(s / 0.3);
    if (before !== null && left > 0) out = sum(out, before, 0.7 * left);
  } else if (kind.startsWith("attack") || kind === "contact") {
    // The stage cuts to a strike as it lands, so the arm comes through at once; a raise (one with a contact painting to
    // come) takes its time.
    const raise = kind !== "contact" && made.has(m.file.replace(/\w+$/, "contact"));
    const through = raise ? 0.16 : 0.07;
    const u = ease((s + 0.012) / through);
    const rest = 1 - ease((s - through - 0.03) / 0.3);
    const wound = body.strike?.wound ?? BLOW.wound;
    const past = body.strike?.past ?? BLOW.past;
    out = sum(sum(out, wound, 1 - u), past, u * rest);
    if (before !== null) out = sum(out, before, 0.62 * (1 - u));
  } else if (kind === "hit" || kind === "stagger" || kind === "defeat") {
    // The blow turns him away from it: his body first, then his head, his arms and his coat, each swinging back to the painted flinch.
    const a = -m.side;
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
    if (before !== null) out = sum(out, before, 0.62 * (1 - ease((s + 0.012) / (kind === "defeat" ? 0.28 : 0.09))));
  }
  for (const arm of ["A", "B"] as const) if (!body.arms.includes(arm)) for (const j of ["up", "lo", "hand"] as const) out[`${j}${arm}`] = {};
  // Never past the views the paint holds.
  const y = (j: Joint): number => out[j]?.y ?? 0;
  const whole = y("root") + y("hips") + y("chest");
  const k = Math.min(1, MOST.body / Math.max(1e-6, Math.abs(whole)));
  const held: Partial<Record<Joint, Turn>> = { ...out };
  for (const j of ["root", "hips", "chest"] as const) held[j] = { ...out[j], y: y(j) * k };
  held.head = { ...out.head, y: clamp(y("head"), MOST.head) };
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
