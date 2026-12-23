// One of the fights written from docs/yard/four-dollars/fights.md, whole in one file: its people, its case, the lead that
// brings it, and every word said about it. index.ts lists them, and the act's tables take their parts from that list.

import type { CardDef, CaseDef, EnemyDef, EnemyId, EnemySlot, FlagDef, Growth, LeadDef, PersonDef, RelicDef } from "@yard/core";
import type { ArtKey, DistrictId, Pt } from "../../city/types.ts";
import type { CaseStory, LeadStory, Speaker } from "../../story/types.ts";

export type Fight = {
  readonly enemies: readonly EnemyDef[];
  readonly people?: readonly PersonDef[];
  readonly cards?: readonly CardDef[];
  readonly flags?: readonly FlagDef[];
  /** Relics only this fight gives (their `place`). */
  readonly relics?: readonly RelicDef[];
  readonly case: CaseDef;
  readonly lead: LeadDef;
  /** The lead's card: its line, whose face is on it, its own picture where it has one, and the face on its pin. */
  readonly card: { readonly says: string; readonly by: Speaker; readonly picture?: ArtKey; readonly pin?: ArtKey };
  /** Where it stands on the map. */
  readonly where: { readonly district: DistrictId; readonly spot: Pt };
  /** What is said as it closes. */
  readonly close: Omit<CaseStory, "case">;
  /** How its lead comes to the office. */
  readonly comes: Omit<LeadStory, "lead">;
};

/** A boss, or a cold open: it comes by itself on its day, so no lead brings it (ActDef `others.bosses`, `coldOpens`). */
export type BossFight = Omit<Fight, "lead" | "card" | "comes">;

export const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

/** The calendar adds health, not people: from day 7 everybody in a new ordinary case has a quarter more. */
export const GROWS: Growth = { days: [6, 7], healthBps: [10000, 12500] };
