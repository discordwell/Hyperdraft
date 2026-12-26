// Page 2. The dock: she is far larger than the ships beside her. Two small panels are cut into the picture.
import type { Page } from "../../../client/comic/page.ts";
import { SAID, WHO } from "../words.ts";

export const PAGE_2: Page = {
  id: "2", comes: "nears",
  panels: [
    { id: "2.1", box: [0, 0, 1200, 1600], line: "bare", picture: { of: "2.1" }, near: [[60, 480, 1100, 620]], sees: "The living ship at her dock, from the height of a crane. The ships beside her reach to her lowest rib. One of her hands lifts a red container off the quay with care. Her ramp is down at the far end of a very long, empty quay." },
    { id: "2a", box: [374, 1222, 380, 330], inset: 10, picture: { of: "2a" }, sees: "The leader of the Melk, big and green-skinned with tusks, in a dark passage with a radio at his jaw.", says: [
      { who: WHO.talok, text: SAID["2a"], at: [668, 1284], to: [[638, 1418]] },
    ] },
    { id: "2b", box: [772, 1222, 380, 330], inset: 10, picture: { of: "2b" }, sees: "A second Melk in armour behind crates on the quay. Over his shoulder the ship lies in the sun.", says: [
      { who: WHO.second, text: SAID["2b"], at: [930, 1286], to: [[964, 1436]] },
    ] },
  ],
};
