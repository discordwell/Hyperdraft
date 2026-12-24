// What a fight waits for before it stands there (client/skin/site.tsx): its place's set and the bodies of who is in it.

import { createElement, useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";

/** Whose bodies are asked for, what brings each, who is here, and with whom a stage was built, each time one was. */
let line = 0;
const asked: string[] = [], come = new Map<string, () => void>(), here = new Set<string>(), built: string[] = [];
vi.mock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), ownStage: () => true, unavailable: () => false }));
vi.mock("../skin/city.ts", () => ({
  drawn: () => true,
  fetchSet: async () => ({}),
  fetchBody: (id: string) => {
    asked.push(id);
    return new Promise((r) => come.set(id, () => (here.add(id), r({}))));
  },
  onTheLine: () => line,
  Theatre: () => (useState(() => built.push([...here].join(" "))), null),
}));

beforeEach(() => {
  vi.resetModules();
  asked.length = built.length = line = 0;
  come.clear();
  here.clear();
});
afterEach(() => void vi.useRealTimers());

it.each([
  ["at a spot whose set is here already", "stair"],
  ["in a place that is no spot", null],
] as const)("waits for the bodies of who is in it, %s", async (_, spot) => {
  // Regression: a run gone on with there had seen no map, which fetches them: nobody asked for them, and everyone stood as he is drawn in code to the end of the fight.
  const { fightNeeds, wantSets } = await import("../skin/site.tsx");
  await fightNeeds(spot, []);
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

it("waits for a body that is being read, and for none whose file is still on the line", async () => {
  // Regression: a fight stood four seconds behind the map for every body of a slow line, which takes twenty; and with one second for all of them a slow phone, which had the files, stood everyone there as he is drawn in code.
  vi.useFakeTimers();
  const { fightNeeds, Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  let over = false;
  void fightNeeds(null, ["trooper"])!.then(() => (over = true));
  await vi.advanceTimersByTimeAsync(2000);
  expect(over, "hers is read").toBe(false);
  line = 700;
  await vi.advanceTimersByTimeAsync(200);
  expect(over, "it comes over the line").toBe(true);
});

it("builds the fight anew for a body that comes while the introduction lies over it, and never once it is seen", async () => {
  // Regression: on a line of 75 KB a second her body comes a minute after START. The fight under the story was built without it, and she stood in it as she is drawn in code to its end.
  vi.useFakeTimers();
  const { fightNeeds, Theatre } = await import("../skin/site.tsx");
  await Theatre.part.want();
  const waits = fightNeeds(null, ["trooper"]);
  await vi.advanceTimersByTimeAsync(4000);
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
  expect(built).toEqual(["", "scuff"]);
  await after(() => opens(false));
  await comes("trooper");
  expect(built).toEqual(["", "scuff"]);
});
