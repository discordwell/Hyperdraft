// The game fetches no picture ahead (index.tsx `nextPictures`), since it has none that is a file: all are drawn in code.
// One that comes as a file has to be named there. Regression (measured 2026-12-23): the shell's own order (art/ahead.ts
// `plainOrder`) drew every foe in every pose to find that out, and the page stood still for it at the title, after every
// card laid and at every end of a turn.

import { expect, it } from "vitest";
import { plainOrder } from "../../../../packages/shell/src/art/ahead.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

it("has no picture that is a file", () => {
  const { cards, enemies, relics } = game.content;
  const pages = [...Object.keys(cards).map((id) => `c:${id}`), ...Object.keys(enemies).map((id) => `e:${id}`), ...Object.keys(relics).map((id) => `r:${id}`)];
  const all = plainOrder(client as unknown as GameClient<GameShape>, false, pages);
  expect(all.length).toBeGreaterThan(pages.length);
  expect(all.filter((url) => url !== null && !url.startsWith("data:") && !url.startsWith("blob:"))).toEqual([]);
  expect(client.nextPictures!(null)).toEqual([]);
});
