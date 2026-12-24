// A card that stands on the page shows its picture as soon as it is drawn, with nothing else on it changed. The fault was
// Delve's (2026-12-23, its lesson's first card stood on bare bands for as long as a new player looked at it, for the shell
// kept a card as it was drawn while its face stayed the same), and the Beast's cards name their pictures the same way.

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Still } from "../../../../packages/shell/src/cinema/use-still.ts";
import type { CardFace, GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import { Card } from "../pictured.tsx";
import type { Shape } from "../shape.tsx";

const drawn = vi.hoisted(() => ({ still: "waiting" as Still, tell: new Set<() => void>() }));
vi.mock("../skin/site.tsx", async (real) => ({
  ...(await real<typeof import("../skin/site.tsx")>()),
  shots: { of: () => drawn.still, ask: (_: string, told: () => void) => (drawn.tell.add(told), () => drawn.tell.delete(told)) },
}));

const face: CardFace = { uid: 1, id: "surprise", title: "Surprise", text: "Deal 6 damage.", kind: "attack", rarity: "common", art: null, glyph: null, cost: 1, upgraded: false };

it("shows its picture when it comes, on a card that already stands on the page", async () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Card, { face, w: 152, h: 212 })));
  const shown = () => page.of("img").map((i) => i["src"]);
  expect(shown()).toHaveLength(1);
  expect(shown()).not.toContain("blob:surprise");
  await page.after(() => ((drawn.still = { url: "blob:surprise" }), drawn.tell.forEach((tell) => tell())));
  expect(shown()).toEqual(["blob:surprise"]);
});
