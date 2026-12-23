// What each of her eyes does: what it looks at, and how far its lids are open (asked for so, 2026-12-23). Every look says something: whose blow comes and where it lands, what one points at, that it hurt, that all is quiet. Nothing here draws (`eye.ts`).
import type { Sees } from '../client/ship.ts';
import type { Reach, Spot } from '../client/fight/arms-types.ts';

/** What her arms do in this picture: where each of them leaves her, and its palm. Whoever draws them says it (`index.ts`). */
export const atWork: { arms: readonly Pick<Reach, 'root' | 'palm'>[] } = { arms: [] };

/** One of her eyes as it is now: where its iris stands on the ball, -1 to 1 each way, and how far each lid is open, 0 shut, 1 as it is painted. */
export type Look = { readonly x: number; readonly y: number; readonly up: number; readonly low: number };
/** What is told with each picture. `eyes`: the middle of each in the window, the great ones first; `wide`: of an opening there. */
export type Now = { readonly t: number; readonly eyes: readonly (Spot & { readonly wide: number })[]; readonly sees: Sees | null; readonly pointer: Spot | null; /** The pointer is over her. */ readonly onHer: boolean };

/** How fast an eye turns: to what is shown to it, to a ship and its rib, and after the pointer. */
const AT_ONCE = 9, WATCHES = 4.2, LAZY = 1.9;
/** Seconds: on a ship, on the rib it will hit. */
const ON_SHIP = 2.6, ON_RIB = 1.1;
/** A blow of so much is a heavy one. */
const HEAVY = 12;
/** Seconds for which she narrows her eyes, and keeps one shut. */
const HURTS = 0.8, SHUTS = 1.3;
/** Seconds of quiet until the first of them shuts, and between two; and from her death on, until the last one shuts. */
const TIRED = 20, NEXT = 4, LAST = 9;
/** Seconds that a lid takes to come down and go up again. */
const BLINK = [0.13, 0.07, 0.3] as const;
/** So far the pointer has to go to wake her, in widths of a great eye. */
const STIRS = 0.8;
/** Awake they are as they are painted, for her lids are heavy, the one a little lower than the other; and wide open, tired and narrow. */
const AWAKE = 1, UNLIKE = 0.12, WIDE = 1.14, TIRES = 0.5, NARROW = 0.42;

type One = { x: number; y: number; up: number; low: number; aim: Spot | null; readonly lag: number; looked: number; wakes: number; shut: number };
const ease = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);
const far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);
/** The index of the nearest of them to a place. */
const nearest = (all: readonly Spot[], to: Spot): number => all.reduce((best, q, i) => (far(q, to) < far(all[best]!, to) ? i : best), 0);

export class Gaze {
  private readonly all: One[]; private readonly great: number; private readonly still: boolean; private readonly chance: () => number;
  private then = 0; private hurt = -99; private stirred = 0; private died: number | null = null; private lay: Spot | null = null;
  private blinks: { readonly eye: number; readonly at: number } | null = null; private blinksAt = 4;
  private watch = ''; private watched: readonly (number | null)[] = [];
  /** `great`: so many of them are great ones, and the others small, each at the foot of an arm. `still`: they look, and do not slide, blink or get tired. */
  constructor(great: number, small: number, still: boolean, chance: () => number = Math.random) { this.great = great; this.still = still; this.chance = chance; this.all = Array.from({ length: great + small }, (_, i) => ({ x: 0, y: 0.12, up: AWAKE, low: 1, aim: null, lag: 0.25 + ((i * 0.37) % 0.9), looked: -9, wakes: 0, shut: -99 })); }

  struck(t: number, at: Spot, harm: number, eyes: readonly Spot[]): void {
    if (harm <= 0 || this.still) return; this.hurt = t; this.stirred = t;
    if (harm >= HEAVY && eyes.length > 0) this.all[nearest(eyes.slice(0, this.great), at)]!.shut = t;
  }
  /** `late`: she had died before this page. */
  dies(t: number, late: boolean): void { this.died = t - (late ? LAST - 4 : 0); }
  lives(t: number): void { this.died = null; this.stirred = t; }
  /** Another page, or she stands elsewhere on it. */
  stirs(t: number): void { this.stirred = t; }

  step({ t, eyes: given, sees, pointer, onHer }: Now): readonly Look[] {
    const dt = Math.min(0.1, Math.max(0, t - this.then)); this.then = t;
    const eyes = given.slice(0, this.all.length); if (this.great === 0 || eyes.length < this.all.length) return this.all;
    const { still, great } = this, heads = eyes.slice(0, great), blows = sees?.blows ?? [], shown = sees?.near ?? (onHer ? pointer : null), all = sees?.all ?? null;
    if (pointer !== null && (this.lay === null || far(pointer, this.lay) > STIRS * eyes[0]!.wide)) { this.wakes(t, pointer, eyes); this.lay = pointer; this.stirred = t; }
    if (sees?.blows !== undefined || sees?.near != null || all !== null) this.stirred = t;
    this.shares(blows.slice(0, great), heads);
    const first = shown === null ? -1 : nearest(heads, shown), hands = this.hands(eyes.slice(great)), quiet = t - this.stirred;
    // Never two at the same time, and seldom (asked for so, 2026-12-23).
    if (!still && this.died === null && t > this.blinksAt) { const awake = this.all.flatMap((e, i) => (e.up > 0.5 ? [i] : [])); this.blinksAt = t + 4 + 6 * this.chance(); if (awake.length > 0) this.blinks = { eye: awake[Math.floor(this.chance() * awake.length)]!, at: t }; }
    this.all.forEach((e, i) => {
      const at = eyes[i]!, small = i >= great, blow = small ? undefined : blows[this.watched[i] ?? -1], hand = small ? hands[i - great] ?? null : null;
      const [aim, rate] = this.died !== null ? [null, LAZY] : all !== null ? [all, AT_ONCE] : small ? [hand, AT_ONCE] : i === first ? [shown, AT_ONCE] : blow !== undefined ? [still || (t + i * 1.3) % (ON_SHIP + ON_RIB) < ON_SHIP ? blow.from : blow.to, WATCHES] : [this.after(e, pointer, t), LAZY];
      const d = aim === null ? 1 : far(aim, at) || 1, much = aim === null ? 0 : d / (d + 3 * at.wide), goes = still ? 1 : ease(rate, dt);
      e.x += (aim === null ? -e.x : ((aim.x - at.x) / d) * much - e.x) * goes; e.y += (aim === null ? 0.12 - e.y : ((aim.y - at.y) / d) * much - e.y) * goes;
      // Its lids: shut, tired, narrow, wide open, or as they are when she is awake. The upper one goes with the eye.
      const tires = this.sleeps(i, TIRED, NEXT * this.all.length), narrow = !still && t - this.hurt < HURTS, hit = !still && t - e.shut < SHUTS;
      const shuts = hit || (small && hand === null) || (this.died !== null ? still || t - this.died > this.sleeps(i, 1.2, (LAST - 1.2) / 2) : !still && (t < e.wakes ? e.up < 0.3 : quiet > tires)), drowsy = !still && this.died === null && quiet > tires - 3;
      const up = shuts ? 0 : narrow ? NARROW : all !== null ? WIDE : drowsy ? TIRES : AWAKE - UNLIKE * ((i * 0.618) % 1) - 0.12 * e.y, low = shuts ? 0 : narrow ? 0.4 : 1, speed = still ? 1 : ease(hit || narrow ? 16 : up >= e.up ? 3.2 : shuts || drowsy ? 1.1 : 5, dt);
      e.up += (up - e.up) * speed; e.low += (low - e.low) * speed; if (e.up < 0.012 && up === 0) e.up = 0;
    });
    const b = this.blinks; if (b === null) return this.all;
    const age = t - b.at, [down, stays, opens] = BLINK; if (age >= down + stays + opens) { this.blinks = null; return this.all; }
    const open = age < down ? 1 - age / down : Math.max(0, age - down - stays) / opens;
    return this.all.map((e, i) => (i === b.eye ? { ...e, up: e.up * open, low: e.low * (0.4 + 0.6 * open) } : e));
  }
  /** Seconds until this one sleeps: the small ones first, then the great ones, and of those the middle one last. */
  private sleeps(i: number, first: number, over: number): number { const small = this.all.length - this.great, mid = Math.floor(this.great / 2), turn = i >= this.great ? i - this.great : small + (i === mid ? this.great - 1 : i > mid ? i - 1 : i), last = this.all.length - 1; return first + over * (turn / Math.max(1, last)) * (i === mid && this.died !== null ? 2 : 1); }
  /** The nearest one wakes at once, and the others after it. */
  private wakes(t: number, at: Spot, eyes: readonly Spot[]): void { if (this.still) return; eyes.map((q, i) => ({ i, d: far(q, at) })).sort((a, b) => a.d - b.d).forEach(({ i }, n) => { if (this.all[i]!.up < 0.3) this.all[i]!.wakes = t + 0.32 * n; }); }
  /** Lazily after the pointer: each looks up at a time of its own. */
  private after(e: One, pointer: Spot | null, t: number): Spot | null { if (this.still || t - e.looked > e.lag + 0.5) { e.looked = t; e.aim = pointer; } return e.aim; }
  /** Each great eye keeps its ship for as long as that will strike; two never cross. */
  private shares(blows: readonly { readonly by: string; readonly from: Spot }[], heads: readonly Spot[]): void {
    const key = blows.map((b) => b.by).join(); if (key === this.watch) return; this.watch = key;
    const mine: (number | null)[] = heads.map(() => null), along = blows.map((b, i) => ({ i, x: b.from.x })).sort((a, b) => a.x - b.x); if (along.length === 0) { this.watched = mine; return; }
    // With fewer ships than eyes the ones nearest to them take them.
    const from = Math.max(0, Math.min(heads.length - along.length, nearest(heads, blows[0]!.from) - along.findIndex((b) => b.i === 0)));
    along.forEach((b, n) => { mine[from + n] = b.i; }); this.watched = mine;
  }
  /** What each small eye follows: the hand of the arm that grows out nearest to it; null: there is none. */
  private hands(feet: readonly Spot[]): readonly (Spot | null)[] {
    const pairs = feet.flatMap((f, i) => atWork.arms.map((arm) => ({ i, arm, d: far(f, arm.root) }))).sort((a, b) => a.d - b.d), out: (Spot | null)[] = feet.map(() => null), had = new Set<unknown>();
    for (const { i, arm } of pairs) if (out[i] === null && !had.has(arm)) { out[i] = arm.palm; had.add(arm); } return out;
  }
}
