// Last Train's music made ready for its page (tools/audio/songs.ts): `node games/last-train/audio/songs.ts <folder> [<song> ...]`, from yard/.

import { join } from "node:path";
import { makeSongs } from "../../../tools/audio/songs.ts";
import { ALL } from "../client/tune.ts";

// The strongest bars of the two a boss has come right after the bass has fallen out, and with it.
// Under a fight a song lies lower than on the chart, for there the sounds say what happens; the Devil's a little less.
const [FIGHT, DEVIL] = [-20, -19];
await makeSongs(join(import.meta.dirname, ".."), ALL, {
  "the-line": { lufs: -18.5, strong: 54.3 },
  "a-fight": { lufs: FIGHT },
  // It goes round alone for a boss, and is at its fullest from 104 to 120 s: it is not to leave off before that.
  "another-fight": { lufs: FIGHT, loses: 20, strong: 52.2 },
  "the-devil": { lufs: DEVIL, strong: 50.2 },
});
