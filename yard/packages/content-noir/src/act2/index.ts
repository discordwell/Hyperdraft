// Act 2, Black Water: everything it puts in the game (pack.ts).

import { levelled, levelledCase } from "../level.ts";
import type { ActPack } from "../pack.ts";
import { act2Def } from "./act.ts";
import { act2Callers, callerRelics } from "./callers.ts";
import { act2VariantCases } from "./cases.ts";
import { act2City } from "./city.ts";
import { act2Elites, act2Enemies, act2OnTheCase } from "./enemies.ts";
import { fightsPack } from "./fights/index.ts";
import { act2Flags } from "./flags.ts";
import { act2LeadBringers, act2LeadCorners, act2LeadHooks, act2LeadPictures } from "./hooks.ts";
import { act2Jobs } from "./jobs.ts";
import { act2Leads } from "./leads.ts";
import { act2People } from "./people.ts";
import { act2Boss, act2SpineCases } from "./spine.ts";
import { act2StayedLeads, act2StreetCards, act2StreetCases, act2StreetEnemies, act2StreetLeads } from "./street.ts";

export const act2: ActPack = {
  act: act2Def,
  enemies: [...act2Enemies, ...act2OnTheCase, ...act2Elites, ...act2Boss, ...act2StreetEnemies, ...fightsPack.enemies].map((e) => levelled(e, 2)),
  cases: [...act2SpineCases, ...act2VariantCases, ...act2StreetCases, ...fightsPack.cases].map((c) => levelledCase(c, 2)),
  leads: [...act2Leads, ...act2StreetLeads, ...act2StayedLeads, ...fightsPack.leads],
  people: [...act2People, ...fightsPack.people],
  flags: [...act2Flags, ...fightsPack.flags],
  jobs: act2Jobs,
  cards: [...act2StreetCards, ...fightsPack.cards],
  relics: [...fightsPack.relics, ...callerRelics],
  callers: act2Callers,
  hooks: {
    says: { ...act2LeadHooks, ...fightsPack.hooks.says }, by: { ...act2LeadBringers, ...fightsPack.hooks.by },
    pictures: { ...act2LeadPictures, ...fightsPack.hooks.pictures }, corners: act2LeadCorners,
  },
  city: { where: { ...act2City.where, ...fightsPack.city.where }, contact: { ...act2City.contact, ...fightsPack.city.contact } },
};

export * from "./cases.ts";
export * from "./enemies.ts";
export * from "./flags.ts";
export * from "./leads.ts";
export * from "./people.ts";
export * from "./spine.ts";
export * from "./street.ts";
