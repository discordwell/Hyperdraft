// The Verger's locks on the hand: which cards they are on at each moment of a replay, and how one looks on a card.

import type { GameEvent, Observation } from "../../../packages/core/src/index.ts";
import type { Block, Committed } from "../../../packages/shell/src/game.ts";
import type { FoesView } from "../mechanics/foes.ts";
import type { Model, Shape } from "./engine.tsx";
import { PADLOCK } from "./skin/locks.ts";
import { encounterOf } from "./table.tsx";

/**
 * The locks as the step now replayed has told of them. `were`: the cards they were on before it, and how many cards were
 * then still to play. `now`: they stand as they were, until the step says otherwise; they have sprung; or they are where
 * the fight says.
 */
export type Locks = { readonly were: FoesView["locked"]; readonly left: number; readonly now: "were" | "sprung" | "are" };
export const NO_LOCKS: Locks = { were: [], left: 0, now: "are" };

const viewOf = (o: Observation | null) => encounterOf(o)?.mech?.["foes"] as unknown as FoesView | undefined;
export const before = (step: Pick<Committed<Shape>, "before">): Locks => { const v = viewOf(step.before); return { were: v?.locked ?? [], left: v?.opens ?? 0, now: "were" }; };
export function told(e: GameEvent | Block<GameEvent>, l: Locks): Locks {
  // Last turn's cards have gone, and one of them may be drawn again at once.
  if ("e" in e && e.e === "turnStarted") return { ...l, were: [] };
  if (!("e" in e) || e.e !== "mech" || e.by !== "foes") return l;
  return e.ev === "opens" ? { ...l, now: "sprung" } : e.ev === "locks" ? { ...l, now: "are" } : l;
}
/** Once the step is over the fight has the word, and a lock that sprang goes on falling. */
export const settled = (l: Locks): Locks => (l.now === "were" ? { ...l, now: "are" } : l);

/** The lock on a card of the hand: how many cards open it, `sprung` where that has just been done, or null for none. */
export function lockOn(m: Pick<Model, "obs" | "locks">, uid: number): number | "sprung" | null {
  const v = viewOf(m.obs), on = (cards: FoesView["locked"]) => cards.some((c) => (c.uid as unknown as number) === uid), l = m.locks;
  if (l.now !== "were" && v !== undefined && on(v.locked)) return v.opens;
  if (l.now === "are" || !on(l.were)) return null;
  // The card just played may have gone while the locks stay: they count it at once.
  return l.now === "sprung" ? "sprung" : v !== undefined && on(v.locked) ? v.opens : l.left;
}

/** Said over the sea of a locked card held up on a phone; null for one that is not. */
export const lockedLine = (on: number | "sprung" | null): string | null => (typeof on === "number" ? `Locked: play ${on} more ${on === 1 ? "card" : "cards"}` : null);

/** A padlock over a card gone grey, in the middle of what is `seen` of its width, with the number of cards that open it; and its fall, once they are played. */
export function Lock({ on, size, seen }: { readonly on: number | "sprung" | null; readonly size: number; readonly seen: number }) {
  if (on === null) return null;
  const sprung = on === "sprung";
  return (
    <span aria-hidden="true" className="lock" data-lock={on} style={{ gridTemplateColumns: `${seen}px` }}>
      <svg className="lock-body" width={size} height={size * 1.2} viewBox="0 0 40 48">
        <path className="lock-bow" d="M11 24V14.5a9 9 0 0 1 18 0V24" fill="none" stroke={PADLOCK.ink} strokeWidth="8.5" />
        <path className="lock-bow" d="M11 24V14.5a9 9 0 0 1 18 0V24" fill="none" stroke={PADLOCK.steel} strokeWidth="4.5" />
        <rect x="3.5" y="21" width="33" height="25" rx="4.5" fill={PADLOCK.brass} stroke={PADLOCK.ink} strokeWidth="2.5" />
        <path d="M6.5 25.5q0-2 2-2h23q2 0 2 2" fill="none" stroke={PADLOCK.shine} strokeWidth="2" strokeLinecap="round" />
        {sprung ? <path d="M20 29a3.5 3.5 0 0 1 2 6.3l1 5.2h-6l1-5.2a3.5 3.5 0 0 1 2-6.3Z" fill={PADLOCK.ink} /> : <text x="20" y="41.5" textAnchor="middle" fontSize="20" fontWeight="700" fill={PADLOCK.ink}>{on}</text>}
      </svg>
    </span>
  );
}
