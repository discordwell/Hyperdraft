/** The face a card is laid out at on a page; it is drawn larger from there, its words with it. */
export const FACE = { desk: { w: 168, h: 234 }, phone: { w: 150, h: 210 } } as const;

/** In px. The owner, 2026-12-23, of every list of cards: "words whole, 15 px or more". 16 of a page's are 18 of a screen 1920 wide, under its browser's bar too. */
export const LIST_LEAST = 16;
