// Only Skating's audio as the audio report reads it: the shell's nine sounds over the game's one track (tools/audio/shared.ts).

import { sharedTable } from "../../../tools/audio/shared.ts";
import { TRACK } from "./track.ts";

export const audio = sharedTable(import.meta.dirname, TRACK);
