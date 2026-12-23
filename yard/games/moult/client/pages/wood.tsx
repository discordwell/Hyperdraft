// The ground of the first act's map: Hanger Wood on burnished gold, in the hand of the fights' own wood
// (pictures/ground/hanger-wood). One great beech stands in the middle, as high as the page, on the hill it holds together
// with its roots; its boughs are the roads (tree.tsx). The other trees stand behind it, paler for being farther off.

import type { ReactNode } from "react";
import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import type { Curve, Point } from "./tree.tsx";
import { BARK, FURROW, GREEN, at, f } from "./tree.tsx";

const GOLD = MANNER.book.fillet.gold, LIT = MANNER.book.fillet.lit, TURF = "#53704a", CHALK = "#e9ddc6", MOSS = "#7d9150";
const rolls = (seed: string): (() => number) => {
  let n = 0;
  return () => (hashId(`${seed}:${n++}`) % 1000) / 1000;
};
const mix = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(Number.parseInt(a.slice(i, i + 2), 16) * (1 - k) + Number.parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;

/** A limb along a curve, so many wide at `t` of its way: its outline, `less` narrower all round. */
type Limb = { readonly on: Curve; readonly wide: (t: number) => number };
function body({ on, wide }: Limb, less: number): string {
  const n = 28, side = (s: 1 | -1): Point[] => Array.from({ length: n + 1 }, (_, i) => {
    const p = at(on, i / n), turn = (p.turn * Math.PI) / 180, r = Math.max(0, wide(i / n) / 2 - less) * s;
    return { x: p.x - Math.sin(turn) * r, y: p.y + Math.cos(turn) * r };
  });
  return `${[...side(1), ...side(-1).reverse()].map((p, i) => `${i === 0 ? "M" : "L"}${f(p.x)} ${f(p.y)}`).join("")}Z`;
}
const limb = (points: readonly number[], from: number, to: number, power = 1): Limb => {
  const [ax, ay, bx, by, cx, cy, dx, dy] = points as readonly [number, number, number, number, number, number, number, number];
  return { on: [{ x: ax, y: ay }, { x: bx, y: by }, { x: cx, y: cy }, { x: dx, y: dy }], wide: (t) => to + (from - to) * (1 - t) ** power };
};

/** Limbs that are one tree: one line round all of them, gold along the inside of it, and bark. */
function Tree(props: { readonly limbs: readonly Limb[]; readonly line: string; readonly bark: string; readonly gold?: string; readonly thick: number }) {
  const { limbs, line, bark, gold, thick } = props, all = (less: number): string => limbs.map((l) => body(l, less)).join("");
  return <><path d={all(-thick)} fill={line} />{gold !== undefined && <path d={all(0)} fill={gold} />}<path d={all(gold === undefined ? 0 : thick * 0.95)} fill={bark} /></>;
}

/** The furrows of the bark along a limb: short strokes that thin out at both ends, leaning with it. */
function furrows(l: Limb, n: number, seed: string, long: number): string {
  const roll = rolls(seed);
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.2 + roll() * 0.6) / n, p = at(l.on, t), turn = (p.turn * Math.PI) / 180, off = (roll() - 0.5) * (l.wide(t) - 16), half = (long * (0.6 + roll() * 0.8)) / 2, w = 1.5 + roll() * 1.3, bend = (roll() - 0.5) * 9;
    const go = (a: number, b: number): string => `${f(p.x + Math.cos(turn) * a - Math.sin(turn) * (off + b))} ${f(p.y + Math.sin(turn) * a + Math.cos(turn) * (off + b))}`;
    return `M${go(-half, bend)}Q${go(0, -w - bend / 2)} ${go(half, bend)}Q${go(0, w - bend / 2)} ${go(-half, bend)}Z`;
  }).join("");
}

/** A beech leaf as the wood's painter has them, large and hanging: its stalk at 0, its tip down. */
const Leaf = (props: { readonly x: number; readonly y: number; readonly turn: number; readonly k: number }): ReactNode => (
  <g transform={`translate(${f(props.x)} ${f(props.y)}) rotate(${props.turn}) scale(${props.k})`} strokeLinejoin="round" strokeLinecap="round">
    <path d="M0 -13C1 -8 0 -4 0 2" fill="none" stroke={INK.iron} strokeWidth={3.4} />
    <path d="M0 1C6 -4 14 -1 15 6C22 8 22 16 19 21C23 27 19 34 15 37C15 45 8 50 1 62C-5 51 -13 46 -14 38C-20 34 -22 27 -18 21C-22 15 -20 8 -14 6C-13 -1 -6 -4 0 1Z" fill="#6f8a4c" stroke={INK.iron} strokeWidth={2.8} />
    <path d="M0 4V52M0 16L-12 9M0 16L12 9M0 28L-14 22M0 28L14 22M0 40L-10 35M0 40L10 35" fill="none" stroke={INK.iron} strokeWidth={1.7} />
  </g>
);
const SPRIG = "M0 0C-2 -6 -2 -11 0 -15C2 -11 2 -6 0 0ZM-2 0C-4 -6 -8 -8 -13 -7C-11 -2 -7 1 -2 0ZM2 0C4 -6 8 -8 13 -7C11 -2 7 1 2 0Z";

export function Wood({ w, h, lying }: { readonly w: number; readonly h: number; readonly lying: boolean }) {
  const mid = w / 2, hill = (x: number): number => h - (lying ? 66 : 92) - 26 * Math.cos(((x - mid) / w) * 5.4) - 7 * Math.sin(x / 71), foot = (x: number): number => hill(x) + 20, roll = rolls("hanger");
  const behind = (lying ? [0.05, 0.16, 0.29, 0.43, 0.56, 0.7, 0.83, 0.95] : [0.045, 0.165, 0.3, 0.7, 0.83, 0.955]).map((k, i) => {
    const x = w * k, y = foot(x), wide = [34, 44, 30, 32, 46, 36, 42, 33][i]!, lean = (roll() - 0.5) * 34, up = h * (0.3 + roll() * 0.26), side = i % 2 === 0 ? 1 : -1;
    return [
      limb([x, y + 6, x - lean * 0.4, y * 0.7, x + lean, y * 0.35, x + lean * 0.8, -30], wide * 1.7, wide * 0.66, 7),
      ...[-1, 1].map((s) => limb([x + s * wide * 0.2, y - 16, x + s * wide * 0.6, y, x + s * wide * 1.1, y + 2, x + s * wide * (1.7 + roll() * 0.5), y + 13], wide * 0.6, 3)),
      limb([x + lean * 0.7, up, x + side * 34, up - 38, x + side * 60, up - 40, x + side * 92, up - 82], wide * 0.44, 4),
    ];
  });
  const far = { bark: mix(BARK, GOLD, 0.52), line: mix(INK.iron, GOLD, 0.42) };
  const base = h - 74, trunk = limb([mid, base + 16, mid - 16, h * 0.66, mid + 20, h * 0.42, mid, 150], 168, 62, 3.2);
  const roots = [[-250, -20, 46], [-168, 30, 42], [-84, 46, 38], [6, 50, 34], [98, 44, 40], [182, 26, 42], [262, -14, 46]].map(([to, down, wide], i) => limb([mid + to! * 0.16, base - 34, mid + to! * 0.34, base + 14, mid + to! * 0.66, base + down! * 0.2 - 4, mid + to!, base + down!], wide!, 3 + (i % 2)));
  const crown = [
    limb([mid - 10, 196, mid - 90, 120, mid - 210, 150, mid - 330, 62], 44, 12), limb([mid - 226, 122, mid - 300, 116, mid - 370, 150, mid - 452, 118], 20, 4), limb([mid - 330, 64, mid - 372, 34, mid - 410, 34, mid - 452, -8], 13, 5),
    limb([mid + 10, 196, mid + 90, 116, mid + 210, 156, mid + 344, 92], 44, 13), limb([mid + 340, 94, mid + 392, 70, mid + 420, 40, mid + 470, 34], 13, 4), limb([mid + 262, 122, mid + 330, 148, mid + 400, 140, mid + 470, 168], 17, 4),
  ];
  const turf = `M-9 ${h + 9}${Array.from({ length: 41 }, (_, i) => `L${f((w * i) / 40 + (i === 0 ? -9 : i === 40 ? 9 : 0))} ${f(hill((w * i) / 40))}`).join("")}V${h + 9}Z`;
  const seam = (x: number, y: number, k: number, turn: number): ReactNode => (
    <g key={x} transform={`translate(${f(x)} ${f(y)}) rotate(${turn}) scale(${k})`} strokeLinejoin="round"><path d="M-104 14C-70 -8 -30 -13 6 -9C46 -6 78 2 112 20C86 18 78 27 58 22C40 32 22 22 4 27C-14 18 -34 27 -50 19C-70 24 -84 13 -104 14Z" fill={CHALK} /><path d="M-112 15C-72 -13 -30 -18 8 -14C48 -11 82 -2 120 20" fill="none" stroke={GOLD} strokeWidth={3.4} strokeLinecap="round" /><path d="M-52 -9L-47 3L-43 -10ZM-8 -13L-2 1L2 -13ZM44 -8L47 4L53 -6Z" fill={TURF} /></g>
  );
  const sprigs = Array.from({ length: lying ? 13 : 19 }, (_, i) => { const x = (w * (i + 0.5)) / (lying ? 13 : 19), y = hill(x) + 30 + (i % 3) * 21; return `translate(${f(x)} ${f(Math.min(h - 27, y))})`; });
  return (
    <>
      {behind.map((limbs, i) => <g key={i}><Tree limbs={limbs} {...far} thick={2} /><path d={furrows(limbs[0]!, 9, `far${i}`, 46)} fill={far.line} opacity={0.6} /></g>)}
      <path d={turf} fill={TURF} stroke={INK.iron} strokeWidth={4} />
      {(lying ? [[0.2, 34, 0.8, 4], [0.74, 38, 0.8, -3]] : [[0.13, 50, 0.92, 5], [0.86, 46, 0.96, -5]]).map(([k, down, size, turn]) => seam(w * k!, hill(w * k!) + down!, size!, turn!))}
      {sprigs.map((t) => <path key={t} d={SPRIG} transform={t} fill={GOLD} />)}
      {!lying && (
        <g className="m-rises">
          <Tree limbs={[trunk, ...roots, ...crown]} line={INK.iron} bark={BARK} gold={mix(GOLD, LIT, 0.3)} thick={3} />
          <path d={furrows(trunk, 44, "bark", 74) + crown.map((l, i) => furrows(l, i % 3 === 0 ? 7 : 3, `crown${i}`, 40)).join("") + roots.map((l, i) => furrows(l, 3, `root${i}`, 44)).join("")} fill={FURROW} />
          <Moss at={trunk} />
          {[[-452, 118, 14, 0.8], [-392, 131, -8, 0.95], [-300, 96, 10, 0.9], [-430, 14, 20, 0.85], [-250, 128, -12, 0.8], [402, 141, 10, 0.9], [466, 168, -14, 0.8], [468, 34, 8, 0.85], [400, 58, -10, 0.8]].map(([x, y, turn, k]) => <Leaf key={x} x={mid + x!} y={y! + 12} turn={turn!} k={k!} />)}
        </g>
      )}
    </>
  );
}

/** Moss on the side of the trunk the rain comes from, thickest at its foot. */
function Moss({ at: l }: { readonly at: Limb }) {
  const roll = rolls("moss");
  const tufts = Array.from({ length: 19 }, (_, i) => {
    const t = 0.02 + 0.33 * (i / 19) ** 1.6, p = at(l.on, t), r = l.wide(t) / 2;
    return { x: p.x - r + 7 + roll() ** 2 * r * 0.75 * (1 - t), y: p.y + (roll() - 0.5) * 10, k: 1.15 - t };
  });
  return <g fill={MOSS} stroke={GREEN} strokeWidth={1.6} strokeLinejoin="round">{tufts.map((p, i) => <path key={i} transform={`translate(${f(p.x)} ${f(p.y)}) scale(${p.k.toFixed(2)})`} d="M-10 5C-12 -2 -7 -6 -4 -4C-3 -10 4 -10 5 -4C10 -6 13 0 10 5C5 8 -5 8 -10 5Z" />)}</g>;
}
