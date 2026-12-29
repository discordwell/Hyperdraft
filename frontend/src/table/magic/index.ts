/** Magic's board and cards, for every game played by Magic's rules: the draft, and the constructed decks. */
import { Aims, Asked, Buried, Uses, magicTable, useLeaving, useStays } from './board';
import { plain } from './dress';

export { useRefuses } from './lay';
export { magicTable, Aims, Asked, Buried, Uses, useLeaving, useStays };
export { plain, type Dress } from './dress';
/** The board undressed. */
export const MagicTable = magicTable(plain);
export { Face as MagicFace, named } from './face';
export { fit } from './fit';
export { saysItself } from './plainly';
export { awayIn, countersSay, lifeSays, marksSay, speedSays, throughSays } from './says';
export { printed, signsWith, wordsAs, type Draw } from './told';
export { magic, outOf } from './rules';
export { lastSaid } from './tells';
export { MOON, Moon, SignOf, Snail, TERMS, meaning, signsOf } from './signs';
export { Loose, useLoose } from './loose';
export { Known, knownBy } from './known';
export { Under } from './under';
export { Cost, Pip, frameOf, ground, withSigns, landColour, NAMES } from './mana';
export { Out } from './rip';
export { CROSS, Undone, comesToNothing } from './countered';
export { buriedIn, cardAt, COLOURS, drawn, has, outOfIt, spent, SPENT, sure, type Card, type Colour, type Combat, type Item, type Lane, type MagicBoard, type Side } from './shape';
import './magic.css';
import './anew.css';
