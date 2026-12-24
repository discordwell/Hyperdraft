/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The bench (games/bench): a fixture game the shell draws, its second standing proof beside the stub, in the second
// game's shape. The fight is a row of three slots and no pool to spend: a card is placed on the bench (one of cost 2
// takes two slots) and lifted again, and FIRE plays the bench left to right and ends the turn. Everything else is the
// client template's (harness/scaffold/client), on the scaffold's pack. Place and lift undo each other, so a player
// that must reach an ending cannot simply take any action that does not move the game on.

import { defineGame, namespaceOf } from "../../../../packages/shell/src/game.ts";
import { LISTS } from "../../src/ui/CardsBeside.tsx";
import { tileOf } from "../../../../harness/scaffold/client/views.tsx";
import { art, stage } from "../../../../harness/scaffold/client/art.tsx";
import { cues } from "./beats.tsx";
import type { Shape } from "./engine.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { REMOVE_OPENER } from "./fence.tsx";
import { SLOTS } from "./engine.tsx";
import { glyphs } from "../../../../harness/scaffold/client/glyphs.tsx";
import { skins } from "../../../../harness/scaffold/client/skin.tsx";
import { slice } from "./slice.tsx";
import { upgradesOf } from "./upgrades.ts";
import { views } from "./views.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of; a test outside a build reads the fixture's own name. */
const id = env["VITE_YARD_GAME"] ?? "bench";

export default defineGame<Shape>({
  id,
  ns: namespaceOf(id),
  words: {
    title: env["VITE_YARD_TITLE"] ?? "Bench",
    hook: env["VITE_YARD_HOOK"] ?? null,
    drawers: { deck: "Deck" },
    keywords: { Block: "Taken off a hit before health.", Exposed: "Takes more from each hit.", Grit: "Adds to each hit it makes.", Shaken: "Deals less with each hit.", Bleeding: "Loses health each turn." },
  },
  // Drawn on a phone held landscape too, in the phone form's box (layout/screens.ts FORMS.phone): the fight and the
  // pages between fights have a phone layout (phone/), the rest is the template's, which fits.
  forms: ["desk", "phone"],
  engine,
  skin: skins,
  art,
  glyphs,
  views,
  slice,
  cues,
  stage,
  // A card is dragged from the hand onto its slot; FIRE, a benched card and every other action are clicked. A card taken
  // out at the shop is clicked in the deck that REMOVE A CARD opens (fence.tsx; ledger row LN539).
  // One made better is picked first, and stands once with its copies.
  gestures: (l, obs) => {
    const a = l.action;
    if (a.t === "place") return { kind: "drag", from: `[data-card-uid="${a.card}"][data-card-zone="hand"]`, to: `[data-drop="slot:${Math.min(a.slot, SLOTS - 1)}"]` };
    if (a.t === "fire") return { kind: "click", at: '[data-control="end-turn"]' };
    if (a.t === "inner" && a.action.t === "removeCard") return { kind: "click", at: `[data-action-key="${l.key}"]`, via: [REMOVE_OPENER] };
    if (a.t === "inner" && a.action.t === "upgrade" && obs.inner.screen.view === "study") {
      const first = tileOf(obs.inner.screen.upgrades, a.action.card);
      return { kind: "click", at: `[data-action-key="upgrade:${first}"]`, via: [`[data-control="${LISTS.pick(first)}"]`] };
    }
    return { kind: "click", at: `[data-action-key="${l.key}"]` };
  },
  frames,
  facts,
  audio: null,
  hooks: null,
  // A held card shows what it becomes (the kit's GRAMMAR.md rule 7), from the scaffold's pack.
  upgradesOf,
});
