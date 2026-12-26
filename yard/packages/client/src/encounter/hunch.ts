// How near a spend is to a Hunch (rule 26), asked of the engine's own plan: the screen counts kinds only to know when
// it is worth asking.

import type { CardUid, Sym } from "@yard/core";
import { takesMore } from "@yard/core";
import type { Session } from "../shared/session/session.ts";
import type { EncounterModel } from "./model.ts";

/** The different symbols these cards show between them; a wild is none of them (rule 2). */
export function kindsOf(m: Pick<EncounterModel, "faceOf">, uids: readonly number[]): ReadonlySet<Sym> {
  return new Set(uids.flatMap((uid) => m.faceOf(uid)?.symbols ?? []).filter((s): s is Sym => s !== "wild"));
}

export type HunchWith = { readonly card: CardUid; readonly wilds: number };

/** The first card still in the hand whose spend beside `staged` makes a Hunch, and its wilds; null when none does. */
export function hunchWith(m: EncounterModel, session: Pick<Session, "plan"> | null, staged: readonly CardUid[], spendable: ReadonlySet<number>): HunchWith | null {
  if (session === null || !takesMore(m.enc, staged.length)) return null;
  const early = new Set((m.enc.early ?? []).flat().filter((s): s is Sym => s !== "wild"));
  const has = new Set([...early, ...kindsOf(m, staged)]).size;
  if ((session.plan(staged, false)?.landing.hunch ?? 0) > 0) return null;
  for (const { uid } of m.hand) {
    if (staged.includes(uid) || !spendable.has(uid)) continue;
    // Three kinds is the fewest any rule asks for.
    const kinds = new Set([...early, ...kindsOf(m, [...staged, uid])]).size;
    if (kinds < 3 || kinds === has) continue;
    const wilds = session.plan([...staged, uid], false)?.landing.hunch ?? 0;
    if (wilds > 0) return { card: uid, wilds };
  }
  return null;
}

/** Two cards of the hand that are a Hunch together, and its wilds. */
export function hunchPair(m: EncounterModel, session: Pick<Session, "plan"> | null, spendable: ReadonlySet<number>): { readonly cards: readonly [CardUid, CardUid]; readonly wilds: number } | null {
  if (!takesMore(m.enc, 1)) return null;
  for (const { uid } of m.hand) {
    if (!spendable.has(uid)) continue;
    const other = hunchWith(m, session, [uid], spendable);
    if (other !== null) return { cards: [uid, other.card], wilds: other.wilds };
  }
  return null;
}
