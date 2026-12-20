/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The in-game wiki's fixture (games/bench-wiki): the bench (packages/shell/test/bench), every part of it as it is, with
// what a game gives the shell's wiki: its terms (`GameWords.terms`, its own wiki/terms.ts, the names of its things read
// first), a first fight's guide of two steps (`GameClient.tutorial`), and its cards' faces for the wiki's pages
// (`GameClient.wiki.cardFace`), and an introduction that names its terms. The bench itself gives none of these, so it stands as the proof that a game without
// terms is drawn as before.

import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardText } from "../../../packages/core/src/index.ts";
import type { CardFace, GameClient, TutorialStep } from "../../../packages/shell/src/game.ts";
import { defineGame } from "../../../packages/shell/src/game.ts";
import { game } from "../../../harness/scaffold/content/index.ts";
import bench from "../../../packages/shell/test/bench/index.tsx";
import type { Shape } from "../../../packages/shell/test/bench/engine.tsx";
import { terms } from "../wiki/terms.ts";

/** A card of the pack by its id, as an offer prints it (no fight's numbers). */
function cardFace(id: string): CardFace | null {
  const def = (game.content.cards as Readonly<Record<string, CardDef>>)[id];
  if (def === undefined || def.type === "junk") return null;
  const face = def.base;
  return { uid: 0, title: def.name, text: cardText({ game, combat: null }, def, false), kind: def.type, rarity: def.rarity, art: null, glyph: def.type === "attack" ? "hit" : "guard", cost: face.cost, upgraded: false };
}

/** The first fight's guide: lay a card, then fire (a drag on either input). */
export const tutorial: readonly TutorialStep<Shape>[] = [
  {
    id: "place",
    says: () => "Drag a card onto a slot.",
    at: '[data-card-zone="hand"]',
    done: (s) => s.step?.action.t === "place",
  },
  {
    id: "fire",
    says: () => "Then press FIRE.",
    at: '[data-control="end-turn"]',
    done: (s) => s.step?.action.t === "fire",
  },
];

const client: GameClient<Shape> = defineGame<Shape>({
  ...bench,
  // An introduction whose lines name two terms: a term standing in no card and no control, which a tap reads.
  words: { ...bench.words, terms, intro: { who: "You keep the bench.", doing: "Lay cards on its slots, then fire.", lines: ["Block takes a hit before your health does.", "Draw fills your hand again."] } },
  tutorial,
  wiki: { cardFace },
});

export default client;
