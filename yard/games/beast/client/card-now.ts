// A fight as an observation has it, and a card's words with the numbers they come to now, which the engine puts on a turn
// (engine.tsx). Apart from the table (table.tsx), so that what plays without a page, the workers of "Why did I lose?"
// (lookback.worker.ts), brings no picture and no stage along: their script was 3.6 MB with them (2026-12-24).

import type { CardDef, CardFaceView, ListView, Observation } from "../../../packages/core/src/index.ts";
import { madeCard } from "../mechanics/cage/made.ts";
import type { AmountNow } from "../mechanics/cage/now.ts";
import { cardWith } from "../mechanics/cage/words.ts";
import type { MadeCard } from "../mechanics/types.ts";
import { gameAt } from "./acts.ts";
import type { BeastObs, CageTurn, EncounterOf } from "./shape.tsx";

/** The encounter the page draws, or null off a fight. */
export const encounterOf: EncounterOf = (o) => (o !== null && o.screen.view === "encounter" ? o.screen : null);

/** The cards the fight waits for him to pick among that lie elsewhere than in his hand (core engine/pick.ts), or null: they have a page of their own (pick-page.tsx). */
export function listAsked(o: BeastObs | null): ListView | null {
  const pending = encounterOf(o)?.pending ?? null;
  return pending === null || pending.choice === "scryPlace" ? null : (pending.list ?? null);
}

/**
 * The cage's view as the page shows it: the turn's while a fight waits on the player, else the observation's own
 * (`screen.mech.cage`), so a page between turns (a pending choice, a save, a step being replayed) still draws its cage.
 */
export function cageOf(o: BeastObs | null): CageTurn["cage"] | null {
  if (o === null) return null;
  if (o.turn !== null && o.turn !== undefined) return o.turn.cage;
  const raw = encounterOf(o)?.mech?.["cage"];
  return raw === undefined || raw === null ? null : (raw as unknown as CageTurn["cage"]);
}

/** A card's definition in the run's game, or null (a card the pack no longer has). */
export function defOf(o: Pick<Observation, "run"> | null, card: string): CardDef | null {
  const g = gameAt(o);
  return (g.content.cards as Readonly<Record<string, CardDef | undefined>>)[card] ?? null;
}

/** A card by its pack card and tier, and by its uid where it is one of his: what a thing made of that one for this fight is on its face (mechanics/cage/made.ts). */
export type OfCard = Pick<CardFaceView, "card" | "tier"> & { readonly uid?: number };

/** What a thing on the board has made of a card of his for this fight; undefined for one that is as it always was. */
export const madeHere = (o: Pick<Observation, "run"> | null, uid: number | undefined): MadeCard | undefined =>
  o === null || uid === undefined || !("screen" in o) ? undefined : cageOf(o as BeastObs)?.made?.[String(uid)];

export const heldBy = (o: Pick<Observation, "run">): readonly string[] => o.run.relics.map((r) => r.relic as string);

/**
 * A card's words, about the thing he points at where its number is that one's (`BeastObs.onThis`). Regression (two players, 2026-12-28): "Frighten a
 * thing 26" was the goat's alone, on which the pointer lay, and the corgi got 23.
 */
export const aboutThis = (o: object, uid: number | undefined, text: string): string => ((o as Partial<BeastObs>).onThis?.includes(String(uid)) === true ? text.replace(/\ba thing\b/, "this thing") : text);

/** A card's words with these numbers in them (mechanics/cage/words.ts `cardWith`); null for one the cage does not word. */
export function wordsNow(o: Pick<Observation, "run">, c: OfCard, numbers: readonly AmountNow[]): string | null {
  const def = defOf(o, c.card as string);
  const text = def === null ? null : cardWith(gameAt(o), madeCard(def, madeHere(o, c.uid)), c.tier, heldBy(o), numbers);
  return text === null ? null : aboutThis(o, c.uid, text);
}
