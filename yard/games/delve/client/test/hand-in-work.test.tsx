// What is left in her hand stands as it lay while a Work is played.
//
// Regression (the second half played through, 2026-12-24): a Work's step has the next turn ready from its first frame, and
// the hand read that turn: at every press of WORK a Mattock shrank from two blocks to one, a Rubble lit up as if it could
// be laid, and the cards beside them moved over, a second before any of them was thrown away.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/hand-in-work.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { script } from "./scripted.ts";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

/** A fight with a Brace to lay, and a Mattock and a Rubble that stay in the hand. */
function start(): { readonly s: DelveState; readonly brace: number; readonly left: readonly number[] } {
  const s = structuredClone(script(null).frames.find((f) => f.id === "fight-hard")!.save) as DelveState;
  if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
  const uids = s.inner.screen.enc.piles.hand.map((h) => h.uid), deck = { ...s.inner.run.deck };
  [kindId("brace"), kindId("mattock"), "delve_rubble"].forEach((card, i) => (deck[uids[i]!] = { ...deck[uids[i]!]!, card: card as never }));
  return { s: { ...s, inner: { ...s.inner, run: { ...s.inner.run, deck } } }, brace: uids[0]! as unknown as number, left: uids.slice(1) as unknown as readonly number[] };
}

it.each(["desk", "phone"] as const)("keeps its places, its widths and its shade from the press to the last card thrown away: %s", (form) => {
  const { s, brace, left } = start(), clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
  store.loadFixture(s);
  store.setSettings({ speed: "normal" });
  store.settleNow();
  const b = form === "desk" ? boxFor({ w: 1440, h: 900 }) : boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no box");
  /** Each card of the hand as the page has it now: where it lies, how wide, and whether it is pale. */
  const hand = () => {
    const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
    const at = [...page.matchAll(/data-hand-card="(\d+)"/g)];
    return at.map((m, i) => {
      const from = page.lastIndexOf("<", m.index), its = page.slice(from, i + 1 < at.length ? page.lastIndexOf("<", at[i + 1]!.index) : page.indexOf("data-control", m.index)), px = (name: string) => new RegExp(`[;"]${name}:([\\d.]+)px`).exec(its)?.[1];
      return { uid: Number(m[1]), left: px("left"), width: px("width"), pale: its.includes("data-pale") };
    });
  };
  expect(store.press(KEY.lay(brace, 0))).toBeNull();
  store.settleNow();
  const before = hand();
  expect(before.map((c) => c.uid)).toEqual(left);
  expect(before[1]).toMatchObject({ pale: true });
  expect(Number(before[0]!.width)).toBeGreaterThan(Number(before[1]!.width));
  const turn = () => store.getSnapshot().model.view?.inner.encounter ?? null, began = turn()!.turn;
  expect(store.press(KEY.work)).toBeNull();
  let pictures = 0;
  for (; turn()?.turn === began && turn()!.hand.length >= left.length; clock.advance(50), pictures++) expect(hand(), `${50 * pictures} ms after the press`).toEqual(before);
  expect(pictures).toBeGreaterThan(5);
  // The turn after has a hand of its own.
  store.settleNow();
  expect(turn()!.turn).toBe(began + 1);
});
