// She comes, whoever does not answer. Regression (2026-12-23): twice a saved run was opened while she was being made on the title, and the fight stood for minutes without her:
// a wait on the way to her was never answered, or failed without a word, and everything after it stood in line behind it.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Arrival } from "../client/arrive.ts";
import { nextFrame } from "../ship/waits.ts";

beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal("requestAnimationFrame", () => 0); vi.spyOn(console, "warn").mockImplementation(() => undefined); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it("she comes though no picture is drawn and a step on the way fails, and the way is gone once, however often the page changes on it", async () => {
  const went: string[] = [], done: string[] = [];
  const arrival = new Arrival([nextFrame, () => { went.push("one"); throw new Error("no"); }, async () => { went.push("two"); await new Promise((r) => setTimeout(r, 500)); }], async () => undefined);
  let drop = arrival.want([() => done.push("title")]);
  for (let i = 0; i < 30; i++) { await vi.advanceTimersByTimeAsync(100); drop(); drop = arrival.want([() => done.push(`page ${i}`)]); }
  await vi.advanceTimersByTimeAsync(100);
  expect(went).toEqual(["one", "two"]); expect(done).not.toContain("title"); expect(done.at(-1)).toBe("page 29");
});
