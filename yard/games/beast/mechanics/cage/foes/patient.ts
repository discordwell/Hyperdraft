// A Cured Patient (2026-12-22): it stands between him and SCP-049, and in the cage it pushes nothing of its own (its
// `push` is 0, content/act2/things.ts), only with its panic. So a big scare aimed past it lands on it as panic: the small
// one goes first, and it is out of the way for nothing. Its panic alone changed no turn for somebody who knew it.

import type { Foe } from "./foe.ts";
import { stepsIn } from "./gate_guard.ts";

export const patient: Foe = {
  says: () => "Aim at SCP-049 and it steps in front. In the cage it pushes only with its panic.",
  more: [
    "It does the same for anyone who isn't a patient, and the front patient that's loose is the one that steps in.",
    "All the card would do to the one you aimed at, it does to the patient. Your noise goes round it.",
    "Fright past its nerve is panic, and so is every noise it hears in the cage: calm it, or keep quiet.",
    "It is one more in the cage for prize money and for every card that counts them.",
  ],
  reaches: stepsIn,
};
