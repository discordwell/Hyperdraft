// Delve's statuses (BUILD.md X3; core statuses.ts; A3 r1 synthesis 5, part P-quarry): the five the pool names, each a
// row of the game's table with one behaviour from core's list.
// - Rise: what a hit gains; a foe's from its own moves and an arrival's noise level, Wren's from Spit on Your Hands.
// - Ravenous: what the caves' dark gives an unlit night thing (synthesis 2.11; story 12); the course sets it at each
//   turn's start and every light takes it off, so it never ticks on its own and no card puts it on.
// - Cracks: damage at its owner's turn start that Guard does not stop and that never falls by itself (L122: a status
//   strong enough to carry a build; the quarry road's).
// - Undermined and Blinded: core's classic takes-more and deals-less statuses under their ids (`exposed`, `shaken`), which
//   the search's leaf already reads (synthesis decision 14). Their stacks count turns; neither ends with the turn it is
//   put on (L116), so each spares a fresh stack.
//
// Rise is first: core's `gainGrit` gives the first status that adds to hits. The classic Grit and Bleeding follow, unused
// by delve's content, because readers outside core still read a unit's statuses by those keys (sim damage-census.ts).
//
// Each note opens with its status's name, as the chassis's own notes do: two notes under one foe could not be told apart
// (T5 r2 looker-screen S7). Undermined's and Blinded's amounts are core's hit factors (T11: a note from the tuning, so
// it moves with the number; test/pool/quarry.test.ts holds them to the game's tuning).

import type { StatusDef, StatusId, StatusKey, StatusTable } from "../../../packages/core/src/index.ts";
import { CLASSIC_STATUSES, RULE_FACTORS, ownStatus } from "../../../packages/core/src/index.ts";
import type { StatusWord } from "../mechanics/types.ts";

/** Rise: each hit of its owner deals 1 more a stack, for the fight. */
export const RISE: StatusId = ownStatus("rise");
/** Ravenous: an unlit night thing in the caves deals more each hit (2.11); the course sets and clears its stacks. */
export const RAVENOUS: StatusId = ownStatus("ravenous");
/** Cracks: its owner loses its Cracks in health as its turn starts, past Guard; it never falls by itself. */
export const CRACKS: StatusId = ownStatus("cracks");
/** Undermined: core's classic takes-more status, under its id. */
export const UNDERMINED: StatusId = "exposed";
/** Blinded: core's classic deals-less status, under its id. */
export const BLINDED: StatusId = "shaken";

/** Each status as a card names it (types.ts `StatusWord`), by its id in the table: the one map from a card's word to a unit's stacks. */
export const STATUS_ID: Readonly<Record<StatusWord, StatusKey>> = { rise: RISE, cracks: CRACKS, undermined: UNDERMINED, blinded: BLINDED };

const ONE_BPS = 10000;

/** A share of a whole as a person says it: "half", "a third", "a quarter", "two thirds", else a percentage. */
export function shareWords(share: number): string {
  const near = (x: number): boolean => Math.abs(share - x) < 0.005;
  if (near(1 / 2)) return "half";
  if (near(1 / 3)) return "a third";
  if (near(1 / 4)) return "a quarter";
  if (near(2 / 3)) return "two thirds";
  return `${Math.round(share * 100)}%`;
}

/** What a takes-more factor in basis points adds to a hit, said: 15000 is "half again as much". */
export const takesMoreWords = (bps: number): string => `${shareWords(bps / ONE_BPS - 1)} again as much`;
/** What a deals-less factor in basis points takes off a hit, said: 6667 is "a third less". */
export const dealsLessWords = (bps: number): string => `${shareWords(1 - bps / ONE_BPS)} less`;

/** When a status that spares a fresh stack loses one (rule 76), said. */
const FALLS = "It loses a point at the end of each of its turns, but not the first after you put it on";

const DELVE: readonly StatusDef[] = [
  // In a person's words (T5 r4 looker-rules R8, looker-screen S32): "adds 1 to each of its owner's hits a stack".
  { id: RISE, behaviour: "hitBonus", ticks: "never", name: "Rise", note: "Rise: each point adds 1 to every hit its holder makes, for the rest of the fight" },
  { id: RAVENOUS, behaviour: "hitBonus", ticks: "never", name: "Ravenous", note: "Ravenous: each point adds 1 to every hit this foe makes while it stands unlit in the caves' dark" },
  // A3 r1 (synthesis 5; L122): core's damage over time with no drop (`ticks` never), so it carries a build.
  { id: CRACKS, behaviour: "overTime", ticks: "never", name: "Cracks", note: "Cracks: as its turn starts, this foe loses 1 health for each point, and Guard does not stop it. Cracks never wear off" },
  // A3 r1 (synthesis 5; L116): each spares the stack you put on, so it outlasts the turn it is put on.
  { id: UNDERMINED, behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Undermined", note: `Undermined: hits on this foe deal ${takesMoreWords(RULE_FACTORS.exposed)}. ${FALLS}` },
  { id: BLINDED, behaviour: "dealsLess", ticks: "sideEnd", sparesFresh: true, name: "Blinded", note: `Blinded: this foe's hits deal ${dealsLessWords(RULE_FACTORS.shaken)}. ${FALLS}` },
];

/** The classic statuses delve's five do not take the ids of, which readers outside core still read by key. */
const CLASSIC_LEFT: readonly StatusDef[] = CLASSIC_STATUSES.filter((d) => !DELVE.some((x) => x.id === d.id));

/** The game's status table: delve's five, then the classic Grit and Bleeding, read by key outside core. */
export const STATUSES: StatusTable = [...DELVE, ...CLASSIC_LEFT];

/** Delve's own statuses, before the classic ones. */
export const OWN_STATUSES: readonly StatusDef[] = DELVE;
