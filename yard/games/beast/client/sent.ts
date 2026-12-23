// How large the page is sent this game's pictures (the shell's art/sent.ts; ADDENDUM of 2026-12-22, his line of 60 to 90
// KB a second): no larger than they are drawn in his window, 1728 by 934 at twice the pixels. A figure's number is how
// tall its idle stands at its largest: the Beast's 400 design px in a fight (table.tsx `HERO_TALLEST`) are 830 there, a
// thing's are its height beside his (art.tsx `figureScale`). Everyone else is drawn as large as they are painted or
// larger, in the story pictures or in a fight, and so are the rooms; a card's painting and a trophy's keep the shell's own
// rows.

import type { SentTable } from "../../../packages/shell/src/art/sent.ts";

export const sent: SentTable = {
  "char.beast_eyes": { tall: 674 },
  "char.beast_moth": { tall: 464 },
  "char.beast_hands": { tall: 448 },
};
