// The least a card is drawn on a phone held sideways (the YARD kit, last-train-phone, 2026-12-19), and the deck's drawer
// there: as many of them a row as it is wide enough for.
// Pure: no React, no DOM.

import type { Size } from "../../../../packages/shell/src/game.ts";

/** A card's least face on a phone: 150 wide, whose every card's words stand whole at 12 px; the hand's ratio. */
export const PHONE_FACE = { w: 150, h: 219 } as const;
/** A card's most face in the phone's drawer. */
export const PHONE_FACE_MOST = { w: 188, h: 275 } as const;
const RATIO = PHONE_FACE.h / PHONE_FACE.w;

/** The shell's drawer on a phone (ui/Drawer.tsx `drawerWidth`): 64% of the box, 360 at least; its padding and border. */
const DRAWER = { least: 360, share: 0.64, pad: 12, border: 3, scrollbar: 16, gap: 6, around: 124 } as const;

/** The deck drawer's face on a phone: as many a row as stand at the least face across the drawer's body, which scrolls, and no taller than what it shows of them (`around`: its head, the way down and the cards behind), so that a card's two parts are read at once. */
export function phoneDrawerFace(size: Size): { readonly w: number; readonly h: number; readonly cols: number } {
  const width = Math.max(DRAWER.least, DRAWER.share * size.w);
  const inner = width - 2 * DRAWER.pad - DRAWER.border - DRAWER.scrollbar;
  const cols = Math.max(1, Math.floor((inner + DRAWER.gap) / (PHONE_FACE.w + DRAWER.gap)));
  const w = Math.min(PHONE_FACE_MOST.w, Math.floor((inner - (cols - 1) * DRAWER.gap) / cols));
  return { w, h: Math.max(PHONE_FACE.h, Math.min(Math.round(w * RATIO), Math.floor(size.h) - DRAWER.around)), cols };
}
