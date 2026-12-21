// @yard/content-noir: the noir game as data, and the Game that runs it.

import type { Content, Example, Game, RetiredTuning } from "@yard/core";
import { indexById } from "@yard/core";
import { rules } from "@yard/mechanics";
import { economy, tuning } from "./economy.ts";
import { starterCards, starterDeck } from "./cards/starter.ts";
import { rewardCards } from "./cards/index.ts";
import { junkCards, HANGOVER } from "./cards/junk.ts";
import { givenCards } from "./cards/given.ts";
import { relics } from "./relics/index.ts";
import { act1Enemies } from "./act1/enemies.ts";
import { act1Elites } from "./act1/elites.ts";
import { act1Boss } from "./act1/boss.ts";
import { act3Boss, act3Elites, act3Enemies } from "./act3/enemies.ts";
import { act3SpineCases } from "./act3/spine.ts";
import { houseCases } from "./act3/house.ts";
import { act3VariantCases } from "./act3/cases.ts";
import { act3StreetCases, act3StreetLeads } from "./act3/street.ts";
import { act3Leads } from "./act3/leads.ts";
import { act3Flags } from "./act3/flags.ts";
import { wineCellar } from "./act1/wine-cellar.ts";
import { act1VariantCases } from "./act1/cases.ts";
import { act1SpineCases } from "./act1/spine.ts";
import { streetCases, streetLeads } from "./act1/street.ts";
import { act1Leads } from "./act1/leads.ts";
import { flags } from "./flags.ts";
import { people } from "./people.ts";
import { acts } from "./acts.ts";
import { act2Enemies, act2Elites } from "./act2/enemies.ts";
import { act2Boss, act2SpineCases } from "./act2/spine.ts";
import { act2VariantCases } from "./act2/cases.ts";
import { act2StreetCases, act2StreetLeads } from "./act2/street.ts";
import { act2Leads } from "./act2/leads.ts";
import { act2Flags } from "./act2/flags.ts";
import { laterPeople } from "./act2/people.ts";
import { wineCellarExample } from "./examples/wine-cellar.ts";
import { noirStatuses, noirWords } from "./words.ts";

export const content: Content = {
  name: "noir",
  economy,
  tuning,
  cards: indexById([...starterCards, ...rewardCards, ...junkCards, ...givenCards]),
  relics: indexById(relics),
  enemies: indexById([...act1Enemies, ...act1Elites, ...act1Boss, ...act2Enemies, ...act2Elites, ...act2Boss, ...act3Enemies, ...act3Elites, ...act3Boss]),
  cases: indexById([...act1SpineCases, wineCellar, ...act1VariantCases, ...streetCases, ...act2SpineCases, ...act2VariantCases, ...act2StreetCases, ...act3SpineCases, ...act3VariantCases, ...act3StreetCases, ...houseCases]),
  people: indexById([...people, ...laterPeople]),
  leads: indexById([...act1Leads, ...streetLeads, ...act2Leads, ...act2StreetLeads, ...act3Leads, ...act3StreetLeads]),
  flags: indexById([...flags, ...act2Flags, ...act3Flags]),
  acts,
  starterDeck,
  hardJunk: HANGOVER,
};

/**
 * The builds the owner played whose runs go on, by the content hash their saves carry. A save of any continues on the
 * game as it is (core continueRetired; the client's readSave):
 * - the two tunings the game had before it had one (the trunk at 8e0fca85 and main at f13f237f, whose content was the
 *   same): loose, the default then, whose states named no tuning, and extra loose;
 * - the builds the site hosted before the doubled pool, whose states name no tuning: the release pin 6add46fc, and the
 *   build it serves now, this game's content where the doubled pool began (f116bd26). The doubled pool takes no card or
 *   relic away, so every card such a save holds is still here.
 */
const retired: readonly RetiredTuning[] = [
  { name: null, contentHash: "6e7f6337d7459390" },
  { name: "extra-loose", contentHash: "585e444188bcfbd9" },
  // 2026-12-19, the owner: "I'd like you to try doubling the number of cards!" His hosted run is carried onto the new pool.
  { name: null, contentHash: "4212ffca37cc7226" },
  { name: null, contentHash: "20155c758bc85603" },
];

/**
 * The noir game. It has one tuning, its content as written (the owner, 2026-12-08, BRIEF 5.19: "we shouldn't have two
 * selectors for 'sort of more powerful' and 'even more powerful' ... use the extra overtuned as a base and then dial it
 * slightly down"): extra loose folded in and dialled, so it names no tunings and the new-run screen offers none. A save
 * of the two tunings it had before, or of the build hosted before the doubled pool, continues on this one (`retired`,
 * above).
 */
export const noir: Game = { content, rules, retired, statuses: noirStatuses, words: noirWords };

/**
 * The game with Act 1 as its only act (its boss then wins the run, rule 102), for the tests and tools that measure Act 1
 * alone: the ladder's and the leaf's calibrations, and Act 1's retune, read against the act they were made on.
 */
const act1Content: Content = { ...content, acts: [content.acts[0]] };
export const noirAct1: Game = { content: act1Content, rules, statuses: noirStatuses, words: noirWords };

/** Every executable example the noir content carries; the build and the wiki run them all (lint 10). */
export const examples: readonly Example[] = [wineCellarExample];

export * from "./cards/starter.ts";
export * from "./cards/index.ts";
export * from "./cards/junk.ts";
export * from "./relics/index.ts";
export * from "./act1/enemies.ts";
export * from "./act1/elites.ts";
export * from "./act1/boss.ts";
export * from "./act3/enemies.ts";
export * from "./act1/wine-cellar.ts";
export * from "./act1/cases.ts";
export * from "./act1/spine.ts";
export * from "./act1/street.ts";
export * from "./act1/leads.ts";
export * from "./flags.ts";
export * from "./people.ts";
export { wineCellarExample } from "./examples/wine-cellar.ts";
export { leadHooks as act1LeadHooks } from "./act1/hooks.ts";
export * from "./act2/enemies.ts";
export * from "./act2/spine.ts";
export * from "./act2/cases.ts";
export * from "./act2/street.ts";
export * from "./act2/leads.ts";
export * from "./act2/flags.ts";
export * from "./act2/people.ts";
export * from "./act3/spine.ts";
export * from "./act3/cases.ts";
export * from "./act3/street.ts";
export * from "./act3/leads.ts";
export * from "./act3/flags.ts";
export { leadBringers, leadCorners, leadHooks, leadPictures } from "./hooks.ts";
// The city between cases (office-and-city.md §3 to §5): outside `content`, so no hash moves.
export { DISTRICT_IDS, centroid, dayOffBuilding, inside, noirCity, whereOf } from "./city/index.ts";
export type { ActCity, Building, BuildingId, City, District, DistrictId as CityDistrict, OfficeThing as CityThing, Poly, Pt } from "./city/index.ts";
// The story between cases (office-and-city.md §11): outside `content`, so no hash moves.
export * from "./story/index.ts";
export type { StateFacts, Telling } from "./telling.ts";
export { arrivalWhy, arrivalsOf, didOf, placeOf, toldFromState, toldOf } from "./telling.ts";
export { wiki } from "./wiki/index.ts";
export { noirStatuses, noirWords } from "./words.ts";
