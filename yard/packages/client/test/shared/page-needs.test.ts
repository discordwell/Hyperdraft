// What a page between two fights is waited for with (src/shared/app/page-needs.ts).
import { noir } from "@yard/content-noir";
import { SCHEMA, contentHash, initialRun, seed } from "@yard/core";
import { expect, it } from "vitest";
import { needsOf } from "../../src/shared/app/page-needs.ts";
import { CATALOG } from "../../src/shared/assets/catalog.gen.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "./store-runs.ts";

// Regression (filmed on a line of 75 KB a second, 2026-12-24): the map stood with its pad and deck missing for a second and a
// half and a white disc for the act's boss, and the shop with a blank slip where a card is removed for five.
it("the map and the shop come with his pad, his deck, who waits at the act's end, and the papers that burn", async () => {
  await initAssets(noir.content, async () => ({ style: "B", source: "test", real: Object.fromEntries(CATALOG.map((r) => r.key.replaceAll("/", ".")).map((k) => [k, `${k}.webp`])), standins: {} }), async () => null);
  const { store } = testStore();
  const run = { ...initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: [] }), day: 3 };
  store.load(saveSession(noir, { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } }));
  const s = { ...store.getSnapshot(), prologue: null, seam: null, cutscene: null, actCard: null, beatPanel: null, mode: "run" as const }, needs = (over: object) => needsOf(store, { ...s, ...over }).files().join(" ");
  const view = s.obs!.screen, called = needs({}), answered = { ...s.obs!, screen: { ...view, caller: undefined } };
  const map = needs({ obs: answered, hub: { ...s.hub, at: "map" }, ask: null }), shop = needs({ ask: "fence" });
  for (const page of [map, shop]) for (const thing of ["leaf", "block"]) expect(page).toContain(`/his/${thing}.webp`);
  const boss = view.view === "board" ? view.ahead!.people.boss.who!.enemy : "";
  expect(map).toMatch(new RegExp(`bust\\.${boss}|char\\.${boss}`));
  expect(shop).toContain("card.up_in_smoke");
  // Whoever waits for an answer that morning is met in the painting of his place, which was a blur for eleven seconds.
  const place = view.view === "board" ? view.caller!.at! : "";
  expect(called).toContain(place.replace("/", "."));
  // So stood whoever hears him out after a loss, for three seconds.
  expect(needs({ screen: "room9" })).toMatch(/panel\.room9\.(?:last_page|statement)/);
});
