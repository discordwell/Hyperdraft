// The game's own words for the shell (packages/shell/src/game.ts `GameWords`): each keyword of a card's rules text with
// its meaning a hover away, what each kind of card means on its kind tag, and the plate's word for Block. Said in the
// game's words (scrip, fittings, the water tower, the engine shed, the shop, Daisy). A line that holds a number of the
// rules is the train module's own sentence (mechanics/train/words.ts `rulesAt`, `cinderWords`), so the page keeps no
// rule of its own (B5.29-page-says).

import { cinderWords, rulesAt } from "../mechanics/train/words.ts";

/** The module's rule sentence by its id, with a leading "Name:" taken off (a tooltip's title already names it). */
function rule(id: string): string {
  const text = rulesAt().find((r) => r.id === id)?.text;
  if (text === undefined) throw new Error(`client/words.tsx: the train has no rule ${id}`);
  return text.replace(/^[A-Z][a-z]+: /, "");
}

/** Each keyword a card's text marks (shell card/keywords.ts matches it in any case, with a plural s), and its meaning. */
export const KEYWORDS: Readonly<Record<string, string>> = {
  Block: "Taken off a hit before it lands. A hit on one of your cars meets your Block first.",
  Heat: "Steam in the boiler: cars make it and cards spend it. It stays between turns and is gone when the fight ends.",
  Drag: "Laid on the train by trouble ahead. The cars at the back, as many as the Drag, sit out each pass.",
  Cinder: cinderWords(),
  Strength: "Each of its hits lands harder by this much. It never wears off.",
  // Early slice, verifier r1 finding 2: the words said what coupling does and never how a card is coupled.
  flatcar: "A place on the train for a card. Drag a card from your hand onto a free flatcar, and it couples on when you end the turn.",
  couple: "Drag the card onto a free flatcar instead of playing it. It couples on when you end the turn, rides as a car for the rest of the fight and fires by itself each pass, from the engine back to the caboose.",
  highball: rule("train.highball"),
  whistle: rule("train.whistle"),
};

/** What each kind of card means, by the kind's word as a face shows it: its kind tag's tooltip. */
export const KINDS: Readonly<Record<string, string>> = {
  attack: "Play it at a foe, or lay it on a flatcar to fire each pass.",
  skill: "Play it for what it does, or lay it on a flatcar to work each pass.",
  junk: "It can't be played. It takes a place in your hand.",
};

/** The plate's shield: Daisy's word for Block, and what it does. */
export const BLOCK_WORDS: { readonly word: string; readonly line: string } = { word: "Block", line: "Taken off a hit before it lands, on Daisy or on her cars." };
