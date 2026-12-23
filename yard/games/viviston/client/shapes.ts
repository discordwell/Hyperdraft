// The outlines everything is drawn in. Hers are smooth and never quite the same twice; the Orders' are ruled with a
// straight edge. Each is made from a name, so a thing has the same outline wherever it is met.

export type Pt = readonly [number, number];

export function seedOf(name: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}
/** Numbers from 0 to 1, the same ones each time for a name. */
export function dealt(name: string): () => number {
  let a = seedOf(name) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number): string => (Math.round(n * 10) / 10).toString();

/** A smooth closed line through points. */
export function smooth(pts: readonly Pt[], tight = 6): string {
  const n = pts.length;
  const p = (i: number): Pt => pts[((i % n) + n) % n] as Pt;
  let d = `M${f(p(0)[0])} ${f(p(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / tight)} ${f(b[1] + (c[1] - a[1]) / tight)} ${f(c[0] - (e[0] - b[0]) / tight)} ${f(c[1] - (e[1] - b[1]) / tight)} ${f(c[0])} ${f(c[1])}`;
  }
  return `${d}Z`;
}

/** A smooth open line through points. */
export function strand(pts: readonly Pt[], tight = 6): string {
  const last = pts.length - 1;
  const p = (i: number): Pt => pts[Math.max(0, Math.min(last, i))] as Pt;
  let d = `M${f(p(0)[0])} ${f(p(0)[1])}`;
  for (let i = 0; i < last; i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / tight)} ${f(b[1] + (c[1] - a[1]) / tight)} ${f(c[0] - (e[0] - b[0]) / tight)} ${f(c[1] - (e[1] - b[1]) / tight)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}

/** A plane with even corners: round ones, or cut off straight. */
export function plane(w: number, h: number, corner: number, cut: boolean): string {
  const [a, b, c, e] = [1, w - 1, h - 1, corner], arc = (x: number, y: number): string => (cut ? `L${f(x)} ${f(y)}` : `A${f(e)} ${f(e)} 0 0 1 ${f(x)} ${f(y)}`);
  return `M${f(a + e)} 1H${f(b - e)}${arc(b, 1 + e)}V${f(c - e)}${arc(b - e, c)}H${f(a + e)}${arc(a, c - e)}V${f(1 + e)}${arc(a + e, 1)}Z`;
}

/** A cargo tag: square paper with one corner folded and a hole for the wire. */
export function tagged(w: number, h: number): string {
  const c = Math.min(w, h) * 0.11;
  return `M${f(c)} 1L${f(w - c)} 1L${f(w - 1)} ${f(c)}L${f(w - 1)} ${f(h - 3)}Q${f(w - 1)} ${f(h - 1)} ${f(w - 3)} ${f(h - 1)}L3 ${f(h - 1)}Q1 ${f(h - 1)} 1 ${f(h - 3)}L1 ${f(c)}Z`;
}

/** A tendon from one place to another: it sags, and thickens where it holds on. Closed, to be filled. */
export function tendon(a: Pt, b: Pt, thick = 5, sag = 0.18): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy) || 1;
  const n = 8;
  const mid: Pt[] = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const s = Math.sin(t * Math.PI) * len * sag;
    const sway = Math.sin(t * Math.PI * 2) * len * 0.05;
    return [a[0] + dx * t + (Math.abs(dy) > Math.abs(dx) ? s * Math.sign(dx || 1) * 0.6 : sway), a[1] + dy * t + (Math.abs(dx) >= Math.abs(dy) ? s : sway)];
  });
  const side = (k: 1 | -1): Pt[] => mid.map((p, i) => {
    const q = mid[Math.min(n, i + 1)] as Pt;
    const o = mid[Math.max(0, i - 1)] as Pt;
    const [tx, ty] = [q[0] - o[0], q[1] - o[1]];
    const tl = Math.hypot(tx, ty) || 1;
    const t = i / n;
    const w = thick * (0.32 + 0.9 * Math.abs(t - 0.5) ** 1.6 * 2.4) * k;
    return [p[0] - (ty / tl) * w, p[1] + (tx / tl) * w];
  });
  return smooth([...side(1), ...side(-1).reverse()]);
}
