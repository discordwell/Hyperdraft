// What is drawn first, for whoever leaves the title at once.
import { beforeEach, expect, test, vi } from "vitest";
import { LENGTHS } from "../client/sound/numbers.ts";
import type { Observation } from "../rules/observe.ts";
import { begin, must, quick } from "./quick.ts";

const order: string[] = [];
vi.mock("../../../packages/shell/src/audio/player.ts", async (original) => ({
  ...(await original<object>()),
  browserWorld: () => ({ loop: async (bed: { readonly seconds: number }) => void order.push(Object.entries(LENGTHS).find(([, secs]) => secs === bed.seconds)![0]) }),
}));
vi.mock("../client/sound/sounds.ts", async (original) => ({ ...(await original<object>()), drawn: async () => null }));
beforeEach(() => { order.length = 0; vi.resetModules(); vi.unstubAllGlobals(); });
const title = async (run: Observation | null): Promise<void> => void (await import("../client/sound/index.ts")).begin(() => run);

// 2026-12-27: a press on Regular before the script was here kept the button pressed through the whole intro, and all that time nothing was drawn: the first map was silent for up to 18 s.
test("the map's first bars are drawn at once and before all else, also while a pressed button of the title waits", async () => {
  vi.stubGlobal("document", { documentElement: { dataset: { waits: "" } }, querySelector: () => ({}) });
  await title(null);
  await vi.waitFor(() => expect(order[0]).toBe("chart.1.first"), 3000);
});

test("with a run to go on with, the first bars of where that is come before a new one's", async () => {
  let s = begin(1);
  while (!("at" in quick.observe(s).page && (quick.observe(s).page as { at: string }).at === "fight")) s = must(s, quick.legal(s)[0]!.key).state;
  await title(quick.observe(s));
  await vi.waitFor(() => expect(order.slice(0, 2)).toEqual(["fight.1.first", "chart.1.first"]), 3000);
});
