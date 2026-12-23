// A picture that did not come is asked for again until it has (art/again.ts). Regression (2026-12-23, the owner's line,
// whose gateway refuses new connections for seconds or minutes): a hand drawn in such a moment kept the browser's torn
// pictures for the rest of the fight, with the line back for twelve seconds, for nothing on the page asked again.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AGAIN_MS, again } from "../src/art/again.ts";
import { awaited, forgetComing } from "../src/art/coming.ts";
import { COMES_MS, layLine } from "./fixture/line.ts";

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
let line: ReturnType<typeof layLine>;
const times = () => line.asked.map((a) => a.at);
/** What the test asked for, given up as it ends. */
const asks: (() => void)[] = [];
const ask = (url: string, came: () => void = () => {}): (() => void) => {
  const giveUp = again(url, came);
  asks.push(giveUp);
  return giveUp;
};

beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
  line = layLine();
  line.down = true;
});
afterEach(() => {
  for (const giveUp of asks.splice(0)) giveUp();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("a picture that did not come", () => {
  it("is asked for again, each time after a longer wait, then as often for as long as the line is down", async () => {
    ask("ram.webp");
    await wait(60_000);
    let at = 0;
    const due = [...AGAIN_MS, AGAIN_MS.at(-1)!].map((ms) => {
      const asked = at + ms;
      at = asked + COMES_MS;
      return asked;
    });
    expect(times()).toEqual(due);
    expect(AGAIN_MS).toEqual(AGAIN_MS.toSorted((x, y) => x - y));
  });

  it("comes once for every part of the page that wants it, by one asking, and is asked for no more", async () => {
    const told: string[] = [];
    ask("ram.webp", () => told.push("a card"));
    await wait(500);
    ask("ram.webp", () => told.push("its page"));
    await wait(1000);
    expect(times()).toEqual([AGAIN_MS[0]]);
    expect(told).toEqual([]);
    line.down = false;
    await wait(AGAIN_MS[1]!);
    expect(told).toEqual(["a card", "its page"]);
    expect(line.asked).toHaveLength(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is given up once no part of the page wants it", async () => {
    const card = ask("ram.webp");
    const page = ask("ram.webp");
    card();
    await wait(AGAIN_MS[0]!);
    expect(line.asked).toHaveLength(1);
    // On its way as the last of them goes: nobody waits for it, and nothing follows its failure.
    page();
    expect(awaited()).toEqual([]);
    await wait(60_000);
    expect(line.asked).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
    // Wanted anew, it is asked for anew.
    ask("ram.webp");
    await wait(AGAIN_MS[0]!);
    expect(line.asked).toHaveLength(2);
  });

  it("is asked for as soon as the browser says the line is back", async () => {
    let came = 0;
    ask("ram.webp", () => came++);
    await wait(AGAIN_MS[0]! + COMES_MS + 100);
    line.down = false;
    line.online();
    await wait(COMES_MS);
    expect(times()).toEqual([AGAIN_MS[0], AGAIN_MS[0]! + COMES_MS + 100]);
    expect(came).toBe(1);
    line.online();
    await wait(60_000);
    expect(line.asked).toHaveLength(2);
  });

  it("holds the page's other loads back only while it is on its way", async () => {
    ask("ram.webp");
    expect(awaited()).toEqual([]);
    await wait(AGAIN_MS[0]!);
    expect(awaited()).toEqual(["ram.webp"]);
    await wait(COMES_MS);
    expect(awaited()).toEqual([]);
  });

  it("is not asked for where its address holds it: that comes no better a second time", async () => {
    ask("data:image/webp;base64,AA==");
    expect(vi.getTimerCount()).toBe(0);
  });
});
