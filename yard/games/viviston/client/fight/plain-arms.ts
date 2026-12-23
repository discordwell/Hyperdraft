// Her arms drawn plainly, for a window that has no WebGL: a soft tapering limb and a hand of tapering fingers, each laid
// down from dark to light, so that it is round. The painted ones are in ../../ship-painted/arms.ts, behind the same call.

import type { Arms, Reach, Spot } from "./arms-types.ts";

type Tone = { readonly edge: string; readonly low: string; readonly mid: string; readonly high: string };
const SKIN: Tone = { edge: "#2b1420", low: "#8b5a66", mid: "#d3aaa4", high: "#fbeade" };
const CLOTH: Tone = { edge: "#1d0f08", low: "#5d3320", mid: "#a8683f", high: "#d99a68" };
const METAL: Tone = { edge: "#05070a", low: "#1d232b", mid: "#4a5562", high: "#b9cbdc" };
const mix = (a: string, b: string, t: number): string => {
  const p = (s: string, i: number): number => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)).join(",")})`;
};
const at = (p: readonly Spot[], t: number): Spot => {
  const [a, b, c, d] = p as [Spot, Spot, Spot, Spot], u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] as const;
  return { x: a.x * w[0] + b.x * w[1] + c.x * w[2] + d.x * w[3], y: a.y * w[0] + b.y * w[1] + c.y * w[2] + d.y * w[3] };
};
/** A tapering limb along a curve: `wide` gives half its width at t. */
function limb(g: CanvasRenderingContext2D, p: readonly Spot[], wide: (t: number) => number, tone: Tone, steps: number): void {
  const mid: Spot[] = Array.from({ length: steps + 1 }, (_, i) => at(p, i / steps));
  for (const [shrink, dx, dy, colour] of [[1.22, 0, 0, tone.edge], [1, 0, 0, tone.low], [0.78, -0.12, -0.16, tone.mid], [0.3, -0.34, -0.36, tone.high]] as const) {
    g.fillStyle = colour;
    g.beginPath();
    const side = (s: 1 | -1, i: number): [number, number] => {
      const m = mid[i]!, a = mid[Math.max(0, i - 1)]!, b = mid[Math.min(steps, i + 1)]!, l = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = wide(i / steps);
      return [m.x + dx * w + (s * shrink * w * -(b.y - a.y)) / l, m.y + dy * w + (s * shrink * w * (b.x - a.x)) / l];
    };
    for (let i = 0; i <= steps; i++) g.lineTo(...side(1, i));
    for (let i = steps; i >= 0; i--) g.lineTo(...side(-1, i));
    g.fill();
    const end = mid[steps]!, w = wide(1) * shrink;
    g.beginPath(); g.arc(end.x + dx * w, end.y + dy * w, w, 0, 7); g.fill();
  }
}

export function plainArms(canvas: HTMLCanvasElement): Arms {
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  let dpr = 1;
  return {
    size(w, h, d) { dpr = d; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); },
    dispose() { canvas.width = 0; },
    draw(arms, now, calm) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      for (const a of arms) one(g, a, calm ? 0 : now);
    },
  };
}
function one(g: CanvasRenderingContext2D, a: Reach, now: number): void {
  const base = a.metal ? METAL : SKIN, pale = 0.55 * a.tired;
  const tone: Tone = a.metal ? base : { edge: base.edge, low: mix(base.low, "#8c8a90", pale), mid: mix(base.mid, "#c9c8c8", pale), high: mix(base.high, "#ffffff", Math.max(pale, a.lit * 0.6)) };
  const s = a.size, shake = a.tremble * s * 0.07, palm = { x: a.palm.x + shake * Math.sin(now * 47 + a.root.x), y: a.palm.y + shake * Math.cos(now * 53) };
  const dx = palm.x - a.root.x, dy = palm.y - a.root.y, far = Math.hypot(dx, dy) || 1, up = dy < 0, sway = Math.sin(now * 1.3 + a.root.x * 0.02) * s * 0.7;
  const bend = Math.min(far * 0.42, s * 7) * (dx >= 0 ? 1 : -1);
  const curve: readonly Spot[] = [a.root, { x: a.root.x - bend * 0.35 + sway, y: a.root.y + (up ? -1 : 1) * far * 0.4 }, { x: palm.x - bend * 0.3 - sway, y: palm.y + (up ? 1 : -1) * far * 0.3 }, palm];
  const thin = 1 - 0.25 * a.tired;
  g.save();
  g.globalAlpha = 1 - 0.35 * a.limp;
  limb(g, curve, (t) => s * thin * (0.66 - 0.4 * t + 0.13 * Math.sin(t * 9 + 0.6) * (1 - t) + 0.16 * Math.max(0, t - 0.85) / 0.15), tone, 34);
  // Somebody aboard who reaches in has a sleeve down to the wrist.
  if (a.arm === "sleeve") limb(g, curve, (t) => (t > 0.88 ? 0 : s * (0.78 - 0.36 * t + 0.03 * Math.sin(t * 60))), CLOTH, 34);
  const near = at(curve, 0.93), face = Math.atan2(palm.y - near.y, palm.x - near.x);
  // fingers: they go round what is held, or hang open
  const aim = a.on === null ? face : Math.atan2(a.on.y - palm.y, a.on.x - palm.x);
  for (let i = 0; i < 5; i++) {
    const thumb = i === 0, k = thumb ? -1.25 : -0.62 + (i - 1) * 0.42, wave = Math.sin(now * 1.9 + i * 0.8 + a.root.x) * 0.07 * (1 - a.shut), turn = aim + k * (1 - 0.15 * a.shut) + wave, long = s * (thumb ? 1.15 : [0, 1.5, 1.75, 1.65, 1.3][i]!) * (1 + 0.12 * a.shut), curl = (thumb ? 0.9 : k > 0 ? -1 : 1) * (0.25 + 0.95 * a.shut) * (thumb ? 1 : 0.55);
    const from = { x: palm.x + Math.cos(turn) * s * 0.55, y: palm.y + Math.sin(turn) * s * 0.55 }, knee = { x: from.x + Math.cos(turn) * long * 0.5, y: from.y + Math.sin(turn) * long * 0.5 }, tip = { x: knee.x + Math.cos(turn + curl) * long * 0.62, y: knee.y + Math.sin(turn + curl) * long * 0.62 };
    limb(g, [from, { x: from.x + (knee.x - from.x) * 0.7, y: from.y + (knee.y - from.y) * 0.7 }, { x: knee.x + (tip.x - knee.x) * 0.2, y: knee.y + (tip.y - knee.y) * 0.2 }, tip], (t) => s * (thumb ? 0.25 : 0.21) * (1 - 0.6 * t + 0.14 * Math.sin(t * Math.PI * 2 + 0.4)), tone, 9);
  }
  // the palm
  g.translate(palm.x, palm.y); g.rotate(face);
  for (const [r, c] of [[1.1, tone.edge], [1, tone.low], [0.9, tone.mid]] as const) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, s * r * 0.95, s * r * 0.82, 0, 0, 7); g.fill(); }
  g.rotate(-face);
  const shine = g.createRadialGradient(-s * 0.3, -s * 0.35, 0, -s * 0.2, -s * 0.2, s * 0.9); shine.addColorStop(0, tone.high); shine.addColorStop(1, "rgba(255,255,255,0)");
  g.globalAlpha *= 0.75; g.fillStyle = shine; g.beginPath(); g.ellipse(0, 0, s * 0.8, s * 0.7, face, 0, 7); g.fill();
  g.restore();
}
