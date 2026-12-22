/** Magic's board and cards, for every game played by Magic's rules: the draft, and the constructed decks. */
export { MagicTable, Asked, Buried, Uses } from './board';
export { Face as MagicFace } from './face';
export { magic } from './rules';
export { SignOf, meaning, signsOf } from './signs';
export { Cost, Pip, frameOf, ground, withSigns, landColour, NAMES } from './mana';
export { COLOURS, drawn, has, type Card, type Colour, type Combat, type Item, type Lane, type MagicBoard, type Side } from './shape';
import './magic.css';
