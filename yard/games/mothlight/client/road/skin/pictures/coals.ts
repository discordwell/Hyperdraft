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
  if (r > 60) return large(p, [x, y], r, heat, rim, top, sides);
  const w = (k: number): string => f(Math.max(0.8, r * k)), glow = heat > 0.8 ? FLAME.glow : heat > 0.5 ? FLAME.edge : FLAME.ember;
  return `${sides}<path d="${line(top, true)}" fill="${p.lin([[0, "#6a6074"], [0.5, "#463c4c"], [1, "#2b212c"]])}"/>` +
    `<path d="${edges}${split}" stroke="#0c070d" stroke-width="${w(0.1)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
    (heat < 0.3 ? "" : `<path d="${split}${heat > 0.62 ? edges : ""}" stroke="${FLAME.ember}" stroke-width="${w(0.065)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${split}" stroke="${glow}" stroke-width="${w(0.03)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`) +
    `<path d="${line(top, true)}" stroke="#a79cae" stroke-opacity=".3" stroke-width="${w(0.025)}" fill="none" stroke-linejoin="round"/>` +
    `<path d="${hot}" stroke="${glow}" stroke-opacity="${f(0.3 + heat * 0.7)}" stroke-width="${w(0.055)}" stroke-linecap="round" fill="none"/>`;
}

/** One so near that its bark is seen: it has split into plates, with the fire between them, and each plate is checked across. */
function large(p: Paint, [x, y]: P, r: number, heat: number, rim: readonly P[], top: readonly P[], sides: string): string {
  const n = top.length, w = (k: number): string => f(r * k), way = (a: P, b: P, k: number, off = 0): P => [a[0] + (b[0] - a[0]) * k + p.between(-off, off) * r, a[1] + (b[1] - a[1]) * k + p.between(-off, off) * r * 0.7];
  const heart: P = [x + p.between(-0.14, 0.14) * r, y + p.between(-0.3, -0.12) * r], from = Math.floor(p.between(0, n)), cuts = [0, 2, n - 3 + Math.round(p.roll())].map((k) => (from + k) % n);
  // Three splits from its heart to its edge, each a little crooked: they part the plates.
  const splits = cuts.map((k): P[] => [heart, way(heart, top[k]!, 0.35, 0.05), way(heart, top[k]!, 0.7, 0.05), top[k]!]);
  let plates = "", checks = "", grain = "", hot = splits.map((s) => line(s)).join("");
  cuts.forEach((k, i) => {
    const next = cuts[(i + 1) % cuts.length]!, edge: P[] = [];
    for (let j = k; ; j = (j + 1) % n) { edge.push(top[j]!); if (j === next) break; }
    const around: P[] = [...splits[i]!, ...edge.slice(1), ...[...splits[(i + 1) % cuts.length]!].slice(1, 3).reverse()], q: P = [around.reduce((a, b) => a + b[0], 0) / around.length, around.reduce((a, b) => a + b[1], 0) / around.length];
    const tone = (heat > 0.5 ? [["#6d5c66", "#34232a"], ["#4e4049", "#25181e"], ["#85747c", "#40303a"]] : [["#7b7086", "#3d3342"], ["#5f5468", "#2e2532"], ["#92889b", "#4a3f4e"]])[(i + from) % 3]!;
    plates += `<path d="${line(around.map((b) => way(q, b, 0.955)), true)}" fill="${p.lin([[0, tone[0]!], [1, tone[1]!]])}"/>`;
    grain += line([...around.slice(0, 4)].map((b) => way(q, b, 0.9)));
    // Its checks run in from the split, and most have no fire left in them.
    for (let c = 0; c < 4; c++) {
      const s = splits[c % 2 === 0 ? i : (i + 1) % cuts.length]!, a = way(s[1 + (c >> 1)]!, s[2 + (c >> 1)]!, p.between(0.1, 0.8)), d = line([a, way(a, q, p.between(0.35, 0.6), 0.04), way(a, q, p.between(0.75, 1), 0.07)]);
      if (p.roll() < heat * 0.22) hot += d; else checks += d;
    }
  });
  const edges = top.map((q, i) => line([q, way(q, rim[i]!, 0.45, 0.03), way(q, rim[i]!, 0.84)])).join(""), foot = line(rim.filter((q) => q[1] > y - r * 0.1).sort((a, b) => a[0] - b[0]));
  let ash = "";
  for (let i = 0; i < 16; i++) { const at = way(heart, top[i % n]!, p.between(0.15, 0.95), 0.08); ash += `<circle cx="${f(at[0])}" cy="${f(at[1])}" r="${f(r * p.between(0.008, 0.024))}"/>`; }
  const fire = (d: string, k: number) => (heat < 0.25 ? `<path d="${d}" stroke="#0c060b" stroke-width="${w(0.07 * k)}"/><path d="${d}" stroke="#7a2220" stroke-width="${w(0.022 * k)}"/>` : `<path d="${d}" stroke="#2a0c10" stroke-width="${w(0.088 * k)}"/><path d="${d}" stroke="#a32a1e" stroke-width="${w(0.056 * k)}"/><path d="${d}" stroke="#ee6a2c" stroke-width="${w(0.032 * k)}"/><path d="${d}" stroke="${heat > 0.7 ? FLAME.glow : FLAME.edge}" stroke-width="${w(0.013 * k)}" stroke-opacity="${f(heat)}"/>`);
  return `${sides}<path d="${line(rim, true)}" fill="${p.lin([[0.4, "#ff6a2a", 0], [1, "#ff7a2e", 0.62 * heat]])}"/><path d="${line(top, true)}" fill="#0f080d"/>${plates}<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${checks}" stroke="#140c13" stroke-width="${w(0.034)}"/><path d="${checks}" stroke="#d4c8d8" stroke-opacity=".25" stroke-width="${w(0.01)}" transform="translate(${w(0.014)} ${w(0.022)})"/><path d="${edges}" stroke="#0c060b" stroke-width="${w(0.06)}"/>${heat < 0.4 ? "" : fire(edges, 0.6)}${fire(hot, 1)}<path d="${line(top, true)}" stroke="#b9aebf" stroke-opacity=".5" stroke-width="${w(0.014)}"/><path d="${foot}" stroke="${FLAME.ember}" stroke-width="${w(0.05)}"/><path d="${foot}" stroke="${heat > 0.6 ? FLAME.glow : FLAME.edge}" stroke-width="${w(0.018)}"/></g><path d="${line(top, true)}" fill="${p.lin([[0, "#9fb3c8", 0.16], [0.4, "#9fb3c8", 0], [0.5, "#ff8a3a", 0], [1, "#ff8a3a", 0.36 * heat]])}"/><g fill="#d9cfdc" opacity=".55">${ash}</g>`;
}
