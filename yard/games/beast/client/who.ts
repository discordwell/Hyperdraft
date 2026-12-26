// Who a thing is in the page's own lines (mechanics/cage/who.ts), in the game every page plays.

import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { asWho as saidOf } from "../mechanics/cage/who.ts";

/** A line of the page's about the thing of this name, said of who it is. */
export const asWho = (name: string, line: string): string => saidOf(game, name, line);

/** A hover's words about the thing of this name, said of who it is. */
export const tipOf = (name: string, tip: TipWords): TipWords => ({ ...tip, title: asWho(name, tip.title), line: asWho(name, tip.line) });
