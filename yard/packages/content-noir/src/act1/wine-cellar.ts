// Bible part 1 section 7: Down in the Wine Cellar, the owner's encounter and
// the first executable example. Unit: noir content (U6).

import type { CaseDef } from "@yard/core";
import { actionId, caseId, leadId } from "@yard/core";
import { inOrder, ownPlate, placeholderLastWave, step, symbols } from "../dsl.ts";
import { SEWER_RAT } from "./enemies.ts";

export const WINE_CELLAR = caseId("wine_cellar");
export const ONE_RAT = actionId("one_rat");
export const TWO_RATS = actionId("two_rats");

const rat = { enemy: SEWER_RAT, cast: null, ownStep: null } as const;

export const wineCellar: CaseDef = {
  id: WINE_CELLAR,
  name: "Down in the Wine Cellar",
  act: 1,
  tier: "normal",
  street: false,
  place: ownPlate(WINE_CELLAR),
  opening: null,
  people: [],
  enemies: [rat, rat, rat],
  // A2's placeholder (dsl.ts): the first wave again, under the drain's cap of 6, on turn 4 or 5. Encounter v2 6.1's
  // backup is the same wave: the drain backing up.
  waves: [placeholderLastWave("normal", [rat, rat, rat], 6)],
  scene: {
    name: "The Cellar",
    pattern: {
      actions: [
        { id: ONE_RAT, name: "Rats", effect: [{ op: "summon", enemy: SEWER_RAT, count: 1, upTo: 6 }] },
        { id: TWO_RATS, name: "Rats", effect: [{ op: "summon", enemy: SEWER_RAT, count: 2, upTo: 6 }] },
      ],
      opener: [],
      then: {
        kind: "pick",
        options: [
          { action: ONE_RAT, weight: 1, notTwice: false },
          { action: TWO_RATS, weight: 1, notTwice: false },
        ],
      },
      swaps: [],
    },
  },
  beats: inOrder(
    step("calm_her", "Calm her", [symbols(1, "lips")]),
    step("find_the_bottle", "Find the bottle", [symbols(2, "lens", "book")]),
    step("the_locked_door", "The locked door", [symbols(2, "key")]),
    step("get_her_out", "Get her out", [symbols(1, "boot", "lips")]),
  ),
  optional: null,
  rival: null,
  onClose: [],
  // Rule 147: the split lead "Her Employer's Letter" (story A1-2), docks and house routes.
  followUps: [leadId("a1_2_employers_letter")],
};
