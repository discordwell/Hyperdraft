// Her arms where nobody fights. They lie folded on her back; sent for something, one of them takes the containers it costs out of her ribs, lays them
// into the collar and comes back with the thing, to where it goes. Several can be on their way at once, and nobody waits for them.
import type { Arms, Reach, Spot } from '../client/fight/arms-types.ts';
import type { Stand } from '../client/her-layer.tsx';
import { her, placeOf } from '../client/her-layer.tsx';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { clamp } from './art.ts';

/** When she has the containers, when they lie in the collar, when the thing is where it goes, and when the arm lies folded again: ms as drawn, from the press on. */
export const WHEN = { taken: 230, laid: 500, home: 900, folded: 1200 } as const;

export type Errand = {
  /** Whose it is: a second one of the same name ends the first. */ readonly id: string;
  /** The containers it costs: her racks by id, and their pictures. */ readonly boxes: readonly { readonly id: string; readonly url: string }[];
  /** The middle of the collar, and half as wide as its opening. */ readonly collar: Spot & { readonly r: number };
  /** The thing as it hung there: the middle of its upper edge, and how large it is. Or nothing to bring. */ readonly thing: (Spot & { readonly el: HTMLElement; readonly w: number; readonly h: number }) | null;
  /** The thing is a part of hers that goes: nobody brings it, it drifts off past the end of the station. */ readonly drifts: boolean;
  /** Where it goes on her, asked again for every picture. */ readonly to: () => Spot | null;
  /** It goes into her blood, or takes in her skin. */ readonly glow: 'blood' | 'skin';
  /** The containers have left their racks; the thing is hers. */ readonly taken: () => void; readonly home: () => void;
};
type Load = { readonly el: HTMLElement; readonly w: number; readonly h: number };
type Trip = { readonly errand: Errand; readonly arm: number; readonly from: number; readonly boxes: readonly (Load & { from: Spot; w0: number })[]; readonly thing: Load | null; readonly start: Spot; at: number };

const mix = (a: number, b: number, t: number): number => a + (b - a) * t, lerp = (a: Spot, b: Spot, t: number): Spot => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), span = (t: number, a: number, b: number): number => ease(clamp((t - a) / (b - a)));
/** In a bow that rises over the straight line: no arm goes along a ruler. */
const bow = (a: Spot, b: Spot, t: number, high: number): Spot => { const p = lerp(a, b, t); return { x: p.x, y: p.y - Math.sin(Math.PI * t) * high }; };

/** How high the bow is, in lengths of hers: a hand that comes to the other side of its own root goes well over it, or the arm would have to fold up to nothing. */
const over = (a: Spot, b: Spot, root: Spot, high = 0.02): number => ((a.x - root.x) * (b.x - root.x) < 0 ? 0.14 : high);

/** In lengths of hers, as in the fight: from one resting hand to the next, half a palm, and how far behind its hand an arm grows out of her. */
const APART = 0.1418, PALM = 0.0217, BACK = 0.1245, ASIDE = 0.0125;
/** The first of them lies no nearer to her stern than this from her middle, and the last no nearer to her brow. */
const FIRST = -0.271, LAST = 0.335;
/** What hangs between her fingers hangs from this far beyond and below the middle of her palm, in half palms. */
const WEB = { x: 0.72, y: 0.89 } as const;
/** How wide a container is in a collar, in halves of its opening. */
const FITS = 1.35;

export class Crew {
  private readonly things = Object.assign(document.createElement('div'), { className: 'lk-things' });
  private readonly arms: Arms;
  private trips: Trip[] = [];
  private frame = 0;
  private many = 5;
  /** Her middle and her length in the window. */ private mid = 0; private long = 0;
  /** A container that the pointer holds, and where. */ private pulled: { readonly box: Load & { from: Spot; w0: number }; readonly id: string; readonly arm: number; at: Spot } | null = null;
  private readonly how: { readonly calm: boolean; readonly pace: () => number };
  constructor(host: HTMLElement, make: (host: HTMLElement) => Arms, how: Crew['how']) {
    this.how = how; host.append(this.things); this.arms = make(host); this.draw = this.draw.bind(this); this.frame = requestAnimationFrame(this.draw);
  }
  /** So many arms has she, and there she lies. */
  lies(arms: number, box: DesignBox, stand: Stand): void { this.many = Math.min(7, Math.max(1, arms)); this.long = stand.w * box.scale; this.mid = stand.x * box.scale + box.offset.x; this.arms.size(innerWidth, innerHeight, devicePixelRatio); }
  dispose(): void { cancelAnimationFrame(this.frame); for (const t of this.trips) this.end(t); this.arms.dispose(); this.things.remove(); }

  /** Where hand `i` lies folded, and where its arm grows out of her. */
  private rest(i: number): { readonly palm: Spot; readonly root: Spot; readonly out: Spot } | null {
    if (this.long === 0) return null; const step = Math.min(APART, (LAST - FIRST) / Math.max(1, this.many - 1)), first = Math.max(FIRST, ASIDE - ((this.many - 1) / 2) * step), x = this.mid + (first + i * step) * this.long, on = her()?.under(x), root = her()?.under(x - BACK * this.long); if (on == null || root == null) return null;
    return { palm: { x, y: on.y - 0.1 * PALM * this.long }, root: { x: root.x, y: root.y }, out: { x: root.nx, y: root.ny } };
  }
  /** The free arm that does this best: near to all of these places, and grown out of her well beside those that are in her, or it would have to bend back on itself. */
  private free(inHer: readonly number[], over: readonly number[]): number {
    const busy = new Set(this.trips.map((t) => t.arm)); if (this.pulled !== null) busy.add(this.pulled.arm);
    const all = Array.from({ length: this.many }, (_, i) => i).filter((i) => !busy.has(i)); if (all.length === 0) { const first = this.trips[0]; if (first === undefined) return 0; this.end(first); return first.arm; }
    const bad = (i: number): number => { const x = this.rest(i)?.root.x ?? 0; const from = (q: number, least: number): number => 0.3 * Math.abs(x - q) + 3 * Math.max(0, least * this.long - Math.abs(x - q)); return [...inHer.map((q) => from(q, 0.22)), ...over.map((q) => from(q, 0.05))].reduce((a, b) => a + b, 0); };
    return all.reduce((a, b) => (bad(b) < bad(a) ? b : a));
  }
  private load(el: HTMLElement, w: number, h: number): Load { el.style.cssText += `;position:absolute;left:0;top:0;width:${w}px;height:${h}px;margin:0;will-change:transform`; this.things.append(el); return { el, w, h }; }
  private box(id: string, url: string): (Load & { from: Spot; w0: number }) | null { const at = placeOf(id); if (at === null) return null; const w = (at.r / 0.6) * 2.33, im = Object.assign(new Image(), { src: url, draggable: false }); return { ...this.load(im, w, w * 0.43), from: at, w0: w }; }

  sends(errand: Errand): void {
    const k = this.how.pace(); this.recalls(errand.id); if (k === 0 || this.how.calm) { this.drops(); errand.taken(); errand.home(); return; }
    if (errand.drifts && errand.thing !== null) this.drift(errand.thing, errand.boxes.length > 0 ? WHEN.laid * k : 0, k);
    if (errand.drifts && errand.boxes.length === 0) { errand.taken(); errand.home(); return; }
    const held = this.pulled; this.pulled = null;
    const boxes = errand.boxes.flatMap(({ id, url }) => (held !== null && held.id === id ? [{ ...held.box, from: held.at }] : this.box(id, url) ?? [])); if (held !== null && !errand.boxes.some((b) => b.id === held.id)) held.box.el.remove();
    const arm = held?.arm ?? this.free([...boxes.slice(0, 1).map((b) => b.from.x), ...[errand.to()].flatMap((p) => (p === null ? [] : [p.x]))], [errand.collar.x]), at = held?.at ?? this.rest(arm)?.palm ?? errand.collar;
    // What the pointer has brought there already need not be fetched.
    const from = performance.now() - (held === null ? 0 : (WHEN.taken + 0.72 * (WHEN.laid - WHEN.taken)) * k);
    this.trips.push({ errand, arm, from, boxes, thing: errand.thing === null || errand.drifts ? null : this.load(errand.thing.el, errand.thing.w, errand.thing.h), start: at, at: -1 });
    if (held !== null) errand.taken();
  }
  /** It was taken back. */
  recalls(id: string): void { for (const t of this.trips.filter((q) => q.errand.id === id)) this.end(t); }
  /** Slowly, turning a little, and out of sight. */
  private drift({ el, x, y, w, h }: NonNullable<Errand['thing']>, wait: number, k: number): void {
    this.load(el, w, h); const at = (far: number, turn: number, scale: number): string => `translate(${x - w / 2 + far * innerWidth}px,${y - 0.12 * Math.abs(far) * innerHeight}px) rotate(${turn}deg) scale(${scale})`; el.style.transform = at(0, 0, 1);
    el.animate([{ transform: at(0, 0, 1), opacity: 1 }, { transform: at(0.07, 7, 0.96), opacity: 1, offset: 0.4 }, { transform: at(0.22, 24, 0.8), opacity: 0 }], { delay: wait, duration: 1700 * k, easing: 'cubic-bezier(.5,0,.8,.7)', fill: 'forwards' }).finished.then(() => el.remove(), () => el.remove());
  }
  /** The pointer takes a container out of her ribs. */
  pulls(id: string, url: string, at: Spot): boolean { if (this.pulled !== null) return false; const box = this.box(id, url); if (box === null) return false; this.pulled = { box, id, arm: this.free([at.x], []), at }; return true; }
  moves(at: Spot): void { if (this.pulled !== null) this.pulled.at = at; }
  /** It lets go of it over nothing: the container is back in its rack. */
  drops(): void { this.pulled?.box.el.remove(); this.pulled = null; }

  private end(t: Trip): void { for (const b of t.boxes) b.el.remove(); t.thing?.el.remove(); this.trips = this.trips.filter((q) => q !== t); if (t.at < WHEN.taken) t.errand.taken(); if (t.at < WHEN.home) t.errand.home(); }
  private put({ el, w }: Load, at: Spot, turn: number, scale: number, seen: number): void { el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) rotate(${turn.toFixed(3)}rad) scale(${scale.toFixed(3)}) translate(${-w / 2}px,0)`; el.style.transformOrigin = '0 0'; el.style.opacity = String(seen); }

  private draw(): void {
    this.frame = requestAnimationFrame(this.draw);
    const now = performance.now(), k = Math.max(0.01, this.how.pace()), size = PALM * this.long, reaches: Reach[] = [], after: (() => void)[] = [], busy = new Map(this.trips.map((t) => [t.arm, t]));
    for (let i = 0; i < this.many; i++) {
      const lies = this.rest(i); if (lies === null) continue;
      const base: Reach = { id: `dock${i}`, looks: 'palm', metal: false, root: lies.root, out: lies.out, tone: 0, palm: { x: lies.palm.x, y: lies.palm.y + (this.how.calm ? 0 : (1.5 / 1382) * this.long * Math.sin(now / 900 + i)) }, on: null, size, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0 };
      const trip = busy.get(i), pulled = this.pulled?.arm === i ? this.pulled : null;
      if (pulled !== null) { const palm = this.over(pulled.at, lies.root, size * 1.25); reaches.push({ ...base, size: size * 1.25, palm, on: { ...pulled.at, r: size, is: 'thing', hull: 'between' } }); after.push(() => { const web = this.arms.web?.(base.id); if (web != null) this.put(pulled.box, web, web.turn, 1, 1); }); continue; }
      if (trip === undefined) { reaches.push(base); continue; }
      reaches.push(this.goes(trip, (now - trip.from) / k, base, size, after));
    }
    this.arms.draw(reaches, now / 1000, this.how.calm);
    for (const f of after) f();
  }
  /** Where her palm is while what it holds hangs from here. */
  private over(from: Spot, root: Spot, size: number): Spot { const dir = from.x >= root.x ? 1 : -1; return { x: from.x - dir * WEB.x * size, y: from.y - WEB.y * size }; }

  /** One picture of a trip: `t` ms after the press. */
  private goes(trip: Trip, t: number, base: Reach, size: number, after: (() => void)[]): Reach {
    const { errand: { collar, thing: hung, to, taken, home, glow }, boxes, thing } = trip, was = trip.at, { root } = base; trip.at = t;
    if (was < WHEN.taken && t >= WHEN.taken) taken();
    if (was < WHEN.home && t >= WHEN.home) { home(); const at = to(); if (at !== null) this.glows(at, glow); thing?.el.remove(); }
    if (t >= WHEN.folded) { after.push(() => this.end(trip)); return base; }
    for (const b of boxes) if (t < WHEN.taken) b.from = placeOf(trip.errand.boxes[boxes.indexOf(b)]!.id) ?? b.from;
    const first = boxes[0], large = size * 1.25, rack: Spot = first === undefined ? collar : { x: first.from.x, y: first.from.y - first.h / 2 }, gate: Spot = { x: collar.x, y: collar.y + 0.7 * collar.r }, there = to() ?? { x: root.x, y: root.y }, hangs: Spot = hung ?? collar;
    // Out with an open hand, up with the containers, back with the thing, and folded again.
    if (t < WHEN.taken) {
      const go = span(t, 0, WHEN.taken); if (thing !== null) this.put(thing, hangs, 0, 1, 1); for (const b of boxes) b.el.style.opacity = '0';
      return { ...base, size: mix(size, large, go), palm: bow(trip.start, first === undefined ? this.over(gate, root, large) : this.over(rack, root, large), go, over(trip.start, first === undefined ? gate : rack, root) * this.long), lit: go > 0.1 ? 1 : 0 };
    }
    if (t < WHEN.laid && boxes.length > 0) {
      const go = span(t, WHEN.taken, WHEN.laid), hold = bow(rack, gate, go, 0.03 * this.long), small = mix(1, (FITS * collar.r) / boxes[0]!.w0, go);
      if (thing !== null) this.put(thing, hangs, 0, 1, 1);
      after.push(() => { const web = this.arms.web?.(base.id); if (web == null) return; boxes.forEach((b, i) => { const near = clamp((t - WHEN.taken) / 110), mine = { x: web.x + i * 5, y: web.y + i * b.h * small * 0.92 }; this.put(b, lerp({ x: b.from.x, y: b.from.y - b.h / 2 }, mine, i === 0 ? 1 : near), web.turn * go, small, 1); }); });
      return { ...base, size: large, palm: this.over(hold, root, large), on: { ...hold, r: size, is: 'thing', hull: 'between' } };
    }
    // They lie in the collar where the thing was, until whoever sold it has them.
    boxes.forEach((b, i) => { const small = (FITS * collar.r) / b.w0, high = b.h * small, sinks = span(t, WHEN.laid, WHEN.laid + 220); this.put(b, { x: collar.x, y: mix(gate.y + i * high * 0.92, collar.y + (i - boxes.length / 2) * high * 0.96, sinks) }, 0, small, 1 - clamp((t - WHEN.home) / 220)); });
    if (t < WHEN.home) {
      const go = span(t, WHEN.laid, WHEN.home), top = { x: collar.x, y: collar.y - 0.82 * collar.r }, hold = bow(boxes.length > 0 ? gate : top, there, go, over(gate, there, root, 0.05) * this.long), small = mix(1, 0.42, go), gone = clamp((t - (WHEN.home - 80)) / 80);
      if (thing === null) return { ...base, size: mix(large, size, go), palm: bow(this.over(gate, root, large), there, go, over(gate, there, root, 0.03) * this.long), lit: 1 };
      after.push(() => { const web = this.arms.web?.(base.id); if (web != null) { const catches = clamp((t - WHEN.laid) / 70); this.put(thing, lerp(hangs, { x: web.x, y: web.y - 0.12 * thing.h * small }, catches), web.turn * catches, small, 1 - gone); } });
      return { ...base, size: large, palm: this.over(hold, root, large), on: { ...hold, r: size, is: 'thing', hull: 'between' } };
    }
    const go = span(t, WHEN.home, WHEN.folded);
    return { ...base, size: mix(large, size, go), palm: bow(this.over(there, root, large), base.palm, go, over(there, base.palm, root) * this.long), lit: go < 0.5 ? 1 : 0 };
  }
  /** Where it took, she is warm for a moment. */
  private glows(at: Spot, of: 'blood' | 'skin'): void {
    const el = Object.assign(document.createElement('i'), { className: 'lk-glow' }), r = 0.075 * this.long; el.dataset['of'] = of; Object.assign(el.style, { left: `${at.x - r}px`, top: `${at.y - r}px`, width: `${2 * r}px`, height: `${2 * r}px` });
    this.things.append(el); el.animate([{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 0.9, offset: 0.25 }, { opacity: 0, scale: 1.25 }], { duration: 620 * this.how.pace(), easing: 'ease-out' }).finished.then(() => el.remove(), () => el.remove());
  }
}
