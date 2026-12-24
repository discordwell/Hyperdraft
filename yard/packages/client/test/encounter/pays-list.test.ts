// The list of what each way of ending a case pays. Regression: a way that gives something besides gold, a card or a
// relic did not say so, and the two ways of One of Each read alike (2026-12-22).

import { beforeAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, render } from "./helpers.ts";

describe("what each way of ending a case pays", () => {
  beforeAll(assets);

  it("names a card thrown out of the deck beside the gold", () => {
    const { store, clock } = testStore();
    store.setSettings({ speed: "instant" });
    store.load(firstTurnSession(noir, "one_of_each"));
    clock.advance(400);
    const said = render(store, frameAt(1728, 934)).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    expect(said).toMatch(/The living win [^T]*and a card thrown out/);
    expect(said).not.toMatch(/The dead win [^T]*a card thrown out/);
  });
});
