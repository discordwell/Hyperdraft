// What a fight waits for before it stands there (client/skin/site.tsx): its place and everybody in it, painted.

import { createElement, useState } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";

/** What is asked for, by what brings it or has it fail; whose pictures are here; and how often a stage was built. */
const come = new Map<string, { here(): void; not(): void }>(), here = new Set<string>(), built: string[] = [];
vi.mock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), ownStage: () => true, unavailable: () => false }));
vi.mock("../../../../packages/shell/src/stage/Stage.tsx", async (real) => ({ ...(await real<object>()), StageInPage: () => createElement("i", { "data-stage": "in the page" }) }));
const ask = (name: string, is: readonly string[] = []) => new Promise((r, no) => come.set(name, { here: () => (is.forEach((k) => here.add(k)), r({})), not: () => no(new Error("a file that is not there")) }));
vi.mock("../skin/city.ts", () => ({
  fetchHer: async () => ({}),
  fetchSet: (id: string | null) => ask(`place ${id}`),
  fetchPeople: (keys: readonly string[]) => ask(keys.join(" "), keys),
  peopleHere: (keys: readonly string[]) => keys.every((k) => here.has(k)),
  Theatre: () => (useState(() => built.push([...here].sort().join(" "))), createElement("i", { "data-stage": "painted" })),
}));

beforeEach(() => {
  vi.resetModules();
  come.clear();
  here.clear();
  built.length = 0;
});
const comes = async (name: string, how: "here" | "not" = "here"): Promise<void> => {
  await vi.waitFor(() => expect(come.has(name), name).toBe(true));
  come.get(name)![how]();
};
const scene = (...art: string[]) => ({ scene: { backdrop: "nowhere", figures: art.map((a) => ({ art: a })), rect: { x: 0, y: 0, w: 1, h: 1 } }, motion: () => "off" }) as unknown as StageProps;

// Regression: a run gone on with there had seen no map, which fetches them: nobody asked for them (2026-12-24).
it.each([["at a spot", "stair"], ["in a place that is no spot", null]] as const)("a fight waits for its place and for everybody in it, %s", async (_, spot) => {
  const { fightNeeds, Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  const keys = ["player~spin", "enemy/trooper"], waits = fightNeeds(spot, keys);
  expect(waits).not.toBeNull();
  await comes(`place ${spot}`);
  expect(fightNeeds(spot, keys), "not without them").not.toBeNull();
  await comes(keys.join(" "));
  await waits;
  expect(fightNeeds(spot, keys)).toBeNull();
});

// Regression (the public page, 2026-12-31): after five seconds a fight stood there without whoever's picture was still on its
// way, and YOU WON, opened by itself, with the old Last Park and without her.
it("nobody is missing: a stage says that it is on its way until all of them are here, and stands from then on", async () => {
  const { Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  let enters = (_: string): void => {};
  const Page = () => {
    const [more, set] = useState<readonly string[]>([]);
    enters = (who) => set([who]);
    return createElement(Theatre, scene("player", ...more));
  };
  const { after, of } = await mounted(createElement(Page)), stands = () => of("div").concat(of("i")).flatMap((e) => e["data-stage"] ?? []);
  expect(stands()).toEqual(["coming"]);
  await after(() => comes("place null"));
  expect(stands()).toEqual(["coming"]);
  await after(() => comes("player"));
  await vi.waitFor(() => expect(stands()).toEqual(["painted"]));
  // One who walks in later comes as his picture does (cutouts/fight.ts), and nobody goes for it.
  await after(() => enters("enemy/bailiff_spin"));
  expect([stands(), built]).toEqual([["painted"], ["player"]]);
});

// Regression (130 KB a second, 2026-12-31): it waited for all of them however long that took, and the first fight had no whole page within a minute.
it("a fight waits five seconds after the press and no longer, and stands then with whoever is here", async () => {
  vi.useFakeTimers();
  const { fightNeeds, Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  let over = false;
  void fightNeeds("stair", ["player"])!.then(() => (over = true));
  await vi.advanceTimersByTimeAsync(4800);
  expect(over).toBe(false);
  await vi.advanceTimersByTimeAsync(200);
  expect([over, fightNeeds("stair", ["player"])], "once a fight").toEqual([true, null]);
  vi.useRealTimers();
});

it("what will not come is drawn by the page, everybody in his place", async () => {
  vi.useFakeTimers();
  const { Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  here.add("player");
  const { after, of } = await mounted(createElement(Theatre, scene("player")));
  for (const wait of [0, 500, 2000]) await after(async () => (await vi.advanceTimersByTimeAsync(wait), come.get("place null")!.not(), await vi.advanceTimersByTimeAsync(0)));
  expect(of("i").map((e) => e["data-stage"])).toEqual(["in the page"]);
  vi.useRealTimers();
});
