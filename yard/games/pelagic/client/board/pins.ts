// Where each number and each thing that can be pressed stands on the page, as the animals move (live.ts puts them there
// every frame) or at rest (the page's first frame, and a page with no stage). All in the stage's units.

import type { FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { Board, Fish } from "./board.ts";
import type { Measure, Pt } from "./measure.ts";
import { along, clamp, lerp, letter } from "./measure.ts";
import type { Rest } from "./stand.ts";
import { placeOn, small } from "./saddle.ts";
import { tipOf } from "./skin-own.ts";
import { crowded, fishSize, hunterSize, kinSize, lies, roomy, struckAt } from "./stand.ts";
import type { Scene } from "./scene.ts";

export type Pin = Pt & { readonly rot?: number; readonly fade?: number; readonly z?: number };
/** A figure as its number needs to know it. */
type Body = Pt & { readonly w: number; readonly h: number; readonly beside: number; readonly lie: number; readonly fade: number; readonly up: number; /** It is a guest still on a back: its numbers are its host's. */ readonly rides?: boolean };

/** The height of a creature's numbers, in the stage's units. */
export const plateH = (m: Measure): number => (letter(m, 20, 13) / m.k) * 1.46;

/** The numbers under a creature, lying or not; beside it where bodies stand close; never out of the water. */
function plateOf(c: Body, hers: boolean, m: Measure): Pin {
  const size = letter(m, 20, 13) / m.k;
  const under = lerp(c.h, c.w * 0.94, clamp(c.lie)) * 0.5 + size * 0.42;
  const side = c.x + (hers ? -1 : 1) * (lerp(c.w, c.h, clamp(c.lie)) * 0.5 + size * 1.15);
  const b = clamp(c.beside);
  return { x: lerp(c.x + (hers ? 0 : 6), side, b), y: Math.min(lerp(c.y + under, c.y, b), m.H - size * 0.73 - 3), fade: c.fade, z: c.up > 0.5 ? 1 : 0 };
}

function pins(b: Board, m: Measure, body: (id: FigureId) => Body | null, seat: (host: Fish, i: number) => Pt | null, run: (id: number) => Pt | null, tip: (h: Body) => Pt): ReadonlyMap<string, Pin> {
  const out = new Map<string, Pin>();
  const each = (fig: FigureId, hers: boolean): void => {
    const c = body(fig);
    if (c === null) return;
    out.set(`fig:${fig}`, { x: c.x, y: c.y, fade: c.fade });
    const plate = plateOf(c, hers, m);
    out.set(`plate:${fig}`, c.rides === true ? { ...plate, fade: 0 } : plate);
  };
  for (const f of b.fish) each(f.fig, true);
  for (const f of b.fish) f.riders.forEach((g, i) => {
    const p = seat(f, i);
    if (p !== null) out.set(`fig:${g.fig}`, p);
  });
  for (const k of b.kin) each(k.fig, false);
  if (b.hunter !== null) {
    const c = body(b.hunter.fig);
    if (c !== null) out.set(`fig:${b.hunter.fig}`, { x: c.x, y: c.y, fade: c.fade });
    // Over the end of its tail, clear of the lines that leave it.
    if (c !== null && b.hunter.tail !== null) {
      const q = tip(c);
      out.set("tip", { x: q.x + 34, y: Math.max(20, q.y - 6), fade: c.fade });
    }
  }
  for (const f of b.fish) {
    const p = f.strike === null ? null : run(f.id);
    if (p !== null) out.set(`run:${f.id}`, p);
  }
  return out;
}

export function livePins(s: Scene): ReadonlyMap<string, Pin> {
  return pins(
    s.board,
    s.m,
    (id) => {
      const a = s.actor(id);
      // Its numbers stand under it as big as it is drawn: on a phone one that waits is drawn bigger (stand.ts `roomy`).
      const wide = a !== undefined && s.m.phone && id.startsWith("f") ? Math.max(1, a.s) : 1;
      return a === undefined ? null : { x: a.x, y: a.y, w: a.w * wide, h: a.h * wide, beside: a.beside, lie: a.lie, fade: a.gone ? 0 : clamp(a.fade), up: a.up, rides: a.on !== null || a.hangs !== null };
    },
    (f, i) => {
      const g = f.riders[i]!;
      const host = s.actor(f.fig);
      if (g.pale) return host === undefined ? null : placeOn(host, fishSize(g), i, f.riders.length, s.m);
      const a = s.actor(g.fig);
      return a === undefined ? null : { x: a.x, y: a.y, fade: a.gone ? 0 : clamp(a.fade) };
    },
    (id) => {
      const r = s.runs.get(id);
      if (r !== undefined && r.way !== null && r.free) {
        const q = along(r.way, r.way.len - 62);
        return { x: q.x, y: q.y };
      }
      const rope = [...s.ropes.values()].find((x) => x.fish === id && x.on);
      const k = rope === undefined ? undefined : s.actor(`e${rope.kin}`);
      const f = s.actor(`f${id}`);
      return k === undefined || f === undefined || rope === undefined ? null : { x: lerp(f.x + f.w * 0.5, k.x - k.w * 0.5, 0.5), y: lerp(f.y, k.y, 0.5) };
    },
    (h) => tipOf(s, h),
  );
}

export function restPins(b: Board, m: Measure, rest: Rest): ReadonlyMap<string, Pin> {
  const strikers = b.fish.filter((f) => f.order.kind === "s").length;
  const beside = (id: FigureId): number => {
    const f = b.fish.find((x) => x.fig === id);
    if (f !== undefined) return (f.order.kind === "s" && crowded(strikers)) || ((f.order.kind === "g" || f.pulled !== null) && b.lanes.length > 1) ? 1 : 0;
    const k = b.kin.find((x) => x.fig === id);
    return k !== undefined && (k.holds !== null ? crowded(strikers) : k.does === "strike" && b.lanes.length > 4) ? 1 : 0;
  };
  return pins(
    b,
    m,
    (id) => {
      const p = rest.figures.get(id);
      const down = b.kin.some((k) => k.fig === id && lies(k)) || b.fish.find((f) => f.fig === id)?.tapped === true;
      return p === undefined ? null : { ...p, beside: beside(id), lie: down ? 1 : 0, fade: 1, up: 0 };
    },
    (f, i) => {
      const p = rest.figures.get(f.fig);
      return p === undefined ? null : placeOn({ x: p.x, y: p.y, art: f.art, size: fishSize(f), s: p.w / fishSize(f).w, rot: f.tapped ? Math.PI / 2 : 0, f: 1 }, fishSize(f.riders[i]!), i, f.riders.length, m);
    },
    (id) => {
      const f = b.fish.find((x) => x.id === id);
      const c = f === undefined ? undefined : rest.figures.get(f.fig);
      const by = b.kin.find((k) => k.holds?.fish === id);
      const k = by === undefined ? undefined : rest.figures.get(by.fig);
      if (c === undefined) return null;
      const at = struckAt(b, m, 190);
      return k === undefined ? { x: at.x, y: lerp(c.y, at.y, 0.8) } : { x: lerp(c.x + c.w * 0.5, k.x - k.w * 0.5, 0.5), y: lerp(c.y, k.y, 0.5) };
    },
    (h) => tipOf({ tip: null }, h),
  );
}

/** What a finger or a pointer takes hold of each creature by, at rest, in px from the water's corner. */
export function boxesOf(b: Board, m: Measure, rest: Rest): ReadonlyMap<FigureId, Rect> {
  const at = restPins(b, m, rest);
  const out = new Map<FigureId, Rect>();
  const put = (fig: FigureId, size: { readonly w: number; readonly h: number }, least: { readonly w: number; readonly h: number }): void => {
    const p = at.get(`fig:${fig}`);
    const [w, h] = [Math.max(least.w, size.w * m.k), Math.max(least.h, size.h * m.k)];
    if (p !== undefined) out.set(fig, { x: p.x * m.k - w / 2, y: p.y * m.k - h / 2, w, h });
  };
  const tap = (px: number) => ({ w: px, h: px });
  if (b.hunter !== null) put(b.hunter.fig, { w: hunterSize(b).w * 0.9, h: hunterSize(b).h * 0.9 }, tap(0));
  // One that lies turned is as wide as it was high: what lights it round a held card, and takes the press, stands as it
  // does (Pelagic's screen, 2026-12-22: the rings lay flat across upright squid, over one another).
  for (const x of b.kin) put(x.fig, lies(x) ? { w: kinSize(x).h, h: kinSize(x).w } : kinSize(x), tap(m.phone ? PHONE.tap : 34));
  for (const f of b.fish) {
    const wide = roomy(f, m);
    // A little more than a tap on a phone: a fish set to guard is small, and is picked up again (2026-12-22).
    put(f.fig, { w: fishSize(f).w * wide, h: fishSize(f).h * wide }, tap(m.phone ? PHONE.tap + 8 : 34));
    for (const g of f.riders) put(g.fig, { w: fishSize(g).w * small(m) * wide, h: fishSize(g).h * small(m) * wide }, { w: 26, h: 22 });
  }
  return out;
}
