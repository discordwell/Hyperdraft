
import type { ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { BarDress, Caption, Frame } from "../../../packages/shell/src/game.ts";
import type { Model } from "./engine.tsx";

export type Dress = {

  readonly frame: Frame;

  bar(o: Observation): BarDress;

  middle?(o: Observation): ReactNode;

  caption?(m: Model): Caption | null;

  readonly endTurn?: ReactNode;
};

export const DRESS: Dress | null = null;
