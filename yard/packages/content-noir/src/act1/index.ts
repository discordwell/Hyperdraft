// Act 1, On Account: everything it puts in the game (pack.ts).

import type { ActPack } from "../pack.ts";
import { act1Def } from "./act.ts";
import { act1Boss } from "./boss.ts";
import { act1Callers, callerCards } from "./callers.ts";
import { act1Cards } from "./cards.ts";
import { act1VariantCases } from "./cases.ts";
import { act1City } from "./city.ts";
import { act1Elites } from "./elites.ts";
import { act1Enemies } from "./enemies.ts";
import { act1Flags } from "./flags.ts";
import { fightPack } from "./fights/index.ts";
import { act1LeadBringers, act1LeadCorners, act1LeadHooks, act1LeadPictures } from "./hooks.ts";
import { act1Jobs } from "./jobs.ts";
import { act1Leads } from "./leads.ts";
import { act1People } from "./people.ts";
import { act1SpineCases } from "./spine.ts";
import { streetCases, streetLeads } from "./street.ts";
import { wineCellar } from "./wine-cellar.ts";

export const act1: ActPack = {
  act: act1Def,
  enemies: [...act1Enemies, ...act1Elites, ...act1Boss, ...fightPack.enemies],
  cases: [...act1SpineCases, wineCellar, ...act1VariantCases, ...streetCases, ...fightPack.cases],
  leads: [...act1Leads, ...streetLeads, ...fightPack.leads],
  people: [...act1People, ...fightPack.people],
  flags: [...act1Flags, ...fightPack.flags],
  jobs: act1Jobs,
  callers: act1Callers,
  cards: [...act1Cards, ...callerCards, ...fightPack.cards],
  relics: fightPack.relics,
  hooks: {
    says: { ...act1LeadHooks, ...fightPack.hooks.says },
    by: { ...act1LeadBringers, ...fightPack.hooks.by },
    pictures: { ...act1LeadPictures, ...fightPack.hooks.pictures },
    corners: act1LeadCorners,
  },
  city: { where: { ...act1City.where, ...fightPack.city.where }, contact: { ...act1City.contact, ...fightPack.city.contact } },
};

export * from "./boss.ts";
export * from "./cards.ts";
export * from "./cases.ts";
export * from "./elites.ts";
export * from "./enemies.ts";
export * from "./flags.ts";
export { act1LeadHooks } from "./hooks.ts";
export * from "./leads.ts";
export * from "./people.ts";
export * from "./spine.ts";
export * from "./street.ts";
export * from "./wine-cellar.ts";
