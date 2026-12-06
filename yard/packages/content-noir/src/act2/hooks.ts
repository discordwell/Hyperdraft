// Each Act 2 lead's hook: the one line its card shows on the board, at most 12 words, in the story's voice
// (act2-staged.md section 9; the owner, 2026-12-04, BRIEF 5.4: "there are way too many words").

import type { LeadId } from "@yard/core";
import { A2_1, A2_1B, A2_2, A2_3, A2_3B, A2_4, A2_5, A2_6, A2_7, A2_8, A2_9, A2_MIDPOINT } from "./leads.ts";

const street = (id: string): LeadId => id as LeadId;

export const act2LeadHooks: Readonly<Record<LeadId, string>> = {
  [A2_MIDPOINT]: "Local 12 votes tonight on walking out. Dunne's men line the walls.",
  [A2_1]: "The Molly B. unloads Canadian fish that doesn't smell like fish.",
  [A2_1B]: "Fish trucks drive into the subway dig every Tuesday night.",
  [A2_2]: "A shop steward filed a safety report and vanished that week.",
  [A2_3]: "Coyle's bookkeeper plays stud tonight, and Rosa pours. Keep up.",
  [A2_3B]: "A precinct sergeant loses to Coyle's bookkeeper every Thursday night.",
  [A2_4]: "Coyle pays an account called the Hill, in silver, every Friday.",
  [A2_8]: "The city's tunnel inspector photographed Section Four. Dunne wants the plates.",
  [A2_9]: "Section Four caved in this morning. Men are still tapping.",
  [A2_5]: "Coyle burns his books tonight, a page at a time, reading Lamentations.",
  [A2_6]: "Gus pours footings at night. Three Treasury talkers are on the roster.",
  [A2_7]: "Benny Lusk wants to buy you a drink. His treat.",
  [street("street_policy_writer_act2")]: "A policy writer on Lantern Row pays sixty to one. Nobody collects.",
  [street("street_tunnel_mouth_act2")]: "Crates come up out of the subway dig every night.",
  [street("street_rye_under_the_bread_act2")]: "A bakery truck went off Pier Nine, heavy with rye.",
  [street("street_wake_at_the_anchor_act2")]: "A sandhog died of bathtub gin. His brother found the seller.",
  [street("street_raid_wagon_act2")]: "The dry squad has Rosa Quill against the wagon.",
  [street("street_bag_man_act2")]: "Coyle's bag man walks Friday's money down Lantern Row.",
  [street("street_picket_coffee_act2")]: "Scabs took the strikers' coffee. Somebody ought to say something.",
  [street("street_rye_on_the_trolley_act2")]: "Two men ride the Cable Street trolley with suitcases that clink.",
};
