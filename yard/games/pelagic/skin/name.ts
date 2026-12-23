// The game's name, drawn: on its title page (client/title.tsx) and at the head of its wiki (wiki/look.ts).

import { p } from "./palette.ts";

type At = readonly [x: number, y: number];
type Stroke = readonly [start: number, middle: number, end: number, line: readonly At[]];
const short = (v: number) => String(Math.round(v * 10) / 10);
/** A stroke along a smooth line, as thick as it says at its start, its middle and its end, and round at both ends. */
function stroke([start, middle, end, line]: Stroke, x: number): string {
  const last = line.length - 1;
  const spine = line.map(([a, b], i) => {
    const [p, q] = [line[Math.max(0, i - 1)]!, line[Math.min(last, i + 1)]!];
    // The way through a point leans to the nearer of the two beside it, so no bend shows where they are not evenly set.
    const [u, v] = [Math.hypot(a - p[0], b - p[1]) || 1e9, Math.hypot(q[0] - a, q[1] - b) || 1e9];
    const [dx, dy] = [(a - p[0]) / u ** 2 + (q[0] - a) / v ** 2, (b - p[1]) / u ** 2 + (q[1] - b) / v ** 2];
    const [len, t] = [Math.hypot(dx, dy), i / last];
    return { x: a + x, y: b, dx: dx / len, dy: dy / len, r: t < 0.45 ? start + (middle - start) * Math.sin((t / 0.9) * Math.PI) : middle + (end - middle) * ((t - 0.45) / 0.55) ** 1.3 };
  });
  const edge = (s: 1 | -1) => spine.map((k) => ({ ...k, x: k.x - s * k.dy * k.r, y: k.y + s * k.dx * k.r }));
  const run = (e: ReturnType<typeof edge>, way: 1 | -1) =>
    e.slice(1).map((b, i) => {
      const a = e[i]!;
      const h = (way * Math.hypot(b.x - a.x, b.y - a.y)) / 2.9;
      return `C${[a.x + h * a.dx, a.y + h * a.dy, b.x - h * b.dx, b.y - h * b.dy, b.x, b.y].map(short).join(" ")}`;
    }).join("");
  const [l, r] = [edge(1), edge(-1).reverse()];
  return `M${short(l[0]!.x)} ${short(l[0]!.y)}${run(l, 1)}A${end} ${end} 0 0 0 ${short(r[0]!.x)} ${short(r[0]!.y)}${run(r, -1)}A${start} ${start} 0 0 0 ${short(l[0]!.x)} ${short(l[0]!.y)}Z`;
}
/** Points round a middle, from one angle to another (degrees, from the right, by the foot), drawn in to `small` of the way out by the end. */
const round = (x: number, y: number, rx: number, ry: number, from: number, to: number, small = 1): At[] => {
  const n = Math.max(2, Math.round(Math.abs(to - from) / 36));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    const k = 1 + (small - 1) * (i / n);
    return [x + rx * k * Math.cos(a), y + ry * k * Math.sin(a)];
  });
};
/** The end of a letter's foot, rolled up as her arms are. */
const rolled = (x: number, r = 52): At[] => round(x, 300 - r, r * 1.08, r, 90, -190, 0.36).slice(1);
/** The letters of the name, each a few strokes: where it starts, and its lines. */
const NAME: readonly (readonly [x: number, ...Stroke[]])[] = [
  [30, [24, 25, 24, [[6, 300], [1, 200], [0, 100], [6, 12]]], [24, 27, 9, [[6, 12], [36, -1], ...round(78, 78, 84, 80, -90, 200, 0.4)]]],
  [262, [13, 27, 8, [...round(88, 84, 88, 84, -48, -180), [0, 150], ...round(80, 218, 80, 82, 180, 90), ...rolled(92)]], [20, 18, 12, [[2, 152], [60, 149], [112, 142]]]],
  [480, [23, 27, 8, [[4, 0], [0, 75], [0, 150], ...round(76, 220, 76, 80, 180, 90), ...rolled(88)]]],
  [668, [25, 24, 23, [[2, 300], [34, 196], [68, 88], [102, 4]]], [23, 24, 25, [[102, 4], [136, 88], [170, 196], [202, 300]]], [13, 16, 18, [[50, 206], [102, 193], [160, 206]]]],
  [930, [13, 29, 9, [...round(112, 150, 112, 150, -50, -270), ...round(112, 222, 84, 78, 90, -200, 0.36).slice(1)]]],
  [1182, [23, 25, 23, [[3, 0], [0, 100], [0, 200], [3, 300]]]],
  [1256, [13, 29, 8, [...round(112, 150, 112, 150, -50, -270), ...round(122, 242, 62, 58, 90, -165, 0.4).slice(1)]]],
];

/** PELAGIC in strokes that end rolled up, as her arms do: pale, in the game's own dark line. */
export const NAME_BOX = { x: -12, y: -42, w: 1480, h: 384 } as const;
export const drawnName = (): string => {
  const d = NAME.map(([x, ...strokes]) => strokes.map((s) => stroke(s, x)).join("")).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${Object.values(NAME_BOX).join(" ")}"><linearGradient id="n" x2="0" y2="1"><stop stop-color="${p.foam}"/><stop offset=".55" stop-color="${p.paper}"/><stop offset="1" stop-color="${p.glow}"/></linearGradient><path d="${d}" fill="url(#n)" stroke="${p.ink}" stroke-width="22" stroke-linejoin="round" paint-order="stroke"/></svg>`;
};
