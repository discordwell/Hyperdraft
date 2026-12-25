// The owner, 2026-12-25 (BRIEF 5.178): a stop of the map pointed at shows the way there and all that can still be reached
// from it, and marking a stop never goes in.

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import type { MapFacts } from "../src/page.ts";
import { RunMap, useCourse } from "../src/ui/RunMap.tsx";
import { mapReach } from "../src/ui/map-reach.ts";
import { newRun } from "./fixture/engine.ts";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

// From `here` a fork to a and b, which come together in c; d leads nowhere, and `gone` was walked past with its own way on to c.
const stop = (id: string, been?: "taken" | "passed") => ({ id, kind: "fight", ...(been === undefined ? {} : { been }) });
const MAP: MapFacts = {
  stops: [stop("here", "taken"), stop("gone", "passed"), stop("a"), stop("b"), stop("c"), stop("d"), stop("e"), stop("end")],
  paths: [["here", "a"], ["here", "b"], ["gone", "c"], ["gone", "d"], ["a", "c"], ["b", "c"], ["b", "d"], ["c", "e"], ["c", "end"], ["e", "end"]],
  kinds: { fight: "Fight" },
  at: "here",
  next: ["a", "b"],
};
/** What lies on some way through a stop: the ways that lead there and those that go on from it, with the stops of each. */
const through = (map: MapFacts, at: string) => {
  const reach = mapReach(map, at);
  if (reach === null) return null;
  const all = (lies: "to" | "from") => [...map.stops.flatMap((s) => (reach.stop(s.id) === lies ? [s.id] : [])), ...map.paths.flatMap(([a, b]) => (reach.way(a, b) === lies ? [`${a}>${b}`] : []))].join(" ");
  return { to: all("to"), from: all("from") };
};

it("a stop pointed at is told with every way that leads there and all that can be reached from it, and nothing else", () => {
  // Where two ways come together both lead there, and what was walked past does not.
  expect(through(MAP, "c")).toEqual({ to: "here a b c here>a here>b a>c b>c", from: "e end c>e c>end e>end" });
  expect(through(MAP, "a")).toEqual({ to: "here a here>a", from: "c e end a>c c>e c>end e>end" });
  expect(through(MAP, "d")).toEqual({ to: "here b d here>b b>d", from: "" });
  // No way leads there any more: one walked past, the one stood on, and one whose only road is closed.
  expect([through(MAP, "gone"), through(MAP, "here"), through({ ...MAP, shut: [{ from: "b", to: "d", mark: "X", says: "Closed." }] }, "d")]).toEqual([null, null, null]);
  // Before the first stop the way comes from nowhere; and a map only looked at says what is open by its ways alone.
  const { next: _, ...looked } = MAP;
  expect(through({ ...looked, at: null, stops: MAP.stops.map((s) => stop(s.id)) }, "d")).toEqual({ to: "here gone b d here>b gone>d b>d", from: "" });
  expect(through(looked, "a")).toEqual(through(MAP, "a"));
});

it("a right click marks a stop one could go to now and goes nowhere, a second takes the mark off, and a click still goes", async () => {
  const { store } = testStore();
  store.loadFixture(newRun({ seed: 1, difficulty: "regular", variant: null }));
  const key = store.getSnapshot().legal[0]!.key, sent = vi.spyOn(store, "send");
  let marked: readonly string[] = [];
  const Page = () => ((marked = useCourse(MAP)[0]), createElement(RunMap, { map: MAP, open: { a: key }, w: 800, h: 600 }));
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page)));
  await page.rightClick("data-stop", "a");
  expect([marked, sent.mock.calls]).toEqual([["a"], []]);
  await page.rightClick("data-stop", "a");
  expect([marked, sent.mock.calls]).toEqual([[], []]);
  await page.point("data-stop", "a");
  await page.click();
  expect([marked, sent.mock.calls]).toEqual([[], [[{ kind: "act", key }]]]);
});
