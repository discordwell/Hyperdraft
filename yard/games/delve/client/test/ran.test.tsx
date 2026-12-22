// Delve's runs as the browser remembers them (views.tsx `runSaid`, `InARow`; the shell's session/past.ts; the owner,
// 2026-12-22: "I want to try streaking on these runs."): what took Wren and how far she got, and what the run did to his
// wins in a row, on the lost ending; the line and the marks by New Run on the title.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Past } from "../../../../packages/shell/src/session/past.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { tookWren } from "../views.tsx";

const past = (runs: string): Past => [...runs].reduce((p, x) => withRun(p, { won: x === "W", difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST);

function page(kept: Past) {
  const storage = memoryStore();
  writePast(storage, client.ns, kept);
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return { store, clock };
}

function draw(store: Store<Shape>, size: Size, form: "desk" | "phone"): string {
  const b = boxFor(size, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}
const SIZES = [[{ w: 1440, h: 900 }, "desk"], [{ w: 750, h: 340 }, "phone"]] as const;

describe("his runs, remembered", () => {
  it("says on a lost run's ending what it did to his wins in a row, and keeps what took Wren and how far she got", () => {
    const { store, clock } = page(past("WWWWWLWWW"));
    store.newRun("hard", { seed: 1, intro: false });
    for (let i = 0; i < 80 && store.getSnapshot().legal.length > 0; i++) {
      const s = store.getSnapshot();
      store.press((s.legal.find((l) => (l.key as string) === KEY.work) ?? s.legal[0]!).key);
      clock.advance(1_000);
    }
    const took = tookWren(store.getSnapshot().obs!)!;
    expect(store.past.last[0]).toMatchObject({ won: false, difficulty: "hard", by: took.by?.name ?? took.name });
    expect(store.past.last[0]!.where).toMatch(/act one$/);
    for (const [size, form] of SIZES) {
      const m = draw(store, size, form);
      expect(m).toContain("Your 3 in a row ends here. Best 5.");
      expect(m).toContain('data-took="');
    }
  });

  it("says his wins in a row and marks his last runs on the title", () => {
    for (const [size, form] of SIZES) {
      const m = draw(page(past("WWWWWLWWW")).store, size, form);
      expect(m).toContain("3 in a row on Hard. Best 5.");
      expect(m.split('data-past-run="').length - 1).toBe(form === "phone" ? 5 : 9);
    }
  });
});
