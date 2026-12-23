// The player's own hand on the page (the shell's `GameAudio.touch`): a card under the pointer, picked up, put back; a
// stop of the map under it; a thing pressed that takes no press. It is done more than anything else in the game, so it is
// hardly there: a fingertip on vellum (2026-12-23, the lead). What an action then does is heard by its cues (cues.ts).

import type { Touch, Touched } from "../../../../packages/shell/src/game.ts";
import type { Ask } from "./cues.ts";

/** Controls whose press turns a page or lays something over it: that is heard already (audio.ts `page`, `over`). An action's key has a colon in it. */
const TURNS = /:|^(continue|new-run|start|back|to-title|deck|relics|map|rules|settings|credits|go-on|give|again|open-|scene-|intro-|out-|take|pick)/;

export function touch(what: Touch, on: Touched): Ask | null {
  switch (what) {
    case "over": return on.kind === "card" ? { sound: "card.under" } : on.id.startsWith("travel:") ? { sound: "place.under" } : null;
    case "lift": return { sound: "card.up" };
    case "back": return { sound: "card.back" };
    case "refused": return { sound: "refused" };
    case "press": return on.kind === "card" || TURNS.test(on.id) ? null : { sound: "press" };
  }
}
