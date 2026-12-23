
import type { ReactNode } from "react";
import type { Caption, Frame } from "../../../packages/shell/src/game.ts";
import type { Model } from "./engine.tsx";

export type Dress = {

  readonly frame: Frame;

  caption?(m: Model): Caption | null;

  readonly endTurn?: ReactNode;
};

export const DRESS: Dress | null = null;
