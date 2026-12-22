// Act 1, On Account: everything it puts in the game (pack.ts).

import type { ActPack } from "../pack.ts";
import { act1Def } from "./act.ts";
import { act1Boss } from "./boss.ts";
import { act1Cards } from "./cards.ts";
import { act1VariantCases } from "./cases.ts";
import { act1City } from "./city.ts";
import { act1Elites } from "./elites.ts";
import { act1Enemies } from "./enemies.ts";
import { act1Flags } from "./flags.ts";
import { act1LeadBringers, act1LeadCorners, act1LeadHooks, act1LeadPictures } from "./hooks.ts";
import { act1Leads } from "./leads.ts";
import { act1People } from "./people.ts";
import { act1SpineCases } from "./spine.ts";
import { streetCases, streetLeads } from "./street.ts";
import { wineCellar } from "./wine-cellar.ts";

export const act1: ActPack = {
  act: act1Def,
  enemies: [...act1Enemies, ...act1Elites, ...act1Boss],
  cases: [...act1SpineCases, wineCellar, ...act1VariantCases, ...streetCases],
  leads: [...act1Leads, ...streetLeads],
  people: act1People,
  flags: act1Flags,
  cards: act1Cards,
  relics: [],
  hooks: { says: act1LeadHooks, by: act1LeadBringers, pictures: act1LeadPictures, corners: act1LeadCorners },
  city: act1City,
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
