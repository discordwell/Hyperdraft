// How a game dresses its pages (packages/shell/src/game.ts `Frame`, `BarDress`, `Caption`; ask T6-video-bar): the
// window its pages stand in, the run bar's dress (a picture at its left, dress items, a middle, a progress line), the
// line said over the stage, and the end-turn control's own drawing beside its plain words. The template has none: a
// game whose screen is dressed (a video, a stage play, a ledger) fills `DRESS` at T7, and the views draw it with the
// shell's parts. What the screen checks read is the shell's (`screen.dress` holds it); how it looks is the skin's.

import type { ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { BarDress, Caption, Frame } from "../../../packages/shell/src/game.ts";
import type { Model } from "./engine.tsx";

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

/** The template's: none, so every page is drawn on the ground under a plain bar. */
export const DRESS: Dress | null = null;
