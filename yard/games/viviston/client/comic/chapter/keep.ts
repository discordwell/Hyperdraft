// The log of the run that is played, kept in its save (`Slice.kept`) and nowhere else. It stands beside the page's own
// memory and not in it, for that goes back with UNDO and this has to find out by itself what was taken back.

import type { PageEvent } from "../../engine.ts";
import type { Observation } from "../../../rules/observe.ts";
import type { Arrival } from "../../../story/comic/pages/arrival.ts";
import { EMPTY, type Log, noted, read, tells as withTold, turned } from "../saga/log.ts";
import type { Told } from "../saga/story.ts";

let log: Log = EMPTY;
export const kept = (): Log => log;
export const readKept = (raw: unknown): void => { log = read(raw); };
/** What was told of this run so far, act by act. */
export const toldSoFar = (): readonly Told[] => log.told;

/** `over`: the run ended with it. */
export type Act = { readonly log: Log; readonly end: Observation; readonly over: boolean };
const ended = ({ page }: Observation): "seam" | "end" | null => ("at" in page && (page.at === "seam" || page.at === "end") ? page.at : null);
/** One step of the run. When an act ends with it, or the run, what was written of that act. */
export function wrote(step: { readonly key: string; readonly before: Observation; readonly after: Observation; readonly events: readonly PageEvent[] }): Act | null {
  log = noted(log, step);
  if (step.events.some((e) => e.e === "act")) log = turned(log, step.after);
  const how = ended(step.after);
  return how !== null && ended(step.before) === null ? { log, end: step.after, over: how === "end" } : null;
}
/** She has come to the city. */
export const comesTo = (came: Arrival): void => { log = { ...log, came }; };
/** An act that was told, once it is put together: read again it is the same. */
export const tells = (told: Told): void => { log = withTold(log, told); };
