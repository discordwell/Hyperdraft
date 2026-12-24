// The oyster is open on the page of an oyster and on no other. The relic of a hard fight had it too: it lay over the
// page's head and over the way on (2026-12-23, a stranger's fourth fight).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { storageKey } from "../../../../packages/shell/src/game.ts";
import { type Form, boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";

// Nothing is painted here: a beast without a picture is drawn as its outline, on a canvas.
vi.mock(import("../stage/outline.ts"), async (real) => ({ ...(await real()), standIn: () => ({ canvas: { toDataURL: () => "outline" }, w: 1, h: 1 }) as never }));

/** The page of the relics a stop of this kind leaves. */
function spoils(form: Form, size: { readonly w: number; readonly h: number }, kind: string, choice: string, options: readonly string[]): string {
  const storage = memoryStore();
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.newRun("regular", { seed: 3, intro: false });
  const { state } = JSON.parse(storage.getItem(storageKey(client.ns, "save"))!) as { readonly state: Parameters<typeof store.loadFixture>[0] };
  const map = state.run.map!, at = map.stops.find((s) => s.kind === kind)!.id;
  store.loadFixture({ ...state, run: { ...state.run, map: { ...map, at } }, screen: { screen: "reward", queue: [{ choice, options }], later: [], followUps: [], bossClosed: false } } as never);
  const box = boxFor(size, form, client.fillsWindow);
  if (!box.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box })));
}

describe.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("the relics a stop leaves: %s, %i x %i", (form, w, h) => {
  it("lie in the oyster at an oyster", () => {
    expect(spoils(form, { w, h }, "chest", "prizeRelic", ["sinkers", "steel", "aniseed"])).toContain("chest-1");
  });
  it.each([["hard", "eliteRelic", ["sinkers"]], ["last", "bossRelic", ["sinkers", "steel", "aniseed"]]])("and nowhere else: %s", (kind, choice, options) => {
    const page = spoils(form, { w, h }, kind, choice, options);
    expect(page).toContain("Lead Sinkers");
    expect(page).not.toContain("chest-");
  });
});

// With "Your cards cost nothing" beside it, a card of 2 was offered at 2 (seen on a phone, 2026-12-23).
it("with Everything Must Go a card costs nothing on every page she sees one", () => {
  const costs = (relics: readonly string[]): readonly (number | null)[] => {
    const storage = memoryStore(), store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
    store.newRun("regular", { seed: 3, intro: false });
    const { state } = JSON.parse(storage.getItem(storageKey(client.ns, "save"))!) as { readonly state: Parameters<typeof store.loadFixture>[0] };
    store.loadFixture({ ...state, run: { ...state.run, relics }, screen: { screen: "reward", queue: [{ choice: "card", options: ["crusher", "brace", "bigger"].map((card) => ({ card, tier: 0 })) }], later: [], followUps: [], bossClosed: false } } as never);
    const { run, screen } = store.getSnapshot().model.obs!;
    return [...(screen.view === "reward" && screen.choice.choice === "card" ? screen.choice.options : []), ...run.deck].map((c) => c.cost);
  };
  expect(costs([]).slice(0, 3)).toEqual([2, 2, 2]);
  expect(new Set(costs(["fare"]))).toEqual(new Set([0]));
});
