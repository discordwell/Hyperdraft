// Apart from the card, so that what draws its pictures reads it with nothing of the page (a game's worker does).

/**
 * The heights a whole picture window is drawn at, as shares of its width: half of it, and taller by these few steps into
 * the height a short text leaves free under it, so the cards of a hand stand at a few heights and never each at its own.
 * A card's height is its own, never its row's least: one long text would hold the whole hand down, and the pictures would
 * jump when it is played. A painting is drawn round its middle, and past 0.78 some of a game's 105 lost their subject.
 * (2026-12-22, that game's lead: its hand's pictures were 112 by 56 at the desk, over as much as 70 px of blank.)
 */
export const TALL_STEPS = [0.5, 0.57, 0.64, 0.71, 0.78] as const;
