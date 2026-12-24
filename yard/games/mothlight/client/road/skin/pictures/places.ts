// What stands on the coasts and in more than one picture: towers, boats, houses, the acts' far shores.

import type { P, Paint } from "./kit.ts";
import { FLAME, H, W, curve, f, line } from "./kit.ts";

/** A lighthouse with its foot at (x, y), `h` high to the gallery's lamp. */
export function tower(p: Paint, x: number, y: number, h: number, lit: boolean, o: { bands?: boolean; rock?: number } = {}): string {
  const n = p.night, w = h * 0.24, t = w * 0.6, top = y - h * 0.84, lamp = y - h * 0.92;
  const side = (at: number) => (w + (t - w) * at) / 2, yAt = (at: number) => y + (top - y) * at;
  const body = `M${f(x - w / 2)} ${f(y)}L${f(x - t / 2)} ${f(top)}H${f(x + t / 2)}L${f(x + w / 2)} ${f(y)}Q${f(x)} ${f(y + w * 0.12)} ${f(x - w / 2)} ${f(y)}Z`;
  let bands = "";
  if (o.bands !== false) for (const [a, b] of [[0.12, 0.3], [0.48, 0.66], [0.82, 0.94]] as const) bands += `<path d="M${f(x - side(a))} ${f(yAt(a))}Q${f(x)} ${f(yAt(a) + w * 0.08)} ${f(x + side(a))} ${f(yAt(a))}L${f(x + side(b))} ${f(yAt(b))}Q${f(x)} ${f(yAt(b) + w * 0.08)} ${f(x - side(b))} ${f(yAt(b))}Z" fill="${n.deep}" opacity=".5"/>`;
  const windows = [0.22, 0.46, 0.7].map((a, i) => `<rect x="${f(x + (i - 1) * w * 0.12 - w * 0.035)}" y="${f(yAt(a))}" width="${f(w * 0.07)}" height="${f(w * 0.13)}" rx="${f(w * 0.03)}" fill="${lit ? FLAME.edge : n.deep}"/>`).join("");
  const g = t * 0.86, cap = lamp - h * 0.055, room = `M${f(x - g * 0.36)} ${f(top - h * 0.025)}V${f(cap)}H${f(x + g * 0.36)}V${f(top - h * 0.025)}Z`;
  let rail = `M${f(x - g * 0.72)} ${f(top - h * 0.06)}H${f(x + g * 0.72)}`;
  for (let i = 0; i <= 6; i++) rail += `M${f(x - g * 0.72 + (g * 1.44 * i) / 6)} ${f(top - h * 0.06)}V${f(top - h * 0.02)}`;
  return (o.rock === undefined ? "" : p.rock(x - o.rock * 0.56, y + o.rock * 0.13, o.rock * 1.1, o.rock * 0.27, { foam: false })) +
    p.solid(body, [n.far, n.mid], { across: false, cool: [2.5, 0], coolA: 0.7, more: `<path d="${body}" fill="${p.lin([[0, n.rim, 0.34], [0.35, n.far, 0], [0.62, n.deep, 0.2], [1, n.deep, 0.78]], [1, 0])}"/>${bands}${windows}<path d="M${f(x - w * 0.09)} ${f(y + 3)}v${f(-w * 0.26)}a${f(w * 0.09)} ${f(w * 0.09)} 0 0 1 ${f(w * 0.18)} 0v${f(w * 0.26)}Z" fill="${n.deep}"/>` }) +
    `<path d="M${f(x - t * 0.5)} ${f(top + 2)}L${f(x - g * 0.76)} ${f(top - h * 0.022)}H${f(x + g * 0.76)}L${f(x + t * 0.5)} ${f(top + 2)}Z" fill="${n.near}" stroke="${n.rim}" stroke-opacity=".35"/>` +
    `<path d="${room}" fill="${lit ? FLAME.glow : n.deep}"/>${lit ? `<ellipse cx="${f(x)}" cy="${f(lamp + h * 0.005)}" rx="${f(g * 0.2)}" ry="${f(h * 0.03)}" fill="${FLAME.heart}"/>` : `<path d="${room}" fill="${n.low}" fill-opacity=".38"/><path d="M${f(x - g * 0.26)} ${f(top - h * 0.035)}L${f(x - g * 0.08)} ${f(cap + h * 0.01)}M${f(x + g * 0.02)} ${f(top - h * 0.035)}L${f(x + g * 0.16)} ${f(cap + h * 0.02)}" stroke="${n.rim}" stroke-opacity=".5" stroke-width="${f(Math.max(1.4, h * 0.006))}"/>`}` +
    `<path d="M${f(x - g * 0.36)} ${f(top - h * 0.03)}V${f(cap)}M${f(x - g * 0.12)} ${f(top - h * 0.03)}V${f(cap)}M${f(x + g * 0.12)} ${f(top - h * 0.03)}V${f(cap)}M${f(x + g * 0.36)} ${f(top - h * 0.03)}V${f(cap)}${rail}" stroke="${n.deep}" stroke-width="${f(Math.max(1.4, h * 0.007))}" fill="none"/>` +
    `<path d="M${f(x - g * 0.46)} ${f(cap)}Q${f(x - g * 0.36)} ${f(cap - h * 0.062)} ${f(x)} ${f(cap - h * 0.07)}Q${f(x + g * 0.36)} ${f(cap - h * 0.062)} ${f(x + g * 0.46)} ${f(cap)}Z" fill="${n.near}" stroke="${n.rim}" stroke-opacity=".5"/><path d="M${f(x)} ${f(cap - h * 0.068)}v${f(-h * 0.055)}" stroke="${n.near}" stroke-width="${f(h * 0.011)}"/><circle cx="${f(x)}" cy="${f(cap - h * 0.08)}" r="${f(h * 0.011)}" fill="${n.near}"/>`;
}
export const lampOf = (y: number, h: number): number => y - h * 0.92;

/** A beam from a lamp: `angle` in degrees, east is 0. */
export function beam(p: Paint, x: number, y: number, angle: number, long: number, spread: number, a: number): string {
  const r = (angle * Math.PI) / 180, s = (spread * Math.PI) / 180;
  const q = (k: number): P => [x + Math.cos(r + k * s) * long, y + Math.sin(r + k * s) * long];
  const g = p.lin([[0, FLAME.glow, 0.95], [0.16, FLAME.glow, 0.5], [0.55, FLAME.glow, 0.16], [1, FLAME.glow, 0]], [0, 1], [x, y, x + Math.cos(r) * long, y + Math.sin(r) * long]);
  return `<g opacity="${a}"><path d="${line([[x, y - 3], q(-1), q(1), [x, y + 3]], true)}" fill="${g}" filter="${p.soft(5)}"/><path d="${line([[x, y - 2], q(-0.4), q(0.4), [x, y + 2]], true)}" fill="${g}" opacity=".7" filter="${p.soft(3)}"/></g>`;
}

/** A row of gabled roofs with their chimneys, seen far off or near. */
export function roofs(p: Paint, x0: number, x1: number, y: number, tall: number, color: string, windows = 0): string {
  let d = `M${f(x0)} ${f(y + 4)}`, lights = "", more = "";
  for (let x = x0; x < x1;) {
    const w = tall * p.between(0.5, 1), h = tall * p.between(0.55, 1), peak = h + w * p.between(0.35, 0.6);
    d += `L${f(x)} ${f(y - h)}L${f(x + w / 2)} ${f(y - peak)}L${f(x + w)} ${f(y - h)}`;
    const c = x + w * p.between(0.62, 0.8), ch = y - h - (peak - h) * 0.34;
    more += `M${f(c)} ${f(ch)}v${f(-w * 0.22)}h${f(w * 0.12)}v${f(w * 0.34)}Z`;
    for (let i = 0; i < 2; i++) if (p.roll() < windows) lights += `<rect x="${f(x + w * (0.24 + i * 0.34))}" y="${f(y - h * p.between(0.45, 0.8))}" width="${f(w * 0.12)}" height="${f(w * 0.17)}"/>`;
    x += w + (p.roll() < 0.3 ? tall * 0.25 : 0);
    d += `L${f(x)} ${f(y - h * 0.4)}`;
  }
  return `<path d="${d}L${f(x1)} ${f(y + 4)}Z${more}" fill="${color}"/><g fill="${p.night.haze}" opacity=".3">${lights}</g>`;
}

/** A drowned spire with its bell, its foot under the water. */
export function spire(p: Paint, x: number, y: number, h: number, color: string, lean = 0): string {
  const w = h * 0.2, b = y - h * 0.46;
  return `<g transform="rotate(${lean} ${f(x)} ${f(y)})"><path d="M${f(x - w / 2)} ${f(y + 30)}V${f(b)}L${f(x - w * 0.62)} ${f(b)}L${f(x)} ${f(y - h)}L${f(x + w * 0.62)} ${f(b)}L${f(x + w / 2)} ${f(b)}V${f(y + 30)}Z" fill="${color}"/><path d="M${f(x)} ${f(y - h)}v${f(-h * 0.09)}M${f(x - h * 0.028)} ${f(y - h * 1.055)}h${f(h * 0.056)}" stroke="${color}" stroke-width="${f(Math.max(2, h * 0.012))}"/>
    <path d="M${f(x - w * 0.24)} ${f(y - h * 0.16)}v${f(-h * 0.16)}a${f(w * 0.24)} ${f(w * 0.3)} 0 0 1 ${f(w * 0.48)} 0v${f(h * 0.16)}Z" fill="${p.night.low}" opacity=".62"/><path d="M${f(x)} ${f(y - h * 0.36)}q${f(w * 0.05)} ${f(h * 0.02)} ${f(w * 0.08)} ${f(h * 0.08)}l${f(w * 0.06)} ${f(h * 0.03)}h${f(-w * 0.28)}l${f(w * 0.06)} ${f(-h * 0.03)}q${f(w * 0.03)} ${f(-h * 0.06)} ${f(w * 0.08)} ${f(-h * 0.08)}Z" fill="${color}"/>
    <path d="M${f(x - w * 0.6)} ${f(b)}L${f(x)} ${f(y - h)}" stroke="${p.night.rim}" stroke-opacity=".35" stroke-width="2"/><path d="M${f(x - w / 2 + 1)} ${f(y)}V${f(b)}" stroke="${p.night.rim}" stroke-opacity=".28" stroke-width="2"/></g>`;
}
/** A drowned arcade: arches of a nave standing in the sea, some of them fallen. */
export function arcade(p: Paint, x: number, y: number, arches: number, w: number, h: number, color: string): string {
  let out = "", d = `M${f(x)} ${f(y + 10)}V${f(y - h)}`;
  for (let i = 0; i < arches; i++) d += `l${f(w * p.between(0.3, 0.6))} ${f(-h * p.between(-0.05, 0.1))}`;
  d += `L${f(x + arches * w)} ${f(y - h * 0.86)}V${f(y + 10)}Z`;
  for (let i = 0; i < arches; i++) { const a = x + i * w + w * 0.16, b = w * 0.68; out += `<path d="M${f(a)} ${f(y + 10)}V${f(y - h * 0.4)}Q${f(a)} ${f(y - h * 0.68)} ${f(a + b / 2)} ${f(y - h * 0.8)}Q${f(a + b)} ${f(y - h * 0.68)} ${f(a + b)} ${f(y - h * 0.4)}V${f(y + 10)}Z" fill="${p.lin([[0, p.night.low], [1, p.night.haze]])}" opacity=".7"/>`; }
  return `<path d="${d}" fill="${color}"/>${out}`;
}

/** A rowing boat, `long` from stem to stern, its waterline at y. */
export function boat(p: Paint, x: number, y: number, long: number, o: { hot?: { x: number; y: number; r: number; a?: number }; lean?: number; tones?: readonly [string, string] } = {}): string {
  const n = p.night, h = long * 0.2, l = x - long / 2, r = x + long / 2;
  const hull = `M${f(l - long * 0.03)} ${f(y - h * 1.3)}Q${f(x)} ${f(y - h * 0.62)} ${f(r + long * 0.02)} ${f(y - h * 1.06)}Q${f(r - long * 0.03)} ${f(y - h * 0.1)} ${f(r - long * 0.12)} ${f(y + 5)}H${f(l + long * 0.16)}Q${f(l + long * 0.02)} ${f(y - h * 0.3)} ${f(l - long * 0.03)} ${f(y - h * 1.3)}Z`;
  let strakes = "";
  for (const t of [0.24, 0.48, 0.74]) strakes += `M${f(l + long * 0.012 * t)} ${f(y - h * (1.3 - t))}Q${f(x)} ${f(y - h * (0.62 - t * 0.72))} ${f(r)} ${f(y - h * (1.06 - t))}`;
  const inside = `M${f(l - long * 0.03)} ${f(y - h * 1.3)}Q${f(x)} ${f(y - h * 0.62)} ${f(r + long * 0.02)} ${f(y - h * 1.06)}Q${f(x)} ${f(y - h * 1.02)} ${f(l - long * 0.03)} ${f(y - h * 1.3)}Z`;
  return `<g transform="rotate(${o.lean ?? 0} ${f(x)} ${f(y)})">` + p.solid(hull, o.tones ?? ["#3b3245", "#120f20"], { cool: [1, 5], coolA: 0.6, ...(o.hot === undefined ? {} : { hot: o.hot, edge: [0, 5] as P }), more: `<path d="${strakes}" stroke="${n.deep}" stroke-width="3" stroke-opacity=".6" fill="none"/><path d="${strakes}" stroke="${n.rim}" stroke-width="1" stroke-opacity=".2" fill="none" transform="translate(0 2)"/>` }) + `<path d="${inside}" fill="${n.deep}" opacity=".85"/></g>`;
}

/** Timber: planks on piles, its deck at y, and the water under it. */
export function pier(p: Paint, x0: number, x1: number, y: number, thick: number, hot?: { x: number; y: number; r: number }): string {
  const n = p.night, face = `M${f(x0)} ${f(y)}H${f(x1)}V${f(y + thick)}H${f(x0)}Z`, deck = `M${f(x0)} ${f(y - thick * 0.5)}H${f(x1 - 14)}L${f(x1)} ${f(y)}H${f(x0)}Z`;
  let piles = "", joints = "";
  for (let x = x0 + 40; x < x1 - 10; x += 150) piles += p.solid(`M${f(x)} ${f(y + thick - 2)}h26l3 ${H - y}h-32Z`, [n.near, n.deep], { cool: [3, 0], coolA: 0.4, ...(hot === undefined ? {} : { hot: { ...hot, a: 0.6 } }) });
  for (let x = x0 - 20; x < x1; x += p.between(46, 78)) joints += `M${f(x)} ${f(y + 1)}V${f(y + thick)}M${f(x)} ${f(y)}l-12 ${f(-thick * 0.5)}`;
  return piles + p.solid(deck, ["#3a3850", "#2a2840"], { ...(hot === undefined ? {} : { hot }) }) + p.solid(face, ["#2b2538", "#120f1e"], { cool: [0, 3], coolA: 0.5, ...(hot === undefined ? {} : { hot, edge: [0, 3] as P }) }) + `<path d="${joints}" stroke="${n.deep}" stroke-width="2.500" stroke-opacity=".75" fill="none"/>`;
}
/** A mooring post with its rope. */
export function bollard(p: Paint, x: number, y: number, h: number, hot?: { x: number; y: number; r: number }): string {
  const w = h * 0.42, d = `M${f(x - w * 0.42)} ${f(y)}L${f(x - w * 0.36)} ${f(y - h * 0.7)}Q${f(x - w * 0.62)} ${f(y - h * 0.8)} ${f(x - w * 0.5)} ${f(y - h * 0.94)}Q${f(x)} ${f(y - h * 1.08)} ${f(x + w * 0.5)} ${f(y - h * 0.94)}Q${f(x + w * 0.62)} ${f(y - h * 0.8)} ${f(x + w * 0.36)} ${f(y - h * 0.7)}L${f(x + w * 0.42)} ${f(y)}Z`;
  let rope = "";
  for (let i = 0; i < 4; i++) rope += `<path d="M${f(x - w * 0.42)} ${f(y - h * (0.28 + i * 0.09))}q${f(w * 0.42)} ${f(h * 0.08)} ${f(w * 0.84)} 0" stroke="#8b7a62" stroke-width="${f(h * 0.07)}" fill="none"/><path d="M${f(x - w * 0.42)} ${f(y - h * (0.265 + i * 0.09))}q${f(w * 0.42)} ${f(h * 0.08)} ${f(w * 0.84)} 0" stroke="${p.night.deep}" stroke-width="2" stroke-opacity=".6" fill="none"/>`;
  return p.solid(d, [p.night.mid, p.night.deep], { cool: [3, 3], ...(hot === undefined ? {} : { hot, edge: [hot.x > x ? -3 : 3, 0] as P }) }) + rope;
}

/** The act's own shore across the water, faint, left and right of a clear middle. */
export function shore(p: Paint, act: 1 | 2 | 3, o: { near?: boolean } = {}): string {
  const n = p.night, y = p.hz;
  let out = p.hills(y, 70, n.far, -40, W * 0.62) + p.hills(y, 46, n.far, W * 0.4, W + 60);
  if (act === 1) out += roofs(p, -30, 330, y, 44, n.mid, 0.3) + roofs(p, 1180, W + 40, y, 40, n.mid, 0.3) + (o.near === true ? roofs(p, -40, 170, y, 86, n.near, 0.2) : "");
  if (act === 2) out += arcade(p, 1240, y, 4, 74, 76, n.mid) + spire(p, 1610, y, 190, n.mid, 2) + spire(p, 1120, y, 96, n.far, -3) + spire(p, 1180, y, 70, n.far) + spire(p, 44, y, 170, n.mid, -2) + spire(p, 150, y, 80, n.far, 3);
  if (act === 3) for (const [x, h, w] of [[90, 60, 190], [1330, 48, 170], [1560, 84, 240]] as const) {
    const berg = line([[x - w / 2, y + 2], [x - w * 0.36, y - h * 0.62], [x - w * 0.12, y - h], [x + w * 0.1, y - h * 0.74], [x + w * 0.24, y - h * 0.8], [x + w / 2, y + 2]], true);
    out += p.solid(berg, [n.haze, n.far], { cool: [2, 2], more: `<path d="M${x - w * 0.12} ${y - h}L${x - w * 0.02} ${y}L${x + w / 2} ${y}V${y - h}Z" fill="${n.mid}" opacity=".7"/>` });
  }
  return out;
}
/** Reeds, or grass on a ledge, close to the eye. */
export function reeds(p: Paint, x: number, y: number, n: number, tall: number): string {
  let d = "";
  for (let i = 0; i < n; i++) { const a = x + p.between(-1, 1) * n * 5, h = tall * p.between(0.5, 1), lean = p.between(-0.3, 0.42) * h; d += `M${f(a)} ${f(y)}q${f(lean * 0.2)} ${f(-h * 0.6)} ${f(lean)} ${f(-h)}q${f(-lean * 0.5)} ${f(h * 0.5)} ${f(-lean + 5)} ${f(h)}Z`; }
  return `<path d="${d}" fill="${p.night.deep}"/>`;
}
export const blob = (points: readonly P[]): string => curve(points, true);
