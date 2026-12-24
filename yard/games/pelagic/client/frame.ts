// The room the sounding line has down the left side of every page (line.tsx; on a phone phone-line.tsx), in design px: what
// is read or pressed there stands right of it, and the water goes on behind it.
export const LINE_W = 56;
export const PHONE_LINE_W = 48;
export const lineW = (phone: boolean): number => (phone ? PHONE_LINE_W : LINE_W);
/**
 * The four signs of a run at the page's top right corner (corner.tsx), in design px: how large each one's room is, how far
 * apart they stand, and how far from the top and the side. The same place on every page, a hunt's too, where the hunter
 * swims under them (board/measure.ts).
 */
const SIGNS_AT = { desk: { each: 52, gap: 4, top: 8, right: 14 }, phone: { each: 44, gap: 0, top: 0, right: 2 } } as const;
export const cornerRoom = (phone: boolean): { readonly each: number; readonly gap: number; readonly top: number; readonly right: number; /** Where the page is free under them. */ readonly foot: number; /** How much of the page's right side they take. */ readonly wide: number } => {
  const it = SIGNS_AT[phone ? "phone" : "desk"];
  return { ...it, foot: it.top + it.each, wide: it.right + 4 * it.each + 3 * it.gap };
};
/**
 * Where what is said of her cards stands on a desk (deck.tsx, stays.tsx), its left and its foot: on the slope right beside
 * the line, and on a page where her plate is there (plate.tsx) right of that.
 */
export const byHerCards = (view: string): { readonly left: number; readonly bottom: number } => ({ left: view === "board" ? LINE_W + 8 : 266, bottom: 8 });

/** The bar of a life, on the plate under her in a hunt (board/skin-paint.ts `PLATE`) and on every other page (plate.tsx): what is gone of it, and the light on what is there. */
export const LIFE_BAR = { gone: "#0f2b23", shine: "inset 0 5px 0 rgba(255,255,255,.26)" } as const;
