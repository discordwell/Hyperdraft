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
  /** Resolves once the fonts, the page's images and the stage's art have landed (test-hooks.ts `settled`). */
  settled(): Promise<void>;
  driveTo(view: string, max?: number): Promise<boolean>;
  foldOk(): boolean;
  errors(): readonly string[];
  clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void };
  /** Opens a place between cases by a frame's tags ("screen:map", "screen:walk"; test-hooks.ts `place`). */
  place(tags: readonly string[]): Promise<void>;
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

/**
 * The leads (screen R4) whose words do not fit: the whole text when turned over (it is clipped, so cut when it
 * overflows), and the name, hook, facts and FOLLOW when any stands past its card's paper. Glyph ink a pixel over a
 * box with nothing clipping it is not cut. `card` names each lead's element; `id` reads its name.
 */
export async function leadsCut(page: Page, card: string, id: string): Promise<string[]> {
  return page.$$eval(
    card,
    (cards, attr) =>
      cards.flatMap((c) => {
        const body = c.querySelector<HTMLElement>(".lead-body");
        if (body === null) return [];
        const b = body.getBoundingClientRect();
        const text = c.querySelector<HTMLElement>(".lead-text");
        const past = [...c.querySelectorAll<HTMLElement>(".lead-title, .lead-hook, .lead-facts, .lead-go")].some((e) => {
          const r = e.getBoundingClientRect();
          return r.bottom > b.bottom + 1 || r.right > b.right + 1 || r.left < b.left - 1;
        });
        return past || (text !== null && text.scrollHeight > text.clientHeight + 1) || body.scrollHeight > body.clientHeight + 2 ? [c.getAttribute(attr) ?? "?"] : [];
      }),
    id,
  );
}
