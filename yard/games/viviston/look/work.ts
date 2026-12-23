// What her five cranes do on the title, the first that is seen of the game: one of them at a time swings a container over and sets it down, slowly, and the others hang and sway a little (asked for so, 2026-12-23). `Works` says where every hand is and what it has; `client/cranes.tsx` shows it.
// It is a picture only: no rule knows of it, and her containers stand in their own cubicles again as soon as the title is left. All in dots of the painting that her cranes come from (`HER` in `look/cranes.ts`), and in seconds.
import type { Spot } from '../client/fight/arms-types.ts';
import { BAYS, IN_BAY } from '../rules/cubicles.ts';
import type { Bays, Room } from './bays.ts';
import { EDGE, HER, rests } from './cranes.ts';

export type Kind = 'open' | 'grips';
/** One crane: `post` is the one it stands on, 0 at her tail; `hand` its wrist, `leans` how far all of it leans over its foot while it rests, for its height. */
export type Crane = { readonly post: number; readonly hand: Spot; readonly kind: Kind; readonly leans: number; /** the container it has */ readonly box: number | null };
export type Moment = {
  readonly cranes: readonly Crane[];
  /** Which of her containers stand elsewhere than in their own cubicle, by their number; null: a hand has it. The same object as long as nothing has changed. */ readonly elsewhere: Elsewhere;
  /** What her eye goes to: the container that is moved, from just before its crane sets out. */ readonly sees: Spot | null;
  /** A container has just been taken, or set down, by this crane. */ readonly did: { readonly what: 'taken' | 'set'; readonly crane: number } | null;
};
/** Her cubicles, by their number, and a container, as the cranes see them. */
export type Hold = { readonly cubicles: readonly Room[]; readonly box: { readonly wide: number; readonly high: number } };
const { k: K } = HER;
export const inPainting = (p: Spot): Spot => ({ x: (p.x - HER.x) / K, y: (p.y - HER.y) / K });
export const holdOf = ({ cubicles, box }: Pick<Bays, 'cubicles' | 'box'>): Hold => ({ cubicles: cubicles.map((q) => ({ ...inPainting(q), wide: q.wide / K, high: q.high / K })), box: { wide: box.wide / K, high: box.high / K } });
/** The middle of a container that stands in this one. */
export const stoodIn = ({ cubicles, box }: Hold, n: number): Spot => { const { x, y, high } = cubicles[n]!; return { x, y: y + high / 2 - box.high / 2 }; };
export type Elsewhere = Readonly<Record<string, number | null>>;

/** Where the hands of the painted picture hang, from her tail on, and which of them have a container in it: there it begins, and there it stays where nothing is to move. */
const HANGS: readonly Spot[] = Array.from({ length: BAYS }, (_, i) => rests(i));
const HOLDS = [2, 4] as const;
/** So far over the posts the foot of a container goes as it swings. */
const CLEAR = 14;
/** The eye goes to it so long before its crane sets out, and so long it is quiet between two of them, at least and at most. */
const LOOKS = 0.8, QUIET = [2, 3] as const;
/** So far it leans to each side while it rests, for its height: a pixel or two at its bend. */
const LEANS = 0.011;
/** Each part of the way, from when to when: the hand goes over it, comes down, closes; it goes up, over, down; the hand opens, goes up, and home. Two of them overlap, so that no corner is sharp. */
const TAKE = { over: [0, 1.2], down: [0.9, 2.1], shut: 2.45, up: [2.45, 3.6] } as const, SET = { over: [0, 1.4], down: [1.2, 2.3], free: 2.65, up: [2.65, 3.6], home: [3.2, 4.2] } as const;
/** From its first part to its second one, when one hand does both; and from its own last part to its place at rest. */
const ON = 3.4, RESTS = { over: [3.6, 4.8], down: [4.6, 5.6] } as const, /* one that waited between two posts comes up first */ RISES = 0.5;

const eased = (t: number): number => { const u = Math.min(1, Math.max(0, t)); return u * u * u * (10 - 15 * u + 6 * u * u); };
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Goes from value to value, each at its own time. */
type Goes = readonly (readonly [from: number, to: number, value: number])[];
const at = (first: number, goes: Goes, t: number): number => goes.reduce((v, [from, to, next]) => (t <= from ? v : mix(v, next, eased((t - from) / (to - from)))), first);

/** One turn of one crane. Both cubicles: it moves a container. Only the first: it takes one up and keeps it. Only the second: it sets down what it has. */
export type Turn = { readonly crane: number; readonly box: number; readonly from: number | null; readonly to: number | null };
const lasts = (turn: Turn): number => (turn.from === null ? SET.home[1] : turn.to === null ? RESTS.down[1] : ON + SET.home[1]);

export class Works {
  private readonly hold: Hold; private readonly boxes: readonly number[]; private readonly free: ReadonlySet<number>; private readonly random: () => number; private readonly posts: readonly number[];
  private readonly stands = new Map<number, number>();
  private readonly has: (number | null)[];
  private readonly since: number[];
  /** When each of them was last at home again. */
  private readonly ended: number[] = HANGS.map(() => -9);
  private readonly sways: readonly number[];
  private turn: { readonly is: Turn; readonly at: number } | null = null;
  private next = 0;
  private place: Elsewhere = {};

  /** `boxes`: in which cubicle each of her containers stands; `free`: the empty ones that are hers. `posts`: on which of them she has a crane. */
  constructor(hold: Hold, boxes: readonly number[], free: ReadonlySet<number>, random: () => number, posts: readonly number[] = HANGS.map((_, i) => i)) {
    this.hold = hold; this.boxes = boxes; this.free = free; this.random = random; this.posts = posts;
    boxes.forEach((n, box) => this.stands.set(box, n)); this.has = HANGS.map(() => null);
    // The one near her middle begins, with a container that it moves; then the ones that have one set it down.
    this.since = [-3, -1, -4, -5, -2]; this.sways = HANGS.map(() => random());
    for (const i of HOLDS) { const box = posts.includes(i) ? this.above(i).sort((a, b) => Math.abs(this.cell(this.stands.get(a)!).x - HANGS[i]!.x) - Math.abs(this.cell(this.stands.get(b)!).x - HANGS[i]!.x))[0] : undefined; if (box !== undefined) this.takes(i, box); }
    this.next = 1.4;
  }
  private cell(n: number): Spot { const { x, y } = stoodIn(this.hold, n); return { x, y: y - this.hold.box.high / 2 - EDGE }; }
  /** The two cubicles over her strip that this crane serves. */
  private own(i: number): readonly number[] { const bay = BAYS - 1 - i; return [bay * IN_BAY, bay * IN_BAY + 1]; }
  private above(i: number): number[] { return [...this.stands].filter(([, n]) => this.own(i).includes(n)).map(([box]) => box); }
  private open(i: number): readonly number[] { const taken = new Set(this.stands.values()); return this.own(i).filter((n) => !taken.has(n) && (this.free.has(n) || this.boxes.includes(n))); }
  /** The wrist is here when what it has goes free over the posts of this bay. */
  private clear(i: number): number { return Math.min(...this.own(i).map((n) => { const { y, high } = this.hold.cubicles[n]!; return y - high / 2; })) - CLEAR - this.hold.box.high - EDGE; }
  /** Where its hand is when it has nothing to do. One with a container has it over the posts, or right between those of a cubicle. */
  private rests(i: number): Spot { const { x, y } = HANGS[i]!, n = this.has[i] === null ? undefined : this.own(i).find((q) => Math.abs(this.cell(q).x - x) < 4); return n !== undefined ? { x: this.cell(n).x, y } : { x, y: this.has[i] === null ? y : Math.min(y, this.clear(i)) }; }
  private takes(i: number, box: number): void { this.has[i] = box; this.stands.delete(box); this.said(box, null); }
  private said(box: number, n: number | null): void { const { [`box:${box}`]: _, ...others } = this.place; this.place = n === this.boxes[box] ? others : { ...others, [`box:${box}`]: n }; }

  /** Whose turn it is: whoever has rested longest and has something to do. No more than two have a container while they rest. */
  private chosen(): Turn | null {
    for (const crane of [...this.posts].sort((a, b) => this.since[a]! - this.since[b]!)) {
      const held = this.has[crane]!, free = this.open(crane), here = this.above(crane), one = here[Math.floor(this.random() * here.length)];
      if (held !== null) { const others = free.filter((n) => n !== this.boxes[held]); return { crane, box: held, from: null, to: (others.length > 0 ? others : free)[0]! }; }
      if (one === undefined) continue;
      if (free[0] !== undefined) return { crane, box: one, from: this.stands.get(one)!, to: free[0] };
      if (this.has.filter((q) => q !== null).length < 2) return { crane, box: one, from: this.stands.get(one)!, to: null };
    }
    return null;
  }
  /** Where the hand of a turn is, `t` seconds after it set out. */
  private way({ crane, from, to }: Turn, t: number): Spot {
    const home = this.rests(crane), over = this.clear(crane), a = from === null ? null : this.cell(from), b = to === null ? null : this.cell(to), late = from === null ? 0 : ON, x: Goes[number][] = [], y: Goes[number][] = [], start = HANGS[crane]!;
    if (a !== null) { x.push([...TAKE.over, a.x]); y.push([0, 0.9, Math.min(start.y, a.y - 60)], [...TAKE.down, a.y], [...TAKE.up, over]); }
    if (b !== null) { x.push([a === null ? RISES : late + SET.over[0], late + SET.over[1], b.x], [late + SET.home[0], late + SET.home[1], start.x]); if (a === null) y.push([0, 0.9, over]); y.push([late + SET.down[0], late + SET.down[1], b.y], [late + SET.up[0], late + SET.home[1], start.y]); }
    else { x.push([...RESTS.over, home.x]); y.push([...RESTS.down, home.y]); }
    const begins = a === null ? home : start; return { x: at(begins.x, x, t), y: at(begins.y, y, t) };
  }

  /** How all of it is now. Asked in the order of time. */
  step(t: number): Moment {
    let did: Moment['did'] = null;
    if (this.turn === null && t >= this.next) { const is = this.chosen(); if (is === null) this.next = Infinity; else this.turn = { is, at: t + LOOKS }; }
    const now = this.turn, u = now === null ? 0 : t - now.at;
    if (now !== null && u > 0) {
      const { crane, box, from, to } = now.is, late = from === null ? 0 : ON;
      if (from !== null && u >= TAKE.shut && this.stands.get(box) === from) { this.takes(crane, box); did = { what: 'taken', crane }; }
      if (to !== null && u >= late + SET.down[1] && this.has[crane] === box) { this.has[crane] = null; this.stands.set(box, to); this.said(box, to); did = { what: 'set', crane }; }
      if (u >= lasts(now.is)) { this.turn = null; this.since[crane] = this.ended[crane] = t; this.next = t + mix(QUIET[0], QUIET[1], this.random()) - LOOKS; }
    }
    const turn = this.turn, hands = this.posts.map((i): Crane => {
      const box = this.has[i]!, p = this.sways[i]!, s = Math.sin((t * (0.55 + 0.3 * p)) + 9 * p), works = turn !== null && turn.is.crane === i && t > turn.at, /* it hangs still before it sets out, and begins again slowly when it is back */ still = turn !== null && turn.is.crane === i ? 1 - eased((t - turn.at) / LOOKS + 1) : eased((t - this.ended[i]!) / 2); if (!works) return { post: i, hand: this.rests(i), kind: box === null ? 'open' : 'grips', leans: LEANS * s * still, box };
      // It closes on it before it lifts it, and opens after it has set it down.
      const { from, to } = turn.is, v = t - turn.at, shut = from !== null && v >= TAKE.shut - 0.2 && v < TAKE.shut, frees = to !== null && v < (from === null ? 0 : ON) + SET.free - 0.15 && v >= (from === null ? 0 : ON);
      return { post: i, hand: this.way(turn.is, v), kind: box !== null || shut || frees ? 'grips' : 'open', leans: 0, box };
    });
    const looks = turn === null ? null : this.has[turn.is.crane] === turn.is.box ? hands.find((c) => c.post === turn.is.crane)!.hand : this.cell(this.stands.get(turn.is.box)!);
    return { cranes: hands, elsewhere: this.place, did, sees: looks === null ? null : { x: looks.x, y: looks.y + EDGE + this.hold.box.high / 2 } };
  }
  /** The title is left: where each container goes that a hand still has, by the post of that crane. */
  drops(): ReadonlyMap<number, { readonly box: number; readonly to: Spot }> { return new Map(this.posts.flatMap((i) => { const box = this.has[i]!, to = box === null ? undefined : this.open(i)[0]; if (box === null || to === undefined) return []; this.has[i] = null; this.stands.set(box, to); this.said(box, to); return [[i, { box, to: this.cell(to) }] as const]; })); }
  get elsewhere(): Elsewhere { return this.place; }
}
