// Act 3's new fights (docs/yard/four-dollars/fights.md, section 5), one file each, and what they put in the game between
// them. A new fight is one file here and one line in this list.

import type { BossDef, LeadDef, LeadId } from "@yard/core";
import type { Fight, FightLead } from "../../act2/fight.ts";
import type { ActPack } from "../../pack.ts";
import type { CaseStory, LeadStory } from "../../story/types.ts";
import { aroundTheBlock } from "./around-the-block.ts";
import { bailiff } from "./bailiff.ts";
import { clientWantsToGo } from "./client.ts";
import { courtroom } from "./courtroom.ts";
import { croupier } from "./croupier.ts";
import { deadLetterOffice } from "./dead-letter.ts";
import { fiveChairs } from "./five-chairs.ts";
import { fortyMen } from "./forty-men.ts";
import { freeClinic } from "./free-clinic.ts";
import { funhouse } from "./funhouse.ts";
import { fiveAtTable } from "./five-at-table.ts";
import { grudgeNight } from "./grudge-night.ts";
import { incline } from "./incline.ts";
import { lindauers } from "./lindauers.ts";
import { lotThirtyOne } from "./lot.ts";
import { midnightReading } from "./midnight-reading.ts";
import { otherSloane } from "./other-sloane.ts";
import { quietHouse } from "./quiet-house.ts";
import { strandAtMyDoor } from "./strand.ts";
import { tenCards } from "./ten-cards.ts";
import { toll } from "./toll.ts";
import { undertaker } from "./undertaker.ts";
import { wake } from "./wake.ts";
import { walkTuesdayHome } from "./walk-tuesday-home.ts";
import { wrongHusband } from "./wrong-husband.ts";

export const act3Fights: readonly Fight[] = [wrongHusband, strandAtMyDoor, undertaker, fortyMen, courtroom, incline, quietHouse, croupier, otherSloane, bailiff, deadLetterOffice, lindauers, funhouse, freeClinic, aroundTheBlock, tenCards, wake, lotThirtyOne, fiveChairs, midnightReading, clientWantsToGo, toll, walkTuesdayHome, grudgeNight, fiveAtTable];

const leads: readonly FightLead[] = act3Fights.flatMap((f) => f.leads);
const byLead = <T>(of: (l: FightLead) => T | undefined): Readonly<Record<LeadId, T>> =>
  Object.fromEntries(leads.flatMap((l) => { const x = of(l); return x === undefined ? [] : [[l.def.id, x]]; })) as Record<LeadId, T>;

/** Everything of the act's pack but the act itself. */
export const fightsPack: Omit<ActPack, "act"> = {
  enemies: act3Fights.flatMap((f) => f.enemies ?? []),
  cases: act3Fights.map((f) => f.kase),
  leads: leads.map((l) => l.def),
  people: act3Fights.flatMap((f) => f.people ?? []),
  flags: act3Fights.flatMap((f) => f.flags ?? []),
  cards: act3Fights.flatMap((f) => f.cards ?? []),
  relics: act3Fights.flatMap((f) => f.relics ?? []),
  hooks: { says: byLead((l) => l.says), by: byLead((l) => l.by), pictures: byLead((l) => l.picture), corners: {} },
  city: {
    where: Object.fromEntries(act3Fights.map((f) => [f.kase.id, f.spot])),
    contact: Object.fromEntries(leads.flatMap((l) => (l.pin === undefined ? [] : [[l.def.id, l.pin]]))),
  },
};

/** The leads the act may open on, beside the Ball's. */
export const fightOpens: readonly LeadId[] = leads.filter((l) => l.opens === true).map((l) => l.def.id);

/** The new fights' other leads of one kind, in the list's order. */
export const fightLeads = (kind: LeadDef["kind"]): readonly LeadId[] => leads.filter((l) => l.opens !== true && l.def.kind === kind).map((l) => l.def.id);

/** The act's other last cases, dealt beside the Ashworth House (ActDef `others`). */
export const fightBosses: readonly BossDef[] = act3Fights.flatMap((f) => (f.kase.tier === "boss" ? [{ variants: [], fallback: f.kase.id }] : []));

export const fightCaseStories: readonly CaseStory[] = act3Fights.map((f) => ({ case: f.kase.id, ...f.story }));
export const fightLeadStories: readonly LeadStory[] = leads.map((l) => ({ lead: l.def.id, ...l.story }));
