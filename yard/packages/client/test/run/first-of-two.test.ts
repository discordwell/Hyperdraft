// The first thing done on a page of which more is to come (a stranger's thumb, 2026-12-24). Of a job that pays two cards the
// ones left slid under his finger as he took the first, nothing said that one more was his, and his second tap took one he
// had not meant. In the shop, only looked at, what the first thing bought costs beside money stood below the screen's edge.

import { createElement } from "react";
import type { ComponentType } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import type { CardId, GameState, OfferedFaceView, RewardChoice } from "@yard/core";
import { SCHEMA, contentHash, initialRun, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Reward, rowAfter } from "../../src/run/Reward.tsx";
import { DayOffLook } from "../../src/run/hub/dayoff.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { setInputKind } from "../../src/shared/app/input.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import type { Frame } from "../../src/shared/layout/screens.ts";
import { mounted } from "../../../shell/test/mounted.ts";
import { assets, frameAt, phoneFrame } from "../encounter/helpers.ts";
import { frameSessions } from "../shared/frames.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(assets);

const page = <P extends { readonly frame: Frame }>(store: Store, frame: Frame, of: ComponentType<P>, props: Omit<P, "frame">) =>
  mounted(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frame }, createElement(of, { ...props, frame } as unknown as P))));

describe("a job that pays two cards", () => {
  const [a, b, c] = Object.values(noir.content.cards).filter((x) => x.rarity === "common").map((x) => x.id) as [CardId, CardId, CardId];
  const paid = (): Store => {
    const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: [] });
    const offer: RewardChoice = { choice: "card", options: [a, b, c].map((card) => ({ card, tier: 0 })), picks: 2 };
    const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "reward", queue: [offer], later: [], followUps: [], bossClosed: false } };
    const { store } = testStore();
    store.load(saveSession(noir, state));
    return store;
  };

  it.each([["the desk", frameAt(1728, 934)], ["a phone", phoneFrame()]] as const)("keeps the ones left where they lay on %s, and says that one more is his", async (_, frame) => {
    const store = paid();
    const reward = await page(store, frame, Reward, {});
    const row = () => reward.of("div").flatMap((d) => d["data-offer"] ?? (d["data-took"] === undefined ? [] : ["taken"]));
    expect(row()).toEqual([a, b, c]);
    expect(reward.says()).toContain("TAKE 2");
    expect(reward.says()).toContain("SKIP 2");
    await reward.after(() => store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "takeCard" && l.action.card === a)!.key));
    expect(row()).toEqual(["taken", b, c]);
    expect(reward.says()).toMatch(/TAKE ?1 MORE/);
    expect(reward.says()).toContain("SKIP 1");
  });

  // Regression (a stranger on a phone, 2026-12-24): a card's words closed, its symbols stayed counted in the deck's strip.
  it.each([["touch", false], ["keys", true]] as const)("as the focus comes to a card, last reached by %s, its symbols are counted with the deck's: %s", async (by, counted) => {
    const reward = await page(paid(), phoneFrame(), Reward, {});
    const more = () => reward.of("span").some((x) => x["data-count"] !== undefined && x["class"] === "sym ghost");
    setInputKind(by);
    await reward.focus("data-move-on", "take");
    expect(more()).toBe(counted);
    setInputKind("mouse");
  });

  it("takes the first of two alike out of its own place, and lays a new choice out anew", () => {
    const face = (card: string) => ({ card }) as unknown as OfferedFaceView;
    const [x, y, z] = [face("x"), face("y"), face("x")];
    const first = rowAfter(null, [x, y, z], 2);
    const second = rowAfter(first, [y, z], 1);
    expect(second).toEqual({ page: first.page, left: 1, places: [null, y, z] });
    expect(rowAfter(second, [y, z], 1).page).toBe(first.page);
    expect(rowAfter(second, [x, y, z], 1).page).not.toBe(first.page);
  });
});

describe("the shop, only looked at", () => {
  it("says on the press itself that it costs the day too, and no longer once the day is taken", async () => {
    const { store } = testStore();
    const { frame } = [...frameSessions((o) => o.screen.view === "board" && o.screen.caller === undefined && o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "fence"))][0]!;
    store.load(saveSession(noir, { ...frame.save, run: { ...frame.save.run, gold: 500 } }));
    store.askDayOff("fence");
    const shop = await page(store, phoneFrame(), DayOffLook, { off: "fence", moves: false });
    expect(shop.of("span").filter((x) => x["data-day-price"] !== undefined)).toHaveLength(0);
    await shop.clicked("data-pick-up", {});
    expect(shop.of("span").filter((x) => x["data-day-price"] !== undefined)).toHaveLength(1);
  });
});
