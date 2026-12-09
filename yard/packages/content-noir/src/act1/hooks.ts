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
