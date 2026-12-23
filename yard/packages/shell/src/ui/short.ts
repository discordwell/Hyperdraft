// What a purse lacks, in words. It stands by itself, with nothing of the page in it, so a game's own code that works out what
// a page will say (and the rule tests that read that) can take it without the browser's types (ui/refused.ts has the rest).

/** What a purse lacks for a price, in those words; null where it lacks nothing. */
export const shortOf = (price: number, purse: number): string | null => (price > purse ? `${price - purse} short` : null);
