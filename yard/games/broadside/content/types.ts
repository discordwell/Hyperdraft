// What this game adds to the run's types, said once; and the run's types with it.

import type * as R from "../../../packages/run/src/index.ts";
import type { Story } from "../story/state.ts";

/** How a fight can begin, because of what was done at a stop. `late` waits for the last one. */
export type Begin = "tailed" | "wrongWay" | "cold" | "noBrakes" | "seen" | "deaf" | "late";

export type Mine = {
  readonly gold: true;
  readonly begin: Begin;
  /** What the run's story remembers (story/); null in a run that is played without one. */
  readonly own: Story | null;
  /** Somebody says something. */
  readonly event: { readonly e: "voice"; readonly who: string; readonly says: string };
};

export type Act = R.Act<Mine>;
export type Ask = R.Ask<Mine>;
/** It takes every part a run can have, and all its numbers are there. */
export type Book = R.Book<Mine> & Required<Pick<R.Book<Mine>, "gold" | "offers" | "artifacts" | "prizes" | "shop" | "rest" | "events" | "unknown">> & { readonly numbers: { readonly rules: R.Rules } };
export type Hands = R.Hands<Begin>;
export type Observation = R.Observation<Mine>;
export type Page = R.Page<Mine>;
export type Place = R.Place<Mine>;
export type Run = R.Run<Mine>;
export type RunEvent = R.RunEvent<Mine>;
export type RunState = R.RunState<Mine>;
export type SeenStop = R.SeenStop<Mine>;
export type Stepped = R.Stepped<Mine>;
export type { Stop, StopKind } from "../../../packages/run/src/types.ts";
