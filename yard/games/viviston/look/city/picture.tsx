// The picture of Viviston on one canvas: small beside its number in the bar, larger at the end of the way on the map. It shows how many of its lights are left and which ones those are, and each as it goes out (asked for so, 2026-12-24).
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { pace } from '../../client/move/pace.ts';
import { type Turning, burns, lampAt, windowAt } from './burns.ts';
import type { Nearness, Rect } from '../../client/berths.ts';
import { CITY, type Light, type Spot, burning, comes, dark, has, lamp, nearIn, sheetOf, unlit } from './draw.ts';
import { staysOf } from './order.ts';

/** So far the glow of its outermost lights goes over its edge, in a city 1000 wide. */
export const OVER = 84;
export const WIDE = 1000 + 2 * OVER, HIGH = 1000 * CITY + 2 * OVER;
type Of = { readonly near: Nearness; /** Pixels of the page for each unit of the city. */ readonly px: number; /** Dots of the canvas for each of those. */ readonly fine: number; /** How many lights there can be. */ readonly of: number };
let sheet: HTMLCanvasElement | null = null;
/** Lays a quarter on the city as a sheet of its own. Added to the others light by light, forty of them burn together into one white patch and none can be told from the next. */
function lay(g: CanvasRenderingContext2D, q: number, { near, px, fine }: Of, strong?: (one: Light) => number): void {
  sheet ??= document.createElement('canvas');
  // It begins on a whole dot, or it would be put down a little blurred.
  const k = px * fine, at = sheetOf(near, q), x = Math.floor((at.x + OVER) * k), y = Math.floor((at.y + OVER) * k), s = sheet.getContext('2d')!;
  sheet.width = Math.ceil(at.w * k) + 1; sheet.height = Math.ceil(at.h * k) + 1; s.setTransform(k, 0, 0, k, OVER * k - x, OVER * k - y); burning(s, q, px, near, strong);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(sheet, x, y); g.restore();
}
/** What of the page lies over the city, in the city's own measure: the ways, and what stands at them, half as wide and as high as it is. */
export type Over = { readonly ways: readonly (readonly Spot[])[]; readonly marks: readonly Rect[] };
/** It is darker along the ways and behind the marks, softly, or its windows are read before them (asked for so, 2026-12-24). So broad is that, and in so many strokes, each this dark. */
const SHADE = { wide: 72, strokes: 12, each: 0.066, ink: '#12081a' } as const;
function shadeOf({ ways, marks }: Over, k: number): HTMLCanvasElement {
  const made = Object.assign(document.createElement('canvas'), { width: Math.ceil(WIDE * k), height: Math.ceil(HIGH * k) }), g = made.getContext('2d')!; g.setTransform(k, 0, 0, k, OVER * k, OVER * k);
  g.globalAlpha = SHADE.each; g.strokeStyle = g.fillStyle = SHADE.ink; g.lineJoin = g.lineCap = 'round';
  const all = new Path2D(); for (const way of ways) way.forEach((p, i) => (i === 0 ? all.moveTo(p.x, p.y) : all.lineTo(p.x, p.y)));
  for (let i = 1; i <= SHADE.strokes; i++) {
    const wide = (SHADE.wide * i) / SHADE.strokes, round = new Path2D(); g.lineWidth = wide; g.stroke(all);
    for (const { x, y, w, h } of marks) { round.moveTo(x + w + wide / 2, y); round.ellipse(x, y, w + wide / 2, h + wide / 2, 0, 0, 7); }
    g.fill(round);
  }
  return made;
}
const stills = new Map<string, HTMLCanvasElement>();
/** The city with these lights on and nothing moving. Drawn once and kept, for the bar is made anew with every page. */
function stillOf({ near, px, fine, of }: Of, on: readonly number[]): HTMLCanvasElement {
  const key = `${near}${[px, fine, of].map((n) => n.toFixed(4)).join()}:${on.join()}`, old = stills.get(key); stills.delete(key);
  if (old !== undefined) { stills.set(key, old); return old; }
  const k = px * fine, made = Object.assign(document.createElement('canvas'), { width: Math.ceil(WIDE * k), height: Math.ceil(HIGH * k) }), g = made.getContext('2d')!;
  if (on.length > 0) g.drawImage(stillOf({ near, px, fine, of }, []), 0, 0);
  g.setTransform(k, 0, 0, k, OVER * k, OVER * k);
  if (on.length === 0) { dark(g, near); for (let q = 0; q < of; q++) unlit(g, q, px, near); }
  for (const q of on) lay(g, q, { near, px, fine, of });
  for (const q of on) lamp(g, q, px, near);
  stills.set(key, made); if (stills.size > 12) stills.delete(stills.keys().next().value!);
  return made;
}

/** While a stop is pointed at, the lights the way there would cost burn low, and those that would come on again begin to; once she is on her way those are dark until each is brought. */
const LOW = 0.22, BEGINS = 0.5;
/** So long a light takes from one to the other, ms. */
const EASES = 180;
/** So much of its time a light that burned low takes to flare up before it goes. */
const RISES = 0.06;
export type Shows = Of & { readonly drawn: number; readonly lit: number; readonly to: number; readonly over?: Over | undefined };
/** One canvas with the city on it, for a page or for a fight. */
export class CityCanvas {
  readonly canvas: HTMLCanvasElement;
  /** How strong each light burns, from which it goes to its `goal`, and what it had before it began to go out or come on. */
  private at: readonly number[] = []; private from: readonly number[] = []; private goal: readonly number[] = []; private had: readonly number[] = [];
  private since = 0; private quick = 0; private key = ''; private painted = ''; private shade: { readonly over: Over; readonly k: number; readonly is: HTMLCanvasElement } | null = null;
  constructor(canvas: HTMLCanvasElement = document.createElement('canvas')) { this.canvas = canvas; }
  /** Draws it as it is at this moment, and says whether it goes on changing. Before its picture is here there is nothing to be seen. */
  draw({ near, px, fine, of, drawn, lit, to, over }: Shows): boolean {
    if (!has(near)) { void comes(near); return false; }
    const stays = staysOf(drawn, of), t = performance.now(), busy = burns.busy(), key = [drawn, of, lit, to, busy].join(), hails = busy ? burns.hails() : 0;
    if (key !== this.key) { this.goal = stays.map((n) => (n < Math.min(lit, to) ? 1 : n < lit ? LOW : n < to && !busy ? BEGINS : 0)); this.from = this.key === '' ? this.goal : this.at; this.since = t; this.key = key; this.quick = EASES * pace(); }
    const on = this.quick <= 0 ? 1 : Math.min(1, (t - this.since) / this.quick), same = [key, near, px, fine].join();
    if (!busy && on === 1 && this.painted === same && this.shade?.over === over) return false;
    this.painted = busy || on < 1 ? '' : same;
    const turns = stays.map((n) => { const turn = busy ? burns.turn(n) : null; return turn === null || turn.t === 0 ? null : turn; }), rests = this.goal.map((g, q) => this.from[q]! + (g - this.from[q]!) * on);
    this.had = rests.map((k, q) => (turns[q] === null ? k : (this.had[q] ?? 1)));
    // One that goes flares up from however low it burned.
    const does = (q: number, turn: Turning, level: number): number => (turn.on ? level : level * Math.min(1, this.had[q]! + ((1 - this.had[q]!) * turn.t) / RISES));
    this.at = rests.map((k, q) => { const turn = turns[q]; return turn ? Math.min(1, does(q, turn, lampAt(turn))) : k; });
    // Those that burn on are one picture; only what changes, or burns low, is drawn over it now.
    const burn = [...stays.keys()], steady = burn.filter((q) => turns[q] === null && this.at[q] === 1), c = this.canvas, still = stillOf({ near, px, fine, of }, steady), g = c.getContext('2d')!, k = px * fine;
    if (c.width !== still.width || c.height !== still.height) { c.width = still.width; c.height = still.height; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(still, 0, 0); g.setTransform(k, 0, 0, k, OVER * k, OVER * k);
    for (const q of burn) {
      const turn = turns[q] ?? null, at = this.at[q]!; if (turn === null ? at === 1 || at < 0.004 : false) continue;
      const inner = nearIn(near, q);
      lay(g, q, { near, px, fine, of }, (one) => (turn === null ? at : does(q, turn, windowAt(turn, inner.get(one)!))));
      lamp(g, q, px, near, turn === null ? at : does(q, turn, lampAt(turn)));
    }
    if (hails > 0) for (const q of burn) if (this.at[q] === 1) lamp(g, q, px, near, 1 + 1.5 * hails);
    if (over === undefined) this.shade = null;
    else {
      if (this.shade?.over !== over || this.shade.k !== k) this.shade = { over, k, is: shadeOf(over, k) };
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.drawImage(this.shade.is, 0, 0);
    }
    return busy || on < 1;
  }
}

/** How many lights are said to be lit now: one that goes is still counted until it is dark. */
export const useBurning = (now: number): number => useSyncExternalStore(burns.subscribe, burns.said, burns.said) ?? now;

/** `w`: its width on a page that is shown `shown` times as large. `to`: how many would be left. */
export function CityPicture({ near = 'far', w, shown, of, drawn, lit, to = lit, over, style }: { readonly near?: Nearness; readonly w: number; readonly shown: number; readonly of: number; readonly drawn: number; readonly lit: number; readonly to?: number | undefined; readonly over?: Over | undefined; readonly style?: CSSProperties }): ReactNode {
  const ref = useRef<HTMLCanvasElement>(null), city = useRef<CityCanvas | null>(null), px = w / 1000, shows = useRef<Shows | null>(null), frame = useRef(0);
  const go = useMemo(() => (): void => { cancelAnimationFrame(frame.current); if (city.current !== null && shows.current !== null && city.current.draw(shows.current)) frame.current = requestAnimationFrame(go); }, []);
  useLayoutEffect(() => { if (ref.current === null) return; if (city.current?.canvas !== ref.current) city.current = new CityCanvas(ref.current); shows.current = { near, px, fine: Math.min(2, devicePixelRatio) * shown, of, drawn, lit, to, over }; if (has(near)) go(); else void comes(near).then(go); }, [near, px, shown, of, drawn, lit, to, over]);
  useEffect(() => { const off = burns.starts(go); return () => { off(); cancelAnimationFrame(frame.current); }; }, []);
  return <span aria-hidden="true" style={{ position: 'relative', display: 'block', flex: 'none', width: w, height: w * CITY, ...style }}><canvas ref={ref} style={{ position: 'absolute', left: -OVER * px, top: -OVER * px, width: WIDE * px, height: HIGH * px, pointerEvents: 'none' }} /></span>;
}
