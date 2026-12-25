// Buck's cards at the first switch (gift.tsx), on the page's own store: what a player is shown, and what a press does.

import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement, useSyncExternalStore } from "react";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { story } from "../../bible/story.ts";
import { take, winFight } from "../../test/helpers/chart-walk.ts";
import { BAR_LAYER } from "../chart.tsx";
import { HOW_W, giftLay } from "../gift.tsx";
import { leverAt } from "../near.ts";
import { giftOf } from "../way.tsx";
import { client } from "../index.tsx";
import { PHONE_GRID, TAP, inside, least, meets } from "../phone/rect.tsx";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Shape } from "../shape.tsx";
import { turn } from "../turn.tsx";
import { attr, boxAt, esc, redrawOver, tagsWith } from "./page-at.tsx";

/** The page's pace (going.ts `paceOf`), which is 0 where there is no window. */
const pace = vi.hoisted(() => ({ now: 0 }));
vi.mock("../going.ts", async (own) => ({ ...(await own<typeof import("../going.ts")>()), paceOf: () => pace.now }));

/** Where the mouse is (come.ts `mouseAt`), which hears nothing where there is no window as it is read. */
const mouse = vi.hoisted(() => ({ at: null as { x: number; y: number } | null }));
vi.mock("../come.ts", async (own) => ({ ...(await own<typeof import("../come.ts")>()), mouseAt: () => mouse.at }));

/** What Buck says in his scene, and what Clinker does before him. */
const SAID = (["ox", "stoker"] as const).map((by) => story.scenes.find((s) => s.key === "a1-switch")!.lines!.flatMap((l) => (l.by === by ? [l.text] : []))) as [string[], string[]];
const SAYS = story.scenes.find((s) => s.key === "a1-switch")!.lines!.at(-1)!.text;

/** A run at the first switch, its scene playing. */
function atSwitch(n = 5): Store<Shape> {
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 40 && (s.screen.screen !== "board" || s.run.map!.scenes === undefined); i++) s = s.screen.screen === "encounter" ? winFight(s).state : take(s, (observe(game, s).legal.find((l) => /^(skip|leave)/.test(l.key)) ?? observe(game, s).legal[0]!).key).state;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: s, seam: [] });
  store.settleNow();
  return store;
}
const model = (store: Store<Shape>) => store.getSnapshot().model;
const deck = (store: Store<Shape>): string[] => model(store).obs!.inner.run.deck.map((c) => String(c.card));
/** The controls the page draws for a key. */
const controls = (markup: string, key: string): number => tagsWith(markup, { "data-action-key": key }).length;

afterEach(() => {
  setInputKind("mouse", undefined);
  pace.now = 0;
  mouse.at = null;
});

describe("Buck's cards", () => {
  // Regression (a player's run on a phone, 2026-12-23): a tap on a word, to have it explained, took the card for good.
  it("say to a finger that a tap takes one and a hold explains", () => {
    const store = atSwitch();
    store.send({ kind: "local", msg: { t: "seam" } });
    const at = (kind: "mouse" | "touch"): string => (setInputKind(kind, undefined), redrawOver(store, { w: 844, h: 390 }, "phone"));
    expect(at("touch")).toContain("Tap to take, hold to read.");
    expect(at("mouse")).not.toContain("Tap to take");
  });

  // Regression (the look at the stops, 2026-12-23): the page stands under the opening's paintings, and he climbed in there
  // as the run began. Nobody saw him come: the last painting faded into a cab where all stood in its place.
  it("are set down, and he climbs in, when the opening is left and not under it, and are seen to: he is on his way when its painting is gone, and in by 400 ms", () => {
    const store = atSwitch();
    pace.now = 1;
    const moves = (intro: boolean) => {
      const snap = store.getSnapshot(), shell = { ...snap.shell, intro };
      const under = Object.create(store, { getSnapshot: { value: () => ({ ...snap, shell, model: { ...snap.model, shell } }) } }) as Store<Shape>;
      return [...redrawOver(under, { w: 1728, h: 934 }, "desk").matchAll(/animation:(lt-climbs-in|lt-set-down) (\d+)ms .*?\) (\d+)ms/g)].map((m) => ({ what: m[1], ends: Number(m[2]) + Number(m[3]) }));
    };
    expect(moves(true)).toEqual([]);
    const seen = moves(false);
    expect(seen.map((m) => m.what)).toEqual(["lt-climbs-in", "lt-set-down", "lt-set-down", "lt-set-down"]);
    for (const { what, ends } of seen) {
      expect(ends, what).toBeGreaterThan(turn("intro", "run:stop")!.ms);
      expect(ends, what).toBeLessThanOrEqual(400);
    }
    expect(seen[0]!.ends).toBeGreaterThanOrEqual(turn("intro", "run:stop")!.ms + 150);
  });

  // Regression (a first visit filmed, 2026-12-24): the opening's CONTINUE stands where the way past the cards comes, so the mouse
  // that had pressed it lay on that way, and all three stood dark, as what she leaves.
  it("stand in their own light under a mouse that has not moved since it left the opening, and dark once it comes to the way past them", async () => {
    for (const name of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(name, () => 0);
    const store = new Store<Shape>({ randomSeed: () => 5, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.newRun("regular", { seed: 5 });
    expect(store.getSnapshot().shell.intro).toBe(true);
    const box = boxAt({ w: 1728, h: 934 }, "desk"), its = store as unknown as Store<GameShape>;
    const Cab = () => {
      const m = useSyncExternalStore(its.subscribe, its.getSnapshot).model as never;
      return createElement(client.views.over!(m)!.view, { box, model: m, send: () => {} } as never);
    };
    const on = (x: number, y: number) => ((mouse.at = { x, y }), { pointerType: "mouse", pointerId: 1, isPrimary: true, clientX: x, clientY: y, timeStamp: performance.now() });
    on(300, 700);
    const page = await mounted(createElement(StoreContext.Provider, { value: its }, createElement(BoxContext.Provider, { value: box }, createElement(Cab))));
    const dark = (): boolean => page.of("div").some((d) => d["data-brought"] !== undefined && d["data-dropped"] !== undefined);
    await page.tells("pointermove", on(1560, 860));
    await page.after(() => store.closeIntro());
    const past = String(giftOf(model(store))!.leave);
    await page.point("data-action-key", past, on(1560, 860));
    expect(dark()).toBe(false);
    await page.moves("data-action-key", past, on(1530, 850));
    expect(dark()).toBe(true);
  });

  // Regression (a player's look, 2026-12-23): on a phone he said who he was in a picture the size of a stamp, beside the
  // cards. The cab is the whole page, he stands in it as tall as they do, and says who he is and what they are at once.
  // Regression (2026-12-22): the bible held Clinker's line for a new driver while no page of the game said it.
  it("lie in one picture with him and all he says, after Clinker's word to a new driver, on a desk and on a phone", () => {
    const said = story.scenes.find((s) => s.key === "a1-switch")!.lines!;
    expect(said.map((l) => l.by)).toEqual(["stoker", "ox", "ox"]);
    for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const) {
      const store = atSwitch();
      const markup = redrawOver(store, size, form);
      for (const l of said) expect(markup).toContain(esc(l.text));
      for (const c of giftOf(model(store))!.cards) expect(controls(markup, c.key)).toBe(1);
      for (const id of ["stoker", "ox"]) expect(tagsWith(markup, { "data-stood": id })).toHaveLength(1);
      expect(markup).toMatch(/Clinker: <\/span><span data-words="story"[^>]*>Keep the boiler hot/);
      expect(markup).toMatch(/Buck: <\/span><span data-words="story"[^>]*>I&#x27;m Buck/);
      expect(tagsWith(markup, { "data-control": "scene-continue" })).toHaveLength(0);
    }
    for (const size of PHONE_GRID) {
      const l = giftLay(boxAt(size), 3, ...SAID);
      expect(l.folk.ox.h).toBeGreaterThan(l.cards[0]!.h * 0.8);
    }
  });

  // Regression (the look at the stops, 2026-12-23): the bar stood dim over his cab, and DECK opened nothing there.
  it("leave the four of the corner open over the cab, each number on the page once", () => {
    for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const) {
      const store = atSwitch();
      const markup = redrawOver(store, size, form);
      expect(tagsWith(markup, { "data-region": "corner" })[0]).not.toContain("inert");
      for (const control of ["deck", "map", "rules", "settings"]) expect(tagsWith(markup, { "data-control": control }), control).toHaveLength(1);
      expect(tagsWith(markup, { "data-value-of": "deck" })).toHaveLength(1);
      // The page's own bar, dead under him, lies under the live one: only that one is on the bars' layer.
      const bars = tagsWith(markup, { "data-region": "run-bar" });
      expect(bars.map((b) => (attr(b, "style") ?? "").includes(`z-index:${BAR_LAYER}`))).toEqual([false, true]);
    }
  });

  it("are three whole cards in the last picture of his scene, each its own control, and none before it", () => {
    for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const) {
      const store = atSwitch();
      const gift = giftOf(model(store))!;
      expect(gift.cards).toHaveLength(3);
      for (let i = 0; i < 9; i++) {
        const markup = redrawOver(store, size, form);
        const last = markup.includes(esc(SAYS));
        for (const c of gift.cards) {
          expect(controls(markup, c.key)).toBe(last ? 1 : 0);
          if (last) expect(tagsWith(markup, { "data-card": game.content.cards[c.kind as keyof typeof game.content.cards]!.name })).toHaveLength(1);
        }
        expect(controls(markup, gift.leave!)).toBe(last ? 1 : 0);
        if (last) break;
        expect(i).toBeLessThan(8);
        store.send({ kind: "local", msg: { t: "seam" } });
      }
    }
  });

  it("put the one pressed in the deck and no other, or none when they are left, and the run goes on", () => {
    for (const n of [0, 1, 2, null]) {
      const store = atSwitch();
      const gift = giftOf(model(store))!;
      const before = deck(store);
      expect(store.press(n === null ? gift.leave! : gift.cards[n]!.key)).toBeNull();
      store.settleNow();
      expect(deck(store)).toEqual(n === null ? before : [...before, gift.cards[n]!.kind]);
      expect(client.views.over(model(store))).toBeNull();
      expect(giftOf(model(store))).toBeNull();
      expect(store.getSnapshot().legal.length).toBeGreaterThan(0);
    }
  });

  it("stand whole on the cab's floor at every size, with what he says and the way past them clear of them", () => {
    const desks = ([[1024, 768], [1280, 720], [1366, 768], [1440, 900], [1728, 934], [1920, 1080], [2560, 1080]] as const).map(([w, h]) => {
      const b = boxFor({ w, h }, "desk", true);
      if (!b.ok) throw new Error("no box");
      return b.box;
    });
    for (const box of [...desks, ...PHONE_GRID.map((size) => boxAt(size))]) {
      const l = giftLay(box, 3, ...SAID);
      const where = `${box.form ?? "desk"} ${box.size.w}x${box.size.h}`;
      const parts = [...l.cards, l.says, l.first!, leverAt(box).r, ...(box.form === "phone" ? [{ x: l.how.x, y: l.how.y, w: HOW_W, h: 15 }] : [])];
      for (const [i, p] of parts.entries()) {
        expect(inside(p, box.size), `${i} at ${where}`).toBe(true);
        expect(p.y, `${i} at ${where}`).toBeGreaterThanOrEqual(l.top);
        for (const q of parts.slice(i + 1)) expect(meets(p, q), `${i} at ${where}`).toBe(false);
      }
      expect(l.cards[0]!.w, where).toBeGreaterThanOrEqual(box.form === "phone" ? 130 : 170);
      // Whoever speaks is seen: no card lies over his face.
      const face = { x: l.folk.ox.x + 0.07 * l.folk.ox.w, y: l.folk.ox.y, w: 0.3 * l.folk.ox.w, h: 0.45 * l.folk.ox.h };
      const { stoker } = l.folk;
      const his = { x: stoker!.x + 0.1 * stoker!.w, y: stoker!.y, w: 0.6 * stoker!.w, h: 0.4 * stoker!.h };
      expect(stoker!.y, where).toBeGreaterThanOrEqual(l.top);
      for (const c of l.cards) for (const f of [face, his]) expect(meets(c, f), where).toBe(false);
    }
  });
});
