// Every sound of the game, by name. Each is drawn in the page by the strokes it is made of (strokes.ts, sounds/), when the
// first press has started the sound: nothing of it comes down the line but this. The tools draw the same takes to measure
// them (tools/audio/listen.ts).
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import { BLOW_SOUNDS } from "./sounds/blows.ts";
import { CASE } from "./sounds/case.ts";
import { HAND } from "./sounds/hand.ts";
import { PAGES } from "./sounds/pages.ts";
import type { Patch } from "./sounds/patch.ts";
import { PEOPLE } from "./sounds/people.ts";

export type { Patch };

const ALL = { ...HAND, ...CASE, ...PAGES, ...PEOPLE, ...BLOW_SOUNDS } as const;
export type SoundId = keyof typeof ALL;
export const PATCHES: { readonly [K in SoundId]: Patch } = ALL;
