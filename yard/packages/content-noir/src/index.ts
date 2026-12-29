// @yard/content-noir: the noir game as data, and the Game that runs it.

import type { Content, Example, Game, NamedTuning } from "@yard/core";
import { indexById, withDeals } from "@yard/core";
import { rules } from "@yard/mechanics";
import { door } from "./door.ts";
import { informant } from "./informant.ts";
import { economy, tuning } from "./economy.ts";
import { starterCards, starterDeck } from "./cards/starter.ts";
import { laidAsideCards, rewardCards } from "./cards/index.ts";
import { junkCards, HANGOVER } from "./cards/junk.ts";
import { favorCards, favors } from "./favors.ts";
import { relics } from "./relics/index.ts";
import { acts, packs } from "./acts.ts";
import { wineCellarExample } from "./examples/wine-cellar.ts";
import { exhibitFlags } from "./exhibits.ts";
import { jobsOf } from "./jobs.ts";
import { retired } from "./retired.ts";
import { people } from "./strangers.ts";
import { noirStatuses, noirWords } from "./words.ts";
import { DECK_KINDS } from "./deck-kinds.ts";
import { witnessDeals } from "./witnesses/index.ts";

export const content: Content = {
  name: "noir",
  economy,
  tuning,
  cards: indexById([...starterCards, ...rewardCards, ...laidAsideCards, ...junkCards, ...favorCards, ...packs.flatMap((p) => p.cards)]),
  relics: indexById([...relics, ...packs.flatMap((p) => p.relics)]),
  favors: indexById(favors),
  enemies: indexById(packs.flatMap((p) => p.enemies)),
  cases: indexById(packs.flatMap((p) => p.cases)),
  people: indexById(people),
  leads: indexById(packs.flatMap((p) => p.leads)),
  flags: indexById([...packs.flatMap((p) => p.flags), ...exhibitFlags]),
  jobs: jobsOf(Object.assign({}, ...packs.map((p) => p.jobs))),
  // Two mornings an act, in an act that has anybody to send.
  callers: { days: [3, 8], list: packs.flatMap((p) => p.callers ?? []) },
  door,
  informant,
  acts,
  starterDeck,
  notOffered: laidAsideCards.map((c) => c.id),
  hardJunk: HANGOVER,
  fallEndsCase: true,
};

/** The run Augie tells himself: it sets nothing. */
const AS_TOLD: NamedTuning = { name: "as-told", title: "As Augie tells it", about: "The case with no witness.", sets: {} };

/**
 * The noir game. It has one tuning, its content as written (the owner, 2026-12-08, BRIEF 5.19: "we shouldn't have two
 * selectors for 'sort of more powerful' and 'even more powerful' ... use the extra overtuned as a base and then dial it
 * slightly down"): extra loose folded in and dialled, so the new-run screen offers none. The rest of its list are the
 * witnesses (witnesses/), deals a run on Hard may be played under. A save
 * of the two tunings it had before, or of the build hosted before the doubled pool, continues on this one
 * (retired.ts).
 */
export const noir: Game = { content, rules, retired, anyBuild: true, statuses: noirStatuses, words: noirWords, deckKinds: DECK_KINDS, tunings: withDeals({ base: content, list: [AS_TOLD] }, witnessDeals) };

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
export * from "./deck-kinds.ts";
export * from "./favors.ts";
export * from "./jobs.ts";
export * from "./relics/index.ts";
export * from "./act1/index.ts";
export * from "./act2/index.ts";
export * from "./act3/index.ts";
export { WALKED_DOWN } from "./act3/fights/incline.ts";
export { wineCellarExample } from "./examples/wine-cellar.ts";
export { LESSON_CASE, learnt, lessonEnd, lessonOver, lessonsOf } from "./lessons.ts";
export type { Lesson, LessonEnd } from "./lessons.ts";
export { leadBringers, leadCorners, leadHooks, leadPictures } from "./hooks.ts";
// The city between cases (office-and-city.md §3 to §5): outside `content`, so no hash moves.
export { DISTRICT_IDS, centroid, dayOffBuilding, inside, noirCity, whereOf } from "./city/index.ts";
export type { ActCity, Building, BuildingId, City, District, DistrictId as CityDistrict, OfficeThing as CityThing, Poly, Pt } from "./city/index.ts";
// The story between cases (office-and-city.md §11): outside `content`, so no hash moves.
export * from "./story/index.ts";
export type { StateFacts, Telling } from "./telling.ts";
export { arrivalWhy, arrivalsOf, didOf, placeOf, toldFromState, toldOf } from "./telling.ts";
export * from "./witnesses/index.ts";
export type { DeckCard, Piece, Spoken } from "./speaks.ts";
export { inDeckOf, spokenOf } from "./speaks.ts";
export { wiki } from "./wiki/index.ts";
export { noirStatuses, noirWords } from "./words.ts";
