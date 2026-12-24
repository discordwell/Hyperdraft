// How large the page is sent this game's pictures (the shell's art/sent.ts): a panel and a place run the width of his
// window, 1728 across, and the scenes beside them are painted at 1600. The figures' paintings are drawn by the flat
// stage alone (a browser with no 3D), where the tallest foe stands a little over a third of the picture.

import type { SentTable } from "../../../packages/shell/src/art/sent.ts";

export const sent: SentTable = {
  "panel.": { across: 1600 },
  "bg.": { across: 1600 },
  "char.": { tall: 700 },
};
