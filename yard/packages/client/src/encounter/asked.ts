// What an open choice asks for that is answered on the table and not on a card of the hand: a card that goes on the case at
// once (The Old One-Two), or symbols that come off it (The Murder Weapon). And, before a card is let go, which cards beside
// it it would ask for, read from the play itself as the engine has it.

import type { ChosenCard, EncounterView, Tears } from "@yard/core";
import { eventsOf } from "../shared/preview/preview.ts";
import type { Session } from "../shared/session/session.ts";
import type { EncounterModel } from "./model.ts";

const pendingOf = (enc: EncounterView) => (enc.pending === null || enc.pending.choice === "scryPlace" ? null : enc.pending);

const NO_CARDS: readonly ChosenCard[] = [];

/** The cards it asks for, each with the steps that take it; none where nothing is asked. */
export const askedOf = (m: Pick<EncounterModel, "live" | "enc">): readonly ChosenCard[] => (m.live ? (pendingOf(m.enc)?.cards ?? NO_CARDS) : NO_CARDS);

/** The symbols coming off the case, while they are. */
export const tearsOf = (m: Pick<EncounterModel, "live" | "enc">): Tears | null => (m.live ? (pendingOf(m.enc)?.tears ?? null) : null);

/** The open choice that is answered by a press on a card of the hand, which goes where the choice says. */
export function pickingOf(m: Pick<EncounterModel, "live" | "enc">): "topdeck" | "exhaustFromHand" | null {
  const p = m.live ? pendingOf(m.enc) : null;
  return p === null || p.cards !== undefined || p.tears !== undefined ? null : p.choice;
}

/** The card a place on the table is lit for with none in his hand: the first it asks for. */
export const askedFirst = (m: EncounterModel): number | null => askedOf(m)[0]?.card ?? null;

/** The cards that playing `uid` would ask for, wherever it is played. */
export function reachedBy(session: Session | null, m: EncounterModel, uid: number | null): ReadonlySet<number> {
  const key = uid === null || session === null || !m.live || m.enc.pending !== null ? undefined : m.playsOf(uid)[0]?.key;
  const after = key === undefined ? null : (session!.previewPlay(key)?.obs?.screen ?? null);
  return new Set(after === null || after.view !== "encounter" ? [] : (pendingOf(after)?.cards ?? NO_CARDS).map((c) => c.card as number));
}

/** What the blow does to him with what is in the fist now, before his Block. */
export function blowNow(session: Session | null, target: number): number {
  let n = 0;
  for (const { e } of eventsOf(session?.previewPlay("doneChoosing")?.events ?? [])) if (e.e === "hit" && e.attack && e.target.unit === "enemy" && e.target.uid === target) n += e.amount;
  return n;
}
