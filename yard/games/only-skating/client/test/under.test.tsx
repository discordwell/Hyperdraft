// The first fight's page is not painted in one go under the story: the shell brings it (its app/Under.tsx), upright as the game's intro asks.
// From yard/: node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/under.test.tsx

import { createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Under } from "../../../../packages/shell/src/app/Under.tsx";
import { StoreContext, useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape } from "../shape.tsx";

afterEach(() => void vi.useRealTimers());

/** The first fight of somebody who has never played, as HARD leaves it: under the story. `clip` is all the browser is told not to paint. */
async function begun(form: "desk" | "phone") {
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (then: () => void) => setTimeout(then, 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  const at = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
  if (!at.ok) throw new Error(`no box for ${form}`);
  const { box } = at, store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.newRun("hard");
  expect(store.getSnapshot().shell.intro).toBe(true);
  const Page = (): ReturnType<typeof createElement> => {
    const { model, shell } = useSnap(), fight = createElement(form === "desk" ? Fight : PhoneFight, { box, model: model as never, send: useStore().send as never } as ViewProps<Shape>);
    return createElement(Under, { covered: shell.intro, size: box.size, from: client.words.intro!.paintedFrom, inert: false, children: fight });
  };
  const on = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page))));
  return { store, on, hidden: () => on.of("div").find((d) => d["style clip"] !== undefined)?.["style clip"] };
}

// Regression (the owner's Mac, 2026-12-25): "At the press on HARD on the title: 2.3 seconds in which no picture is drawn."
// The browser painted the whole of the fight's page for the first time in the picture the story came with, which covers it.
it.each(["desk", "phone"] as const)("the first fight's page is not painted with the story that covers it, and is whole once the story is over or has stood a while (%s)", async (form) => {
  const { store, on, hidden } = await begun(form);
  expect(hidden()).toBe("rect(0px 0px auto 0px)"); // upright, from its left edge
  await on.after(() => vi.advanceTimersByTime(60_000));
  expect(store.getSnapshot().shell.intro).toBe(true);
  expect(hidden()).toBeUndefined();
  const quick = await begun(form);
  await quick.on.after(() => quick.store.closeIntro());
  expect(quick.hidden()).toBeUndefined();
});
