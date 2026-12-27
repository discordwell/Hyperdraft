// What a step's events are on the page: a moment of the fight stands as long as it says, with its sounds, and the page plays it.

import type { CueTable } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.ts";
import { heardIn } from "./sound.ts";

export const cues: CueTable<Shape> = {
  panels: () => [],
  beats(cue, at) {
    if (cue.t !== "event") return [];
    if (cue.event.e === "moment") return [{ beat: "hold", ms: cue.event.shown.ms }, ...heardIn(cue.event.shown, at.obs?.own.far ?? 0)];
    // What came of an answer in an elevator, or of lying down, is seen before the next page.
    const was = at.before?.page, first = at.log?.find((x) => "e" in x);
    if (first === cue.event && was !== undefined && "at" in was && (was.at === "event" || was.at === "rest")) return [{ beat: "hold", ms: was.at === "event" ? 2600 : 1500, press: "ends" }];
    // Whatever comes after a moment waits until it is over: an event without a beat is laid where the one before it begins.
    return [{ beat: "hold", ms: 0 }];
  },
};
