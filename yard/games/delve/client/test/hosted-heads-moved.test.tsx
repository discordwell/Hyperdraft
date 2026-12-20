// A run saved on a hosted head opens after the content has moved (ADDENDUM-15, 2026-12-20). The stage changes the content
// after a head is hosted, which moves the content hash; a save made there then opens only through `migrateSave`, for a
// hash engine.tsx RELEASED lists. Here the pack is changed in the test (one card renamed, as a fix round renames one), so
// the head's hash is not the hosted head's, and every folder make-saves.test.tsx wrote must still open and play on. A
// folder whose hashes RELEASED does not list fails here: its saves open as another build's.

import { describe, expect, it, vi } from "vitest";
import { engine } from "../engine.tsx";
import { fileOf, hostedFolders, opensAsLeft, pageHolding, playOn, savedIn, textIn, traderKeepsStock } from "./hosted.ts";

/** The card renamed: the starter's pick (hoisted with the mock, which runs before this file's own lines). */
const { RENAMED } = vi.hoisted(() => ({ RENAMED: "delve_pick" }));

vi.mock("../../content/index.ts", async (actual) => {
  const real = await actual<typeof import("../../content/index.ts")>();
  const { delveTunings } = await import("../../variants/index.ts");
  const cards = real.game.content.cards;
  const card = Object.entries(cards).find(([id]) => id === RENAMED)![1];
  const content = { ...real.game.content, cards: { ...cards, [RENAMED]: { ...card, name: `${card.name} (renamed)` } } };
  return { ...real, game: { ...real.game, content, tunings: delveTunings(content) } };
});

const HOSTED = hostedFolders();

it("reads the saves made at the head 8ca65e870 among the folders make-saves.test.tsx wrote", () => {
  expect(HOSTED.map((h) => h.name)).toContain("hosted-8ca65e870");
});

for (const h of HOSTED) {
  const variants = Object.keys(h.made.hashes).map((key) => (key === "default" ? null : key));

  describe(`a run saved at the head ${h.made.commit} (${h.name}), after the content has moved`, () => {
    it("is of a content hash the head's is not, under each variant", () => {
      for (const v of variants) expect(engine.contentHash(v), v ?? "default").not.toBe(h.made.hashes[v ?? "default"]);
    });

    for (const f of h.saves)
      it(`opens ${f} as the player left it and plays on`, () => {
        const { store, state } = opensAsLeft(h, f);
        expect(state().inner.contentHash, `${f}: carried onto the head's content`).toBe(engine.contentHash(h.facts[f]!.variant));
        const played = playOn(store, state, f);
        expect(played.ended + (played.over ? 1 : 0), `${f}: a fight played after the load`).toBeGreaterThan(0);
        expect(store.errors, `${f}: every replay ended on its step's view`).toEqual([]);
      });

    for (const f of variants.flatMap((v) => [fileOf(v, "a1-trader"), fileOf(v, "a1-trader-bought")]))
      it(`${f}: opens her visit with the stock it had, what was bought marked so, and sells from it`, () => traderKeepsStock(h, f));

    // What carries each save is its hash's listing: the same save under a hash RELEASED does not list is another build's.
    it("opens each save as another build's under a content hash RELEASED does not list", () => {
      const unlisted = "0000000000000000";
      for (const f of h.saves) {
        const env = JSON.parse(textIn(h, f)) as { contentHash: string; state: { inner: { contentHash: string } }; undo: { base: { inner: { contentHash: string } } } | null };
        env.contentHash = unlisted;
        env.state.inner.contentHash = unlisted;
        if (env.undo !== null) env.undo.base.inner.contentHash = unlisted;
        expect(pageHolding(JSON.stringify(env)).store.getSnapshot().shell.save, f).toEqual({ kind: "stale", why: "the save is of another build's content" });
        expect(savedIn(h, f).contentHash, f).not.toBe(unlisted);
      }
    });
  });
}
