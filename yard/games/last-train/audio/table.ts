// Last Train's audio as the audio report reads it: its own sounds (patches.ts) beside the shell's nine, over its one track
// (tools/audio/shared.ts).

import { sharedTable } from "../../../tools/audio/shared.ts";
import { PATCHES } from "./patches.ts";
import { TRACK } from "./track.ts";

export const audio = sharedTable(import.meta.dirname, TRACK, PATCHES);
