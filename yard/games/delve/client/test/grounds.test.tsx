// What stands behind the next pages is painted while the page before them still stands (skin/grounds.ts; 2026-12-23, as
// asked: "the picture never stops for longer than a blink that nobody sees", "Nothing may look other than now, not by one
// pixel"): each painting made beside the page is the one the page would have painted, and it is of the place she comes to.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DesignBox, GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import { LESSON_STEPS, lessonStart } from "../../content/lesson.ts";
import { COURSE } from "../../mechanics/types.ts";
import client from "../index.tsx";
import { aheadOf, behindOn, firstAhead } from "../offered.tsx";
import { engine, pagesNext } from "../engine.tsx";
import { overBelt, phoneRoom } from "../frame/room.ts";
import type { Hour } from "../plan.ts";
import type { DelveState, Place, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { aliveIn } from "../skin/alive.ts";
import { groundCells, groundKey, packed, paintGround, unpacked } from "../skin/ground.ts";
import { PLACES } from "../skin/places/index.ts";
import { behindOf } from "../skin/stage.ts";
import { gardenBehind } from "../skin/theatre.tsx";
import type { Raster } from "../skin/voxels.ts";
import type { Stop } from "../skin/wayside.ts";
import { sceneOf } from "../table.tsx";
import { script } from "./scripted.ts";

const seen = vi.hoisted(() => ({ page: { w: 0, h: 0 }, behind: [] as string[], painted: [] as string[] }));
vi.mock("../skin/theatre.tsx", async (real) => {
  const was = await real<typeof import("../skin/theatre.tsx")>();
  const says = <P,>(key: (p: P) => string) => (p: P) => (seen.behind.push(key(p)), null);
  return {
    ...was,
    RoadsideStall: says((p: Parameters<typeof was.RoadsideStall>[0]) => was.stallBehind(p.place, p.cart, seen.page)),
    Bunkhouse: says((p: Parameters<typeof was.Bunkhouse>[0]) => was.bunkBehind(p.place, p.rooms, p.out ?? [], seen.page)),
    Wayside: says((p: Parameters<typeof was.Wayside>[0]) => was.stopBehind(p.stop, p.place, p.rooms, p.out, seen.page)),
  };
});

/** All of a painting that is seen: its cells, and what lives in it over eight seconds. */
const looks = (r: Raster) => ({ w: r.w, h: r.h, cells: r.pixels.join(), lives: Array.from({ length: 96 }, (_, step) => aliveIn(r).at(step * 3).map((o) => [o.x, o.y, o.r.w, o.r.pixels.join()].join(":")).join(";")) });

describe("a painting made beside the page", () => {
  const LIT = ["lit", "lit", "lit"] as const, ACTS: readonly Place[] = ["fell", "salt", "hall"];
  const FELL: readonly Hour[] = [{ gone: 0.2, round: "meadow" }, { gone: 1, round: "tor" }, { gone: 0.8, round: "ice" }, { gone: 0.5, round: "tunnel" }, { gone: 0.5, round: "ring" }, ...[1, 2, 5].map((deep): Hour => ({ gone: deep / 9, round: "cave", deep, fight: "a1_rock" as never }))];
  const fights = (w: number, h: number): readonly string[] => [
    ...FELL.map((hour) => groundKey("fight", "fell", w, h, hour.round === "meadow", { burning: 3 }, hour)),
    ...Object.keys(PLACES).map((fight, i) => groundKey("fight", i % 2 === 0 ? "salt" : "hall", w, h, false, { burning: 3, ...(i % 3 === 0 ? { hole: true as const } : {}), ...(i % 4 === 1 ? { reach: 96, most: 10 } : {}) }, { gone: 0, round: "place", fight: fight as never })),
  ];
  const cart = { from: 40, to: 180, shelves: [120, 70], board: 5, roof: 158, hem: 140, ground: 22, free: [60, 200] as const };
  const pages = ACTS.flatMap((place) => [
    groundKey("brink", place, 247, 60),
    groundKey("stall", place, 311, 168, cart),
    groundKey("bunk", place, 311, 168, { left: 70, pitch: 56, foot: 30 }, ["lit", "out", "up"], false),
    groundKey("bunk", place, 311, 168, { left: 70, pitch: 56, foot: 30 }, LIT, true),
    ...(["bench", "tinker", "cottage", "melt", "camp"] as const satisfies readonly Stop[]).map((stop) => groundKey("stop", stop, place, 311, 168, { left: 70, pitch: 60, foot: 34 }, LIT, null, "well")),
  ]);

  it.each([["a desk's fights", fights(247, 87)], ["a phone's fights", fights(422, 98)], ["the pages", pages]])("is the one the page would have painted, cell for cell, and lives as that does: %s", (_, keys) => {
    for (const key of keys) {
      const cells = structuredClone(groundCells(key)), size = { w: 300, h: 100 };
      expect(looks(unpacked(cells)), key).toEqual(looks(paintGround(key)));
      expect(unpacked(cells).svg(size) === paintGround(key).svg(size), key).toBe(true);
    }
  }, 120_000);
});

const box = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(b.reason);
  return b.box;
};
const BOXES = [box(1728, 934, "desk"), box(1280, 720, "desk"), box(844, 390, "phone"), box(667, 375, "phone")];
const save = (id: string): DelveState => structuredClone(script(null).frames.find((f) => f.id === id)!.save as DelveState);
function opened(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

describe("what is painted while the map stands", () => {
  const s = save("run-elite"), map = s.inner.run.map!;
  const next = map.stops.filter((x) => (map.at === null ? x.row === 0 : map.stops.find((y) => y.id === map.at)!.to.includes(x.id)));
  /** The run with every stop that is open from here one of a kind, and each other event behind her where `event` is one. */
  const all = (kind: string, event: string | null): DelveState => {
    const met = event === null ? [] : EVENTS.filter((e) => e.id !== event).map((e) => ({ act: 0, stop: "", event: e.id, on: true }));
    const mech = { ...s.inner.run.mech, [COURSE]: { ...(s.inner.run.mech?.[COURSE] as object | undefined), met } } as NonNullable<typeof s.inner.run.mech>;
    return { ...s, inner: { ...s.inner, run: { ...s.inner.run, mech, map: { ...map, stops: map.stops.map((x) => (next.includes(x) ? { ...x, kind: kind as typeof x.kind } : x)) } } } };
  };
  const kinds = Object.entries(game.content.map!.kinds).flatMap(([kind, { does }]): (readonly [string, string | null])[] => (does.does === "event" ? EVENTS.filter((e) => e.acts.includes(s.inner.run.act as 1)).map((e) => [kind, e.id] as const) : [[kind, null]]));

  it("is what stands behind each stop as she comes to it, of whatever kind, on a desk and on a phone", () => {
    const came = new Set<string>();
    for (const [kind, event] of kinds)
      for (const b of BOXES) {
        const from = opened(all(kind, event)), m = from.getSnapshot().model, ways = pagesNext(m.obs!);
        expect(ways.length, kind).toBe(next.length);
        const ahead = behindOn(m, ways[0]!.page()!, b), to = opened(all(kind, event));
        const way = to.obs()!.legal.find((l) => l.action.t === "inner" && l.action.action.t === "travel")!;
        expect(to.press(way.key), kind).toBeNull();
        to.settleNow();
        const after = to.getSnapshot().model, scene = sceneOf(after, b);
        seen.behind.length = 0;
        const page: Size = overBelt(b.size, b.form === "phone" ? "phone" : "desk");
        seen.page = after.obs!.inner.screen.view === "fence" && b.form === "phone" ? { w: page.w, h: phoneRoom(b.size).h } : page;
        const shows = renderToStaticMarkup(createElement(StoreContext.Provider, { value: to as unknown as Store<GameShape> }, createElement(Page, { box: b })));
        expect(ahead, `${kind} ${event}, ${b.form} ${b.size.w}`).toEqual(scene === null ? seen.behind.slice(0, 1) : [behindOf(scene), ...ahead.slice(1)]);
        // The ground under a fight's stage is the page's own drawing of the same painting.
        if (scene !== null) expect(shows.includes(paintGround(ahead[1]!).paths()), kind).toBe(true);
        // The press that takes a way looked behind gets the very page it would have got.
        expect(from.press(way.key), kind).toBeNull();
        from.settleNow();
        expect(JSON.stringify(from.obs()), kind).toBe(JSON.stringify(after.obs));
        for (const key of ahead) came.add((JSON.parse(key) as [string])[0]);
      }
    expect([...came].sort()).toEqual(["brink", "bunk", "fight", "stall", "stop"]);
  });
});

describe("what is painted while a reward stands", () => {
  it("is the next fight's place, where the choice there leads straight to it, whichever card she takes", () => {
    for (const b of BOXES) {
      const store = opened(save(FRAME.rewardActEnd)), m = store.getSnapshot().model, ahead = [...aheadOf(m, b)].flatMap((x) => (x !== null && "behind" in x ? x.behind : []));
      expect(store.press(store.obs()!.legal.find((l) => l.key.startsWith("takeCard"))!.key)).toBeNull();
      store.settleNow();
      const after = store.getSnapshot().model;
      expect(ahead.map((key) => (JSON.parse(key) as [string])[0])).toEqual(["fight", "brink"]);
      expect(ahead).toEqual(behindOn(after, after.obs!, b));
    }
  });
});

describe("what is painted while the title stands", () => {
  it("is the garden a run begins in, and the one place all the lesson's boards lie in", () => {
    const m = opened(save("run-elite")).getSnapshot().model;
    for (const b of BOXES) {
      const [garden, ...lesson] = [...firstAhead(m, b)].flatMap((x) => x?.behind ?? []);
      expect(garden).toBe(gardenBehind(overBelt(b.size, b.form === "phone" ? "phone" : "desk")));
      for (const step of LESSON_STEPS) expect(behindOn(m, engine.observe(engine.starts![lessonStart(step)]!(7)), b), `${step}, ${b.form} ${b.size.w}`).toEqual(lesson);
    }
  });
});

describe("the paintings kept", () => {
  /** What the worker was asked for, and its answer. */
  const asked: { readonly key: string }[] = [];
  let answers = (_: unknown) => {};
  beforeEach(() => {
    vi.resetModules();
    asked.length = seen.painted.length = 0;
    vi.stubGlobal("document", {});
    vi.stubGlobal("OffscreenCanvas", class {});
    vi.stubGlobal("Worker", class {
      set onmessage(on: (e: { data: unknown }) => void) { answers = (data) => on({ data }); }
      postMessage(ask: { readonly key: string }) { asked.push(ask); }
      terminate() {}
    });
    vi.doMock("../skin/ground.ts", async (real) => {
      const was = await real<typeof import("../skin/ground.ts")>();
      return { ...was, paintGround: (key: string) => (seen.painted.push(key), was.paintGround(key)) };
    });
  });
  afterEach(() => {
    vi.doUnmock("../skin/ground.ts");
    vi.unstubAllGlobals();
  });
  const place = (gone: number) => groundKey("fight", "fell", 60, 80, false, { burning: 3 }, { gone, round: "meadow" });
  const cells = (key: string) => ({ key, cells: packed(paintGround(key)) });

  it("are those painted beside the page, and one is painted at once only where it is not there yet", async () => {
    const { groundAhead, groundBy } = await import("../skin/grounds.ts");
    for (const key of [place(0), place(0.5), place(0)]) groundAhead(key);
    expect(asked).toEqual([]);
    answers("ready");
    expect(asked.map((a) => a.key)).toEqual([place(0), place(0.5)]);
    answers(cells(place(0)));
    const first = groundBy(place(0));
    expect(seen.painted).toEqual([]);
    expect(first.pixels).toEqual(paintGround(place(0)).pixels);
    expect(groundBy(place(0))).toBe(first);
    const second = groundBy(place(0.5));
    expect(seen.painted).toEqual([place(0.5)]);
    // The worker's comes too late, and the one on the page stays.
    answers(cells(place(0.5)));
    expect(groundBy(place(0.5))).toBe(second);
  });

  it("let go of what she went past, and of what comes for it later", async () => {
    const { groundAhead, groundBy, groundsPast } = await import("../skin/grounds.ts");
    answers = () => {};
    for (const key of [place(0), place(0.3), place(0.5)]) groundAhead(key);
    answers("ready");
    answers(cells(place(0)));
    groundsPast([place(0.5)]);
    answers(cells(place(0.3)));
    answers(cells(place(0.5)));
    for (const key of [place(0), place(0.3), place(0.5)]) groundBy(key);
    expect(seen.painted).toEqual([place(0), place(0.3)]);
  });

  it("are kept where the page that stands asked for one it shows next, laid on its canvas, and not once it is called off", async () => {
    const laid: Raster[] = [];
    vi.doMock("../skin/paint.ts", async (real) => ({ ...(await real<typeof import("../skin/paint.ts")>()), surface: (r: Raster) => void laid.push(r) }));
    const { groundBy, groundSoon } = await import("../skin/grounds.ts");
    groundSoon(place(0));
    const off = groundSoon(place(0.5));
    answers("ready");
    off();
    for (const key of [place(0), place(0.5)]) answers(cells(key));
    expect(laid).toEqual([groundBy(place(0))]);
    groundBy(place(0.5));
    expect(seen.painted).toEqual([place(0.5)]);
    vi.doUnmock("../skin/paint.ts");
  });

  it("are painted by the page itself where there is no worker", async () => {
    vi.stubGlobal("Worker", undefined);
    const { groundAhead, groundBy } = await import("../skin/grounds.ts");
    groundAhead(place(0));
    expect(groundBy(place(0)).pixels).toEqual(paintGround(place(0)).pixels);
    expect(seen.painted).toEqual([place(0)]);
  });
});
