// Past videos and the Site's book (the G2 history unit, 2026-12-17; screens.json "Run history and compendium"): what a
// device keeps across runs, as the slice moves it on with each step and as a later page reads it back; and the two
// drawers that draw it, with no stop or path attribute on a past plan (screen.map-shows-ahead reads those as the act's
// map ahead). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/history.test.tsx
import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { engine } from "../engine.tsx";
import { deskPlanGeometry } from "../plan-lies.ts";
import { Book, NO_HISTORY, PastPlan, historyOf, keepPlan, readHistory, readPlans, writeHistory } from "../history.tsx";
import client from "../index.tsx";
import { slice } from "../slice.tsx";
import type { BeastObs, History, KeptPlan, Shape } from "../shape.tsx";
import { VIDEOS_KEPT } from "../shape.tsx";
import { game } from "../../content/index.ts";
import { finished } from "./scripted.ts";

/** The observation a finished run ended on. */
const lostObs = (): BeastObs => engine.observe(finished("lost"));

/** A store on `storage`, the shell's own, its replays instant. */
function storeOn(storage: ReturnType<typeof memoryStore> | null): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return store;
}

/** A drawer's markup on the title, over a device holding `history`, with `video` open where given. */
function drawn(view: ComponentType<ViewProps<Shape>>, history: History, video: number | null = null, size = { w: 1024, h: 768 }): string {
  const store = storeOn(null);
  store.toTitle();
  store.send({ kind: "local", msg: { t: "history", history } });
  if (video !== null) store.send({ kind: "local", msg: { t: "video", n: video } });
  const b = boxFor(size);
  if (!b.ok) throw new Error(`no box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(view, { box: b.box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) })));
}

/** The page contract's attributes the map's checks read as the act's map ahead (page.ts ATTR). */
const MAP_AHEAD = /data-(stop|stop-kind|stop-been|path|path-shut|stop-lifted|stop-mark|mark-of|mark-n)=/;

describe("a run's end", () => {
  it("is kept on the device by the slice, as the run is played, and read back on another page", () => {
    const storage = memoryStore();
    const store = storeOn(storage);
    store.newRun("regular", { seed: 7 });
    store.closeIntro();
    // A browser's first run opens the lesson over it, a fight of its own that no video is made of; the run waits under it.
    store.endCoached();
    expect(store.sessionMode()).toBe("run");
    // The run's first fight begins as the lesson ends, and no press is taken until it has.
    store.settleNow();
    for (let i = 0; i < 60 && store.obs()?.screen.view !== "over"; i++) {
      expect(store.press("endTurn:press")).toBeNull();
      store.settleNow();
    }
    expect(store.obs()?.screen.view).toBe("over");
    const kept = [...storage.data.entries()].find(([k]) => k.endsWith("device"));
    expect(kept).toBeDefined();
    const h = readHistory(JSON.parse(kept![1]));
    expect(h.videos.map((v) => [v.n, v.result, v.difficulty])).toEqual([[1, "lost", "regular"]]);
    expect(h.videos[0]!.plans.map((p) => p.act)).toEqual([1]);
    // Another page on this device, at the title: the history is read in.
    const next = storeOn(storage);
    next.toTitle();
    expect(next.getSnapshot().model.history).toEqual(h);
  });
});

describe("what a device stored", () => {
  const good = (): History => historyOf([finished("lost"), finished("won")]);

  it("reads as none where it is not a history", () => {
    for (const raw of [null, undefined, 3, "videos", [], { videos: "x", book: 2 }]) expect(readHistory(raw)).toBe(NO_HISTORY);
  });

  // Regressions (the G2 verifier's breaks read-uncapped and read-any-been, 2026-12-17): a stored history read with every
  // video it held, and a stored stop with any `been`, passed every test and check.
  it("reads at most the videos a device keeps, the newest, and drops a plan whose stop was neither taken nor passed", () => {
    const h = good();
    const raw = JSON.parse(JSON.stringify(writeHistory(h))) as { videos: { n: number; plans: { map: { stops: Record<string, unknown>[] } }[] }[]; book: unknown[] };
    const many = Array.from({ length: VIDEOS_KEPT + 3 }, (_, i) => ({ ...structuredClone(raw.videos[0]!), n: i + 1 }));
    const read = readHistory({ ...raw, videos: many });
    expect(read.videos.map((v) => v.n)).toEqual(many.slice(-VIDEOS_KEPT).map((v) => v.n));
    const odd = structuredClone(raw.videos[0]!);
    odd.plans[0]!.map.stops[0]!["been"] = "skipped";
    expect(readHistory({ ...raw, videos: [odd] })).toEqual(readHistory({ ...raw, videos: [] }));
    expect(readPlans([{ act: 1, map: odd.plans[0]!.map }])).toEqual([]);
  });
});

describe("the drawers", () => {
  const h = (): History => {
    const lost = finished("lost");
    const plan2: KeptPlan = { ...keepPlan(engine.observe(lost))!, act: 2 };
    return historyOf([lost, { state: finished("won"), plans: [keepPlan(engine.observe(lost))!, plan2] }]);
  };

  it("draw a past plan with his chalk down every corridor he walked, a tally on every door he shut, his arrow by a hard room walked past", () => {
    const p1 = keepPlan(lostObs())!;
    // A route walked up the plan past the last hard room's row, every room below it walked past, the hard rooms among them
    // leaving something.
    const hardTop = Math.max(...p1.map.stops.filter((s) => s.kind === "hard").map((s) => s.row ?? 0));
    const route = [p1.map.at!];
    while ((p1.map.stops.find((s) => s.id === route.at(-1))!.row ?? 0) <= hardTop) route.push(p1.map.paths.filter(([a]) => a === route.at(-1)).map(([, b]) => b)[0]!);
    const top = Math.max(...route.map((id) => p1.map.stops.find((s) => s.id === id)!.row ?? 0));
    const stops = p1.map.stops.map((s) => (route.includes(s.id) ? { ...s, been: "taken" as const } : (s.row ?? 0) <= top ? { ...s, been: "passed" as const, ...(s.kind === "hard" ? { left: { says: "Walked past." } } : {}) } : s));
    const plan: KeptPlan = { act: 1, map: { ...p1.map, at: route.at(-1)!, stops } };
    const store = storeOn(null);
    store.toTitle();
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PastPlan, { plan, result: "lost", last: true, geometry: deskPlanGeometry(12, { w: 1300, h: 700 }, { side: 4 }) })));
    const walked = plan.map.paths.filter(([a, b]) => route.includes(a) && route.includes(b)).map(([a, b]) => `${a}>${b}`);
    expect([...html.matchAll(/data-past-walked="([^"]+)"/g)].map((m) => m[1]!.replaceAll("&gt;", ">")).sort()).toEqual([...walked].sort());
    // Every room of the route but the one the video ends in has his tally on its door.
    expect([...html.matchAll(/data-past-door="([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(route.slice(0, -1).sort());
    const left = stops.filter((s) => s.left !== undefined).map((s) => s.id);
    // Regression (the G2 verifier's break past-left-gone, 2026-12-17): no hard room was walked past on this route, so the
    // arrow went undrawn with every test passing. The route leaves at least one.
    expect(left.length).toBeGreaterThan(0);
    expect([...html.matchAll(/data-past-left="([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(left.sort());
    expect(html).toMatch(/data-tip-line="[^"]*The video ends here\."/);
    expect(html).not.toMatch(MAP_AHEAD);
  });

  it("draw a kind an older build kept and this one has no thing for as nothing", () => {
    const html = drawn(Book, { videos: [], book: ["beast_moth", "beast_gone"] });
    expect([...html.matchAll(/data-book-page="([^"]+)"/g)].map((m) => m[1])).toEqual(["beast_moth"]);
  });
});
