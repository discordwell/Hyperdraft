// A drawn plate for every kind of thing that grows on her, as in a surgeon's atlas: ink line, two washes and a hatched
// shadow. It stands wherever there is no painted picture. Hers are soft and rose; what was cut out of a ship is black
// metal with her flesh already climbing over its foot. The same id is always drawn the same way.

import type { ReactNode } from "react";
import { memo, useId, useMemo } from "react";
import type { Way } from "../../rules/types.ts";
import type { Pt } from "../shapes.ts";
import { dealt, smooth, strand, tendon } from "../shapes.ts";
import { ink } from "../theme.ts";

const W = 200, H = 150;
type Pen = {
  readonly r: () => number;
  /** A closed thing with a wash and a hatched side. */
  form(d: string, tone?: "main" | "deep" | "pale", key?: string): ReactNode;
  line(d: string, w?: number, tone?: "ink" | "pale"): ReactNode;
};
const at = (cx: number, cy: number, a: number, r: number, k = 1): Pt => [cx + Math.cos(a) * r, cy + Math.sin(a) * r * k];
const ring = (cx: number, cy: number, rx: number, ry: number, r: () => number, rough = 0.06, n = 12): string => smooth(Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * rough; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }));
/** A limb along points, as thick as `w` says at each share of its length. */
function limb(pts: readonly Pt[], w: (t: number) => number): string {
  const n = pts.length - 1;
  const side = (k: number): Pt[] => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)] as Pt, b = pts[Math.min(n, i + 1)] as Pt;
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy) || 1;
    return [p[0] - (dy / l) * w(i / n) * k, p[1] + (dx / l) * w(i / n) * k];
  });
  return smooth([...side(1), ...side(-1).reverse()]);
}
const curve = (a: Pt, b: Pt, c: Pt, d: Pt, n = 9): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u ** 3 * (a[k] as number) + 3 * u * u * t * (b[k] as number) + 3 * u * t * t * (c[k] as number) + t ** 3 * (d[k] as number)) as unknown as Pt; });
const poly = (pts: readonly Pt[]): string => `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z`;

function hand(p: Pen, x: number, y: number, dir: number, size: number): ReactNode {
  const out: ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const a = dir + (i - 1.5) * 0.42 + (p.r() - 0.5) * 0.15, l = size * (1.5 + (i === 1 || i === 2 ? 0.45 : 0));
    const tip = at(x, y, a, l), mid = at(x, y, a - 0.16, l * 0.6);
    out.push(<g key={i}>{p.form(limb([[x, y], mid, tip], (t) => size * (0.26 - t * 0.12)))}</g>);
  }
  out.push(<g key="t">{p.form(limb([[x, y], at(x, y, dir + 1.35, size * 0.7), at(x, y, dir + 1.0, size * 1.25)], (t) => size * (0.27 - t * 0.12)))}</g>, <g key="p">{p.form(ring(x, y, size * 0.52, size * 0.5, p.r))}</g>);
  return out;
}

const DRAW: Readonly<Record<string, (p: Pen, metal: boolean) => ReactNode>> = {
  arm(p) {
    const e: Pt = [78 + p.r() * 14, 34 + p.r() * 12], w: Pt = [142 + p.r() * 10, 58 + p.r() * 14];
    return <>{p.form(limb(curve([52, 132], [44, 96], [56, 54], e), (t) => 17 - t * 5))}{p.form(limb(curve(e, [98, 24], [122, 38], w), (t) => 12 - t * 4))}{p.form(ring(e[0], e[1], 14, 13, p.r))}{hand(p, w[0] + 4, w[1] + 3, 0.7 + p.r() * 0.3, 17)}</>;
  },
  tendril(p) {
    const k = p.r();
    const pts = curve([44, 134], [20, 40 + k * 30], [122, 6], [128, 70 + k * 10], 14);
    return <>{p.form(limb(pts, (t) => 13 - t * 7.5))}{pts.slice(2, 12).map((q, i) => <g key={i}>{p.line(`M${q[0] - 5} ${q[1] + 1}q5 3.5 10 -1`, 1)}</g>)}{hand(p, 130, 80 + k * 10, 1.1 + k * 0.4, 13)}</>;
  },
  claw(p) {
    const base: Pt = [92 + p.r() * 10, 74];
    return <>{p.form(limb([[74, 140], [78, 108], base], (t) => 24 - t * 5))}{[-0.95, -0.25, 0.5].map((a, i) => { const b = at(base[0], base[1], a - 0.35, 34 + i * 3), c = at(base[0], base[1], a + 0.35, 66 + p.r() * 8); return <g key={i}>{p.form(limb(curve(base, at(base[0], base[1], a - 0.7, 20), b, c), (t) => 11.5 * (1 - t) ** 0.8 + 0.8), i === 1 ? "pale" : "main")}</g>; })}{p.form(ring(base[0], base[1], 19, 17, p.r))}</>;
  },
  maw(p) {
    const [cx, cy] = [102, 72], teeth = 13 + Math.floor(p.r() * 5);
    const row = (R: number, l: number, off: number): ReactNode => Array.from({ length: teeth }, (_, i) => { const a = ((i + off) / teeth) * Math.PI * 2; return <g key={`${R}${i}`}>{p.form(poly([at(cx, cy, a - 0.13, R, 0.86), at(cx, cy, a + 0.13, R, 0.86), at(cx, cy, a, R - l, 0.86)]), "pale")}</g>; });
    return <>{p.form(ring(cx, cy, 58, 52, p.r, 0.04))}{p.form(ring(cx, cy, 45, 39, p.r, 0.02), "deep")}{row(44, 17, 0)}{p.form(ring(cx, cy, 27, 23, p.r, 0.02), "deep")}{row(26, 11, 0.5)}{[0, 1, 2, 3, 4].map((i) => <g key={i}>{p.line(strand([at(cx, cy, i * 1.26 + 0.4, 56, 0.9), at(cx, cy, i * 1.26 + 0.5, 66, 0.9), at(cx, cy, i * 1.26 + 0.75, 74, 0.86)]), 1.6)}</g>)}</>;
  },
  eye(p) {
    const cy = 68, lid = (k: number): Pt[] => [[34, cy + 6], [64, cy - 34 * k], [104, cy - 44 * k], [146, cy - 28 * k], [170, cy + 2]];
    return <>{p.form(smooth([...lid(1.25), [150, cy + 38], [104, cy + 50], [58, cy + 40]]))}{p.form(smooth([[46, cy + 4], [74, cy - 26], [104, cy - 33], [138, cy - 22], [158, cy + 2], [134, cy + 26], [102, cy + 34], [70, cy + 26]]), "pale")}<circle cx={102} cy={cy} r={27} fill={ink("teal")} stroke={ink("ink")} strokeWidth={1.6} />{Array.from({ length: 22 }, (_, i) => { const a = at(102, cy, i * 0.2856, 10), b = at(102, cy, i * 0.2856, 25); return <path key={i} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke={ink("lagoon")} strokeWidth={1.1} />; })}<ellipse cx={102} cy={cy} rx={6.5} ry={21} fill={ink("abyss")} /><path d={`M88 ${cy - 14}q5 -6 12 -6`} stroke={ink("white")} strokeWidth={4} strokeLinecap="round" fill="none" />{[0, 1, 2].map((i) => <g key={i}>{p.line(strand(lid(1.4 + i * 0.13)), 1)}</g>)}</>;
  },
  gland(p) {
    const spots: Pt[] = [[70, 88], [104, 96], [136, 86], [84, 58], [120, 56], [102, 30]];
    return <>{spots.map(([x, y], i) => { const k = 19 + p.r() * 7; return <g key={i}>{p.form(ring(x + (p.r() - 0.5) * 8, y, k, k * 0.95, p.r), i % 3 === 1 ? "pale" : "main")}<path d={`M${x - k * 0.5} ${y - k * 0.3}q${k * 0.2} -${k * 0.36} ${k * 0.55} -${k * 0.4}`} stroke={ink("white")} strokeOpacity={0.75} strokeWidth={3.4} strokeLinecap="round" fill="none" /></g>; })}{p.line("M54 124C66 104 74 108 84 72M150 122C140 108 132 104 122 72", 2)}</>;
  },
  plate(p, metal) {
    return <>{[0, 1, 2].flatMap((row) => Array.from({ length: 4 - (row % 2) }, (_, i) => { const x = 40 + i * 38 + (row % 2) * 19, y = 104 - row * 32, w = 25, h = 29 + p.r() * 4; const d = metal ? poly([[x - w, y - h * 0.5], [x - w * 0.6, y - h], [x + w * 0.7, y - h], [x + w, y - h * 0.55], [x + w * 0.9, y + 10], [x - w * 0.92, y + 11]]) : smooth([[x - w, y - 8], [x - w * 0.55, y - h], [x + w * 0.5, y - h], [x + w, y - 8], [x + w * 0.5, y + 11], [x - w * 0.5, y + 12]]); return <g key={`${row}${i}`}>{p.form(d, (row + i) % 3 === 0 ? "pale" : "main")}{metal ? <><circle cx={x - w * 0.6} cy={y - h * 0.7} r={1.6} fill={ink("ink")} /><circle cx={x + w * 0.62} cy={y - h * 0.7} r={1.6} fill={ink("ink")} /></> : p.line(`M${x - 13} ${y - 8}q13 -11 26 0M${x - 9} ${y - 1}q9 -7 18 0`, 0.9)}</g>; }))}</>;
  },
  spine(p) {
    return <>{p.form(limb(curve([22, 118], [70, 94], [120, 96], [182, 122]), (t) => 13 + Math.sin(t * 3.1) * 8))}{[0, 1, 2, 3, 4, 5].map((i) => { const x = 40 + i * 25, y = 100 - Math.sin((i / 5) * 3.1) * 9, l = 42 + Math.sin(((i + 1) / 7) * 3.1) * 40 + p.r() * 8; return <g key={i}>{p.form(limb(curve([x, y + 6], [x - 3, y - l * 0.4], [x - 9, y - l * 0.7], [x - 25, y - l]), (t) => 7 * (1 - t) ** 0.9 + 0.7), "pale")}</g>; })}</>;
  },
  lung(p) {
    const cx = 102;
    return <>{p.form(smooth([[cx, 16], [cx + 44, 32], [cx + 56, 76], [cx + 34, 118], [cx - 6, 126], [cx - 44, 112], [cx - 58, 70], [cx - 40, 30]]))}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{p.line(`M${cx - 50 + Math.abs(2.5 - i) * 6} ${32 + i * 16}Q${cx} ${50 + i * 16 + p.r() * 6} ${cx + 48 - Math.abs(2.5 - i) * 6} ${30 + i * 16}`, 5, "pale")}{p.line(`M${cx - 50 + Math.abs(2.5 - i) * 6} ${35 + i * 16}Q${cx} ${53 + i * 16} ${cx + 48 - Math.abs(2.5 - i) * 6} ${33 + i * 16}`, 1.1)}</g>)}{p.form(limb([[cx - 4, 18], [cx - 6, 6], [cx + 6, -4]], () => 7.5))}</>;
  },
  sail(p) {
    const foot: Pt = [66, 128], tips = Array.from({ length: 6 }, (_, i) => at(foot[0], foot[1], -1.95 + i * 0.36, 112 + Math.sin(i * 1.1) * 8 + p.r() * 8));
    const edge = tips.flatMap((t, i): Pt[] => { const n = tips[i + 1]; return n === undefined ? [t] : [t, [(t[0] + n[0]) / 2 + (foot[0] - (t[0] + n[0]) / 2) * 0.13, (t[1] + n[1]) / 2 + (foot[1] - (t[1] + n[1]) / 2) * 0.13]]; });
    return <><g opacity={0.88}>{p.form(`M${foot[0]} ${foot[1]}L${edge.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L")}Z`)}</g>{tips.map((t, i) => <g key={i}>{p.form(limb([foot, [(foot[0] + t[0]) / 2 - 3, (foot[1] + t[1]) / 2], t], (k) => 4 * (1 - k) + 1), "pale")}</g>)}{p.form(ring(foot[0], foot[1], 13, 11, p.r))}</>;
  },
  gun(p, metal) {
    const y = 60 + p.r() * 8, two = p.r() < 0.45, long = 84 + p.r() * 16;
    const barrel = (dy: number): ReactNode => <>{p.form(poly([[88, y + dy - 7], [88 + long, y + dy - 6], [88 + long, y + dy + 6], [88, y + dy + 7]]))}{p.form(poly([[82 + long, y + dy - 9], [96 + long, y + dy - 9], [96 + long, y + dy + 9], [82 + long, y + dy + 9]]), "deep")}{p.form(poly([[112, y + dy - 9.5], [126, y + dy - 9.5], [126, y + dy + 9.5], [112, y + dy + 9.5]]))}</>;
    return <>{barrel(two ? -11 : 0)}{two && barrel(13)}{p.form(metal ? poly([[34, 96], [38, 44], [58, 34], [92, 36], [102, 52], [104, 98]]) : ring(68, 68, 36, 34, p.r))}{p.line("M44 52H92M42 70H98", 1.1)}{p.form(smooth([[20, 130], [24, 96], [48, 86], [70, 96], [96, 86], [118, 100], [122, 130]]), "pale", "flesh")}</>;
  },
  battery(p) {
    const tubes = [0, 1].flatMap((row) => [0, 1, 2, 3].map((i): Pt => [56 + i * 31, 44 + row * 32]));
    return <>{p.form(poly([[32, 22], [162, 18], [172, 30], [172, 96], [160, 104], [34, 104], [26, 94], [26, 30]]))}{tubes.map(([x, y], i) => <g key={i}>{p.form(ring(x, y, 12.5, 12.5, p.r, 0.005), "pale")}{p.form(ring(x, y, 8, 8, p.r, 0.005), "deep")}</g>)}{p.form(smooth([[16, 132], [22, 98], [44, 108], [66, 94], [92, 110], [120, 92], [150, 108], [180, 94], [186, 132]]), "pale", "flesh")}</>;
  },
  engine(p, metal) {
    return <>{p.form(limb(curve([30, 74], [56, 40], [90, 48], [116, 70]), (t) => 28 - t * 6))}{[0, 1, 2, 3].map((i) => <g key={i}>{p.form(metal ? poly([[108 + i * 15, 46 - i * 5], [120 + i * 15, 43 - i * 5], [120 + i * 15, 99 + i * 5], [108 + i * 15, 96 + i * 5]]) : ring(116 + i * 15, 71, 8, 26 + i * 5, p.r, 0.02), i % 2 === 0 ? "main" : "pale")}</g>)}{p.form(ring(170, 71, 9, 40, p.r, 0.01), "deep")}{p.line("M44 54q14 14 8 34M66 46q14 18 8 44M88 50q10 16 4 40", 1.3)}</>;
  },
  mast(p) {
    const top: Pt = [104 + p.r() * 8, 8];
    return <>{p.form(limb([[92, 136], [96, 96], [100, 52], top], (t) => 9 * (1 - t) + 1.6), "pale")}{[0, 1, 2].map((i) => { const y = 36 + i * 26, l = 26 + i * 13; return <g key={i}>{p.form(limb([[100 - l, y + 6], [99, y], [100 + l, y + 8]], (t) => 3.4 * (1 - Math.abs(t - 0.5) * 1.5) + 0.8))}{p.line(`M${100 - l} ${y + 6}Q${100 - l * 0.4} ${y - 14} ${top[0]} ${top[1]}Q${100 + l * 0.6} ${y - 10} ${100 + l} ${y + 8}`, 0.9)}<circle cx={100 - l} cy={y + 7} r={3} fill={ink("teal")} /><circle cx={100 + l} cy={y + 9} r={3} fill={ink("teal")} /></g>; })}</>;
  },
  nerve(p) {
    return <>{[0, 1, 2, 3, 4].map((i) => { const y = 34 + i * 20; const pts = curve([12, 76 + (y - 74) * 0.3], [60, y - 10 + p.r() * 16], [120, y + 14 - p.r() * 24], [190, y]); return <g key={i}>{p.form(limb(pts, (t) => 6 - t * 3.4), i % 2 === 0 ? "main" : "pale")}{[3, 5, 7].map((k) => { const q = pts[k] as Pt; return <circle key={k} cx={q[0]} cy={q[1]} r={4.6 - k * 0.3} fill={ink("lamp")} stroke={ink("ink")} strokeWidth={1.2} />; })}</g>; })}{p.form(ring(28, 76, 20, 18, p.r))}</>;
  },
  rib(p) {
    return <>{p.form(ring(100, 88, 62, 34, p.r, 0.02), "deep")}{[0, 1, 2, 3].map((i) => { const x = 44 + i * 34; return <g key={i}>{p.form(limb(curve([x - 14, 126], [x - 26, 66], [x - 4, 18 + p.r() * 6], [x + 26, 26 + p.r() * 6]), (t) => 7.5 - t * 3.6), "pale")}</g>; })}{p.form(limb(curve([18, 128], [70, 118], [130, 120], [184, 128]), () => 9))}</>;
  },
};
const LIKE: Readonly<Record<string, string>> = { hook: "claw", heart: "gland", tendon: "nerve", thorn: "spine", lamp: "eye", container: "battery" };

export const Plate = memo(function Plate(props: { readonly id: string; readonly looks: string; readonly metal: boolean; readonly way?: Way | null; readonly className?: string }) {
  const { id, looks, metal, way = null } = props;
  const key = useId();
  const drawn = useMemo(() => {
    const r = dealt(`plate/${id}`);
    let n = 0;
    const [main, pale, deep] = metal ? [ink("gun"), ink("sheen"), ink("steel")] : [ink("flesh"), ink("chalk"), ink("wine")];
    const p: Pen = {
      r,
      form(d, tone = "main", k) {
        const clip = `${key}${n++}`, fill = k === "flesh" ? ink("flesh") : tone === "main" ? main : tone === "pale" ? pale : deep;
        return <><clipPath id={clip}><path d={d} /></clipPath><path d={d} fill={fill} /><g clipPath={`url(#${clip})`}><path d={d} fill={k === "flesh" ? ink("rose") : tone === "deep" ? ink("abyss") : metal ? ink("steel") : ink("rose")} transform="translate(5 8)" opacity={0.42} /><path d={d} fill={`url(#${key}h)`} transform="translate(8 13)" /></g><path d={d} fill="none" stroke={ink("ink")} strokeWidth={1.5} strokeLinejoin="round" /></>;
      },
      line: (d, w = 1.4, tone = "ink") => <path d={d} fill="none" stroke={tone === "ink" ? ink("ink") : pale} strokeWidth={w} strokeLinecap="round" />,
    };
    const what = (DRAW[looks] ?? DRAW[LIKE[looks] ?? "gland"] ?? DRAW["gland"])!(p, metal);
    const y = (x: number): number => 132 + Math.sin(x / 26 + r() * 2) * 2.5;
    const hide: Pt[] = [[-10, 170], ...[-10, 20, 60, 100, 140, 180, 210].map((x): Pt => [x, y(x)]), [210, 170]];
    return { what, hide: smooth(hide), cords: metal ? [tendon([28, 140], [56 + r() * 20, 88], 7, 0.12), tendon([172, 140], [140 + r() * 14, 96], 6, 0.1)] : [] };
  }, [id, looks, metal, key]);
  return (
    <svg className={`hb-plate ${props.className ?? ""}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><pattern id={`${key}h`} width={3.4} height={3.4} patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H3.4" stroke={ink("ink")} strokeWidth={0.9} opacity={0.5} /></pattern></defs>
      {drawn.what}
      <path d={drawn.hide} fill={ink("rose")} stroke={ink("ink")} strokeWidth={1.5} />
      <path d={drawn.hide} fill={`url(#${key}h)`} transform="translate(0 7)" />
      {drawn.cords.map((c, i) => <path key={i} d={c} fill={ink("flesh")} stroke={ink("ink")} strokeWidth={1.2} />)}
      {way === "own" && <g fill={ink("rose")} stroke={ink("ink")} strokeWidth={1.2}>{[[22, 128, 9], [38, 134, 6], [176, 128, 10], [160, 135, 6], [188, 138, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>}
      {way === "metal" && <g fill={ink("gun")} stroke={ink("ink")} strokeWidth={1.2}><path d="M10 124L34 118L46 130L42 146H8Z" /><path d="M150 132L160 120H188L194 130V148H152Z" /><circle cx={20} cy={130} r={1.8} fill={ink("sheen")} /><circle cx={180} cy={130} r={1.8} fill={ink("sheen")} /></g>}
    </svg>
  );
});
