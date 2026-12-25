// Shared by the e2e specs: the hooks object, error watching, screenshots.

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import type { Observation } from "@yard/core";

export type Hooks = {
  ready(): Promise<void>;
  load(spec: unknown, opts?: { save?: boolean }): Promise<void>;
  observation(): Observation;
  setSpeed(s: "normal" | "fast" | "instant"): void;
  /** How large the words stand (Settings' TEXT). */
  setText(text: "normal" | "large" | "largest"): void;
  settle(): Promise<void>;
  /** Whether nothing is moving and what stands on the page takes a press. */
  idle(): boolean;
  /** Resolves once the fonts, the page's images and the stage's art have landed (test-hooks.ts `settled`). */
  settled(): Promise<void>;
  driveTo(view: string, max?: number): Promise<boolean>;
  foldOk(): boolean;
  errors(): readonly string[];
  clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void };
  /** Opens a place between cases by a frame's tags ("screen:map", "screen:walk"; test-hooks.ts `place`). */
  place(tags: readonly string[]): Promise<void>;
};

/**
 * The built page with its hooks. YARD_FLAT=1 opens it without the drawn stage, for a machine with no graphics card, where
 * drawing it takes most of the processor and a press waits seconds.
 */
export const PAGE = `index.html?hooks=1${process.env["YARD_FLAT"] === "1" ? "&nowebgl=1" : ""}`;

const SHOTS = new URL("../shots/", import.meta.url).pathname;

export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()} ${m.location().url}`);
  });
  page.on("pageerror", (e) => errors.push(`page: ${e.message}`));
  return errors;
}

export async function hooks<T>(page: Page, fn: (y: Hooks) => T | Promise<T>): Promise<T> {
  // The page sets them once the game has loaded, which on a slow machine is after its load event.
  await page.waitForFunction(() => "__yard" in window);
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
 * The leads (screen R4) whose words do not fit: the name, its bringer's speech, facts and FOLLOW when any stands past
 * its card's paper (a lead card has no back, BUILD-WORDS W5). Glyph ink a pixel over a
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
            const past = [...c.querySelectorAll<HTMLElement>(".lead-title, .lead-hook, .lead-facts, .lead-go")].some((e) => {
          const r = e.getBoundingClientRect();
          return r.bottom > b.bottom + 1 || r.right > b.right + 1 || r.left < b.left - 1;
        });
        const face = c.querySelector(".lead-face")?.getBoundingClientRect().bottom ?? b.bottom;
        const over = [...c.querySelectorAll(".lead-title, .lead-hook")].some((e) => e.getBoundingClientRect().bottom > face + 1.5);
        // On a phone the room a finger has round a small sign reaches past the paper, unseen.
        const more = c.closest('[data-form="phone"]') === null && body.scrollHeight > body.clientHeight + 2;
        return past || over || more ? [c.getAttribute(attr) ?? "?"] : [];
      }),
    id,
  );
}
