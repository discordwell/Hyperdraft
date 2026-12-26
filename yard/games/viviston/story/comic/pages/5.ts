// Page 5. The shot, and what is said into the radio after it.
import type { Page } from "../../../client/comic/page.ts";
import { SAID, WHO } from "../words.ts";

export const PAGE_5: Page = {
  id: "5", comes: "cuts",
  panels: [
    { id: "5.1", box: [48, 48, 1104, 850], picture: { of: "5.1" }, sees: "The three Melk shoot. The four humans go over backwards with their chairs, all at the same angle. Bars of money fly through the air." },
    { id: "5.2", box: [48, 916, 543, 636], picture: { of: "5.2" }, sees: "The Melk leader at the window, a radio at his jaw, the gun hanging from his other hand. Behind him, through the glass, the seam in the ship's side has opened. It is an eye, as large as the window, and it looks at him. He has his back to it.", says: [
      { who: WHO.talok, text: SAID["5.2"], at: [443, 979], to: [[496, 1276]], wide: 260 },
    ] },
    { id: "5.3", box: [609, 916, 543, 636], picture: { of: "5.3" }, sees: "Behind the crates on the quay the second Melk and eleven more in armour get up.", says: [
      { who: WHO.second, text: SAID["5.3"], at: [770, 1000], to: [[894, 1334]], wide: 320 },
    ] },
  ],
};
