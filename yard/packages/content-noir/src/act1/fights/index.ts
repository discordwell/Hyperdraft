// Act 1's fights from docs/yard/four-dollars/fights.md, one file each, and their parts gathered for the act's own tables.

import type { LeadId } from "@yard/core";
import type { ActPack } from "../../pack.ts";
import type { CaseStory, LeadStory } from "../../story/types.ts";
import type { Fight } from "./fight.ts";
import { cuffed } from "./cuffed.ts";
import { iceHouse } from "./ice-house.ts";
import { undertakers } from "./undertakers.ts";
import { victor } from "./victor.ts";

export const fights: readonly Fight[] = [undertakers, victor, iceHouse, cuffed];

const byLead = <T>(of: (f: Fight) => T | undefined): Record<LeadId, T> =>
  Object.fromEntries(fights.flatMap((f) => { const v = of(f); return v === undefined ? [] : [[f.lead.id, v]]; }));

/** What they add to the act (../index.ts). */
export const fightPack: Omit<ActPack, "act" | "relics"> = {
  enemies: fights.flatMap((f) => f.enemies),
  cases: fights.map((f) => f.case),
  leads: fights.map((f) => f.lead),
  people: fights.flatMap((f) => f.people ?? []),
  flags: fights.flatMap((f) => f.flags ?? []),
  cards: fights.flatMap((f) => f.cards ?? []),
  hooks: { says: byLead((f) => f.card.says), by: byLead((f) => f.card.by), pictures: byLead((f) => f.card.picture), corners: {} },
  city: { where: Object.fromEntries(fights.map((f) => [f.case.id, f.where])), contact: byLead((f) => f.card.pin) },
};

/** Their leads of one kind, for the act's pool and its elites (../act.ts). */
export const fightLeads = (kind: "pool" | "elite"): readonly LeadId[] => fights.filter((f) => f.lead.kind === kind).map((f) => f.lead.id);

export const fightCloses: readonly CaseStory[] = fights.map((f) => ({ case: f.case.id, ...f.close }));
export const fightArrivals: readonly LeadStory[] = fights.map((f) => ({ lead: f.lead.id, ...f.comes }));
