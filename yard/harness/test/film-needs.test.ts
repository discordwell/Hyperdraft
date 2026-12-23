// Which browser `yard film` opens (film/needs.ts), on a store of Playwright's made here.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, expect, test } from "vitest";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";
import { browserBeside } from "../film/needs.ts";

const store = tempDir("yard-browsers-");
afterAll(() => removeDir(store));
const put = (file: string): string => {
  const f = join(store, file);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, "");
  return f;
};

// Regression (broadside, 2026-12-23): a machine with another build than the one Playwright names got no browser.
test("the newest build that is there plays where the one Playwright names is not", () => {
  const named = join(store, "chromium-1254/chrome-linux64/chrome");
  expect(() => browserBeside(named)).toThrow("playwright install chromium");
  const whole = put("chromium-1260/chrome-linux64/chrome");
  expect(browserBeside(named)).toBe(whole);
  put("chromium_headless_shell-999/chrome-linux/headless_shell");
  const newest = put("chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell");
  expect(browserBeside(named)).toBe(newest);
  put("chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell");
  expect(browserBeside(named)).toBeUndefined();
});
