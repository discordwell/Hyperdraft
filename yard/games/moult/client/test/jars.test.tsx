// Her jars are in sight and can be pressed on every page. Where they stood right of the hand, the hand took their places
// for its own width, scrolled, and cut all of them off (2026-12-23).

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
import { favors } from "../../content/potions.ts";
import client from "../index.tsx";

// Nothing is painted here: a beast without a picture is drawn as its outline, on a canvas.
vi.mock(import("../stage/outline.ts"), async (real) => ({ ...(await real()), standIn: () => ({ canvas: { toDataURL: () => "outline" }, w: 1, h: 1 }) as never }));

/** A new run's first fight, with these jars on her. */
function fight(form: Form, size: { readonly w: number; readonly h: number }, jars: readonly string[]): string {
  const storage = memoryStore(), clock = new ManualClock();
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  store.newRun("regular", { seed: 3, intro: false });
  const { state } = JSON.parse(storage.getItem(storageKey(client.ns, "save"))!) as { readonly state: Parameters<typeof store.loadFixture>[0] };
  store.loadFixture({ ...state, run: { ...state.run, favors: jars as unknown as NonNullable<typeof state.run.favors> } });
  for (let i = 0; i < 20 && store.getSnapshot().obs?.screen.view !== "encounter"; i++) {
    store.send({ kind: "act", key: store.getSnapshot().legal[0]!.key });
    clock.advance(5000);
  }
  const at = boxFor(size, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: at.box })));
}

describe("the jars in a fight", () => {
  it.each([["desk", 1728, 934], ["desk", 1280, 720], ["phone", 844, 390]] as const)("stand whole in the hand's row: %s, %i x %i", (form, w, h) => {
    const page = fight(form, { w, h }, favors.slice(0, 3).map((f) => f.id));
    const row = /data-zone="hand"[^>]*? style="([^"]*)"/.exec(page)?.[1] ?? "no hand";
    expect(page.match(/data-jar=/g)).toHaveLength(3);
    expect(row).toContain("width");
    expect(row).not.toContain("overflow-x:auto");
  });
});
