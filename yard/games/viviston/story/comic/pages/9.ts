// Page 9. She leaves, and he looks after her. His head is set into the wall beside the window and read before it.
import type { Page } from "../../../client/comic/page.ts";
import { SAID, WHO } from "../words.ts";

export const PAGE_9: Page = {
  id: "9", comes: "settles",
  panels: [
    { id: "9.1", box: [48, 48, 330, 300], inset: 10, picture: { of: "8.2" }, sees: "The Melk leader from the side, as at the beginning.", says: [
      { who: WHO.talok, text: SAID["8.2"], at: [295, 108], to: [[290, 232]] },
    ] },
    { id: "9.2", box: [48, 48, 1104, 1504], picture: { of: "window" }, near: [[60, 1060, 900, 460]], sees: "He stands small at the foot of the great window. In it she goes up, two of her holds still open, the blue container in one hand. Torn mooring lines and her ramp hang and fall behind her.", says: [
      { who: WHO.talok, text: SAID["8.3"], at: [222, 1180], to: [[684, 1178]], wide: 300, bend: -0.05 },
    ] },
  ],
};
