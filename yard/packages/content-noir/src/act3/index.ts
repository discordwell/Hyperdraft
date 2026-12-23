// Act 3, The Long Night: everything it puts in the game (pack.ts).

import { levelled, levelledCase } from "../level.ts";
import type { ActPack } from "../pack.ts";
import { act3Def } from "./act.ts";
import { act3Callers, callerRelics } from "./callers.ts";
import { act3VariantCases } from "./cases.ts";
import { act3City } from "./city.ts";
import { act3Boss, act3Elites, act3Enemies, act3OnTheCase } from "./enemies.ts";
import { fightsPack } from "./fights/index.ts";
import { act3Flags } from "./flags.ts";
import { act3LeadBringers, act3LeadHooks, act3LeadPictures } from "./hooks.ts";
import { houseCases } from "./house.ts";
import { act3Jobs } from "./jobs.ts";
import { act3Leads } from "./leads.ts";
import { act3People } from "./people.ts";
import { act3SpineCases } from "./spine.ts";
import { act3StayedLeads, act3StreetCards, act3StreetCases, act3StreetLeads } from "./street.ts";

export const act3: ActPack = {
  act: act3Def,
  enemies: [...act3Enemies, ...act3OnTheCase, ...act3Elites, ...act3Boss, ...fightsPack.enemies].map((e) => levelled(e, 3)),
  cases: [...act3SpineCases, ...act3VariantCases, ...act3StreetCases, ...houseCases, ...fightsPack.cases].map((c) => levelledCase(c, 3)),
  leads: [...act3Leads, ...act3StreetLeads, ...act3StayedLeads, ...fightsPack.leads],
  people: [...act3People, ...fightsPack.people],
  flags: [...act3Flags, ...fightsPack.flags],
  jobs: act3Jobs,
  cards: [...act3StreetCards, ...fightsPack.cards],
  relics: [...fightsPack.relics, ...callerRelics],
  callers: act3Callers,
  hooks: {
    says: { ...act3LeadHooks, ...fightsPack.hooks.says }, by: { ...act3LeadBringers, ...fightsPack.hooks.by },
    pictures: { ...act3LeadPictures, ...fightsPack.hooks.pictures }, corners: {},
  },
  city: { where: { ...act3City.where, ...fightsPack.city.where }, contact: { ...act3City.contact, ...fightsPack.city.contact } },
};

export * from "./cases.ts";
export * from "./enemies.ts";
export * from "./flags.ts";
export * from "./leads.ts";
export * from "./people.ts";
export * from "./spine.ts";
export * from "./street.ts";
