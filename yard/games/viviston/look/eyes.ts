// Her eyes: dark panes, at the first glance the windows of a ship; at the second an iris looks out from behind each (asked for so, 2026-12-23). Nothing of them is a picture: whatever has an outline in the table (`flank.ts`) is one. What they look at and how much is seen of them is said in `gaze.ts`; here they are drawn.
import type { Dead } from '../ship/dead.ts';
import type { Sees } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { clamp, hash, layer } from './art.ts';
import type { Pane } from './bays.ts';
import type { Flank } from './flank.ts';
import { Gaze, type Kind, type Look } from './gaze.ts';

/** The iris: brown, and little light on it, which comes from below. Never as bright as her hands (asked for so, 2026-12-23). */
const IRIS = { inner: '#2c130e', mid: '#6f3820', outer: '#371811', glint: 'rgb(214,192,194)' } as const, GLASS = ['#120a16', '#0a050d'] as const;

export type Eyes = {
  /** Where her picture lies in the window now, how large a dot of it is there, and the window. */ lies(ox: number, oy: number, k: number, w: number, h: number): void;
  sees(what: Sees | null): void;
  struck(at: Spot, harm: number): void;
  dead(how: Dead | null): void;
  /** Once in each picture. */ step(): void;
  readonly canvas: HTMLCanvasElement;
};
export function eyesOn(host: HTMLElement, still: boolean, { w: wide, h: high, eyes: given }: Pick<Flank, 'w' | 'h' | 'eyes'>): Eyes | null {
  if (given === undefined || given.side.length + given.watch.length === 0) return null;
  const kinds: readonly Kind[] = (['side', 'watch'] as const).flatMap((k) => given[k].map(() => k)), panes = [...given.side, ...given.watch].map(glazed);
  const [canvas, g] = layer(host), gaze = new Gaze(kinds, still), drawn = panes.map(() => ''), iris = painted(); let ox = 0, oy = 0, k = 0, d = 1, sees: Sees | null = null, pointer: Spot | null = null, was: Dead | null = null;
  const now = (): number => performance.now() / 1000, at = (): (Spot & { readonly wide: number })[] => panes.map((e) => ({ x: ox + e.x * k, y: oy + e.y * k, wide: 2 * e.run * k }));
  function step(): void {
    if (k <= 0) return;
    gaze.step({ t: now(), eyes: at(), sees, pointer }).forEach((look, i) => {
      const e = panes[i]!, q = (n: number, of: number): number => Math.round(n * of * k * d * 3), key = `${q(look.x, e.run)} ${q(look.y, e.rise)} ${Math.round(look.open * 40)} ${Math.round(look.light * 20)}`; if (key === drawn[i]) return; drawn[i] = key;
      g.setTransform(k * d, 0, 0, k * d, ox * d, oy * d); g.clearRect(e.x - e.run - 3, e.y - e.rise - 3, 2 * e.run + 6, 2 * e.rise + 6); pane(g, e, look, iris, 1 / (k * d));
    });
  }
  const moves = (e: PointerEvent): void => { pointer = { x: e.clientX, y: e.clientY }; if (still) step(); }; addEventListener('pointermove', moves, { passive: true }); addEventListener('pointerdown', moves, { passive: true });
  return {
    canvas, step,
    lies(a, b, c, w, h) { if (Math.hypot(a - ox, b - oy) > 8 || Math.abs(c / (k || 1) - 1) > 0.02) gaze.stirs(now()); ox = a; oy = b; k = c; d = Math.min(2, Math.max(1, devicePixelRatio)); if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); drawn.fill(''); step(); },
    sees(what) { sees = what; if (still) step(); },
    struck(to, harm) { gaze.struck(now(), to, harm, at()); },
    dead(how) { if (how === null) gaze.lives(now()); else if (was === null) gaze.dies(now(), how === 'lies'); was = how; if (still) step(); },
  };
}

/** A pane with all that is known of it from its outline: its middle, half as wide and half as high as it is, how large its iris is, and the few still stars on its glass. */
type Glazed = { readonly x: number; readonly y: number; readonly run: number; readonly rise: number; readonly r: number; readonly edge: Path2D; readonly stars: readonly (Spot & { readonly r: number; readonly a: number })[] };
function glazed(all: Pane): Glazed {
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), l = Math.min(...xs), t = Math.min(...ys), run = (Math.max(...xs) - l) / 2, rise = (Math.max(...ys) - t) / 2, n = all.length, edge = new Path2D();
  // Through every point, round where the next ones are.
  all.forEach((p, i) => { const [a, , b, c] = [all[(i + n - 1) % n]!, p, all[(i + 1) % n]!, all[(i + 2) % n]!]; if (i === 0) edge.moveTo(p[0], p[1]); edge.bezierCurveTo(p[0] + (b[0] - a[0]) / 6, p[1] + (b[1] - a[1]) / 6, b[0] - (c[0] - p[0]) / 6, b[1] - (c[1] - p[1]) / 6, b[0], b[1]); }); edge.closePath();
  const inside = (x: number, y: number): boolean => { let is = false; all.forEach(([ax, ay], i) => { const [bx, by] = all[(i + 1) % n]!; if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) is = !is; }); return is; };
  const id = `${Math.round(l)} ${Math.round(t)}`, many = rise > SMALL ? 3 : 1, stars: { x: number; y: number; r: number; a: number }[] = [];
  for (let q = 0; stars.length < many && q < 80; q++) { const x = l + 2 * run * hash(`${id} x${q}`), y = t + 2 * rise * hash(`${id} y${q}`), off = 0.12 * run; if (!inside(x - off, y - off) || !inside(x + off, y + off) || stars.some((s) => Math.hypot(s.x - x, s.y - y) < 0.6 * run)) continue; stars.push({ x, y, r: rise > SMALL ? 0.6 + 0.4 * hash(`${id} r${q}`) : 0.6, a: 0.45 + 0.4 * hash(`${id} a${q}`) }); }
  return { x: l + run, y: t + rise, run, rise, r: rise > SMALL ? /* it looks out of most of a large one (asked for so, 2026-12-23) */ Math.min(0.68 * run, 0.8 * rise) : Math.min(0.36 * run + 8, 0.72 * rise + 1.4), edge, stars };
}

/** The iris once, large, looking at us. */
const SIZE = 192;
function painted(): HTMLCanvasElement {
  const c = document.createElement('canvas'), m = SIZE / 2; c.width = c.height = SIZE; const g = c.getContext('2d')!, ring = g.createRadialGradient(m, m, 0.42 * m, m, m, m);
  ring.addColorStop(0, IRIS.inner); ring.addColorStop(0.3, IRIS.mid); ring.addColorStop(0.6, IRIS.mid); ring.addColorStop(0.86, IRIS.outer); ring.addColorStop(1, 'rgba(20,9,10,0)'); g.fillStyle = ring; g.beginPath(); g.arc(m, m, m, 0, 7); g.fill();
  for (let i = 0; i < 90; i++) { const a = (i / 90) * 2 * Math.PI + 0.05 * hash(`thread ${i}`), from = (0.5 + 0.12 * hash(`from ${i}`)) * m, to = (0.72 + 0.2 * hash(`to ${i}`)) * m; g.strokeStyle = i % 2 === 0 ? 'rgba(158,90,56,.13)' : 'rgba(26,10,8,.15)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(m + from * Math.cos(a), m + from * Math.sin(a)); g.lineTo(m + to * Math.cos(a), m + to * Math.sin(a)); g.stroke(); }
  // Its upper part is in the dark.
  const low = g.createLinearGradient(m * 0.8, 0, m * 1.2, SIZE); for (const [at, a] of [[0, 0.02], [0.32, 0.16], [0.6, 0.6], [0.88, 0.96], [1, 0.96]] as const) low.addColorStop(at, `rgba(0,0,0,${a})`); g.globalCompositeOperation = 'destination-in'; g.fillStyle = low; g.fillRect(0, 0, SIZE, SIZE);
  return c;
}

/** A pane is small when half its height is less than so many dots: there is more light on what looks out of it, or it would not be seen. */
const SMALL = 12;
/** One pane, in dots of her picture; `dot`: how much of one a dot of the window is. */
function pane(g: CanvasRenderingContext2D, e: Glazed, { x, y, open, light }: Look, iris: HTMLCanvasElement, dot: number): void {
  /** A light far smaller than a dot of the window is fainter, and not a white dot: on the chart they stood in her great eye like dice (2026-12-24). */ const faint = (own: number, least: number): number => Math.min(1, (2 * own) / least);
  const { run, rise, r } = e, left = e.x - run, top = e.y - rise, glass = g.createLinearGradient(left, top, left + run, top + 2 * rise); glass.addColorStop(0, GLASS[0]); glass.addColorStop(1, GLASS[1]);
  g.save(); g.fillStyle = glass; g.fill(e.edge); g.clip(e.edge);
  if (open > 0) {
    // It is a ball some way behind the glass: far aside it is seen from the side, and the edge of the pane cuts it.
    const ix = x * (run - 0.2 * r), iy = y * (rise - 0.15 * r), way = Math.atan2(iy, ix), flat = Math.sqrt(Math.max(0.3, 1 - (ix * ix + iy * iy) / (1.4 * (run * run + rise * rise)))), seen = Math.min(1, (rise < SMALL ? 1.45 : 1.25) * light) * open * open * (3 - 2 * open), at = (f: () => void): void => { g.save(); g.translate(e.x + ix, e.y + iy); g.rotate(way); g.scale(flat, 1); g.rotate(-way); f(); g.restore(); };
    at(() => { g.globalAlpha = seen; g.imageSmoothingQuality = 'high'; g.drawImage(iris, -r, -r, 2 * r, 2 * r); g.fillStyle = '#060308'; g.beginPath(); g.arc(0, 0, 0.5 * r, 0, 7); g.fill(); });
    // The wall is thick: near its upper edge there is shade on whatever is behind it.
    for (const [w, a] of [[0.5, 0.2], [0.3, 0.25], [0.14, 0.3]] as const) { g.strokeStyle = `rgba(6,3,9,${a})`; g.lineWidth = w * rise; g.stroke(e.edge); }
    // One light, that stands still in the room and so goes only a part of the way.
    g.globalAlpha = seen * faint(0.065 * r, 0.75 * dot); g.fillStyle = IRIS.glint; g.beginPath(); g.arc(e.x + ix * 0.9 - 0.34 * r, e.y + iy * 0.9 - 0.36 * r, Math.max(0.065 * r, 0.75 * dot), 0, 7); g.fill(); g.globalAlpha = 1;
  }
  for (const s of e.stars) { g.fillStyle = `rgba(232,222,240,${s.a * faint(s.r, 0.6 * dot)})`; g.beginPath(); g.arc(s.x, s.y, Math.max(s.r, 0.6 * dot), 0, 7); g.fill(); }
  // The sky on the glass, from the upper left.
  const sky = g.createLinearGradient(left, top, left + 0.9 * run, top + 1.5 * rise); for (const [at, a] of [[0, 0.16], [0.34, 0.07], [0.36, 0.015], [0.5, 0.015], [0.52, 0.045], [0.7, 0]] as const) sky.addColorStop(at, `rgba(186,160,204,${a})`); g.fillStyle = sky; g.fillRect(left - 2, top - 2, 2 * run + 4, 2 * rise + 4);
  g.restore();
}
