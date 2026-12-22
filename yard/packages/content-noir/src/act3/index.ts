// Act 3, The Long Night: everything it puts in the game (pack.ts).

import type { ActPack } from "../pack.ts";
import { act3Def } from "./act.ts";
import { act3VariantCases } from "./cases.ts";
import { act3City } from "./city.ts";
import { act3Boss, act3Elites, act3Enemies } from "./enemies.ts";
import { act3Flags } from "./flags.ts";
import { act3LeadBringers, act3LeadHooks, act3LeadPictures } from "./hooks.ts";
import { houseCases } from "./house.ts";
import { act3Leads } from "./leads.ts";
import { act3People } from "./people.ts";
import { act3SpineCases } from "./spine.ts";
import { act3StreetCases, act3StreetLeads } from "./street.ts";

export const act3: ActPack = {
  act: act3Def,
  enemies: [...act3Enemies, ...act3Elites, ...act3Boss],
  cases: [...act3SpineCases, ...act3VariantCases, ...act3StreetCases, ...houseCases],
  leads: [...act3Leads, ...act3StreetLeads],
  people: act3People,
  flags: act3Flags,
  cards: [],
  relics: [],
  hooks: { says: act3LeadHooks, by: act3LeadBringers, pictures: act3LeadPictures, corners: {} },
  city: act3City,
};

export * from "./cases.ts";
export * from "./enemies.ts";
export * from "./flags.ts";
export * from "./leads.ts";
export * from "./people.ts";
export * from "./spine.ts";
export * from "./street.ts";
