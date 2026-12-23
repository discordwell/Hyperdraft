// Burnt wood that is still hot: broken lumps of it, grey with ash on top where they have cooled, red along their cracks.

import type { P, Paint } from "./kit.ts";
import { FLAME, f, line } from "./kit.ts";

/** One lump, `r` from its middle to its corners. `heat`, 0 to 1: how much of it still glows. */
export function coal(p: Paint, x: number, y: number, r: number, heat: number): string {
  const n = 7, turn = p.between(0, 6.28), long = p.between(0.96, 1.3), lie = p.between(-0.35, 0.35), [c, s] = [Math.cos(lie), Math.sin(lie)];
  const at = (a: number, k: number, up: number): P => { const u = Math.cos(a) * k * long, v = Math.sin(a) * k * 0.74; return [x + (u * c - v * s) * r, y + (u * s + v * c - up) * r]; };
  const rim: P[] = [], top: P[] = [];
  for (let i = 0; i < n; i++) { const a = turn + ((i + p.between(-0.24, 0.24)) / n) * Math.PI * 2, k = p.between(0.88, 1.08); rim.push(at(a, k, 0)); top.push(at(a + p.between(-0.1, 0.1), k * p.between(0.52, 0.68), 0.2)); }
  // Its sides, each as it is turned: up and to the left it has the ash and the night on it, below the red.
  let sides = "", edges = "", hot = "";
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, my = (rim[i]![1] + rim[j]![1]) / 2 - y, k = Math.max(0, Math.min(1, 0.5 + my / r / 1.3));
    sides += `<path d="${line([rim[i]!, rim[j]!, top[j]!, top[i]!], true)}" fill="${k < 0.36 ? "#40364a" : k < 0.62 ? "#1f1620" : heat > 0.45 ? "#3a1518" : "#170f18"}"/>`;
    edges += line([top[i]!, rim[i]!]);
    if (k > 0.5) hot += line([rim[i]!, rim[j]!]);
  }
  const mid: P = [top.reduce((a, q) => a + q[0], 0) / n + p.between(-0.1, 0.1) * r, top.reduce((a, q) => a + q[1], 0) / n], from = Math.floor(p.between(0, n)), split = line([top[from]!, mid, top[(from + 3 + Math.round(p.roll())) % n]!]) + (r > 20 ? line([mid, top[(from + 5) % n]!]) : "");
  const w = (k: number): string => f(Math.max(0.8, r * k)), glow = heat > 0.8 ? FLAME.glow : heat > 0.5 ? FLAME.edge : FLAME.ember;
  return `${sides}<path d="${line(top, true)}" fill="${p.lin([[0, "#6a6074"], [0.5, "#463c4c"], [1, "#2b212c"]])}"/>` +
    `<path d="${edges}${split}" stroke="#0c070d" stroke-width="${w(0.1)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
    (heat < 0.3 ? "" : `<path d="${split}${heat > 0.62 ? edges : ""}" stroke="${FLAME.ember}" stroke-width="${w(0.065)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${split}" stroke="${glow}" stroke-width="${w(0.03)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`) +
    `<path d="${line(top, true)}" stroke="#a79cae" stroke-opacity=".3" stroke-width="${w(0.025)}" fill="none" stroke-linejoin="round"/>` +
    `<path d="${hot}" stroke="${glow}" stroke-opacity="${f(0.3 + heat * 0.7)}" stroke-width="${w(0.055)}" stroke-linecap="round" fill="none"/>`;
}
