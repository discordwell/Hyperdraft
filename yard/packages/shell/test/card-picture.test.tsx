// A card on the page shows its picture as soon as there is one, with nothing else on it changed. Regression (2026-12-23,
// Delve's lesson): a face names its picture by a key that stays the same while the picture is made, and a card kept as it
// was drawn while its face stayed the same stood on bare bands for as long as a new player looked at it.

import { createElement, useSyncExternalStore } from "react";
import { expect, it } from "vitest";
import type { CardFace, GameShape } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const face: CardFace = { uid: 1, id: "beam", title: "Beam", text: "Deal 9 damage.", kind: "attack", rarity: "common", art: "card/beam", glyph: null, cost: 1, upgraded: false };

it("shows its picture when it comes, on a card that already stands on the page", async () => {
  const { game } = testStore().store;
  let made: string | null = null, told = () => {};
  const { store } = testStore({ game: { ...game, art: { ...game.art, picture: () => made } } });
  /** As a game's page draws it: anew when a picture has come, with the face it had. */
  const Page = () => {
    useSyncExternalStore((tell) => ((told = tell), () => {}), () => made);
    return createElement(Card, { face: { ...face }, w: 152, h: 212 });
  };
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page)));
  const shown = () => page.of("img").map((i) => i["src"]);
  expect(shown()).toHaveLength(1);
  expect(shown()).not.toContain("blob:beam");
  await page.after(() => ((made = "blob:beam"), told()));
  expect(shown()).toEqual(["blob:beam"]);
});
