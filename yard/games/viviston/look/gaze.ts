// What each of her eyes does: what it looks at, and how much is seen of it (asked for so, 2026-12-23). Every look says something: whose blow comes and where it lands, what one points at, which hand works, that it hurt, that all is quiet. An eye that has nothing new stays where it is. Nothing here draws (`eye.ts`).
import type { Sees } from '../client/ship.ts';
import type { Reach, Spot } from '../client/fight/arms-types.ts';

/** What her arms do in this picture. Whoever draws them says it (`index.ts`). */
export type AtWork = Pick<Reach, 'id' | 'root' | 'palm' | 'on' | 'limp' | 'tired'>;
export const atWork: { arms: readonly AtWork[] } = { arms: [] };

/** The great one at the side of her head, which sees what one points at and the hand that works; one of the small ones all over her, which keep watch over the ships; or one at the root of an arm, which is that arm's (asked for so, 2026-12-23). */
export type Kind = 'side' | 'watch' | 'arm';
/** One of her eyes as it is now: where its iris stands behind its pane, -1 to 1 each way; how much is seen of it, 0 a dark pane to 1; and the light on it, more when it looks at what matters: the ship that strikes next, the hand that works (asked for so, 2026-12-23). */
export type Look = { readonly x: number; readonly y: number; readonly open: number; readonly light: number };
/** What is told with each picture. `eyes`: the middle of each pane in the window, and how wide it is there. */
export type Now = { readonly t: number; readonly eyes: readonly (Spot & { readonly wide: number })[]; readonly sees: Sees | null; readonly pointer: Spot | null };

/** How fast an eye turns: to what is shown to it, to a ship and its rib, and after the pointer. */
const AT_ONCE = 9, WATCHES = 4.2, LAZY = 2.4;
/** Seconds that it looks at the rib a ship will hit, when it has seen the ship. */
const ON_SHIP = 0.8, ON_RIB = 1.1;
/** A blow of so much is a heavy one. */
const HEAVY = 12;
/** Seconds for which her eyes are dim when it hurts, and for which one is dark. */
const HURTS = 0.8, SHUTS = 1.3;
/** Seconds of quiet until the first of them goes dark, and between two; and from her death on, until the last one does. */
const TIRED = 20, NEXT = 4, LAST = 9;
/** Seconds that a pane takes to go dark, stays so, and takes to come back. */
const BLINK = [0.13, 0.07, 0.3] as const;
/** So far the pointer has to go to be something new, in widths of the first eye. */
const STIRS = 0.8;
/** The light on an iris that looks at nothing that matters: at the first glance the pane is a window. */
const QUIET = 0.52;
/** How much is seen of an eye that gets tired, and of one that hurts. */
const TIRES = 0.6, NARROW = 0.42;
/** So many of those that have no ship to watch look at what goes on, the nearest to it: the others are not stirred by it. */
const TURN = 3;
/** A root is an arm's when that stands so near to it, in widths of the pane there. */
const AT_ROOT = 5;
/** A hand works when its palm goes faster than so many widths of an eye in a second, and for so long after. */
const FAST = 1.5, RESTS = 0.5;

type One = { x: number; y: number; open: number; light: number; aim: Spot | null; rate: number; readonly lag: number; looked: number; shown: number; wakes: number; shut: number };
const ease = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);
const far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

export class Gaze {
  private readonly all: One[]; private readonly kinds: readonly Kind[]; private readonly still: boolean; private readonly chance: () => number;
  private then = 0; private hurt = -99; private stirred = 0; private pointed = 0; private died: number | null = null; private lay: Spot | null = null;
  private blinks: { readonly eye: number; readonly at: number } | null = null; private blinksAt = 4;
  private watch = ''; private watches = 0; private watched: readonly (number | null)[] = [];
  private own: readonly (string | null)[] = []; private known = new Set<string>(); private palms = new Map<string, Spot>(); private works: { readonly id: string; readonly at: number } | null = null;
  /** `still`: they look, and do not glide, blink or get tired. */
  constructor(kinds: readonly Kind[], still: boolean, chance: () => number = Math.random) { this.kinds = kinds; this.still = still; this.chance = chance; this.all = kinds.map((_, i) => ({ x: 0, y: 0, open: 1, light: QUIET, aim: null, rate: LAZY, lag: 0.25 + ((i * 0.37) % 0.9), looked: -9, shown: -9, wakes: 0, shut: -99 })); }

  struck(t: number, at: Spot, harm: number, eyes: readonly Spot[]): void {
    if (harm <= 0 || this.still) return; this.hurt = t; this.stirred = t; if (harm < HEAVY) return;
    const [near] = this.nearest(at, eyes, (i) => this.kinds[i] !== 'arm'); if (near !== undefined) this.all[near]!.shut = t;
  }
  /** `late`: she had died before this page. */
  dies(t: number, late: boolean): void { this.died = t - (late ? LAST - 4 : 0); }
  lives(t: number): void { this.died = null; this.stirred = t; }
  /** Another page, or she stands elsewhere on it. */
  stirs(t: number): void { this.stirred = t; }

  step({ t, eyes, sees, pointer }: Now): readonly Look[] {
    const dt = Math.min(0.1, Math.max(0, t - this.then)), { still, kinds } = this; this.then = t; if (eyes.length < kinds.length || kinds.length === 0) return this.all;
    const near = sees?.near ?? null, all = sees?.all ?? null, ships = sees?.ships ?? [], hand = this.working(t, dt, eyes[0]!.wide), hands = this.hands(eyes);
    // The pointer is news when it has gone some way, and then every eye that has nothing better looks there in a time of its own.
    if (pointer !== null && (this.lay === null || far(pointer, this.lay) > STIRS * eyes[0]!.wide)) { this.wakes(t, pointer, eyes); this.lay = pointer; this.stirred = this.pointed = t; }
    if (sees?.ships !== undefined || near !== null || all !== null || hand !== null) this.stirred = t;
    this.shares(t, ships, eyes);
    const quiet = t - this.stirred, news = near ?? pointer, turn = new Set(news === null ? [] : this.nearest(news, eyes, (i) => kinds[i] === 'watch' && this.watched[i] == null).slice(0, TURN));
    // Never two at the same time, and seldom (asked for so, 2026-12-23).
    if (!still && this.died === null && t > this.blinksAt) { const awake = this.all.flatMap((e, i) => (e.open > 0.5 ? [i] : [])); this.blinksAt = t + 4 + 6 * this.chance(); if (awake.length > 0) this.blinks = { eye: awake[Math.floor(this.chance() * awake.length)]!, at: t }; }
    this.all.forEach((e, i) => {
      const at = eyes[i]!, kind = kinds[i]!, own = kind === 'arm' ? hands[i] ?? null : null, ship = ships[this.watched[i] ?? -1], matters = this.died === null && (all !== null || (kind === 'side' && near === null && hand !== null) || (kind === 'arm' && hand !== null && this.own[i] === this.works?.id) || (kind === 'watch' && this.watched[i] === 0 && ship?.onto != null));
      const look = (to: Spot, rate: number): void => { e.aim = to; e.rate = rate; e.shown = t; }, /* what it was shown last keeps it until the pointer is news again */ idly = (): void => { if (pointer !== null && this.pointed > e.shown && (still || t - e.looked > e.lag + 0.5)) { e.looked = t; e.aim = pointer; e.rate = LAZY; } };
      if (this.died === null) {
        if (all !== null) look(all, AT_ONCE);
        else if (kind === 'arm') { if (own !== null) look(own, AT_ONCE); }
        else if (kind === 'side') { if (near !== null) look(near, AT_ONCE); else if (hand !== null) look(hand, AT_ONCE); else idly(); }
        else if (ship !== undefined) { const since = t - this.watches - i * 0.12; look(!still && ship.onto != null && since > ON_SHIP && since < ON_SHIP + ON_RIB ? ship.onto : ship.at, WATCHES); }
        else if (turn.has(i)) { if (near !== null) look(near, WATCHES); else idly(); }
      }
      if (e.aim !== null) { const d = far(e.aim, at) || 1, much = d / (d + 3 * at.wide), goes = still ? 1 : ease(e.rate, dt); e.x += (((e.aim.x - at.x) / d) * much - e.x) * goes; e.y += (((e.aim.y - at.y) / d) * much - e.y) * goes; }
      const tires = this.sleeps(i, TIRED, NEXT * kinds.length), narrow = !still && t - this.hurt < HURTS, hit = !still && t - e.shut < SHUTS;
      const shuts = hit || (kind === 'arm' && own === null) || (this.died !== null ? still || t - this.died > this.sleeps(i, 1.2, LAST - 1.2) : !still && (t < e.wakes ? e.open < 0.3 : quiet > tires)), drowsy = !still && this.died === null && quiet > tires - 3;
      const open = shuts ? 0 : narrow ? NARROW : drowsy ? TIRES : 1; e.light += ((matters ? 0.9 : QUIET) - e.light) * (still ? 1 : ease(3, dt)); e.open += (open - e.open) * (still ? 1 : ease(hit || narrow ? 16 : open >= e.open ? 3.2 : 1.6, dt)); if (e.open < 0.012 && open === 0) e.open = 0;
    });
    const b = this.blinks; if (b === null) return this.all;
    const age = t - b.at, [goes, stays, comes] = BLINK; if (age >= goes + stays + comes) { this.blinks = null; return this.all; }
    const open = age < goes ? 1 - age / goes : Math.max(0, age - goes - stays) / comes;
    return this.all.map((e, i) => (i === b.eye ? { ...e, open: e.open * open } : e));
  }
  /** Seconds until this one goes dark: those of the arms first, then those that keep watch, and the great one last. */
  private sleeps(i: number, first: number, over: number): number { const turn = (k: Kind): number => ['arm', 'watch', 'side'].indexOf(k), order = this.kinds.map((k, n) => ({ k, n })).sort((a, b) => turn(a.k) - turn(b.k) || a.n - b.n).findIndex((q) => q.n === i); return first + (over * order) / Math.max(1, this.kinds.length - 1); }
  /** The nearest one wakes at once, and the others after it. */
  private wakes(t: number, at: Spot, eyes: readonly Spot[]): void { if (this.still) return; eyes.map((q, i) => ({ i, d: far(q, at) })).sort((a, b) => a.d - b.d).forEach(({ i }, n) => { if (this.all[i] !== undefined && this.all[i]!.open < 0.3) this.all[i]!.wakes = t + Math.min(1.6, 0.32 * n); }); }
  /** Each ship is watched by the one nearest to it that has no other yet; the ship that strikes next chooses first (asked for so, 2026-12-23). */
  private shares(t: number, ships: NonNullable<Sees['ships']>, eyes: readonly Spot[]): void {
    const key = ships.map((s) => s.id).join(); if (key === this.watch) return; this.watch = key; this.watches = t; const mine: (number | null)[] = this.kinds.map(() => null);
    ships.forEach((ship, n) => { const [i] = this.nearest(ship.at, eyes, (q) => this.kinds[q] === 'watch' && mine[q] === null); if (i !== undefined) mine[i] = n; }); this.watched = mine;
  }
  private nearest(at: Spot, eyes: readonly Spot[], which: (i: number) => boolean): readonly number[] { return this.kinds.flatMap((_, i) => (which(i) && eyes[i] !== undefined ? [i] : [])).sort((a, b) => far(eyes[a]!, at) - far(eyes[b]!, at)); }
  /** The palm of the hand that is on its way somewhere; null: they all rest. */
  private working(t: number, dt: number, wide: number): Spot | null {
    let most = FAST * wide; for (const a of atWork.arms) { const was = this.palms.get(a.id), fast = was === undefined || dt <= 0 ? 0 : far(a.palm, was) / dt; if (fast > most) { most = fast; this.works = { id: a.id, at: t }; } }
    this.palms = new Map(atWork.arms.map((a) => [a.id, a.palm])); const w = this.works; return w === null || t - w.at > RESTS ? null : (atWork.arms.find((a) => a.id === w.id)?.palm ?? null);
  }
  /** What each eye of an arm looks at: what that arm holds, or its palm; null when the arm is gone or spent. To which arm it belongs is settled when an arm comes, and stays so: each arm has the eye nearest to its foot, and one that is left has the arm that stands near it, if one does: at a root out of which no arm grows it is dark. */
  private hands(eyes: Now['eyes']): readonly (Spot | null)[] {
    const { arms } = atWork, mine = this.kinds.flatMap((k, i) => (k === 'arm' ? [i] : []));
    if (arms.length === 0) { this.known.clear(); this.own = []; }
    else if (arms.some((a) => !this.known.has(a.id))) {
      this.known = new Set(arms.map((a) => a.id)); const own: (string | null)[] = this.kinds.map(() => null), had = new Set<string>(), pairs = mine.flatMap((i) => arms.map((a) => ({ i, id: a.id, d: far(eyes[i]!, a.root) }))).sort((a, b) => a.d - b.d);
      for (const { i, id } of pairs) if (own[i] === null && !had.has(id)) { own[i] = id; had.add(id); } for (const { i, id, d } of pairs) if (d < AT_ROOT * eyes[i]!.wide) own[i] ??= id; this.own = own;
    }
    return this.kinds.map((_, i) => { const a = arms.find((q) => q.id === this.own[i]); return a === undefined || a.limp > 0.5 || a.tired > 0.95 ? null : (a.on ?? a.palm); });
  }
}
