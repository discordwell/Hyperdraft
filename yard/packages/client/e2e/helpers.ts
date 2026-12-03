// Shared by the e2e specs: the hooks object, error watching, screenshots.

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import type { Observation } from "@yard/core";

export type Hooks = {
  ready(): Promise<void>;
  load(spec: unknown, opts?: { save?: boolean }): Promise<void>;
  observation(): Observation;
  setSpeed(s: "normal" | "fast" | "instant"): void;
  settle(): Promise<void>;
  driveTo(view: string, max?: number): Promise<boolean>;
  foldOk(): boolean;
  errors(): readonly string[];
  clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void };
};

const SHOTS = new URL("../shots/", import.meta.url).pathname;

export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`page: ${e.message}`));
  return errors;
}

export async function hooks<T>(page: Page, fn: (y: Hooks) => T | Promise<T>): Promise<T> {
  return page.evaluate(`(${fn.toString()})(window.__yard)`) as Promise<T>;
}

export async function screenKind(page: Page): Promise<string> {
  return (await page.locator("body").getAttribute("data-screen")) ?? "";
}

export async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true });
  const size = page.viewportSize();
  await page.screenshot({ path: `${SHOTS}${name}-${size?.width}x${size?.height}.png` });
}
