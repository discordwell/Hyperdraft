// The sizes Last Train draws a card's whole face at outside the hand (the hand's is layout.tsx `SLOT`): the deck's
// drawer, the Cash Cow's crate, and the least a page draws one at. A face says a Play and a Couple, so it holds about
// twice a one-face card's words; each size here keeps at least three quarters of the card's picture with its words at
// the shell's least size (the shell's Card cuts the picture window, never the words), and the least face its words
// whole. test/faces.test.tsx holds every size to every card's words, measured or estimated.
//
// Regression (early slice, verifier r1 finding 1): the drawer drew 104 by 146 faces and the crate 128 by 180, and Steam
// Hammer's picture went to a hairline, Bellows's to a strip.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { TAKE_OUT_FACES } from "../../../packages/shell/src/ui/TakeOut.tsx";

/** A face's width over its height: the hand's 134 by 196. */
export const FACE_RATIO = 196 / 134;

/** The shell's drawer (ui/Drawer.tsx): its width, the least of 384 px and 34% of the window, its padding and border. */
const DRAWER = { most: 384, share: 0.34, pad: 12, border: 3 } as const;
/** Room kept for the drawer's scrollbar where the browser draws one beside its body. */
const SCROLLBAR = 16;
/** The gap between two faces of a row of the drawer (pages.tsx `DeckDrawer`). */
export const DRAWER_GAP = 6;

/** The deck drawer's face: two a row across the drawer's body, which scrolls. */
export function drawerFace(box: DesignBox): { readonly w: number; readonly h: number } {
  const screenW = box.size.w * box.scale + 2 * box.offset.x;
  const width = Math.min(DRAWER.most, DRAWER.share * screenW);
  const inner = width - 2 * DRAWER.pad - DRAWER.border - SCROLLBAR;
  const w = Math.floor((inner - DRAWER_GAP) / 2);
  return { w, h: Math.round(w * FACE_RATIO) };
}

/**
 * A card of the deck opened to take one out at the shop, as wide as the shell's page draws it: on the desk this game's
 * shape; on a phone, where it shows its name and its picture alone, no taller than they are, so a row stands whole on the
 * smallest one.
 */
export const OUT_FACE = { desk: { w: TAKE_OUT_FACES.desk.small.w, h: Math.round(TAKE_OUT_FACES.desk.small.w * FACE_RATIO) }, phone: { w: TAKE_OUT_FACES.phone.small.w, h: 108 } } as const;

/** A card on the Cash Cow's crate at its full size, and a fitting's width beside it; the crate shrinks both to fit a narrow page. */
export const SHOP_CARD = { w: 150, h: 212 } as const;
export const SHOP_RELIC = 150;

/**
 * The least face a page draws a card at: every card's words stand whole in it, its picture cut as far as it must be
 * (test/faces.test.tsx holds every width from here to the hand's to every card's words, measured or estimated). A page
 * with more cards than its width holds at this face scrolls them rather than draw them smaller. Regression (the slice's
 * gate, 2026-12-15, screen.clipping): the Cash Cow's pick of the deck drew 93 by 136 faces at 1024 by 768 and 81 by 121
 * at 1280 by 720, the engine shed 96 by 146 at 1024 by 768, and the Ash Hopper's words ran 2 to 20 px past their box.
 */
export const FACE_LEAST = { w: 120, h: Math.round(120 * FACE_RATIO) } as const;
