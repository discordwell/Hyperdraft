// The room the sounding line has down the left side of every page (line.tsx; on a phone phone-line.tsx), in design px: what
// is read or pressed there stands right of it, and the water goes on behind it.
export const LINE_W = 56;
export const PHONE_LINE_W = 48;
export const lineW = (phone: boolean): number => (phone ? PHONE_LINE_W : LINE_W);
/**
 * Where what is said by her cards stands on a desk (deck.tsx, stays.tsx), its left and its foot: on the slope right beside
 * them, and on a page where her plate is there (plate.tsx) right of that.
 */
export const byHerCards = (view: string): { readonly left: number; readonly bottom: number } => ({ left: view === "board" ? LINE_W + 8 : 266, bottom: 8 });

/** The bar of a life, on the plate under her in a hunt (board/skin-paint.ts `PLATE`) and on every other page (plate.tsx): what is gone of it, and the light on what is there. */
export const LIFE_BAR = { gone: "#0f2b23", shine: "inset 0 5px 0 rgba(255,255,255,.26)" } as const;
