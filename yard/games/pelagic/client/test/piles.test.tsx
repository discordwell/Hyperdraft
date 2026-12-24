// Her piles in a fight (piles.tsx). Regression (the lead's play, 2026-12-22): a press on the spent pile opened its rules, and
// no page of a fight said which cards lay in it or were still to come. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/piles.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { GameShape, Send } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { GANG_DRAWER } from "../drawers.ts";
import { GangDrawer } from "../gang.tsx";
import client from "../index.tsx";
import { pilesOf } from "../piles.tsx";
import type { PgObs, Shape } from "../shape.tsx";
import { busyTurn } from "./held.ts";

const busy = busyTurn(engine);

it("are every card that went down: in the hand, laid, spent or still to draw, each once, till the spent pile is drawn again", () => {
  let [s, most, shuffled] = [busy, 0, false];
  for (let i = 0; i < 40 && !shuffled; i++) {
    const o = engine.observe(s) as PgObs;
    if (o.screen.view !== "encounter") break;
    const piles = pilesOf(o);
    expect(piles.draw).toHaveLength(o.screen.unseenCount + o.screen.window.length);
    expect(piles.spent).toHaveLength(o.screen.discard.length);
    shuffled = piles.spent.length < most;
    most = Math.max(most, piles.spent.length);
    const keys = engine.legal(o).map((l) => l.key as string);
    const r = engine.step(s, (keys.find((k) => /^(ink|spend|scry)/.test(k)) ?? keys.find((k) => k.startsWith("endTurn")) ?? keys[0]) as never);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  expect(most).toBeGreaterThan(0);
});

it("open at a press on the spent pile or on the cards still to draw, and show each card of them", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(busy);
  store.settleNow();
  const m = store.getSnapshot().model;
  for (const [form, w, h] of [["desk", 1728, 934], ["phone", 844, 390]] as const) {
    const b = boxFor({ w, h }, form);
    if (!b.ok) throw new Error("no box");
    const sent: unknown[] = [];
    const send = ((x: unknown) => (sent.push(x), null)) as unknown as Send<Shape>;
    const drawn = (view: typeof Fight | typeof GangDrawer): string =>
      renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(view, { model: m, send, box: b.box }))));
    const page = drawn(Fight);
    for (const pile of form === "phone" ? ["piles"] : ["pile-unseen", "pile-spent"]) expect(page, form).toMatch(new RegExp(`<button[^>]*data-control="${pile}"`));
    const open = drawn(GangDrawer);
    const piles = pilesOf(engine.observe(busy) as PgObs);
    for (const c of [...piles.draw, ...piles.spent]) if (!/source/i.test(c.name)) expect(open, `${form} ${c.name}`).toContain(`data-deck-card="${c.uid}"`);
  }
  expect(GANG_DRAWER).toBe("gang");
});
