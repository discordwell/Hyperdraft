// The bench's facts and frames: the client template's, read on the chassis's part, with no energy (the bench is the
// turn's limit) and the bench a reach zone; every template frame on an empty bench, and a fight with cards on it.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { FactsTable, FrameSource } from "../../../../packages/shell/src/game.ts";
import { facts as template, frames as templateFrames } from "../../../../harness/scaffold/client/facts.tsx";
import { game } from "../../../../harness/scaffold/content/index.ts";
import type { Shape } from "./engine.tsx";
import { EMPTY, widthOf } from "./engine.tsx";

export const facts: FactsTable<Shape> = {
  budgets: template.budgets,
  truth: (o) => {
    const { energy: _, ...t } = template.truth(o.inner);
    return t;
  },
  reach: ["hand", "bench"],
  pending: (o) => template.pending(o.inner),
};

function scripted() {
  const out = templateFrames.scripted().map((f) => (f.save === null ? f : { ...f, save: { inner: f.save, bench: EMPTY } }));
  // A fight with a card on the bench, and a wide one beside it.
  const first = templateFrames.scripted().find((f) => f.id === "fight");
  if (first !== undefined) {
    const inner = first.save as GameState;
    const o = observe(game, inner);
    if (o.screen.view === "encounter") {
      const one = o.screen.hand.find((h) => widthOf(h.cost) === 1);
      const two = o.screen.hand.find((h) => widthOf(h.cost) === 2);
      out.push({ id: "fight-bench", tags: ["page:fight"], save: { inner, bench: [one?.uid ?? null, two?.uid ?? null, two?.uid ?? null] } });
    }
  }
  return out;
}

export const frames: FrameSource<Shape> = { scripted, vocabulary: templateFrames.vocabulary, place: (tags, send) => templateFrames.place(tags, send as never) };
