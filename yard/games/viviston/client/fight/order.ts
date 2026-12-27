// Whose turn it is as a turn ends (asked for so, 2026-12-23): the ships strike one after the other, the first when her hands are through. Each winds up only as
// the one before it draws back.

import { weighs } from "../../ship/struck.ts";
import { type Ev, goesIn } from "./seam.ts";

/** Milliseconds: in which a blow is wound up; and which it stays where it landed before the next one is. */
const WINDS = 400, STAYS = 140;
type Told = { readonly at: number; readonly e: Ev };
/** `at`: when it comes now. `winds`: for so long before it lands it is wound up. `rests`: so long it stays where it landed. */
export type Turned = { at: number; winds?: number; rests?: number };

/**
 * `told`: by the time they come. `hits`: what is stopped at her or goes into her: whoever strikes next waits until she lies level. `strikes`: the blows of ships. `hands`: what
 * her hands do before them. `room`: how much longer all of it may take for the order; where that is not enough all of them are nearer to each other. `k`: how much quicker than usual she lies level.
 * `longer`: so many ms more a ship has for its first blow, whatever room there is.
 */
export function inTurn<B extends Told>(told: readonly B[], hits: (e: Ev) => boolean, strikes: (e: Ev) => boolean, hands: (e: Ev) => boolean, room: number, k: number, longer: (by: string) => number): { readonly of: ReadonlyMap<B, Turned>; readonly late: number } {
  const pass = (q: number): { readonly of: Map<B, Turned>; readonly late: number } => {
    const of = new Map<B, Turned>(), came = new Set<string>(); let late = 0, level = 0, free = 0, before = null as { readonly by: string; readonly order: string | null; readonly it: Turned; readonly from: number } | null;
    for (const b of told) {
      const { e } = b, it: Turned = { at: 0 }; if (hits(e)) late = Math.max(late, level - b.at); if (before === null && hands(e)) free = b.at + late;
      if (strikes(e)) {
        const by = e.by ?? "", stays = before === null ? 0 : STAYS; let from: number = before?.from ?? 0;
        if (by !== before?.by || /* a blow that another one gave the order for is a turn of its own (asked for so, 2026-12-24) */ (e.order ?? null) !== before.order) {
          const gap = b.at + late - free, wants = WINDS + stays - gap, more = Math.max(0, Math.max(0, wants) * q + Math.min(0, wants) + (came.has(by) ? 0 : longer(by))), all = gap + more; late += more; came.add(by);
          it.winds = Math.max(240, all - Math.min(stays, 0.3 * all)); if (before !== null) before.it.rests = Math.max(60, all - it.winds); from = b.at + late - it.winds;
        } else it.winds = b.at + late - from;
        free = b.at + late; before = { by, order: e.order ?? null, it, from };
      }
      it.at = b.at + late; of.set(b, it); if (goesIn(e)) level = it.at + 1000 * weighs(e.n ?? 0).level * k;
    }
    return { of, late };
  };
  const least = pass(0).late, whole = pass(1), over = whole.late - least; return over <= room ? whole : pass(Math.max(0, room) / over);
}
