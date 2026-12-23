// A card that stands on the page shows its picture as soon as it is drawn, with nothing else on it changed. Regression
// (2026-12-23, the lesson's first card): its picture was made after two seconds, and it stood on bare bands for as long as
// a new player looked at it, for the shell kept the card as it was drawn while its face stayed the same.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { Card, Still } from "../card.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { faceOf } from "../table.tsx";
import { engine } from "../engine.tsx";
import { firstFight } from "./first-fight.tsx";

const stills = vi.hoisted(() => ({ made: null as string | null, tell: new Set<() => void>() }));
vi.mock("../skin/stills.ts", async (real) => ({
  ...(await real<typeof import("../skin/stills.ts")>()),
  askStill: () => {},
  stillOf: (key: string) => (key.startsWith("card/") ? stills.made : null),
  onStill: (tell: () => void) => (stills.tell.add(tell), () => stills.tell.delete(tell)),
}));

it("shows its ground with its sign until its picture is drawn, and then the picture", async () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const o = engine.observe(firstFight(1)).inner, card = o.run.deck[0]!, { face } = faceOf(card, card.uid as unknown as number, o);
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Card, { face, w: 152, h: 212 })));
  const shown = () => page.of("img").map((i) => i["src"]), round = () => page.of("span")[0]!;
  expect(round()["data-still"]).toBe("coming");
  expect(round()["style --still-sign"]).toContain("svg");
  expect(shown()).toHaveLength(1);
  // One of another size first, then its own.
  for (const made of ["blob:near", "blob:own"]) {
    await page.after(() => ((stills.made = made), stills.tell.forEach((tell) => tell())));
    expect(shown()).toEqual([made]);
  }
  expect(round()["data-still"]).toBe("in");
});

// Regression (2026-12-23, the forge at 1728 by 934): the box's row took the picture's own height, 64 in a box of 52, so on
// every small tile the picture lay over the upper half of the card's name.
it("keeps a picture by itself to its box, whose one row and column are the box's own", () => {
  stills.made = "blob:own";
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const card = engine.observe(firstFight(1)).inner.run.deck[0]!;
  const box = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Still, { card: card.card, w: 64, h: 52, sign: null })));
  expect(box).toContain('src="blob:own"');
  expect(/<span class="still"[^>]* style="([^"]*)"/.exec(box)?.[1]).toContain("grid-template:100% / 100%;place-items:center;width:64px;height:52px");
});
