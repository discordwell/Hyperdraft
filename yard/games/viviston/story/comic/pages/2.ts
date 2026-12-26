// Page 2. The dock: she is far larger than the ships beside her. Two small panels are cut into the picture.
import type { Page } from "../../../client/comic/page.ts";
import { SAID, WHO } from "../words.ts";

export const PAGE_2: Page = {
  id: "2", comes: "nears",
  panels: [
    { id: "2.1", box: [0, 0, 1200, 1600], line: "bare", picture: { of: "2.1" }, near: [[60, 330, 1140, 700]], sees: "The freighter at her dock, from the height of a crane. The ships beside her are no larger than toys. One of her arms, far off, sets a red container down on the quay. Her ramp is down at the far end of a very long, empty quay." },
    { id: "2a", box: [374, 1222, 380, 330], inset: 10, picture: { of: "2a" }, sees: "The leader of the Melk, big and green-skinned with tusks, in a dark passage with a radio at his jaw.", says: [
      { who: WHO.talok, text: SAID["2a"], at: [664, 1282], to: [[640, 1414]] },
    ] },
    { id: "2b", box: [772, 1222, 380, 330], inset: 10, picture: { of: "2b" }, sees: "A second Melk in armour behind crates on the quay. Over his shoulder the ship lies in the sun.", says: [
      { who: WHO.second, text: SAID["2b"], at: [934, 1286], to: [[832, 1404]] },
    ] },
  ],
};
