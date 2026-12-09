// Each Act 1 lead's hook: the one line its card shows, said by the face in its corner (screen R4, 2026-12-05;
// BUILD-WORDS W5). The owner, 2026-12-04 (BRIEF 5.4): "there are way too many words ... I don't want to read a bunch
// of language if I don't have to"; BRIEF 1.3: story and theme come first, so the line keeps the story and the facts of
// the rules are the card's symbols. The card has no back and the Casebook shows this same line: a lead has no longer
// text (the words table cuts it). Kept in its own file so the leads' numbers can change without touching it.

import type { LeadId } from "@yard/core";
import type { ArtKey } from "../city/types.ts";
import type { Speaker } from "../story/types.ts";
import { A1_1, A1_1B, A1_2, A1_3, A1_3B, A1_4, A1_5, A1_6, A1_6B, A1_7, A1_7B, A1_8, A1_8B, A1_9, A1_10, A1_11, A1_MIDPOINT } from "./leads.ts";

/** A street lead's id (street.ts `streetLead`). */
const street = (id: string): LeadId => id as LeadId;

export const leadHooks: Readonly<Record<LeadId, string>> = {
  [A1_MIDPOINT]: "That redhead you're after slept four nights at my fire, under the Viaduct. The boys won't want a cop in the jungle. Come anyhow.",
  [A1_1]: "Our maid went down to the cellar an hour ago and hasn't come back up. Mr. Ashworth won't have the police in the house.",
  [A1_1B]: "This is Mrs. Daly, the Ashworths' cook. Would you come and get our Bridget out of the cellar?",
  [A1_2]: "I'm to bring it to Fritz at the Anchor at closing time, if the butler don't burn it first.",
  [A1_3]: "Somebody's chalking the water tower down the yards, and it ain't our marks. Two fellas who slept under it are gone. Left their boots.",
  [A1_3B]: "The brakeman at the yards saw something under the water tower. He's been drunk ever since.",
  [A1_5]: "I've got your man from under the pier, Augie. He's got no name, and there's chalk ground into both his palms. The Ragman's people keep asking for his coat.",
  [A1_6]: "Two fellas lean on the newsstand man on Ninth every Friday, for money he never borrowed. It's Friday.",
  [A1_6B]: "Every Friday two hoods clean out the cigar box at the newsstand on Ninth.",
  [A1_7]: "There's a fire on Tar Street, at the house where Dot's friend Lottie boards. Would you go?",
  [A1_7B]: "Mr. Sloane! Fire on Tar Street, and no engine's come! Dot's friend Lottie is still up there!",
  [A1_8]: "The Ragman's people pawn at Abe Sorkin's, and somebody's been in his back room.",
  [A1_8B]: "Ida Pruitt pawned her wedding ring at Sorkin's to pay the Ragman.",
  [A1_10]: "Seen the paper? A fellow in a peacoat beat up one of their reporters under the Viaduct, and laughed the whole time.",
  [A1_11]: "My Stanley hasn't been home in nine days, Mr. Sloane. He's a good boy. Then I saw him at the fish market, holding another man's wallet.",
  [street("street_shell_game_act1")]: "Nobody ever wins at that shell game on Cable and Ninth.",
  [street("street_coal_cellar_act1")]: "The furnace has been out all week at 40 Tar Street.",
  [street("street_paddy_wagon_act1")]: "A yard bull's got a drifter against a boxcar at the yards. The drifter says he knew you on the force.",
  [street("street_ragmans_cart_act1")]: "A widow wants her husband's good coat back. The Ragman's pickers took it off his body on Pier Nine.",
  [street("street_jungle_coffee_act1")]: "Somebody's been taking the coffee since the new man came.",
  [street("street_trolley_dips_act1")]: "The motorman on the Cable Street trolley takes a quarter to look the other way.",
};

/**
 * Who says each lead's line: the face in its card's corner when the lead comes to the office (BUILD-WORDS W2, from the
 * sections' read-throughs; VOICE rule 1). A lead a close hands on shows that close's speaker instead (W5).
 */
// The read-through names no face for the Shell Game's card (a note under the door): the cobbler, who carries the
// building's messages up the stairs, stands in until W5 draws its bringer (2026-12-09).
export const leadBringers: Readonly<Record<LeadId, Speaker>> = {
  [A1_MIDPOINT]: "bust/tuesday",
  [A1_1]: "bust/housekeeper",
  [A1_1B]: "bust/daly",
  [A1_2]: "bust/bridget",
  [A1_3]: "bust/road_kid",
  [A1_3B]: "bust/cobbler",
  [A1_5]: "bust/doc",
  [A1_6]: "bust/sal_boy",
  [A1_6B]: "bust/cobbler",
  [A1_7]: "bust/ida",
  [A1_7B]: "bust/neighbor",
  [A1_8]: "bust/landlady",
  [A1_8B]: "bust/cobbler",
  [A1_10]: "bust/cobbler",
  [A1_11]: "bust/kowalczyk",
  [street("street_shell_game_act1")]: "bust/cobbler",
  [street("street_coal_cellar_act1")]: "bust/neighbor",
  [street("street_paddy_wagon_act1")]: "bust/road_kid",
  [street("street_ragmans_cart_act1")]: "bust/doc",
  [street("street_jungle_coffee_act1")]: "bust/road_kid",
  [street("street_trolley_dips_act1")]: "bust/cobbler",
};

/**
 * A lead card's own picture where one was painted for it (BUILD-WORDS W5 and section 4; yard/notes/words-art-check.md):
 * what the card shows in place of its case's place, since the title alone, or a line, would have to say it.
 */
export const leadPictures: Readonly<Record<LeadId, ArtKey>> = {
  [A1_4]: "lead/packard",
  [A1_5]: "lead/no_name",
  [A1_6B]: "lead/cigar_box",
  [A1_7]: "lead/smoke",
  [street("street_two_drunks_act1")]: "lead/two_drunks",
};

/** What a lead card holds in its corner where no person brought it, and no line beside it (W5): Big Sal's calling card. */
export const leadCorners: Readonly<Record<LeadId, ArtKey>> = {
  [A1_9]: "office/prop/sal_card",
};
