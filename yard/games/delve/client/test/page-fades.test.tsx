// A page that fades while the next one comes keeps its own controls (views.tsx `pageLegal`). Regression (a walk through
// Act 1, 2026-12-23): the stall and an event drew every action of the fight she had left them for, "Lay Pick on block 1"
// and eleven more, over their own foot for as long as they took to fade.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { atDigs } from "../../test/helpers/dig-site.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { views } from "../views.tsx";
import { script } from "./scripted.ts";

const frames = script(null).frames;
const frame = (id: string): DelveState => frames.find((x) => x.id === id)!.save as DelveState;
const FIGHT = frame("fight");
const LEFT = [
  ["the stall", "fence", frame(FRAME.trader)],
  ["an event", "event", frame(FRAME.bench)],
  ["an event that is dug", "event", { inner: atDigs("well", 1, 1)[0]!, row: [] } as unknown as DelveState],
] as const;

describe("a page she has left", () => {
  it.each(LEFT.flatMap(([name, at, s]) => ([["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const).map(([form, size]) => ({ name, at, s, form, size }))))("$name on a $form has none of the next fight's controls", ({ at, s, form, size }) => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(FIGHT);
    store.settleNow();
    const b = boxFor(size, form);
    if (!b.ok) throw new Error(`no ${form} box`);
    const fight = engine.observe(FIGHT), model: Model = { ...store.getSnapshot().model, obs: fight, shown: engine.observe(s), legal: fight.legal };
    expect(fight.legal.length).toBeGreaterThan(1);
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(views.services![at]!, { box: b.box, model, send: (i) => store.send(i) }))));
    expect(markup).toContain("<button");
    for (const l of fight.legal) expect(markup).not.toContain(store.nameOf(l.key));
  });
});
