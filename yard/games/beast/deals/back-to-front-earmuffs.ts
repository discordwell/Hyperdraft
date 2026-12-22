// Written from beast-deals 3 and its critic's list (2026-12-22). A card's words, its counts and its noise are all read
// from its Loud number, so turning that number over on every card is nearly the whole deal; the rest is the first hand's
// Block card (mechanics/cage/deals.ts).

import type { DealFile, TuningValue } from "../../../packages/core/src/index.ts";
import { trophyId } from "../content/keys.ts";
import { KIND_KEYS, cardDefOf, kindId } from "../mechanics/cage/cards.ts";
import { CAGE, LOUD_BY } from "../mechanics/types.ts";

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
          const at = effect.length - 1;
          const last = effect[at]!;
          const printed = last.op === "mech" ? last.n : 0;
          // A card whose own count makes its noise (Encore's better face, Jumble Sale) is a loud card: its count makes none here.
          const counts = effect.flatMap((op, i) => (op.op === "mech" && op.id === CAGE && LOUD_BY.has(op.ev) ? [i] : []));
          const turned = printed === 0 && counts.length === 0 ? QUIET_IS : 0;
          return [
            ...counts.map((i): [string, TuningValue] => [`cards.${def.id}.${t}.effect.${i}.n`, 0]),
            // The noise is a face's last operation, and the card's data says it again (cage/data.ts holds the two equal).
            ...(turned === printed ? [] : [`cards.${def.id}.${t}.effect.${at}.n`, `cards.${def.id}.mech.cage.loud.${t}`].map((path): [string, TuningValue] => [path, turned])),
          ];
        });
      }),
    ),
  },
  // Cards that are only noise, or better upgraded only by it (Encore, Rattle the Bars), and what would hush every card he plays or pay him for each one.
  leaves: [
    ...(["lights_out", "make_noise", "louder", "speaker_stack", "encore", "rattle"] as const).map(kindId),
    ...(["earplugs", "indoor", "popper", "whistle", "echo_chamber", "feedback_loop", "bullhorn"] as const).map(trophyId),
  ],
};
