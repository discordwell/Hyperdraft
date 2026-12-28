// What a Heavy Lid keeps back: asked by the lid itself, and by whoever has to know which blows come (Swing Gate).

import type { Act, C, Card, Hand, SeenFoe } from "../../fight/types.ts";
import type { Way } from "../../rules/types.ts";

/** Whether a hand has these words, its own or learned. */
export const has = (a: Hand | Card, card: string, way?: Way): boolean =>
  [a, ...a.learned].some((l) => l.card === card && (way === undefined || l.way === way || l.way === "both"));
/** The largest of what a foe fires this turn; of equals the first. */
export const biggest = (f: SeenFoe): Act | undefined =>
  f.acts.reduce<Act | undefined>((p, q) => ((q.t === "shot" || q.t === "lob" || q.t === "blast") && (q.in ?? 0) <= 0 && q.n !== undefined && q.n > (p?.n ?? 0) ? q : p), undefined);
/** Whether the lid is on this foe: the one it holds, or with Every Lid all of that name. */
export const lidded = (c: C, a: Hand, f: SeenFoe): boolean => [...c.held(a), ...(String(a.memo["lid"] ?? "").startsWith(`${c.s.turn}:`) ? String(a.memo["lid"]).split(":")[1]!.split(",") : [])].some((id) => id === f.id || (c.foe(id)?.kind === f.kind && has(a, "kettleLid", "own")));
/** As a turn ends the lid keeps in mind whom it lies on. The Swift slides out of every hand before it fires, and struck its largest blow all the same, though the words before it and on the card said otherwise (a player, 2026-12-28). */
export const liesOn = (c: C, a: Hand): void => { const on = c.held(a).filter((id) => c.foe(id) !== undefined); if (on.length > 0) c.memo(a, "lid", `${c.s.turn}:${on.join()}`); };
/** Whether a Heavy Lid in this hand keeps that blow of that ship back. */
export const lids = (c: C, a: Hand, f: SeenFoe, act: Act): boolean => has(a, "kettleLid") && lidded(c, a, f) && act === biggest(f);
