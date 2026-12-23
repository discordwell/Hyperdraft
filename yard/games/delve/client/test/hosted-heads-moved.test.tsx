// A run saved on a hosted head opens after the content has moved (ADDENDUM-15, 2026-12-20). The stage changes the content
// after a head is hosted, which moves the content hash; a save made there then opens only through `migrateSave`. Here the
// pack is changed in the test (one card renamed, as a fix round renames one), so the head's hash is not the hosted
// head's, and every folder of a hosted head's saves must still open and play on.
//
// A run is played on here only for a head whose content is still the pack's. Any other's saves are carried as the pack
// stands, and hosted-heads.test.tsx plays each of them on (2026-12-22: 200 fights, played in both files).

import { describe, expect, it, vi } from "vitest";
import type { Game } from "../../../../packages/core/src/index.ts";
import { contentHash, gameForRun } from "../../../../packages/core/src/index.ts";
import { SAVE_REFUSED, openEnvelope } from "../../../../packages/shell/src/game.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { fileOf, hostedFolders, opensAsLeft, pageHolding, playOn, savedIn, textIn, traderKeepsStock } from "./hosted.ts";

/** The card renamed: the starter's pick; and the pack as it is (hoisted with the mock, which runs before this file's own lines). */
const { RENAMED, pack } = vi.hoisted(() => ({ RENAMED: "delve_pick", pack: { game: null as Game | null } }));

vi.mock("../../content/index.ts", async (actual) => {
  const real = await actual<typeof import("../../content/index.ts")>();
  const { delveTunings } = await import("../../variants/index.ts");
  pack.game = real.game;
  const cards = real.game.content.cards;
  const card = Object.entries(cards).find(([id]) => id === RENAMED)![1];
  const content = { ...real.game.content, cards: { ...cards, [RENAMED]: { ...card, name: `${card.name} (renamed)` } } };
  return { ...real, game: { ...real.game, content, tunings: { ...real.game.tunings, ...delveTunings(content) } } };
});

const HOSTED = hostedFolders();

it("reads the saves made at the hosted f3793bc54 among the folders", () => {
  expect(HOSTED.map((h) => h.name)).toContain("hosted-f3793bc54");
});

for (const h of HOSTED) {
  const variants = Object.keys(h.made.hashes).map((key) => (key === "default" ? null : key));
  const unmoved = variants.some((v) => contentHash(gameForRun(pack.game!, v === null ? {} : { tuning: v }).content) === h.made.hashes[v ?? "default"]);

  describe(`a run saved at the head ${h.made.commit} (${h.name}), after the content has moved`, () => {
    it("is of a content hash the head's is not, under each variant", () => {
      for (const v of variants) expect(engine.contentHash(v), v ?? "default").not.toBe(h.made.hashes[v ?? "default"]);
    });

    for (const f of h.saves)
      it(`opens ${f} as the player left it${unmoved ? " and plays on" : ""}`, () => {
        const { store, state } = opensAsLeft(h, f);
        expect(state().inner.contentHash, `${f}: carried onto the head's content`).toBe(engine.contentHash(h.facts[f]!.variant));
        if (!unmoved) return;
        playOn(store, state, f);
        expect(store.errors, `${f}: every replay ended on its step's view`).toEqual([]);
      });

    for (const f of variants.flatMap((v) => [fileOf(v, "a1-trader"), fileOf(v, "a1-trader-bought")]))
      it(`${f}: opens her visit with the stock it had, what was bought marked so, and sells from it`, () => traderKeepsStock(h, f));

    // ADDENDUM-15 follow-up (2026-12-20): its bench is an event already, so a save standing on one with its event still
    // to choose opens with that event, as the head's own run there has it, and with nothing met the run did not meet.
    it("opens a save standing on a bench with its event still to choose with that event", () => {
      for (const v of variants) {
        const f = fileOf(v, "a1-map");
        const env = JSON.parse(textIn(h, f)) as { state: DelveState };
        const map = structuredClone(env.state.inner.run.map!);
        const bench = map.stops.find((x) => x.kind === "bench")!;
        map.at = bench.id;
        const state: DelveState = { ...env.state, inner: { ...env.state.inner, screen: { screen: "board" }, run: { ...env.state.inner.run, map, day: bench.row + 2 } } };
        const own = engine.observe({ ...state, inner: { ...state.inner, contentHash: engine.contentHash(v)! } }).event;
        expect(own, `${f}: the head's own run on that bench meets an event`).toBeDefined();
        const opened = openEnvelope<Shape>(JSON.stringify({ ...env, state, undo: null }), expectOf(client));
        if (opened.kind !== "ok") throw new Error(`${f} on a bench did not open`);
        expect(engine.observe(opened.envelope.state).event, f).toEqual(own);
        expect(opened.envelope.state.inner.run.mech, f).toEqual(state.inner.run.mech);
      }
    });

    // Every build's saves go on, one nobody listed too (2026-12-22; until then a build's hashes had to be listed first).
    it("opens each save under a content hash no build is known by, and refuses one that names a card this build has not", () => {
      for (const f of h.saves) {
        type Env = { contentHash: string; state: DelveState; undo: { base: DelveState } | null };
        const other = (env: Env): Env => {
          const of = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, contentHash: "0000000000000000" } });
          return { ...env, contentHash: "0000000000000000", state: of(env.state), undo: env.undo === null ? null : { ...env.undo, base: of(env.undo.base) } };
        };
        const env = other(JSON.parse(textIn(h, f)) as Env);
        expect(pageHolding(JSON.stringify(env)).store.getSnapshot().shell.save?.kind, f).not.toBe("stale");
        const run = env.state.inner.run;
        const deck = Object.fromEntries(Object.entries(run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as unknown as typeof run.deck;
        const gone = { ...env, state: { ...env.state, inner: { ...env.state.inner, run: { ...run, deck } } } };
        expect(pageHolding(JSON.stringify(gone)).store.getSnapshot().shell.save, f).toEqual({ kind: "stale", why: "the save is of another build's content", said: SAVE_REFUSED.version });
      }
    });
  });
}
