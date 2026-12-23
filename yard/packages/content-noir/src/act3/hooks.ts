// Each Act 3 lead's hook: the one line its card shows on the board, at most 12 words (act3-staged.md section 4; the
// owner, 2026-12-04, BRIEF 5.4: "there are way too many words").

import type { LeadId } from "@yard/core";
import type { ArtKey } from "../city/types.ts";
import type { Speaker } from "../story/types.ts";
import { A3_1, A3_1B, A3_2, A3_2B, A3_3, A3_4, A3_5, A3_6, A3_7, A3_MIDPOINT } from "./leads.ts";

const street = (id: string): LeadId => id as LeadId;

export const act3LeadHooks: Readonly<Record<LeadId, string>> = {
  [A3_MIDPOINT]: "The judge ordered the Trust to open its books to me. Meet me in the reading room.",
  [A3_1]: "A man's been standing in the rain under the Viaduct two days, and it ain't raining anyplace else.",
  [A3_1B]: "There's a fellow under the Viaduct who won't come to the fire.",
  [A3_2]: "It's the first new lamp down here in thirty years.",
  [A3_2B]: "Somebody put a gas lamp up at the yards, and the gas company never heard of it.",
  [A3_3]: "The League paid for eleven death notices tomorrow, all for folks who never had a dime.",
  [A3_4]: "I sold forty silver hand mirrors to Mr. Ashworth's house. Who needs forty mirrors?",
  [A3_5]: "The paper says the League's choir has forty voices. I count forty-one in the picture.",
  [A3_6]: "Every October the County Recorder puts the same cause of death on all my paupers.",
  [A3_7]: "The League's giving a ball for the late mayor. Come and hand Ashworth his papers.",
  [street("street_shell_game_act3")]: "Some of my swells lost at a shell game tonight, and came in with chalk on their palms.",
  [street("street_coal_cellar_act3")]: "The rats are all coming up out of my coal chute at once.",
  [street("street_truck_off_the_pier_act3")]: "A laundry truck went off Pier Nine before dawn with the driver still in it.",
  [street("street_two_drunks_act3")]: "Two fellows in funeral black are fighting outside the Anchor, and buying the street drinks to watch.",
  [street("street_paddy_wagon_act3")]: "There's a fellow with chalk on his hand, and a black wagon's backing up to him.",
  [street("street_dead_cart_act3")]: "The League's cart took a widow's husband off Pier Nine. She wants him buried under his own name.",
  [street("street_jungle_coffee_act3")]: "Something's been sitting at my fire every night, drinking my coffee.",
  [street("street_last_car_act3")]: "Every night two men in black take a passenger off my last car, at the top of the Hill.",
};

/**
 * Who says each lead's line: the face in its card's corner when the lead comes to the office (BUILD-WORDS W2, from the
 * sections' read-throughs; VOICE rule 1). A lead a close hands on shows that close's speaker instead (W5).
 */
export const act3LeadBringers: Readonly<Record<LeadId, Speaker>> = {
  [A3_MIDPOINT]: "bust/dot",
  [A3_1]: "bust/road_kid",
  [A3_1B]: "bust/tuesday",
  [A3_2]: "bust/cobbler",
  [A3_2B]: "bust/yard_man",
  [A3_3]: "bust/foreman",
  [A3_4]: "bust/sorkin",
  [A3_5]: "bust/cobbler",
  [A3_6]: "bust/doc",
  [A3_7]: "bust/dot",
  [street("street_shell_game_act3")]: "bust/rosa",
  [street("street_coal_cellar_act3")]: "bust/super",
  [street("street_truck_off_the_pier_act3")]: "bust/doc",
  [street("street_two_drunks_act3")]: "bust/cobbler",
  [street("street_paddy_wagon_act3")]: "bust/road_kid",
  [street("street_dead_cart_act3")]: "bust/doc",
  [street("street_jungle_coffee_act3")]: "bust/tuesday",
  [street("street_last_car_act3")]: "bust/motorman",
};

/** A lead card's own picture where one was painted for it (W5; act1/hooks.ts `act1LeadPictures`). */
export const act3LeadPictures: Readonly<Record<LeadId, ArtKey>> = {
  [A3_5]: "lead/athenaeum_choir",
};
