// What they take things of ours with: a hook, a magnet, a scoop, a net, a noose, each on a line from its ship (asked for by the lead, 2026-12-23). The ship comes a part of the way, its tool goes the rest
// and brings home what it has. Which ship has which is in client/weapons.ts.
import type { Takes } from "../weapons.ts";
import type { Spot } from "./arms-types.ts";
import { box, chain, turned, wheel } from "./blows.ts";
import type { G, P, Part, Shape } from "./castings.ts";
import { bar, put } from "./castings.ts";
import { MAGNET, SCOOP } from "./forms.ts";
import type { Metal } from "./metal.ts";
import type { Away } from "./strikes.ts";

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const up = (a: number, b: number, t: number): number => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

type Pose = { /** How far the ship has come toward it, 0 to 1. */ readonly near: number; /** How far the tool is out on its line. */ readonly out: number; /** How wide it stands open. */ readonly open: number; /** How it swings, in radians. */ readonly turn: number };
/** Places are in points from the middle of what is taken; the ship is at y = -long. Seconds are from the moment it has it: before that they are less than 0. */
type Tool = {
  readonly sets: number; readonly stays: number; readonly home: number;
  pose(t: number): Pose;
  draw(g: G, p: Pose, long: number, now: number, m: Metal): void;
  /** What of it lies over a wrist. */ front?(g: G, p: Pose): void;
  /** It is held ready also while nobody knows whom it will be for. */ readonly always?: boolean;
  /** What it has taken goes on hanging in it. */ readonly keeps?: boolean;
};
const there = (t: number, sets: number, stays: number, home: number): number => (t < 0 ? up(-sets, 0, t) : 1 - up(stays, stays + home, t));

/** Twisted steel, round, the sun on its upper left side whichever way it runs. */
const cable = (g: G, pts: Shape, wide = 3.6): void => {
  const q = g.getTransform(), k = 1 / (q.a * q.d - q.b * q.c || 1), size = Math.sqrt(Math.abs(1 / k)), off = wide * 0.2 * size * k, x = (q.c - q.d) * off, y = (q.b - q.a) * off, line = (w: number, c: string, dx = 0, dy = 0): void => { g.beginPath(); pts.forEach(([u, v], i) => (i === 0 ? g.moveTo(u + dx, v + dy) : g.lineTo(u + dx, v + dy))); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  g.lineCap = "round"; g.lineJoin = "round"; line(wide + 3, "rgba(4,6,9,.24)"); line(wide + 1.2, "rgba(4,6,9,.4)"); line(wide, "#545d65"); line(wide * 0.66, "#8b949a", x * 0.6, y * 0.6); line(wide * 0.3, "#eceeea", x, y);
};
/** An iron hook as large as its ship: the bow of it goes under what it takes. */
const HOOK = ((): Part => { const at = (i: number, side: 1 | -1): P => { const s = i / 26, a = -Math.PI / 2 + s * Math.PI * 1.62, half = s < 0.55 ? 6 + 5 * (s / 0.55) : 11 * (1 - (s - 0.55) / 0.45) ** 0.7; return [Math.cos(a) * (34 + side * half), 8 + Math.sin(a) * (34 + side * half)]; }; return { pts: [[-6, -88], [6, -88], ...Array.from({ length: 27 }, (_, i) => at(i, 1)), ...Array.from({ length: 27 }, (_, i) => at(26 - i, -1))], bevel: 6, keen: [[24, 33]], ground: 5 }; })();
const EYE: Part = { pts: wheel(11, 18), holes: [wheel(5, 14)] };
const CLASP: Part = { pts: box(-5, -11, 10, 13), bevel: 2.4 };
const loop = (g: G, p: Pose, from: number, to: number): void => { const w = 17 + 40 * p.open, h = 8 + 13 * p.open; cable(g, Array.from({ length: 21 }, (_, i): P => { const a = from + ((to - from) * i) / 20; return [Math.cos(a) * w, Math.sin(a) * h]; }), 4.4); };

export const TOOLS: Readonly<Record<Takes, Tool>> = {
  // It swings out on its chain, bites, and is hauled in.
  hook: {
    sets: 0.7, stays: 0.12, home: 0.7, keeps: true,
    pose: (t) => ({ near: 0.3 * there(t, 0.7, 0.12, 0.7), out: t < 0 ? up(-0.6, -0.04, t) : 1 - up(0.12, 0.82, t), open: 1, turn: t < 0 ? 0.5 * Math.sin((t + 0.7) * 6.4) * up(-0.7, -0.5, t) * (1 - up(-0.2, 0, t)) : -0.12 * Math.sin(t * 24) * Math.exp(-t * 7) }),
    draw: (g, p, long, _now, m) => { chain(g, m, -long + 6, -100); g.save(); g.translate(0, -90); g.rotate(p.turn); g.translate(0, 90); put(g, m, HOOK); g.translate(0, -92); put(g, m, EYE); g.restore(); },
  },
  // It hangs over the thing for a moment, and the thing is on it.
  magnet: {
    sets: 0.7, stays: 0.14, home: 0.7,
    pose: (t) => ({ near: 0.35 * there(t, 0.7, 0.14, 0.7), out: t < 0 ? 0.84 * up(-0.65, -0.2, t) + 0.16 * clamp((t + 0.07) / 0.07) : 1 - up(0.14, 0.84, t), open: up(-0.3, -0.05, t), turn: 0.08 * Math.sin(t * 9) }),
    draw: (g, p, long, _now, m) => {
      if (long > 124) cable(g, [[0, -long], [0, -122]]); for (const x of [-32, 32]) cable(g, [[0, -122], [x, -74]], 2.4);
      for (const part of [MAGNET.bell, MAGNET.yoke, MAGNET.mouth, MAGNET.pole]) put(g, m, part);
      // Its face lights up as the current is let in.
      if (p.open > 0) { g.save(); g.globalAlpha *= p.open; g.lineCap = "round"; for (const [w, c] of [[9, "rgba(168,204,232,.18)"], [5, "rgba(188,216,238,.34)"], [2, "#e4edf3"]] as const) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-46, -27); g.lineTo(46, -27); g.stroke(); } g.restore(); }
    },
  },
  // On a long rail it goes under the thing, and lifts.
  scoop: {
    sets: 0.7, stays: 0.1, home: 0.65,
    pose: (t) => ({ near: 0.3 * there(t, 0.7, 0.1, 0.65), out: t < 0 ? up(-0.65, -0.08, t) : 1 - up(0.1, 0.75, t), open: 1, turn: t < 0 ? 0.42 * (1 - up(-0.22, 0, t)) : -0.12 * up(0, 0.14, t) }),
    draw: (g, p, long, _now, m) => { for (const x of [-7, 7]) { g.save(); g.translate(x, 0); bar(g, m, SCOOP.rail, -long, -112); g.restore(); } g.save(); g.translate(0, -118); g.rotate(p.turn); g.translate(0, 118); for (const part of [SCOOP.back, SCOOP.boom, SCOOP.shell, SCOOP.cheek, SCOOP.knee, SCOOP.pin]) put(g, m, part); g.restore(); },
  },
  // It spreads in the way of what we throw, and draws shut round it.
  net: {
    sets: 0.32, stays: 0.12, home: 0.6, always: true, keeps: true,
    pose: (t) => ({ near: 0, out: t < 0 ? up(-0.32, 0, t) : 1 - up(0.12, 0.72, t), open: t < 0 ? up(-0.32, -0.06, t) : 1 - up(0, 0.22, t), turn: 0 }),
    draw: (g, p, long) => {
      const top = 14 + 52 * p.open, wide = 40 + 34 * p.open, deep = 46, at = (u: number, v: number): P => { const w = top + (wide - top) * Math.sin(Math.min(1, v * 1.7) * (Math.PI / 2)); return [u * w * (1 - Math.max(0, v - 0.55) ** 1.5 * 2.1), -56 + (deep + 56) * v + 7 * (1 - u * u) * v]; };
      for (const x of [-1, 1]) cable(g, [[0, Math.min(-long, -76)], [x * top, -56]], 2.4);
      const row = (f: (k: number) => P): Shape => Array.from({ length: 13 }, (_, i) => f(i / 12)); for (let i = -3; i <= 3; i++) cable(g, row((k) => at(i / 3, k)), 1.5); for (let i = 1; i <= 5; i++) cable(g, row((k) => at(2 * k - 1, i / 6)), 1.5); cable(g, row((k) => at(2 * k - 1, 0)), 3.4);
    },
  },
  // An open loop of cable falls over the wrist and is drawn tight; then it hauls.
  noose: {
    sets: 0.65, stays: 0.06, home: 0.65, keeps: true,
    pose: (t) => ({ near: 0.3 * there(t, 0.65, 0.06, 0.65), out: t < 0 ? up(-0.6, -0.16, t) : 1 - up(0.06, 0.68, t), open: 1 - up(-0.14, 0.02, t), turn: 0 }),
    draw: (g, p, long, _now, m) => { const h = 8 + 13 * p.open; if (long > h) cable(g, [[0, -long], [0, -h]]); loop(g, p, -Math.PI, 0); g.save(); g.translate(0, -h); put(g, m, CLASP); g.restore(); },
    front: (g, p) => loop(g, p, 0, Math.PI),
  },
};

/** A ship with its tool, and what it is for: a thing, or a hand of hers. */
export type Taker = { readonly id: string; readonly tool: Takes; readonly what: string | null; /** Its middle and its bow, from there, as it hangs in its place. */ readonly bow: Spot; /** 1 an ordinary ship's. */ readonly size: number; /** Its bow holds what it strikes with: this hangs under its belly. */ readonly belly: boolean; /** Draws what hangs in it, 0 as it lay there to 1 in the hold. */ readonly load: ((g: G, stowed: number) => void) | null; /** What it took stays in its tool for all to see. */ readonly keeps: boolean; /** Her hands lie on its ship: what it has hangs over them, or nobody sees it. */ readonly gripped: boolean; /** Its tool is a part of its picture, and is not drawn here. */ readonly painted: boolean };
/** What is on its way for something: seconds since it had it, less than 0 before that, how things stand with it, where the middle of what is taken is, and where the tool is. */
export type Taking = { readonly t: number; readonly p: Pose; readonly to: Spot; readonly at: Spot };
type Haul = Taker & { readonly at: number; readonly lead: number; to: Spot; /** A hand is taken by the wrist: that far from its palm. */ readonly off: Spot; readonly still: boolean };
type Place = (id: string) => Spot;
const turn = (p: Spot, a: number): Spot => { const [[x, y]] = turned([[p.x, p.y]], a) as [P]; return { x, y }; };
/** Seconds it is seen at least, for whoever is spared the movement. */
const SEEN = 0.4;
/** How large it is while it hangs at the bow. */
const SMALL = 0.55;

export class Hauls {
  private all: Haul[] = []; private readonly held = new Map<string, { by: Taker; how: number }>(); private readonly tied = new Map<string, number>();
  /** It has it in `lead` seconds. */
  add(by: Taker, to: Spot, off: Spot, now: number, lead: number, still = false): void { this.all.push({ ...by, to, off, at: now + lead, lead: Math.max(0.05, lead), still }); }
  /** Who will take something this turn, or stands ready to, has its tool out at the bow for all to see. */
  ready(some: readonly Taker[], dt: number): void {
    for (const by of some) { const had = this.held.get(by.id); if (had === undefined) this.held.set(by.id, { by, how: 0 }); else had.by = by; }
    for (const [id, h] of this.held) { const on = some.some((s) => s.id === id); h.how += (Number(on) - h.how) * (1 - Math.exp(-dt * 5)); if (!on && h.how < 0.01) this.held.delete(id); }
  }
  private pose(s: Haul, now: number): Pose { const { sets, pose } = TOOLS[s.tool]; if (s.still) return pose(now >= s.at ? 0.05 : -99); return pose(now < s.at ? ((now - s.at) * sets) / Math.min(sets, s.lead) : now - s.at); }
  /** Where the line comes out of the hull, and where the tool is. */
  private line(by: Taker, to: Spot | null, out: number, at: Spot, lean: number, z: number): { readonly from: Spot; readonly tip: Spot } {
    const b = turn(by.bow, lean), far = Math.max(1, Math.hypot(b.x, b.y)), held = this.held.has(by.id), hangs = by.painted ? 1 : held && !by.belly ? 1 + (46 * z * by.size) / far : 0.5, rest = { x: at.x + b.x * hangs, y: at.y + b.y * hangs + (held && by.belly && !by.painted ? 54 * z * by.size : 0) };
    return { from: { x: at.x + 0.5 * b.x, y: at.y + 0.5 * b.y }, tip: to === null ? rest : { x: rest.x + (to.x - rest.x) * out, y: rest.y + (to.y - rest.y) * out } };
  }
  /** Where everybody is who is out of place for it, over those that `had` left theirs already: the ships, and a hand that is hauled off. `gone`: that one is with them now. */
  away(now: number, had: ReadonlyMap<string, Away>, home: Place, z: number, gone: (hand: string) => void): ReadonlyMap<string, Away> {
    this.all = this.all.filter((s) => { const { stays, home: back } = TOOLS[s.tool], on = now < s.at + (s.still ? SEEN : stays + back); if (!on && s.what?.[0] === "a") gone(s.what); return on; });
    if (this.all.length === 0) return had;
    const out = new Map(had);
    for (const s of this.all) {
      const p = this.pose(s, now), q = home(s.id), a = out.get(s.id) ?? { x: 0, y: 0, lean: 0, how: 0 }, near = s.still ? 0 : p.near * (1 - a.how); if (now < s.at && s.what !== null) { const w = home(s.what); s.to = { x: w.x + s.off.x, y: w.y + s.off.y }; }
      const moved = { ...a, x: a.x + (s.to.x - q.x) * near, y: a.y + (s.to.y - q.y) * near }; out.set(s.id, moved);
      if (s.what?.[0] === "a" && now >= s.at && !s.still) { const { tip } = this.line(s, s.to, p.out, { x: q.x + moved.x, y: q.y + moved.y }, moved.lean, z); out.set(s.what, { x: tip.x - s.to.x, y: tip.y - s.to.y, lean: 0, how: 0 }); }
    }
    return out;
  }
  /** What a ship is taking, for a picture that shows it itself. */
  doing(id: string, now: number, at: Place, away: ReadonlyMap<string, Away>, z: number): Taking | null {
    const s = this.all.find((q) => q.id === id); if (s === undefined) return null;
    const p = this.pose(s, now); return { t: s.still ? (now >= s.at ? 0.05 : -99) : now - s.at, p, to: s.to, at: this.line(s, s.to, p.out, at(id), away.get(id)?.lean ?? 0, z).tip };
  }
  /** `over`: what lies over her hands. `at`: where a ship is now. */
  draw(g: G, over: G, now: number, runs: number, at: Place, away: ReadonlyMap<string, Away>, z: number, seen: (id: string) => number, metal: (id: string) => Metal): void {
    const one = (by: Taker, p: Pose, to: Spot | null, alpha: number, has: boolean): void => {
      if (by.painted) return; // its picture shows its tool, and what it has
      const { from, tip } = this.line(by, to, p.out, at(by.id), away.get(by.id)?.lean ?? 0, z), k = z * by.size * (SMALL + (1 - SMALL) * up(0, 0.5, p.out)), long = Math.hypot(tip.x - from.x, tip.y - from.y) / k, way = Math.atan2(tip.y - from.y, tip.x - from.x) - Math.PI / 2, tool = TOOLS[by.tool], on = to === null && by.gripped && by.load !== null ? over : g;
      if (has && by.load !== null) { on.save(); on.globalAlpha *= alpha * (by.keeps ? 1 : up(0, 0.18, p.out)); on.translate(tip.x, tip.y); by.load(on, 1 - up(0, 0.5, p.out)); on.restore(); }
      for (const [c, draw] of [[on, () => tool.draw(on, p, long, runs, metal(by.id))], [over, () => tool.front?.(over, p)]] as const) { c.save(); c.globalAlpha *= alpha; c.translate(tip.x, tip.y); c.rotate(way); c.scale(k, k); draw(); c.restore(); }
    };
    for (const [id, h] of this.held) if (h.how > 0.02 && !this.all.some((s) => s.id === id)) one(h.by, TOOLS[h.by.tool].pose(-99), null, h.how * seen(id), true);
    for (const s of this.all) if (!s.still || now >= s.at) one(s, this.pose(s, now), s.to, seen(s.id) * (this.held.has(s.id) ? 1 : up(0, 0.12, this.pose(s, now).out)), now >= s.at);
  }
  /** A hand that a ship has fast: the loop round its wrist, and the line to that ship. */
  tie(g: G, over: G, hand: string, wrist: Spot, ship: Spot, now: number, z: number, m: Metal): void {
    const since = this.tied.get(hand) ?? now; this.tied.set(hand, since); const p: Pose = { near: 0, out: 1, open: 0.9 * (1 - up(0, 0.3, now - since)), turn: 0 }, dx = wrist.x - ship.x, dy = wrist.y - ship.y;
    for (const [c, draw] of [[g, () => TOOLS.noose.draw(g, p, Math.hypot(dx, dy) / z, now, m)], [over, () => TOOLS.noose.front?.(over, p)]] as const) { c.save(); c.translate(wrist.x, wrist.y); c.rotate(Math.atan2(dy, dx) - Math.PI / 2); c.scale(z, z); draw(); c.restore(); }
  }
  loose(hands: ReadonlySet<string>): void { for (const id of this.tied.keys()) if (!hands.has(id)) this.tied.delete(id); }
}
