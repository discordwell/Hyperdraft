// How a game dresses its pages (packages/shell/src/game.ts `Frame`, `BarDress`, `Caption`; ask T6-video-bar): the
// window its pages stand in, the run bar's dress (a picture at its left, dress items, a middle, a progress line), the
// line said over the stage, and the end-turn control's own drawing beside its plain words. What the screen checks read
// is the shell's (`screen.dress` holds it); how it looks is the skin's.
//
// Pelagic has none (the T7 words unit, round 1, 2026-12-20). Its fight stands on the whole page on the lit floor, with
// no window round it, no line said over it and no dress on the bar (the packet, docs/yard/pelagic/style/
// packet-lime-mat.md, sections 3 to 5). Its END TURN is the fight page's own control with its plain words on it, drawn in
// the game's character by the skin (the packet's whorled shell, L61), so it needs no dress. The bar holds health, catch,
// the keepsakes held, the depth and the Gang, each a thing of the run and none dress.

import type { ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { BarDress, Caption, Frame } from "../../../packages/shell/src/game.ts";
import type { Model } from "./shape.tsx";

export type Dress = {
  /** The window the pages stand in: the stage in a fight, every other page's body, the run's introduction. */
  readonly frame: Frame;
  /** The run bar's dress on a page of the run. */
  bar(o: Observation): BarDress;
  /** What stands in the bar's middle (the act as a chapter), or none. */
  middle?(o: Observation): ReactNode;
  /** The line said over the stage now, or null. */
  caption?(m: Model): Caption | null;
  /** The end-turn control's own drawing, drawn beside its plain words. */
  readonly endTurn?: ReactNode;
};

/** Pelagic's: none, so every page is drawn on the ground under a plain bar. */
export const DRESS: Dress | null = null;
