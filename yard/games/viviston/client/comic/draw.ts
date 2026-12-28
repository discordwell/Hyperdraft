// A page of the comic as SVG. One text goes to the reader, to the chapters' pages, to what is saved and to the sheets we
// look at in Node: so it needs no page and no React, and the same page is always drawn the same.

import { type Balloon, type Box, type Lay, PAGE, type Page, type Panel, type Picture, type Point, type Sound } from "./page.ts";
import { LETTER, LINE, type Line, SINK, type Set, filled, set } from "./letter.ts";

export const INK = "#15120f", PAPER = "#f5efe1", WHITE = "#fffdf6", TOLD = "#f6e6b8";
/** The face the balloons are lettered in (letters.woff2), as the page's sheet and a saved picture name it. */
export const FACE = "Hold Fast Album";

/** A picture that is there: where it is and how large, in dots. A stand-in is drawn instead of loaded. */
export type Art = { readonly w: number; readonly h: number } & ({ readonly url: string } | { readonly svg: string; /** It stands for a painting of this name that is on its way, which is laid over it (`art.ts`). */ readonly comes?: string; /** The same, for whoever is laid into a picture: with a line round them so thick, in its own measure. */ readonly lined?: (pen: number) => string });
/** The page's ink, round whoever is laid into one of its pictures: so small as they stand there their own fine lines are lost, and an old man in a pale coat before a pale deck was taken for a ghost (a player, 2026-12-28). `pen`: how thick, in the measure of what is drawn. */
export function contoured(image: string, pen: number): string {
  const r = Math.max(0.05, pen), id = `hf-line-${Math.round(r * 100)}`;
  return `<filter id="${id}" x="-6%" y="-4%" width="112%" height="108%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${(r * 0.8).toFixed(2)}"/><feComponentTransfer><feFuncA type="linear" slope="8" intercept="-0.9"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#${id})">${image}</g>`;
}
export type Drawn = {
  readonly art: (name: string) => Art | null;
  /** Sets this page's names apart from another's in the same document. */
  readonly uid?: string;
  /** Balloons left out: for a page whose words are still to come. */
  readonly mute?: boolean;
};

const n = (x: number): string => String(Math.round(x * 10) / 10);
/** Shakes the same way for the same word: a line drawn by hand, and drawn alike each time. */
export function shaken(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return ((h >>> 0) / 4294967296) * 2 - 1; };
}
const escaped = (s: string): string => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

/** Through all of them, softly, and back to the first. */
function round(points: readonly Point[]): string {
  const at = (i: number): Point => points[(i + points.length) % points.length]!;
  return `M${n(at(0)[0])} ${n(at(0)[1])}` + points.map((_, i) => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (d[0] - b[0]) / 6)} ${n(c[1] - (d[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }).join("") + "Z";
}

// ---------------------------------------------------------------------------
// Balloons.

/** How full a balloon's sides are: 2 is an ellipse, more is nearer to a box. */
const FULL = 2.7;
export type Laid = { readonly balloon: Balloon; readonly size: number; readonly words: Set; /** Half its width and height. */ readonly a: number; readonly b: number };

/** A balloon that fits its words, with air. */
export function lay(balloon: Balloon): Laid {
  const { kind = "say", text, wide } = balloon, size = LETTER * (balloon.size ?? 1);
  if (kind === "tell") { const words = filled(text, (wide ?? 420) / size); return { balloon, size, words, a: (words.w * size) / 2 + size * 0.5, b: (words.h * size) / 2 + size * 0.36 }; }
  if (kind === "scrawl") return { balloon, size, words: { lines: [], w: 0, h: 0 }, a: (wide ?? 300) / 2, b: (wide ?? 300) * 0.21 };
  if (kind === "broad") { const one = filled(text, 1e6); return { balloon, size, words: one, a: (wide ?? 600) / 2, b: (one.h * size) / 2 + size * 0.05 }; }
  const words = set(text, { most: wide === undefined ? undefined : wide / size, shape: kind === "calm" ? 1.7 : 2.1 });
  const air = kind === "calm" ? 0.56 : kind === "shout" ? 0.6 : 0.42, [px, py] = [air * size * 1.25, air * size];
  let a = (words.w * size) / 2 + px, b = (words.h * size) / 2 + py;
  // Every end of every line lies inside.
  const out = (): boolean => words.lines.some((l, i) => { const y = Math.max(Math.abs(i - words.lines.length / 2), Math.abs(i + 1 - words.lines.length / 2)) * LINE * size - size * 0.12; return ((l.w * size) / 2 + size * 0.3) ** FULL / a ** FULL + y ** FULL / b ** FULL > 1; });
  for (let k = 0; k < 60 && out(); k++) { a *= 1.015; b *= 1.02; }
  return { balloon, size, words, a, b };
}
export const boxOf = ({ balloon: { at }, a, b }: Laid): Box => [at[0] - a, at[1] - b, a * 2, b * 2];

/** The point of its edge in the direction of `to`. */
function edge({ balloon: { at, kind }, a, b }: Laid, to: Point): Point {
  const [dx, dy] = [to[0] - at[0], to[1] - at[1]], k = kind === "tell" || kind === "court" ? Math.max(Math.abs(dx) / a, Math.abs(dy) / b) : (Math.abs(dx / a) ** FULL + Math.abs(dy / b) ** FULL) ** (1 / FULL);
  return k === 0 ? at : [at[0] + dx / k, at[1] + dy / k];
}

function outline(laid: Laid, seed: string): string {
  const { balloon: { at: [x, y], kind = "say" }, a, b } = laid, r = shaken(seed);
  const rim = (w: number, more = 0): Point => { const [c, s] = [Math.cos(w), Math.sin(w)], e = 2 / FULL; return [x + (a + more) * Math.sign(c) * Math.abs(c) ** e, y + (b + more) * Math.sign(s) * Math.abs(s) ** e]; };
  if (kind === "tell" || kind === "court") return `M${n(x - a + r())} ${n(y - b + r())}L${n(x + a + r())} ${n(y - b + r())}L${n(x + a + r())} ${n(y + b + r())}L${n(x - a + r())} ${n(y + b + r())}Z`;
  if (kind === "radio" || kind === "shout" || kind === "scrawl") {
    // Points round the rim at even distances, every second one out.
    const many = Math.round((a + b) / (kind === "radio" ? 15 : 17)) * 2, dense = Array.from({ length: 361 }, (_, i) => rim((i / 360) * 2 * Math.PI)), far = [0];
    for (let i = 1; i < dense.length; i++) far.push(far[i - 1]! + Math.hypot(dense[i]![0] - dense[i - 1]![0], dense[i]![1] - dense[i - 1]![1]));
    const points = Array.from({ length: many }, (_, i): Point => {
      const d = (i / many) * far.at(-1)!, k = far.findIndex((f) => f >= d), p = dense[Math.max(0, k)]!, out = i % 2 === 0 ? 0 : kind === "radio" ? 8 : 17 + 6 * r(), l = Math.hypot(p[0] - x, p[1] - y) || 1;
      return [p[0] + ((p[0] - x) / l) * out, p[1] + ((p[1] - y) / l) * out];
    });
    return `M${points.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}Z`;
  }
  const many = kind === "broad" ? 40 : 28;
  return round(Array.from({ length: many }, (_, i) => rim((i / many) * 2 * Math.PI, 0.9 * r())));
}

function tail(laid: Laid, to: Point, bend: number, crackles: boolean): string {
  const { balloon: { at }, a, b } = laid, e = edge(laid, to), [dx, dy] = [to[0] - e[0], to[1] - e[1]], long = Math.hypot(dx, dy) || 1, [ux, uy] = [dx / long, dy / long], [nx, ny] = [-uy, ux];
  const half = Math.min(17, 9 + Math.min(a, b) * 0.08), from: Point = [e[0] - ux * 9 + (at[0] - e[0]) * 0.04, e[1] - uy * 9 + (at[1] - e[1]) * 0.04];
  const p = (along: number, aside: number): string => `${n(from[0] + ux * along + nx * aside)} ${n(from[1] + uy * along + ny * aside)}`, all = long + 9;
  if (crackles) return `M${p(0, half)}L${p(all * 0.46, half * 0.75)}L${p(all * 0.4, half * 0.05)}L${p(all, 0)}L${p(all * 0.52, -half * 0.9)}L${p(all * 0.56, -half * 0.2)}L${p(0, -half)}Z`;
  const c = bend * all;
  return `M${p(0, half)}Q${p(all * 0.5, half * 0.5 + c)} ${p(all, 0)}Q${p(all * 0.42, -half * 0.5 + c)} ${p(0, -half)}Z`;
}
/** One tail for two: down into the gap between them, and there it parts. */
function fork({ balloon: { at: [x, y] }, a, b }: Laid, [p, q]: readonly [Point, Point]): string {
  const mid = (p[0] + q[0]) / 2, from = x + Math.max(-0.86 * a, Math.min(0.86 * a, (mid - x) * 0.86)), top = y + b * (1 - Math.abs((from - x) / a) ** FULL) ** (1 / FULL) - 9, low = Math.min(p[1], q[1]), part = top + (low - top) * 0.52, half = 15;
  return `M${n(from - half)} ${n(top)}Q${n(mid - 13)} ${n((top + part) / 2)} ${n(mid - 9)} ${n(part)}Q${n(mid - 12)} ${n(part + (p[1] - part) * 0.5)} ${n(p[0])} ${n(p[1])}Q${n(mid - 1)} ${n(part + (p[1] - part) * 0.72)} ${n(mid)} ${n(part + 15)}Q${n(mid + 1)} ${n(part + (q[1] - part) * 0.72)} ${n(q[0])} ${n(q[1])}Q${n(mid + 12)} ${n(part + (q[1] - part) * 0.5)} ${n(mid + 9)} ${n(part)}Q${n(mid + 13)} ${n((top + part) / 2)} ${n(from + half)} ${n(top)}Z`;
}
/** Nothing that could be read: whoever is in there is beside herself. */
function scrawl({ balloon: { at: [x, y] }, a, b }: Laid): string {
  const r = shaken(`scrawl${x}`);
  return Array.from({ length: 4 }, (_, k) => { const y0 = y + (k - 1.5) * b * 0.4, w = a * (0.78 - 0.12 * Math.abs(k - 1.5)); return `<path d="M${n(x - w)} ${n(y0)}${Array.from({ length: 26 }, (_, i) => `L${n(x - w + ((i + 1) / 26) * 2 * w + 9 * r())} ${n(y0 + (i % 2 === 0 ? -1 : 1) * b * (0.13 + 0.1 * r()))}`).join("")}" fill="none" stroke="${INK}" stroke-width="${n(3.4 + 1.6 * r())}" stroke-linejoin="round"/>`; }).join("");
}
/** What joins a balloon to the one before it. */
function neck(from: Laid, to: Laid): string {
  const [p, q] = [edge(from, to.balloon.at), edge(to, from.balloon.at)], [dx, dy] = [to.balloon.at[0] - from.balloon.at[0], to.balloon.at[1] - from.balloon.at[1]], l = Math.hypot(dx, dy) || 1, [ux, uy] = [dx / l, dy / l], w = 11;
  const [ax, ay, bx, by] = [p[0] - ux * 12, p[1] - uy * 12, q[0] + ux * 12, q[1] + uy * 12], [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
  return `M${n(ax - uy * w * 1.5)} ${n(ay + ux * w * 1.5)}Q${n(mx - uy * w * 0.7)} ${n(my + ux * w * 0.7)} ${n(bx - uy * w * 1.5)} ${n(by + ux * w * 1.5)}L${n(bx + uy * w * 1.5)} ${n(by - ux * w * 1.5)}Q${n(mx + uy * w * 0.7)} ${n(my - ux * w * 0.7)} ${n(ax + uy * w * 1.5)} ${n(ay - ux * w * 1.5)}Z`;
}

const STRESSED = { slope: ' font-style="italic"', heavy: ` stroke="${INK}" stroke-width=".045em" stroke-linejoin="round"`, "": "" } as const;
const lineText = (l: Line, x: number, y: number, size: number, from: "middle" | "start"): string => `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" text-anchor="${from}">${l.bits.map((b) => (b.stress === "" ? escaped(b.text) : `<tspan${STRESSED[b.stress]}>${escaped(b.text)}</tspan>`)).join("")}</text>`;
function words({ balloon: { at: [x, y], kind }, size, words: { lines }, a }: Laid): string {
  const left = kind === "tell";
  return lines.map((l, i) => lineText(l, left ? x - a + size * 0.5 : x, y + (i - (lines.length - 1) / 2) * LINE * size + SINK * size, size, left ? "start" : "middle")).join("");
}

/** What a machine has printed on something: its letters are all as wide as each other, whatever face of that kind is here. */
function printed({ text, at: [x, y], wide = 300, size = 1, turn = 0 }: Balloon): string {
  const s = LETTER * size, most = Math.floor(wide / (s * 0.62)), lines: string[] = [];
  for (const w of text.split(" ")) { const on = lines.at(-1); if (on !== undefined && on.length + 1 + w.length <= most) lines[lines.length - 1] = `${on} ${w}`; else lines.push(w); }
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})" font-family="Menlo, Consolas, 'DejaVu Sans Mono', monospace" font-size="${n(s)}" fill="#2b2724">${lines.map((l, i) => `<text x="${n(-wide / 2)}" y="${n((i - (lines.length - 1) / 2) * s * 1.35 + s * 0.35)}" textLength="${n(l.length * s * 0.62)}">${escaped(l)}</text>`).join("")}</g>`;
}

/** The balloons of a panel; those that are joined are one shape. */
function balloons(says: readonly Balloon[], seed: string): string {
  const all = says.filter((b) => b.kind !== "print").map(lay), shapes: { readonly d: string[]; readonly on: Laid[]; readonly fill: string }[] = [];
  all.forEach((laid, i) => {
    const { joins, to = [], forks = [], bend = 0.1, kind = "say" } = laid.balloon, d = [outline(laid, `${seed}${i}`), ...to.map((p) => tail(laid, p, bend, kind === "radio")), ...forks.map((f) => fork(laid, f))], last = shapes.at(-1);
    if (joins === true && last !== undefined) { last.d.push(neck(all[i - 1]!, laid), ...d); last.on.push(laid); }
    else shapes.push({ d, on: [laid], fill: kind === "tell" ? TOLD : WHITE });
  });
  // The line first and the white over it, so that where two shapes meet no line is left.
  return says.map((b) => (b.kind === "print" ? printed(b) : "")).join("") + shapes.map(({ d, on, fill }) => `<g data-balloon=""><path d="${d.join("")}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linejoin="round"/>${d.map((one) => `<path d="${one}" fill="${fill}"/>`).join("")}${on.map((l) => (l.balloon.kind === "scrawl" ? scrawl(l) : words(l))).join("")}</g>`).join("");
}

function sound({ text, at: [x, y], size, turn = 0, fill = "#e9b83c" }: Sound, seed: string): string {
  const letters = [...text.toUpperCase()], r = shaken(seed), wide = letters.map((c) => set(c).w * size * 0.98), all = wide.reduce((w, one) => w + one, 0);
  let from = -all / 2;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})" fill="${fill}" stroke="${INK}" stroke-width="${n(size * 0.07)}" stroke-linejoin="round" paint-order="stroke" text-anchor="middle">${letters.map((c, i) => { const at = from + wide[i]! / 2; from += wide[i]!; return `<text font-size="${n(size * (1 + 0.09 * r()))}" transform="translate(${n(at)} ${n(size * 0.05 * r())}) rotate(${n(5 * r())})" y="${n(size * SINK)}">${escaped(c)}</text>`; }).join("")}</g>`;
}

// ---------------------------------------------------------------------------
// Panels.

/** Its edge, ruled by hand: no corner quite where it should be. */
function ruled([x, y, w, h]: Box, seed: string, corners?: readonly Point[]): string {
  const r = shaken(seed), c = (px: number, py: number): Point => [px + 1.3 * r(), py + 1.3 * r()], [a, b, d, e] = [c(x, y), c(x + w, y), c(x + w, y + h), c(x, y + h)];
  const to = (p: Point, q: Point): string => `Q${n((p[0] + q[0]) / 2 + r())} ${n((p[1] + q[1]) / 2 + r())} ${n(q[0])} ${n(q[1])}`;
  if (corners !== undefined) { const all = corners.map((p) => c(p[0], p[1])); return `M${n(all[0]![0])} ${n(all[0]![1])}${all.map((p, i) => to(p, all[(i + 1) % all.length]!)).join("")}Z`; }
  return `M${n(a[0])} ${n(a[1])}${to(a, b)}${to(b, d)}${to(d, e)}${to(e, a)}Z`;
}

export const bodyOf = (it: Art): string => ("url" in it ? `<image href="${escaped(it.url)}" width="${it.w}" height="${it.h}"/>` : it.comes === undefined ? it.svg : `<g data-comes="${escaped(it.comes)}">${it.svg}</g>`);
/** The ground of a panel whose picture is not here. */
const EMPTY = "#cfc8ba";
/** What is laid in, by the name `art` finds it by: one half of something broken is a thing of its own (`chapter/things.ts`). */
export const nameOf = ({ put, half }: Lay): string => (half === undefined ? put : `half:${half}:${put}`);
/** Something set into a picture that is `w` by `h`. */
function laid(lay: Lay, w: number, h: number, art: Drawn["art"], scale: number): string {
  const { at = [0.5, 0.5], w: wide = 1, tall, turn = 0, flip, dark, lies = 1 } = lay, it = art(nameOf(lay));
  if (it === null) return "";
  const k = Math.min((wide * w) / it.w, tall === undefined ? Infinity : (tall * h) / it.h);
  return `<g transform="translate(${n(at[0] * w)} ${n(at[1] * h)})${lies === 1 ? "" : ` scale(1 ${lies})`}${turn === 0 ? "" : ` rotate(${n(turn)})`} scale(${(flip === true ? -k : k).toFixed(4)} ${k.toFixed(4)}) translate(${n(-it.w / 2)} ${n(-it.h / 2)})"><g${dark === true ? ' filter="url(#hf-dark)"' : ""}>${dark !== true && "lined" in it && it.lined !== undefined ? it.lined(PEN / (k * scale)) : bodyOf(it)}</g></g>`;
}
/** How thick the line round somebody is, in units of the page: that of the shots (`saga/shot.ts` PEN). */
const PEN = 2.6;
/** A picture, or the part of it that is shown, filling a box. */
function picture({ of, shows = [0, 0, 1, 1], lays = [] }: Picture, [x, y, w, h]: Box, art: Drawn["art"], id: string): string {
  const it = art(of);
  if (it === null) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${EMPTY}"/>`;
  const view = `${n(shows[0] * it.w)} ${n(shows[1] * it.h)} ${n(shows[2] * it.w)} ${n(shows[3] * it.h)}`;
  return `<svg x="${n(x - 2)}" y="${n(y - 2)}" width="${n(w + 4)}" height="${n(h + 4)}" viewBox="${view}" preserveAspectRatio="xMidYMid slice">${"comes" in it ? `<rect width="${it.w}" height="${it.h}" fill="${EMPTY}"/>` : ""}${bodyOf(it)}${lays.map((l) => laid(l, it.w, it.h, art, Math.max(w / (shows[2] * it.w), h / (shows[3] * it.h)))).join("")}</svg>`;
}

function panel(p: Panel, uid: string, { art, mute = false }: Drawn): string {
  const id = `${uid}-${p.id.replace(/\W/g, "_")}`, [x, y, w, h] = p.box, d = p.line === "bare" ? `M${x} ${y}h${w}v${h}h${-w}Z` : ruled(p.box, id, p.corners), edge = p.inset ?? 0;
  const under = edge === 0 ? "" : `<path d="${ruled([x - edge, y - edge, w + 2 * edge, h + 2 * edge], `${id}edge`)}" fill="${PAPER}"/>`;
  const words = mute ? "" : `${(p.sounds ?? []).map((s, i) => sound(s, `${id}sound${i}`)).join("")}${balloons(p.says ?? [], id)}`;
  return `<g data-panel="${escaped(p.id)}">${under}<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${picture(p.picture, p.box, art, id)}</g>${p.line === "bare" ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`}${words}</g>`;
}

/** What is on the page, without the `<svg>` round it. */
export function inside(page: Page, how: Drawn): string {
  const uid = how.uid ?? `c${page.id.replace(/\W/g, "_")}`, on = [...page.panels].sort((a, b) => Number(a.inset !== undefined) - Number(b.inset !== undefined));
  return `<rect width="${PAGE.w}" height="${PAGE.h}" fill="${PAPER}"/>${on.map((p) => panel(p, uid, how)).join("")}`;
}
/** Only the dark shape of something. Safari knows no filter of a style sheet inside a drawing. */
const DARK = `<filter id="hf-dark" color-interpolation-filters="sRGB"><feColorMatrix values=".19 .08 .01 0 0 .024 .246 .01 0 0 .024 .08 .176 0 0 0 0 0 1 0"/></filter>`;
/** A painting of the game's in flat colours with an ink line round it, until it is painted in the comic's hand. */
const INKED = `<defs><filter id="hf-inked" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feComponentTransfer in="SourceGraphic" result="light"><feFuncR type="gamma" amplitude="1.06" exponent=".74" offset=".02"/><feFuncG type="gamma" amplitude="1.06" exponent=".74" offset=".02"/><feFuncB type="gamma" amplitude="1.04" exponent=".74" offset=".03"/></feComponentTransfer><feGaussianBlur in="light" stdDeviation="1.2" result="calm"/><feComponentTransfer in="calm" result="flat"><feFuncR type="discrete" tableValues=".12 .3 .46 .6 .72 .84 .94"/><feFuncG type="discrete" tableValues=".11 .28 .43 .56 .68 .8 .91"/><feFuncB type="discrete" tableValues=".16 .32 .45 .56 .66 .76 .86"/></feComponentTransfer><feComposite in="flat" in2="SourceAlpha" operator="in" result="filled"/><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="fat"/><feFlood flood-color="${INK}"/><feComposite in2="fat" operator="in" result="line"/><feMerge><feMergeNode in="line"/><feMergeNode in="filled"/></feMerge></filter>${DARK}</defs>`;
export const drawn = (page: Page, how: Drawn): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE.w} ${PAGE.h}" font-family="'${FACE}'" fill="${INK}" aria-hidden="true">${INKED}${inside(page, how)}</svg>`;
