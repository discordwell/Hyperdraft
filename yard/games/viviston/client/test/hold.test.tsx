// The page after a fight, as it is and as it was: both open on a run that an older build saved there, and both offer all that the rules offer.
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts

import { readFileSync } from "node:fs";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { ENVELOPE_VERSION, namespaceOf } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Model, Shape } from "../engine.ts";
import { engine } from "../engine.ts";
import { HandsPage } from "../hold.tsx";
import { HeldPage } from "../../look/hold.tsx";
import { fresh, letGo, update } from "../local.ts";
import { WrecksPage } from "../pages.tsx";
import type { Props } from "../parts.tsx";
import { profiles } from "../streak.ts";
import { skins } from "../theme.ts";
import type { RunState } from "../../rules/types.ts";

// Her body wants a browser, and neither page needs it to say what can be done.
vi.mock("../ship.ts", async () => ({ KINDS: (await import("../../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));

// Nor the layers behind the page, which are the window's own.
vi.mock("../her-layer.tsx", async (own) => ({ ...(await own<object>()), Her: () => null, Tendon: () => null, her: () => null, placeOf: () => null, useTouch: () => undefined }));
vi.mock("../water.tsx", () => ({ Water: () => null }));

const old = JSON.parse(readFileSync(new URL("../../test/fixtures/saves-493ad4aca.json", import.meta.url), "utf8")) as { readonly hash: string; readonly saves: Readonly<Record<string, RunState>> };
const game = {
  id: "viviston", ns: namespaceOf("viviston"), engine, skin: skins, words: {}, forms: ["desk", "phone"], hooks: null,
  slice: { init: () => fresh, model: (i: Parameters<GameClient<Shape>["slice"]["model"]>[0]): Model => ({ obs: i.obs, newest: i.obs, purse: { blood: 1, bloodMax: 1, containers: 0, lights: 0, day: 1 }, legal: new Set(i.legal.map((l) => l.key)), local: i.local, shell: i.shell, profile: i.profile }), update, onStep: (_: unknown, local: unknown) => local, cancel: letGo },
  cues: { panels: () => [], beats: () => [] },
  views: { route: () => ({ view: "run" }), over: () => null },
} as unknown as GameClient<Shape>;

/** The run that lay in the slot, taken up again. */
function opened() {
  const storage = memoryStore(), clock = new ManualClock();
  writeSlot<Shape>(storage, { v: ENVELOPE_VERSION, game: game.ns, schema: engine.schema, contentHash: old.hash, variant: null, state: old.saves["3 ask wrecks"], profile: profiles.fresh, kept: null, rec: null, undo: null } as Parameters<typeof writeSlot<Shape>>[1]);
  const store = new Store<Shape>({ game, clock, storage, strict: true, randomSeed: () => 7, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  expect(store.continueRun()).toBe(true);
  const model = () => store.getSnapshot().model;
  /** The page's own offers, and the other wrecks that can be brought up. */
  const drawn = (Of: ComponentType<Props>, form: "desk" | "phone", w: number, h: number): { readonly keys: readonly string[]; readonly others: number } => {
    const r = boxFor({ w, h }, form, true);
    if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
    const html = renderToStaticMarkup(<StoreContext.Provider value={store as unknown as Store<GameShape>}><Of box={r.box} model={model()} send={(m) => store.send(m)} /></StoreContext.Provider>);
    return { keys: [...html.matchAll(/data-action-key="([^"]+)"/g)].map((m) => m[1] as string).filter((k) => model().legal.has(k as never)), others: [...html.matchAll(/data-control="wreck-\d+"/g)].length };
  };
  const act = (key: string): void => { expect(store.send({ kind: "act", key: key as never })).toBeNull(); clock.advance(1000); };
  return { model, drawn, act };
}
const wreckOf = (key: string): string | undefined => key.split(":")[1];

describe.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("after a fight, on the %s", (form, w, h) => {
  it("cards in a row offer everything at once", () => {
    const { model, drawn } = opened();
    expect([...drawn(WrecksPage, form, w, h).keys].sort()).toEqual([...model().legal].sort());
  });

  it.each([["as they are", HandsPage], ["in the new look", HeldPage]] as const)("her hands, %s, offer all of one wreck, and the next when that is dealt with", (_, Hands) => {
    const { model, drawn, act } = opened();
    for (let wrecks = new Set([...model().legal].map(wreckOf)).size; wrecks > 0; wrecks--) {
      const legal = [...model().legal], { keys, others } = drawn(Hands, form, w, h), up = wreckOf(keys[0] as string);
      expect([...keys].sort()).toEqual(legal.filter((k) => wreckOf(k) === up).sort());
      expect(others).toBe(wrecks - 1);
      act(`eat:${up}`);
    }
    const page = model().obs?.page;
    expect(page !== undefined && "ask" in page && page.ask === "wrecks").toBe(false);
  });
});
