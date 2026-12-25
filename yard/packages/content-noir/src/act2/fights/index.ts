// Act 2's new fights (docs/yard/four-dollars/fights.md, section 4), one file each, and what they put in the game between
// them. A new fight is one file here and one line in this list.

import type { BossDef, LeadId } from "@yard/core";
import type { ActPack } from "../../pack.ts";
import type { CaseStory, LeadStory } from "../../story/types.ts";
import type { Fight, FightLead } from "../fight.ts";
import { air, airToTheStrongroom } from "./air.ts";
import { bothSides } from "./both-sides.ts";
import { breadOverTheWall } from "./bread-over-the-wall.ts";
import { breakwaterLight } from "./breakwater-light.ts";
import { dutchAlbrechtsFuneral } from "./dutch-albrechts-funeral.ts";
import { electionNight } from "./election-night.ts";
import { everybodySitDown } from "./everybody-sit-down.ts";
import { goingUp } from "./going-up.ts";
import { judgesBottle } from "./judges-bottle.ts";
import { knockThreeTimes } from "./knock-three-times.ts";
import { lastBox } from "./last-box.ts";
import { longDrift } from "./long-drift.ts";
import { mayorsSpecial } from "./mayors-special.ts";
import { nightExchange } from "./night-exchange.ts";
import { nobodyMove } from "./nobody-move.ts";
import { onTheBook } from "./on-the-book.ts";
import { oneOfEach } from "./one-of-each.ts";
import { otherDetective } from "./other-detective.ts";
import { powderShed } from "./powder-shed.ts";
import { soldierDace } from "./soldier-dace.ts";
import { theRoxy } from "./the-roxy.ts";
import { tooHeavy } from "./too-heavy.ts";
import { wireChief } from "./wire-chief.ts";
import { womenAtTheGate } from "./women-at-the-gate.ts";
import { yesOrNo } from "./yes-or-no.ts";

export const act2Fights: readonly Fight[] = [mayorsSpecial, goingUp, oneOfEach, otherDetective, nobodyMove, onTheBook, powderShed, electionNight, soldierDace, womenAtTheGate, breakwaterLight, wireChief, knockThreeTimes, yesOrNo, lastBox, theRoxy, air, airToTheStrongroom, everybodySitDown, bothSides, nightExchange, judgesBottle, breadOverTheWall, tooHeavy, dutchAlbrechtsFuneral, longDrift];

const leads: readonly FightLead[] = act2Fights.flatMap((f) => f.leads);
const byLead = <T>(of: (l: FightLead) => T | undefined): Readonly<Record<LeadId, T>> =>
  Object.fromEntries(leads.flatMap((l) => { const x = of(l); return x === undefined ? [] : [[l.def.id, x]]; })) as Record<LeadId, T>;

/** Everything of the act's pack but the act itself. */
export const fightsPack: Omit<ActPack, "act"> = {
  enemies: act2Fights.flatMap((f) => f.enemies ?? []),
  cases: act2Fights.map((f) => f.kase),
  leads: leads.map((l) => l.def),
  people: act2Fights.flatMap((f) => f.people ?? []),
  flags: act2Fights.flatMap((f) => f.flags ?? []),
  cards: act2Fights.flatMap((f) => f.cards ?? []),
  relics: act2Fights.flatMap((f) => f.relics ?? []),
  hooks: { says: byLead((l) => l.says), by: byLead((l) => l.by), pictures: byLead((l) => l.picture), corners: {} },
  city: {
    where: Object.fromEntries(act2Fights.map((f) => [f.kase.id, f.spot])),
    contact: Object.fromEntries(leads.flatMap((l) => (l.pin === undefined ? [] : [[l.def.id, l.pin]]))),
  },
};

/** The new fights' leads of one kind, in the list's order. */
export const fightLeads = (kind: FightLead["def"]["kind"]): readonly LeadId[] => leads.filter((l) => l.def.kind === kind).map((l) => l.def.id);

/** The new bosses, dealt beside the act's first (ActDef `others`). */
export const fightBosses: readonly BossDef[] = act2Fights.flatMap((f) => (f.kase.tier === "boss" ? [{ variants: [], fallback: f.kase.id }] : []));

export const fightCaseStories: readonly CaseStory[] = act2Fights.map((f) => ({ case: f.kase.id, ...f.story }));
export const fightLeadStories: readonly LeadStory[] = leads.map((l) => ({ lead: l.def.id, ...l.story }));
