// A hand whose act has been put off (asked for so, 2026-12-24: "It hung limp with a dotted line. Missing: whether it will hold, squeeze or take a
// place next turn"). It is seen where it takes hold as the next turn begins: open, and not on it yet. The fight itself knows only that it waits.

import type { Fight, Hand, Move } from "./seam.ts";
import { foeOf, isWound, moveOf, thingOf } from "./seam.ts";

/** What this hand takes hold of as the next turn begins, if it holds nothing until then and that is still there. */
export function takesNext(f: Fight, a: Hand): string | null {
  const m = a.on !== null || a.waits == null ? null : moveOf(a.waits); if (m === null || m.verb !== "grab" || m.to === null) return null;
  return (isWound(m.to) ? (f.wounds[Number(m.to[1])]?.n ?? 0) > 0 : (foeOf(f, m.to) ?? thingOf(f, m.to)) !== undefined) ? m.to : null;
}
/** Whether it takes hold of something new next turn, and has nothing until then. */
export const holdsNext = (f: Fight, a: Hand): boolean => a.laid === true || takesNext(f, a) !== null;
/** What an act that was put off comes to, and when. */
export const nextTurn = (m: Move): string => (m.verb === "throw" ? "Throws it next turn" : m.verb === "pass" ? "Takes it over next turn" : m.to !== null && isWound(m.to) ? "Holds it shut next turn" : "Holds it next turn");
const known = new WeakMap<Fight, Fight>();
/** The fight as its hands are seen: one that waits for a ship or for her wound is at it. Never for what the fight reckons with. A container goes on drifting until it is held: of that only the hand's place is another one. */
export function laidOf(f: Fight): Fight {
  let it = known.get(f); if (it !== undefined) return it;
  const arms = f.arms.map((a): Hand => { const to = takesNext(f, a); return to === null || thingOf(f, to) !== undefined ? a : { ...a, on: to, laid: true }; });
  known.set(f, (it = arms.some((a) => a.laid === true) ? { ...f, arms } : f)); known.set(it, it); return it;
}
