// The player's own hand on the page (the shell's `GameAudio.touch`): a card under the pointer, picked up, put back; a
// stop of the map under it; a thing pressed that takes no press. It is done more than anything else in the game, so it is
// hardly there: a fingertip on vellum (2026-12-23, the lead). What an action then does is heard by its cues (cues.ts).

import type { Touch, Touched } from "../../../../packages/shell/src/game.ts";
import type { Ask } from "./cues.ts";
import type { SoundName } from "./table.ts";

/** Controls whose press turns a page or lays something over it: that is heard already (audio.ts `page`, `over`). An action's key has a colon in it. */
const TURNS = /:|^(continue|regular|hard|tutorial|lesson-|back|to-title|credits|go-on|give|again|open-|scene-|intro-|out-|take|pick)/;
/** Controls that lay a drawer over the page or take it off. The shell tells nobody of a drawer (audio/install.ts `overOf`), so it is heard here. */
const LAYS = /^(deck|relics|map|rules|settings|drawer-close)$/;

/** A choice in the settings, by what the shell calls them. */
const PINS = /^(sound|speed|motion|labels|record|skin)-/;
/** A volume let go is heard by the blow that is as loud (client/audio.ts `blow`). */
const VOLUMES = /^(music|effects)$/;
/** A card picked out of the deck: at the shop to be taken out, at a rest to be laid beside what it becomes (pages/out.tsx, pages/rest.tsx). What a card costs or gives is heard by its cues. */
const PICKS: ReadonlySet<string | undefined> = new Set(["remove", "study"]);
/** Where she goes and what she answers: the road and the bargain are heard a fifth of a second after the finger. */
const SETS_OUT = /^(travel:|mech:moult:event:)/;

/** What has no cue and no pointer: a page says it itself, `sayTouch("back", { kind: "control", id })` (packages/shell/src/audio/touch.ts), as it is seen. */
const SAID: Readonly<Record<string, SoundName>> = {
  "leaf-falls": "leaf.falls",
  "run-drawn": "pen",
  "run-goes-by": "pen.runs",
  "jar-lands": "jar.kept",
};

/** What was pressed costs more than she has (pages/shop.tsx `Price`). */
const tooDear = (): boolean => globalThis.document?.querySelector("button:hover .m-price[data-short]") != null;

/** The card laid beside what it becomes goes back among the others: no leaf turns. */
const putsBack = (id: string): boolean => id === "back" && globalThis.document?.querySelector('[data-region="study"] [data-control="back"]') != null;

export function touch(what: Touch, on: Touched): Ask | null {
  const said = what === "over" || what === "press" ? undefined : SAID[on.id];
  if (said !== undefined) return { sound: said };
  switch (what) {
    case "down": return { sound: "down" };
    case "over": return { sound: on.kind === "card" ? "card.under" : on.id.startsWith("travel:") ? "place.under" : "tick" };
    case "lift": return { sound: "card.up" };
    case "back": return { sound: "card.back" };
    case "refused": return { sound: tooDear() ? "price.short" : "refused" };
    case "press":
      if (LAYS.test(on.id)) return { sound: "corner" };
      if (PINS.test(on.id)) return { sound: "pin" };
      if (VOLUMES.test(on.id)) return null;
      if (on.kind === "card") return PICKS.has(on.zone) ? { sound: "card.up" } : null;
      return putsBack(on.id) ? { sound: "card.back" } : TURNS.test(on.id) && !SETS_OUT.test(on.id) ? null : { sound: "press" };
  }
}
