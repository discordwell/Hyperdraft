// Where Mr. Deeds' tray stands at the hand's left end (deeds.tsx draws it). Pure.

import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import type { SlotSize } from "./table.tsx";

/**
 * His tray under a card, in design px: how far it reaches past the card on both sides, how much of his glove is seen left of
 * it, what is left between it and the row, how far over the hung cards the one on it stands, and what stands under its foot.
 */
export const TRAY = { rim: 18, glove: 34, gap: 18, up: 14, under: 31 } as const;

/** The place on it, in the hand's px, and from where on the row has the rest. */
export const traySpot = (slot: SlotSize): HandSpot => ({ x: TRAY.glove + TRAY.rim, y: -TRAY.up, w: slot.w, h: slot.h, narrow: false, inSight: slot.w });
export const besideTray = (slot: SlotSize): number => TRAY.glove + 2 * TRAY.rim + slot.w + TRAY.gap;
