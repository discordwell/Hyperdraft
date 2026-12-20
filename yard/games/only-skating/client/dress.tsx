// How a game dresses its pages (packages/shell/src/game.ts `Frame`, `BarDress`, `Caption`; ask T6-video-bar): the
// window its pages stand in, the run bar's dress (a picture at its left, dress items, a middle, a progress line), the
// line said over the stage, and the end-turn control's own drawing beside its plain words. A game whose screen is
// dressed (a video, a stage play, a ledger) fills `DRESS`, and the views draw it with the shell's parts. What the screen
// checks read is the shell's (`screen.dress` holds it); how it looks is the skin's.
//
// Only Skating has none (T7 r1, decision 8): no owner row dresses its window, and the packet's bar and speech strip are
// the shell's run bar and captions. The kicktail sticker that ends the turn is the fight's own control (line.tsx), not
// dress.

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

/** None: every page is drawn on the ground under the shell's plain bar. */
export const DRESS: Dress | null = null;
