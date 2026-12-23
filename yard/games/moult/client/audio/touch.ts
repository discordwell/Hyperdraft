// The player's own hand on the page (the shell's `GameAudio.touch`): a card under the pointer, picked up, put back; a
// stop of the map under it; a thing pressed that takes no press. It is done more than anything else in the game, so it is
// hardly there: a fingertip on vellum (2026-12-23, the lead). What an action then does is heard by its cues (cues.ts).

import type { Touch, Touched } from "../../../../packages/shell/src/game.ts";
import type { Ask } from "./cues.ts";
import type { SoundName } from "./table.ts";

/** Controls whose press turns a page or lays something over it: that is heard already (audio.ts `page`, `over`). An action's key has a colon in it. */
const TURNS = /:|^(continue|new-run|start|back|to-title|credits|go-on|give|again|open-|scene-|intro-|out-|take|pick)/;
/** Controls that lay a drawer over the page or take it off. The shell tells nobody of a drawer (audio/install.ts `overOf`), so it is heard here. */
const LAYS = /^(deck|relics|map|rules|settings|drawer-close)$/;

/** What has no cue and no pointer: a page says it itself, `sayTouch("back", { kind: "control", id })` (packages/shell/src/audio/touch.ts), as it is seen. */
const SAID: Readonly<Record<string, SoundName>> = {
  "leaf-falls": "leaf.falls",
  counts: "counts",
  "counts-last": "counts.last",
};

/** What was pressed costs more than she has (pages/shop.tsx `Price`). */
const tooDear = (): boolean => globalThis.document?.querySelector(":is(button, .m-dealt):hover .m-price[data-short]") != null;

export function touch(what: Touch, on: Touched): Ask | null {
  const said = what === "over" || what === "press" ? undefined : SAID[on.id];
  if (said !== undefined) return { sound: said };
  switch (what) {
    case "over": return { sound: on.kind === "card" ? "card.under" : on.id.startsWith("travel:") ? "place.under" : "tick" };
    case "lift": return { sound: "card.up" };
    case "back": return { sound: "card.back" };
    case "refused": return { sound: tooDear() ? "price.short" : "refused" };
    case "press": return LAYS.test(on.id) ? { sound: "corner" } : on.kind === "card" || TURNS.test(on.id) ? null : { sound: "press" };
  }
}
