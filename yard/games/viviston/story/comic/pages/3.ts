// Page 3. The offer. In the hall the humans sit left and look right, the Melk are right and look left.
import type { Page } from "../../../client/comic/page.ts";
import { SAID, WHO } from "../words.ts";

export const PAGE_3: Page = {
  id: "3", comes: "turns",
  panels: [
    { id: "3.1", box: [48, 48, 1104, 500], picture: { of: "3.1" }, sees: "A hall far too large for seven people. Four human officers in white dress uniform sit at one end of a long table. Across from them sits the Melk leader, two of his people standing behind him. Through the tall window between them one sees the ship's side, and a long shut seam in it.", says: [
      { who: WHO.captain, text: SAID["3.1"], at: [330, 122], to: [[494, 266]], wide: 440 },
    ] },
    { id: "3.2", box: [48, 566, 543, 400], picture: { of: "3.2" }, sees: "The Melk leader, his arms folded, in no hurry at all.", says: [
      { who: WHO.talok, text: SAID["3.2"], at: [225, 661], to: [[410, 792]], wide: 330 },
    ] },
    { id: "3.3", box: [609, 566, 543, 400], picture: { of: "3.3" }, sees: "The captain, a round, bald man with a moustache, close. He is not angry; he is making sure.", says: [
      { who: WHO.captain, text: SAID["3.3"], at: [820, 628], to: [[882, 800]], wide: 440 },
    ] },
    { id: "3.4", box: [48, 984, 400, 568], picture: { of: "3.4" }, sees: "The Melk leader opens one hand. He has pushed an open box of metal bars across the table.", says: [
      { who: WHO.talok, text: SAID["3.4"][0], at: [150, 1028] },
      { who: WHO.talok, text: SAID["3.4"][1], at: [232, 1130], to: [[246, 1300]], joins: true, wide: 320 },
      { who: WHO.talok, text: SAID["3.4"][2], at: [350, 1490], to: [[272, 1334]], bend: -0.1 },
    ] },
    { id: "3.5", box: [466, 984, 686, 568], picture: { of: "3.5" }, sees: "The four humans in a row: the captain, the first officer, the second mate, the third mate. All sit in the same way, with the same tilt of the head.", says: [
      { who: WHO.captain, text: SAID["3.5"][0], at: [588, 1074], to: [[560, 1258]], wide: 230 },
      { who: WHO.first, text: SAID["3.5"][1], at: [806, 1100], to: [[734, 1266]], wide: 190 },
      { who: WHO.mate, text: SAID["3.5"][2], at: [990, 1118], to: [[902, 1286]], wide: 200 },
      { who: WHO.young, text: SAID["3.5"][3], at: [1058, 1213], to: [[1062, 1300]], wide: 140 },
    ] },
  ],
};
