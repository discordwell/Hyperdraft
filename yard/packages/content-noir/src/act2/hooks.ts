// Each Act 2 lead's hook: the one line its card shows on the board, at most 12 words, in the story's voice
// (act2-staged.md section 9; the owner, 2026-12-04, BRIEF 5.4: "there are way too many words").

import type { LeadId } from "@yard/core";
import type { ArtKey } from "../city/types.ts";
import type { Speaker } from "../story/types.ts";
import { A2_1, A2_1B, A2_10, A2_11, A2_2, A2_3, A2_3B, A2_4, A2_5, A2_6, A2_7, A2_MIDPOINT } from "./leads.ts";

const street = (id: string): LeadId => id as LeadId;

export const act2LeadHooks: Readonly<Record<LeadId, string>> = {
  [A2_MIDPOINT]: "My Walt went down on the deep shift a month ago. The men who come back up don't know their own wives.",
  [A2_1]: "Those fish crates off the Molly B. clink when they set them down.",
  [A2_2]: "My Walt filed four safety reports on Number Nine. After the fourth one, they put him on the deep shift.",
  [A2_3]: "I've got a bookkeeper in my back room who talks after his fourth drink. Want to hear him?",
  [A2_3B]: "A bookkeeper took a police sergeant's whole pension at my card table, and he's back tonight. Come sit in.",
  [A2_4]: "Every Friday the company banks its silver at the Lantern Row Savings Bank, for somebody up on Crown Hill. I want to know who.",
  [A2_5]: "Leland Coyle's burning the special police payroll at his bottling plant tonight. The union needs those pages.",
  [A2_7]: "Let me buy you a drink at the Gilded Bell tonight, Augie. My treat.",
  [A2_10]: "Sloane? The cops are raiding me at midnight. Come take a briefcase out of my coat room before they do.",
  [A2_11]: "The roof came down in Section Four, mister. There's men behind it, and the company sent the rest of us home.",
  [street("street_rye_under_the_bread_act2")]: "A bakery truck went off Pier Nine with the driver still in the cab, Augie. Hurry.",
  [street("street_wake_at_the_anchor_act2")]: "A miner died of bathtub gin, and his brother has the man who sold it by the collar.",
  [street("street_bag_man_act2")]: "A bag man comes down Lantern Row tonight with two bags. Find out where the money goes."
};

/**
 * Who says each lead's line: the face in its card's corner when the lead comes to the office (BUILD-WORDS W2, from the
 * sections' read-throughs; VOICE rule 1). A lead a close hands on shows that close's speaker instead (W5).
 */
export const act2LeadBringers: Readonly<Record<LeadId, Speaker>> = {
  [A2_MIDPOINT]: "bust/nell",
  [A2_1]: "bust/cobbler",
  [A2_2]: "bust/nell",
  [A2_3]: "bust/rosa",
  [A2_3B]: "bust/rosa",
  [A2_4]: "bust/dot",
  [A2_5]: "bust/chairman",
  [A2_7]: "bust/benny",
  [A2_10]: "bust/rosa",
  [A2_11]: "bust/shift_boss",
  [street("street_rye_under_the_bread_act2")]: "bust/doc",
  [street("street_wake_at_the_anchor_act2")]: "bust/cobbler",
  [street("street_bag_man_act2")]: "bust/rosa",
};

/**
 * What a lead card holds in its corner where no person brought it (W5; act1/hooks.ts `act1LeadCorners`): Pour Night's note in
 * a miner's block capitals (act2.pictures.md; its words set in code, W11, `new:lead:a2_6_pour_night:note`).
 */
export const act2LeadCorners: Readonly<Record<LeadId, ArtKey>> = {
  [A2_6]: "office/prop/note.pour_night",
};

/** A lead card's own picture where one was painted for it (W5; act1/hooks.ts `act1LeadPictures`). */
export const act2LeadPictures: Readonly<Record<LeadId, ArtKey>> = {
  [A2_1B]: "lead/fish_trucks",
  [street("street_policy_writer_act2")]: "lead/numbers_man",
  [street("street_tunnel_mouth_act2")]: "lead/pit_mouth",
  [street("street_raid_wagon_act2")]: "lead/raid_wagon",
  [street("street_picket_coffee_act2")]: "lead/picket",
  [street("street_rye_on_the_trolley_act2")]: "lead/rye_trolley",
};
