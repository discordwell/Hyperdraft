// The weapons of a fight before it is seen: what its ships hold ready is drawn where nobody looks until every part of it is cast and lit, so that nothing is missing when the page opens (asked for
// so, 2026-12-23).
import { takesOf, weaponOf } from "../weapons.ts";
import { comes } from "./foes.ts";
import { metalOf, slotOf, whole } from "./metal.ts";
import { type Away, Strikes } from "./strikes.ts";
import { Hauls } from "./takes.ts";

const NOWHERE: ReadonlyMap<string, Away> = new Map();
/** One ship after the other, in the order given. `until`: so long the page waits for it; after that it takes a little of each frame. */
export async function forge(kinds: readonly string[], until = 0): Promise<void> {
  const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); if (g === null) return;
  const z = Math.min(innerWidth / 1728, innerHeight / 934), r = 92 * z, at = { x: 0, y: 0 }, bow = { x: -0.52 * r, y: 0.52 * r }, to = { x: -r, y: 4 * r }; const d = Math.min(2, devicePixelRatio || 1); g.scale(d, d);
  for (const id of new Set(kinds)) {
    const weapon = weaponOf(id), tool = takesOf(id); if (weapon === null && tool === null) continue; await comes(slotOf(id));
    const held = new Strikes(), falls = new Strikes(), hauls = new Hauls(), one = { id, bow, size: 1 };
    if (weapon !== null) { const aim = { ...one, weapon, to, fixed: false }; held.ready([aim], Infinity); falls.add(aim, 0, 0, true); falls.ready([aim], Infinity); }
    if (tool !== null) hauls.ready([{ ...one, tool, what: null, belly: false, load: null, keeps: false, gripped: false, painted: false }], Infinity);
    // As it is held and as it lands; and what turns, all the way round.
    await whole(() => { const m = metalOf(id); for (let i = 0; i < 12; i++) { for (const s of [held, falls]) s.draw(g, 0.01, i / 60, () => at, NOWHERE, z, () => 1, () => m); hauls.draw(g, g, 0.01, i / 60, () => at, NOWHERE, z, () => 1, () => m); } }, until);
  }
}
