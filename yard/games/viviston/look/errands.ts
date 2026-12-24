// Her arms where nobody fights: at a dock, and as she crosses. They hang at rest; sent for something, they carry the containers it costs out of her bays and set them down on the station,
// one after another and two arms at once, and one of them comes back with the thing. How a hand carries is `cargo.ts`, one movement for all of the game; this file says who carries what, and when.
// Several can be on their way at once, and nobody waits for them (asked for so, 2026-12-23).
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import type { Stand } from '../client/her-layer.tsx';
import { her } from '../client/her-layer.tsx';
import type { Haul, Hauling } from '../client/ship.ts';
import { clamp } from './art.ts';
import { HELD } from './lift.ts';
import { atRest, PALM, type Rest, restsAt, ROOTED, type Row, SEEN } from './rests.ts';
import { type Crane, JIBS, stance } from './cranes.ts';
import { craneOf, edgeOf, from as inPainting, type Lies, onto, resting, standingIn, type Standing, wristOf } from './standing.ts';

/** ms at the ordinary pace: from the press on the first container is in her hand, each next one so much later, and the thing is in its place so long after the last. The numbers in the bar go by it. */
export const WHEN = { taken: 330, apart: 260, home: 2400 } as const;
/** How fast a hand goes with what is paid, with what joins her, and with cargo that she only puts somewhere else. */
const PACE = { pays: 1.65, joins: 1.15, works: 1.05 } as const;
/** So long after the last container has left her the hand for the thing goes off, ms: it is there as that is set down. */
const GOES_FOR = 420;

/** What a hand does, but for which hand it is. */
type Carry = Omit<Haul, 'arm' | 'rests' | 'palm'>;
export type Errand = {
  /** Whose it is: a second one of the same name ends the first. */ readonly id: string;
  /** What goes out, the first first: what it is, and where it goes. */ readonly pays: readonly { readonly what: () => Carry | null; /** The hand has it. */ readonly left: () => void; /** It lies there. */ readonly lies: () => void }[];
  /** What comes in for it. */ readonly takes: { readonly what: () => Carry | null; readonly left: () => void; readonly lies: () => void } | null;
  /** It was taken back before it was done: nothing of it stays on the page. */ readonly ends?: () => void;
};
type Going = { readonly id: string; readonly ends: () => void; over: boolean; hurried: boolean; readonly on: Set<Hauling>; readonly wakes: Set<() => void> };

/** A picture that hangs from her hand while the pointer has it: how wide and high it is. */
type Gift = { readonly el: HTMLImageElement; readonly w: number; readonly h: number; readonly id: string; readonly from: Spot };
/** What the pointer holds. Its hand comes to it first, then it hangs at `at`, and goes after `to`; let go of over nothing it goes back, from then on. */
type Pulled = { readonly gift: Gift; readonly arm: number; readonly since: number; readonly start: Spot; at: Spot; to: Spot; seen: number; /** It is out of its rack, or in it again. */ readonly lifted: (out: boolean) => void; out: boolean; goes: number | null; /** It is back in its rack, and only the hand is still on its way. */ back: boolean };

const mix = (a: number, b: number, t: number): number => a + (b - a) * t, lerp = (a: Spot, b: Spot, t: number): Spot => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** In a bow that rises over the straight line: no arm goes along a ruler. */
const bow = (a: Spot, b: Spot, t: number, high: number): Spot => { const p = lerp(a, b, t); return { x: p.x, y: p.y - Math.sin(Math.PI * t) * high }; };
/** How high the bow is, in lengths of hers: a hand that comes to the other side of its own root goes well over it, or the arm would have to fold up to nothing. */
const rises = (a: Spot, b: Spot, root: Spot, high = 0.02): number => ((a.x - root.x) * (b.x - root.x) < 0 ? 0.14 : high);
/** What hangs from her hand hangs this far beyond and below the middle of its palm, in half palms. */
const WEB = { x: 0.67, y: 0.86 } as const;
/** From where to where beside its post a crane has its own bay, in lengths of hers. */
const OWN = [0.03, 0.1] as const;
/** How long a hand takes to what the pointer has pressed, how long that takes back into its rack, how long the hand then takes to lie folded, and how closely it goes after the pointer: ms. */
const PULL = { there: 110, back: 240, folds: 220, after: 38 } as const;

/** So far a hand leans to what is picked, in lengths of hers, and how closely it goes after it, ms. */
const LEAN = { x: 0.07, y: 0.035, after: 130 } as const;

export class Crew {
  /** Whatever of the station or of her cargo is seen over the page. */ readonly things = Object.assign(document.createElement('div'), { className: 'lk-things' });
  /** Her arms where they come from behind her: in her older body, that has no open back. */ private readonly arms: Arms | null;
  /** Her five cranes, where her back stands open (asked for so, 2026-12-23). */ private readonly cranes: Standing | null;
  private frame = 0;
  private many = 5;
  /** Her middle and her length in the window. */ private mid = 0; private long = 0;
  private pulled: Pulled | null = null;
  /** The arms that carry something: they are drawn with that, and not among those at rest. */ private readonly out = new Set<number>();
  /** What is in a hand of hers by now: nobody else goes for it before it lies somewhere. */ private readonly moving = new Set<string>();
  private readonly going = new Set<Going>();
  private picked: { readonly at: Spot; readonly arm: number | null } | null = null; private readonly leant = new Map<number, { readonly u: number; readonly x: number }>(); private last = 0; private dt = 0;
  private readonly how: { readonly calm: boolean; readonly pace: () => number };
  constructor(host: HTMLElement, make: (host: HTMLElement) => Arms, how: Crew['how']) {
    this.how = how; host.append(this.things); this.cranes = ROOTED ? standingIn(host) : null; this.arms = ROOTED ? null : make(host); this.draw = this.draw.bind(this); this.frame = requestAnimationFrame(this.draw);
  }
  /** So many arms has she, and there she lies. */
  lies(arms: number, box: DesignBox, stand: Stand): void { this.many = Math.min(SEEN, Math.max(1, arms)); this.long = stand.w * box.scale; this.mid = stand.x * box.scale + box.offset.x; this.arms?.size(innerWidth, innerHeight, devicePixelRatio); }
  dispose(): void { cancelAnimationFrame(this.frame); for (const g of this.going) this.end(g); /* her cranes go with the page they stood on, as the rest of it does (asked for so, 2026-12-24) */ if (!this.things.isConnected || this.things.closest('#hf-leaving') !== null) return; this.arms?.dispose(); this.cranes?.dispose(); this.things.remove(); }

  /** Where hand `i` is at rest, and where its arm grows out of her. A crane has the edge of a thing at its `palm`. */
  private rest(i: number): Rest | null {
    if (this.cranes === null) return restsAt(i, this.row); const lies = this.lying, n = craneOf(i, this.many); if (lies === null) return null;
    return { palm: onto(lies, edgeOf(this.idle(n).wrist)), root: onto(lies, JIBS[n]!.post), out: { x: 0, y: -1 }, slack: 0 };
  }
  private get lying(): Lies | null { return her()?.cranes?.() ?? null; }
  /** Crane `n` with nothing to do, as it is this moment. */
  private idle(n: number): Crane { return resting(n, this.how.calm ? null : performance.now() / 1000); }
  private get row(): Row { return { many: this.many, mid: this.mid, long: this.long }; }
  /** How far a crane has to go out of its own bay to be there, for her length; over to the other side of its post is farther. Where her arms are no cranes the nearest is the best. */
  private goes(i: number, x: number): number { const rest = this.rest(i); if (rest === null) return Infinity; const by = (x - rest.root.x) / this.long; return this.cranes === null ? Math.abs(by) : Math.max(0, by < 0 ? OWN[0] - 1.6 * by : OWN[0] - by, by - OWN[1]); }
  /** The free arm that does this best: that whose own bay it is in, or the one beside it, and of these the one nearer to where it goes; null: both are at work, and nobody else reaches over their heads for it (asked for so, 2026-12-23). `any`: whoever is free. */
  private free(inHer: number, over: number, any = false): number | null {
    const near = Array.from({ length: this.many }, (_, i) => ({ i, far: this.goes(i, inHer) })).filter((q) => q.far < Infinity).sort((a, b) => a.far - b.far);
    const all = (any ? near : near.slice(0, 2)).filter(({ i }) => !this.out.has(i) && this.pulled?.arm !== i); if (all.length === 0) return null;
    const bad = ({ i, far }: (typeof all)[number]): number => far + 0.35 * this.goes(i, over); return all.reduce((a, b) => (bad(b) < bad(a) ? b : a)).i;
  }

  /** So long, or until something else is to be seen. */
  private waits(g: Going, ms: number): Promise<void> { if (g.hurried || g.over) return Promise.resolve(); return new Promise((r) => { const wake = (): void => { clearTimeout(t); g.wakes.delete(wake); r(); }, t = setTimeout(wake, ms * this.how.pace()); g.wakes.add(wake); }); }
  /** One hand carries one thing, as soon as one is free. Settles when that lies where it goes; `left` is said when the hand has it. */
  private async carries(g: Going, pace: number, { what, left, lies }: Errand['pays'][number], arm: number | null = null): Promise<void> {
    let did = false; const goes = (): void => { if (!did && !g.over) { did = true; left(); } }, there = (): void => { goes(); if (!g.over) lies(); };
    const ship = her(); let it: Carry | null = null, i = arm;
    while (!g.hurried && !g.over && i === null) { it = what(); if (it === null) break; if (it.what !== null && this.moving.has(it.what)) { await this.waits(g, 30); continue; } const at = (p: Haul['to']): Spot | null => (typeof p === 'string' ? ship?.place(p) ?? null : p), from = at(it.from ?? it.what)?.x ?? this.mid, to = at(it.to ?? it.what)?.x ?? this.mid; /* what comes in is set down by the arm beside its place */ i = it.from === null ? this.free(from, to) : this.free(to, from); if (i === null) await this.waits(g, 60); }
    it ??= what(); const rest = i === null ? null : this.rest(i); if (g.over) return; if (g.hurried || it === null || i === null || rest === null || ship?.haul === undefined) { if (arm !== null) this.out.delete(arm); return there(); }
    this.out.add(i); const quick = pace / this.how.pace(), h = await ship.haul({ ...it, arm: [i, this.many], rests: rest.palm, palm: PALM * this.long, pace: quick }).catch(() => null), back = (): void => void this.out.delete(i!);
    if (h === null || g.over) { h?.end(); back(); return there(); }
    const has = it.what; if (has !== null) this.moving.add(has); g.on.add(h); if (g.hurried) h.hurry(); void h.done.then(() => { g.on.delete(h); back(); });
    if (it.held === true) goes(); else void this.waits(g, (1000 * HELD) / pace).then(goes); await h.stands; there(); if (has !== null) this.moving.delete(has);
  }
  /** Out with what it costs, one after another, and in with what it is. */
  sends({ id, pays, takes, ends = () => undefined }: Errand): void {
    this.recalls(id); const k = this.how.pace(), pulled = this.pulled; this.pulled = null; pulled?.gift.el.remove();
    if (k === 0 || this.how.calm) { pulled?.lifted(false); for (const p of [...pays, ...(takes === null ? [] : [takes])]) { p.left(); p.lies(); } return; }
    const g: Going = { id, ends, over: false, hurried: false, on: new Set(), wakes: new Set() }; this.going.add(g);
    // What the pointer has brought already need not be fetched: it is one of those that are paid, whichever it was.
    const own = pulled === null || pulled.back ? null : pulled; if (own !== null) this.out.add(own.arm);
    const out = pays.map(async (p, i) => { await this.waits(g, i * WHEN.apart); const has = i === 0 ? own : null; await this.carries(g, PACE.pays, has === null ? p : { ...p, what: () => { const it = p.what(); return it === null ? null : { ...it, from: { x: has.at.x, y: has.at.y + has.gift.h / 2 }, held: true }; }, left: () => { has.lifted(false); p.left(); } }, has?.arm ?? null); });
    void (async () => { if (takes !== null) { if (pays.length > 0) await this.waits(g, (pays.length - 1) * WHEN.apart + GOES_FOR); await this.carries(g, PACE.joins, takes); } await Promise.all(out); this.going.delete(g); })();
  }
  /** She puts one of her containers somewhere else in her, only so. */
  async works(goes: Errand['pays'][number]): Promise<void> {
    const g: Going = { id: 'works', ends: () => undefined, over: false, hurried: false, on: new Set(), wakes: new Set() }; this.going.add(g); await this.carries(g, PACE.works, goes); this.going.delete(g);
  }
  /** The pointer has a container of hers. */
  get pulling(): boolean { return this.pulled !== null; }
  /** It was taken back; without a name: all of it, for she is at another place. */
  recalls(id?: string): void { for (const g of [...this.going].filter((q) => id === undefined || q.id === id)) this.end(g); }
  /** Something is pressed: all that is on its way is there at once. */
  hurries(): void { for (const g of this.going) { g.hurried = true; for (const h of g.on) h.hurry(); for (const wake of [...g.wakes]) wake(); } }
  private end(g: Going): void { g.over = true; this.going.delete(g); g.ends(); for (const h of g.on) h.end(); for (const wake of [...g.wakes]) wake(); }

  /** What is picked at the station: the free hand that is nearest leans a little to it and waits there, open, until it is taken or let go of (asked for so, 2026-12-23). */
  leansTo(at: Spot | null): void { this.picked = at === null ? null : { at, arm: this.free(at.x, at.x, true) }; }
  /** How far hand `i`, which rests there, leans by now, 0 to 1, and how far aside that is. */
  private leaning(i: number, palm: Spot): { readonly u: number; readonly x: number } {
    const to = this.picked?.arm === i ? this.picked.at : null, was = this.leant.get(i) ?? { u: 0, x: 0 }, u = this.how.calm ? Number(to !== null) : was.u + (Number(to !== null) - was.u) * (1 - Math.exp(-this.dt / LEAN.after)), x = to === null ? was.x : clamp(to.x - palm.x, -LEAN.x * this.long, LEAN.x * this.long); this.leant.set(i, { u, x }); return { u: u < 0.004 ? 0 : u, x };
  }
  /** How high it is lifted for that, in lengths of hers. */
  private lifts(now: number): number { return LEAN.y + (this.how.calm ? 0 : 0.0032 * Math.sin(now / 420)); }
  private leans(i: number, lies: Reach, now: number): Reach {
    const { u, x } = this.leaning(i, lies.palm); return u === 0 ? lies : { ...lies, palm: { x: lies.palm.x + u * x, y: lies.palm.y - u * this.lifts(now) * this.long }, close: (lies.close ?? 0) * (1 - u), spread: 0.6 * u, lit: 0.7 * u };
  }
  /** Crane `n` does the same: it leans over and lifts its open hand. */
  private bends(i: number, n: number, lies: Lies, now: number): Crane {
    const is = this.idle(n), { u, x } = this.leaning(i, onto(lies, is.wrist)); return u === 0 ? is : { ...is, ...stance(n, { x: is.wrist.x + (u * x) / lies.k, y: is.wrist.y - (u * this.lifts(now) * this.long) / lies.k }), end: u > 0.3 ? 'open' : is.end };
  }
  /** The pointer takes a container out of her ribs. */
  pulls({ id, from, el }: { readonly id: string; readonly from: (Spot & { readonly r: number; readonly wide?: number; readonly high?: number }) | null; readonly el: HTMLImageElement }, at: Spot, lifted: Pulled['lifted']): boolean {
    if (this.pulled?.back === false || from === null) return false; const w = from.wide ?? (from.r / 0.6) * 2.33, h = from.high ?? w * 0.43, arm = this.free(at.x, at.x, true); if (arm === null) return false;
    el.style.cssText += `;position:absolute;left:0;top:0;width:${w}px;height:${h}px;margin:0;opacity:0;transform-origin:0 0`; if (this.cranes === null) this.things.append(el);
    const now = performance.now(), gift: Gift = { el, w, h, id, from }; this.pulled = { gift, arm, since: now, start: this.rest(arm)?.palm ?? at, at: { x: from.x, y: from.y - h / 2 }, to: at, seen: now, lifted, out: false, goes: null, back: false }; return true;
  }
  moves(at: Spot): void { if (this.pulled !== null && this.pulled.goes === null) this.pulled.to = at; }
  /** It lets go of it over nothing: the container goes back into its rack. */
  drops(): void { if (this.pulled !== null) this.pulled.goes ??= performance.now(); }
  /** One picture of what the pointer holds. */
  private leads(p: Pulled, now: number, base: Reach, size: number, after: (() => void)[]): Reach {
    const large = size * 1.25, rack = { x: p.gift.from.x, y: p.gift.from.y - p.gift.h / 2 }, came = this.how.calm ? 1 : ease(clamp((now - p.since) / PULL.there)), gone = p.goes === null ? 0 : this.how.calm ? 1 : ease(clamp((now - p.goes) / PULL.back)), dt = now - p.seen; p.seen = now;
    if (came < 1) { after.push(() => this.put(p.gift, rack, 0)); if (!p.out) { p.out = true; p.lifted(true); } return { ...base, size: mix(size, large, came), palm: lerp(p.start, this.over(rack, base.root, large), came), lit: 1 }; }
    if (p.goes !== null && gone >= 1) {
      if (!p.back) { p.back = true; p.lifted(false); after.push(() => p.gift.el.remove()); }
      const folds = this.how.calm ? 1 : ease(clamp((now - p.goes - PULL.back) / PULL.folds)); if (folds >= 1) this.pulled = null;
      return { ...base, size: mix(large, size, folds), palm: bow(this.over(rack, base.root, large), base.palm, folds, rises(rack, base.palm, base.root) * this.long), lit: folds < 0.5 ? 1 : 0 };
    }
    const near = 1 - Math.exp(-dt / PULL.after); p.at = lerp(p.at, p.to, this.how.calm ? 1 : near); const at = lerp(p.at, rack, gone);
    after.push(() => { const web = this.arms?.web?.(base.id); if (web != null) this.put(p.gift, web, web.turn); });
    return { ...base, size: large, palm: this.over(at, base.root, large), on: { ...at, r: large, is: 'thing', hull: 'box' } };
  }
  private put({ el, w }: Gift, at: Spot, turn: number): void { el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) rotate(${turn.toFixed(3)}rad) translate(${-w / 2}px,0)`; el.style.opacity = '1'; }
  /** Where her palm is while what it holds hangs from here. */
  private over(from: Spot, root: Spot, size: number): Spot { const dir = from.x >= root.x ? 1 : -1; return { x: from.x - dir * WEB.x * size, y: from.y - WEB.y * size }; }

  private draw(): void {
    this.frame = requestAnimationFrame(this.draw);
    const now = performance.now(); this.dt = Math.min(100, now - this.last); this.last = now; if (this.cranes !== null) return this.stand(now);
    const size = PALM * this.long, reaches: Reach[] = [], after: (() => void)[] = [];
    for (let i = 0; i < this.many; i++) { const base = this.out.has(i) ? undefined : atRest(`dock${i}`, i, this.row, this.how.calm ? null : now)?.lies; if (base === undefined) continue; const { pulled } = this; reaches.push(pulled?.arm === i ? this.leads(pulled, now, base, size, after) : this.leans(i, base, now)); }
    this.arms?.draw(reaches, now / 1000, this.how.calm);
    for (const f of after) f();
  }
  /** One picture of her cranes: those that carry something are drawn with that. */
  private stand(now: number): void {
    const lies = this.lying, all = lies === null ? [] : Array.from({ length: this.many }, (_, i) => i).flatMap((i): readonly Crane[] => { if (this.out.has(i)) return []; const n = craneOf(i, this.many), { pulled } = this; return [pulled?.arm === i ? this.holds(pulled, now, n, lies) : this.bends(i, n, lies, now)]; });
    this.cranes?.draw(lies, all);
  }
  /** Crane `n` with what the pointer has: its hand comes to that, and then it goes after the pointer. */
  private holds(p: Pulled, now: number, n: number, lies: Lies): Crane {
    const { from, w, h, el } = p.gift, rack = { x: from.x, y: from.y - h / 2 }, home = this.idle(n), since = (t: number, long: number): number => (this.how.calm ? 1 : ease(clamp((now - t) / long))), came = since(p.since, PULL.there), dt = now - p.seen; p.seen = now;
    const at = (edge: Spot, end: Crane['end'], thing: Spot | null = null): Crane => ({ ...stance(n, wristOf(inPainting(lies, edge))), end, ...(thing !== null ? { has: (g) => { if (el.complete) { const { x, y } = inPainting(lies, thing); g.drawImage(el, x - w / lies.k / 2, y, w / lies.k, h / lies.k); } } } : {}) });
    if (came < 1) { if (!p.out) { p.out = true; p.lifted(true); } return at(lerp(p.start, rack, came), 'open', rack); }
    if (p.goes !== null && now - p.goes >= (this.how.calm ? 0 : PULL.back)) {
      if (!p.back) { p.back = true; p.lifted(false); } const folds = since(p.goes + PULL.back, PULL.folds); if (folds >= 1) { this.pulled = null; return home; }
      return at(lerp(rack, onto(lies, edgeOf(home.wrist)), folds), 'open');
    }
    p.at = lerp(p.at, p.to, this.how.calm ? 1 : 1 - Math.exp(-dt / PULL.after)); const has = lerp(p.at, rack, p.goes === null ? 0 : since(p.goes, PULL.back)); return at(has, 'grips', has);
  }
  /** Where it took, she is warm for a moment. */
  glows(at: Spot, of: 'blood' | 'skin'): void {
    const el = Object.assign(document.createElement('i'), { className: 'lk-glow' }), r = 0.075 * this.long; el.dataset['of'] = of; Object.assign(el.style, { left: `${at.x - r}px`, top: `${at.y - r}px`, width: `${2 * r}px`, height: `${2 * r}px` });
    this.things.append(el); el.animate([{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 0.9, offset: 0.25 }, { opacity: 0, scale: 1.25 }], { duration: 620 * this.how.pace(), easing: 'ease-out' }).finished.then(() => el.remove(), () => el.remove());
  }
}
