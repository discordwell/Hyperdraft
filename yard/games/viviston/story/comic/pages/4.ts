// Page 4. "So convince us", up to the one word all four of them say. The page turns there.
import type { Page } from "../../../client/comic/page.ts";
import { SAID, WHO } from "../words.ts";

export const PAGE_4: Page = {
  id: "4", comes: "turns",
  panels: [
    { id: "4.1", box: [48, 48, 360, 330], picture: { of: "4.1" }, sees: "The Melk leader grins with all his teeth.", says: [
      { who: WHO.talok, text: SAID["4.1"], at: [128, 138], to: [[218, 190]], wide: 128 },
    ] },
    { id: "4.2", box: [426, 48, 726, 330], picture: { of: "4.2" }, sees: "The captain and the first officer from the side, one behind the other, looking at him.", says: [
      { who: WHO.captain, text: SAID["4.2"][0], at: [820, 106], to: [[752, 212]] },
      { who: WHO.first, text: SAID["4.2"][1], at: [1040, 104], to: [[1032, 230]] },
    ] },
    { id: "4.3", box: [48, 396, 300, 330], picture: { of: "4.3", shows: [0.04, 0.12, 0.76, 0.76] }, sees: "The Melk leader raises one finger.", says: [
      { who: WHO.talok, text: SAID["4.3"], at: [262, 660], to: [[206, 578]] },
    ] },
    { id: "4.4", box: [366, 396, 786, 330], picture: { of: "4.4" }, sees: "Viviston, a grown city in layers, all its lights on, a searchlight on a mast over every district. A doctor with very long fingers works on somebody who is chatting; people sit in a round pool; a child is chased by a living toy.", says: [
      { who: WHO.talok, text: SAID["4.4"], at: [640, 470], to: [[343, 562]], wide: 460, bend: -0.04 },
    ] },
    { id: "4.5", box: [48, 744, 543, 300], picture: { of: "4.5" }, sees: "The table from straight above. He has set three metal bars around one coin, and his hand lies at the coin.", says: [
      { who: WHO.talok, text: SAID["4.5"][0], at: [202, 806], wide: 290 },
      { who: WHO.talok, text: SAID["4.5"][1], at: [190, 952], joins: true, wide: 240 },
    ] },
    { id: "4.6", box: [609, 744, 543, 300], picture: { of: "4.6" }, sees: "Three pairs of Melk arms, folded, one behind the other. In the crook of the nearest there is a straight edge of dark metal.", says: [
      { who: WHO.talok, text: SAID["4.6"][0], at: [684, 784], to: [[600, 758]], bend: 0 },
      { who: WHO.talok, text: SAID["4.6"][1], at: [822, 806], joins: true },
      { who: WHO.talok, text: SAID["4.6"][2], at: [1012, 812], joins: true, wide: 220 },
    ] },
    { id: "4.7", box: [48, 1062, 1104, 490], picture: { of: "4.7" }, sees: "The four humans from the front, against plain yellow, their mouths open on the same sound.", says: [
      { who: WHO.all, text: SAID["4.7"], kind: "broad", size: 4.2, wide: 570, at: [600, 1147], forks: [[[306, 1362], [364, 1362]], [[838, 1362], [902, 1362]]] },
    ] },
  ],
};
