// Whatever tells a player what to do names what they have: "Tap" where a finger is used, "Click" with a mouse (as asked,
// 2026-12-23), on every page the games script and on a run's.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { loadClientWith } from "../node/load.ts";
import type { GameClient, GameShape } from "../src/game.ts";

const WORDS = join(import.meta.dirname, "fixture/hand-words.tsx");

describe("the words of a page by the hand that plays", () => {
  it.each(["beast", "delve"])("names a finger's gesture to a finger and a mouse's to a mouse: %s", { timeout: 600_000 }, async (id) => {
    const { client, other } = await loadClientWith<typeof import("./fixture/hand-words.tsx"), GameClient<GameShape>>(readManifest(id), WORDS);
    const { wrong, read } = other.misnamed(client, 40);
    expect(read).toBeGreaterThan(500);
    expect(wrong).toEqual([]);
    expect([other.ofTheOther("touch", "Click a card."), other.ofTheOther("mouse", "Tap a card."), other.ofTheOther("touch", "Tap a card.")]).toEqual([true, true, false]);
  });
});
