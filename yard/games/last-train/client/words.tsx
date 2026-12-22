// The game's own words for the shell (packages/shell/src/game.ts `GameWords`) beside its terms (../wiki/terms.ts, which
// mark every rules sentence and are the one place a rule's word is explained): what each kind of card means on its kind
// tag, and the plate's word for Block, which is the Block term's own.

import { terms } from "../wiki/terms.ts";

/** What each kind of card means, by the kind's word as a face shows it: its kind tag's tooltip. */
export const KINDS: Readonly<Record<string, string>> = {
  attack: "Play it at a foe, or lay it on a carriage to activate each pass.",
  skill: "Play it for what it does, or lay it on a carriage to work each pass.",
  junk: "It can't be played. It takes a place in your hand.",
};

/** A term of the wiki's, by its id. */
function term(id: string): { readonly name: string; readonly short: string } {
  const t = terms.terms.find((x) => x.id === id);
  if (t === undefined) throw new Error(`client/words.tsx: the wiki has no term ${id}`);
  return t;
}

/** The plate's shield: the wiki's word for Block, and what it does. */
export const BLOCK_WORDS: { readonly word: string; readonly line: string } = { word: term("block").name, line: term("block").short };

/** The Heat count's line over the train: the wiki's own. */
export const HEAT_LINE: string = term("heat").short;
