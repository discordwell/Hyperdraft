// The Celebrants (2026-12-26, BRIEF 5.69): whom the Doorman lets in where he comes with SCP-2317, two in all. On its page a celebrant goes round
// the seven pillars its chains hang from and scatters holy water, in a helmet that hides who they are. So each chain that is off
// is one sprinkle more: what hangs in the cage is what he hits with.

import type { CageState } from "../../types.ts";
import type { Foe } from "./foe.ts";

/** How many of SCP-2317's chains are off by now; one where nobody has it in a cage. */
const chainsOff = (s: Pick<CageState, "foes">): number => Math.max(1, ...Object.values(s.foes ?? {}).map((x) => x.chains?.off ?? 0));

export const celebrant: Foe = {
  about: "One of those who hold the rite that keeps SCP-2317 chained. The helmet is so that nobody knows who he is.",
  says: () => "He sprinkles you once for every chain that is off SCP-2317.",
  blow: (x, as) => ({ amount: as.amount, times: chainsOff(x.s) }),
};
