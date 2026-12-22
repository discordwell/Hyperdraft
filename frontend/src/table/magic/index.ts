/** Magic's board and cards, for every game played by Magic's rules: the draft, and the constructed decks. */
import { magicTable } from './board';
import { plain } from './dress';

export { magicTable };
export { plain, type Dress } from './dress';
/** The board undressed. */
export const MagicTable = magicTable(plain);
export { Face as MagicFace } from './face';
export { magic } from './rules';
export { Cost, Pip, frameOf, ground, withSigns, NAMES } from './mana';
export { COLOURS, drawn, has, type Card, type Colour, type MagicBoard } from './shape';
import './magic.css';
