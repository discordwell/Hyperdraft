// Where everybody stands in one of the small drawings, and what is written on them.

import type { Body, Frame } from "./play.ts";
import type { Role } from "./scenes.ts";

/** One drawing, in its own units. */
export const W = 150, H = 122;
export const SHIP = { y: 36, r: 24 }, PALM = 30, BOX = 13;
const HOME = 96;
export type Spot = { readonly x: number; readonly y: number };

/** The hands that hold no ship, down each chain from the one that nobody holds. */
export function chains(bodies: readonly Body[]): readonly Role[] {
  const row: Role[] = [], hands = bodies.filter((b) => b.is === "hand"), on = (h: Body): Body | undefined => bodies.find((b) => b.role === h.on);
  const down = (h: Body): void => { const next = on(h); if (row.includes(h.role) || next?.is === "ship") return; row.push(h.role); if (next?.is === "hand") down(next); };
  for (const h of hands) if (!hands.some((o) => o.on === h.role)) down(h);
  return row;
}
/** Where each stands: ships above, what holds a ship under it, the rest along the bottom, a hand that holds a hand to the left of it. `alone`: in none of the three is there anybody but a ship and the hands on it. */
export function stand({ bodies, arrow }: Frame, alone: boolean): ReadonlyMap<Role, Spot> {
  const at = new Map<Role, Spot>(), of = (r: Role | null | undefined): Body | undefined => bodies.find((b) => b.role === r);
  const ships = bodies.filter((b) => b.is === "ship"), hands = bodies.filter((b) => b.is === "hand"), row = chains(bodies);
  ships.forEach((s, i) => at.set(s.role, { x: ships.length > 1 ? (i === 0 ? 38 : W - 38) : alone ? W / 2 : W - 36, y: SHIP.y }));
  for (const s of ships) { const on = hands.filter((h) => h.on === s.role), x = at.get(s.role)?.x ?? 0; on.forEach((h, i) => at.set(h.role, { x: x + (i - (on.length - 1) / 2) * 34, y: HOME - 6 })); }
  // A chain that is swung goes slantwise up at the ship.
  const swung = arrow !== null && of(of(arrow[0])?.on)?.is === "hand" && of(arrow[1])?.is === "ship", gap = row.length > 2 ? 44 : 50;
  row.forEach((r, i) => at.set(r, ships.length > 1 ? { x: W / 2 + (i - (row.length - 1) / 2) * gap, y: HOME } : swung ? { x: 18 + (i * (row.length > 2 ? 58 : 46)) / (row.length - 1), y: HOME + 4 - (i * 20) / (row.length - 1) } : { x: 22 + i * gap, y: HOME }));
  for (const b of bodies) if (b.is === "box") { const h = hands.find((o) => o.on === b.role), p = h === undefined ? undefined : at.get(h.role); at.set(b.role, p === undefined ? { x: ships.length > 1 ? W / 2 : 22, y: HOME } : { x: p.x, y: p.y - PALM / 2 - BOX / 2 - 1 }); }
  return at;
}

/** The number on it, and for a ship that is held how far that is from catching it. */
export const written = (b: Body): { readonly n: string; readonly ring: string | null } => ({ n: `${b.n}`, ring: b.caught === true ? "caught" : (b.grip ?? 0) > 0 ? `${b.grip} of ${b.pull}` : null });
export const loss = (n: number): string => `−${n}`;
