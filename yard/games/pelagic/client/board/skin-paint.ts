// What is drawn in the water with a 2D pen, one thing a function and no state (the owner, 2026-12-21: "the green lines
// don't display well against the background. I'd like that redone so it isn't incredibly jarring"): a strike or a clear
// run is a current with a body, a bank and darts that fly its way; a kin that defends throws its own arm round its catch;
// a place a fish may go is a pool of clearer water. Colours are the depth's own (`LOOKS`), each chosen to stand off it.

import type { Act } from "../../skin/palette.ts";
import { p as C, hers } from "../../skin/palette.ts";
import { THROUGH } from "../../skin/marks.ts";
import { FACE } from "../../skin/type.ts";
import { LIFE_BAR } from "../frame.ts";
import type { Pt, Way } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";

export type G = CanvasRenderingContext2D;

export type Look = { readonly tail: string; readonly mid: string; readonly head: string; readonly edge: string; readonly dart: string; readonly still: string };
export type Kind = "strike" | "run" | "dark";

const RUN: Look = { tail: "rgba(166,206,166,.92)", mid: "rgba(38,112,88,.94)", head: "rgba(14,70,60,.95)", edge: "#f8ffe4", dart: "#e4ff9d", still: "rgba(248,255,228,.6)" };
const DARK: Look = { tail: "rgba(44,34,60,.0)", mid: "rgba(38,28,54,.62)", head: "rgba(24,16,38,.82)", edge: "rgba(214,198,232,.55)", dart: "rgba(214,198,232,.6)", still: "rgba(214,198,232,.4)" };
const strike = (tail: string, mid: string, head: string): Look => ({ tail, mid, head, edge: "#fdeef6", dart: "#ffdcec", still: "rgba(253,238,246,.62)" });

/** The hunt's currents run from the squids' own lilac to plum over the green shelf, and warmer and redder where the water is purple. */
export const LOOKS: Readonly<Record<Act, Readonly<Record<Kind, Look>>>> = {
  blue: { strike: strike("rgba(188,164,206,.94)", "rgba(126,66,122,.95)", "rgba(88,28,80,.96)"), run: RUN, dark: DARK },
  sparks: { strike: strike("rgba(240,176,204,.94)", "rgba(204,70,122,.95)", "rgba(142,22,74,.97)"), run: { ...RUN, mid: "rgba(46,140,96,.95)", head: "rgba(16,92,68,.96)" }, dark: { ...DARK, mid: "rgba(14,8,26,.66)", head: "rgba(8,4,16,.86)" } },
  bottom: { strike: strike("rgba(232,170,190,.94)", "rgba(172,46,92,.95)", "rgba(112,14,58,.97)"), run: RUN, dark: DARK },
};

/** What is lost, and what dies: a colour of their own, never the frames' lime (the undo check, 2026-12-21). */
export const LOSS = "#f0bcd2";
export const DOOM = "#7a1c50";

/** The dark a boss comes out of (stage.tsx): whole over the water, and gone toward one end. */
export const GLOOM = "linear-gradient(90deg, rgba(6,26,34,.88) 73%, rgba(6,26,34,0))";

/** The water's other colours, by what they are for. */
export const WATER = {
  /** The sea darkened round a held fish, and plum where this turn would kill her. */
  dim: (a: number): string => `rgba(14,48,46,${a})`,
  dusk: (a: number): string => `rgba(38,14,34,${a})`,
  /** A hole in that dark. */
  hole: (a: number): string => `rgba(0,0,0,${a})`,
  /** Where a blow lands: on her, on the hunter, and where two meet. */
  onHer: "#fff3f8",
  onHunter: "#f8ffe4",
  flash: "#fffbe0",
  /** A jelly's thread on whatever is Stung, and the cells along it. */
  thread: "#f58bc0",
  cell: "#fff0a8",
  hers: "#ffd9ea",
  theirs: "#d8fff4",
  /** What Carmine's ink leaves. */
  murk: "#0d0a1a",
  /** The hunter's own loss, as its bar is coloured. */
  foeLoss: "#a6e6d6",
  /** Food that burns as it is vented, and light that mends. */
  hot: "#ffb36b",
  cooled: "rgba(255,179,107,0)",
  mend: "#ffe3ee",
  /** The flat drawings' own: one dying, one in shadow. */
  pale: "#e2e8d0",
  shaded: "#1b4135",
  /** Clear skin with the water in it, the dark inside one that somebody lives in, and that one's eyes. */
  clear: "#a8e6da",
  gloom: "#241d3a",
  /** One that is only its shape against the water (skin/cast.ts has the same). */
  shape: "#03090b",
  redEye: "#f0213f",
  /** The light of a small shark's belly, far off. */
  far: "#a9ffc4",
} as const;

/** The numbers' plates: a strike's, a life's bar with the piece that goes, the ring round what a card may be aimed at, the ink's button while it is on. */
export const PLATE = {
  strike: { background: "#5a2350", color: "#fff", borderColor: "#fdeef6" },
  dying: { background: DOOM, color: "#fff", borderColor: LOSS },
  bar: LIFE_BAR.gone,
  going: (col: string): string => `repeating-linear-gradient(115deg, #fcfff5 0 4px, ${col} 4px 9px)`,
  shine: LIFE_BAR.shine,
  /** A name written on the water itself. */
  name: "0 .05em 0 #0a241d, 0 0 .14em #0a241d, 0 0 .14em #0a241d, 0 0 .4em rgba(6,26,34,.8)",
  dark: "linear-gradient(90deg, rgba(24,16,38,0), rgba(24,16,38,.72) 60%)",
  aimed: { border: "3px solid #fcfff5", boxShadow: "0 0 0 3px rgba(27,65,53,.6), inset 0 0 26px rgba(252,255,245,.55)" },
  /** The one of them the held card is over. */
  landing: { border: "5px solid #c9f565", boxShadow: "0 0 0 4px rgba(27,65,53,.85), inset 0 0 30px rgba(201,245,101,.8)" },
  /** Marked, or the one the held thing would go to. */
  marked: "#c9f565",
  open: "#fcfff5",
  /** The light over a marked fish, and in the slot a fish rises to. */
  markedLight: "rgba(201,245,101,.34)",
  slot: "rgba(201,245,101,.14)",
  /** A choice beside a follower: a bubble of clearer water. */
  bubble: "radial-gradient(circle at 36% 26%, rgba(252,255,245,.5), rgba(27,65,53,.62) 58%, rgba(27,65,53,.78))",
  inked: { background: "#3a2450", color: "#fdeef6", borderColor: "#fdeef6", boxShadow: "0 0 0 3px #7d5a9c" },
} as const;

/**
 * A current from `s0` to `s1` along a way, its darts flying the way it goes. `blunt`: something stands in it. `surge`: how
 * far along the blow itself has come, while it is struck. `swells`: how far along each softer swell is, while the turn is
 * only planned (rehearse.ts). `quiet`: how much of its end carries no darts, for a number. `wide`: how broad it is so far
 * along, where that is no straight line. `yet`: it does not come yet, and is pale, still and dashed, as all is here that is only to come.
 */
export function current(g: G, way: Way, s0: number, s1: number, w0: number, w1: number, L: Look, clock: number, o: { readonly blunt?: boolean; readonly alpha?: number; readonly surge?: number; readonly swells?: readonly number[]; readonly quiet?: number; readonly pace?: number; readonly wide?: (s: number) => number; readonly yet?: boolean } = {}): void {
  const { blunt = false, alpha = 1, surge = -1, swells = [], quiet = 0, pace = 78, yet = false, wide = (s: number): number => lerp(w0, w1, (s - s0) / (s1 - s0)) } = o;
  const len = s1 - s0;
  if (len < 6 || alpha < 0.02) return;
  const n = Math.max(8, Math.ceil(len / 11));
  const tip = blunt ? 0 : Math.min(len * 0.5, w1 * 1.2);
  const cap = w1 * 0.42;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const s = s0 + (len * i) / n;
    const q = along(way, s);
    let w = wide(s) * smooth(-14, 60, s - s0) * (1 + 0.045 * Math.sin(s / 34 - clock * 5));
    if (surge >= 0) w *= 1 + 0.55 * Math.exp(-(((s - surge) / 70) ** 2));
    for (const at of swells) w += (5 + 0.3 * w1) * Math.exp(-(((s - at) / 44) ** 2));
    if (tip > 0 && s > s1 - tip) w *= Math.max(0, (s1 - s) / tip) ** 0.72;
    if (blunt && s > s1 - cap) w *= Math.sqrt(Math.max(0, 1 - ((s - s1 + cap) / cap) ** 2));
    // Its banks wander as water's do, both the same way.
    const drift = 2.4 * Math.sin(s / 29 - clock * 2.2) * smooth(0, 60, s - s0) * smooth(0, 40, s1 - s);
    left.push({ x: q.x - q.dy * (w / 2 + drift), y: q.y + q.dx * (w / 2 + drift) });
    right.push({ x: q.x + q.dy * (w / 2 - drift), y: q.y - q.dx * (w / 2 - drift) });
  }
  const A = along(way, s0);
  const B = along(way, s1);
  g.save();
  g.globalAlpha *= alpha;
  g.lineJoin = "round";
  g.lineCap = "round";
  const body = new Path2D();
  left.forEach((q, i) => (i > 0 ? body.lineTo(q.x, q.y) : body.moveTo(q.x, q.y)));
  for (let i = n; i >= 0; i--) body.lineTo(right[i]!.x, right[i]!.y);
  body.closePath();
  const f = g.createLinearGradient(A.x, A.y, B.x, B.y);
  f.addColorStop(0, L.tail);
  f.addColorStop(0.42, L.mid);
  f.addColorStop(0.85, L.head);
  f.addColorStop(1, L.head);
  g.fillStyle = f;
  if (yet) {
    g.fillStyle = L.tail;
    g.globalAlpha = alpha * 0.55;
    g.fill(body);
    g.globalAlpha = alpha;
    g.setLineDash([15, 11]);
    g.strokeStyle = L.edge;
    g.lineWidth = 3;
    g.stroke(body);
    return g.restore();
  }
  g.fill(body);
  g.strokeStyle = "rgba(24,18,40,.36)";
  g.lineWidth = 6.4;
  g.stroke(body);
  g.strokeStyle = L.edge;
  g.lineWidth = 1.9;
  g.stroke(body);
  // Foam runs along both banks the way it goes.
  g.save();
  g.globalAlpha *= 0.5;
  g.lineWidth = 2.6;
  g.setLineDash([9, 23]);
  g.lineDashOffset = -clock * pace * 0.7;
  for (const bank of [left, right]) {
    g.beginPath();
    bank.forEach((q, i) => {
      const c = left[i]!;
      const d = right[i]!;
      const x = lerp(q.x, (c.x + d.x) / 2, 0.18);
      const y = lerp(q.y, (c.y + d.y) / 2, 0.18);
      if (i > 0) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.stroke();
  }
  g.restore();
  // A paler thread along its upper bank gives it a body.
  g.save();
  g.globalAlpha *= 0.15;
  g.fillStyle = "#ffffff";
  const top = left[n >> 1]!.y < right[n >> 1]!.y ? left : right;
  const low = top === left ? right : left;
  g.beginPath();
  top.forEach((q, i) => (i > 0 ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
  for (let i = n; i >= 0; i--) g.lineTo(lerp(top[i]!.x, low[i]!.x, 0.34), lerp(top[i]!.y, low[i]!.y, 0.34));
  g.fill();
  g.restore();
  // A swell carries its own light with it.
  for (const at of swells) if (at > s0 && at < s1) {
    const q = along(way, at);
    g.save();
    g.clip(body);
    const lit = g.createRadialGradient(q.x, q.y, 2, q.x, q.y, 62);
    lit.addColorStop(0, L.edge);
    lit.addColorStop(1, "rgba(255,255,255,0)");
    g.globalAlpha *= 0.62;
    g.fillStyle = lit;
    g.fillRect(q.x - 62, q.y - 62, 124, 124);
    g.restore();
  }
  const gap = 44;
  const from = s0 + 34;
  const to = s1 - (blunt ? 14 : tip * 0.72) - quiet;
  g.strokeStyle = L.dart;
  for (let s = from + ((clock * pace) % gap); s < to; s += gap) {
    const q = along(way, s);
    const k = wide(s) * 0.2;
    g.globalAlpha = alpha * smooth(from, from + 80, s) * smooth(to + 4, to - 22, s) * (0.45 + 0.5 * ((s - s0) / len));
    g.lineWidth = 2 + k * 0.32;
    // A crest, bowed the way it runs.
    const P = (f: number, u: number): [number, number] => [q.x + q.dx * k * f - q.dy * k * u, q.y + q.dy * k * f + q.dx * k * u];
    g.beginPath();
    g.moveTo(...P(-1.1, 1.05));
    g.quadraticCurveTo(...P(0.1, 0.72), ...P(0.62, 0));
    g.quadraticCurveTo(...P(0.1, -0.72), ...P(-1.1, -1.05));
    g.stroke();
  }
  g.restore();
}

/** Water where nothing moves: the two faint banks of a lane are left. */
export function stillWater(g: G, way: Way, s0: number, s1: number, w: number, L: Look, alpha: number): void {
  if (s1 - s0 < 10 || alpha < 0.02) return;
  g.save();
  g.globalAlpha *= alpha;
  g.strokeStyle = L.still;
  g.lineWidth = 2;
  g.lineCap = "round";
  g.setLineDash([1, 9]);
  for (const side of [-1, 1]) {
    g.beginPath();
    for (let s = s0; s <= s1; s += 14) {
      const q = along(way, s);
      const x = q.x - (q.dy * w * side) / 2;
      const y = q.y + (q.dx * w * side) / 2;
      if (s === s0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();
}

/** The current breaking on whoever stands in it. */
export function bowWave(g: G, way: Way, s: number, w: number, L: Look, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  const q = along(way, s);
  g.save();
  g.translate(q.x, q.y);
  g.rotate(Math.atan2(-q.dy, -q.dx));
  g.strokeStyle = L.edge;
  g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const t = (clock * 0.9 + i / 3) % 1;
    const r = w * (0.6 + t * 0.7);
    g.globalAlpha = alpha * 0.95 * Math.sin(Math.PI * t);
    g.lineWidth = 3.8 - 1.8 * t;
    g.beginPath();
    g.ellipse(-w * 0.5, 0, r * 0.9, r * 1.1, 0, -1.05, 1.05);
    g.stroke();
  }
  g.restore();
}

/**
 * A strike that cannot be read (a dark hunter): one dark veil that rolls along its way, now narrow and now broad and never
 * the same, with no edge to measure and slow curls in it, so what comes in it is plainly not known.
 */
export function murk(g: G, way: Way, s1: number, w: number, L: Look, clock: number, alpha: number, seed: number): void {
  if (alpha < 0.02) return;
  const n = Math.max(12, Math.ceil(s1 / 26));
  // Its middle and its half width at each step.
  const spine = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const q = along(way, s1 * u);
    const roll = 0.5 + 0.5 * Math.sin(u * 9 - clock * 1.5 + seed);
    const half = w * (0.34 + 0.62 * u) * (0.42 + 0.78 * roll) * smooth(0, 0.12, u) * smooth(1.02, 0.86, u);
    const off = w * 0.2 * Math.sin(u * 10.5 - clock * 0.9 + seed * 2);
    return { x: q.x - q.dy * off, y: q.y + q.dx * off, dx: q.dx, dy: q.dy, half };
  });
  const A = spine[0]!;
  const B = spine[n]!;
  const f = g.createLinearGradient(A.x, A.y, B.x, B.y);
  f.addColorStop(0, L.tail);
  f.addColorStop(0.3, L.mid);
  f.addColorStop(1, L.head);
  g.save();
  g.fillStyle = f;
  // Four veils, each inside the last, so its bank is never a line.
  for (const k of [1.25, 1, 0.74, 0.46]) {
    g.globalAlpha = alpha * 0.36;
    g.beginPath();
    spine.forEach((q, i) => (i > 0 ? g.lineTo(q.x - q.dy * q.half * k, q.y + q.dx * q.half * k) : g.moveTo(q.x, q.y)));
    for (let i = n; i >= 0; i--) g.lineTo(spine[i]!.x + spine[i]!.dy * spine[i]!.half * k, spine[i]!.y - spine[i]!.dx * spine[i]!.half * k);
    g.fill();
  }
  g.strokeStyle = L.edge;
  g.lineWidth = 2.2;
  g.lineCap = "round";
  g.setLineDash([16, 34]);
  for (const side of [-0.55, 0.5]) {
    g.globalAlpha = alpha * 0.4;
    g.lineDashOffset = -clock * 58 + side * 60;
    g.beginPath();
    spine.forEach((q, i) => {
      const at = q.half * (side + 0.22 * Math.sin(i * 0.9 - clock * 1.7 + side * 4));
      if (i > 0) g.lineTo(q.x - q.dy * at, q.y + q.dx * at);
      else g.moveTo(q.x, q.y);
    });
    g.stroke();
  }
  g.restore();
}

/** Where a blow lands on a life. */
export function sting(g: G, x: number, y: number, a: number, r: number, col: string, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = col;
  g.lineCap = "round";
  g.globalAlpha *= alpha;
  const beat = 1 + 0.16 * Math.sin(clock * 5.2);
  for (const t of [-1.15, -0.58, 0.58, 1.15]) {
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(Math.cos(t) * r * 0.62 * beat, Math.sin(t) * r * 0.62 * beat);
    g.lineTo(Math.cos(t) * r * 1.1 * beat, Math.sin(t) * r * 1.1 * beat);
    g.stroke();
  }
  g.restore();
}

/**
 * Sting on a body: a jelly's threads laid over its back and trailing off under it, their cells alight one after another.
 * `n`: how much; more of it, more threads. `w`, `h`: the body's, about its middle, turned as it is.
 */
export function stingers(g: G, x: number, y: number, w: number, h: number, rot: number, n: number, clock: number, alpha: number): void {
  if (alpha < 0.02 || n <= 0) return;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.globalAlpha *= alpha;
  g.lineCap = "round";
  g.lineJoin = "round";
  const many = Math.min(5, 1 + n);
  for (let i = 0; i < many; i++) {
    const u = many === 1 ? 0 : (i / (many - 1)) * 2 - 1;
    const at = u * w * 0.26 - w * 0.03;
    const half = (h / 2) * Math.sqrt(Math.max(0.1, 1 - ((2 * at) / w) ** 2)) * 0.82;
    const tail = half + h * (0.2 + 0.1 * ((i * 7) % 3));
    // Down over the flank, bowed as the body is round, then loose in the water.
    const pt = (t: number): Pt => {
      const v = -half + (half + tail) * t;
      const on = clamp((half - v) / half);
      return { x: at - w * 0.07 * Math.sin(Math.PI * clamp((v + half) / (2 * half))) + (1 - on) * 5 * Math.sin(t * 9 - clock * 3 + i * 1.7), y: v };
    };
    const line = (): void => {
      g.beginPath();
      for (let k = 0; k <= 16; k++) {
        const p = pt(k / 16);
        if (k === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      }
    };
    line();
    g.strokeStyle = C.ink;
    g.lineWidth = 5.4;
    g.stroke();
    line();
    g.strokeStyle = WATER.thread;
    g.lineWidth = 2.6;
    g.stroke();
    for (let k = 1; k <= 4; k++) {
      const p = pt(k / 4.6);
      const lit = 0.5 + 0.5 * Math.sin(clock * 5 - k * 1.5 + i * 2.1);
      g.beginPath();
      g.arc(p.x, p.y, 2.5 + 1.5 * lit, 0, TAU);
      g.fillStyle = WATER.cell;
      g.fill();
      g.strokeStyle = C.ink;
      g.lineWidth = 1.4;
      g.stroke();
    }
  }
  g.restore();
}

/** Maren's ink in the water: a cloud that swallows a strike (`full` 1) or thins it. */
export function inkCloud(g: G, x: number, y: number, r: number, clock: number, alpha: number, seed: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.translate(x, y);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + seed;
    const d = r * (0.18 + 0.52 * ((i * 0.618) % 1)) * (1 + 0.06 * Math.sin(clock * 0.9 + i));
    const q = r * (0.42 + 0.26 * ((i * 0.37) % 1)) * (1 + 0.07 * Math.sin(clock * 1.3 + i * 1.7));
    const f = g.createRadialGradient(0, 0, q * 0.1, 0, 0, q);
    f.addColorStop(0, `rgba(38,20,52,${0.62 * alpha})`);
    f.addColorStop(0.62, `rgba(46,24,62,${0.42 * alpha})`);
    f.addColorStop(1, "rgba(52,28,70,0)");
    g.save();
    g.translate(Math.cos(a + clock * 0.12) * d, Math.sin(a + clock * 0.12) * d * 0.72);
    g.fillStyle = f;
    g.beginPath();
    g.arc(0, 0, q, 0, TAU);
    g.fill();
    g.restore();
  }
  g.restore();
}

// ---- a defender's line -------------------------------------------------------------------------------------------------

/** What a kin throws: a squid's arm with its suckers, a jointed feeler, a stinging thread with its lights; Maren's own arm; the Frozen Squid's, that has hooks on it; a ribbon of the Phantom's; and a brisinga's ray. */
export type Arm = "arm" | "feeler" | "thread" | "hers" | "hooks" | "ribbon" | "ray";
const ARMS: Readonly<Record<Arm, { readonly skin: string; readonly shade: string; readonly dot: string; readonly thick: number }>> = {
  arm: { skin: "#f3ebf1", shade: "#cbb9d3", dot: "#c06f9b", thick: 1 },
  feeler: { skin: "#d5cedd", shade: "#a79fb1", dot: "#8d839c", thick: 0.86 },
  thread: { skin: "#efe6f2", shade: "#c7b5cf", dot: "#dff09a", thick: 0.66 },
  hers: { skin: "#a8577f", shade: hers.deep, dot: hers.ring, thick: 1.2 },
  hooks: { skin: "#dce4f1", shade: "#93a4bb", dot: "#3b2c55", thick: 1.25 },
  ribbon: { skin: "#a33a45", shade: "#6d212d", dot: "#c9666b", thick: 1.3 },
  ray: { skin: "#ef8a4a", shade: "#b9572a", dot: "#ffd9a0", thick: 1 },
};
/** One hook on an arm: a dark claw, its root at the arm and its point back along it. */
function hook(g: G, x: number, y: number, rot: number, r: number, col: string): void {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(-r * 0.55, 0);
  g.quadraticCurveTo(-r * 0.5, r * 1.25, r * 0.95, r * 1.2);
  g.quadraticCurveTo(r * 0.25, r * 0.75, r * 0.6, 0);
  g.closePath();
  g.fillStyle = col;
  g.fill();
  g.restore();
}
export const armOf = (art: string): Arm => (/phantom/.test(art) ? "ribbon" : /brisinga/.test(art) ? "ray" : /thread|jelly|siphon|lantern/.test(art) ? "thread" : /isopod|crab|spider|lobster/.test(art) ? "feeler" : "arm");

/** A dotted way from one place to another, over `lift`, its dots going along it: who goes where, before they do. `k`: how large the dots are, of the usual ones. */
export function dots(g: G, from: Pt, to: Pt, lift: number, clock: number, ink: string, alpha = 1, k = 1): void {
  g.save();
  g.lineCap = "round";
  g.setLineDash([2 * k, 13 * k]);
  g.lineDashOffset = -clock * 16;
  g.globalAlpha = alpha;
  for (const [w, col] of [[9, C.ink], [5, ink]] as const) {
    g.strokeStyle = col;
    g.lineWidth = w * k;
    g.beginPath();
    g.moveTo(from.x, from.y);
    g.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - lift, to.x, to.y);
    g.stroke();
  }
  g.restore();
}

/** The points of a line from `A` to `B`: `sag` lets it hang, `wave` runs along it; `bend` lifts it over, or dips it under, whoever is in its way at `at`. */
export function strand(A: Pt, B: Pt, o: { readonly sag?: number; readonly wave?: number; readonly phase?: number; readonly loops?: number; readonly bend?: number; readonly at?: number } = {}, n = 40): Pt[] {
  const { sag = 0, wave = 0, phase = 0, loops = 1.5, bend = 0, at = 0.5 } = o;
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const d = Math.hypot(dx, dy) || 1;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const w = wave * Math.sin(Math.PI * u) * Math.sin(u * loops * TAU - phase);
    const over = u < at ? u / at : (1 - u) / (1 - at);
    const arch = over * over * (3 - 2 * over);
    pts.push({ x: A.x + dx * u - (dy / d) * w, y: A.y + dy * u + (dx / d) * w + sag * 4 * u * (1 - u) + bend * arch });
  }
  return pts;
}

/** The arm of one that will die holding on: gone as pale as it is. */
const LIMP = { skin: "#dfe4cd", shade: "#b3bba4", dot: "#a8a59a" } as const;

/** The line itself, cased in the animals' own ink; what is on it draws apart as it stretches. `limp`: its thrower dies of this. */
export function tentacle(g: G, pts: readonly Pt[], w0: number, w1: number, kind: Arm, alpha = 1, bright = 0, limp = false, /** How much broader its end is than the arm before it. */ club = 3.2): void {
  if (alpha < 0.02) return;
  const K = limp ? { ...ARMS[kind], ...LIMP } : ARMS[kind];
  const n = pts.length;
  const way = pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(n - 1, i + 1)]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const u = i / (n - 1);
    return { q, nx: -(b.y - a.y) / d, ny: (b.x - a.x) / d, w: ((lerp(w0, w1, smooth(0, 0.7, u)) * lerp(0.42, 1, smooth(0, 0.1, u)) + (kind === "feeler" ? 0 : club * smooth(0.8, 0.97, u))) * K.thick) / 2 };
  });
  const body = new Path2D();
  way.forEach(({ q, nx, ny, w }, i) => (i > 0 ? body.lineTo(q.x + nx * w, q.y + ny * w) : body.moveTo(q.x + nx * w, q.y + ny * w)));
  for (let i = n - 1; i >= 0; i--) body.lineTo(way[i]!.q.x - way[i]!.nx * way[i]!.w, way[i]!.q.y - way[i]!.ny * way[i]!.w);
  body.closePath();
  body.moveTo(pts[0]!.x + way[0]!.w, pts[0]!.y);
  body.arc(pts[0]!.x, pts[0]!.y, way[0]!.w, 0, TAU);
  const end = way[n - 1]!;
  body.moveTo(end.q.x + end.w, end.q.y);
  body.arc(end.q.x, end.q.y, end.w, 0, TAU);
  g.save();
  g.globalAlpha *= alpha;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.strokeStyle = C.ink;
  g.lineWidth = 5.4;
  g.stroke(body);
  g.fillStyle = bright > 0.4 ? "#ffffff" : K.skin;
  g.fill(body);
  g.strokeStyle = g.fillStyle;
  g.lineWidth = 1;
  g.stroke(body);
  const low = way[Math.floor(n / 2)]!.ny > 0 ? 1 : -1;
  g.save();
  g.strokeStyle = K.shade;
  g.lineWidth = 2;
  g.globalAlpha *= 0.9;
  g.beginPath();
  way.forEach(({ q, nx, ny, w }, i) => {
    const x = q.x + nx * w * 0.62 * low;
    const y = q.y + ny * w * 0.62 * low;
    if (i > 0) g.lineTo(x, y);
    else g.moveTo(x, y);
  });
  g.stroke();
  g.restore();
  const at = (u: number) => {
    const k = Math.min(n - 2, Math.floor(u * (n - 1)));
    const t = u * (n - 1) - k;
    const a = way[k]!;
    const b = way[k + 1]!;
    return { x: lerp(a.q.x, b.q.x, t), y: lerp(a.q.y, b.q.y, t), nx: a.nx, ny: a.ny, w: lerp(a.w, b.w, t) };
  };
  if (kind === "feeler") {
    g.strokeStyle = C.ink;
    g.globalAlpha *= 0.42;
    g.lineWidth = 1.6;
    for (let i = 1; i < 15; i++) {
      const q = at(i / 15);
      g.beginPath();
      g.moveTo(q.x + q.nx * q.w, q.y + q.ny * q.w);
      g.lineTo(q.x - q.nx * q.w, q.y - q.ny * q.w);
      g.stroke();
    }
  } else if (kind === "thread") {
    for (let i = 1; i < 9; i++) {
      const q = at(i / 9);
      g.beginPath();
      g.arc(q.x, q.y, q.w + 2.6, 0, TAU);
      g.fillStyle = "#e8f7b8";
      g.fill();
      g.strokeStyle = C.ink;
      g.lineWidth = 1.8;
      g.stroke();
    }
  } else if (kind === "hooks") {
    // As close as they are on it, however long it is stretched, and more of them where it holds.
    const long = pts.reduce((d, q, i) => (i === 0 ? 0 : d + Math.hypot(q.x - pts[i - 1]!.x, q.y - pts[i - 1]!.y)), 0);
    const many = Math.max(3, Math.round(long / 30));
    for (let i = 1; i < many; i++) {
      const q = at(i / many);
      const e = at(Math.min(1, i / many + 0.01));
      const side = i % 2 === 0 ? low : -low;
      hook(g, q.x + q.nx * q.w * 0.8 * side, q.y + q.ny * q.w * 0.8 * side, Math.atan2(e.y - q.y, e.x - q.x) + (q.ny * side < 0 ? Math.PI : 0), 6.4, K.dot);
    }
  } else {
    for (let i = 1; i < 22; i++) {
      const q = at(0.05 + (0.93 * i) / 22);
      const r = Math.max(1.7, q.w * 0.62);
      const x = q.x + q.nx * q.w * 0.34 * low;
      const y = q.y + q.ny * q.w * 0.34 * low;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fillStyle = K.dot;
      g.fill();
      g.beginPath();
      g.arc(x, y, r * 0.5, 0, TAU);
      g.fillStyle = kind === "hers" ? hers.well : "#f0c4da";
      g.fill();
    }
  }
  g.restore();
}

/** The turn of a line round its catch: the half behind the body, or the half before it. */
export function noose(g: G, x: number, y: number, rx: number, ry: number, rot: number, w: number, before: boolean, kind: Arm, alpha = 1, limp = false): void {
  if (alpha < 0.02 || ry < 1) return;
  const K = limp ? { ...ARMS[kind], ...LIMP } : ARMS[kind];
  const lw = w * K.thick;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.globalAlpha *= alpha;
  g.lineCap = "round";
  const arc = (): void => {
    g.beginPath();
    for (const off of [-0.62, 0.62]) {
      const from = before ? -Math.PI / 2 : Math.PI / 2;
      g.moveTo(off * rx, before ? -ry : ry);
      g.ellipse(off * rx, 0, rx * 0.9, ry, 0, from, from + Math.PI);
    }
  };
  arc();
  g.strokeStyle = C.ink;
  g.lineWidth = lw + 5;
  g.stroke();
  arc();
  g.strokeStyle = before ? K.skin : K.shade;
  g.lineWidth = lw;
  g.stroke();
  if (before && kind === "hooks") {
    for (const off of [-0.62, 0.62]) for (let i = -2; i <= 2; i++) hook(g, off * rx + rx * 0.9 * Math.cos(i * 0.52), ry * Math.sin(i * 0.52), i * 0.42 - Math.PI / 2, lw * 0.62, K.dot);
  } else if (before && kind !== "feeler") {
    g.fillStyle = K.dot;
    for (const off of [-0.62, 0.62])
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.arc(off * rx + rx * 0.9 * Math.cos(i * 0.5), ry * Math.sin(i * 0.5), lw * 0.25, 0, TAU);
        g.fill();
      }
  }
  g.restore();
}

// ---- a place a fish may go ---------------------------------------------------------------------------------------------

/** The rim of a pool, drawn toward `lean` (the held fish) as if by it. */
export function rim(cx: number, cy: number, rx: number, ry: number, square: number, clock: number, lean: Pt | null, pull: number): Path2D {
  const n = 60;
  const e = 2 / square;
  const seed = cx * 0.013 + cy * 0.017;
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n;
    const c = Math.cos(a);
    const s = Math.sin(a);
    let x = cx + rx * Math.sign(c) * Math.abs(c) ** e + Math.sin(a * 3 + clock * 0.8 + seed) * rx * 0.012;
    let y = cy + ry * Math.sign(s) * Math.abs(s) ** e + Math.cos(a * 2 - clock * 0.9 + seed) * ry * 0.03;
    if (lean !== null && pull > 0) {
      const dx = lean.x - x;
      const dy = lean.y - y;
      const d = Math.hypot(dx, dy) || 1;
      const f = Math.min(d * 0.45, pull * Math.exp(-((d / 300) ** 2)));
      x += (dx / d) * f;
      y += (dy / d) * f;
    }
    pts.push({ x, y });
  }
  const path = new Path2D();
  pts.forEach((q, i) => {
    const r = pts[(i + 1) % n]!;
    if (i === 0) path.moveTo((q.x + r.x) / 2, (q.y + r.y) / 2);
    else path.quadraticCurveTo(q.x, q.y, (q.x + r.x) / 2, (q.y + r.y) / 2);
  });
  path.quadraticCurveTo(pts[0]!.x, pts[0]!.y, (pts[0]!.x + pts[1]!.x) / 2, (pts[0]!.y + pts[1]!.y) / 2);
  path.closePath();
  return path;
}

/** A place that takes what is held: its edge, and the water in the large ones, whose green stays green on violet. */
export const TAKES = "#c3e670";
const TAKES_WASH = "#3fae58";
/** `lit`: a held fish may go here. `over`: it is here. `rest`: how much shows with nothing held, a shade in the water. `gap`: a hole in a lane's current. */
export function pool(g: G, path: Path2D, c: Pt, r: number, lit: number, over: number, rest = 0, gap = false): void {
  const show = Math.max(rest, lit);
  if (show < 0.02) return;
  g.save();
  g.lineJoin = "round";
  // At rest: a shaded place, found before anything is touched.
  if (rest > 0.01) {
    g.fillStyle = `rgba(27,65,53,${0.13 * rest * (1 - 0.7 * lit)})`;
    g.fill(path);
  }
  const light = 0.13 * lit + 0.2 * over;
  // While a fish is held, green is where it may go (the owner, 2026-12-24: "we should show highlights of the acceptable
  // positions"): full in the way of a strike, where it matters most, and a wash of it in the large places.
  const takes = smooth(0.5, 0.64, lit) * (1 - over);
  if (takes > 0.01) {
    g.globalAlpha = takes * (gap ? 0.86 : 0.3);
    g.fillStyle = gap ? TAKES : TAKES_WASH;
    g.fill(path);
    g.globalAlpha = 1;
  }
  if (light > 0.02) {
    const f = g.createRadialGradient(c.x, c.y, r * 0.1, c.x, c.y, r);
    f.addColorStop(0, `rgba(252,255,245,${light * 0.5})`);
    f.addColorStop(0.75, `rgba(252,255,245,${light})`);
    f.addColorStop(1, `rgba(252,255,245,${light * 1.5})`);
    g.fillStyle = f;
    g.fill(path);
  }
  g.globalAlpha = Math.max(0.2 * rest, 0.55 * lit);
  g.strokeStyle = C.ink;
  g.lineWidth = 5.5 + 2.5 * lit + 3 * over;
  g.stroke(path);
  g.globalAlpha = Math.max(0.5 * rest, 0.95 * lit * (0.72 + 0.28 * over));
  g.strokeStyle = takes > 0.5 ? TAKES : C.foam;
  g.lineWidth = 2 + 1.2 * lit + (gap ? 0 : 1.2 * takes) + 2 * over;
  if (lit < 0.05) g.setLineDash([2, 9]);
  g.lineCap = "round";
  g.stroke(path);
  g.restore();
}

/** Thin threads of water that always run from the attack zone across the open water and gather at the hunter: that way. */
export function threads(g: G, zone: { readonly l: number; readonly t: number; readonly r: number; readonly b: number; readonly cy: number }, aim: Pt, clock: number, lit: number): void {
  const span = aim.x - zone.l;
  g.save();
  g.lineCap = "round";
  for (let i = 0; i < 22; i++) {
    const h = (i * 0.618034) % 1;
    const speed = 54 + 62 * ((i * 0.37) % 1) + 120 * lit;
    const x = zone.l + ((i * 171 + clock * speed) % span);
    const u = (x - zone.l) / span;
    const long = 40 + 46 * ((i * 0.23) % 1) + 40 * lit;
    const at = (q: number): number => {
      const y0 = lerp(zone.t + 16, zone.b - 16, h);
      return lerp(y0, aim.y + (y0 - zone.cy) * 0.22, smooth(zone.r - 60, aim.x, q)) + 4 * Math.sin(clock * 0.8 + i);
    };
    const a = smooth(0, 0.08, u) * smooth(1, 0.82, u) * (x < zone.r ? 1 : 0.8) * (0.34 + 0.5 * lit);
    const x0 = Math.max(zone.l, x - long);
    const f = g.createLinearGradient(x0, 0, x, 0);
    f.addColorStop(0, "rgba(252,255,245,0)");
    f.addColorStop(1, `rgba(252,255,245,${a})`);
    g.strokeStyle = f;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x0, at(x0));
    g.quadraticCurveTo((x0 + x) / 2, at((x0 + x) / 2), x, at(x));
    g.stroke();
  }
  g.restore();
}

/** A shield round (0, 0), `r` from its middle to its top, so many times as wide as it is alone. */
export function shieldOf(r: number, wider = 1): Path2D {
  const w = 0.86 * r * wider;
  const path = new Path2D();
  path.moveTo(0, -0.95 * r);
  path.lineTo(w, -0.56 * r);
  path.quadraticCurveTo(w, 0.5 * r, 0, 0.98 * r);
  path.quadraticCurveTo(-w, 0.5 * r, -w, -0.56 * r);
  path.closePath();
  return path;
}

/**
 * The faint picture of what a place is for: a claw and the way it goes; a shut eye; a mouth and food; a shield, one
 * with an arrow through it where what the guard does not stop goes on to her, or one struck through where nothing can be guarded. Cased in ink, so it is seen on water of any colour (Pelagic's screen,
 * 2026-12-22: the claw was white on the whale's white ribs).
 */
export function sign(g: G, kind: "attack" | "wait" | "bed" | "guard" | "through" | "noguard", x: number, y: number, r: number, alpha: number, clock: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.shadowColor = "rgba(27,65,53,.9)";
  g.shadowBlur = r * 0.34;
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.scale(r, r);
  g.fillStyle = C.foam;
  g.strokeStyle = C.foam;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (kind === "attack") {
    g.beginPath();
    g.moveTo(-1.5, 0.62); g.quadraticCurveTo(-1.2, -0.5, 0.1, -0.76); g.quadraticCurveTo(-0.55, -0.2, -0.72, 0.62); g.lineTo(-0.98, 0.24); g.closePath();
    g.moveTo(-0.5, 0.66); g.quadraticCurveTo(-0.24, -0.16, 0.42, -0.36); g.lineTo(0.12, 0.62); g.closePath();
    g.fill();
    g.lineWidth = 0.17;
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = alpha * (0.45 + 0.55 * Math.max(0, Math.sin(clock * 2.2 - i * 0.8)));
      g.beginPath();
      g.moveTo(1 + i * 0.72, -0.42); g.lineTo(1.38 + i * 0.72, 0); g.lineTo(1 + i * 0.72, 0.42);
      g.stroke();
    }
  } else if (kind === "wait") {
    g.lineWidth = 0.24;
    g.beginPath();
    g.moveTo(-0.95, -0.12); g.quadraticCurveTo(0, 0.72, 0.95, -0.12);
    g.moveTo(-0.56, 0.24); g.lineTo(-0.74, 0.62);
    g.moveTo(0, 0.38); g.lineTo(0, 0.8);
    g.moveTo(0.56, 0.24); g.lineTo(0.74, 0.62);
    g.stroke();
  } else if (kind === "bed") {
    const gape = 0.18 + 0.3 * Math.abs(Math.cos(clock * 2));
    g.beginPath();
    g.moveTo(-0.3, 0);
    g.arc(-0.3, 0, 0.82, gape, TAU - gape);
    g.closePath();
    g.fill();
    for (const [q, w] of [[0.55, 0.17], [1.02, 0.2]] as const) {
      g.beginPath();
      g.arc(q, 0, w, 0, TAU);
      g.fill();
    }
  } else {
    g.beginPath();
    const shield = shieldOf(1);
    shield.addPath(shieldOf(0.6));
    g.fill(shield, "evenodd");
    // Regression (two strangers, 2026-12-24): by the number alone the sign was understood in the ninth fight, when a guard was about to die for 2 less.
    // It goes the way the strike does, to her.
    if (kind === "through") {
      g.scale(-1 / 8.4, 1 / 8.4);
      g.translate(-10, -12);
      g.shadowBlur = 0;
      const arrow = new Path2D(THROUGH);
      g.lineWidth = 3.6;
      g.strokeStyle = C.ink;
      g.stroke(arrow);
      g.fillStyle = LOSS;
      g.fill(arrow);
    }
    if (kind === "noguard") for (const [col, w] of [[C.ink, 0.62], [LOSS, 0.32]] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-1.15, 1.05); g.lineTo(1.15, -1.05);
      g.stroke();
    }
  }
  g.restore();
}

// ---- food, bubbles, marks ----------------------------------------------------------------------------------------------

/** A ring round a food the held card would take for its cost, in the green of all that takes a held card. */
export function taken(g: G, p: Pt & { readonly r: number }, k: number): void {
  g.save();
  g.globalAlpha *= k;
  for (const [w, col] of [[8, C.ink], [4.4, TAKES]] as const) {
    g.beginPath();
    g.arc(p.x, p.y, p.r + 4.5, 0, TAU);
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  }
  g.restore();
}
export function pearl(g: G, x: number, y: number, r: number, i = 0, alpha = 1, ghost = false): void {
  if (alpha < 0.02 || r < 0.3) return;
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  g.ellipse(x, y, r, r * 0.92, 0, 0, TAU);
  if (ghost) {
    g.fillStyle = "rgba(252,255,245,.42)";
    g.fill();
    g.setLineDash([3, 3.4]);
    g.strokeStyle = C.ink;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    return;
  }
  g.fillStyle = i % 2 === 1 ? C.drift : C.pearl;
  g.fill();
  g.strokeStyle = C.ink;
  g.lineWidth = 2.2;
  g.stroke();
  g.beginPath();
  g.ellipse(x - r * 0.28, y - r * 0.32, r * 0.36, r * 0.24, -0.5, 0, TAU);
  g.fillStyle = C.foam;
  g.fill();
  g.restore();
}

/** A heap of `n`: the place of its `i`th pearl, the base first, so the top ones are taken first. */
export function heapAt(i: number, n: number, r: number): Pt {
  let row = Math.max(1, Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2));
  let left = i;
  let y = 0;
  let put = n;
  while (left >= row && row > 1) {
    left -= row;
    put -= row;
    y++;
    row--;
  }
  const here = Math.min(row, put);
  return { x: (left - (here - 1) / 2) * r * 2.02, y: -y * r * 1.62 };
}

/** One that came this turn has the water it came through on it still: small bubbles that run up off its back. `w`, `h`: as large as it is. */
export function fizzing(g: G, x: number, y: number, w: number, h: number, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  for (let i = 0; i < 5; i++) {
    const t = (clock * 0.42 + i * 0.382) % 1;
    g.save();
    g.globalAlpha *= alpha * Math.sin(Math.PI * t) ** 0.7;
    g.beginPath();
    g.arc(x + w * (((i * 0.618) % 1) - 0.62) * 0.8 + 3 * Math.sin(t * 9 + i), y - h * (0.18 + 0.62 * t), 2.4 + 2.2 * ((i * 0.37) % 1) * (0.6 + t), 0, TAU);
    g.fillStyle = "rgba(252,255,245,.22)";
    g.fill();
    g.strokeStyle = C.foam;
    g.lineWidth = 1.8;
    g.stroke();
    g.restore();
  }
}

/** The shield of one that can still stand before a strike: that of an empty place there, filled, in the colour of its side. */
export function ready(g: G, x: number, y: number, r: number, col: string, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  const beat = 0.5 + 0.5 * Math.sin(clock * 3);
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.scale(1 + 0.05 * beat, 1 + 0.05 * beat);
  g.shadowColor = col;
  g.shadowBlur = r * (0.3 + 0.7 * beat);
  const shield = shieldOf(r);
  g.lineJoin = "round";
  g.strokeStyle = C.ink;
  g.lineWidth = r * 0.5;
  g.stroke(shield);
  g.shadowBlur = 0;
  g.fillStyle = col;
  g.fill(shield);
  g.restore();
}

/** The crossed eye of one that will die. */
export function crossed(g: G, x: number, y: number, r: number, alpha: number): void {
  if (alpha < 0.02) return;
  const a = r * 0.55;
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = "#fbfdf2";
  g.fill();
  g.strokeStyle = C.pupil;
  g.lineCap = "round";
  g.lineWidth = 1.6;
  g.stroke();
  g.lineWidth = Math.max(2.8, r * 0.36);
  g.beginPath();
  g.moveTo(x - a, y - a);
  g.lineTo(x + a, y + a);
  g.moveTo(x + a, y - a);
  g.lineTo(x - a, y + a);
  g.stroke();
  g.restore();
}

/** Lids half down, on one that is tired: `down`, 0 to 1 of that. */
export function heavy(g: G, x: number, y: number, r: number, rot: number, down: number): void {
  if (down < 0.02) return;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const edge = lerp(-r * 1.1, r * 0.12, down);
  const half = Math.sqrt(Math.max(0, (r * 1.16) ** 2 - edge ** 2));
  g.beginPath();
  g.arc(0, 0, r * 1.16, Math.atan2(edge, -half), Math.atan2(edge, half));
  g.quadraticCurveTo(0, edge + r * 0.22, -half, edge);
  g.fillStyle = "#c9bfd1";
  g.fill();
  g.strokeStyle = C.pupil;
  g.lineWidth = Math.max(2, r * 0.3);
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-half, edge);
  g.quadraticCurveTo(0, edge + r * 0.22, half, edge);
  g.stroke();
  g.restore();
}

/** A shut eye, on one that sleeps. */
export function shut(g: G, x: number, y: number, r: number, rot: number, alpha: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.arc(0, 0, r * 1.14, 0, TAU);
  g.fillStyle = "#c9bfd1";
  g.fill();
  g.strokeStyle = C.pupil;
  g.lineWidth = Math.max(2, r * 0.3);
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-r * 0.8, 0);
  g.quadraticCurveTo(0, r * 0.85, r * 0.8, 0);
  g.stroke();
  g.restore();
}

/** The slow breath of one that sleeps: a bubble at its mouth that fills, lets go and rises. `t`: 0 to 1 of a breath. */
export function breath(g: G, x: number, y: number, t: number, alpha: number): void {
  if (alpha < 0.02) return;
  const r = 7.5 * smooth(0, 0.5, t);
  const up = smooth(0.5, 1, t);
  g.save();
  g.globalAlpha *= alpha * (1 - smooth(0.78, 1, t));
  g.beginPath();
  g.arc(x + 6 * Math.sin(up * 5), y - 46 * up, Math.max(0.5, r), 0, TAU);
  g.fillStyle = "rgba(252,255,245,.2)";
  g.fill();
  g.strokeStyle = C.foam;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

/** A loss as it lands: its number leaves the one who takes it, and is gone. `t`: 0 to 1 of its flight; `px` its size. */
export function loss(g: G, x: number, y: number, says: string, px: number, col: string | "held", t: number, struck = false): void {
  // What a blow takes is there at once, larger than it stays; anything else comes up out of nothing.
  const k = struck ? 1 + 0.45 * (1 - late(clamp(t * 5))) : 0.7 + 0.5 * late(clamp(t * 5)) - 0.2 * smooth(0.2, 0.45, t);
  g.save();
  g.globalAlpha *= 1 - smooth(0.68, 1, t);
  g.translate(x, y);
  g.scale(k, k);
  g.font = `800 ${px}px ${FACE}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.strokeStyle = C.ink;
  if (col === "held") {
    // What a guard stopped stands in a shield, as the place it was sent to had one (`sign`).
    const shield = shieldOf(px * 0.8, Math.max(1, says.length * 0.62));
    g.lineWidth = px * 0.24;
    g.stroke(shield);
    g.fillStyle = C.leaf;
    g.fill(shield);
    g.fillStyle = C.ink;
    g.fillText(says, 0, px * 0.02);
  } else {
    g.lineWidth = px * 0.3;
    g.strokeText(says, 0, 0);
    g.fillStyle = col;
    g.fillText(says, 0, 0);
  }
  g.restore();
}

/** Light still swimming before the eyes of one that is Dazzled. */
export function dazzle(g: G, x: number, y: number, r: number, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.translate(x, y);
  g.strokeStyle = "#f8ffd0";
  g.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const a = clock * 1.8 + (TAU * i) / 5;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r * 0.42;
    const s = 5.5 + 2.5 * Math.sin(clock * 6 + i * 2);
    g.globalAlpha = alpha * (0.55 + 0.45 * Math.sin(a));
    for (const [col, w] of [[C.ink, 5], ["#f8ffd0", 2.6]] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(px - s, py); g.lineTo(px + s, py);
      g.moveTo(px, py - s); g.lineTo(px, py + s);
      g.stroke();
    }
  }
  g.restore();
}

/** A fish as a mark: a body and a tail, looking right. `r`: half its length. */
function littleFish(g: G, x: number, y: number, r: number, rot: number, alpha: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = C.ink;
  g.beginPath();
  g.ellipse(r * 0.16, 0, r * 0.8, r * 0.52, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(-r * 0.42, 0);
  g.lineTo(-r * 1.02, -r * 0.5);
  g.lineTo(-r * 0.86, 0);
  g.lineTo(-r * 1.02, r * 0.5);
  g.closePath();
  g.fill();
  g.fillStyle = C.paper;
  g.beginPath();
  g.arc(r * 0.52, -r * 0.12, r * 0.13, 0, TAU);
  g.fill();
  g.restore();
}

/** What an Act does, as its button shows it: it sinks another and grows, splits in two, fetches a card from home, or gives a stone. */
export type Deed = "sink" | "split" | "fetch" | "stone";
/** The Homesick Eel's case (skin/pool/fish.ts), `w` wide with its foot at `y`: brown, two straps and a lock. */
function suitcase(g: G, y: number, w: number): void {
  const h = w * 0.64;
  g.save();
  g.translate(0, y);
  g.lineJoin = "round";
  g.lineCap = "round";
  for (const [col, wide] of [[C.ink, 0.17], [C.paper, 0.07]] as const) {
    g.strokeStyle = col;
    g.lineWidth = w * wide;
    g.beginPath();
    g.moveTo(-w * 0.17, -h);
    g.quadraticCurveTo(-w * 0.16, -h - w * 0.2, 0, -h - w * 0.2);
    g.quadraticCurveTo(w * 0.16, -h - w * 0.2, w * 0.17, -h);
    g.stroke();
  }
  const box = new Path2D();
  box.roundRect(-w / 2, -h, w, h, w * 0.1);
  g.fillStyle = "#a8693c";
  g.fill(box);
  g.fillStyle = C.paper;
  for (const x of [-0.31, 0.31]) g.fillRect((x - 0.06) * w, -h, 0.12 * w, h);
  g.strokeStyle = C.ink;
  g.lineWidth = w * 0.055;
  g.stroke(box);
  g.fillStyle = "#e8c93c";
  g.fillRect(-w * 0.07, -h * 0.66, w * 0.14, h * 0.24);
  g.lineWidth = w * 0.035;
  g.strokeRect(-w * 0.07, -h * 0.66, w * 0.14, h * 0.24);
  g.restore();
}
/**
 * The green buttons that rise from the seabed for a fish with two things to do there (the owner, 2026-12-21: "when you drag
 * your fish down you see two green buttons, e.g. one for "eat" and one for the food-creation ability"): jaws that take
 * food, or what its Act does. `on`: the fish is over it.
 */
export function greenButton(g: G, x: number, y: number, r: number, kind: "eat" | Deed, on: number, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  const k = 1 + 0.14 * on;
  const t = (clock * 0.62) % 1;
  const pr = r * 0.17;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.scale(k, k);
  g.beginPath(); g.arc(0, 6, r + 3, 0, TAU); g.fillStyle = "rgba(27,65,53,.42)"; g.fill();
  g.beginPath(); g.arc(0, 0, r + 4, 0, TAU); g.fillStyle = C.ink; g.fill();
  const f = g.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
  f.addColorStop(0, on > 0.5 ? "#f4ffcf" : "#c8f06c");
  f.addColorStop(1, on > 0.5 ? "#c9f565" : "#8fc93a");
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = f; g.fill();
  if (on > 0.05) {
    g.strokeStyle = `rgba(252,255,245,${on})`;
    g.lineWidth = 5.5;
    g.beginPath(); g.arc(0, 0, r + 7, 0, TAU); g.stroke();
  }
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  if (kind === "eat") {
    const step = (t * 2) % 1;
    const gape = 0.12 + 0.62 * Math.abs(Math.cos(Math.PI * step));
    const hx = -r * 0.2;
    const R = r * 0.62;
    for (let i = 0; i < 3; i++) {
      const px = lerp(r * 0.62, 0, step) + i * r * 0.62 - r * 0.5;
      if (px > hx + R * 0.05) pearl(g, px, 0, pr, i);
    }
    g.fillStyle = C.ink;
    g.beginPath(); g.moveTo(hx - R * 0.12, 0); g.arc(hx, 0, R, gape, TAU - gape); g.closePath(); g.fill();
    g.fillStyle = C.paper;
    g.beginPath(); g.arc(hx + R * 0.02, -R * 0.52, R * 0.15, 0, TAU); g.fill();
  } else if (kind === "sink") {
    // One goes down, and the other is the bigger for it.
    const down = smooth(0.05, 0.6, t);
    littleFish(g, r * 0.3, lerp(-r * 0.3, r * 0.72, down), r * 0.27, 0.5 * down, 1 - smooth(0.4, 0.62, t));
    littleFish(g, -r * 0.2, -r * 0.02, r * lerp(0.32, 0.5, smooth(0.55, 0.72, t) - smooth(0.94, 1, t)), 0, 1);
  } else if (kind === "split") {
    const u = smooth(0.15, 0.6, t) - smooth(0.9, 1, t);
    for (const side of [-1, 1]) littleFish(g, 0, side * r * 0.36 * u, r * lerp(0.5, 0.36, u), 0, 1);
  } else if (kind === "fetch") {
    // A card she left at home comes up out of the case it carries.
    const up = smooth(0.1, 0.5, t);
    const [w, h] = [r * 0.52, r * 0.72];
    g.save();
    g.globalAlpha *= smooth(0.08, 0.2, t) * (1 - smooth(0.9, 1, t));
    g.translate(0, lerp(r * 0.3, -r * 0.42, up));
    g.rotate(0.12 * up);
    const card = new Path2D();
    card.roundRect(-w / 2, -h / 2, w, h, r * 0.07);
    g.fillStyle = C.paper;
    g.fill(card);
    g.strokeStyle = C.ink;
    g.lineWidth = r * 0.07;
    g.stroke(card);
    g.fillStyle = C.ink;
    g.fillRect(-w * 0.32, -h * 0.34, w * 0.64, h * 0.32);
    g.restore();
    suitcase(g, r * 0.72, r * 1.06);
  } else {
    // It gives a stone: that comes up out of it, and shines.
    const up = smooth(0.1, 0.55, t);
    littleFish(g, 0, r * 0.34, r * 0.42, 0, 1);
    const y = lerp(r * 0.2, -r * 0.42, up);
    const w = r * 0.24;
    g.globalAlpha *= smooth(0.08, 0.2, t) * (1 - smooth(0.9, 1, t));
    g.beginPath();
    for (let i = 0; i < 6; i++) g.lineTo(w * Math.cos((i / 6) * TAU + Math.PI / 6), y + w * Math.sin((i / 6) * TAU + Math.PI / 6));
    g.closePath();
    g.fillStyle = C.paper;
    g.fill();
    g.strokeStyle = C.ink;
    g.lineWidth = 4;
    g.lineJoin = "round";
    g.stroke();
  }
  g.restore();
}

export const late = (t: number): number => 1 - (1 - clamp(t)) ** 3;
export const quick = (t: number): number => t * t;
