// A ticket's words are fitted once at each size it is drawn at (ticket.tsx `FITTED`), and whoever draws it can draw it
// larger where they stand too small to read (packages/shell/src/game.ts `CardDrawn.onCut`). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts games/last-train/client/test/ticket.test.tsx

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/layout/screens.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Knot, mounted } from "../../../../packages/shell/test/mounted.ts";
import { card } from "../../content/keys.ts";
import { client } from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { cardFace } from "../wiki.tsx";

// The page's letters are in: only then is a fit kept.
vi.mock("../../../../packages/shell/src/ui/fonts.ts", async (real) => ({ ...(await real<object>()), useFontsIn: () => 1 }));

// Regression (a stranger's look by finger, 2026-12-24): what a held card becomes stood at 144 px the first time it was held,
// and at 96 with its words in 9 px letters every time after.
it("asks to be drawn larger each time its words stand too small, not only as they are first fitted", async () => {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  const face = cardFace(card("emergency_brake"))!;
  const asked: number[] = [];
  const show = async () => {
    const page = await mounted(null);
    // A page that lays its words out: a letter is half as wide as it is high.
    const make = document.createElement.bind(document);
    const words = (el: Knot): boolean => (el.attrs.get("class") ?? "").includes("card-text");
    document.createElement = ((name: string) =>
      Object.defineProperties(make(name), {
        offsetHeight: { get(this: Knot) { const px = Number.parseFloat(String(this.style["fontSize"])) || 0; return words(this) ? Math.ceil((face.text.length * px * 0.5) / 84) * px * 1.2 : 0; } },
      })) as typeof document.createElement;
    let n = 0;
    await page.after(() => page.draw(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: { form: "phone", scale: 1 } as DesignBox }, createElement(Card, { face, w: 96, h: 134, readAt: 12, onCut: () => void n++ })))));
    asked.push(Math.min(1, n));
    await page.away();
  };
  await show();
  await show();
  expect(asked).toEqual([1, 1]);
});
