// Written from beast-deals 3 and its critic's list (2026-12-22). A card's words, its counts and its noise are all read
// from its Loud number, so turning that number over on every card is nearly the whole deal; the rest is the first hand's
// Block card (mechanics/cage/deals.ts).

import type { DealFile, TuningValue } from "../../../packages/core/src/index.ts";
import { trophyId } from "../content/keys.ts";
import { KIND_KEYS, cardDefOf, kindId } from "../mechanics/cage/cards.ts";

/** How loud a quiet card is: the number to turn. Too weak, 4. At 2 it is no big noise, and what reads the big noise goes blank. */
const QUIET_IS = 3;

const TIERS = ["base", "upgraded"] as const;

export const BACK_TO_FRONT_EARMUFFS: DealFile = {
  name: "Back-to-Front Earmuffs",
  face: "Every quiet card is Loud 3. Every loud card is quiet.",
  sets: {
    ...Object.fromEntries(
      KIND_KEYS.flatMap((k) => {
        const def = cardDefOf(k);
        return TIERS.flatMap((t): [string, TuningValue][] => {
          const { effect } = def[t];
          const last = effect[effect.length - 1]!;
          const turned = last.op === "mech" && last.n === 0 ? QUIET_IS : 0;
          // The noise is a face's last operation, and the card's data says it again (cage/data.ts holds the two equal).
          return [
            [`cards.${def.id}.${t}.effect.${effect.length - 1}.n`, turned],
            [`cards.${def.id}.mech.cage.loud.${t}`, turned],
          ];
        });
      }),
    ),
    // Cards that are only noise, and what would hush every card he plays or pay him for each one.
    "economy.notOffered": [
      ...(["lights_out", "make_noise", "louder", "speaker_stack"] as const).map(kindId),
      ...(["earplugs", "indoor", "popper", "whistle", "echo_chamber", "feedback_loop", "bullhorn"] as const).map(trophyId),
    ],
  },
};
