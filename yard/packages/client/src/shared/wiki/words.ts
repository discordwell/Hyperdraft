// The game's own words for its rules, all of them, with everything its wiki says of each: a fifth of the game's script.
// In a checkout they are here from the start. In a build they come behind the first scene, with the wiki's panel (the
// build leaves them out of this file, scripts/carry.ts; app/parts.ts WIKI brings them): until then no word is marked.

import type { GameTerms } from "../../../../wiki/src/registry.ts";
import { terms } from "../../../../../games/four-dollars/wiki/terms.ts";

export const WORDS: GameTerms | null = terms;
