// A page that throws as it loads is told by its own words, and soon. Regression (2026-12-22): a landing took five minutes
// to say "Timeout 120000ms exceeded" of it, and nothing of the error.

import { afterEach, expect, it, vi } from "vitest";
import { PageDied, openUp } from "./page-up.ts";
import type { Page } from "./whole.ts";

afterEach(() => void vi.useRealTimers());

const page = (comesUp: boolean): Page => {
  let hear: (e: Error) => void = () => undefined;
  return { on: (_: string, f: typeof hear) => (hear = f), off: () => undefined, goto: async () => hear(new Error("boom at the first line\n    at index.js")), waitForFunction: () => (comesUp ? Promise.resolve() : new Promise(() => undefined)), evaluate: async () => undefined } as unknown as Page;
};

it("says what the page threw where it never comes up, and nothing where it got past it", async () => {
  vi.useFakeTimers();
  const said = openUp(page(false), "http://x/").catch((x: unknown) => x);
  await vi.advanceTimersByTimeAsync(20_000);
  const x = await said;
  expect(x).toBeInstanceOf(PageDied);
  expect((x as Error).message).toBe("boom at the first line");
  await openUp(page(true), "http://x/");
});
