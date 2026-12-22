// Act 1's fights from docs/yard/four-dollars/fights.md, one file each, and their parts gathered for the act's own tables.

import type { BossDef, CaseId, LeadId } from "@yard/core";
import type { ActPack } from "../../pack.ts";
import type { CaseStory, LeadStory } from "../../story/types.ts";
import type { BossFight, Fight } from "./fight.ts";
import { boxFortyOne } from "./box-forty-one.ts";
import { cuffed } from "./cuffed.ts";
import { dance } from "./dance.ts";
import { dayTwenty } from "./day-twenty.ts";
import { dolans } from "./dolans.ts";
import { downInTheThird } from "./down-in-the-third.ts";
import { duchess } from "./duchess.ts";
import { dunphys } from "./dunphys.ts";
import { farrow } from "./farrow.ts";
import { fiveOnTheStairs } from "./five-on-the-stairs.ts";
import { fourPieces } from "./four-pieces.ts";
import { heCantTalk } from "./he-cant-talk.ts";
import { iceHouse } from "./ice-house.ts";
import { maMulcahy } from "./ma-mulcahy.ts";
import { mrsAbernathy } from "./mrs-abernathy.ts";
import { mrsToth } from "./mrs-toth.ts";
import { ringTheBell } from "./ring-the-bell.ts";
import { royce } from "./royce.ts";
import { takenForARide } from "./taken-for-a-ride.ts";
import { thePot } from "./the-pot.ts";
import { tinDerby } from "./tin-derby.ts";
import { undertakers } from "./undertakers.ts";
import { victor } from "./victor.ts";
import { visitingHours } from "./visiting-hours.ts";

export const fights: readonly Fight[] = [dance, undertakers, victor, iceHouse, cuffed, duchess, maMulcahy, dolans, farrow, downInTheThird, ringTheBell, heCantTalk, visitingHours, tinDerby, dunphys, thePot, dayTwenty, takenForARide, mrsAbernathy, fiveOnTheStairs, fourPieces, mrsToth];
const bosses: readonly BossFight[] = [royce];
const opens: readonly BossFight[] = [boxFortyOne];
const all: readonly BossFight[] = [...fights, ...bosses, ...opens];

const byLead = <T>(of: (f: Fight) => T | undefined): Record<LeadId, T> =>
  Object.fromEntries(fights.flatMap((f) => { const v = of(f); return v === undefined ? [] : [[f.lead.id, v]]; }));

/** What they add to the act (../index.ts). */
export const fightPack: Omit<ActPack, "act"> = {
  enemies: all.flatMap((f) => f.enemies),
  cases: all.map((f) => f.case),
  leads: fights.map((f) => f.lead),
  people: all.flatMap((f) => f.people ?? []),
  flags: all.flatMap((f) => f.flags ?? []),
  cards: all.flatMap((f) => f.cards ?? []),
  relics: all.flatMap((f) => f.relics ?? []),
  hooks: { says: byLead((f) => f.card.says), by: byLead((f) => f.card.by), pictures: byLead((f) => f.card.picture), corners: {} },
  city: { where: Object.fromEntries(all.map((f) => [f.case.id, f.where])), contact: byLead((f) => f.card.pin) },
};

/** Their leads of one kind, for the act's midpoints, its pool and its elites (../act.ts). */
export const fightLeads = (kind: "midpoint" | "pool" | "elite"): readonly LeadId[] => fights.filter((f) => f.lead.kind === kind).map((f) => f.lead.id);

/** The bosses among them, dealt beside the act's first (ActDef `others`). */
export const fightBosses: readonly BossDef[] = bosses.map((f) => ({ variants: [], fallback: f.case.id }));

/** The cold opens among them, after the act's first three (ActDef `coldOpens`). */
export const fightOpens: readonly CaseId[] = opens.map((f) => f.case.id);

export const fightCloses: readonly CaseStory[] = all.map((f) => ({ case: f.case.id, ...f.close }));
export const fightArrivals: readonly LeadStory[] = fights.map((f) => ({ lead: f.lead.id, ...f.comes }));
