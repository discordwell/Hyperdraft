// The Wood Chipper on the stage: the page (chipper.tsx) says where it stands and how it is, and the stage draws it
// (skin/cutouts/chipper.ts). A page whose stage is no 3D shows its picture in that place, so the stage says when it has it.

import type { Share } from "./shape.tsx";

/** Where it stands: its foot's middle as a share of the stage, how high it is as a share of the stage's height, and how many times as wide as it is high the stage is. */
export type Stands = { readonly foot: Share; readonly high: number; readonly wide: number };

/** `fed`: it has had its card. `open`: a card it takes is held, so its front is down, and `wide` once the card is over it. `chews` is new each time it is fed. */
export const machine: { stands: Stands | null; fed: boolean; open: "no" | "yes" | "wide"; chews: object | null } = { stands: null, fed: false, open: "no", chews: null };

let drawn = false;
const told = new Set<() => void>();
export const onStage = {
  subscribe(tell: () => void): () => void {
    told.add(tell);
    return () => void told.delete(tell);
  },
  now: (): boolean => drawn,
  /** The stage has it, or has it no longer. */
  set(is: boolean): void {
    if (drawn === is) return;
    drawn = is;
    for (const tell of told) tell();
  },
};
