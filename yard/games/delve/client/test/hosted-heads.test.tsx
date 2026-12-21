// A run saved on a hosted head opens on every later head and plays on (ADDENDUM-15, 2026-12-20). Each PLAYABLE head is
// hosted as soon as it is written; make-saves.test.tsx wrote its own saves, with its own code, into
// fixtures/hosted-<commit>/, and the head listed its content hashes in engine.tsx RELEASED. This reads every such
// folder on the pack as it is: while the head's content is that head's, a save opens as it is (the shell reads no
// migration for a hash of its own, so the listing changes nothing); once the content moves, it opens through
// `migrateSave`. hosted-heads-moved.test.tsx holds the second now, with the pack changed in the test.

import { describe, expect, it, vi } from "vitest";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { MOMENTS, fileOf, hostedFolders, opensAsLeft, playOn, savedIn, textIn, traderKeepsStock } from "./hosted.ts";

const HOSTED = hostedFolders();

it("reads the saves made at the hosted f3793bc54 among the folders make-saves.test.tsx wrote", () => {
  expect(HOSTED.map((h) => h.name)).toContain("hosted-f3793bc54");
});

for (const h of HOSTED) {
  const variantOf = (key: string): string | null => (key === "default" ? null : key);
  const variants = Object.keys(h.made.hashes).map(variantOf);

  describe(`a run saved at the head ${h.made.commit} (${h.name})`, () => {
    it("holds that head's own saves: the four moments under each of its variants, each of that head's content", () => {
      expect(h.saves).toEqual(variants.flatMap((v) => MOMENTS.map((m) => fileOf(v, m))).sort());
      for (const f of h.saves) {
        const env = savedIn(h, f);
        expect(env.contentHash, f).toBe(h.made.hashes[env.variant ?? "default"]);
        expect(env.state.inner.contentHash, f).toBe(env.contentHash);
        expect(env.variant, f).toBe(h.facts[f]!.variant);
        expect(env.state.inner.screen.screen, f).toBe(h.facts[f]!.screen);
      }
      for (const v of variants) {
        const bought = savedIn(h, fileOf(v, "a1-trader-bought")).state.inner.screen;
        expect(bought.screen === "fence" && bought.stock.cards.some((c) => c.sold === true), `${v ?? "default"}: a card bought`).toBe(true);
      }
    });

    // What a later head does with each: its own hash is another, and `migrateSave` carries the save onto it. Called
    // here with the head's hash whatever it is, so it holds while the two are still the same.
    it("is carried onto the head's content by migrateSave, whatever the head's content hash", () => {
      for (const f of h.saves) {
        const env = savedIn(h, f);
        const head = engine.contentHash(env.variant)!;
        const moved = engine.migrateSave!(env.state, env.contentHash, head) as DelveState | null;
        expect(moved, `${f}: ${env.contentHash} onto ${head}`).not.toBeNull();
        expect(moved!.inner.contentHash, f).toBe(head);
        expect(moved!.inner.run.deck, f).toEqual(env.state.inner.run.deck);
        expect(moved!.row, f).toEqual(env.state.row);
      }
    });

    // Listing the head's own hashes is harmless while its content is the head's: the shell opens a save of its own
    // hash as stored, and never asks `migrateSave`.
    it.runIf(variants.every((v) => engine.contentHash(v) === h.made.hashes[v ?? "default"]))("opens each save as stored while the head's content is that head's, asking no migration", () => {
      const migrate = vi.spyOn(engine, "migrateSave");
      try {
        for (const f of h.saves) {
          const opened = openEnvelope<Shape>(textIn(h, f), expectOf(client));
          if (opened.kind !== "ok") throw new Error(`${f} did not open: ${opened.kind === "stale" ? opened.why : "no save"}`);
          const env = savedIn(h, f);
          expect(opened.envelope.state, f).toEqual(env.state);
          expect(opened.envelope.undo?.base ?? null, f).toEqual(env.undo?.base ?? null);
        }
        expect(migrate).not.toHaveBeenCalled();
      } finally {
        migrate.mockRestore();
      }
    });

    for (const f of h.saves)
      it(`opens ${f} as the player left it and plays on`, () => {
        const { store, state } = opensAsLeft(h, f);
        const played = playOn(store, state, f);
        expect(played.ended + (played.over ? 1 : 0), `${f}: a fight played after the load`).toBeGreaterThan(0);
        expect(store.errors, `${f}: every replay ended on its step's view`).toEqual([]);
      });

    for (const f of variants.flatMap((v) => [fileOf(v, "a1-trader"), fileOf(v, "a1-trader-bought")]))
      it(`${f}: opens her visit with the stock it had, what was bought marked so, and sells from it`, () => traderKeepsStock(h, f));
  });
}
