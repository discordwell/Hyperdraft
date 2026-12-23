// The room the sounding line has down the left side of every page on a desk (line.tsx), in design px: what is read or
// pressed there stands right of it, and the water goes on behind it.
export const LINE_W = 56;
/** How far from the left what is said by her cards begins on a desk (deck.tsx, stays.tsx): at the cleaners, where Maren sits beside them, right of her. */
export const byHerCards = (view: string): number => (view === "fence" ? 290 : LINE_W + 6);
