// What moves of a boss's own rule besides the animals (the owner, 2026-12-21: "I want to make the mechanic something that a
// human will infer, without text, simply from how the visual elements work"): Broadbill's sword on its way to the one that
// keeps it, whom Auntie Glim holds behind her teeth, Carmine's arms as they reach for whom he will eat, and the water each
// of them turns. State and motion only, as scene.ts is; who is who comes from fate.ts, and what it looks like is
// skin-boss.ts's.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Board } from "./board.ts";
import type { Inside } from "./fate.ts";
import type { HoldNow } from "./holdfast.ts";
import { keepHold, newHold, stepHold } from "./holdfast.ts";
import type { PackNow } from "./gloves.ts";
import { keepPack, newPack, stepPack } from "./gloves.ts";
import type { Measure, Pt } from "./measure.ts";
import { clamp, lerp } from "./measure.ts";
import type { Actor, Moving, Scene } from "./scene.ts";
import { follow } from "./scene.ts";
import { hunterSize } from "./stand.ts";
import { lampOf } from "./end.ts";

/** One of Carmine's long arms, and whom it is after: where it points, and how much of the way there it has gone. `grabs`: it has it. */
export type Arm = Moving & { who: FigureId; x: number; y: number; way: number; grabs: boolean };
/** The blade as it goes from him to the one that keeps it. */
export type Blade = { readonly at: number; readonly secs: number; readonly from: BladeAt; readonly to: FigureId };
/** A blade in the water: its broken end, the way it points, how long it is. */
export type BladeAt = Pt & { readonly rot: number; readonly long: number };
export type BossNow = Moving & {
  arms: Arm[];
  blade: Blade | null;
  /** Who has his sword, as far as it has been told. */
  holder: FigureId | null;
  /** Who is in her mouth, as far as it has been told. */
  inside: readonly Inside[];
  /** When the water went white, till when it holds its breath after that, and when a lamp flared. */
  flash: number;
  hush: number;
  flare: number;
  /** How far the water has turned: wild round one that has lost his sword, black where her light was, red round one that has risen. */
  wild: number;
  dark: number;
  blood: number;
  /** All that moves of Mother Holdfast's (holdfast.ts). */
  hold: HoldNow;
  /** Gloves' pack, and the blood in the water (gloves.ts). */
  readonly pack: PackNow;
};
export const newBoss = (): BossNow => ({ v: {}, arms: [], blade: null, holder: null, inside: [], flash: -9, hush: -9, flare: -9, wild: 0, dark: 0, blood: 0, hold: newHold(), pack: newPack() });

/** With nothing being told, it is what the board says. */
export function keepBoss(now: BossNow, b: Board): void {
  const fate = b.hunter?.fate ?? null;
  now.holder = fate?.word === "sword" ? fate.holder : null;
  now.inside = fate?.word === "mouth" ? fate.inside : [];
  now.blade = null;
  keepHold(now.hold, { board: b });
  keepPack(now.pack);
}

/** How far the fight has turned, 0 to 1, as his body wears it (own.ts `wears`): his sword is off, he has risen; of Glim, whose light runs down to nothing, how dark she is. */
export function turnedBy(s: Pick<Scene, "board" | "boss">, H: Pick<Actor, "count"> | undefined): number {
  const n = H?.count?.n ?? 0;
  if (s.board.hunter?.fate?.word === "clasp") return clamp(s.boss.hold.turn);
  return s.board.hunter?.fate?.word === "mouth" ? 1 - clamp(n * 1.6) : clamp(n);
}

/** Where his mouth is: what he catches goes there. */
export const jawsOf = (H: Pick<Actor, "x" | "y" | "w" | "h" | "f">): Pt => ({ x: H.x + H.f * H.w * 0.2, y: H.y + H.h * 0.08 });

/** How much of the way to whom it is after an arm goes while it only points: so far that nobody can take it to be after another. */
const points = (d: number): number => Math.min(0.62, 330 / Math.max(1, d));

export function stepBoss(s: Scene, dt: number): void {
  const { boss: now, board: b, past } = s;
  const fate = b.hunter?.fate ?? null;
  const H = b.hunter === null ? undefined : s.actor(b.hunter.fig);
  const turned = fate === null ? 0 : turnedBy(s, H);
  const gone = H === undefined || H.gone || past.dead.has(H.id);
  follow(now, "wild", fate?.word === "sword" && !gone ? turned : 0, 5, dt);
  if (H?.end?.dark !== undefined) now.dark = s.calm ? 0 : lampOf(H.end, s.clock).dark;
  else follow(now, "dark", fate?.word === "mouth" && !gone ? turned : 0, turned > 0.5 ? 16 : 4, dt);
  follow(now, "blood", (fate?.word === "smallest" || fate?.word === "inks") && !gone ? turned : 0, 3.4, dt);

  stepPack(s, dt);

  if (fate?.word === "whale" && H !== undefined) reaches(s, H, gone ? 0 : fate.wants, dt);
  // Each arm after its own, whichever side that is on: it swings over as soon as the orders make another the smallest.
  const meals = fate?.word === "smallest" && H !== undefined && !gone ? fate.meals.filter((x) => s.actor(x.who)?.gone === false && (!past.dead.has(x.who) || now.arms.some((q) => q.grabs && q.who === x.who))) : [];
  stepHold(s, dt);
  if (fate?.word === "inks" && H !== undefined) holdsUnder(s, H, gone ? 0 : fate.lie.length, dt);
  if (H === undefined || fate?.word === "whale" || fate?.word === "inks") return;
  const jaws = jawsOf(H);
  now.arms = now.arms.filter((q, i) => i < meals.length || q.way > 0.08);
  meals.forEach((x, i) => {
    const to = s.actor(x.who)!;
    let q = now.arms[i];
    if (q === undefined) now.arms[i] = q = { v: {}, who: x.who, x: lerp(jaws.x, to.x, 0.6), y: lerp(jaws.y, to.y, 0.6), way: 0.1, grabs: false };
    if (q.who !== x.who) Object.assign(q, { who: x.who, grabs: false });
    follow(q, "x", to.x, q.grabs ? 40 : 11, dt);
    follow(q, "y", to.y, q.grabs ? 40 : 11, dt);
    const far = Math.hypot(q.x - jaws.x, q.y - jaws.y);
    // It feels after it, a little further and a little back.
    follow(q, "way", q.grabs ? 1 : points(far) * (s.calm ? 1 : 1 + 0.05 * Math.sin(s.clock * 2.6 + i * 1.9)), q.grabs ? 26 : 8, dt);
  });
  for (const q of now.arms.slice(meals.length)) follow(q, "way", 0, 14, dt);
}

/** How far each of his arms is from the next where they take hold of the whale. */
const APART = 34;
/** Down to the whale with an arm for each piece he wants: one that gets it holds it up out of the heap, and one that hers have eaten before stops short and has nothing. */
function reaches(s: Scene, H: Actor, wants: number, dt: number): void {
  const { boss: now, board: b, m, past } = s;
  const gets = past.fed.has(H.id) ? 0 : (b.hunter?.ate ?? 0);
  const jaws = jawsOf(H);
  // Once he has eaten, and while there is nothing to reach for, they are in.
  const out = wants === 0 || past.fed.has(H.id) || b.food.now === 0 ? 0 : wants;
  for (let i = 0; i < Math.max(out, now.arms.length); i++) {
    const to = { x: m.food.x + (i - (wants - 1) / 2) * APART, y: m.food.y - 46 - 10 * (i % 2) };
    const q = (now.arms[i] ??= { v: {}, who: H.id, x: lerp(jaws.x, to.x, 0.6), y: lerp(jaws.y, to.y, 0.6), way: 0.1, grabs: false });
    q.grabs = i < gets;
    follow(q, "x", to.x, 11, dt);
    follow(q, "y", to.y, 11, dt);
    const far = Math.hypot(q.x - jaws.x, q.y - jaws.y);
    const way = i >= out ? 0 : q.grabs ? HOLDS : Math.min(0.42, points(far));
    follow(q, "way", way * (s.calm ? 1 : 1 + 0.04 * Math.sin(s.clock * 2.2 + i * 1.9)), 8, dt);
  }
  now.arms = now.arms.filter((q, i) => i < out || q.way > 0.08);
}
/** How much of the way from him to the whale an arm of his is that has a piece. */
const HOLDS = 0.86;
/** Where the end of his `i`th arm is, which has a piece of the whale; null for an arm with none, and for any other hunter. */
export function holdsPiece(s: Pick<Scene, "boss" | "board" | "marks">, i: number): Pt | null {
  return s.board.hunter?.fate?.word === "whale" && s.boss.arms[i]?.grabs === true ? (s.marks.get(`arm${i}`) ?? null) : null;
}

/** How far apart the two under his ink stand, from middle to middle, in px. */
const BESIDE = { desk: 144, phone: 64 } as const;
/** Where the `i`th card under his ink has its middle: out before him over the whale's side of the water, the next to be drawn nearest to her. */
export function inkedAt(b: Pick<Board, "hunter">, m: Pick<Measure, "hunter" | "k" | "phone">, i: number): Pt {
  const his = hunterSize(b);
  const step = (m.phone ? BESIDE.phone : BESIDE.desk) / m.k;
  return { x: m.hunter.x - his.w * 0.98 + (i - 0.5) * step, y: m.hunter.y - his.h * (m.phone ? 0.04 : 0.11) + 8 * i };
}
/** His two long arms go out to the cards under his ink, one to the top of each, and hold it there. */
function holdsUnder(s: Scene, H: Actor, n: number, dt: number): void {
  const { boss: now, board: b, m } = s;
  for (let i = 0; i < Math.max(n, now.arms.length); i++) {
    const at = inkedAt(b, m, i);
    const to = { x: at.x + 10, y: at.y - (m.phone ? 34 : 84) / m.k };
    const q = (now.arms[i] ??= { v: {}, who: H.id, x: to.x, y: to.y, way: 0.1, grabs: false });
    follow(q, "x", to.x, 11, dt);
    follow(q, "y", to.y, 11, dt);
    follow(q, "way", (i < n ? HOLDS : 0) * (s.calm ? 1 : 1 + 0.03 * Math.sin(s.clock * 2.2 + i * 1.9)), 8, dt);
  }
  now.arms = now.arms.filter((q, i) => i < n || q.way > 0.08);
}

// ---- Broadbill's sword ----------------------------------------------------------------------------------------------------

/** How long the blade is on him, and on the one that keeps it: longer than that one is. */
const BLADE = { his: 0.43, kept: 148 };

/** Where the blade is on him now: what `Scene.tip` was last drawn at is its point. */
export function onHim(s: Pick<Scene, "board" | "tip">, H: Actor): BladeAt {
  const { w } = hunterSize(s.board);
  const long = w * BLADE.his;
  const tip = s.tip ?? { x: H.x - w * 0.49 * Math.cos(H.rot), y: H.y - w * 0.49 * Math.sin(H.rot) };
  return { x: tip.x + long * Math.cos(H.rot), y: tip.y + long * Math.sin(H.rot), rot: Math.PI + H.rot, long };
}

/** Where it is on the one that keeps it: held before it as a lance, upright while it waits, and thrust as it strikes. */
export function onHolder(a: Actor): BladeAt {
  const way = a.f < 0 ? -1 : 1;
  const lift = lerp(0.36, 1.12, clamp(a.doze)) + 0.3 * clamp(a.coil) - 0.42 * clamp(a.strike);
  const [x, y] = [-0.2 * a.w * way, 0.2 * a.h];
  const [c, k] = [Math.cos(a.rot), Math.sin(a.rot)];
  const rot = a.rot - lift * way;
  return { x: a.x + x * c - y * k, y: a.y + x * k + y * c, rot: way < 0 ? Math.PI + rot : rot, long: BLADE.kept * Math.max(0.8, a.s) };
}

/** Where it is on its way there: up off him, over and over, and down into its place. */
export function inFlight(x: Blade, to: Actor, clock: number): BladeAt {
  const u = clamp((clock - x.at) / x.secs);
  const end = onHolder(to);
  const e = u * u * (3 - 2 * u);
  return { x: lerp(x.from.x, end.x, e), y: lerp(x.from.y, end.y, e) - 120 * Math.sin(Math.PI * u), rot: lerp(x.from.rot, end.rot + Math.PI * 4, e), long: lerp(x.from.long, end.long, e) };
}

// ---- Auntie Glim's mouth ----------------------------------------------------------------------------------------------------

/** How high one is drawn behind her teeth, and where each sits, off the middle of her mouth. Whisk is at the corner of it, and only its tail is out. */
export const INSIDE = 48;
const SEATS: readonly Pt[] = [{ x: -34, y: -12 }, { x: 22, y: -22 }, { x: 0, y: 22 }, { x: 50, y: 8 }, { x: -58, y: 14 }, { x: 34, y: 28 }];
export const seatOf = (i: number): Pt => SEATS[i % SEATS.length]!;
export const WHISK = { x: -64, y: 26, h: 46 } as const;

/** The middle of her mouth: before she is first drawn, about there. */
export const mawOf = (s: Pick<Scene, "marks">, H: Pick<Actor, "x" | "y" | "w" | "h">): Pt => s.marks.get("maw") ?? { x: H.x - H.w * 0.16, y: H.y + H.h * 0.12 };
/** Those in it that swim out as her light goes out, and whom the plan puts in beside them. */
export const heldIn = (now: BossNow): readonly Inside[] => now.inside.filter((x) => !x.stays);
