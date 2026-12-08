// The template's slice of the shell's store (packages/shell/src/game.ts `Slice`): what a view holds before an action
// is the card picked up and waiting for its target; the model is what a player may see, the numbers as presented and
// that pick. A step clears the pick; a pick whose card left the hand goes; Escape lets go of it.

import type { Slice } from "../../../packages/shell/src/game.ts";
import type { Local, Shape } from "./engine.tsx";

const NONE: Local = { aim: null };

/** Escape (the shell's local type `Slice.cancel`, packages/shell/src/app/store.ts): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : NONE);

export const slice: Slice<Shape> & { readonly cancel: typeof cancel } = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, shell: i.shell }),
  update: (local, msg) => (msg.t === "aim" ? { aim: msg.card } : NONE),
  onStep: () => NONE,
  onSettle: (obs, local) => (local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local : NONE),
  cancel,
};
