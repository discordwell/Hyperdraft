// What on a page of the shell's has an entry in the wiki (lit-read.ts reads it). A thing says where it leads the way its
// explanation does (ui/Tip.tsx `pageOfOpen`), so a game that explains a thing has it lit, and no game lists its things here.

import type { Form } from "../layout/screens.ts";
import { cardFaceOf } from "../ui/card/faces.ts";
import { pageOfOpen } from "../ui/Tip.tsx";
import type { CardAt } from "./lit-read.ts";
import { litOn } from "./lit-read.ts";
import type { LitThing } from "./lit-thing.ts";

export { cardsIn, moreLit, pilesIn, standsAt, standsIn, together } from "./lit-read.ts";
export type { LitKind, LitThing, Stands } from "./lit-thing.ts";

/** Everything on the page that leads somewhere. `root`: the page's box (`[data-region="app"]`). `cards`: what the numbers on it stand for (`cardsIn`). */
export const readLit = (root: HTMLElement, form?: Form, cards?: ReadonlyMap<string, CardAt>): readonly LitThing[] =>
  litOn(root, { page: (el, title) => pageOfOpen({ el, words: { title, line: "" } }), card: cardFaceOf }, form, cards);
