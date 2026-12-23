// Her arms where nobody fights. They lie folded on her back; sent for something, one of them takes the containers it costs out of her ribs, lays them
// into the hand that holds the thing out, and comes back with the thing, to where it goes; and that hand goes in again with what it was given.
// Several can be on their way at once, and nobody waits for them (asked for so, 2026-12-23).
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import type { Stand } from '../client/her-layer.tsx';
import { her, placeOf } from '../client/her-layer.tsx';
import { clamp } from './art.ts';

/** When she has what she gives, when it lies in the other hand, when the thing is where it goes, and when her arm lies folded again: ms as drawn, from the press on. */
export const WHEN = { taken: 230, laid: 500, home: 900, folded: 1200 } as const;
/** From when to when the other hand goes in. */
const GOES_IN = [760, 1180] as const;

export type Errand = {
  /** Whose it is: a second one of the same name ends the first. */ readonly id: string;
  /** What she gives: the part of her it comes from, its place now, its picture, and how wide it is; null: as wide as a container in its rack. */
  readonly loads: readonly { readonly id: string; readonly from: (Spot & { readonly r: number }) | null; readonly el: HTMLElement; readonly wide: number | null }[];
  /** The hand with the thing as it stood on the page (`Held` in `station.tsx`), and its wrist. It is seen in this room only: under it is the station. */
  readonly held: HTMLElement; readonly wrist: Spot; readonly bay: Spot & { readonly w: number; readonly h: number };
  /** Pixels of the window for one of the page. */ readonly scale: number;
  /** She comes back with what it held. */ readonly brings: boolean;
  /** Where that goes on her, asked again for every picture. */ readonly to: () => Spot | null;
  /** It goes into her blood, or takes in her skin. */ readonly glow: 'blood' | 'skin';
  /** What she gives has left its racks. */ readonly taken: () => void;
};
/** A picture that is carried: how wide and high it is, and the point of it that hangs. */
type Load = { readonly el: HTMLElement; readonly w: number; readonly h: number; readonly ox: number; readonly oy: number };
type Gift = Load & { readonly id: string; from: Spot };
type Trip = { readonly errand: Errand; readonly arm: number; readonly from: number; readonly gifts: readonly Gift[]; readonly start: Spot; readonly room: HTMLElement; readonly pinch: Spot; /** What she brings, and where it hung. */ readonly thing: (Load & { readonly hung: Spot }) | null; at: number };

/** What the pointer holds. Its hand comes to it first, then it hangs at `at`, and goes after `to`; let go of over nothing it goes back, from then on. */
type Pulled = { readonly gift: Gift; readonly arm: number; readonly since: number; readonly start: Spot; at: Spot; to: Spot; seen: number; /** It is out of its rack, or in it again. */ readonly lifted: (out: boolean) => void; out: boolean; goes: number | null; /** It is back in its rack, and only the hand is still on its way. */ back: boolean };

const mix = (a: number, b: number, t: number): number => a + (b - a) * t, lerp = (a: Spot, b: Spot, t: number): Spot => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), span = (t: number, a: number, b: number): number => ease(clamp((t - a) / (b - a)));
/** In a bow that rises over the straight line: no arm goes along a ruler. */
const bow = (a: Spot, b: Spot, t: number, high: number): Spot => { const p = lerp(a, b, t); return { x: p.x, y: p.y - Math.sin(Math.PI * t) * high }; };
/** How high the bow is, in lengths of hers: a hand that comes to the other side of its own root goes well over it, or the arm would have to fold up to nothing. */
const rises = (a: Spot, b: Spot, root: Spot, high = 0.02): number => ((a.x - root.x) * (b.x - root.x) < 0 ? 0.14 : high);
const numbers = (s: string | undefined): readonly number[] => (s ?? '').split(',').map(Number);

/** In lengths of hers, as in the fight: from one resting hand to the next, half a palm, how far behind its hand an arm grows out of her, and how far the middle one is from her middle. */
const APART = 0.1418, PALM = 0.0217, BACK = 0.1245, ASIDE = 0.0125;
/** The first of them lies no nearer to her stern than this from her middle, and the last no nearer to her brow. */
const FIRST = -0.271, LAST = 0.335;
/** What hangs from her hand hangs this far beyond and below the middle of its palm, in half palms. */
const WEB = { x: 0.67, y: 0.86 } as const;
/** How long a hand takes to what the pointer has pressed, how long that takes back into its rack, how long the hand then takes to lie folded, and how closely it goes after the pointer: ms. */
const PULL = { there: 110, back: 240, folds: 220, after: 38 } as const;
/** How wide a container is in the other hand, for the height of that. */
const FITS = 0.40;

export class Crew {
  private readonly things = Object.assign(document.createElement('div'), { className: 'lk-things' });
  private readonly arms: Arms;
  private trips: Trip[] = [];
  private frame = 0;
  private many = 5;
  /** Her middle and her length in the window. */ private mid = 0; private long = 0;
  private pulled: Pulled | null = null;
  private readonly how: { readonly calm: boolean; readonly pace: () => number };
  constructor(host: HTMLElement, make: (host: HTMLElement) => Arms, how: Crew['how']) {
    this.how = how; host.append(this.things); this.arms = make(host); this.draw = this.draw.bind(this); this.frame = requestAnimationFrame(this.draw);
  }
  /** So many arms has she, and there she lies. */
  lies(arms: number, box: DesignBox, stand: Stand): void { this.many = Math.min(7, Math.max(1, arms)); this.long = stand.w * box.scale; this.mid = stand.x * box.scale + box.offset.x; this.arms.size(innerWidth, innerHeight, devicePixelRatio); }
  dispose(): void { cancelAnimationFrame(this.frame); for (const t of this.trips) this.end(t); this.arms.dispose(); this.things.remove(); }

  /** Where hand `i` lies folded, and where its arm grows out of her. */
  private rest(i: number): { readonly palm: Spot; readonly root: Spot; readonly out: Spot } | null {
    if (this.long === 0) return null;
    const step = Math.min(APART, (LAST - FIRST) / Math.max(1, this.many - 1)), first = Math.max(FIRST, ASIDE - ((this.many - 1) / 2) * step), x = this.mid + (first + i * step) * this.long;
    const on = her()?.under(x), root = her()?.under(x - BACK * this.long); if (on == null || root == null) return null;
    return { palm: { x, y: on.y - 0.1 * PALM * this.long }, root: { x: root.x, y: root.y }, out: { x: root.nx, y: root.ny } };
  }
  /** The free arm that does this best: near to all of these places, and grown out of her well beside those that are in her, or it would have to bend back on itself. */
  private free(inHer: readonly number[], over: readonly number[]): number {
    const busy = new Set(this.trips.map((t) => t.arm)); if (this.pulled !== null) busy.add(this.pulled.arm);
    const all = Array.from({ length: this.many }, (_, i) => i).filter((i) => !busy.has(i)); if (all.length === 0) { const first = this.trips[0]; if (first === undefined) return 0; this.end(first); return first.arm; }
    const far = (x: number, q: number, least: number, long = 0.3): number => long * Math.abs(x - q) + 3 * Math.max(0, least * this.long - Math.abs(x - q));
    const bad = (i: number): number => { const x = this.rest(i)?.root.x ?? 0; return [...inHer.map((q) => far(x, q, 0.22)), ...over.map((q) => far(x, q, 0.05, 0.5))].reduce((a, b) => a + b, 0); };
    return all.reduce((a, b) => (bad(b) < bad(a) ? b : a));
  }
  private load(el: HTMLElement, w: number, h: number, ox = w / 2, oy = 0): Load { el.style.cssText += `;position:absolute;left:0;top:0;width:${w}px;height:${h}px;margin:0;opacity:0;transform-origin:0 0`; this.things.append(el); return { el, w, h, ox, oy }; }
  private gift({ id, from, el, wide }: Errand['loads'][number]): Gift | null { if (from === null) return null; const w = wide ?? (from.r / 0.6) * 2.33; return { ...this.load(el, w, wide === null ? w * 0.43 : w), id, from }; }

  sends(errand: Errand): void {
    const k = this.how.pace(); this.recalls(errand.id); if (k === 0 || this.how.calm) { this.pulled?.gift.el.remove(); this.pulled?.lifted(false); this.pulled = null; errand.taken(); return; }
    const pulled = this.pulled?.back === false ? this.pulled : null; this.pulled = null; pulled?.lifted(false);
    // What the pointer has brought already need not be fetched: it is one of those that are paid, whichever it was.
    const own = pulled === null ? -1 : Math.max(errand.loads.findIndex((l) => l.id === pulled.gift.id), errand.loads.findIndex((l) => l.id.startsWith('box:'))), gifts = errand.loads.flatMap((l, i) => (pulled !== null && i === own ? [{ ...pulled.gift, from: { x: pulled.at.x, y: pulled.at.y + pulled.gift.h / 2 } }] : (this.gift(l) ?? []))); if (own < 0) pulled?.gift.el.remove();
    // The hand of the station stands over the page now, and is seen as far down as its collar.
    const { held, wrist, bay, scale } = errand, room = Object.assign(document.createElement('div'), { className: 'lk-bay' }); Object.assign(room.style, { left: `${bay.x - bay.w}px`, top: `${bay.y - bay.h}px`, width: `${3 * bay.w}px`, height: `${2 * bay.h - 0.06 * bay.h}px` });
    room.append(held); this.things.prepend(room);
    const [px = 0, py = 0] = numbers(held.dataset['pinch']), pinch = { x: wrist.x + px * scale, y: wrist.y + py * scale }, el = held.querySelector<HTMLElement>('.lk-thing'), [x = 0, y = 0, w = 0, h = 0, ox = 0, oy = 0] = numbers(el?.dataset['lies']);
    const thing = !errand.brings || el === null ? null : { el, w: w * scale, h: h * scale, ox: ox * scale, oy: oy * scale, hung: { x: wrist.x + (x + ox) * scale, y: wrist.y + (y + oy) * scale } };
    const arm = pulled?.arm ?? this.free([...gifts.slice(0, 1).map((g) => g.from.x), ...[errand.brings ? errand.to() : null].flatMap((p) => (p === null ? [] : [p.x]))], [pinch.x]), start = this.rest(arm)?.palm ?? pinch;
    this.trips.push({ errand, arm, from: performance.now() - (pulled === null ? 0 : WHEN.taken * k), gifts, start, room, pinch, thing, at: -1 });
    this.goesIn(this.trips.at(-1)!, 0);
  }
  /** It was taken back. */
  recalls(id: string): void { for (const t of this.trips.filter((q) => q.errand.id === id)) this.end(t); }
  /** The pointer takes a container out of her ribs. */
  pulls(load: Errand['loads'][number], at: Spot, lifted: Pulled['lifted']): boolean {
    if (this.pulled?.back === false) return false; const gift = this.gift(load); if (gift === null) return false;
    const arm = this.free([at.x], []), now = performance.now(); this.pulled = { gift, arm, since: now, start: this.rest(arm)?.palm ?? at, at: { x: gift.from.x, y: gift.from.y - gift.h / 2 }, to: at, seen: now, lifted, out: false, goes: null, back: false }; return true;
  }
  moves(at: Spot): void { if (this.pulled !== null && this.pulled.goes === null) this.pulled.to = at; }
  /** It lets go of it over nothing: the container goes back into its rack. */
  drops(): void { if (this.pulled !== null) this.pulled.goes ??= performance.now(); }
  /** One picture of what the pointer holds. */
  private pulling(p: Pulled, now: number, base: Reach, size: number, after: (() => void)[]): Reach {
    const large = size * 1.25, rack = { x: p.gift.from.x, y: p.gift.from.y - p.gift.h / 2 }, came = this.how.calm ? 1 : ease(clamp((now - p.since) / PULL.there)), gone = p.goes === null ? 0 : this.how.calm ? 1 : ease(clamp((now - p.goes) / PULL.back)), dt = now - p.seen; p.seen = now;
    if (came < 1) { after.push(() => this.put(p.gift, rack, 0, 1, 1)); if (!p.out) { p.out = true; p.lifted(true); } return { ...base, size: mix(size, large, came), palm: lerp(p.start, this.over(rack, base.root, large), came), lit: 1 }; }
    if (p.goes !== null && gone >= 1) {
      if (!p.back) { p.back = true; p.lifted(false); after.push(() => p.gift.el.remove()); }
      const folds = this.how.calm ? 1 : ease(clamp((now - p.goes - PULL.back) / PULL.folds)); if (folds >= 1) this.pulled = null;
      return { ...base, size: mix(large, size, folds), palm: bow(this.over(rack, base.root, large), base.palm, folds, rises(rack, base.palm, base.root) * this.long), lit: folds < 0.5 ? 1 : 0 };
    }
    const near = 1 - Math.exp(-dt / PULL.after); p.at = lerp(p.at, p.to, this.how.calm ? 1 : near); const at = lerp(p.at, rack, gone);
    after.push(() => { const web = this.arms.web?.(base.id); if (web != null) this.put(p.gift, web, web.turn, 1, 1); }); return this.holding(base, at, large);
  }

  private end(t: Trip): void { for (const g of t.gifts) g.el.remove(); t.thing?.el.remove(); t.room.remove(); this.trips = this.trips.filter((q) => q !== t); if (t.at < WHEN.taken) t.errand.taken(); }
  private put({ el, ox, oy }: Load, at: Spot, turn: number, scale: number, seen: number): void { el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) rotate(${turn.toFixed(3)}rad) scale(${scale.toFixed(3)}) translate(${-ox}px,${-oy}px)`; el.style.opacity = String(seen); }
  /** The hand of the station, `down` pixels further in than it stood. */
  private goesIn({ errand: { held, wrist, bay, scale } }: Trip, down: number): void { held.style.transform = `translate(${wrist.x - bay.x + bay.w}px,${wrist.y - bay.y + bay.h + down}px) scale(${scale})`; }

  private draw(): void {
    this.frame = requestAnimationFrame(this.draw);
    const now = performance.now(), k = Math.max(0.01, this.how.pace()), size = PALM * this.long, reaches: Reach[] = [], after: (() => void)[] = [], busy = new Map(this.trips.map((t) => [t.arm, t]));
    for (let i = 0; i < this.many; i++) {
      const lies = this.rest(i); if (lies === null) continue;
      const base: Reach = { id: `dock${i}`, looks: 'palm', metal: false, root: lies.root, out: lies.out, tone: 0, palm: { x: lies.palm.x, y: lies.palm.y + (this.how.calm ? 0 : (1.5 / 1382) * this.long * Math.sin(now / 900 + i)) }, on: null, size, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0 };
      const trip = busy.get(i), pulled = this.pulled?.arm === i ? this.pulled : null;
      if (pulled !== null) { reaches.push(this.pulling(pulled, now, base, size, after)); continue; }
      reaches.push(trip === undefined ? base : this.goes(trip, (now - trip.from) / k, base, size, after));
    }
    this.arms.draw(reaches, now / 1000, this.how.calm);
    for (const f of after) f();
  }
  /** Where her palm is while what it holds hangs from here. */
  private over(from: Spot, root: Spot, size: number): Spot { const dir = from.x >= root.x ? 1 : -1; return { x: from.x - dir * WEB.x * size, y: from.y - WEB.y * size }; }
  private holding(base: Reach, at: Spot, size: number): Reach { return { ...base, size, palm: this.over(at, base.root, size), on: { ...at, r: size, is: 'thing', hull: 'box' } }; }

  /** One picture of a trip: `t` ms after the press. */
  private goes(trip: Trip, t: number, base: Reach, size: number, after: (() => void)[]): Reach {
    const { errand, gifts, thing, pinch } = trip, was = trip.at, { root } = base, high = errand.bay.h; trip.at = t;
    if (was < WHEN.taken && t >= WHEN.taken) errand.taken();
    if (was < WHEN.laid && t >= WHEN.laid && thing !== null) { errand.held.dataset['bare'] = 'true'; /* now the fingers on it are hers */ for (const im of thing.el.querySelectorAll('img')) if (im.dataset['hers'] !== undefined) im.src = im.dataset['hers']; this.load(thing.el, thing.w, thing.h); }
    if (was < WHEN.home && t >= WHEN.home) { thing?.el.remove(); const at = errand.to(); if (at !== null && errand.id !== 'home') this.glows(at, errand.glow); }
    if (t >= WHEN.folded) { after.push(() => this.end(trip)); return base; }
    const large = size * 1.25, first = gifts[0], small = first === undefined ? 1 : Math.min(1, (FITS * high) / first.w), rack: Spot = first === undefined ? pinch : { x: first.from.x, y: first.from.y - first.h / 2 }, there = errand.to() ?? root;
    // They lie in the other hand once they are there, and go in with it.
    const down = span(t, ...GOES_IN) * 1.1 * high; this.goesIn(trip, down);
    if (t >= WHEN.laid) { let y = pinch.y - 0.1 * high; for (const g of gifts) { this.put(g, { x: pinch.x, y: y + down }, 0, small, y + down + g.h * small < errand.bay.y + 0.94 * high ? 1 : 0); y += g.h * small * 0.95; } }
    // Out with an open hand, up with what she gives, back with the thing, and folded again.
    if (t < WHEN.taken) {
      const go = span(t, 0, WHEN.taken);
      return { ...base, size: mix(size, large, go), palm: bow(trip.start, this.over(rack, root, large), go, rises(trip.start, rack, root) * this.long), lit: go > 0.1 ? 1 : 0 };
    }
    const lay: Spot = { x: pinch.x, y: pinch.y - 0.1 * high };
    if (t < WHEN.laid && first !== undefined) {
      const go = span(t, WHEN.taken, WHEN.laid), hold = bow(rack, lay, go, rises(rack, lay, root, 0.03) * this.long), s = mix(1, small, go);
      after.push(() => { const web = this.arms.web?.(base.id); if (web == null) return; let y = web.y; for (const g of gifts) { const near = g === first ? 1 : clamp((t - WHEN.taken) / 110); this.put(g, lerp({ x: g.from.x, y: g.from.y - g.h / 2 }, { x: web.x, y }, near), web.turn * go, s, 1); y += g.h * s * 0.95; } });
      return this.holding(base, hold, large);
    }
    if (t < WHEN.home) {
      const go = span(t, WHEN.laid, WHEN.home), from = thing?.hung ?? lay;
      if (thing === null) return { ...base, size: mix(large, size, go), palm: bow(this.over(lay, root, large), base.palm, go, rises(lay, base.palm, root, 0.03) * this.long), lit: go < 0.6 ? 1 : 0 };
      const hold = bow(from, there, go, rises(from, there, root, 0.05) * this.long), s = mix(1, 0.42, go), gone = clamp((t - (WHEN.home - 80)) / 80);
      after.push(() => { const web = this.arms.web?.(base.id); if (web != null) this.put(thing, lerp(thing.hung, web, clamp((t - WHEN.laid) / 70)), web.turn * go, s, 1 - gone); });
      return this.holding(base, hold, large);
    }
    if (thing === null) return base;
    const go = span(t, WHEN.home, WHEN.folded);
    return { ...base, size: mix(large, size, go), palm: bow(this.over(there, root, large), base.palm, go, rises(there, base.palm, root) * this.long), lit: go < 0.5 ? 1 : 0 };
  }
  /** Where it took, she is warm for a moment. */
  private glows(at: Spot, of: 'blood' | 'skin'): void {
    const el = Object.assign(document.createElement('i'), { className: 'lk-glow' }), r = 0.075 * this.long; el.dataset['of'] = of; Object.assign(el.style, { left: `${at.x - r}px`, top: `${at.y - r}px`, width: `${2 * r}px`, height: `${2 * r}px` });
    this.things.append(el); el.animate([{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 0.9, offset: 0.25 }, { opacity: 0, scale: 1.25 }], { duration: 620 * this.how.pace(), easing: 'ease-out' }).finished.then(() => el.remove(), () => el.remove());
  }
}
