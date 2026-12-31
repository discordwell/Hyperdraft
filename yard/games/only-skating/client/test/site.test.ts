// What a fight waits for before it stands there (client/skin/site.tsx): its place's set and the bodies of who is in it.

import { createElement, useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";

/** How the line is, whose bodies are asked for, what brings each, what has its file come over the line before that, who is here, and with whom a stage was built, each time one was. */
const line = { slow: false }, asked: string[] = [], come = new Map<string, () => void>(), over = new Map<string, () => void>(), here = new Set<string>(), built: string[] = [];
// What is held here is for whoever is not painted yet: nobody is.
vi.mock("../painted-spans.ts", () => ({ PAINTED: {} }));
vi.mock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), ownStage: () => true, unavailable: () => false }));
vi.mock("../../../../packages/shell/src/art/line.ts", () => ({ slowLine: () => line.slow }));
// The page's own drawing of a stage that is on its way.
vi.mock("../../../../packages/shell/src/stage/fallback.tsx", async (real) => ({ ...(await real<object>()), StageUnder: () => null }));
const fetchBody = (id: string) => {
  asked.push(id);
  return new Promise((r) => come.set(id, () => (here.add(id), r({}))));
};
vi.mock("../skin/city.ts", () => ({
  drawn: () => true,
  fetchSet: async () => ({}),
  fetchBody,
  fetchFirstCopy: (id: string) => fetchBody(`${id} first`),
  cameOver: (id: string, read: Promise<unknown>) => Promise.race([read, new Promise((r) => over.set(id, r as () => void))]),
  Theatre: () => (useState(() => built.push([...here].join(" "))), null),
}));

beforeEach(() => {
  vi.resetModules();
  line.slow = false;
  asked.length = built.length = 0;
  come.clear();
  over.clear();
  here.clear();
});
afterEach(() => void vi.useRealTimers());

it.each([
  ["at a spot whose set is here already", "stair"],
  ["in a place that is no spot", null],
] as const)("waits for the bodies of who is in it, %s", async (_, spot) => {
  // Regression: a run gone on with there had seen no map, which fetches them: nobody asked for them, and everyone stood as he is drawn in code to the end of the fight.
  const { fightNeeds, Theatre, wantSets } = await import("../skin/site.tsx");
  await Theatre.part.want();
  if (spot !== null) await wantSets([spot]);
  const foes = ["trooper", "bailiff_flip"], waits = fightNeeds(spot, foes);
  expect(waits, "it does not stand there without them").not.toBeNull();
  // One after another, hers first: side by side on a slow line, none would be here before the last is.
  for (const id of ["scuff", "trooper", "bailiff"]) {
    await vi.waitFor(() => expect(asked.at(-1)).toBe(id));
    come.get(id)!();
  }
  await waits;
  expect(fightNeeds(spot, foes), "and stands there with them").toBeNull();
});

it("stands a fight in the first copies on a slow line, all but one whose body is on its way already", async () => {
  // Regression: at 75 KB a second the bodies of a new player's first fight, 1.7 MB, came a quarter of a minute after she stood in it.
  line.slow = true;
  const { fightNeeds, fetchBodies, Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  fetchBodies(["trooper"]);
  await vi.waitFor(() => expect(asked).toEqual(["trooper"]));
  const waits = fightNeeds(null, ["trooper", "bailiff_flip"]);
  for (const id of ["scuff first", "trooper", "bailiff first"]) {
    await vi.waitFor(() => expect(come.has(id), id).toBe(true));
    come.get(id)!();
  }
  await waits;
  expect(fightNeeds(null, ["trooper", "bailiff_flip"])).toBeNull();
  // The map brings the rest.
  fetchBodies(["scuff", "trooper", "bailiff"]);
  await vi.waitFor(() => expect(asked).toEqual(["trooper", "scuff first", "bailiff first", "scuff"]));
});

it("asks for the next body as the last one's file has come, while that is unpacked, and waits for whom it is asked", async () => {
  // Regression (130 KB a second and 350 ms away, 2026-12-24): between her body and the first foe's the line stood still for one to two seconds, and the first fight waits for both.
  line.slow = true;
  const { wantBodiesSoon } = await import("../skin/site.tsx");
  let hers = false;
  void wantBodiesSoon(["scuff"], () => void wantBodiesSoon(["trooper"])).then(() => (hers = true));
  await vi.waitFor(() => expect(asked).toEqual(["scuff first"]));
  over.get("scuff")!();
  await vi.waitFor(() => expect(asked).toEqual(["scuff first", "trooper first"]));
  expect(hers, "hers is not unpacked yet").toBe(false);
  come.get("scuff first")!();
  await vi.waitFor(() => expect(hers, "nobody waits for his").toBe(true));
});

it("waits for them behind the city, where the fight is pressed before that is here", async () => {
  // Regression (90 KB a second, 2026-12-24): whoever read fast waited for the city alone, and the pictures of her cards and of the kerb, 170 KB, had the line before her body.
  line.slow = true;
  const { fightNeeds } = await import("../skin/site.tsx");
  let over = false;
  void fightNeeds(null, ["trooper"])!.then(() => (over = true));
  for (const id of ["scuff first", "trooper first"]) {
    await vi.waitFor(() => expect(come.has(id), id).toBe(true));
    expect(over).toBe(false);
    come.get(id)!();
  }
  await vi.waitFor(() => expect(over).toBe(true));
});

it("waits five seconds for them and no longer, from the press on, however long the stage has stood under the story", async () => {
  // Regressions: a fight whose bodies were on the line did not wait for them at all, and a new player's first was played by the figures drawn in code;
  // then that time went by while she read, and the first fight opened with nobody's body here (measured at 75 KB a second, 2026-12-24).
  vi.useFakeTimers();
  const { fightNeeds, Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  const { after } = await mounted(createElement(Theatre, { scene: { backdrop: "nowhere", figures: [{ art: "trooper" }], rect: { x: 0, y: 0, w: 1, h: 1 } }, motion: () => "off" } as unknown as StageProps));
  await after(() => vi.advanceTimersByTimeAsync(9000));
  expect(built, "it stands there in outlines").toEqual([""]);
  let over = false;
  void fightNeeds(null, ["trooper"])!.then(() => (over = true));
  await vi.advanceTimersByTimeAsync(4500);
  expect(over).toBe(false);
  await vi.advanceTimersByTimeAsync(600);
  expect([over, fightNeeds(null, ["trooper"])], "once a fight").toEqual([true, null]);
});

it("leaves the fight's stage standing as a body comes later, under the introduction or not", async () => {
  // Whoever it is stands in it then by himself (skin/theatre.tsx `makeCast`), and nobody comes in a second time.
  vi.useFakeTimers();
  const { fightNeeds, Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  const waits = fightNeeds(null, ["trooper"]);
  await vi.advanceTimersByTimeAsync(6000);
  await waits;
  let opens = (_: boolean): void => {};
  const Page = () => {
    const [under, set] = useState(true);
    opens = set;
    return createElement(Theatre, { scene: { backdrop: "nowhere", figures: [{ art: "trooper" }] }, under } as unknown as StageProps);
  };
  const { after } = await mounted(createElement(Page));
  const comes = (id: string) => after(async () => (come.get(id)!(), await vi.advanceTimersByTimeAsync(0)));
  expect(built).toEqual([""]);
  await comes("scuff");
  await after(() => opens(false));
  await comes("trooper");
  expect([...here]).toEqual(["scuff", "trooper"]);
  expect(built).toEqual([""]);
});

it("waits for the painted people of a fight that is in no spot", async () => {
  // Regression (2026-12-31): the Last Park is no spot, so nobody had asked for its people's pictures, and it stood there empty until they came.
  const { fightNeeds, Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  const waits = fightNeeds(null, []);
  expect(waits).not.toBeNull();
  for (const id of ["scuff"]) await vi.waitFor(() => come.get(id)?.());
  await waits;
  expect(fightNeeds(null, [])).toBeNull();
});
