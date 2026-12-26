// Page 8. The hand, and she leaves. 8.2 is set into 8.3 and read before it.
import type { Page } from "../../../client/comic/page.ts";
import { SAID, WHO } from "../words.ts";

export const PAGE_8: Page = {
  id: "8", comes: "cuts",
  panels: [
    { id: "8.1", box: [48, 48, 1104, 640], picture: { of: "8.1" }, sees: "From the floor of the dock: her hand has come down flat on the boarding party, as wide as the whole picture. One of them is thrown clear." },
    { id: "8.2", box: [48, 706, 330, 300], inset: 10, picture: { of: "8.2" }, sees: "The Melk leader from the side, as at the beginning.", says: [
      { who: WHO.talok, text: SAID["8.2"], at: [295, 766], to: [[290, 890]] },
    ] },
    { id: "8.3", box: [48, 706, 1104, 846], picture: { of: "8.3" }, near: [[60, 1130, 760, 418]], sees: "He stands small at the great window. In it she goes up, two of her holds still open, the blue container in one hand. Torn mooring lines and her ramp hang and fall behind her.", says: [
      { who: WHO.talok, text: SAID["8.3"], at: [222, 1262], to: [[684, 1262]], wide: 300, bend: -0.05 },
    ] },
  ],
};
