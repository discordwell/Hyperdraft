// What a fight waits for before it stands there (client/skin/site.tsx): its place's set and the bodies of who is in it.

import { beforeEach, expect, it, vi } from "vitest";

const asked: string[] = [], come = new Map<string, () => void>();
vi.mock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), ownStage: () => true, unavailable: () => false }));
vi.mock("../skin/city.ts", () => ({
  drawn: () => true,
  fetchSet: async () => ({}),
  fetchBody: (id: string) => {
    asked.push(id);
    return new Promise((r) => come.set(id, () => r({})));
  },
}));

beforeEach(() => {
  vi.resetModules();
  asked.length = 0;
  come.clear();
});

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
  await vi.waitFor(() => expect([...asked].sort()).toEqual(["bailiff", "scuff", "trooper"]));
  for (const here of come.values()) here();
  await waits;
  expect(fightNeeds(spot, foes), "and stands there with them").toBeNull();
});
