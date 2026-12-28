// What moves of Mother Holdfast's rule besides the animals. Each strike of hers is one of her arms, and one that reaches
// Maren does not go back: it closes on a ring that stood open round one of Maren's arms from the first turn, and stays
// there across the water. The fifth ring is the wide one round Maren's middle, and it draws in when she squeezes. With that
// shut she lets go of Whisk, the jelly drifts off with its light, and it is tighter every turn. State and motion only, as
// boss.ts is; what it looks like is skin-holdfast.ts's.

import type { StrikeRef } from "../../mechanics/types.ts";
import { TEARS } from "../ends.ts";
import { FIG } from "../shape.tsx";
import type { Inside } from "./fate.ts";
import type { Pt } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";
import { gripOn } from "./parting.ts";
import type { Actor, LaneNow, Moving, Scene } from "./scene.ts";
import { follow } from "./scene.ts";
import { byHunter, hunterTag } from "./stand.ts";

/** One of her arms that is out in the water: in a strike's lane, round Maren (`ring`: which ring it has shut), or on its way home. */
export type Reach = Moving & {
  /** Its place under her body, 0 to 7. */
  readonly root: number;
  ref: StrikeRef | null;
  ring: number | null;
  x: number;
  y: number;
  /** How far out of her it is, how far round its ring, how much it lashes, and how limp it hangs: 0 to 1. */
  out: number;
  round: number;
  lash: number;
  limp: number;
};
/** The jelly on its way off, from where she had it. */
export type Adrift = { readonly at: number; readonly from: Pt };
export type HoldNow = Moving & {
  reach: Reach[];
  /** How many arms are round Maren, whom she has in one of hers, and whether she has let go of him, as far as it has been told. */
  arms: number;
  has: Inside | null;
  let: boolean;
  /** When she opened the arm he was in, while he sinks out of it. */
  opened: number;
  /** How far she has turned, 0 to 1: her arms empty and her eyes wide. The light goes and the cold comes in behind that. */
  turn: number;
  cold: number;
  /** How tight the ring round Maren's middle is, and when it was last drawn tighter. */
  tight: number;
  squeezed: number;
  jelly: Adrift | null;
  /** When Maren pulled out of her arm the one she still had, as she went down. */
  freed: number | null;
  /** Under which root the arm of hers is that has an arm of Maren's in it, once Maren has left it. */
  left: number | null;
  /** How far each ring still open shows. */
  rings: { v: Record<string, number>; k: number }[];
};
export const ARMS = 8;
/** How high Whisk is drawn in her arm. */
export const HELD = 60;
export const newHold = (): HoldNow => ({ v: {}, reach: [], arms: 0, has: null, let: false, opened: -9, turn: 0, cold: 0, tight: 0, squeezed: -9, jelly: null, freed: null, left: null, rings: Array.from({ length: ARMS }, () => ({ v: {}, k: 0 })) });

/** The fifth: round her middle, wider than the others. */
export const MIDDLE = 4;
/** Which of Maren's arms each ring is round (skin/cephalopods.ts `maren`), the middle one for null. Her raised arm is the first: it is the one she will have to leave. */
const ROUND: readonly (number | null)[] = [4, 5, 3, 1, null, 6, 0, 2];
/** Where they are before she is first drawn, from her middle, in her own widths and heights, and which way that arm runs. */
const ABOUT: Readonly<Record<number, readonly [number, number, number]>> = { 0: [-0.33, -0.02, 2.8], 1: [-0.34, 0.14, 2.9], 2: [-0.22, 0.36, 2.4], 3: [0.14, 0.34, 1], 4: [0.3, -0.06, -0.5], 5: [0.27, 0.12, 0.2], 6: [0.1, 0.3, 1.2] };

export type RingAt = Pt & { /** Which way the arm it is round runs. */ readonly rot: number; /** Half its width across that arm, and how round it looks. */ readonly r: number; readonly deep: number };
/** Where the `i`th ring is now: on Maren's own arm as she holds it, or round her middle, tighter the harder she is squeezed. */
export function ringAt(s: Pick<Scene, "marks" | "clock" | "calm"> & { readonly boss: Pick<Scene["boss"], "hold"> }, M: Pick<Actor, "x" | "y" | "w" | "h">, i: number): RingAt {
  const on = ROUND[i]!;
  if (on === null) {
    const { tight, squeezed } = s.boss.hold;
    const t = s.clock - squeezed;
    const clench = s.calm || t < 0 ? 0 : 0.2 * smooth(0, 0.12, t) * (1 - smooth(0.3, 0.9, t));
    const beat = s.calm ? 0 : 0.03 * tight * Math.sin(s.clock * 3.4);
    return { x: M.x + M.w * 0.02, y: M.y + M.h * 0.03, rot: Math.PI / 2 - 0.12, r: M.w * lerp(0.4, 0.25, clamp(tight + clench + beat)), deep: 0.36 };
  }
  const wrist = s.marks.get(`wrist${on}`);
  const elbow = s.marks.get(`elbow${on}`);
  const [x, y, rot] = ABOUT[on]!;
  if (wrist === undefined || elbow === undefined) return { x: M.x + x * M.w, y: M.y + y * M.h, rot, r: 17, deep: 0.42 };
  return { ...wrist, rot: Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x), r: 17, deep: 0.42 };
}

/** Where an arm leaves her: from under the edge of her web; before she is first drawn, about there. */
export function rootAt(s: Pick<Scene, "marks">, H: Pick<Actor, "x" | "y" | "w" | "h" | "f" | "rot" | "s">, i: number): Pt {
  const at = s.marks.get(`root${i}`);
  if (at !== undefined) return at;
  const [x, y] = [0.02 + 0.05 * ((i * 3) % 4), 0.1 + 0.035 * (i % 5)];
  const [ax, ay] = [H.f * x * H.w, y * H.h];
  return { x: H.x + ax * Math.cos(H.rot) - ay * Math.sin(H.rot), y: H.y + ax * Math.sin(H.rot) + ay * Math.cos(H.rot) };
}

const clasp = (s: Pick<Scene, "board">) => {
  const fate = s.board.hunter?.fate ?? null;
  return fate?.word === "clasp" ? fate : null;
};
/** How hard the squeeze she shows is, as tight as it draws the ring. */
export const tightness = (n: number): number => clamp(0.2 + n / 28);
export const squeezeOf = (s: Pick<Scene, "board">): number | null => s.board.lanes.find((l) => l.flags.includes("squeeze") && l.comes)?.amount ?? null;

/** With nothing being told, it is what the board says. */
export function keepHold(now: HoldNow, s: Pick<Scene, "board">): void {
  const at = clasp(s);
  if (at === null) return;
  now.arms = at.arms;
  now.has = at.has;
  now.let = at.turned;
}

/** The strikes of hers that come down a lane and have not come yet, the first first. */
const coming = (s: Scene): readonly (readonly [StrikeRef, LaneNow])[] => [...s.lanes].filter(([ref, l]) => byHunter(ref) && l.live).sort(([a], [z]) => Number(String(a).slice(1) || 1) - Number(String(z).slice(1) || 1));

function sprout(s: Scene, H: Actor, it: Pick<Reach, "ref" | "ring">): Reach {
  const now = s.boss.hold;
  const used = new Set(now.reach.map((q) => q.root));
  const root = Array.from({ length: ARMS }, (_, i) => i).find((i) => !used.has(i)) ?? 0;
  const at = rootAt(s, H, root);
  const q: Reach = { v: {}, root, ...it, x: at.x, y: at.y, out: 0, round: 0, lash: 0, limp: 0 };
  now.reach.push(q);
  return q;
}

export function stepHold(s: Scene, dt: number): void {
  const now = s.boss.hold;
  const at = clasp(s);
  const H = s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig);
  const M = s.actor(FIG.hero);
  if (at === null || H === undefined || M === undefined) return;
  const down = H.gone || s.past.dead.has(H.id);
  follow(now, "turn", now.let ? 1 : 0, now.let ? 9 : 20, dt);
  follow(now, "cold", now.let ? 1 : 0, now.let ? 2.2 : 20, dt);
  // Open or shut, it draws in for a squeeze that is shown; once she has let go of him it never opens out again.
  const squeeze = squeezeOf(s);
  follow(now, "tight", !down && (now.let || squeeze !== null) ? tightness(squeeze ?? 0) : 0, 4, dt);

  // Each shut ring has its arm; when she is beaten all of them let go but the first.
  for (let i = 0; i < now.arms; i++) if (!now.reach.some((q) => q.ring === i)) sprout(s, H, { ref: null, ring: i });
  const lanes = down ? [] : coming(s);
  for (const [ref] of lanes) if (!now.reach.some((q) => q.ref === ref) && now.reach.filter((q) => q.ref !== null || q.ring !== null).length < ARMS) sprout(s, H, { ref, ring: null });
  for (const q of now.reach) {
    if (q.ref !== null && (down || (!lanes.some(([ref]) => ref === q.ref) && s.blow?.ref !== q.ref))) Object.assign(q, { ref: null, limp: Math.max(q.limp, 0.4) });
    if (q.ring !== null && (q.ring >= now.arms || (down && q.ring > 0))) q.ring = null;
    const root = rootAt(s, H, q.root);
    if (q.ring !== null) {
      const to = ringAt(s, M, q.ring);
      follow(q, "x", to.x, s.board.playing ? 17 : 13, dt);
      follow(q, "y", to.y, s.board.playing ? 17 : 13, dt);
      follow(q, "out", 1, 12, dt);
      const there = Math.hypot(q.x - to.x, q.y - to.y) < 26;
      follow(q, "round", there || dt > 1 ? 1 : 0, 9, dt, 0.7);
      follow(q, "lash", there ? 0 : 1, 6, dt);
      follow(q, "limp", 0, 8, dt);
      continue;
    }
    follow(q, "round", 0, 18, dt);
    const l = q.ref === null ? undefined : s.lanes.get(q.ref);
    if (l !== undefined) {
      const { way, lane } = l.way;
      const struck = s.blow?.ref === q.ref && l.surge > 0;
      // At rest it hangs in the head of its lane, its end out past what the strike says it is.
      const rests = Math.min(Math.max(120, l.stop - 90), hunterTag(s.board, s.m, lane) + 104 + (s.calm ? 0 : 9 * Math.sin(s.clock * 2.1 + q.root * 1.7)));
      const to = along(way, struck ? l.surge : rests);
      follow(q, "x", to.x, struck ? 60 : 9, dt);
      follow(q, "y", to.y, struck ? 60 : 9, dt);
      follow(q, "out", 1, 9, dt);
      follow(q, "lash", struck ? 1 : 0.3, 12, dt);
      follow(q, "limp", 0, 8, dt);
      continue;
    }
    // The one with Maren's arm in it curls up with that before her, and keeps it.
    if (q.root === now.left) {
      const grip = gripOn("holdfast", H);
      follow(q, "x", grip.x, 6, dt);
      follow(q, "y", grip.y, 6, dt);
      follow(q, "lash", 0, 6, dt);
      follow(q, "limp", 0, 8, dt);
      follow(q, "out", 1, 12, dt);
      continue;
    }
    // Stopped whole, or done with: it goes slack and slides back into her.
    follow(q, "x", root.x, 5.5, dt);
    follow(q, "y", root.y + 10, 5.5, dt);
    follow(q, "lash", 0.5, 6, dt);
    follow(q, "limp", 1, 9, dt);
    follow(q, "out", Math.hypot(q.x - root.x, q.y - root.y) < 60 ? 0 : 1, 14, dt);
  }
  now.reach = now.reach.filter((q) => q.ref !== null || q.ring !== null || q.out > 0.06);

  // The rings that stand open: five from the start, and three more once she has let go of him.
  const open = now.let ? ARMS : MIDDLE + 1;
  now.rings.forEach((r, i) => follow(r, "k", i < open && !down ? 1 : 0, 7, dt, 0.6));
  if (now.jelly !== null && s.clock - now.jelly.at > ADRIFT) now.jelly = null;
}

/** A blow of hers has reached Maren: the arm that made it has her, by the ring that is `n`th. */
export function clasped(s: Scene, n: number): void {
  const now = s.boss.hold;
  const ref = s.blow?.ref ?? null;
  // A squeeze lies in no lane, so the arm it brings is one that was still about her (`stepHold`), and none is taken from a strike to come.
  const q = s.board.lanes.find((l) => l.ref === ref)?.flags.includes("squeeze") === true ? undefined : (now.reach.find((x) => x.ref !== null && x.ref === ref) ?? now.reach.find((x) => x.ref !== null));
  if (q !== undefined && n > now.arms) Object.assign(q, { ring: n - 1, ref: null, round: 0 });
  now.arms = Math.max(now.arms, n);
}

/** She goes down: every arm lets go but the first, which takes hold as she does if none had yet, and Maren has whoever was still in one of them out of it. */
export function lost(s: Scene, H: Actor): void {
  const now = s.boss.hold;
  now.arms = Math.max(1, now.arms);
  if (now.has !== null) now.freed = s.clock;
  if (!now.let && !s.calm) now.jelly = { at: s.clock, from: lapOf(s, H) };
}
/** How long the arm that has not let go drags Maren down with her, and when Maren leaves her own arm in it. */
export const DRAGS = TEARS.held;
/** Maren has left it: that arm goes home with what it has, and nothing more comes round her. */
export function parted(s: Scene): void {
  const now = s.boss.hold;
  now.left = now.reach.find((q) => q.ring === 0)?.root ?? null;
  now.arms = 0;
}

/** Where whoever she has let go of is, sinking out of her opened arm till he finds his fins, and which way he is turned. */
export function slipAt(s: Pick<Scene, "marks" | "clock" | "calm"> & { readonly boss: Pick<Scene["boss"], "hold"> }, H: Pick<Actor, "x" | "y" | "w" | "h">): Pt & { readonly rot: number; readonly f: number } {
  const from = s.marks.get("maw") ?? { x: H.x - H.w * 0.3, y: H.y - H.h * 0.14 };
  const t = s.calm ? 0 : clamp(s.clock - s.boss.hold.opened, 0, 1.4);
  return { x: from.x - 58 * t, y: from.y + 26 * t * t - 12 * Math.sin(Math.min(1, t * 2.4) * Math.PI), rot: 1.15 * (1 - smooth(0.1, 1.1, t)) + 0.16 * Math.sin(t * 15) * (1 - t / 1.4), f: lerp(-1, 1, smooth(0.15, 0.7, t)) };
}
/** How long he takes from there to Maren. */
export const FREED = 1.1;

// ---- the jelly ---------------------------------------------------------------------------------------------------------------

/** How long it takes to be gone, up and out of the picture. */
export const ADRIFT = 6;
/** Where the jelly is in her arms, before she is first drawn. */
export const lapOf = (s: Pick<Scene, "marks">, H: Pick<Actor, "x" | "y" | "w" | "h">): Pt => s.marks.get("lap") ?? { x: H.x - H.w * 0.12, y: H.y + H.h * 0.18 };
/** Where it is as it drifts off, how it has turned, and how much of its light is left. */
export function driftAt(q: Adrift, clock: number): Pt & { readonly rot: number; readonly k: number } {
  const t = clamp((clock - q.at) / ADRIFT);
  const e = t * t * (3 - 2 * t);
  return { x: q.from.x - 330 * t ** 0.7 + 30 * Math.sin(t * TAU * 1.5), y: q.from.y + 16 * Math.sin(Math.min(1, t * 5) * Math.PI) - (q.from.y + 130) * (0.35 * t + 0.65 * e), rot: 0.5 * Math.sin(t * 7) + t, k: 1 - 0.75 * t };
}
