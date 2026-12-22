// A person's own 3D body, made from his painting (tools/relief/bodies.py): his parts (head, coat, arms, what he holds) as
// closed rounded solids in the painting's own pixels, with the cloth carried on where another part lay over it and a back
// in his outline's colours, hung on joints. Each painted pose has a body of its own, so every fold is the painter's; this
// file loads them and moves the joints. The stage's figure (standing.ts) draws one wherever a pose has it.

import { fileAt } from "../shared/assets/carried.ts";
import * as THREE from "three";

/** Who has a body, and in which painted poses (public/bodies). */
export const BODIES: Readonly<Record<string, readonly string[]>> = {
  big_sal: ["idle", "attack", "hit", "defeat"],
  ragman: ["idle", "attack1", "attack2", "hit", "defeat"],
  vail: ["idle", "attack", "hit"],
  chorister: ["idle", "attack", "contact", "hit"],
};

/** The joints, in the order bodies.py writes them; each turns with the one it hangs on. */
export const JOINTS = ["root", "hips", "chest", "head", "upA", "loA", "handA", "upB", "loB", "handB", "coatA", "coatB"] as const;
export type Joint = (typeof JOINTS)[number];
const HANGS: Readonly<Record<Joint, Joint | null>> = { root: null, hips: "root", chest: "hips", head: "chest", upA: "chest", loA: "upA", handA: "loA", upB: "chest", loB: "upB", handB: "loB", coatA: "chest", coatB: "chest" };

export type Body = {
  readonly geometry: THREE.BufferGeometry;
  /** Each part's front with what lay hidden, and its back. */
  readonly sheet: THREE.Texture;
  /** Where each joint sits, in the painting's pixels from the feet, up and toward the viewer positive. */
  readonly joints: readonly THREE.Vector3[];
  readonly tall: number;
};

const has = (file: string): boolean => {
  const [, id = "", pose = ""] = file.split(".");
  return BODIES[id]?.includes(pose) === true;
};

const read = new Map<string, Body | null>();
const asked = new Map<string, Promise<Body | null>>();

export const bodyOf = (file: string): Body | null => read.get(file) ?? null;

/** Whether a painting's body can be drawn: ready, still coming, or none made (or its file did not load). */
export function bodyState(file: string): "ready" | "coming" | "none" {
  if (read.has(file)) return read.get(file) === null ? "none" : "ready";
  return has(file) ? "coming" : "none";
}

/** The body of a painting by its file's name, asked for once; null where it has none. `feet`: the feet in the painting. */
export function loadBody(file: string, feet: { readonly x: number; readonly y: number }): Promise<Body | null> {
  let p = asked.get(file);
  if (p === undefined) {
    p = !has(file) ? Promise.resolve(null) : fetchBody(file, feet).catch(() => null);
    p = p.then((b) => {
      read.set(file, b);
      return b;
    });
    asked.set(file, p);
  }
  return p;
}

async function fetchBody(file: string, feet: { readonly x: number; readonly y: number }): Promise<Body> {
  const [bin, sheet] = await Promise.all([fetch(fileAt(`bodies/${file}.bin`)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(file)))), new THREE.TextureLoader().loadAsync(fileAt(`bodies/${file}.webp`))]);
  const size = new DataView(bin).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, size))) as { readonly w: number; readonly h: number; readonly tall: number; readonly n: number; readonly t: number; readonly joints: readonly (readonly [number, number, number])[] };
  const { n, t } = head;
  const v = new DataView(bin, 4 + size, n * STRIDE);
  const position = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const own = new Float32Array(n * 2);
  const at = new Float32Array(n * 2);
  const normal = new Float32Array(n * 3);
  const bone = new Float32Array(n * 3);
  const weight = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const o = i * STRIDE;
    const x = v.getInt16(o, true) / 8;
    const y = v.getInt16(o + 2, true) / 8;
    position.set([x - feet.x, feet.y - y, v.getInt16(o + 4, true) / 8], i * 3);
    uv.set([(x + 0.5) / head.w, (y + 0.5) / head.h], i * 2);
    at.set([v.getInt8(o + 6) / 127, v.getUint8(o + 7) / 255], i * 2);
    own.set([v.getUint16(o + 8, true) / 65535, v.getUint16(o + 10, true) / 65535], i * 2);
    for (let k = 0; k < 3; k++) {
      normal[i * 3 + k] = v.getInt8(o + 12 + k) / 127;
      bone[i * 3 + k] = v.getUint8(o + 16 + k);
      weight[i * 3 + k] = v.getUint8(o + 19 + k) / 255;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setAttribute("sheetUv", new THREE.BufferAttribute(own, 2));
  geometry.setAttribute("side", new THREE.BufferAttribute(at, 2));
  geometry.setAttribute("bone", new THREE.BufferAttribute(bone, 3));
  geometry.setAttribute("weight", new THREE.BufferAttribute(weight, 3));
  geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(bin.slice(4 + size + n * STRIDE, 4 + size + n * STRIDE + t * 6)), 1));
  sheet.flipY = false;
  sheet.colorSpace = THREE.NoColorSpace;
  sheet.anisotropy = 4;
  return { geometry, sheet, tall: head.tall, joints: head.joints.map(([x, y, z]) => new THREE.Vector3(x - feet.x, feet.y - y, z)) };
}
/** One corner of a body in its file, in bytes (bodies.py). */
export const STRIDE = 24;

/** What a joint does: radians about x (nod), y (turn: positive turns the front to the screen's right) and z (positive leans left). */
type Turn = { x?: number; y?: number; z?: number };
type Pose = Partial<Record<Joint, Turn>>;

/** What moves a body this frame. */
export type Move = {
  readonly file: string;
  /** Seconds on the idles' clock, and since the pose shown was cut to. */
  readonly now: number;
  readonly since: number;
  /** His lean (radians, positive to the screen's right), and which way he faces: 1 right, -1 left. */
  readonly lean: number;
  readonly side: 1 | -1;
  /** A turn of the whole figure beside what the blow gives him, radians. */
  readonly turn?: number;
};

const ease = (u: number): number => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
/** From 1 at rest's start, over, and back to 0: a thing flung that settles. */
const settle = (t: number, rate: number, swing: number): number => Math.exp(-t * rate) * Math.cos(t * swing);

/**
 * How each one strikes: where his joints start (wound up) before they come through to the painted blow and a little past it, to settle in it.
 */
const STRIKES: Readonly<Record<string, { readonly wound: Pose; readonly past: Pose }>> = {
  // Sal's open hand comes round from beside him.
  big_sal: { wound: { root: { y: 0.25 }, chest: { y: 0.36 }, head: { y: -0.32 }, upA: { y: 0.4, z: 0.16 }, loA: { y: 0.2 }, upB: { y: 0.2 }, coatA: { z: -0.2 }, coatB: { z: 0.25 } }, past: { root: { y: -0.1 }, chest: { y: -0.22 }, head: { y: 0.1 }, upA: { y: -0.12 }, coatA: { y: 0.15, z: 0.08 }, coatB: { y: 0.25, z: 0.12 } } },
  // The Ragman's hook comes down from over his shoulder.
  ragman: { wound: { root: { y: 0.2 }, chest: { y: 0.4, z: -0.12 }, head: { y: -0.35 }, upA: { z: -0.42, y: 0.1 }, loA: { z: -0.28 }, handA: { z: -0.3 } }, past: { root: { y: -0.1 }, chest: { y: -0.2, z: 0.05 }, head: { y: 0.1 }, upA: { z: 0.06 }, loA: { z: 0.05 }, handA: { z: 0.16 }, upB: { y: 0.15 } } },
  // And the book after it, swung round on its chain.
  "ragman.attack2": { wound: { root: { y: 0.15 }, chest: { y: 0.3 }, head: { y: -0.25 }, upB: { z: -0.12 }, loB: { z: -0.2 }, handB: { z: -0.75 } }, past: { root: { y: -0.08 }, chest: { y: -0.16 }, head: { y: 0.08 }, loB: { z: 0.05 }, handB: { z: 0.2 } } },
  // Vail cuts the whole hall off with the stick.
  vail: { wound: { root: { y: 0.15 }, chest: { y: 0.4, z: -0.1 }, head: { y: -0.3 }, upA: { z: -1.25, y: 0.3 }, loA: { z: -0.7 }, handA: { z: -0.5 } }, past: { root: { y: -0.08 }, chest: { y: -0.2 }, head: { y: 0.12 }, upA: { z: 0.08 }, loA: { z: 0.06 }, handA: { z: 0.2 }, upB: { y: 0.12 } } },
  // The chorister heaves the hymnal over from behind him, both hands on it: his back does it, his arms go as one.
  chorister: { wound: { root: { y: 0.12 }, hips: { z: -0.08 }, chest: { y: 0.3, z: -0.2 }, head: { y: -0.2, z: 0.12 } }, past: { root: { y: -0.05 }, hips: { z: 0.04 }, chest: { y: -0.08, z: 0.08 }, head: { y: 0.05, z: -0.04 } } },
  "chorister.contact": { wound: { root: { y: 0.1 }, chest: { y: 0.2, z: -0.12 }, head: { y: -0.1 }, upB: { z: -0.3 } }, past: { hips: { z: 0.03 }, chest: { y: -0.08, z: 0.08 }, upB: { z: 0.12 } } },
};

const mix = (a: Turn | undefined, b: Turn | undefined, u: number): Turn => ({ x: (a?.x ?? 0) * (1 - u) + (b?.x ?? 0) * u, y: (a?.y ?? 0) * (1 - u) + (b?.y ?? 0) * u, z: (a?.z ?? 0) * (1 - u) + (b?.z ?? 0) * u });

/** Every joint's turn this frame. */
export function turnsOf(m: Move): Pose {
  const [, id = "", kind = ""] = m.file.split(".");
  const t = m.now;
  const s = Math.max(0, m.since);
  // At rest he shifts his weight, looks about a little behind it, and his arms and cloth follow late.
  const sway = Math.sin(t * 0.9);
  const late = Math.sin(t * 0.9 - 0.7);
  const breath = Math.sin(t * 1.7);
  const rest: Record<Joint, Turn> = {
    root: { y: 0.03 * sway + (m.turn ?? 0) },
    hips: { y: 0.05 * sway },
    chest: { y: 0.09 * sway, x: 0.012 * breath },
    head: { y: -0.1 * late, x: 0.02 * breath },
    upA: { z: 0.018 * breath, y: 0.03 * late },
    loA: { z: 0.02 * late },
    handA: {},
    upB: { z: -0.018 * breath, y: 0.03 * late },
    loB: { z: -0.02 * late },
    handB: {},
    coatA: { y: -0.05 * late, z: 0.02 * late - 0.5 * m.lean },
    coatB: { y: -0.05 * late, z: 0.02 * late - 0.5 * m.lean },
  };
  let over: Pose = {};
  if (kind === "idle") {
    // Drawn back to strike, he winds up: his shoulders turn away and his arm lifts, his eyes stay on you.
    const back = Math.max(-0.12, Math.min(0.3, -m.side * m.lean));
    over = { chest: { y: -m.side * back * 1.3 }, head: { y: m.side * back * 1.1 }, upA: { z: m.side * back * 0.7 }, loA: { z: m.side * back * 0.4 } };
  }
  if (kind.startsWith("attack") || kind === "contact") {
    const k = STRIKES[`${id}.${kind}`] ?? STRIKES[id];
    if (k !== undefined) {
      // The stage cuts to a strike as it lands, so the arm comes through at once; a raise (one with a contact painting to come)
      // takes its time.
      const through = has(`char.${id}.contact`) && kind !== "contact" ? 0.16 : 0.07;
      const u = ease((s + 0.015) / through);
      const rest = ease((s - through - 0.03) / 0.3);
      for (const j of JOINTS) over[j] = mix(mix(k.wound[j], k.past[j], u), undefined, rest);
    }
  } else if (kind === "hit") {
    // The blow turns him away from it: his body first, then his head, his arms and his coat, each swinging back to the painted flinch.
    // The Ragman is as deep as he is wide: turned far, his collars would hide his face.
    const a = -m.side * (id === "ragman" ? 0.35 : 1);
    const f = 0.5 + 0.5 * settle(s, 5, 9);
    over = {
      root: { y: a * 0.1 * f },
      hips: { y: a * 0.07 * f },
      chest: { y: a * 0.2 * f, x: -0.05 * f },
      head: { y: a * 0.1 * settle(Math.max(0, s - 0.03), 6, 12), x: -0.05 * settle(s, 7, 12) },
      upA: { z: -0.16 * settle(s, 6, 11), y: a * 0.1 * f },
      loA: { z: -0.14 * settle(Math.max(0, s - 0.03), 6, 12) },
      handA: { z: -0.12 * settle(Math.max(0, s - 0.05), 6, 14) },
      upB: { z: 0.16 * settle(s, 6, 11), y: a * 0.12 * f },
      loB: { z: 0.13 * settle(Math.max(0, s - 0.03), 6, 12) },
      handB: { z: 0.12 * settle(Math.max(0, s - 0.05), 6, 14) },
      coatA: { y: -a * 0.16 * f, z: 0.1 * settle(s, 4, 8) },
      coatB: { y: -a * 0.16 * f, z: 0.1 * settle(s, 4, 8) },
    };
  }
  const out: Pose = {};
  for (const j of JOINTS) out[j] = { x: (rest[j].x ?? 0) + (over[j]?.x ?? 0), y: (rest[j].y ?? 0) + (over[j]?.y ?? 0), z: (rest[j].z ?? 0) + (over[j]?.z ?? 0) };
  return out;
}

const T = new THREE.Matrix4();
const R = new THREE.Matrix4();
const E = new THREE.Euler();

/** The joints' matrices for a pose: each turns about its own place, carried by the one it hangs on. */
export function pose(body: Body, turns: Pose, out: THREE.Matrix4[]): void {
  JOINTS.forEach((j, i) => {
    const at = body.joints[i]!;
    const r = turns[j];
    const m = out[i]!.makeTranslation(at.x, at.y, at.z).multiply(R.makeRotationFromEuler(E.set(r?.x ?? 0, r?.y ?? 0, r?.z ?? 0, "YXZ"))).multiply(T.makeTranslation(-at.x, -at.y, -at.z));
    const up = HANGS[j];
    if (up !== null) m.premultiply(out[JOINTS.indexOf(up)]!);
  });
}
