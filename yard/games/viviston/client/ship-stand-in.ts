// A plain stand-in for `ship/index.ts`, with the same calls: she is drawn flat, on a 2D canvas, with soft shading.
// It goes when the real one works.

import type { Pt } from "./shapes.ts";
import { dealt, smooth, strand } from "./shapes.ts";
import { PAINTS } from "./theme.ts";

export type Origin = "cargo" | "grown" | "taken";
export type Part = {
  readonly id: string;
  readonly kind: string;
  readonly at?: number;
  readonly around?: number;
  readonly size?: number;
  readonly level?: number;
  readonly origin?: Origin;
  readonly hurt?: number;
  readonly lit?: number;
};
export type ViewArgs = { readonly from?: "side" | "bow" | "stern" | "above" | "close"; readonly part?: string; readonly zoom?: number; readonly x?: number; readonly y?: number; readonly turn?: number };
export type Does = "fire" | "reach" | "bite" | "flinch" | "glow";
export type Ship = {
  set(parts: readonly Part[]): Promise<void>;
  view(v: ViewArgs): void;
  act(part: string, what: Does, to?: { readonly x: number; readonly y: number }): Promise<void>;
  hit(at: { readonly part?: string; readonly x?: number; readonly y?: number }, how: number): void;
  place(part: string): { readonly x: number; readonly y: number; readonly r: number };
  pick(x: number, y: number): string | null;
  still(parts: readonly Part[], v: ViewArgs, w: number, h: number): Promise<string>;
  dispose(): void;
};

type Spot = { readonly x: number; readonly y: number; readonly r: number };
type Cam = { x: number; y: number; k: number };

/** Half her height at `t`, 0 the bow, in shares of her length. */
const girth = (t: number, n: number): number => 0.085 * (1 + n * 0.006) * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 0.94 + 0.05))) ** 0.62 * (0.86 + 0.14 * Math.cos(t * 9));
const spine = (t: number, time: number): number => Math.sin(t * 5.2 + time * 0.5) * 0.008 - Math.sin(t * Math.PI) * 0.012;

type Set = { readonly parts: readonly Part[]; readonly spots: ReadonlyMap<string, Spot & { readonly around: number; readonly t: number }>; readonly n: number };

function placed(parts: readonly Part[]): Set {
  const spots = new Map<string, Spot & { around: number; t: number }>();
  const n = parts.filter((p) => p.kind !== "container").length;
  for (const p of parts) {
    const r = dealt(p.id);
    const t = p.at ?? 0.12 + r() * 0.76;
    const around = p.around ?? [-0.6, 0, 0.6, 2, 1.4][Math.floor(r() * 5)] ?? 0;
    const up = Math.cos((around * Math.PI) / 2);
    const g = girth(t, n);
    const size = 0.022 * (p.size ?? 1) * (1 + (p.level ?? 0) * 0.35);
    spots.set(p.id, { t, around, x: t, y: -up * g * (p.kind === "container" ? 0.45 : 0.98) + spine(t, 0), r: size });
  }
  return { parts, spots, n };
}

function flesh(g: CanvasRenderingContext2D, y0: number, y1: number, dark: number): CanvasGradient {
  const f = g.createLinearGradient(0, y0, 0, y1);
  const mix = (a: readonly number[], b: readonly number[]): string => `rgb(${a.map((v, i) => Math.round(v + ((b[i] ?? 0) - v) * dark)).join(",")})`;
  f.addColorStop(0, mix([246, 230, 219], [186, 150, 150]));
  f.addColorStop(0.42, mix([222, 188, 178], [128, 84, 98]));
  f.addColorStop(0.75, mix([164, 112, 122], [74, 38, 58]));
  f.addColorStop(1, mix([96, 66, 84], [34, 22, 36]));
  return f;
}

function drawPart(g: CanvasRenderingContext2D, p: Part, s: Spot & { around: number }, time: number, dark: number): void {
  const r = dealt(`${p.id}/look`);
  const up = Math.cos((s.around * Math.PI) / 2) >= 0 ? -1 : 1;
  const taken = p.origin === "taken";
  g.save();
  g.translate(s.x, s.y);
  const R = s.r;
  const long = ["arm", "claw", "spine", "mast", "gun", "sail", "tendril", "hook", "whip"].some((k) => p.kind.includes(k));
  const sway = Math.sin(time * 0.9 + r() * 9) * 0.12;
  if (p.kind === "container") {
    const w = 0.021;
    const h = 0.03;
    const paint = PAINTS[Math.floor(r() * PAINTS.length)] ?? PAINTS[0];
    g.fillStyle = paint;
    g.fillRect(-w, -h, w * 2, h * 1.7);
    g.fillStyle = "rgba(255,255,255,.2)";
    g.fillRect(-w, -h, w * 2, h * 0.2);
    g.fillStyle = "rgba(0,0,0,.2)";
    for (let i = 0; i < 7; i++) g.fillRect(-w + (i + 0.35) * (w / 3.5), -h * 0.72, w * 0.07, h * 1.3);
    g.fillStyle = "rgba(20,10,20,.28)";
    g.fillRect(-w, h * 0.46, w * 2, h * 0.24);
  } else if (long) {
    const len = R * (taken ? 3 : 4.2);
    const lean = (r() - 0.5) * 1.6 + sway;
    const pts: Pt[] = Array.from({ length: 6 }, (_, i) => [lean * len * 0.5 * (i / 5) ** 1.6, up * len * (i / 5)] as const);
    for (const [w, c] of [[R * 0.95, taken ? "#15181d" : "#7d4e5e"], [R * 0.6, taken ? "#3b4550" : "#d8b0a6"], [R * 0.2, taken ? "#8da0b3" : "#f6e6db"]] as const) {
      g.strokeStyle = c;
      g.lineCap = taken ? "butt" : "round";
      pts.slice(1).forEach((b, i) => {
        const a = pts[i] as Pt;
        g.lineWidth = w * (1 - i * 0.14);
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.stroke();
      });
    }
  } else {
    const n = 9;
    const pts: Pt[] = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const k = R * (1.15 + (r() - 0.5) * 0.35);
      return [Math.cos(a) * k * 1.15, Math.sin(a) * k * 0.95 + up * R * 0.35];
    });
    const f = g.createRadialGradient(-R * 0.4, -R * 0.6, R * 0.1, 0, 0, R * 1.7);
    if (taken) {
      f.addColorStop(0, "#77889a");
      f.addColorStop(0.4, "#2d353e");
      f.addColorStop(1, "#0f1216");
    } else {
      f.addColorStop(0, "#fbeee4");
      f.addColorStop(0.5, dark > 0.5 ? "#a86c7c" : "#d9aaa4");
      f.addColorStop(1, "#6b3249");
    }
    g.fillStyle = f;
    g.fill(new Path2D(smooth(pts.map(([x, y]) => [x * 1000, y * 1000] as const)).replace(/-?\d+(\.\d+)?/g, (v) => String(Number(v) / 1000))));
    if (p.kind.includes("eye")) {
      g.fillStyle = "#1c6863";
      g.beginPath();
      g.ellipse(0, up * R * 0.35, R * 0.5, R * 0.5, 0, 0, 7);
      g.fill();
      g.fillStyle = "#0c1413";
      g.beginPath();
      g.ellipse(0, up * R * 0.35, R * 0.14, R * 0.42, 0, 0, 7);
      g.fill();
    }
  }
  if ((p.lit ?? 0) > 0) {
    const f = g.createRadialGradient(0, up * R, R * 0.4, 0, up * R, R * 4.4);
    f.addColorStop(0, `rgba(255,240,200,${0.75 * (p.lit ?? 0)})`);
    f.addColorStop(1, "rgba(255,240,200,0)");
    g.globalCompositeOperation = "soft-light";
    g.fillStyle = f;
    g.fillRect(-R * 5, -R * 5, R * 10, R * 10);
    g.globalCompositeOperation = "source-over";
    g.strokeStyle = `rgba(248,244,236,${0.9 * (p.lit ?? 0)})`;
    g.lineWidth = R * 0.12;
    g.beginPath();
    g.ellipse(0, up * R * 0.8, R * 2.3, R * 2.3, 0, 0, 7);
    g.stroke();
  }
  g.restore();
}

/** She lies along x from 0 to 1, bow to the right, about y 0. */
function draw(g: CanvasRenderingContext2D, set: Set, time: number): void {
  const { parts, spots, n } = set;
  const dark = Math.min(1, n / 45);
  const edge = (k: 1 | -1): Pt[] => Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const swell = 1 + Math.sin(time * 1.1 - t * 7) * 0.025;
    return [t, k * girth(t, n) * swell * (k > 0 ? 0.9 : 0.72) + spine(t, time)] as const;
  });
  const back = parts.filter((p) => Math.abs(spots.get(p.id)?.around ?? 0) < 1 && p.kind !== "container");
  const front = parts.filter((p) => !back.includes(p));
  for (const p of back) drawPart(g, p, spots.get(p.id) as Spot & { around: number }, time, dark);
  const body = new Path2D();
  [...edge(-1), ...edge(1).reverse()].forEach(([x, y], i) => (i === 0 ? body.moveTo(x, y) : body.lineTo(x, y)));
  body.closePath();
  g.fillStyle = flesh(g, -0.1, 0.1, dark);
  g.fill(body);
  // The hollow the cargo lies in.
  g.save();
  g.clip(body);
  g.fillStyle = "rgba(67,20,43,.32)";
  g.beginPath();
  g.ellipse(0.5, -0.02, 0.39, 0.042, 0, 0, 7);
  g.fill();
  g.restore();
  for (const p of front.filter((x) => x.kind === "container")) drawPart(g, p, spots.get(p.id) as Spot & { around: number }, time, dark);
  // Ribs.
  g.lineCap = "round";
  for (let i = 0; i < 19; i++) {
    const t = 0.09 + i * 0.0455;
    const r = girth(t, n);
    const y = spine(t, time);
    const pts: Pt[] = [[t - 0.006, y - r * 0.8], [t + 0.007, y - r * 0.2], [t + 0.004, y + r * 0.45], [t - 0.008, y + r * 0.86]];
    for (const [w, c] of [[0.0085, "rgba(80,40,58,.5)"], [0.0055, dark > 0.5 ? "#bfa39c" : "#f3e6da"], [0.0016, "rgba(255,255,255,.7)"]] as const) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.stroke(new Path2D(strand(pts.map(([x, q]) => [x * 1000, q * 1000] as const)).replace(/-?\d+(\.\d+)?/g, (v) => String(Number(v) / 1000))));
    }
  }
  for (const p of front.filter((x) => x.kind !== "container")) drawPart(g, p, spots.get(p.id) as Spot & { around: number }, time, dark);
}

export function createShip(host: HTMLElement | HTMLCanvasElement, opts: { readonly quality?: "low" | "high"; readonly still?: boolean; readonly seed?: number } = {}): Ship {
  const canvas = host instanceof HTMLCanvasElement ? host : host.appendChild(document.createElement("canvas"));
  if (canvas !== host) canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  let set = placed([]);
  let want: ViewArgs = { from: "side" };
  let cam: Cam | null = null;
  let gone = false;
  const size = (): { w: number; h: number } => ({ w: canvas.clientWidth || canvas.width, h: canvas.clientHeight || canvas.height });
  const aim = (v: ViewArgs, s: Set, w: number, h: number): Cam => {
    const zoom = v.zoom ?? 1;
    const at = v.part === undefined ? undefined : s.spots.get(v.part);
    const k = v.from === "close" && at !== undefined ? Math.min(w, h) * 2.6 * zoom : w * 0.86 * zoom;
    const [cx, cy] = v.from === "close" && at !== undefined ? [at.x, at.y] : [0.5, 0];
    return { k, x: w * (0.5 + (v.x ?? 0)) - cx * k, y: h * (0.5 + (v.y ?? 0)) - cy * k };
  };
  const paint = (time: number): void => {
    const { w, h } = size();
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cam = null;
    }
    const to = aim(want, set, w, h);
    const e = cam === null || opts.still === true ? 1 : 0.09;
    cam = cam === null ? to : { k: cam.k + (to.k - cam.k) * e, x: cam.x + (to.x - cam.x) * e, y: cam.y + (to.y - cam.y) * e };
    const g = canvas.getContext("2d") as CanvasRenderingContext2D;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
    draw(g, set, time);
  };
  let last = 0;
  const loop = (ms: number): void => {
    if (gone) return;
    if (ms - last > 30) {
      last = ms;
      if (canvas.isConnected && canvas.clientWidth > 0) paint(opts.still === true ? 0 : ms / 1000);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  const onPage = (s: Spot): Spot => (cam === null ? { x: 0, y: 0, r: 0 } : { x: cam.x + s.x * cam.k, y: cam.y + s.y * cam.k, r: s.r * cam.k });
  return {
    set: (parts) => (set = placed(parts), Promise.resolve()),
    view: (v) => void (want = v),
    act: () => Promise.resolve(),
    hit: () => undefined,
    place(part) {
      const s = set.spots.get(part);
      return s === undefined ? { x: 0, y: 0, r: 0 } : onPage(s);
    },
    pick(x, y) {
      let best: { id: string; d: number } | null = null;
      for (const [id, s] of set.spots) {
        const p = onPage(s);
        const d = Math.hypot(p.x - x, p.y - y) / (p.r * 1.8);
        if (d < 1 && (best === null || d < best.d)) best = { id, d };
      }
      return best?.id ?? null;
    },
    still(parts, v, w, h) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d") as CanvasRenderingContext2D;
      const s = placed(parts);
      const to = aim(v, s, w, h);
      g.setTransform(to.k, 0, 0, to.k, to.x, to.y);
      draw(g, s, 0);
      return Promise.resolve(c.toDataURL());
    },
    dispose() {
      gone = true;
      if (canvas !== host) canvas.remove();
    },
  };
}
