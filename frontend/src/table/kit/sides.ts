/**
 * A card's words, turned to the one who reads them. A card is printed for whoever plays it: "you" is its owner and "they" the other side. On one that
 * lies across the table that is the wrong way round, for there the reader is "you" too. So a card has two readings, and both are data of its game, written
 * side by side where the card is: `text` as it is printed, and `across` as the other side says it ("When it dies, they pay its Debt." and "When it dies,
 * you pay its Debt."). Words are never exchanged in a text here: "they" may be two Traders, and "draw a card" names nobody.
 *
 * The board sends `across` with a card that is theirs, in play or in a pile of theirs, and only where the two differ. `tests/table/two_readings.py` holds
 * that the one is the other turned round; each game's test reads all its cards with it.
 */
export interface Worded { text?: string; across?: string }

export const toReader = (card: Worded | null | undefined): string | undefined => card?.across ?? card?.text;
