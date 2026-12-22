// Act 2, Black Water: everything it puts in the game (pack.ts).

import type { ActPack } from "../pack.ts";
import { act2Def } from "./act.ts";
import { act2VariantCases } from "./cases.ts";
import { act2City } from "./city.ts";
import { act2Elites, act2Enemies } from "./enemies.ts";
import { act2Flags } from "./flags.ts";
import { act2LeadBringers, act2LeadCorners, act2LeadHooks, act2LeadPictures } from "./hooks.ts";
import { act2Leads } from "./leads.ts";
import { act2People } from "./people.ts";
import { act2Boss, act2SpineCases } from "./spine.ts";
import { act2StreetCases, act2StreetLeads } from "./street.ts";

export const act2: ActPack = {
  act: act2Def,
  enemies: [...act2Enemies, ...act2Elites, ...act2Boss],
  cases: [...act2SpineCases, ...act2VariantCases, ...act2StreetCases],
  leads: [...act2Leads, ...act2StreetLeads],
  people: act2People,
  flags: act2Flags,
  cards: [],
  relics: [],
  hooks: { says: act2LeadHooks, by: act2LeadBringers, pictures: act2LeadPictures, corners: act2LeadCorners },
  city: act2City,
};

export * from "./cases.ts";
export * from "./enemies.ts";
export * from "./flags.ts";
export * from "./leads.ts";
export * from "./people.ts";
export * from "./spine.ts";
export * from "./street.ts";
