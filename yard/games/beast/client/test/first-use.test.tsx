// What a fight has nothing to say of on its first turn comes with its first use and stays (client/first-use.ts), and the
// desk's bar says nothing of the plan while he fights (dress.tsx `withoutRoute`). As asked, 2026-12-23.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/first-use.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Come, InUse } from "../first-use.ts";
import { comeBy } from "../first-use.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { ZONE } from "../shape.tsx";
import { script } from "./scripted.ts";

const NONE: InUse = { discard: 0, played: 0, exhausted: 0, undo: 0 };
const has = (c: Come): string[] => [...c.has].sort();

describe("what comes with its first use", () => {
  it("is not there on a fight's first turn, comes when it is used, and stays when it holds nothing again", () => {
    let c = comeBy(null, "1:hall", 1, NONE);
    expect(has(c)).toEqual([]);
    c = comeBy(c, "1:hall", 1, { ...NONE, played: 1, undo: 1 });
    expect(has(c)).toEqual(["played", "undo"]);
    c = comeBy(c, "1:hall", 1, NONE);
    expect(has(c)).toEqual(["played", "undo"]);
    c = comeBy(c, "1:hall", 2, { ...NONE, discard: 5 });
    expect(has(c)).toEqual(["discard", "played", "undo"]);
  });

  it("starts afresh in the next fight and in another run", () => {
    const c = comeBy(null, "1:hall", 1, { discard: 1, played: 1, exhausted: 1, undo: 1 });
    expect(has(comeBy(c, "1:laundry", 1, NONE))).toEqual([]);
    expect(has(comeBy(c, "2:hall", 1, NONE))).toEqual([]);
  });

  it("is there from the start in a fight read back past its first turn, but for a pile no card was used up to", () => {
    expect(has(comeBy(null, "1:hall", 2, NONE))).toEqual(["discard", "played", "undo"]);
    expect(has(comeBy(null, "1:hall", 2, { ...NONE, exhausted: 1 }))).toEqual(["discard", "exhausted", "played", "undo"]);
  });
});

const frames = script(null).frames;

/** The frame of this name, or the plan's page between two fights. */
const saved = (id: string) => frames.find((f) => (id === "plan" ? /^run-(?!in$)/.test(f.id) : f.id === id))!.save;

function opened(id: string): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(saved(id) as never);
  store.settleNow();
  return store;
}

function page(store: Store<Shape>, w: number, h: number, form: "desk" | "phone"): string {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(BoxContext.Provider, { value: b.box }, createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box }))));
}

/** The first tag that carries this attribute, its place in the page and whether it is seen. */
function stands(markup: string, attribute: string): { readonly seen: boolean; readonly place: string } | null {
  const tag = [...markup.matchAll(/<[a-z][^>]*>/g)].map((x) => x[0]).find((t) => t.includes(attribute));
  if (tag === undefined) return null;
  return { seen: !tag.includes("visibility:hidden"), place: ["left", "top", "width", "height"].map((k) => new RegExp(`[;"]${k}:[^;"]*`).exec(tag)?.[0].slice(1)).join() };
}

const UNDO = 'data-control="undo"';
const zone = (z: string): string => `data-zone="${z}"`;

describe("the fight's page on its first turn", () => {
  it("draws the draw pile alone on the desk, and each other in its own place once it has come", () => {
    const store = opened("fight");
    const first = page(store, 1440, 900, "desk");
    expect(stands(first, zone(ZONE.draw))!.seen).toBe(true);
    for (const x of [zone(ZONE.discard), zone(ZONE.played), zone(ZONE.exhausted), UNDO]) expect(stands(first, x)!.seen, x).toBe(false);

    const free = (store.getSnapshot().model as { readonly legal: readonly { readonly key: string; readonly action: { readonly t: string } }[] }).legal.find((l) => l.action.t === "play")!;
    store.send({ kind: "act", key: free.key as never });
    store.settleNow();
    const then = page(store, 1440, 900, "desk");
    expect(stands(then, zone(ZONE.played))!.seen).toBe(true);
    expect(stands(then, UNDO)!.seen).toBe(store.getSnapshot().shell.undoDepth > 0);
    for (const x of [zone(ZONE.discard), zone(ZONE.played), zone(ZONE.exhausted), UNDO]) expect(stands(then, x)!.place, x).toBe(stands(first, x)!.place);
  });

  it("draws no empty place for the cards to play in a deal that counts them, whose number is said over it", () => {
    const first = page(opened("fight-deal"), 1440, 900, "desk");
    expect(first).toContain("data-play-left");
    expect(stands(first, zone(ZONE.played))!.seen).toBe(false);
  });

  it("draws neither its one pile of cards gone by nor UNDO on a phone, and the pile once a card is out", () => {
    const store = opened("fight");
    const first = page(store, 844, 390, "phone");
    expect(stands(first, zone(ZONE.draw))!.seen).toBe(true);
    for (const x of [zone(ZONE.discard), UNDO]) expect(stands(first, x)!.seen, x).toBe(false);
    const free = (store.getSnapshot().model as { readonly legal: readonly { readonly key: string; readonly action: { readonly t: string } }[] }).legal.find((l) => l.action.t === "play")!;
    store.send({ kind: "act", key: free.key as never });
    store.settleNow();
    expect(stands(page(store, 844, 390, "phone"), zone(ZONE.discard))!.seen).toBe(true);
  });
});

describe("the Route line", () => {
  it("is on the desk's bar between fights and not in one, and the bar is as high in both", () => {
    const bar = (id: string): { readonly route: boolean; readonly high: string | undefined } => {
      const markup = page(opened(id), 1440, 900, "desk");
      return { route: markup.includes('data-dress="progress"'), high: /data-region="run-bar"[^>]*?[;"]height:([^;"]+)/.exec(markup)?.[1] };
    };
    const fight = bar("fight"), plan = bar("plan");
    expect([fight.route, plan.route]).toEqual([false, true]);
    expect(fight.high).toBe(plan.high);
  });
});
