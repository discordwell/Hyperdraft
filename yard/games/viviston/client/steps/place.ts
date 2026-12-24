// Where everybody stands in one of the small drawings, and what is written on them.

import type { Body, Frame } from "./play.ts";
import type { Role } from "./scenes.ts";

/** One drawing, in its own units. */
export const W = 150, H = 122;
export const SHIP = { y: 36, r: 24 }, PALM = 30, BOX = 13;
/** How high the hands stand along the bottom. */
export const HOME = 96;
export type Spot = { readonly x: number; readonly y: number };

const isAbove = (b: Body): boolean => b.is === "ship" || b.is === "wound" || b.is === "rib" || b.is === "person";
const isThing = (b: Body): boolean => b.is === "box" || b.is === "wreck";
/** Those that stand above: what a hand goes up to. A wreck that no hand holds is where its ship was. */
const above = (bodies: readonly Body[]): readonly Body[] => { const rank = (b: Body): number => (b.is === "person" ? 0 : b.is === "wound" || b.is === "rib" ? 1 : 2); return bodies.filter((b) => isAbove(b) || b.is === "wreck" && !bodies.some((h) => h.on.includes(b.role))).sort((a, b) => rank(a) - rank(b)); };
/** A hand that a ship broke in: it stays where that ship was, with the wreck on its palm. */
const stays = (h: Body, bodies: readonly Body[]): Body | undefined => bodies.find((b) => b.is === "wreck" && (b.role === "f" || b.role === "g") && h.on.includes(b.role));
/** The hands that are not up at something, down each chain from the one that nobody holds. */
export function chains(bodies: readonly Body[]): readonly Role[] {
  const row: Role[] = [], hands = bodies.filter((b) => b.is === "hand"), on = (h: Body): Body | undefined => bodies.find((b) => h.on.includes(b.role));
  const down = (h: Body): void => { const next = on(h); if (row.includes(h.role) || next !== undefined && isAbove(next) || stays(h, bodies) !== undefined) return; row.push(h.role); if (next?.is === "hand") down(next); };
  for (const h of hands) if (!hands.some((o) => o.on.includes(h.role))) down(h);
  return row;
}
/** How many stand above in this step, or did. */
export const ups = (f: Frame): number => above(f.bodies).length + f.bodies.filter((h) => stays(h, f.bodies) !== undefined).length;
/** Nothing is shown in this step but one that stands above, the hands on it, and at the most one more that holds nothing. */
export const alone = (f: Frame): boolean => { const row = chains(f.bodies); return ups(f) <= 1 && row.length <= 1 && f.bodies.every((b) => b.is !== "box" && (b.role !== row[0] || b.on.length === 0)); };
/** Containers on her back lie in a stack at the left. */
const stacked = (bodies: readonly Body[]): readonly Body[] => bodies.filter((b) => b.is === "box" && b.back === true);
/**
 * Where each stands: ships above, and wounds and people, what holds one of them under it, the rest along the bottom, a hand that holds
 * a hand to the left of it. `of`: the most that stand above in any of the three. `middle`: they are few enough in all of them to stand
 * in the middle.
 */
export function stand({ bodies, arrow }: Pick<Frame, "bodies" | "arrow">, of: number, middle: boolean): ReadonlyMap<Role, Spot> {
  const at = new Map<Role, Spot>(), get = (r: Role | null | undefined): Body | undefined => bodies.find((b) => b.role === r);
  const up = above(bodies), hands = bodies.filter((b) => b.is === "hand"), row = chains(bodies), stack = stacked(bodies);
  const across = of > 2 ? [26, W / 2, W - 26] : of === 2 ? [38, W - 38] : [middle ? W / 2 : W - 36];
  // A ship keeps its side though the other is gone.
  const side = (r: Role, i: number): number => across[of === 2 && up.length < 2 ? (r === "g" ? 1 : 0) : i] ?? across[0] ?? W / 2;
  up.forEach((b, i) => at.set(b.role, { x: side(b.role, i), y: SHIP.y }));
  for (const h of hands) { const w = stays(h, bodies); if (w !== undefined) at.set(h.role, { x: side(w.role, 0), y: HOME - 6 }); }
  for (const b of up) { const on = hands.filter((h) => h.on[0] === b.role), x = at.get(b.role)?.x ?? 0; on.forEach((h, i) => at.set(h.role, { x: h.on.length > 1 ? (x + (at.get(h.on[1] as Role)?.x ?? x)) / 2 : x + (i - (on.length - 1) / 2) * 34, y: HOME - 6 })); }
  // A chain that is swung goes slantwise up at the ship.
  const swung = arrow !== null && get(get(arrow[0])?.on[0])?.is === "hand" && get(arrow[1])?.is === "ship", gap = row.length > 2 ? 44 : 50, from = stack.length > 0 ? 62 : middle ? W / 2 - 46 : 22;
  row.forEach((r, i) => at.set(r, of > 1 ? { x: W / 2 + (i - (row.length - 1) / 2) * gap, y: HOME } : swung ? { x: 18 + (i * (row.length > 2 ? 58 : 46)) / (row.length - 1), y: HOME + 4 - (i * 20) / (row.length - 1) } : { x: from + i * gap, y: HOME }));
  // What has filled the bay that is shown lies under it (asked for so, 2026-12-24).
  const bay = up.find((b) => b.is === "rib"), pile = of > 1 ? (bay === undefined ? W / 2 : (at.get(bay.role)?.x ?? W / 2)) : 20;
  stack.forEach((b, i) => at.set(b.role, { x: pile, y: HOME + 8 - (stack.length - 1 - i) * (BOX + 1) }));
  for (const b of bodies) if (isThing(b) && !at.has(b.role)) {
    // Held by two, it lies between them.
    const [h, h2] = hands.filter((o) => o.on.includes(b.role)), one = h === undefined ? undefined : at.get(h.role), two = h2 === undefined ? undefined : at.get(h2.role), p = one === undefined || two === undefined ? one : { x: (one.x + two.x) / 2, y: one.y - 5 }, over = b.over === undefined ? undefined : at.get(b.over);
    // In the air it comes at its ship from the side; let go of, it hangs between the hands and the ships.
    at.set(b.role, over !== undefined ? { x: of > 1 ? W / 2 : over.x - 44, y: 20 } : p !== undefined ? { x: p.x, y: p.y - PALM / 2 - BOX / 2 - 1 } : { x: of > 1 ? W / 2 : 40, y: 66 });
  }
  return at;
}
/** A place along the bottom where nobody stands, for what has none of its own: the first of these. */
export const spare = (at: ReadonlyMap<Role, Spot>, places: readonly number[], room: number): number => places.find((x) => [...at.values()].every((p) => p.y < 70 || Math.abs(p.x - x) >= room)) ?? places[0] ?? W / 2;

/** Where the change of a number stands: beside it, on the side where no hand is and no arrow comes from. */
export function beside(b: Body, at: ReadonlyMap<Role, Spot>, of: number, from: Spot | null): Spot {
  const p = at.get(b.role) ?? { x: 0, y: 0 }, right = p.x >= W / 2, below = [...at.entries()].some(([r, q]) => r !== b.role && Math.abs(q.x - p.x) < 20 && q.y > p.y + 20);
  if (b.is === "ship") return of > 1 ? { x: p.x + (right ? 24 : -24), y: p.y + 14 } : !below ? { x: p.x + 14, y: p.y + 28 } : from !== null && from.x < p.x - 20 ? { x: p.x - 46, y: p.y + (written(b).ring === null ? -12 : 3) } : { x: p.x - 28, y: p.y + 28 };
  if (b.is === "wound" || b.is === "rib") return below ? { x: p.x + (right ? -28 : 28), y: p.y + 19 } : { x: p.x, y: p.y + 32 };
  const under = [...at.entries()].some(([r, q]) => r !== b.role && Math.abs(q.x - p.x) < 20 && q.y < p.y && q.y > p.y - 40);
  return from === null || from.x <= p.x ? { x: p.x + 25, y: p.y } : under ? { x: p.x - 25, y: p.y } : { x: p.x - 11, y: p.y - 17 };
}

/** The number on it, and for a ship that is held how far that is from catching it. */
export const written = (b: Body): { readonly n: string; readonly ring: string | null } => ({ n: b.n === null ? "" : `${b.n}`, ring: b.caught === true ? "caught" : (b.grip ?? 0) > 0 ? `${b.grip} of ${b.pull}` : null });
export const change = (n: number): string => (n < 0 ? `−${-n}` : `+${n}`);
/** Whether that is good for her. A ship only loses. */
export const gains = (b: Pick<Body, "is">, n: number): boolean => (b.is === "wound" ? n < 0 : n > 0);
