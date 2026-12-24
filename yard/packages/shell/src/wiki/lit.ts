// What on a page of the shell's has an entry in the wiki (lit-read.ts reads it). A thing says where it leads the way its
// explanation does (ui/Tip.tsx `pageOfOpen`), so a game that explains a thing has it lit, and no game lists its things here.

import { cardFaceOf } from "../ui/card/faces.ts";
import { pageOfOpen } from "../ui/Tip.tsx";
import { litOn } from "./lit-read.ts";
import type { LitThing } from "./lit-thing.ts";

export { standsAt, together } from "./lit-read.ts";
export type { LitKind, LitThing, Stands } from "./lit-thing.ts";

/** Everything on the page that leads somewhere. `root`: the page's box (`[data-region="app"]`). */
export const readLit = (root: HTMLElement): readonly LitThing[] =>
  litOn(root, { page: (el, title) => pageOfOpen({ el, words: { title, line: "" } }), card: cardFaceOf });
