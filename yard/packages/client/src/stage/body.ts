// A person's own 3D body, made from his painting (tools/relief/bodies.py; how: cast/README.md): his parts (head, coat,
// arms, what he holds) as closed rounded solids in the painting's own pixels, with the cloth carried on where another part
// lay over it and a back in his outline's colours, hung on joints. Each painted pose has a body of its own, so every fold
// is the painter's; this file loads them, moves their joints, and carries one pose over into the next by the joints the two
// have in common. The stage's figure (standing.ts) draws them.

import * as THREE from "three";
import { ahead } from "../shared/assets/ahead.ts";
import { fileAt } from "../shared/assets/carried.ts";
import { again, bytes } from "../shared/assets/retry.ts";
import { FALL_LANDS_MS } from "../shared/theme/weight.ts";
import type { Act, Head, Joint, Mesh, Pose, Slow, Strike, Turn } from "./body-file.ts";
import { HANGS, JOINTS, unpack } from "./body-file.ts";
import type { Lying } from "./lying.ts";
import { liftAt, lying, yielding } from "./lying.ts";
import { MADE } from "./made.ts";
import { untilTold } from "../shared/app/opening-first.ts";
import { loadRelief } from "./relief.ts";
import type { Bends, Stride, Wound } from "./rig.ts";
import { goneBack, REELS, smooth } from "./rig.ts";

export { JOINTS, unpack };
export type { Act, Joint, Strike };

/** Whether this one painting has a body: all that someone who only stands by or waits is asked. */
export const isMade = (file: string): boolean => MADE.has(file);

/** A painting people stand in: a fighter's rest, or the one painting of someone who stands by (`person.<id>`). */
const isRest = (file: string): boolean => file.endsWith(".idle") || file.startsWith("person.");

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
  /** What he does at rest who is no living man; null for everyone else, who breathes and shifts his weight. */
  readonly rest: readonly Slow[] | null;
  /** The cloth that drifts and the paint that runs (`Stir`, `Run`), as the shader takes them: two to each, from the feet, up positive. */
  readonly stirs: readonly THREE.Vector4[];
  readonly runs: readonly THREE.Vector4[];
  /** Painted beaten: where his ankles are (`Falls`), and which way his knees go: 1 before him, -1 behind. Null where nobody goes down into it. */
  readonly falls: { readonly feet: readonly Point[]; readonly knees: 1 | -1 } | null;
};

type Feet = { readonly x: number; readonly y: number };

const read = new Map<string, Body | null>();
const asked = new Map<string, Promise<Body | null>>();
/** Everyone's rest first: a blow's body waits until whoever stands in the room can be seen, and the hand is painted. */
let rests: Promise<unknown> = Promise.resolve();

/** The blows' bodies still to fetch. */
const blows: { readonly file: string; readonly go: () => Promise<unknown> }[] = [];
/** The poses most turns come to, which go first: a blow struck, a guard, a blow taken. */
const OFTEN: readonly string[] = ["boot", "guard", "hurt", "boot.left"];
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
  // Nobody strikes under the run's opening: its pictures go first.
  await untilTold();
  const rank = (file: string): number => {
    const i = OFTEN.indexOf(file.split(".").slice(2).join("."));
    return i >= 0 ? i : OFTEN.length + (file.startsWith("things/") ? 1 : 0);
  };
  while (blows.length > 0) {
    blows.sort((a, b) => rank(a.file) - rank(b.file));
    await blows.shift()!.go();
  }
  fetching = false;
}

export const bodyOf = (file: string): Body | null => read.get(file) ?? null;

/** The body of a painting has come, or does not. */
export const hasCome = (file: string, body: Body | null): void => void read.set(file, body);

/** The body of the painting of him beaten, by the file of his rest (`goes`); null where there is none, or it has not come yet. */
export const lastOf = (file: string): Body | null => (file.endsWith(".idle") ? bodyOf(file.replace(/idle$/, "defeat")) : null);

/** Whether a painting's body can be drawn: ready, still coming, or none made (or its file did not load). */
export function bodyState(file: string): "ready" | "coming" | "none" {
  if (read.has(file)) return read.get(file) === null ? "none" : "ready";
  return MADE.has(file) ? "coming" : "none";
}

/** The body of a painting by its file's name, asked for once; null where it has none. `feet`: the feet in the painting. */
export function loadBody(file: string, feet: Feet): Promise<Body | null> {
  let p = asked.get(file);
  if (p === undefined) {
    const get = () => fetchBody(file, feet).catch((e: unknown) => (console.error(`no body for ${file}:`, e), null));
    if (!MADE.has(file)) p = Promise.resolve(null);
    else if (isRest(file)) {
      p = ahead.hold(get());
      rests = Promise.all([rests, p]);
    } else {
      p = new Promise((done) => blows.push({ file, go: () => get().then(done) }));
      void fetchBlows();
    }
    p = p.then((b) => {
      hasCome(file, b);
      return b;
    });
    asked.set(file, p);
  }
  return p;
}

/** A thing somebody holds (things.ts), its grip where a body has its feet; fetched after every blow asked for by then, and null where it did not come. */
export function loadThing(path: string): Promise<Body | null> {
  const get = async (): Promise<Body> => {
    const [bin, sheet] = await Promise.all([bytes(fileAt(`${path}.bin`)), again(() => new THREE.TextureLoader().loadAsync(fileAt(`${path}.webp`)))]);
    const read = await unpack(bin);
    const [x, y] = read.head.joints[0]!;
    return bodyWith(read, sheet, { x, y });
  };
  return new Promise((done) => {
    blows.push({ file: path, go: () => get().catch((e: unknown) => (console.error(`no ${path}:`, e), null)).then(done) });
    void fetchBlows();
  });
}

/**
 * The folds of a resting body's cloth (relief.ts), asked for once everybody stands: until they have come his own round
 * shape is lit without them. A blow's come with its body, which is fetched after everybody's rest as it is.
 */
export const loadFolds = (file: string): Promise<unknown> => (isRest(file) ? ahead.settled().then(() => loadRelief(file)) : Promise.resolve());

/** Until it has come he is an outline in the dark. */
async function fetchBody(file: string, feet: Feet): Promise<Body> {
  const [bin, sheet] = await Promise.all([bytes(fileAt(`bodies/${file}.bin`)), again(() => new THREE.TextureLoader().loadAsync(fileAt(`bodies/${file}.webp`))), isRest(file) ? null : loadRelief(file)]);
  return bodyWith(await unpack(bin), sheet, feet);
}

/** A body from its file's two halves, read. */
export function bodyWith({ head, mesh }: { readonly head: Head; readonly mesh: Mesh }, sheet: THREE.Texture, feet: Feet): Body {
  sheet.flipY = false;
  sheet.colorSpace = THREE.NoColorSpace;
  sheet.anisotropy = 4;
  return bodyFrom(head, mesh, sheet, feet);
}

/** Rows of the shadow's shape, so it can bend at the waist with him. */
const ROWS = 10;

function bodyFrom(head: Head, m: Mesh, sheet: THREE.Texture, at: Feet): Body {
  const feet = { x: at.x, y: head.falls?.floor ?? at.y };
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
  const spot = shadow.getAttribute("position");
  const st = shadow.getAttribute("uv");
  for (let i = 0; i < spot.count; i++) {
    const u = spot.getX(i) + 0.5;
    const d = 0.5 - spot.getY(i);
    spot.setXYZ(i, u * sw * scale - pad - feet.x, feet.y - (d * sh * scale - pad), 0);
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
    rest: head.rest ?? null,
    stirs: (head.stirs ?? []).flatMap(({ from, to, wide, sway, every }, i) => [new THREE.Vector4(from[0] - feet.x, feet.y - from[1], to[0] - feet.x, feet.y - to[1]), new THREE.Vector4(wide, sway, (2 * Math.PI) / every, i * 1.9)]),
    runs: (head.runs ?? []).flatMap(({ box: [l, top, r, low], falls, every, hangs, light }) => [new THREE.Vector4(l - feet.x, feet.y - top, r - feet.x, feet.y - low), new THREE.Vector4(falls, 1 / every, hangs ?? 0, light ?? 0)]),
    falls: head.falls === undefined ? null : { feet: head.falls.feet.map(([x, y]) => ({ x: x - feet.x, y: feet.y - y })), knees: head.falls.knees === "back" ? -1 : 1 },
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
  /** How that body stood when it was left, where it was on its way into this one (`goes`). */
  readonly wasIn?: Pose | null;
  /** The body of the painting he goes down into, once it is there (`goes`). */
  readonly last?: Body | null;
  readonly left: number | null;
  /** Where he is in his walk: how many strides in, of how many. */
  readonly stride: Stride | null;
  /** How deep he crouches, 0 to 1: on a sill before he jumps, and as he lands. */
  readonly crouch?: number;
  /** A turn of the whole figure beside what the blow gives him, radians. */
  readonly turn?: number;
  /** In his standing body, the pose he does by its joints because it has no painting (`Act`), and the one he has just done; "" for none. */
  readonly does?: string;
  readonly did?: string;
  /** The blow he is winding up for, and how far into the wind-up he is, 0 to 1. */
  readonly winds?: Wound | null;
  /** How far the wind lifts his coat, radians, positive to the screen's right. */
  readonly wind?: number;
  /** What his blow is with a thing in his hand (things.ts), in place of his body's own `strike`; `shot`: the gun has just spoken, and throws it up. */
  readonly strike?: Strike | null;
  readonly shot?: boolean;
  /** What his joints do over a body that neither strikes nor is struck (rig.ts `Bends`). */
  readonly bends?: Bends | null;
  /** Asleep on his feet: he hangs as he is painted, and only his breath moves him. */
  readonly asleep?: boolean;
};

const ease = (u: number): number => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
/** From 1 at rest's start, over, and back to 0: a thing flung that settles. */
const settle = (t: number, rate: number, swing: number): number => Math.exp(-t * rate) * Math.cos(t * swing);
const clamp = (v: number, most: number): number => Math.max(-most, Math.min(most, v));

/** How anyone strikes, as one who faces left: his shoulders turned away with the arm drawn back, then through and a little past the painted blow. */
const BLOW: Required<Omit<Strike, "takes">> = {
  wound: { root: { y: 0.1 }, chest: { y: 0.24 }, head: { y: -0.2 }, coatA: { z: -0.12 }, coatB: { z: 0.12 } },
  past: { root: { y: -0.05 }, chest: { y: -0.12 }, head: { y: 0.08 }, coatA: { z: 0.06 }, coatB: { z: 0.1 } },
};

/** The same movement by one who faces the other way. */
const mirrored = (p: Pose): Pose => Object.fromEntries(Object.entries(p).map(([j, t]) => [j.replace(/[AB]$/, (s) => (s === "A" ? "B" : "A")), { ...t, y: -(t.y ?? 0), z: -(t.z ?? 0), across: -(t.across ?? 0) }]));

/** What a painted pose is, by its name: a blow, a blow taken, or a way of standing he goes over into and home from. */
const BLOWS = /^(attack\d?|contact|boot|force|low)$/;
const HURTS = /^(hit|hurt|stagger|defeat)$/;

/**
 * The poses a standing body can do by its joints: anyone's blow, flinch and fall, his giving up (`yield`, `beaten`), whatever else he
 * has an act of his own for (`Act`), and on his way down his stagger (`reels`; not one with a fall of his own) and his
 * going down into the painting of him beaten (`goes`: `last`, its body).
 */
export const canAct = (pose: string, body: Body | null = null, last: Body | null = null): boolean =>
  /^(attack\d?|hit|defeat|yield|beaten)$/.test(pose) || body?.acts[pose] !== undefined || (pose === "reels" ? body !== null && body.acts["defeat"] === undefined : pose === "goes" && (last?.falls ?? null) !== null);

/** How anyone who faces left strikes and flinches by his joints, where cast/<id>.json has no `acts` of his own for it. How he falls: lying.ts. */
const ACTS: Readonly<Record<"attack" | "hit", Act>> = {
  attack: {
    wound: { hips: { across: 14, up: -10 }, chest: { z: -0.14, y: 0.2 }, head: { z: 0.1, y: -0.16 }, coatA: { z: -0.1 }, coatB: { z: -0.1 } },
    lands: { hips: { across: -22, up: -8 }, chest: { z: 0.2, y: -0.1 }, head: { z: -0.06 }, upA: { z: -0.3 }, upB: { z: -0.3 }, coatA: { z: -0.16 }, coatB: { z: -0.16 } },
    past: { chest: { z: 0.05 }, head: { z: -0.03 } },
  },
  hit: { lands: { hips: { across: 16, up: -10 }, chest: { z: -0.17, y: 0.1 }, head: { z: -0.16, y: 0.06 }, upA: { z: -0.34 }, loA: { z: -0.2 }, upB: { z: 0.3 }, loB: { z: 0.2 }, coatA: { z: 0.12 }, coatB: { z: 0.12 } } },
};

/**
 * On his way home from an act, `left` of it still to go: every turn the short way round, so an arm that came over his head
 * goes straight down, and brought before him for most of the way, so it does not pass through him.
 */
const homeward = (p: Pose, left: number): Pose => Object.fromEntries(Object.entries(p).map(([j, t]) => [j, { ...t, z: round(t.z ?? 0) * left, x: (t.x ?? 0) * left, y: (t.y ?? 0) * (j.endsWith("A") || j.endsWith("B") ? Math.min(1, left * 3) : left), across: (t.across ?? 0) * left, up: (t.up ?? 0) * left }]));

const falls = new WeakMap<Body, Lying>();

/** How he lies once he is beaten; null for one who has a fall of his own (cast/<id>.json `acts`). */
export function lyingOf(body: Body, dir: 1 | -1): Lying | null {
  if (body.acts["defeat"] !== undefined) return null;
  let l = falls.get(body);
  if (l === undefined) falls.set(body, (l = lying(body, dir)));
  return l;
}

const gives = { yield: new WeakMap<Body, Act>(), beaten: new WeakMap<Body, Act>() } as const;

/** How he stands once the case is lost to him (`yield`), or as what was laid before him beats him (`beaten`). His arms take their time to sink. */
function givesUp(body: Body, dir: 1 | -1, pose: keyof typeof gives): Act {
  let a = gives[pose].get(body);
  if (a === undefined) gives[pose].set(body, (a = { lands: yielding(body, dir, body.clasp ? "" : body.arms, pose === "yield" ? "stands" : "beaten"), takes: pose === "yield" ? 0.35 : 0.28 }));
  return a;
}

/** What he does for a pose with no painting: his own, a second blow like his first where he has only one, or anyone's. */
function actOf(body: Body, pose: string, dir: 1 | -1): Act {
  const own = body.acts[pose] ?? (pose.startsWith("attack") ? (body.acts["attack"] ?? body.acts["attack1"]) : pose === "defeat" ? lyingOf(body, dir)! : pose === "yield" || pose === "beaten" ? givesUp(body, dir, pose) : undefined);
  if (own !== undefined) return own;
  const all = ACTS[pose.startsWith("attack") ? "attack" : "hit"];
  // The pixels are an ordinary man's; a figure twice as tall goes twice as far.
  const k = body.tall / 790;
  const sized = (p: Pose): Pose => Object.fromEntries(Object.entries(dir === -1 ? p : mirrored(p)).map(([j, t]) => [j, { ...t, across: (t.across ?? 0) * k, up: (t.up ?? 0) * k }]));
  return { lands: sized(all.lands), ...(all.wound ? { wound: { ...sized(body.arms === "" ? sum({}, all.wound, 1.6) : all.wound), ...cocked(body, dir) } } : {}), ...(all.past ? { past: sized(all.past) } : {}) };
}

/**
 * How a fist is drawn back as a blow is wound up, in shares of his height: 65 px of the page or more. A hand that hangs
 * before him goes up beside his jaw, `lifted` from his shoulder, as back it would go through his own coat; what both hands
 * hold is `heaved`.
 */
const COCKED = { back: [0.165, 0.03], heaved: [0.07, 0.14], lifted: [-0.08, 0.12] } as const;

/**
 * The arm that strikes, drawn back: the one that holds his weapon, or the one away from the man he hits. It goes from
 * wherever it is painted, hanging, folded or already over his head, so its turns are found from where the hand goes.
 */
function cocked(body: Body, dir: 1 | -1): Pose {
  const rear = dir === -1 ? "B" : "A";
  const arm = [body.holds, rear, rear === "A" ? "B" : "A"].find((a): a is "A" | "B" => a !== "" && body.arms.includes(a));
  if (arm === undefined) return {};
  const at = (j: Joint): THREE.Vector3 => body.joints[JOINTS.indexOf(j)]!;
  const [hip, knee, ankle] = [at(`up${arm}`), at(`lo${arm}`), at(`hand${arm}`)];
  const limb = { hip, knee, ankle, thigh: Math.hypot(knee.x - hip.x, knee.y - hip.y), shin: Math.hypot(ankle.x - knee.x, ankle.y - knee.y) };
  const how = body.clasp && body.holds !== "" ? "heaved" : arm !== rear && ankle.y < hip.y ? "lifted" : "back";
  // One held folded at his shoulder, or painted toward you, goes back by the elbow and stays as it is bent.
  if (how !== "heaved" && Math.min(limb.shin / limb.thigh, Math.hypot(ankle.x - hip.x, ankle.y - hip.y) / (limb.thigh + limb.shin)) < 0.4) return { [`up${arm}`]: { z: -dir * 0.6 } };
  const from = how === "lifted" ? hip : ankle;
  const [back, up] = COCKED[how];
  const to = { x: from.x - dir * back * body.tall, y: from.y + up * body.tall };
  // Lifted, his elbow stays low before him.
  const { upper, lower } = folded(limb, hip, to, dir, body.tall, how === "lifted" ? (dir === 1 ? -1 : 1) : undefined);
  const bend = round(lower - upper);
  return { [`up${arm}`]: { z: upper }, [`lo${arm}`]: { z: how === "lifted" ? bend : clamp(bend, BEND.blow.lo) } };
}

/**
 * Seconds he takes to go down by his joints, and how far down he is `s` seconds into it: faster and faster, with a small
 * bounce as he lands. The blow has him leaning already as he starts: from upright he stood up straight again before he fell.
 */
const FALLS = FALL_LANDS_MS / 1000;
const LEANT = 0.24;
export const down = (s: number): number => (s < FALLS ? LEANT + (1 - LEANT) * (s / FALLS) ** 1.7 : 1 - 0.05 * settle(s - FALLS, 9, 20) * Math.min(1, (s - FALLS) * 30));

/**
 * Struck down, a boss reels before he falls: a step back with the foot behind him and one with the other, his arms out for a
 * hold and then sinking, and as the second foot is down its knee gives and catches him once more. The stage moves him
 * (director.ts `reel`), so his feet keep to where they stand on the floor. `u`: how far into it he is, 0 to 1.
 */
function reeling(body: Body, dir: 1 | -1, u: number): { readonly turns: Pose; readonly feet: readonly Point[] } {
  const back = REELS.back * body.tall;
  const gone = goneBack(u);
  const out = Math.sin(Math.PI * smooth(0, 0.75, u));
  const gives = smooth(0.55, 0.85, u) - 0.25 * smooth(0.85, 1, u);
  const rear = dir === -1 ? 1 : -1;
  const [a, b] = body.ankles;
  const first = a == null || b == null || a.x * rear > b.x * rear ? 0 : 1;
  return {
    turns: {
      hips: { z: dir * (0.07 * out - 0.03 * gives), across: -dir * back * 0.3 * out, up: -REELS.gives * body.tall * gives },
      chest: { z: dir * (0.13 * out - 0.12 * gives), y: -dir * 0.1 * out },
      head: { z: dir * (0.08 * out - 0.2 * gives) },
      upA: { z: -0.42 * out },
      loA: { z: -0.2 * out },
      upB: { z: 0.42 * out },
      loB: { z: 0.2 * out },
      coatA: { z: dir * 0.1 * out },
      coatB: { z: dir * 0.1 * out },
    },
    feet: [0, 1].map((i) => {
      const step = i === first ? u / 0.42 : (u - 0.4) / 0.38;
      return { x: -dir * back * (smooth(0, 1, step) - gone), y: 0.035 * body.tall * Math.sin(Math.PI * Math.min(1, Math.max(0, step))) };
    }),
  };
}

const sinks = new WeakMap<Body, { readonly into: Body; readonly lands: Pose }>();

/** Where his standing body is when it covers the painting `into` of him beaten: his seat where that one's is, his back, head and arms the way they are painted. */
function downInto(body: Body, into: Body): Pose {
  const had = sinks.get(body);
  if (had?.into === into) return had.lands;
  const lands = { ...carriedOver(into, body, "blow") };
  const [a, b] = [into.joints[1]!, body.joints[1]!];
  lands.hips = { ...lands.hips, across: a.x - b.x, up: a.y - b.y };
  sinks.set(body, { into, lands });
  return lands;
}

/** How far down he is `s` seconds into going down: faster and faster until he lands. */
export const sinking = (s: number): number => Math.min(1, s / FALLS) ** 1.8;

/** A stride: how far a foot goes forward and back and how high it is lifted as it comes (shares of his height), his arms against his legs and his coat after them (radians). */
const STRIDE = { foot: 0.1, lift: 0.028, arm: 0.1, coat: 0.06 } as const;
/** The same of one who runs: his arms bent and going, his trunk before his feet, and lower on his knees. */
const RUN = { foot: 0.2, lift: 0.13, arm: 0.75, bent: 1.25, lean: 0.2, low: 0.05, coat: 0.16 } as const;

/** How far he is into and out of a walk: he comes out of standing into the first stride, and back into it at the last. */
const under = (s: Stride): number => (s.runs === true ? Math.min(1, s.at * 1.5) : Math.min(1, s.at * 3, (s.of - s.at) * 3));

/** What a walk does to him above his legs: his arms swing against them and his coat trails. */
function walking(body: Body, s: Stride, dir: 1 | -1): Pose {
  if (s.runs === true) return running(body, s, dir);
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

/** Down on his knees' spring, his back bent over them and his arms out before him. */
const CROUCHED = (body: Body, dir: 1 | -1): Pose => ({
  hips: { up: -0.2 * body.tall, across: -dir * 0.05 * body.tall, z: -dir * 0.24 },
  chest: { z: -dir * 0.3 },
  head: { z: dir * 0.34 },
  upA: { z: dir * 0.35 },
  upB: { z: dir * 0.35 },
  coatA: { z: dir * 0.3 },
  coatB: { z: dir * 0.3 },
});

/** What a run does to him: every arm that is free swings bent from the shoulder, against the leg on its side, from wherever it is painted. */
function running(body: Body, s: Stride, dir: 1 | -1): Pose {
  const k = under(s);
  const swing = Math.sin(s.at * Math.PI);
  const arm = (a: "A" | "B"): Pose => {
    if (body.clasp && body.holds !== "") return {};
    // Hanging, then as far as the swing has it, and the forearm forward of it.
    const upper = -Math.PI / 2 + dir * RUN.arm * swing * (a === "A" ? -1 : 1);
    const z = round(upper - (body.points[`up${a}`] ?? upper));
    return { [`up${a}`]: { z: k * clamp(z, BEND.blow.up) }, [`lo${a}`]: { z: k * clamp(round(upper + dir * RUN.bent - (body.points[`lo${a}`] ?? upper)) - z, BEND.blow.lo) } };
  };
  return {
    hips: { up: -RUN.low * body.tall * k, z: -dir * 0.4 * RUN.lean * k },
    chest: { z: -dir * 0.6 * RUN.lean * k, y: 0.14 * swing * k },
    head: { z: dir * 0.5 * RUN.lean * k },
    ...arm("A"),
    ...arm("B"),
    coatA: { z: -dir * RUN.coat * k * (0.7 + 0.3 * swing) },
    coatB: { z: -dir * RUN.coat * k * (0.7 - 0.3 * swing) },
  };
}

type Point = { readonly x: number; readonly y: number };
/** How far each foot is off where it is painted, and to which side the knees go. */
type Steps = { readonly off: readonly Point[]; readonly knees: 1 | -1 };

/**
 * How far a painted limb's two halves turn so that it reaches from `from` to `to`, or as near as it is long. Its middle bends
 * the way it is painted, or `dir`'s way where it is painted straight; `bend` has it bend the way asked for.
 */
function folded(limb: { readonly hip: Point; readonly knee: Point; readonly ankle: Point; readonly thigh: number; readonly shin: number }, from: Point, to: Point, dir: 1 | -1, tall: number, bend?: 1 | -1): { readonly upper: number; readonly lower: number } {
  const { hip, knee, ankle, thigh, shin } = limb;
  const far = Math.min(thigh + shin - 0.01, Math.max(Math.abs(thigh - shin) + 0.01, Math.hypot(to.x - from.x, to.y - from.y)));
  const way = Math.atan2(to.y - from.y, to.x - from.x);
  const angle = (reach: number): number => Math.acos(Math.max(-1, Math.min(1, (thigh * thigh + reach * reach - shin * shin) / (2 * thigh * reach))));
  // Which side of the line from end to end its middle is painted on, and how far off it.
  const long = Math.hypot(ankle.x - hip.x, ankle.y - hip.y);
  const off = (ankle.x - hip.x) * (knee.y - hip.y) - (ankle.y - hip.y) * (knee.x - hip.x);
  const painted = angle(long);
  const bent = bend ?? (Math.abs(off) > 0.02 * tall * long ? Math.sign(off) : dir);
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
 * painted straight). `feet`: how far each is off that place, and which way the knees go meanwhile.
 */
export function planted(body: Pick<Body, "joints" | "ankles" | "tall">, hips: Turn, stride: Move["stride"], dir: 1 | -1, feet: Steps | null = null): Pose {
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
      const { foot, lift } = stride.runs === true ? RUN : STRIDE;
      ax += dir * foot * body.tall * Math.sin(u) * under(stride);
      ay += lift * body.tall * Math.max(0, Math.cos(u)) * under(stride);
    }
    const off = feet?.off[i];
    if (off !== undefined) [ax, ay] = [ax + off.x, ay + off.y];
    const thigh = Math.hypot(knee.x - hip.x, knee.y - hip.y);
    const shin = Math.hypot(ankle.x - knee.x, ankle.y - knee.y);
    const reach = thigh + shin - 0.01;
    over = Math.max(over, hy - ay - Math.sqrt(Math.max(0, reach * reach - (ax - hx) ** 2)));
    legs.push({ side, hip, knee, ankle, hx, hy, ax, ay, thigh, shin });
  }
  if (legs.length === 0) return out;
  out.hips = { ...hips, up: (hips.up ?? 0) - over };
  for (const { side, hip, knee, ankle, hx, hy: high, ax, ay, thigh, shin } of legs) {
    const { upper, lower } = folded({ hip, knee, ankle, thigh, shin }, { x: hx, y: high - over }, { x: ax, y: ay }, dir, body.tall, feet?.knees);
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

const backs = new WeakMap<Body, Body>();

/** Somebody's body as it stands seen the other way round, for what comes out of it to be carried over from (`carriedOver`). */
export function reversed(b: Body): Body {
  let r = backs.get(b);
  if (r === undefined) {
    const across = (j: Joint): Joint => j.replace(/[AB]$/, (s) => (s === "A" ? "B" : "A")) as Joint;
    const points = Object.fromEntries(Object.entries(b.points).map(([j, a]) => [across(j as Joint), round(Math.PI - a)]));
    const joints = JOINTS.map((j) => b.joints[JOINTS.indexOf(across(j))]!).map((v) => new THREE.Vector3(-v.x, v.y, v.z));
    backs.set(b, (r = { ...b, points, joints, holds: b.holds === "" ? "" : b.holds === "A" ? "B" : "A" }));
  }
  return r;
}

/**
 * What puts `to`'s limbs where `from`'s were: each turned to point the way his did, his hips where they stood. Into a blow
 * the arm that holds his weapon follows the one that held it, so the blow comes out of where the weapon was. `stood`: how
 * `from` had moved from where it is painted.
 */
export function carriedOver(from: Body, to: Body, into: "blow" | "home", stood: Pose = {}): Pose {
  const cross = into === "blow" && from.holds !== "" && to.holds !== "" && from.holds !== to.holds;
  const his = (j: Joint): Joint => (cross && /[AB]$/.test(j) ? ((j.slice(0, -1) + (j.endsWith("A") ? "B" : "A")) as Joint) : j);
  const turned = (j: Joint): number => (stood[j]?.z ?? 0) + (HANGS[j] === null ? 0 : turned(HANGS[j]!));
  const world: Partial<Record<Joint, number>> = {};
  const out: Partial<Record<Joint, Turn>> = {};
  // One who lies along the ground and is painted turned right round has nothing to carry over: he would rear up on the way.
  if (Math.abs(round((from.points.hips ?? 0) - (to.points.hips ?? 0))) > Math.PI / 2) return out;
  for (const j of JOINTS) {
    const now = to.points[j];
    if (now === undefined) continue;
    const by = round((from.points[his(j)] ?? now) + turned(his(j)) - now);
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
  out.hips = { ...out.hips, across: clamp(a.x + (stood.hips?.across ?? 0) - b.x, 0.14 * to.tall), up: clamp(a.y + (stood.hips?.up ?? 0) - b.y, 0.16 * to.tall) };
  // A hung coat hangs: it does not lean with the shoulders it lies on.
  for (const c of ["coatA", "coatB"] as const) out[c] = { z: -0.3 * (world.chest ?? 0) };
  return out;
}

/** Where one who is no living man is at rest: still, but for what he does by turns (`Slow`). */
function slowly(does: readonly Slow[], t: number): Pose {
  let out: Pose = {};
  for (const { every, at = 0, takes, to } of does) {
    const u = ((((t - at) % every) + every) % every) / takes;
    if (u < 1) out = sum(out, to, smooth(0, 0.35, u) * (1 - smooth(0.6, 1, u)));
  }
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
  const rest: Pose = body.rest !== null ? slowly(body.rest, t) : {
    root: { y: 0.03 * sway },
    hips: { y: 0.05 * sway },
    chest: { y: 0.09 * sway, x: 0.012 * breath },
    head: { y: -0.1 * late, x: 0.02 * breath },
    upA: { z: 0.018 * breath, y: 0.03 * late },
    loA: { z: 0.02 * late },
    upB: { z: -0.018 * breath, y: 0.03 * late },
    loB: { z: -0.02 * late },
    coatA: { y: -0.05 * late, z: 0.02 * late - 0.5 * m.lean + (m.wind ?? 0) },
    coatB: { y: -0.05 * late, z: 0.02 * late - 0.5 * m.lean + 0.7 * (m.wind ?? 0) },
  };
  if (m.asleep === true) {
    // Slower and deeper than anyone awake: his shoulders go up with it, and his head is lifted a little and sinks again.
    const deep = Math.sin(t * 1.05);
    Object.assign(rest, { root: { y: 0.015 * sway }, hips: {}, chest: { x: 0.024 * deep, up: 1.5 * deep }, head: { z: dir * 0.045 * deep, x: 0.02 * deep } });
  }
  let out = rest;
  const before = m.was === null ? null : carriedOver(m.was, body, blow ? "blow" : "home");
  const does = m.does ?? "";
  if (does !== "") {
    // No painting of it: he does it by his joints, from where he stands.
    if (does === "reels" || does === "goes") return falling(body, m, rest, dir);
    const act = actOf(body, does, dir);
    if (does === "move") {
      const back = 0.5 + 0.5 * Math.cos(s * 2 * Math.PI * (act.beats ?? 1.5));
      out = sum(sum(rest, act.wound ?? {}, back * ease(s / 0.15)), act.lands, (1 - back) * ease(s / 0.15));
    } else if (does === "defeat") {
      const l = lyingOf(body, dir);
      const u = down(s);
      const reeled = m.did === "reels";
      const from = reeled ? reeling(body, dir, 1).turns : actOf(body, m.did === "beaten" ? "beaten" : "hit", dir).lands;
      out = sum(sum(rest, act.lands, u), from, reeled || m.did === "beaten" ? 1 - u : 1 - Math.min(1, s / 0.12));
      // His feet go out from under him, and whatever of him is lowest is on the floor.
      if (l !== null) return limits(body, sum(out, { root: { up: liftAt(l, u) } }), m, null, false);
    }
    else if (does === "hit") {
      const from = m.did === undefined || m.did === "" ? null : actOf(body, m.did, dir).lands;
      out = sum(rest, act.lands, act.rocks === true ? settle(s, 4, 13) : 0.8 + 0.2 * settle(s, 7, 14));
      if (from !== null) out = sum(out, from, 0.4 * (1 - ease(s / 0.09)));
    } else {
      // As a painted blow below: almost there as the stage cuts to it, so that it is his fist and no drawn back arm that meets the one struck.
      const u = ease((s + (act.takes === undefined ? 0.03 : 0.012)) / (act.takes ?? 0.07));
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
    if (m.stride !== null) out = sum(out, walking(body, m.stride, dir));
    if (m.crouch !== undefined && m.crouch > 0) out = sum(out, CROUCHED(body, dir), m.crouch);
    const bends = m.bends ?? null;
    if (bends !== null) out = sum(out, (bends.by < 0 ? bends.gesture.under : bends.gesture.over) ?? {}, Math.abs(bends.by));
  } else if (blow) {
    // The stage cuts to a strike as it lands, so his arm, drawn back until then, is almost there; a raise (one with a
    // contact painting to come) takes its time.
    const raise = kind !== "contact" && MADE.has(m.file.replace(/\w+$/, "contact"));
    const strike = m.strike ?? body.strike;
    const through = strike?.takes ?? (raise ? 0.16 : 0.07);
    // One who comes at his man in this painting has it drawn back until he is there; his legs are in it by then.
    const comes = m.winds?.comes;
    const u = comes !== undefined ? 0 : ease((s + (through > 0.07 ? 0.012 : 0.03)) / through);
    const rest = 1 - ease((s - through - 0.03) / 0.3);
    const its = (p: "wound" | "past"): Pose => strike?.[p] ?? (dir === -1 ? BLOW[p] : mirrored(BLOW[p]));
    const wound = its("wound");
    const past = its("past");
    // A gun comes level, and only its shot throws it past that.
    out = m.shot === undefined ? sum(sum(out, wound, 1 - u), past, u * rest) : m.shot ? sum(out, past, Math.exp(-7 * s)) : sum(out, wound, 1 - u);
    if (before !== null) out = sum(out, before, 0.62 * (1 - (comes === undefined ? u : ease(comes))));
  } else {
    if (m.wasIn != null && m.was !== null) {
      // He came down into it, and it is the floor that stops him: what hangs on him goes on a little, and comes back.
      const jolt = Math.exp(-s * 9) * Math.sin(s * 22);
      out = sum(out, { chest: { x: 0.07 * jolt, z: -dir * 0.03 * jolt }, head: { x: 0.12 * jolt, z: -dir * 0.05 * jolt }, upA: { z: 0.08 * jolt }, upB: { z: -0.08 * jolt }, coatA: { z: -0.1 * jolt }, coatB: { z: 0.1 * jolt } });
      return limits(body, sum(out, carriedOver(m.was, body, "home", m.wasIn), 1 - ease((s + 0.012) / 0.16)), m, null);
    }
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

/** On his way down on his feet: his stagger, or his going down from there, from his bow, or from the blow, into the painting of him beaten. */
function falling(body: Body, m: Move, rest: Pose, dir: 1 | -1): Pose {
  const s = Math.max(0, m.since);
  // Out of the blow that felled him, painted or not.
  const hit = m.was !== null ? carriedOver(m.was, body, "home") : m.did === "hit" || m.did === "beaten" ? actOf(body, m.did, dir).lands : {};
  const left = m.did === "beaten" ? 1 - sinking(s) : 1 - ease(s / 0.16);
  const into = m.last ?? null;
  const knees = (dir * (into?.falls?.knees ?? 1)) as 1 | -1;
  if (m.does === "reels" || into === null) {
    const { turns, feet } = reeling(body, dir, Math.min(1, (s * 1000) / REELS.ms));
    return limits(body, sum(sum(rest, turns), hit, left), m, null, true, { off: feet, knees });
  }
  const u = sinking(s);
  const reeled = m.did === "reels" ? reeling(body, dir, 1) : { turns: hit, feet: [] };
  const out = sum(sum(rest, reeled.turns, m.did === "reels" ? 1 - u : left), downInto(body, into), u);
  // The foot on that side of him goes to the one painted on that side; they are on their way before his weight is.
  const goes = smooth(0.1, 0.95, s / FALLS);
  const across = (p: readonly (Point | null)[]): number[] => [0, 1].sort((a, b) => (p[a]?.x ?? 0) - (p[b]?.x ?? 0));
  const [his, painted] = [across(body.ankles), across(into.falls!.feet)];
  const off = [0, 1].map((i): Point => {
    const from = body.ankles[i] ?? null;
    const to = into.falls!.feet[painted[his.indexOf(i)]!];
    const k = reeled.feet[i] ?? { x: 0, y: 0 };
    return from === null || to === undefined ? k : { x: k.x + (to.x - from.x - k.x) * goes, y: k.y + (to.y - from.y - k.y) * goes };
  });
  return limits(body, out, m, null, true, { off, knees });
}

/** The turns as he can take them: only the limbs cut free move and no turn goes past the paint. While he `stands`, his second hand stays on what both hold and his feet are planted. */
function limits(body: Body, out: Pose, m: Move, stride: Move["stride"], stands = true, feet: Steps | null = null): Pose {
  const dir = m.file.endsWith(".left") ? -1 : m.side;
  for (const arm of ["A", "B"] as const) if (!body.arms.includes(arm)) for (const j of ["up", "lo", "hand"] as const) (out as Partial<Record<Joint, Turn>>)[`${j}${arm}`] = {};
  if (stands) Object.assign(out, gripping(body, out, dir));
  // Never past the views the paint holds.
  const y = (j: Joint): number => out[j]?.y ?? 0;
  const whole = y("root") + y("hips") + y("chest");
  const k = Math.min(1, MOST.body / Math.max(1e-6, Math.abs(whole)));
  const held: Partial<Record<Joint, Turn>> = { ...out };
  for (const j of ["root", "hips", "chest"] as const) held[j] = { ...out[j], y: y(j) * k };
  held.head = { ...out.head, y: clamp(y("head"), MOST.head) };
  if (stands) Object.assign(held, planted(body, held.hips ?? {}, stride, dir, feet));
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

/** A place on a body, from its feet, in the painting's pixels. */
type At = { readonly x: number; readonly up: number };
/**
 * How far a body reaches from its feet in a pose, in the painting's pixels: to each side and how high up there, the top of
 * his head, and to each side what he strikes with: his hands and what they hold, and where these are not ahead of his feet,
 * as far as he reaches.
 */
export type Reach = { readonly left: number; readonly leftUp: number; readonly right: number; readonly rightUp: number; readonly head: At; readonly strikes: { readonly left: At; readonly right: At } };

const HANDS: ReadonlySet<Joint> = new Set<Joint>(["loA", "handA", "loB", "handB"]);

const reaches = new WeakMap<Body, Map<string, Reach>>();

/** Every place of his body as an act of his lands (`Act.lands`), from his feet. `painted`: the body is made from the painting of the act itself, and stands as it is. */
function placesIn(body: Body, does: string, side: 1 | -1, painted: boolean): { readonly bone: THREE.BufferAttribute; readonly at: Float32Array } {
  const at = JOINTS.map(() => new THREE.Matrix4());
  const l = !painted && does === "defeat" ? lyingOf(body, side) : null;
  if (!painted) pose(body, limits(body, sum(l === null ? {} : { root: { up: liftAt(l, 1) } }, actOf(body, does, side).lands), { file: "", now: 0, since: 0, lean: 0, side, was: null, left: null, stride: null }, null, l === null), at);
  const [p, bone, weight] = (["position", "bone", "weight"] as const).map((n) => body.geometry.getAttribute(n)) as [THREE.BufferAttribute, THREE.BufferAttribute, THREE.BufferAttribute];
  const v = new THREE.Vector3();
  const q = new THREE.Vector3();
  const out = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    q.set(0, 0, 0);
    for (let k = 0; k < 3; k++) if (weight.getComponent(i, k) > 0) q.addScaledVector(v.fromBufferAttribute(p, i).applyMatrix4(at[bone.getComponent(i, k)]!), weight.getComponent(i, k));
    out[i * 2] = q.x;
    out[i * 2 + 1] = q.y;
  }
  return { bone, at: out };
}

/** Where he reaches as an act of his lands: what a blow is aimed by, as a painted one is by its outline. */
export function reachIn(body: Body, does: string, side: 1 | -1, painted = false): Reach {
  let had = reaches.get(body);
  if (had === undefined) reaches.set(body, (had = new Map()));
  let r = had.get(does);
  if (r === undefined) {
    const { bone, at } = placesIn(body, does, side, painted);
    const o = { left: 0, leftUp: 0, right: 0, rightUp: 0, x: 0, up: 0 };
    const strikes: { left: At | null; right: At | null } = { left: null, right: null };
    for (let i = 0; i < bone.count; i++) {
      const [x, y] = [at[i * 2]!, at[i * 2 + 1]!];
      if (x < o.left) [o.left, o.leftUp] = [x, y];
      if (x > o.right) [o.right, o.rightUp] = [x, y];
      if (HANDS.has(JOINTS[bone.getX(i)]!)) {
        if (x < (strikes.left?.x ?? 0)) strikes.left = { x, up: y };
        if (x > (strikes.right?.x ?? 0)) strikes.right = { x, up: y };
      }
      if (y > o.up && bone.getX(i) === JOINTS.indexOf("head")) [o.x, o.up] = [x, y];
    }
    r = { left: o.left, leftUp: o.leftUp, right: o.right, rightUp: o.rightUp, head: { x: o.x, up: o.up }, strikes: { left: strikes.left ?? { x: o.left, up: o.leftUp }, right: strikes.right ?? { x: o.right, up: o.rightUp } } };
    had.set(does, r);
  }
  return r;
}

/** His outline in a pose as squares of paper, `cell` of the painting's pixels each, the first at `left` and `low` from his feet. */
export type Outline = { readonly cell: number; readonly left: number; readonly low: number; readonly cols: number; readonly rows: number; readonly full: Uint8Array };

/** So many squares to his height; what of him is `solid` of his height tall is his body, and no hand, stick or toe; a fist is so much of it high to each side of its middle. */
const OUTLINE = { squares: 96, solid: 0.15, high: 0.05 } as const;

const outlines = new WeakMap<Body, Map<string, Outline>>();

/** His outline as an act of his lands (`reachIn`). */
export function outlineIn(body: Body, does: string, side: 1 | -1, painted = false): Outline {
  let had = outlines.get(body);
  if (had === undefined) outlines.set(body, (had = new Map()));
  let o = had.get(does);
  if (o === undefined) had.set(does, (o = outlineOf(placesIn(body, does, side, painted).at, body.geometry.index?.array ?? null, body.tall / OUTLINE.squares)));
  return o;
}

/** The squares the triangles of `at` (x and up by turns) lie over. */
export function outlineOf(at: Float32Array, index: ArrayLike<number> | null, cell: number): Outline {
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < at.length; i += 2) {
    x0 = Math.min(x0, at[i]!);
    x1 = Math.max(x1, at[i]!);
    y0 = Math.min(y0, at[i + 1]!);
    y1 = Math.max(y1, at[i + 1]!);
  }
  const cols = Math.max(1, Math.ceil((x1 - x0) / cell));
  const rows = Math.max(1, Math.ceil((y1 - y0) / cell));
  const full = new Uint8Array(cols * rows);
  const n = index?.length ?? at.length / 2;
  const [X, Y] = [[0, 0, 0], [0, 0, 0]];
  for (let t = 0; t + 2 < n; t += 3) {
    for (let k = 0; k < 3; k++) {
      const i = index === null ? t + k : index[t + k]!;
      X[k] = (at[i * 2]! - x0) / cell;
      Y[k] = (at[i * 2 + 1]! - y0) / cell;
    }
    // Every square one of its corners lies in, and those whose middle it covers.
    for (let k = 0; k < 3; k++) full[Math.min(rows - 1, Math.floor(Y[k]!)) * cols + Math.min(cols - 1, Math.floor(X[k]!))] = 1;
    const area = (Y[1]! - Y[2]!) * (X[0]! - X[2]!) + (X[2]! - X[1]!) * (Y[0]! - Y[2]!);
    if (Math.abs(area) < 1e-9) continue;
    for (let y = Math.max(0, Math.floor(Math.min(...Y))); y <= Math.min(rows - 1, Math.max(...Y)); y++)
      for (let x = Math.max(0, Math.floor(Math.min(...X))); x <= Math.min(cols - 1, Math.max(...X)); x++) {
        const u = ((Y[1]! - Y[2]!) * (x + 0.5 - X[2]!) + (X[2]! - X[1]!) * (y + 0.5 - Y[2]!)) / area;
        const v = ((Y[2]! - Y[0]!) * (x + 0.5 - X[2]!) + (X[0]! - X[2]!) * (y + 0.5 - Y[2]!)) / area;
        if (u >= 0 && v >= 0 && u + v <= 1) full[y * cols + x] = 1;
      }
  }
  return { cell, left: x0, low: y0, cols, rows, full };
}

/**
 * Where his body begins `up` above his feet for whoever comes from `side`: whatever he holds out before him there is passed.
 * Above his head and below his feet, where he begins nearest to it.
 */
export function beginsAt(o: Outline, up: number, side: 1 | -1): number | null {
  const { cell, cols, rows, full } = o;
  const tall = Math.round(OUTLINE.solid * OUTLINE.squares);
  const band = Math.round(OUTLINE.high * OUTLINE.squares);
  const at = Math.floor((up - o.low) / cell);
  const run = (x: number, y: number): number => {
    if (y < 0 || y >= rows || full[y * cols + x] === 0) return 0;
    let [a, b] = [y, y];
    while (a > 0 && full[(a - 1) * cols + x] === 1) a--;
    while (b < rows - 1 && full[(b + 1) * cols + x] === 1) b++;
    return b - a + 1;
  };
  for (let off = 0; off < rows + Math.abs(at); off++)
    for (const y of off === 0 ? [at] : [at - off, at + off])
      for (let i = 0; i < cols; i++) {
        const x = side === 1 ? cols - 1 - i : i;
        let most = 0;
        for (let k = -band; k <= band; k++) most = Math.max(most, run(x, y + k));
        if (most >= tall) return o.left + (side === 1 ? x + 1 : x) * cell;
      }
  return null;
}

/** The furthest of him to `side`, whatever it is, between `low` and `high` above his feet; null where there is nothing of him. */
export function endsAt(o: Outline, low: number, high: number, side: 1 | -1): number | null {
  const { cell, cols, rows, full } = o;
  const [a, b] = [low, high].map((up) => Math.floor((up - o.low) / cell));
  for (let i = 0; i < cols; i++) {
    const x = side === 1 ? cols - 1 - i : i;
    for (let y = Math.max(0, a!); y <= Math.min(rows - 1, b!); y++) if (full[y * cols + x] === 1) return o.left + (side === 1 ? x + 1 : x) * cell;
  }
  return null;
}
