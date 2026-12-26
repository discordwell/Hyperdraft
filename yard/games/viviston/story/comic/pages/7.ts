// Page 7. The head. The page turns on the chip: the next picture is the answer.
import type { Page } from "../../../client/comic/page.ts";
import { SAID, WHO } from "../words.ts";

export const PAGE_7: Page = {
  id: "7", comes: "turns",
  panels: [
    { id: "7.1", box: [48, 48, 1104, 470], picture: { of: "7.1" }, sees: "The hall from behind the Melk leader. The chairs lie on their backs; of the humans one sees the soles of their boots and one white cuff. A big red-haired Melk puts the metal bars back into the box.", says: [
      { who: WHO.talok, text: SAID["7.1"][0], at: [800, 109], to: [[928, 184]] },
      { who: WHO.big, text: SAID["7.1"][1], at: [430, 172], to: [[728, 250]], wide: 330 },
    ] },
    { id: "7.2", box: [48, 536, 460, 420], picture: { of: "7.2" }, sees: "A small Melk kneels on the far side of the table with a knife. He does not look up.", says: [
      { who: WHO.salvor, text: SAID["7.2"], at: [171, 612], to: [[284, 724]], wide: 250 },
    ] },
    { id: "7.3", box: [526, 536, 626, 420], picture: { of: "7.3" }, sees: "From the floor: the leader and the small one bend over us and look at something." },
    { id: "7.4", box: [48, 974, 640, 578], picture: { of: "7.4" }, sees: "The captain's head, his eyes shut, its top cut off level like the lid of a pumpkin. It is hollow and clean. Inside is one chip, with cables to the eyes and down into the neck, and a thin antenna.", says: [
      // What stands on the chip is read in the next panel; here it is only as large as it would be.
      { who: WHO.chip, text: SAID["7.5"], kind: "print", at: [307, 1156], wide: 53, size: 0.165, turn: -3, faint: true },
    ] },
    { id: "7.5", box: [706, 974, 446, 578], picture: { of: "7.5" }, sees: "The chip, close. A label is printed on it; the lines after the first are under a smear of blood and cannot be read.", says: [
      { who: WHO.chip, text: SAID["7.5"], kind: "print", at: [942, 1232], wide: 262, size: 0.82, turn: -3.2 },
    ] },
  ],
};
