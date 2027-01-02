// Only Skating's music made ready for its page (tools/audio/songs.ts): `node games/only-skating/audio/songs.ts <folder> [<song> ...]`, from yard/.

import { join } from "node:path";
import { makeSongs } from "../../../tools/audio/songs.ts";
import { ALL } from "../client/tune.ts";

await makeSongs(join(import.meta.dirname, ".."), ALL);
