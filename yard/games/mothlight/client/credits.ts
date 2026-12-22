// The game's credits, drawn by the shell on its credits page, reached from the title and the settings. It takes one thing
// from elsewhere, its track (audio/track.ts).

import type { Credits } from "../../../packages/protocol/src/credits.ts";
import { trackCredits } from "../../../tools/audio/tracks.ts";
import { TRACK } from "../audio/track.ts";

export const CREDITS: Credits = trackCredits(TRACK);
