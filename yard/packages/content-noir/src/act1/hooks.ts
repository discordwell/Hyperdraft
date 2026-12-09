// Each Act 1 lead's hook: the one line its card shows on the board, at most 12
// words, in the story's voice (screen R4, 2026-12-05). The owner, 2026-12-04
// (BRIEF 5.4): "there are way too many words ... I don't want to read a bunch
// of language if I don't have to"; BRIEF 1.3: story and theme come first, so the
// line keeps the story and the facts of the rules are the card's symbols. Each
// is written from the lead's full text (leads.ts, street.ts), which stays: the
// card turns over to it, and the Casebook lists it. Kept in its own file so the
// leads' texts and numbers can change without touching it.

import type { LeadId } from "@yard/core";
import { A1_1, A1_1B, A1_2, A1_3, A1_3B, A1_4, A1_5, A1_6, A1_6B, A1_7, A1_7B, A1_8, A1_8B, A1_9, A1_10, A1_11, A1_MIDPOINT } from "./leads.ts";

/** A street lead's id (street.ts `streetLead`). */
const street = (id: string): LeadId => id as LeadId;

export const leadHooks: Readonly<Record<LeadId, string>> = {
  [A1_MIDPOINT]: "A red-haired girl slept four nights in the hobo jungle.",
  [A1_1]: "The Ashworths' maid went down for wine an hour ago.",
  [A1_1B]: "The cellar kept the maid. Cook won't go after her.",
  [A1_2]: "Haller drinks at the Anchor. The Alderman's papers burn tonight.",
  [A1_3]: "Strange chalk on the water tower, and two men gone.",
  [A1_3B]: "The brakeman drinks to empty boots under the water tower.",
  [A1_4]: "A gray homburg chalked the tower. His Packard sleeps on Pier Nine.",
  [A1_5]: "Doc has a nameless floater with chalk ground into both palms.",
  [A1_6]: "Two hoods squeeze the Ninth Street newsstand. Today is Friday.",
  [A1_6B]: "Every Friday two hoods count a one-legged man's week.",
  [A1_7]: "Tar Street is burning, with Dot's last friend inside.",
  [A1_7B]: "The fire box rings on Tar Street. No engine comes.",
  [A1_8]: "Sorkin keeps every pawn ticket. Somebody wants into his back room.",
  [A1_8B]: "Ida pawned her wedding band at Sorkin's. He keeps every ticket.",
  [A1_9]: "Big Sal keeps the Ragman's books behind one of his boys.",
  [A1_10]: "A man in a peacoat laughed while he split a clerk's head.",
  [A1_11]: "The Professor teaches pickpockets in a Cable Street cellar.",
  [street("street_shell_game_act1")]: "A crowd that never wins, and a shell man with fast hands.",
  [street("street_coal_cellar_act1")]: "Rats in the coal cellar, and the tenants burning their chairs.",
  [street("street_truck_off_the_pier_act1")]: "A bakery truck went off Pier Nine with the driver inside.",
  [street("street_two_drunks_act1")]: "Two stevedores swinging outside the Anchor, and the crowd betting.",
  [street("street_paddy_wagon_act1")]: "A yard bull has a drifter who knew me at the Fourth.",
  [street("street_ragmans_cart_act1")]: "A picker lifted a dead man's burial coat off a bench.",
  [street("street_jungle_coffee_act1")]: "A new man in the jungle is drinking everybody's coffee.",
  [street("street_trolley_dips_act1")]: "Two dips work the Cable Street trolley at the shift change.",
};
