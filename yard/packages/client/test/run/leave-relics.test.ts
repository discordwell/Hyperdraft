// A choice of relics has its way out on the page (the owner, 2026-12-22, of another game of his: "it would be nice to be
// able to avoid taking them if we desire."). The rules let him leave a caller's relics before there was anything to press.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { GameState, RewardChoice } from "@yard/core";
import { contentHash, initialRun, SCHEMA, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Reward } from "../../src/run/Reward.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, tagsWith } from "../encounter/helpers.ts";

const bosses = Object.values(noir.content.relics).filter((r) => r.rarity === "boss").map((r) => r.id);

it.each([["bossRelic", 3, "LEAVE THEM"], ["eliteRelic", 2, "LEAVE THEM"], ["prizeRelic", 1, "LEAVE IT"]] as const)("%s, %i to choose from: %s", async (choice, n, says) => {
  await assets();
  const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: [] });
  const offer = { choice, options: bosses.slice(0, n) } as RewardChoice;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "reward", queue: [offer], later: [], followUps: [], bossClosed: false } };
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(saveSession(noir, state));
  const framed = frameFor({ w: 1728, h: 934 });
  if (!framed.ok) throw new Error("no frame");
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Reward, { frame: framed.frame })));
  const key = store.getSnapshot().obs!.legal.find((l) => l.action.t === "leaveRelic")!.key;
  expect(tagsWith(markup, { "data-action-key": key })).toHaveLength(1);
  expect(markup).toContain(says);
});
