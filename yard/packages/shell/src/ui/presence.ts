// Who stands in their place on the fight's stage, as the stage tells it (game.ts `StageProps.onPresent`): a figure's
// plate, intent and statuses wait for their figure to come in, and fade in as it does, so nothing stands over an empty
// spot (BRIEF 5.13: nothing pops in). A page with no stage, motion off (where every figure is there from the first
// frame) and a test with no stage count every figure as there.

import type { CSSProperties } from "react";
import { createContext, useContext } from "react";
import type { FigureId } from "../game.ts";

/** The figures standing in their places, or null when every figure counts as there. */
export const PresenceContext = createContext<ReadonlySet<FigureId> | null>(null);

/** Whether the figure stands in its place: its parts are drawn. */
export function useArrived(figure: FigureId): boolean {
  const present = useContext(PresenceContext);
  return present === null || present.has(figure);
}

/** How long a figure's parts take to fade in once it stands in its place (ms). */
export const ARRIVE_FADE_MS = 160;

/** A part kept unseen and untouchable until its figure stands in its place, fading in when it does. */
export function arrivedStyle(arrived: boolean): CSSProperties {
  return arrived ? { opacity: 1, visibility: "visible", transition: `opacity ${ARRIVE_FADE_MS}ms ease-out` } : { opacity: 0, visibility: "hidden" };
}
