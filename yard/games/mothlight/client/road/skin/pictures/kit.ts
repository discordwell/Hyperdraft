// What every picture of the road is painted with: a night for each act, its sky and its water, things with a lit side
// and a dark side, and the one warm light. A picture is one SVG document 1728 by 898; `Paint` gathers it.

import type { Figure, Light } from "./cast.ts";
import { castSaid, flameOf, placeMark } from "./cast.ts";
import type { Lives } from "./lives.ts";
import { carried } from "./lives.ts";

export const W = 1728, H = 898;
export type P = readonly [number, number];
type Stop = readonly [number, string, number?];

export type Night = { readonly zenith: string; readonly sky: string; readonly low: string; readonly haze: string; readonly moon: string; readonly rim: string; readonly far: string; readonly mid: string; readonly near: string; readonly deep: string; readonly water: string };
export const nights: readonly [Night, Night, Night] = [
  { zenith: "#060d22", sky: "#0f2646", low: "#285872", haze: "#6fa5ae", moon: "#fdf3d6", rim: "#b4e0e6", far: "#214862", mid: "#132f4a", near: "#0a1a30", deep: "#050c1a", water: "#0b2039" },
  { zenith: "#070820", sky: "#191e4d", low: "#364585", haze: "#8295d6", moon: "#e4f1ff", rim: "#a9c8ff", far: "#323b78", mid: "#1e2554", near: "#0e1132", deep: "#07081a", water: "#131942" },
  { zenith: "#0a0818", sky: "#251738", low: "#5d3459", haze: "#c08492", moon: "#ffe3cf", rim: "#eab4c6", far: "#482b50", mid: "#2b1a3a", near: "#150e25", deep: "#090614", water: "#1f1435" },
];
export const FLAME = { heart: "#fff6d8", glow: "#ffd58a", edge: "#f2a24a", ember: "#c4502c" } as const;

export const f = (x: number): string => String(Math.round(x * 10) / 10);
export const line = (points: readonly P[], close = false): string => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}${close ? "Z" : ""}`;
/** A curve through every point. */
export function curve(points: readonly P[], close = false): string {
  const n = points.length, at = (i: number): P => (close ? points[(i + n) % n]! : points[Math.max(0, Math.min(n - 1, i))]!);
  let d = `M${f(points[0]![0])} ${f(points[0]![1])}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (close ? "Z" : "");
}

export class Paint {
  readonly defs: string[] = [];
  readonly out: string[] = [];
  private readonly made = new Map<string, string>();
  private s: number;
  readonly night: Night;
  /** Where the sea begins. */
  readonly hz: number;
  /** Who stands in it, and what lights them there: its moon and its warm lights (cast.ts). */
  private readonly figures: Figure[] = [];
  private readonly lights: Light[] = [];
  moon: P | null = null;
  /** From where to where across the page the sky and the sea are seen: no cloud and no wave is worked beyond it. */
  seen: readonly [from: number, to: number] = [0, W];
  /** And how far down the sea is seen. */
  low = H;
  readonly lives: Lives;
  /** The picture's own light has been taken: the same picture without it, Pip's lantern still burning. */
  private readonly dark: boolean;
  constructor(night: Night, hz: number, seed: number, dark = false) { this.dark = dark; this.night = night; this.hz = hz; this.s = seed * 7919 + 9176; this.lives = { horizon: hz, pip: null, fires: [], lamps: [], stars: [], motes: [], glints: [] }; }

  roll(): number { return (this.s = (Math.imul(this.s, 1664525) + 1013904223) >>> 0) / 4294967296; }
  between(a: number, b: number): number { return a + (b - a) * this.roll(); }
  add(...parts: string[]): void { this.out.push(...parts); }
  /** Something the picture names: made once, asked for by what it is. */
  private def(body: (id: string) => string): string {
    const key = body("?");
    let id = this.made.get(key);
    if (id === undefined) { id = `n${this.made.size}`; this.made.set(key, id); this.defs.push(body(id)); }
    return `url(#${id})`;
  }
  private stops(stops: readonly Stop[]): string { return stops.map(([at, color, a]) => `<stop offset="${at}" stop-color="${color}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join(""); }
  /** A gradient over the thing it fills, or between two points of the page. */
  lin(stops: readonly Stop[], to: P = [0, 1], page?: readonly [number, number, number, number]): string {
    return this.def(id => (page === undefined ? `<linearGradient id="${id}" x1="0" y1="0" x2="${to[0]}" y2="${to[1]}">` : `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(page[0])}" y1="${f(page[1])}" x2="${f(page[2])}" y2="${f(page[3])}">`) + `${this.stops(stops)}</linearGradient>`);
  }
  rad(stops: readonly Stop[]): string { return this.def(id => `<radialGradient id="${id}">${this.stops(stops)}</radialGradient>`); }
  /** Round about one place of the page, `r` far; `flat`: how much less far up and down. */
  about(stops: readonly Stop[], x: number, y: number, r: number, flat = 1): string { return this.def(id => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y / flat)}" r="${f(r)}"${flat === 1 ? "" : ` gradientTransform="scale(1 ${flat})"`}>${this.stops(stops)}</radialGradient>`); }
  soft(n: number): string { return this.def(id => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${n}"/></filter>`); }
  clip(d: string): string { return this.def(id => `<clipPath id="${id}"><path d="${d}"/></clipPath>`); }
  /** What lies under water, seen through it from above: `by` px this way and that. */
  drowned(by: number): string { return this.def(id => `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".013 .021" numOctaves="3" seed="7" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${by * 2}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7"/></filter>`); }
  /** A net of light on water seen from above, in the colours of `fill`, over the oval (x, y, rx, ry). */
  dappled(fill: string, a: number, [x, y, rx, ry]: readonly [number, number, number, number]): string {
    const net = this.def((id) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="turbulence" baseFrequency=".012 .017" numOctaves="1" seed="12"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 0 0 0 .8"/><feGaussianBlur stdDeviation=".8" result="net"/><feComposite in="SourceGraphic" in2="net" operator="in"/></filter>`);
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${a}" filter="${net}"/>`;
  }
  fade(stops: readonly Stop[], page: readonly [number, number, number, number]): string {
    const g = this.lin(stops, [0, 1], page);
    return this.def(id => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${g}"/></mask>`);
  }

  // ---- the night -------------------------------------------------------------------------------------------------

  sky(moon: { x: number; y: number; r: number; dark?: number } | null, clouds = 0.55): void {
    const n = this.night;
    this.add(`<rect width="${W}" height="${this.hz + 2}" fill="${this.lin([[0, n.zenith], [0.5, n.sky], [0.88, n.low], [1, n.haze]])}"/>`);
    let stars = "";
    for (let i = 0; i < 170; i++) {
      const x = this.between(0, W), y = this.roll() ** 1.5 * this.hz * 0.86, r = this.roll() < 0.06 ? this.between(1.7, 2.5) : this.between(0.6, 1.4);
      if (moon !== null && Math.hypot(x - moon.x, y - moon.y) < moon.r * 1.4) continue;
      if (r > 1.2) this.lives.stars.push({ x, y, r });
      stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" opacity="${f(this.between(0.25, 0.95))}"/>`;
    }
    this.add(`<g fill="#e9f0ff">${stars}</g>`);
    if (moon !== null) {
      this.moon = [moon.x, moon.y];
      const { x, y, r, dark = 0.55 } = moon;
      // The seas a full moon shows, and the dark side hides on any other.
      const full = dark < 2 ? "" : `<path d="M${f(x - r * 0.62)} ${f(y - r * 0.2)}q${f(r * 0.06)} ${f(-r * 0.42)} ${f(r * 0.46)} ${f(-r * 0.36)}q${f(r * 0.3)} ${f(r * 0.02)} ${f(r * 0.2)} ${f(r * 0.26)}q${f(-r * 0.12)} ${f(r * 0.1)} ${f(-r * 0.1)} ${f(r * 0.28)}q${f(-r * 0.06)} ${f(r * 0.2)} ${f(-r * 0.32)} ${f(r * 0.12)}q${f(-r * 0.22)} ${f(-r * 0.06)} ${f(-r * 0.24)} ${f(-r * 0.3)}Z"/>` + [[-0.4, 0.42, 0.15], [-0.08, 0.3, 0.08], [0.12, -0.62, 0.08], [-0.68, 0.16, 0.07]].map(([cx, cy, cr]) => `<circle cx="${f(x + r * cx!)}" cy="${f(y + r * cy!)}" r="${f(r * cr!)}"/>`).join("");
      const disc = `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
      this.add(`<circle cx="${x}" cy="${y}" r="${r * 6}" fill="${this.rad([[0, n.moon, 0.34], [0.2, n.moon, 0.17], [0.5, n.haze, 0.06], [1, n.haze, 0]])}"/>`,
        `<path d="${disc}" fill="${n.moon}"/>`, `<g clip-path="${this.clip(disc)}"><g fill="${n.haze}" opacity=".28"><circle cx="${f(x + r * 0.42)}" cy="${f(y - r * 0.25)}" r="${f(r * 0.2)}"/><circle cx="${f(x + r * 0.5)}" cy="${f(y + r * 0.34)}" r="${f(r * 0.26)}"/><circle cx="${f(x + r * 0.12)}" cy="${f(y + r * 0.55)}" r="${f(r * 0.13)}"/>${full}</g>
        <circle cx="${f(x - r * dark)}" cy="${f(y - r * 0.12)}" r="${f(r * 1.02)}" fill="${n.sky}" opacity=".94" filter="${this.soft(r * 0.09)}"/></g>`);
    }
    if (clouds > 0) this.clouds(moon, clouds);
  }
  /** Long torn cloud: dark over the whole sky, bright where the moon is behind it. */
  private clouds(moon: { x: number; y: number; r: number } | null, a: number): void {
    const n = this.night, seed = Math.floor(this.roll() * 90);
    const torn = (color: string, k: number, cut: number, s: number) => {
      const [r, g, b] = [1, 3, 5].map(i => (parseInt(color.slice(i, i + 2), 16) / 255).toFixed(3));
      return this.def(id => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".0026 .0125" numOctaves="5" seed="${s}"/><feColorMatrix values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${k} 0 0 0 ${-cut}"/></filter>`);
    };
    const all = this.fade([[0, "#fff", 0.5], [0.55, "#fff", 0.9], [1, "#fff", 0]], [0, 0, 0, this.hz]);
    const [from, to] = this.seen, over = `${from === 0 ? "" : `x="${from}" `}width="${to - from}"`;
    this.add(`<g mask="${all}" opacity="${a}"><rect ${over} height="${this.hz}" filter="${torn(n.low, 4.4, 2.2, seed)}"/></g>`);
    if (moon !== null) {
      const near = this.def(id => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><ellipse cx="${moon.x}" cy="${moon.y + 14}" rx="${moon.r * 5.4}" ry="${moon.r * 2.6}" fill="${this.rad([[0, "#fff", 0.95], [0.4, "#fff", 0.5], [1, "#fff", 0]])}"/></mask>`);
      this.add(`<g mask="${near}" opacity="${a}"><rect ${over} height="${this.hz}" filter="${torn(n.moon, 4.4, 2.1, seed)}"/></g>`);
    }
  }
  /** Far hills, each line of them nearer and darker. */
  hills(y: number, tall: number, color: string, from = 0, to = W, fadeTo: string | null = null): string {
    let pts: P[] = [[from, y], [from + (to - from) * 0.24, y - tall * this.between(0.5, 1)], [from + (to - from) * 0.55, y - tall * this.between(0.15, 0.6)], [from + (to - from) * 0.8, y - tall * this.between(0.4, 0.9)], [to, y]];
    for (let t = 0, by = tall * 0.42; t < 5; t++, by *= 0.52) pts = pts.flatMap((p, i) => { const q = pts[i + 1]; return q === undefined ? [p] : [p, [(p[0] + q[0]) / 2, Math.min(y, (p[1] + q[1]) / 2 + (this.roll() - 0.5) * by)] as P]; });
    return `<path d="${line([...pts, [to, this.hz + 1], [from, this.hz + 1]], true)}" fill="${this.lin([[0, color], [1, fadeTo ?? this.night.low]])}"/>`;
  }
  haze(a = 0.5, high = 90): void {
    this.add(`<rect y="${this.hz - high}" width="${W}" height="${high * 1.5}" fill="${this.lin([[0, this.night.haze, 0], [0.64, this.night.haze, a], [1, this.night.haze, 0]])}"/>`);
  }

  // ---- the water ------------------------------------------------------------------------------------------------

  /** The sea from the horizon down, giving back what stands over it. */
  water(over = "", still = false): void {
    const n = this.night, deep = H - this.hz;
    this.add(`<rect y="${this.hz}" width="${W}" height="${deep}" fill="${this.lin([[0, n.low], [0.1, n.far], [0.4, n.water], [1, n.deep]])}"/>`);
    if (over !== "") this.add(this.mirror(over, this.hz, still));
    if (still) return;
    let light = "", dark = "";
    for (let i = 0; i < 250; i++) {
      const t = this.roll() ** 1.7, y = this.hz + 3 + t * (deep - 6), long = 8 + t * this.between(40, 170), x = this.between(-60, W);
      const d = `M${f(x)} ${f(y)}q${f(long / 2)} ${f(-1 - 3 * t)} ${f(long)} 0`;
      if (i % 3 === 0) dark += d; else light += d;
    }
    this.add(`<path d="${light}" stroke="${n.rim}" stroke-opacity=".13" stroke-width="1.5" fill="none"/><path d="${dark}" stroke="${n.deep}" stroke-opacity=".5" stroke-width="2.4" fill="none"/>`);
  }
  /** What the water gives back of `over`, that stands on it at `foot`. */
  mirror(over: string, foot: number, still = false): string {
    const deep = this.low - this.hz;
    const wave = this.def(id => `<filter id="${id}" filterUnits="userSpaceOnUse" x="${this.seen[0]}" y="${this.hz}" width="${this.seen[1] - this.seen[0]}" height="${deep}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".004 .11" numOctaves="2" seed="4"/><feColorMatrix values="1 0 0 0 0 0 0 0 0 .5 0 0 0 0 0 0 0 0 0 1" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${still ? 4 : 34}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="${still ? 0.4 : 1.1}"/></filter>`);
    return `<g mask="${this.fade([[0, "#fff", still ? 0.75 : 0.62], [0.7, "#fff", still ? 0.4 : 0.1], [1, "#fff", 0]], [0, this.hz, 0, H])}"><g filter="${wave}"><g transform="translate(0 ${2 * foot}) scale(1 -1)">${over}</g></g></g>`;
  }
  /** A light lying broken on the water under `x`. */
  glitter(x: number, reach: number, wide: number, color: string, a = 0.7, from = this.hz + 2): void {
    let out = "";
    for (let y = from, i = 0; y < from + reach; y += 3 + ((y - from) / reach) * 11, i++) {
      const t = (y - from) / reach, w = wide * (0.35 + t * 0.9) * this.between(0.3, 1), off = (this.roll() - 0.5) * wide * (0.25 + t * 0.7);
      this.lives.glints.push({ x: x + off, y, w, h: 1.6 + t * 2.6, color });
      out += `<rect x="${f(x + off - w / 2)}" y="${f(y)}" width="${f(w)}" height="${f(1.6 + t * 2.6)}" rx="1.4" opacity="${(a * (1 - t) ** 1.1 * this.between(0.55, 1)).toFixed(2)}"/>`;
    }
    if (!(this.dark && color === FLAME.glow)) this.add(`<g fill="${color}">${out}</g>`);
  }
  /** Water breaking white along the foot of something. */
  foam(x0: number, x1: number, y: number, a = 0.5): string {
    let d = "";
    for (let x = x0; x < x1; x += this.between(14, 40)) d += `M${f(x)} ${f(y + this.between(-3, 4))}q${f(this.between(6, 16))} ${f(this.between(-5, -1))} ${f(this.between(16, 44))} ${f(this.between(-1, 2))}`;
    return `<path d="${d}" stroke="${this.night.rim}" stroke-opacity="${a}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  }

  // ---- things ---------------------------------------------------------------------------------------------------

  /**
   * A thing with volume: its own colour from top to foot, a cool edge on the moon's side, and the warm light falling on
   * it from where the light stands. `cool` and `hot` are how far that edge reaches in, across and down.
   */
  solid(d: string, colors: readonly [string, string], o: { cool?: P; coolA?: number; hot?: { x: number; y: number; r: number; a?: number }; edge?: P; across?: boolean; more?: string } = {}): string {
    const n = this.night, clip = this.clip(d);
    return `<path d="${d}" fill="${this.lin([[0, colors[0]], [1, colors[1]]], o.across === true ? [1, 0] : [0, 1])}"/><g clip-path="${clip}">` +
      (o.more ?? "") +
      (o.cool === undefined ? "" : `<path d="${d}" fill="none" stroke="${n.rim}" stroke-width="5" stroke-opacity="${o.coolA ?? 0.55}" transform="translate(${o.cool[0]} ${o.cool[1]})" filter="${this.soft(1.4)}"/>`) +
      (o.hot === undefined ? "" : `<circle cx="${o.hot.x}" cy="${o.hot.y}" r="${o.hot.r}" fill="${this.rad([[0, FLAME.glow, 0.62], [0.4, FLAME.edge, 0.26], [1, FLAME.ember, 0]])}" opacity="${(o.hot.a ?? 1) * (this.dark ? 0.22 : 1)}"/>`) +
      (o.edge === undefined || o.hot === undefined ? "" : `<g mask="${this.def(id => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><circle cx="${o.hot!.x}" cy="${o.hot!.y}" r="${o.hot!.r * 1.5}" fill="${this.rad([[0, "#fff"], [0.6, "#fff", 0.7], [1, "#fff", 0]])}"/></mask>`)}"><path d="${d}" fill="none" stroke="${FLAME.glow}" stroke-width="5" stroke-opacity=".85" transform="translate(${o.edge[0]} ${o.edge[1]})" filter="${this.soft(1.2)}"/></g>`) + "</g>";
  }
  /**
   * What `drawn` covers, stood up and lit: it is `round` from its edge inwards, as rough as `rough` says, and each light
   * falls on it from where it stands, `z` before the page, or behind it where only the edges should catch it. The
   * colors in `drawn` are the thing's own, as in full light; `dark` is what the night leaves of them. `box`: where on the
   * page it lies, so that no more than that is worked.
   */
  carve(drawn: string, box: readonly [x: number, y: number, w: number, h: number], o: { round: number; high?: number; dark: string; rough?: number; grain?: readonly [number, number]; lights: readonly { x: number; y: number; z: number; color: string; k: number }[]; wet?: { x: number; y: number; z: number; color: string; k: number; fine?: number } }): string {
    const { round, high = round * 1.6, rough = 0, grain = [0.03, 0.03], lights, wet } = o, [x, y, w, h] = box, wipe = f(Math.min(9, 0.6 + round * 0.3));
    const lit = this.def((id) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${f(round)}" result="far"/><feGaussianBlur in="SourceAlpha" stdDeviation="${f(Math.max(0.8, round * 0.22))}"/><feComposite in2="far" operator="arithmetic" k2=".32" k3="${rough > 0 ? 0.68 - rough : 0.68}" result="${rough > 0 ? "smooth" : "h"}"/>` +
      (rough === 0 ? "" : `<feTurbulence type="fractalNoise" baseFrequency="${grain[0]} ${grain[1]}" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0" result="pits"/><feComposite in="smooth" in2="pits" operator="arithmetic" k2="1" k3="${rough}" result="h"/>`) +
      `<feFlood flood-color="${o.dark}" result="l0"/>` +
      lights.map((l, i) => `<feDiffuseLighting in="h" surfaceScale="${f(high)}" diffuseConstant="${l.k}" lighting-color="${l.color}"><fePointLight x="${f(l.x)}" y="${f(l.y)}" z="${f(l.z)}"/></feDiffuseLighting><feComposite in2="l${i}" operator="arithmetic" k2="1" k3="1" result="l${i + 1}"/>`).join("") +
      // The height comes in 256 steps: their edges are wiped out of the light.
      `<feGaussianBlur in="l${lights.length}" stdDeviation="${wipe}"/><feComposite in2="SourceGraphic" operator="arithmetic" k1="1" result="s"/>` +
      (wet === undefined ? "" : `<feSpecularLighting in="h" surfaceScale="${f(high)}" specularConstant="${wet.k}" specularExponent="${wet.fine ?? 22}" lighting-color="${wet.color}"><fePointLight x="${f(wet.x)}" y="${f(wet.y)}" z="${f(wet.z)}"/></feSpecularLighting><feGaussianBlur stdDeviation="${wipe}"/><feComposite in2="s" operator="arithmetic" k2="1" k3="1" result="s"/>`) +
      `<feComposite in="s" in2="SourceAlpha" operator="in"/></filter>`);
    return `<g filter="${lit}">${drawn}</g>`;
  }
  /** A rock worn by the sea: its outline, and the planes it breaks into. */
  rock(x: number, y: number, w: number, h: number, o: { hot?: { x: number; y: number; r: number; a?: number }; tone?: readonly [string, string]; foam?: boolean } = {}): string {
    const n = this.night;
    let top: P[] = [[x, y], [x + w * this.between(0.08, 0.16), y - h * this.between(0.42, 0.6)], [x + w * this.between(0.3, 0.42), y - h * this.between(0.86, 1)], [x + w * this.between(0.56, 0.68), y - h * this.between(0.72, 0.94)], [x + w * this.between(0.84, 0.92), y - h * this.between(0.3, 0.5)], [x + w, y]];
    for (let t = 0, by = h * 0.2; t < 3; t++, by *= 0.5) top = top.flatMap((p, i) => { const q = top[i + 1]; return q === undefined ? [p] : [p, [(p[0] + q[0]) / 2 + (this.roll() - 0.5) * by, (p[1] + q[1]) / 2 + (this.roll() - 0.5) * by] as P]; });
    const d = line([...top, [x + w * 0.9, y + 8], [x + w * 0.1, y + 8]], true);
    let planes = "";
    for (let i = 2; i < top.length - 2; i += 3) { const p = top[i]!, down = y - p[1]; planes += `M${f(p[0])} ${f(p[1])}l${f(this.between(-0.1, 0.24) * w * 0.4)} ${f(down * this.between(0.35, 0.6))}l${f(this.between(-0.16, 0.2) * w * 0.3)} ${f(down * this.between(0.2, 0.4))}`; }
    const tone = o.tone ?? [n.mid, n.deep];
    return this.solid(d, tone, { cool: [2, 4], ...(o.hot === undefined ? {} : { hot: o.hot, edge: [o.hot.x > x + w / 2 ? -3 : 3, 4] as P }), more: `<path d="${planes}" stroke="${n.deep}" stroke-width="3" stroke-opacity=".7" fill="none"/><path d="${planes}" stroke="${n.rim}" stroke-width="1.2" stroke-opacity=".22" fill="none" transform="translate(-2 1)"/>` }) +
      (o.foam === false ? "" : this.foam(x - 6, x + w, y + 5, 0.4));
  }
  /** Stone laid in courses inside an outline. */
  courses(d: string, x0: number, x1: number, y0: number, y1: number, tall: number, long: number, a = 0.35): string {
    let marks = "";
    for (let y = y0, r = 0; y < y1; y += tall, r++) {
      marks += `M${f(x0)} ${f(y)}H${f(x1)}`;
      for (let x = x0 + (r % 2) * long * 0.5 + this.between(-6, 6); x < x1; x += long * this.between(0.7, 1.3)) marks += `M${f(x)} ${f(y)}v${tall}`;
    }
    return `<g clip-path="${this.clip(d)}"><path d="${marks}" stroke="${this.night.deep}" stroke-width="2" stroke-opacity="${a}" fill="none"/><path d="${marks}" stroke="${this.night.rim}" stroke-width="1" stroke-opacity="${a * 0.3}" fill="none" transform="translate(1.500 1.500)"/></g>`;
  }

  // ---- the warm light -------------------------------------------------------------------------------------------

  glow(x: number, y: number, r: number, a = 0.6): string {
    this.lights.push({ x, y, r, a });
    return this.dark ? "" : this.shine(x, y, r, a);
  }
  private shine(x: number, y: number, r: number, a: number): string {
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${this.rad([[0, FLAME.glow, 1], [0.16, FLAME.glow, 0.5], [0.45, FLAME.edge, 0.16], [1, FLAME.edge, 0]])}" opacity="${a}"/>`;
  }
  flame(x: number, y: number, h: number): string {
    if (this.dark) return "";
    this.lives.fires.push({ x, y, h });
    return this.tongues(x, y, h);
  }
  private tongues(x: number, y: number, h: number): string {
    const tongue = (s: number, color: string) => `<path transform="translate(${f(x)} ${f(y)}) scale(${f(h * s / 10) } ${f(h * s / 10)})" d="M0 0C-3.400 0-4.600-2.600-3.600-5C-3-6.500-1.200-7.200-.8-10C1.400-8.400 4.300-5.600 4-2.700C3.800-.9 2.200 0 0 0Z" fill="${color}"/>`;
    return tongue(1, FLAME.edge) + tongue(0.74, FLAME.glow) + tongue(0.44, FLAME.heart);
  }
  /** A lantern standing or hanging, lit or not. */
  lantern(x: number, y: number, h: number, burns = true): string {
    const lit = burns && !this.dark;
    const w = h * 0.52;
    if (lit) this.lives.lamps.push({ x, y: y - h * 0.14, h: h * 0.4 });
    return `<g transform="translate(${f(x)} ${f(y)})"><path d="M${f(-w * 0.42)} ${f(-h * 0.72)}L${f(w * 0.42)} ${f(-h * 0.72)}L${f(w * 0.5)} ${f(-h * 0.12)}H${f(-w * 0.5)}Z" fill="${lit ? FLAME.glow : "#1b2a44"}"/>${lit ? this.tongues(0, -h * 0.14, h * 0.4) : ""}
      <path d="M${f(-w * 0.5)} ${f(-h * 0.12)}V0H${f(w * 0.5)}V${f(-h * 0.12)}ZM${f(-w * 0.56)} ${f(-h * 0.7)}L0 ${f(-h * 0.92)}L${f(w * 0.56)} ${f(-h * 0.7)}Z" fill="#241d33"/>
      <path d="M${f(-w * 0.42)} ${f(-h * 0.72)}L${f(-w * 0.5)} ${f(-h * 0.1)}M${f(w * 0.42)} ${f(-h * 0.72)}L${f(w * 0.5)} ${f(-h * 0.1)}M0 ${f(-h * 0.72)}V${f(-h * 0.1)}M${f(-w * 0.3)} ${f(-h * 0.88)}a${f(w * 0.3)} ${f(h * 0.14)} 0 0 1 ${f(w * 0.6)} 0" stroke="#241d33" stroke-width="${f(Math.max(1.4, h * 0.045))}" fill="none"/></g>`;
  }
  /** Sparks, or mist in a beam, thinning as they rise. */
  sparks(x: number, y: number, wide: number, high: number, n: number, color: string = FLAME.edge): string {
    let out = "";
    for (let i = 0; i < n; i++) { const t = this.roll(), at = x + (this.roll() - 0.5) * wide * (0.3 + t); if (!this.dark && i % 3 === 0) this.lives.motes.push({ x: at, y: y - t * high, r: 2, color }); out += `<circle cx="${f(at)}" cy="${f(y - t * high)}" r="${f(this.between(0.8, 2.6) * (1 - t * 0.5))}" opacity="${f(0.95 - t * 0.8)}"/>`; }
    return this.dark ? "" : `<g fill="${color}">${out}</g>`;
  }
  /** Someone who stands here, laid over the painting by road/figure.ts; what is drawn after him stands before him. */
  figure(who: Figure): string { this.figures.push(who); return placeMark(this.figures.length - 1); }
  /** Pip, `h` high, his feet at (x, y), and the light his lantern throws around him. */
  pip(x: number, y: number, h: number, o: Partial<Omit<Figure, "who" | "x" | "y" | "h">> = {}): string {
    const who: Figure = { who: "pip", stance: "stands", look: [38, 6], ...o, x, y, h }, lamp = flameOf(who);
    this.lives.pip = { x, y, h, lamp };
    return (who.stance === "fallen" || who.when !== undefined ? "" : this.shine(lamp.x, lamp.y, (who.shines ?? h) * 1.6, 0.55)) + this.figure(who);
  }
  /** Pip so far off that he is a light and no more: where it is, for whatever goes to him or comes from him. */
  onlyLight(x: number, y: number, h: number): void { this.lives.pip = { x, y: y + h * 0.42, h, lamp: { x, y } }; }
  /** A light of another color than his, on those who stand here; the painting shows it by itself. */
  cool(x: number, y: number, r: number, a: number, color: string): void { this.lights.push({ x, y, r, a, color }); }

  /** The whole picture, or the part of it that `view` names (x, y, wide, high). */
  svg(view: readonly [number, number, number, number] = [0, 0, W, H]): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${view.join(" ")}" preserveAspectRatio="xMidYMid slice">${carried(view[2] === W ? this.lives : { ...this.lives, part: view })}${castSaid({ act: (nights.indexOf(this.night) + 1) as 1 | 2 | 3, moon: this.moon, lights: this.lights, figures: this.figures })}<defs>${this.defs.join("")}</defs>${this.out.join("")}</svg>`;
  }
}
