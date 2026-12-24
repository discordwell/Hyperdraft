// The bench's facts and frames: the client template's, read on the chassis's part, with no energy (the bench is the
// turn's limit) and the bench a reach zone; every template frame on an empty bench, a fight with cards on it, and the
// shop with its deck open to take a card out (`removing:open`, fence.tsx).

import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { FactsTable, FrameSource } from "../../../../packages/shell/src/game.ts";
import { facts as template, frames as templateFrames } from "../../../../harness/scaffold/client/facts.tsx";
import { MOMENT_TAG } from "../../src/page.ts";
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
  // The template's frames on an empty bench; not its frames held at a moment of action, whose keys are the template's
  // plays, which the bench makes by laying cards and firing (they failed to load, older than HR-B).
  const out = templateFrames
    .scripted()
    .filter((f) => !f.tags.some((t) => t.startsWith(`${MOMENT_TAG}:`)))
    .map((f) => (f.save === null ? f : { ...f, save: { inner: f.save, bench: EMPTY } }));
  // The shop as REMOVE A CARD leaves it: the deck open, each card a removal, and BACK.
  const shop = out.find((f) => f.id === "fence");
  if (shop !== undefined) out.push({ id: "fence-remove", tags: [...shop.tags, REMOVING_OPEN], save: shop.save });
  // A fight with a card on the bench, and a wide one beside it: a card of the hand made the content's first of cost 2
  // when the hand holds none (the starter deck has none, so the frame stood no wide card until HL, 2026-12-10).
  const first = templateFrames.scripted().find((f) => f.id === "fight");
  if (first !== undefined) {
    let inner = first.save as GameState;
    let o = observe(game, inner);
    if (o.screen.view === "encounter") {
      const one = o.screen.hand.find((h) => widthOf(h.cost) === 1);
      const wide = Object.values(game.content.cards).find((c) => c.type !== "junk" && widthOf(c.base.cost) === 2);
      const other = o.screen.hand.find((h) => h.uid !== one?.uid);
      if (!o.screen.hand.some((h) => widthOf(h.cost) === 2) && wide !== undefined && other !== undefined) {
        const was = inner.run.deck[other.uid]!;
        inner = { ...inner, run: { ...inner.run, deck: { ...inner.run.deck, [other.uid]: { ...was, card: wide.id } } } };
        o = observe(game, inner);
      }
      const two = o.screen.view === "encounter" ? o.screen.hand.find((h) => widthOf(h.cost) === 2) : undefined;
      out.push({ id: "fight-bench", tags: ["page:fight"], save: { inner, bench: [one?.uid ?? null, two?.uid ?? null, two?.uid ?? null] } });
    }
  }
  return out;
}

/** The tag of a frame drawn with the shop's deck open (the bench slice's `removing`). */
export const REMOVING_OPEN = "removing:open";

export const frames: FrameSource<Shape> = {
  scripted,
  vocabulary: templateFrames.vocabulary,
  place: (tags, send) => {
    templateFrames.place(tags, send as never);
    if (tags.includes(REMOVING_OPEN)) send({ kind: "local", msg: { t: "removing", open: true } });
  },
};
