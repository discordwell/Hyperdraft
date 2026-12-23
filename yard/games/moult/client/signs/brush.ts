// What a sign of the bestiary is painted with, on a leaf 96 units wide, `y` down: at 24 px four units are one pixel, and a shape
// under 16 has no colour left inside its contour. Flat colours, one over the other, each closed by a contour drawn with a quill:
// the nib is cut broad and held at one slant, so a line that falls to the right is heavy and one that climbs is thin; the hand
// is not quite steady, and the colour stops a little short of the contour on the right. A point said twice is a corner.

/** The colours of the book, and with a 2 the one darker tone a fold may have. Red is a blow, and what is going to hurt. */
export const PAINTS = {
  blue: "#34569c", blue2: "#213a70", green: "#7a9468", green2: "#557048", ochre: "#d9a441", ochre2: "#ad7629", umber: "#8d5a34", umber2: "#683d20",
  slate: "#94a2ab", slate2: "#6d7c87", bone: "#f1e2c0", bone2: "#d4bb8b", red: "#b03d24", red2: "#82281a", ink: "#2a1c13",
  oyster: "#42586d", oyster2: "#26364a", pearl: "#f7f5f0", pearl2: "#b4c1cf", spark: "#ffffff",
} as const;
export type Paint = keyof typeof PAINTS;
type Pt = readonly [number, number];
/** One piece of a line: where it starts, its two pulls, and where it ends. */
type Piece = readonly [Pt, Pt, Pt, Pt];
/** How heavy the pen is (`--e`: a large sign wants less, `SIGN_CSS`): what is as thick any way it goes, and half the nib. */
const EVEN = 0.58, NIB = 1.9, SLANT: Pt = [0.77, -0.64];

const n = (x: number): string => String(Math.round(x * 10) / 10);
const at2 = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** The hand's unsteadiness at a place, -1 to 1, the same whenever it is drawn. */
function shake(x: number, y: number, k: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}
const near = (p: Pt, by: number): Pt => [p[0] + shake(p[0], p[1], 1) * by, p[1] + shake(p[0], p[1], 2) * by];

/** A curve through the points. */
function through(said: readonly number[], shut: boolean, by = 1.1): Piece[] {
  const p: { readonly at: Pt; readonly corner: boolean }[] = [];
  for (let i = 0; i < said.length; i += 2) {
    const at: Pt = [said[i]!, said[i + 1]!], was = p.at(-1);
    if (was !== undefined && was.at[0] === at[0] && was.at[1] === at[1]) p[p.length - 1] = { at, corner: true };
    else p.push({ at, corner: false });
  }
  const m = p.length, of = (i: number) => p[shut ? (i + m) % m : Math.min(m - 1, Math.max(0, i))]!, where = (i: number): Pt => near(of(i).at, by);
  return Array.from({ length: shut ? m : m - 1 }, (_, i) => {
    const b = where(i), c = where(i + 1), a = of(i).corner ? b : where(i - 1), e = of(i + 1).corner ? c : where(i + 2);
    return [b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c];
  });
}
/** Straight runs, as straight as a hand draws them. */
function straight(said: readonly number[], shut: boolean): Piece[] {
  const p = Array.from({ length: said.length / 2 }, (_, i) => near([said[2 * i]!, said[2 * i + 1]!], 1.3));
  return Array.from({ length: shut ? p.length : p.length - 1 }, (_, i) => {
    const a = p[i]!, b = p[(i + 1) % p.length]!, far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, bow = Math.min(2.4, far * 0.035);
    const off = (t: number, k: number): Pt => { const q = at2(a, b, t), s = shake(a[0] + b[0], a[1] + b[1], k) * bow; return [q[0] - ((b[1] - a[1]) / far) * s, q[1] + ((b[0] - a[0]) / far) * s]; };
    return [a, off(0.33, 3), off(0.67, 4), b];
  });
}
/** A round, by hand: it does not close where a compass would. */
function ring(x: number, y: number, rx: number, ry: number): Piece[] {
  const many = 7;
  return through(Array.from({ length: many }, (_, i) => {
    const turn = (i / many) * 2 * Math.PI + 0.5, r = 1 + shake(x + i, y + rx, 5) * 0.03;
    return [x + Math.cos(turn) * rx * r, y + Math.sin(turn) * ry * r];
  }).flat(), true, 0);
}

const go = (p: Pt, by: number): string => `${n(p[0] + SLANT[0] * by)} ${n(p[1] + SLANT[1] * by)}`;
const run = (p: readonly Piece[], by = 0): string => `M${go(p[0]![0], by)}` + p.map(([, b, c, d]) => `C${go(b, by)} ${go(c, by)} ${go(d, by)}`).join("");
const back = (p: readonly Piece[], by: number): string => [...p].reverse().map(([a, b, c]) => `C${go(c, by)} ${go(b, by)} ${go(a, by)}`).join("");
/** The way a nib goes along a line: the line moved to the one end of the nib and to the other, and what lies between. */
const nib = (p: readonly Piece[], shut: boolean, half: number): string => (shut ? `${run(p, half)}Z${run(p, -half)}Z` : `${run(p, half)}L${go(p.at(-1)![3], -half)}${back(p, -half)}Z`);

/** The colour inside a contour: the vellum first, and the paint not quite to its right edge. */
function flat(paint: Paint, p: readonly Piece[]): string {
  const xs = p.map((s) => s[0][0]), ys = p.map((s) => s[0][1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
  const short = (long: number, part: number, most: number): number => (long < 26 ? 1 : 1 - Math.min(most, long * part) / long);
  const sx = short(w, 0.13, 7.5), sy = short(h, 0.07, 4.5), d = `${run(p)}Z`;
  if (paint === "bone" || paint === "pearl" || paint === "oyster2" || paint === "ink" || (sx === 1 && sy === 1)) return `<path d="${d}" fill="${PAINTS[paint]}" stroke="none"/>`;
  return `<path d="${d}" fill="${PAINTS.bone}" stroke="none"/><path d="${d}" fill="${PAINTS[paint]}" stroke="none" transform="matrix(${sx.toFixed(3)} 0 0 ${sy.toFixed(3)} ${n(x * (1 - sx))} ${n(y * (1 - sy))})"/>`;
}
const shape = (paint: Paint, p: readonly Piece[]): string => `${flat(paint, p)}<path d="${nib(p, true, NIB)}" fill-rule="evenodd"/>`;
const plain = (paint: Paint, p: readonly Piece[]): string => `<path d="${run(p)}Z" fill="${PAINTS[paint]}" stroke="none"/>`;

/** The middle line of a limb or a stick, `wide` over all, as the outline it has; its ends are cut on the slant. */
function band(wide: number, said: readonly number[]): number[] {
  const mid = through(said, false, 0), pts: { at: Pt; way: Pt }[] = [];
  const way = (a: Pt, b: Pt): Pt => { const f = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / f, (b[1] - a[1]) / f]; };
  for (const [a, b, c, d] of mid) {
    pts.push({ at: a, way: way(a, b[0] === a[0] && b[1] === a[1] ? d : b) });
    const m = (k: 0 | 1): number => (a[k] + 3 * b[k] + 3 * c[k] + d[k]) / 8;
    if (said.length > 4) pts.push({ at: [m(0), m(1)], way: way(at2(a, b, 0.5), at2(c, d, 0.5)) });
  }
  const end = mid.at(-1)!;
  pts.push({ at: end[3], way: way(end[2], end[3]) });
  const last = pts.length - 1, half = wide / 2, cut = wide * 0.13;
  const side = (s: 1 | -1): Pt[] => pts.map(({ at, way: [u, v] }, i) => { const e = i === 0 || i === last ? cut * s : 0; return [at[0] - v * half * s + u * e, at[1] + u * half * s + v * e]; });
  const one = side(1), two = side(-1).reverse(), twice = (q: Pt[]): number[] => q.flatMap((x, i) => (i === 0 || i === q.length - 1 ? [...x, ...x] : [...x]));
  return [...twice(one), ...twice(two)];
}

/** A mass; a plate with straight sides; a round thing; a limb or a stick, `wide` over all, bent through its points. */
export const m = (paint: Paint, ...p: number[]): string => shape(paint, through(p, true));
export const k = (paint: Paint, ...p: number[]): string => shape(paint, straight(p, true));
export const o = (paint: Paint, x: number, y: number, rx: number, ry = rx): string => shape(paint, ring(x, y, rx, ry));
export const w = (paint: Paint, wide: number, ...p: number[]): string => shape(paint, through(band(wide, p), true, 0.5));
/** With no contour: a fold in its darker tone, a mark on it. */
export const fold = (paint: Paint, ...p: number[]): string => plain(paint, through(p, true));
export const dot = (paint: Paint, x: number, y: number, rx: number, ry = rx): string => plain(paint, ring(x, y, rx, ry));
/** A line of ink: inside a shape, or by itself and then about as wide as it says; and one stroke of a colour. */
export const l = (...p: number[]): string => `<path d="${nib(through(p, false), false, NIB * 0.8)}" style="stroke-width:calc(.3px*var(--e,8))"/>`;
export const L = (wide: number, ...p: number[]): string => `<path d="${nib(through(p, false), false, wide * 0.27)}" stroke-width="${n(wide * 0.55)}"/>`;
export const z = (paint: Paint, wide: number, ...p: number[]): string => `<path d="${nib(through(p, false), false, wide * 0.27)}" fill="${PAINTS[paint]}" stroke="${PAINTS[paint]}" stroke-width="${n(wide * 0.5)}"/>`;
/** One stroke alone, the way `z` draws it, for a page that gives it its colour. */
export const stroke = (wide: number, ...p: number[]): string => nib(through(p, false), false, wide * 0.27);
/** The same on the other side of the middle, and both; moved, turned about 0, 0 by degrees and made larger. */
export const over = (s: string): string => `<g transform="matrix(-1 0 0 1 96 0)">${s}</g>`;
export const both = (s: string): string => s + over(s);
export const at = (x: number, y: number, size: number, deg: number, s: string): string => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(deg)}) scale(${size})">${s}</g>`;
/** The whole sign, for a 24-unit box (packages/shell/src/ui/Glyph.tsx). */
export const sign = (...parts: string[]): string => `<g transform="scale(.25)" fill="${PAINTS.ink}" stroke="${PAINTS.ink}" style="stroke-width:calc(${EVEN}px*var(--e,8))" stroke-linejoin="bevel">${parts.join("")}</g>`;
