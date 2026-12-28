// Her arms at a signal, and what they do about who or what has come (`calls/`). An answer that is a deed is done with her hand on the thing itself: pulled with the pointer, or, on a press, by her alone; the answer is given when it is done (asked for so, 2026-12-23).
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import type { Stand } from '../client/her-layer.tsx';
import { TAKES as LIGHT } from '../client/fight/ink.ts';
import { bear, her, placeOf, under } from '../client/her-layer.tsx';
import { opening } from '../client/move/pace.ts';
import { sound } from '../client/sound/mouth.ts';
import { clamp, url } from './art.ts';
import { fetched } from './fetched.ts';
import { type About, bowed, type Call, type Deed, type Lay, type Moment, type Moved, type Room, type Web } from './calls/call.ts';
import { burns } from './city/burns.ts';
import { atRest, PALM, type Rest, restsAt, type Row, SEEN } from './rests.ts';
import { footAt } from './stand.ts';

/** How long a hand takes to the thing, at the pointer's press and by itself; how long it then goes by itself, lays down what the pointer has brought, or brings it back; how long a hand folds; how closely what it has goes after the pointer; how long all of it takes to go with its page: ms. */
const MS = { there: 110, reaches: 250, goes: 380, lays: 170, back: 240, folds: 260, after: 38, leaves: 170, sinks: 200, /** what has come to her waits so long for its pictures, and one that is later than that comes in by itself, over so long */ waits: 500, comes: 220 } as const;
/** What hangs from her hand hangs this far beyond and below the middle of its palm, in half palms. */
const WEB = { x: 0.67, y: 0.86 } as const;
/** A place that takes what is pulled: whose answer it is, its middle, half of it across and up, and how it is turned; null: it is round. */
type Opens = { readonly id: string; readonly at: Spot; readonly half: readonly [number, number]; readonly turn: number | null };
/** From this far on a pulled thing has come away, in lengths of hers; and how near to a folded hand of hers the pointer has it, in half palms. */
const AWAY = 0.05, TAKES = 1.7;
/** How high a container is for its width. */
const HIGH = 0.43;

const lerp = (a: Spot, b: Spot, t: number): Spot => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const ease = (t: number): number => { const q = clamp(t); return q < 0.5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2; };
const far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

/** What the pointer or she herself takes: a container of hers by its place, the thing of an answer, or one of her own hands. */
export type Taken = { readonly is: 'box'; readonly box: number } | { readonly is: 'thing'; readonly id: string } | { readonly is: 'hand'; readonly arm: number };
/** What a hand has or does. `goes`: no pointer has it (any more), and it is on its way by itself, from `from`, since then: to where the answer wants it, or back. `done`: since when it is there. */
type Carried = {
  /** The answer it is for, once that is known. */ id: string | null; readonly takes: Taken['is']; readonly box: number | null; readonly arm: number; readonly since: number; readonly reach: number; readonly start: Spot | null;
  at: Spot; to: Spot; out: boolean; /** Since when a hand that the page draws has let go of it and goes down again. */ sinks: number | null; goes: { readonly since: number; readonly from: Spot; readonly ms: number; readonly there: boolean } | null; done: number | null; gives: (() => void) | null;
};
export type How = {
  readonly calm: boolean; readonly pace: () => number;
  /** The answer's thing is there. */ readonly there: (id: string) => void;
  /** It has happened already. */ readonly told: boolean; readonly begins: () => void;
  readonly paint: (box: number) => string;
  /** Which of her containers are out of their racks. */ readonly out: (boxes: readonly number[]) => void;
};

export class Calling {
  private readonly canvas = Object.assign(document.createElement('canvas'), { className: 'lk-call-seen' });
  private readonly g = this.canvas.getContext('2d') as CanvasRenderingContext2D;
  /** Behind her. */ private readonly back = Object.assign(document.createElement('canvas'), { className: 'lk-call-seen' });
  private readonly behind = this.back.getContext('2d') as CanvasRenderingContext2D;
  private readonly arms: Arms;
  private readonly art = new Map<string, HTMLImageElement>(); private readonly came = new Map<string, number>(); /** Since when she stands. */ private stood = -1;
  /** Pictures that are just coming in, and what stands for one that is not here yet. */ private readonly fades = new Map<string, HTMLCanvasElement>(); private readonly blank = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
  private readonly near = new Map<string, number>();
  /** Which arm does what the call tells of. */ private works: number[] = [];
  /** How wide her wound was opened last. */ private open = 0; private frame = 0; private last = 0; private from = -1; private many = 5; private mid = 0; private long = 0; private dots = 1;
  private room: Pick<Room, 'mid' | 'side' | 'unit'> & About | null = null;
  private pointed: string | null = null; private carried: Carried | null = null; /** Where each palm was last, and since when an arm has been doing what it does, and from where it came to that. */ private readonly palms = new Map<number, Spot>(); private readonly turns = new Map<number, { readonly does: 'works' | 'has' | 'lies'; readonly since: number; readonly from: Spot }>();
  private moment: Moment | null = null;
  private readonly host: HTMLElement; private readonly call: Call; private readonly how: How;
  constructor(host: HTMLElement, make: (host: HTMLElement) => Arms, call: Call, about: About, how: How) {
    this.host = host; this.call = call; this.how = how; host.append(this.canvas); under().hold.append(this.back); this.arms = make(host);
    for (const name of new Set([...call.pictures(about), ...[0, 1, 2, 3, 4, 5].map((n) => `box-${n}`)])) void fetched(url(name)).then((im) => { this.art.set(name, im); this.came.set(name, performance.now()); }, (e: unknown) => console.warn('a picture of this event did not come', e));
    if (call.wound !== undefined) { this.open = call.wound[1]; bear({ wounds: { [call.wound[0]]: this.open } }); }
    this.draw = this.draw.bind(this); this.frame = requestAnimationFrame(this.draw);
  }
  /** `box`: the page the scene is laid for, as it lies in the window, and where she lies on that. */
  lies(arms: number, { scale: k, offset }: DesignBox, stand: Stand, { mid, side = mid, unit }: Lay, about: About): void {
    const on = ([x, y]: readonly [number, number]): Spot => ({ x: x * k + offset.x, y: y * k + offset.y });
    this.many = Math.min(SEEN, Math.max(1, arms)); this.long = stand.w * k; this.mid = stand.x * k + offset.x; this.works = [];
    this.room = { mid: on(mid), side: on(side), unit: unit * k, ...about };
    this.dots = Math.min(2, devicePixelRatio); for (const c of [this.canvas, this.back]) { c.width = Math.round(innerWidth * this.dots); c.height = Math.round(innerHeight * this.dots); } this.arms.size(innerWidth, innerHeight, devicePixelRatio);
  }
  dispose(): void {
    cancelAnimationFrame(this.frame); this.quiet(); if (this.call.wound !== undefined) bear({ wounds: { [this.call.wound[0]]: 0 } });
    // What is seen of it goes with its page, as one picture.
    const goes = this.from >= 0 && !this.how.calm && opening() > 0, fades = (c: HTMLCanvasElement): void => { /* it goes with her, if she goes (`client/move/travels.ts`) */ c.dataset['leaves'] = ''; c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MS.leaves * this.how.pace(), fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove()); };
    if (goes) {
      const all = Object.assign(document.createElement('canvas'), { width: this.canvas.width, height: this.canvas.height }), g = all.getContext('2d') as CanvasRenderingContext2D; for (const c of this.host.querySelectorAll('canvas')) if (c.width > 0) g.drawImage(c, 0, 0, all.width, all.height);
      all.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; under().front.append(all); fades(all); fades(this.back);
      // Her arms stand behind her, outside the host: without this her hands hung there alone while the page went.
      const deep = this.arms.feet?.() ?? null; if (deep !== null && deep.width > 0) { const arms = deep.cloneNode() as HTMLCanvasElement; arms.getContext('2d')!.drawImage(deep, 0, 0); deep.before(arms); fades(arms); }
    } else this.back.remove();
    this.arms.dispose(); this.canvas.remove();
  }

  points(id: string | null): void { this.pointed = id; }
  deed(id: string): Deed | null { return this.moment?.deeds[id] ?? null; }
  /** Whether one of these answers asks for this. */
  asks(what: Taken['is'], of: readonly string[]): boolean { return of.some((id) => this.deed(id)?.takes === what); }
  /** The folded hand of hers that is here. */
  handAt(at: Spot): number | null {
    if (this.moment?.hands === null) return null;
    const free = Array.from({ length: this.many }, (_, i) => i).filter((i) => !this.works.includes(i)).map((i) => ({ i, far: far(this.rest(i)?.palm ?? { x: Infinity, y: 0 }, at) })).toSorted((a, b) => a.far - b.far)[0]; return free !== undefined && free.far < TAKES * PALM * this.long ? free.i : null;
  }
  /** She does it alone, and gives the answer when it is done; false: it is no deed of a hand, or something is in her hand already. `box`: the last container of hers. */
  does(id: string, box: number | null, gives: () => void): boolean {
    const deed = this.deed(id); if (deed === null || this.carried !== null || this.how.calm || this.how.pace() === 0) return false;
    if (deed.takes === 'box') return box !== null && this.begin({ is: 'box', box }, null, id, gives);
    return this.begin(deed.takes === 'thing' ? { is: 'thing', id } : { is: 'hand', arm: (deed.by === undefined ? undefined : this.works[deed.by]) ?? this.reaching(deed.to) }, null, id, gives);
  }
  /** The pointer has it. */
  /** `may`: the answers that can be given now. */
  pulls(taken: Taken, at: Spot, may: readonly string[]): boolean { this.may = may; this.aims = null; return (this.carried === null || this.carried.goes?.there === false) && this.begin(taken, at, taken.is === 'thing' ? taken.id : null, null); }
  /** `over`: the answer whose words it is over. */
  moves(at: Spot, over: string | null): void { const c = this.carried; if (c === null || c.goes !== null) return; c.to = at; this.aims = this.away() ?? (over !== null && this.deed(over)?.takes === c.takes ? over : this.over(at)); }
  private may: readonly string[] = []; private aims: string | null = null;
  /** Whether this answer takes what the pointer has. */ takes(id: string): boolean { return this.opens().some((o) => o.id === id); }
  /** The answer that is given if it is let go of now. */ aimed(): string | null { return this.aims; }
  /** Every place that takes what the pointer has: where the container is wanted, where her hand is, where the thing goes; none is too small for a finger (asked for so, 2026-12-24). */
  private opens(): readonly Opens[] {
    const c = this.carried; if (c === null || c.goes !== null) return []; const its = c.id === null ? null : this.deed(c.id), size = PALM * this.long * this.large();
    return Object.entries(this.moment?.deeds ?? {}).flatMap(([id, d]): Opens[] => {
      if (d.takes !== c.takes || !this.may.includes(id)) return []; if (d.takes === 'box') { const high = (d.n ?? 1) * HIGH * d.wide; return [{ id, at: { x: d.to.x + (Math.sin(d.turn) * high) / 2, y: d.to.y - (Math.cos(d.turn) * high) / 2 }, half: [d.wide / 2 + 4, high / 2 + 4], turn: d.turn }]; }
      if (d.takes === 'thing' && (its?.takes !== 'thing' || far(d.from, its.from) >= 2)) return []; const r = Math.max(30, d.takes === 'thing' ? d.r : 0.8 * size); return [{ id, at: d.to, half: [r, r], turn: null }];
    });
  }
  private over(p: Spot): string | null { return this.opens().map((o) => ({ id: o.id, far: far(o.at, p), in: Math.abs(p.x - o.at.x) < o.half[0] + 18 && Math.abs(p.y - o.at.y) < o.half[1] + 18 })).filter((o) => o.in).toSorted((a, b) => a.far - b.far)[0]?.id ?? null; }
  /** All of them in the one quiet light of a fight, and the one it would go to filled (asked for so, 2026-12-24). */
  private lights(): void {
    const { g } = this; for (const { id, at, half: [x, y], turn } of this.opens()) {
      const hot = id === this.aims; g.save(); g.translate(at.x, at.y); g.rotate(turn ?? 0); g.beginPath(); if (turn === null) g.arc(0, 0, x, 0, 2 * Math.PI); else g.roundRect(-x, -y, 2 * x, 2 * y, 5);
      g.fillStyle = hot ? LIGHT.bright : LIGHT.fill; g.fill(); g.shadowColor = LIGHT.line; g.shadowBlur = 16 * this.dots; g.strokeStyle = hot ? '#ffffff' : LIGHT.edge; g.lineWidth = hot ? 3 : 2; g.stroke(); g.restore();
    }
  }
  /** The answer whose thing the pointer has pulled away from where it was. Two may be about the same thing: then the way it was pulled says which. */
  away(): string | null {
    const c = this.carried, deed = c?.id == null ? null : this.deed(c.id); if (c === null || deed?.takes !== 'thing' || far(c.to, deed.from) < AWAY * this.long) return null;
    const along = (d: Deed): number => (d.takes === 'thing' && far(d.from, deed.from) < 2 ? ((c.to.x - d.from.x) * (d.to.x - d.from.x) + (c.to.y - d.from.y) * (d.to.y - d.from.y)) / Math.max(1, far(d.to, d.from)) : -Infinity);
    return Object.entries(this.moment?.deeds ?? {}).toSorted(([, a], [, b]) => along(b) - along(a))[0]?.[0] ?? null;
  }
  /** The pointer lets go of it: for that answer, or for none, and it goes back. */
  drops(id: string | null, gives: () => void): void {
    const c = this.carried; if (c === null || c.goes !== null) return; if (id !== null) { c.id = id; c.gives = gives; } else { this.quiet(); sound.skin(); }
    c.goes = { since: performance.now(), from: c.at, ms: id === null ? MS.back : MS.lays, there: id !== null };
  }
  private begin(taken: Taken, at: Spot | null, id: string | null, gives: (() => void) | null): boolean {
    const box = taken.is === 'box' ? taken.box : null, deed = id === null ? null : this.deed(id), by = deed?.takes === 'thing' && deed.by !== undefined ? this.works[deed.by] : undefined, home = this.home(box, id) ?? (taken.is === 'hand' ? (this.palms.get(taken.arm) ?? this.rest(taken.arm)?.palm ?? null) : null); if (home === null) return false;
    const now = performance.now(), k = this.how.pace(), arm = taken.is === 'hand' ? taken.arm : (by ?? this.free([home.x, ...(deed === null ? [] : [deed.to.x])])), reach = taken.is === 'hand' || by !== undefined ? 0 : at === null ? MS.reaches : MS.there;
    this.carried = { id, takes: taken.is, box, arm, since: now, reach, start: this.palms.get(arm) ?? null, at: home, to: at ?? home, out: false, sinks: null, goes: at !== null ? null : { since: now + reach * k, from: home, ms: deed?.ms ?? MS.goes, there: true }, done: null, gives }; return true;
  }
  /** Where a container hangs in its rack, or a thing is taken. */
  private home(box: number | null, id: string | null): Spot | null {
    if (box !== null) { const p = placeOf(`box:${box}`); return p === null ? null : { x: p.x, y: p.y - 0.5 * this.boxWide(box) * HIGH }; }
    const deed = id === null ? null : this.deed(id); return deed?.takes === 'thing' ? deed.from : null;
  }
  private boxWide(box: number): number { const p = placeOf(`box:${box}`); return p === null ? 0 : (p.r / 0.6) * 2.33; }
  /** Where a container hangs that is set down: the middle of its upper edge. */
  private set({ to, turn, wide, n = 1 }: Extract<Deed, { takes: 'box' }>): Spot { const h = n * HIGH * wide; return { x: to.x + Math.sin(turn) * h, y: to.y - Math.cos(turn) * h }; }
  private end(deed: Deed): Spot { return deed.takes === 'box' ? this.set(deed) : deed.to; }
  private rest(i: number): Rest | null { return restsAt(i, this.row); }
  /** They stand on her posts, however much room is under her: hung there they were cut off by the edge of the page and lay behind its last answer (2026-12-23). A phone has her other body, and the words over her stand close. */
  private get row(): Row { return { many: this.many, mid: this.mid, long: this.long, high: 0.6, ...(innerHeight < 500 ? { over: true as const } : { cranes: true as const }) }; }
  /** The free arm nearest to all of these places that does not grow out of her right under the first: it would have to bend back on itself. */
  private free(over: readonly number[], least = 0.16): number {
    const bad = (i: number): number => { /* by where she comes to lie: as a page opens she is still on her way there, and an arm from her other end waved across its words (2026-12-24) */ const x = this.mid + (footAt(i, this.many) - 0.5) * this.long; return over.reduce((n, q) => n + Math.abs(x - q), 0) + 3 * Math.max(0, least * this.long - Math.abs(x - over[0]!)) + (this.works.includes(i) ? 1e6 : 0); };
    return Array.from({ length: this.many }, (_, i) => i).reduce((a, b) => (bad(b) < bad(a) ? b : a));
  }
  /** The arm whose empty hand goes there: one from further along where that is below her back, for right over it there is no room for it. */
  private reaching(to: Spot): number { return this.free([to.x], to.y > (this.rest(0)?.root.y ?? Infinity) ? 0.16 : 0.1); }
  /** All that are out of their racks with this one: as many as the answer asks for, from the last on. */
  private boxes(c: Carried): readonly number[] { if (c.box === null) return []; const deed = c.id === null ? null : this.deed(c.id), n = deed?.takes === 'box' ? (deed.n ?? 1) : 1; return Array.from({ length: n }, (_, i) => c.box! - i).filter((i) => i >= 0); }

  private draw(t: number): void {
    this.frame = requestAnimationFrame(this.draw);
    const ship = her(), { room, call, how, g, dots } = this; if (ship === null || room === null || this.long === 0) return;
    // She and her hands stand there as soon as she does, and nothing else is waited for: who has come begins when all its pictures are here, or after a while with those that are, and each of the others comes in when it is (asked for so, 2026-12-24).
    if (ship.coming()) return; if (this.stood < 0) this.stood = t;
    if (this.from < 0 && (t - this.stood > MS.waits || call.pictures(room).every((n) => this.art.has(n)))) { this.from = t; how.begins(); }
    const k = Math.max(0.01, how.pace()), now = performance.now(), dt = Math.min(100, t - this.last); this.last = t;
    const had = this.carried, moved = had === null ? null : this.carries(had, now, dt, k), carried = this.carried, time = how.calm || how.told ? 1e9 : this.from < 0 ? 0 : (t - this.from) / k;
    const moment = (this.moment = call.at({ ...room, now: how.calm ? 0 : t / 1000, of: placeOf }, time, moved)), busy = carried !== null;
    if (call.wound !== undefined && this.from >= 0 && (moment.wound ?? call.wound[1]) !== this.open) { this.open = moment.wound ?? call.wound[1]; bear({ wounds: { [call.wound[0]]: this.open } }); }
    if (moment.lit !== undefined && moment.lit !== burns.goal()) burns.set(moment.lit);
    /* what is only pressed is seen too as it is pointed at */ for (const id of new Set([...Object.keys(moment.deeds), ...this.near.keys(), ...(this.pointed === null ? [] : [this.pointed])])) { const was = this.near.get(id) ?? 0, to = (busy ? (carried.goes === null ? this.aims : null) ?? carried.id : this.pointed) === id ? 1 : 0; this.near.set(id, how.calm ? to : was + (to - was) * (1 - Math.exp(-dt / 90))); }
    moment.hands?.forEach(({ near }, i) => { if (this.works[i] === undefined) this.works[i] = this.free([near + 1e-3 * this.long], 0); });
    const reaches: Reach[] = [], stirs = busy || this.pointed === null ? null : this.stirs(this.pointed);
    for (let i = 0; i < this.many; this.palms.set(i, reaches.findLast((r) => r.id === `call${i}`)?.palm ?? { x: 0, y: 0 }), i++) {
      const it = atRest(`call${i}`, i, this.row, how.calm ? null : t); if (it === null) continue; const { rest, lies } = it;
      const work = moment.hands?.[this.works.indexOf(i)], has = carried?.arm === i && !(carried.box !== null && carried.done !== null) && !this.drawn(carried); if (moment.hands === null && !has) continue; const does = work !== undefined ? 'works' : has ? 'has' : 'lies', was = this.turns.get(i);
      if (was?.does !== does) this.turns.set(i, { does, since: was === undefined ? -Infinity : now, from: this.palms.get(i) ?? lies.palm });
      // From one thing to the next a hand goes over in a bow, and has nothing on the way.
      const { since, from } = this.turns.get(i)!, over = ease((now - since) / (MS.folds * k)), comes = (r: Reach): Reach => (over >= 1 ? r : { ...r, palm: bowed(from, r.palm, over, 0.03 * this.long), on: null, lit: over < 0.5 ? 1 : r.lit });
      if (work !== undefined) { reaches.push(comes(work.does(lies, rest))); continue; }
      if (has) { reaches.push(this.holds(carried, lies, now, k)); continue; }
      if (over < 1) { reaches.push(comes(lies)); continue; }
      const q = stirs?.arm === i ? (this.near.get(this.pointed!) ?? 0) : 0; reaches.push(q < 0.02 || stirs === null ? lies : { ...lies, palm: lerp(lies.palm, { x: lies.palm.x + 0.24 * (stirs.to.x - lies.palm.x), y: lies.palm.y + 0.24 * (stirs.to.y - lies.palm.y) - 0.02 * this.long }, q), lit: q > 0.1 ? 1 : 0 });
    }
    this.arms.draw(reaches, t / 1000, how.calm);
    g.setTransform(dots, 0, 0, dots, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.imageSmoothingQuality = 'high';
    const near = (id: string): number => this.near.get(id) ?? 0, art = (name: string): HTMLImageElement | HTMLCanvasElement => this.seen(name, now), { behind } = this;
    if (moment.behind !== undefined) { behind.setTransform(dots, 0, 0, dots, 0, 0); behind.clearRect(0, 0, innerWidth, innerHeight); behind.imageSmoothingQuality = 'high'; behind.save(); /* what ends behind her is not seen under her */ if (moment.beside !== true) { behind.beginPath(); behind.rect(0, 0, innerWidth, (ship.under(this.mid)?.y ?? innerHeight) + 0.1 * this.long); behind.clip(); } moment.behind(behind, art, near); behind.restore(); }
    moment.draw?.(g, art, (i) => this.arms.web?.(`call${this.works[i]}`) ?? null, near, (i) => this.wrist(this.works[i]));
    for (const [id, deed] of Object.entries(moment.deeds)) if (deed.takes === 'box' && deed.bare !== true && carried?.done == null && (carried === null || carried.goes !== null)) this.waits(deed, Math.max(near(id), carried?.box != null ? 0.7 : 0), clamp(time / 1500 - 0.6));
    this.lights(); if (carried !== null && carried.box !== null) this.hangs(carried, now, k);
  }
  /** A picture as it is seen now: not here yet, coming in, or there. */
  private seen(name: string, now: number): HTMLImageElement | HTMLCanvasElement {
    const im = this.art.get(name); if (im === undefined) return this.blank; const come = this.came.get(name)!, q = this.how.calm || this.from < 0 || come <= this.from ? 1 : (now - come) / (MS.comes * Math.max(0.01, this.how.pace())); if (q >= 1) { this.fades.delete(name); return im; }
    let c = this.fades.get(name); if (c === undefined) this.fades.set(name, (c = Object.assign(document.createElement('canvas'), { width: im.naturalWidth, height: im.naturalHeight }))); const g = c.getContext('2d') as CanvasRenderingContext2D; g.clearRect(0, 0, c.width, c.height); g.globalAlpha = clamp(q); g.drawImage(im, 0, 0); return c;
  }
  /** The wrist of that arm, and how far it is turned from upright. */
  private wrist(arm: number | undefined): Web | null {
    const ends = this.arms.ends?.(`call${arm}`) ?? null; if (ends === null) return null; const { hand, elbow } = ends, long = Math.max(1, far(hand, elbow)), x = (elbow.x - hand.x) / long, y = (elbow.y - hand.y) / long, down = Math.min(0.5 * long, 0.036 * this.long);
    return { x: hand.x + x * down, y: hand.y + y * down, turn: Math.atan2(-x, y) };
  }
  /** Where a container is asked for: the empty outline of one. */
  private waits({ to, turn, wide, n = 1 }: Extract<Deed, { takes: 'box' }>, near: number, seen: number): void {
    const { g } = this, h = wide * HIGH; g.save(); g.translate(to.x, to.y); g.rotate(turn); g.strokeStyle = `rgba(251,239,227,${(seen * (0.45 + 0.55 * near)).toFixed(3)})`; g.lineWidth = Math.max(1, wide * (0.012 + 0.008 * near)); g.setLineDash([wide * 0.06, wide * 0.045]);
    for (let i = 0; i < n; i++) g.strokeRect(-wide / 2, -h * (i + 1), wide, h); g.restore();
  }
  /** Which arm stirs when an answer is pointed at, and towards what. */
  private stirs(id: string): { readonly arm: number; readonly to: Spot } | null { const deed = this.deed(id); if (deed === null || (deed.takes !== 'box' && deed.by !== undefined)) return null; const to = deed.takes === 'thing' ? deed.from : deed.to; return { arm: deed.takes === 'hand' ? this.reaching(to) : this.free([to.x]), to }; }

  /** Whether the hand that has it is the page's. */
  private drawn(c: Carried): boolean { const deed = c.id === null ? null : this.deed(c.id); return deed !== null && deed.takes !== 'box' && deed.drawn === true; }
  private pulling: Parameters<typeof sound.pulls>[0] | null = null;
  /** Nothing is pulled any more. */
  private quiet(): void { if (this.pulling !== null) sound.pulls(this.pulling, null); this.pulling = null; }
  /** One picture of what is carried: where it is. */
  private carries(c: Carried, now: number, dt: number, k: number): Moved | null {
    const deed = c.id === null ? null : this.deed(c.id), home = this.home(c.box, c.id) ?? (c.takes === 'hand' ? (this.rest(c.arm)?.palm ?? c.at) : c.at), came = c.reach === 0 ? 1 : clamp((now - c.since) / (c.reach * k));
    if (came < 1) c.at = home;
    else {
      if (!c.out) { c.out = true; if (c.box !== null) this.how.out(this.boxes(c)); }
      if (c.goes === null) c.at = lerp(c.at, deed?.takes === 'thing' ? this.kept(deed, c.to) : c.to, 1 - Math.exp(-dt / (deed?.takes === 'thing' ? (deed.heavy ?? MS.after) : MS.after)));
      else {
        const { since, from, ms, there } = c.goes, q = clamp((now - since) / (ms * k)), end = there && deed !== null ? this.end(deed) : home; if (there && c.done === null && c.box !== null) this.how.out(this.boxes(c));
        c.at = bowed(from, end, ease(q), there && deed?.takes !== 'thing' ? 0.03 * this.long : 0);
        if (q >= 1 && !there) { if (c.box !== null) this.how.out([]); c.sinks ??= now; if (!this.drawn(c) || now - c.sinks >= MS.sinks * k) this.carried = null; }
        if (q >= 1 && there) { if (c.done === null) { c.done = now; this.how.there(c.id!); } if (c.gives !== null && now - c.done >= (deed?.rests ?? 0) * k) { const gives = c.gives; c.gives = null; gives(); } }
      }
    }
    if (deed?.takes === 'thing' && deed.heard !== undefined && came >= 1 && c.done === null && c.goes?.there !== false) { this.pulling = deed.heard; sound.pulls(deed.heard, clamp(far(c.at, deed.from) / Math.max(1, far(deed.to, deed.from)))); } else this.quiet();
    if (c.id === null) return null; const from = deed?.takes === 'thing' ? deed.from : home;
    const comes = deed?.takes === 'hand' && deed.drawn === true && c.goes !== null ? ease((now - c.goes.since) / (c.goes.ms * k)) : null;
    return { id: c.id, at: c.at, came: c.sinks === null ? (comes ?? came) : 1 - clamp((now - c.sinks) / (MS.sinks * k)), go: comes ?? (deed === null ? 0 : clamp(far(c.at, from) / Math.max(1, far(this.end(deed), from)))), done: c.done === null ? 0 : (now - c.done) / k + 0.001 };
  }
  /** Where a thing can be that the pointer wants there. */
  private kept({ from, to, line }: Extract<Deed, { takes: 'thing' }>, at: Spot): Spot { if (line === undefined) return at; const long = Math.max(1, far(from, to)), x = (to.x - from.x) / long, y = (to.y - from.y) / long, on = Math.min(line[1], Math.max(line[0], (at.x - from.x) * x + (at.y - from.y) * y)); return { x: from.x + on * x, y: from.y + on * y }; }
  /** Whether what it has hangs from the hand, or the hand closes round it from below. */
  private hung(c: Carried): boolean { const deed = c.id === null ? null : this.deed(c.id); return c.box !== null || (deed?.takes === 'thing' && deed.hangs === true); }
  /** How much larger a hand is that has something than one at rest: nearer to us, and among large ones larger still. */
  private large(): number { return this.moment?.hands === null ? 1.9 : 1.3; }
  /** Where her palm is while it has this. */
  private palm(c: Carried, at: Spot): Spot {
    const size = PALM * this.long * this.large(), root = this.rest(c.arm)?.root ?? at, deed = c.id === null ? null : this.deed(c.id); if (c.takes === 'hand') return at;
    return this.hung(c) || deed?.takes !== 'thing' ? { x: at.x - (at.x >= root.x ? 1 : -1) * WEB.x * size, y: at.y - WEB.y * size } : { x: at.x - Math.cos(deed.faces ?? -Math.PI / 2) * (deed.r + 0.5 * size), y: at.y - Math.sin(deed.faces ?? -Math.PI / 2) * (deed.r + 0.5 * size) };
  }
  private holds(c: Carried, lies: Reach, now: number, k: number): Reach {
    const came = c.reach === 0 ? ease((now - c.since) / (160 * k)) : ease((now - c.since) / (c.reach * k)), size = lies.size * (1 + (this.large() - 1) * came), palm = this.palm(c, c.at), deed = c.id === null ? null : this.deed(c.id);
    if (c.takes === 'hand') return { ...lies, size, palm: c.at, lit: 1, on: c.done !== null && deed?.takes === 'hand' ? (deed.on ?? null) : null };
    if (came < 1) return { ...lies, size, palm: bowed(c.start ?? lies.palm, palm, came, 0.05 * this.long), lit: 1 };
    return { ...lies, size, palm, on: this.hung(c) || deed?.takes !== 'thing' ? { ...c.at, r: size, is: 'thing', hull: 'box' } : { ...c.at, r: deed.r, is: 'thing', hull: 'over' } };
  }
  /** The containers in her hand, one under the other, or where they are set down. */
  private hangs(c: Carried, now: number, k: number): void {
    const { g } = this, web = this.arms.web?.(`call${c.arm}`) ?? null, deed = c.id === null ? null : this.deed(c.id), there = deed?.takes === 'box' ? deed : null; if (now - c.since < c.reach * k || (web === null && c.done === null)) return;
    const small = this.boxWide(c.box!), q = c.goes?.there === true && there !== null ? ease((now - c.goes.since) / Math.max(1, c.goes.ms * k)) : 0, w = there !== null ? small + (there.wide - small) * q : small, at = c.done !== null && there !== null ? /* on what it was set down on, where that is now */ this.set(there) : web ?? c.at, turn = (web?.turn ?? 0) * (1 - q) + (there?.turn ?? 0) * q;
    g.save(); g.translate(at.x, at.y); g.rotate(turn); this.boxes(c).forEach((box, i) => { const im = this.art.get(this.how.paint(box)); if (im !== undefined) g.drawImage(im, -w / 2, i * HIGH * w, w, HIGH * w); }); g.restore();
  }
}
