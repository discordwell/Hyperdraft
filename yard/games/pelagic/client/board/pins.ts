// Where each number and each thing that can be pressed stands on the page, as the animals move (live.ts puts them there
// every frame) or at rest (the page's first frame, and a page with no stage). All in the stage's units.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Board } from "./board.ts";
import type { Measure, Pt } from "./measure.ts";
import { along, clamp, lerp, letter } from "./measure.ts";
import type { Rest } from "./stand.ts";
import type { Scene } from "./scene.ts";

export type Pin = Pt & { readonly rot?: number; readonly fade?: number; readonly z?: number };
/** A figure as its number needs to know it. */
type Body = Pt & { readonly w: number; readonly h: number; readonly beside: number; readonly sleep: number; readonly fade: number; readonly up: number };

/** The height of a creature's numbers, in the stage's units. */
export const plateH = (m: Measure): number => (letter(m, 20, 13) / m.k) * 1.46;

/** The numbers under a creature; beside it where bodies stand close; turned with it when it lies over. */
function plateOf(c: Body, hers: boolean, m: Measure): Pin {
  const size = letter(m, 20, 13) / m.k;
  const under = c.h * 0.5 + size * 0.42;
  const back = hers ? -1 : 1;
  const side = c.x + back * (c.w * 0.5 + size * 1.15);
  const t = clamp(c.sleep);
  const b = clamp(c.beside);
  return { x: lerp(lerp(c.x + (hers ? 0 : 6), side, b), c.x - (c.h * 0.5 + size * 0.5), t), y: lerp(lerp(c.y + under, c.y, b), c.y, t), rot: (t * Math.PI) / 2, fade: c.fade, z: c.up > 0.5 ? 1 : 0 };
}

function pins(b: Board, m: Measure, body: (id: FigureId) => Body | null, run: (id: number) => Pt | null): ReadonlyMap<string, Pin> {
  const out = new Map<string, Pin>();
  const size = letter(m, 20, 13) / m.k;
  const each = (fig: FigureId, hers: boolean): void => {
    const c = body(fig);
    if (c === null) return;
    out.set(`fig:${fig}`, { x: c.x, y: c.y, fade: c.fade });
    const p = plateOf(c, hers, m);
    out.set(`plate:${fig}`, p);
    // What is said of it with MATH on stands past its numbers, away from its body.
    out.set(`note:${fig}`, c.beside > 0.5 ? { x: p.x, y: p.y + size * 1.36, fade: c.fade } : { x: p.x + (hers ? 1 : -1) * size * 2.7, y: p.y, fade: c.fade });
  };
  for (const f of b.fish) each(f.fig, true);
  for (const k of b.kin) each(k.fig, false);
  if (b.hunter !== null) {
    const c = body(b.hunter.fig);
    if (c !== null) out.set(`fig:${b.hunter.fig}`, { x: c.x, y: c.y, fade: c.fade });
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
      return a === undefined ? null : { x: a.x, y: a.y, w: a.w, h: a.h, beside: a.beside, sleep: a.sleep, fade: a.gone ? 0 : clamp(a.fade), up: a.up };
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
  );
}

export function restPins(b: Board, m: Measure, rest: Rest): ReadonlyMap<string, Pin> {
  const strikers = b.fish.filter((f) => f.order.kind === "s").length;
  const lined = b.kin.filter((k) => k.holds !== null).length;
  const beside = (id: FigureId): number => {
    const f = b.fish.find((x) => x.fig === id);
    if (f !== undefined) return (f.order.kind === "s" && strikers > 3) || ((f.order.kind === "g" || f.pulled !== null) && b.lanes.length > 1) ? 1 : 0;
    const k = b.kin.find((x) => x.fig === id);
    return k !== undefined && (k.holds !== null ? lined > 3 : k.does === "strike" && b.lanes.length > 4) ? 1 : 0;
  };
  return pins(
    b,
    m,
    (id) => {
      const p = rest.figures.get(id);
      const lies = b.kin.find((k) => k.fig === id)?.tapped === true || b.fish.find((f) => f.fig === id)?.tapped === true;
      return p === undefined ? null : { ...p, beside: beside(id), sleep: lies ? 1 : 0, fade: 1, up: 0 };
    },
    (id) => {
      const f = b.fish.find((x) => x.id === id);
      const c = f === undefined ? undefined : rest.figures.get(f.fig);
      const by = b.kin.find((k) => k.holds?.fish === id);
      const k = by === undefined ? undefined : rest.figures.get(by.fig);
      if (c === undefined) return null;
      return k === undefined ? { x: m.hunter.x - 190, y: lerp(c.y, m.hunter.y, 0.8) } : { x: lerp(c.x + c.w * 0.5, k.x - k.w * 0.5, 0.5), y: lerp(c.y, k.y, 0.5) };
    },
  );
}
