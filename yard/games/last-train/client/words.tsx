// The game's own words for the shell (packages/shell/src/game.ts `GameWords`): each keyword of a card's rules text with
// its meaning a hover away, what each kind of card means on its kind tag, and the plate's word for Block. Said in the
// game's words (scrip, fittings, the water tower, the engine shed, the shop, Daisy). A line that holds a number of the
// rules is the train module's own sentence (mechanics/train/words.ts `rulesAt`, `cinderWords`), so the page keeps no
// rule of its own (B5.29-page-says).

import { game } from "../content/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { cinderWords, rulesAt } from "../mechanics/train/words.ts";

/** The module's rule sentence by its id, with a leading "Name:" taken off (a tooltip's title already names it). */
function rule(id: string): string {
  const text = rulesAt().find((r) => r.id === id)?.text;
  if (text === undefined) throw new Error(`client/words.tsx: the train has no rule ${id}`);
  return text.replace(/^[A-Z][a-z]+: /, "");
}

/** Each keyword a card's text marks (shell card/keywords.ts matches it in any case, with a plural s), and its meaning. */
export const KEYWORDS: Readonly<Record<string, string>> = {
  Block: "Taken off a hit before it lands. A hit on one of your carriages meets your Block first.",
  Heat: "Steam in the boiler: carriages make it and cards spend it. It stays between turns and is gone when the fight ends.",
  Drag: "Laid on the train by trouble ahead. The carriages at the back, as many as the Drag, sit out each pass.",
  Cinder: cinderWords(),
  Strength: "Each of its hits lands harder by this much. It never wears off.",
  // Early slice, verifier r1 finding 2: the words said what coupling does and never how a card is coupled.
  carriage: "A place on the train for one card. Drag a card from your hand onto an empty one, and it couples on when you end the turn.",
  // 2026-12-21: one thing, one word. Every count of it (Flywheel's, played and coupled) is this.
  repeat: "A carriage that activates again in the same turn, whatever set it off. In a highball that is every carriage that has already run.",
  couple: "Drag the card onto an empty carriage instead of playing it. It couples on when you end the turn, rides as a carriage for the rest of the fight and activates by itself each pass, from the engine back to the caboose.",
  // Regression (T7 r2 looker-rules 3): the keyword was the whistle's rule ("pay 2 energy as you end your turn"), so
  // Open Her Up's "Highball now", which costs its own energy and runs at once, read with a cost and a time it lacks.
  highball: `The whole train runs again: past the Drag, and it clears the Drag. Each carriage that ran throws a Cinder onto your next draw. HIGHBALL does it as you end the turn, for ${trainTuning(game).highball} energy; a card's "Highball now" does it at once.`,
  whistle: rule("train.whistle"),
};

/** What each kind of card means, by the kind's word as a face shows it: its kind tag's tooltip. */
export const KINDS: Readonly<Record<string, string>> = {
  attack: "Play it at a foe, or lay it on a carriage to activate each pass.",
  skill: "Play it for what it does, or lay it on a carriage to work each pass.",
  junk: "It can't be played. It takes a place in your hand.",
};

/** The plate's shield: Daisy's word for Block, and what it does. */
export const BLOCK_WORDS: { readonly word: string; readonly line: string } = { word: "Block", line: "Taken off a hit before it lands, on Daisy or on her carriages." };

/** A control's words for what it costs or pays: "scrip" is the word of the people in the game, and a control says money. */
export const plainMoney = (says: string): string => says.replace(/\bscrip\b/g, "money");
