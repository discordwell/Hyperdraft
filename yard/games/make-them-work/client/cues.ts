// What a step's events are on the page: a moment of the fight stands as long as it says, with its sounds, and the page plays it.

import type { CueTable } from "../../../packages/shell/src/game.ts";
import { CARDS } from "../fight/cards.ts";
import type { Shape } from "./engine.ts";
import { heardIn } from "./sound.ts";

/** What stands for a card on sale, whose own number it gets when it is bought. */
export const wareUid = (id: string): number => 2000 + Object.keys(CARDS).indexOf(id);

export const cues: CueTable<Shape> = {
  panels: () => [],
  beats(cue, at) {
    if (cue.t !== "event") return [];
    if (cue.event.e === "moment") return [{ beat: "hold", ms: cue.event.shown.ms }, ...heardIn(cue.event.shown, at.obs?.own.far ?? 0)];
    // What came of an answer in an elevator, or of lying down, is seen before the next page.
    const was = at.before?.page, first = at.log?.find((x) => "e" in x);
    if (first === cue.event && was !== undefined && "at" in was && (was.at === "event" || was.at === "rest")) {
      const now = at.obs?.page, picks = now !== undefined && "ask" in now && now.ask === "pick";
      return [{ beat: "hold", ms: was.at === "event" ? (picks ? 1500 : 2600) : picks ? 0 : 1500, press: "ends" }];
    }
    // A card taken is seen written on his list, and one that is bought goes there.
    if (cue.event.e === "card" && cue.event.what === "added" && was !== undefined) {
      if ("ask" in was && was.ask === "offer") return [{ beat: "hold", ms: 900, press: "ends" }];
      if ("at" in was && was.at === "shop") return [{ beat: "card", uid: wareUid(cue.event.id), from: "shop", to: "bar-deck" }];
    }
    // Whatever comes after a moment waits until it is over: an event without a beat is laid where the one before it begins.
    return [{ beat: "hold", ms: 0 }];
  },
};
