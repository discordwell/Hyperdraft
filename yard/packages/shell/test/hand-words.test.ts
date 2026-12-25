// Whatever tells a player what to do names what they have: "Tap" where a finger is used, "Click" with a mouse (as asked,
// 2026-12-23), on a page of each kind of the game that had it wrong.

import { join } from "node:path";
import { expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { loadClientWith } from "../node/load.ts";
import type { GameClient, GameShape } from "../src/game.ts";

it("the words of a page name a finger's gesture to a finger and a mouse's to a mouse", { timeout: 300_000 }, async () => {
  const { client, other } = await loadClientWith<typeof import("./fixture/hand-words.tsx"), GameClient<GameShape>>(readManifest("beast"), join(import.meta.dirname, "fixture/hand-words.tsx"));
  const { wrong, read } = other.misnamed(client);
  expect(read).toBeGreaterThan(500);
  expect(wrong).toEqual([]);
  expect([other.ofTheOther("touch", "Click a card."), other.ofTheOther("mouse", "Tap a card."), other.ofTheOther("touch", "Tap a card.")]).toEqual([true, true, false]);
});
