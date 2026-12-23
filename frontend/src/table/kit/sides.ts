/**
 * A card's words, turned to the one who reads them. A card is printed for whoever plays it: "you" is its owner and "they" the other side. On one that
 * lies across the table that is the wrong way round, for there the reader is "you" too. So the board sends its other reading with it, `across` ("When it
 * dies, they pay its Debt." and "When it dies, you pay its Debt."), on a card that is theirs, in play or in a pile of theirs, where the two differ.
 * It is made in `src/table/sides.py`, by rule or by hand; `tests/table/two_readings.py` holds that it is the printed one turned round.
 */
export interface Worded { text?: string; across?: string }

export const toReader = (card: Worded | null | undefined): string | undefined => card?.across ?? card?.text;
