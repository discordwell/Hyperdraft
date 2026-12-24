// Whether whoever stands here is new to the game, as the page's store tells it: what is fetched ahead goes by it (next.ts,
// first.ts). Apart from both, for the story's own page, which tells it too, is among what they are made of.

import type { ShellState } from "../../../packages/shell/src/game.ts";
import type { Model } from "./shape.tsx";

/** What the store says of the story: whether it was told here before, and where the page stands (app/store.ts). */
type Told = { readonly story: boolean; inTutorial(): unknown; getSnapshot(): { readonly shell: Pick<ShellState, "intro" | "introAt" | "screen">; readonly model?: Model } };
let store: Told | null = null, isNew = false;
export const told = (): Told | null => store;
/** The title gives its store (cover.tsx), and so does the story, for a run begun on the page before the script has seen no title: a run opens with the story only for somebody who has not had it, and TUTORIAL is lit for one who has `never` played. Null: a page with neither. */
export const storyFrom = (from: Told | null, never = isNew): void => void ([store, isNew] = [from, never]);
/** Whether the tutorial is what comes first (first.ts): nobody has played here, and no run has begun since. */
export const lessonFirst = (): boolean => isNew && (store?.getSnapshot().shell.screen !== "game" || store.inTutorial() !== null);
