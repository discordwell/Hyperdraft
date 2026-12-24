// Cards nothing offers any more. A run that has one keeps it, and plays it as it always did (the owner, 2026-12-24).

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { card, does, draw, hit, just, next, nextTurns, numb, own, scale, shell, some, worn } from "./kit.ts";
import { oftens, strain } from "./moults.ts";

const missing = own("limbsLost");

export const goneCards: CardDef[] = [
  card("dead", "Numb to the Wrist", "special", 1, (up) => [hit(15), up ? next(numb(1, "player")) : numb(2, "player")], ["Deal #0 damage. You are Numb #1.", "Deal #0 damage. Next turn you are Numb #1.0."]),
  card("buckram", "Layer on Layer", "special", 1, (up) => (up ? [does("buckram", 4), nextTurns(2, does("buckram", 4))] : [shell(4), nextTurns(2, shell(4))]), ["Gain #0 Shell now and at the start of your next two turns.", "Gain #0 Shell, or 9 if you are Soft, now and at the start of your next two turns."]),
  card("pick", "Pick at It", "special", 0, (up) => (up ? [does("stripAll"), draw(scale(own("droppedFives"), 2))] : [does("strip", 5), draw(2)]), ["Lose #0 Shell. Draw #1 cards.", "Lose all your Shell. Draw =1 cards, and 1 more for every 5 lost%1."], some(worn, "You have no Shell to lose.")),
  card("chin", "Take It on the Chin", "special", 0, (up) => [draw(up ? scale(own("hitsComing"), 3) : 3), does("chin")], ["Draw #0 cards. This turn every hit on you goes past Shell.", "Draw =0 cards, 1 more for each hit that is coming%0. This turn every hit on you goes past Shell."], { holds: "Every hit goes past Shell already." }),
  card("makedo", "Make Do", "special", 0, (up) => [draw(just(missing, up ? 3 : 2))], ["Draw 2 cards for each limb you are missing%0.", "Draw 3 cards for each limb you are missing%0."], some(missing, "You have all your limbs.")),
  card("straps", "Let Out the Straps", "special", 1, (up) => [does("straps", up ? 3 : 2), shell(10)], ["Your shell holds twice as much. Gain #1 Shell.", "Your shell holds three times as much. Gain #1 Shell."]),
  card("already", "Already Split", "special", 0, () => [], oftens("While this is in your hand, moult"), { unplayable: true, splits: strain }),
];
