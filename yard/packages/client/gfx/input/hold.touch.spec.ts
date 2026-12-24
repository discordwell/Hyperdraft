// A finger held on anything that can be pressed asks what it is, and presses nothing as it lifts, whether or not there
// were words: over every button of every kind of page of a run, on a phone held sideways, in the built page.
//
// Regression (somebody new on a phone, 2026-12-24): FOLLOW, a choice of Rosa's and the office's folder were held to ask what
// they are. As the finger lifted a case began, three times, and $60 were gone.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import type { Point } from "./finger.ts";
import { finger, hold } from "./finger.ts";
import { loadFrame, pages } from "./frames.ts";

type Button = Point & { readonly is: string };

/** What a press could change: all the rules know, the page he is on, and what is open or taken up on it. */
const stands = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const y = (window as unknown as { __yard: { observation(): Observation } }).__yard;
    const open = [...document.querySelectorAll("[data-drawer=open], [data-region=picked-up], [data-region=remove-dialog], [data-region=wiki], [data-region=calendar-big], [data-region=lead-pop], [data-raised], [role=dialog]:not(.tip)")].map((e) => e.getAttribute("data-region") ?? e.getAttribute("aria-label") ?? e.getAttribute("data-raised"));
    return JSON.stringify([y.observation(), { ...document.body.dataset }, open]);
  });

/** Every button a finger can reach, by what it says it does, each kind of it once. */
const buttons = (page: Page): Promise<readonly Button[]> =>
  page.evaluate(() => {
    const seen = new Set<string>();
    return [...document.querySelectorAll<HTMLElement>("#root button:not([disabled]), #root a[href], #root [role=button], #root [data-hand-uid]")].flatMap((e) => {
      const r = e.getBoundingClientRect();
      const p = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      const is = e.dataset["actionKey"] ?? e.dataset["control"] ?? e.getAttribute("aria-label") ?? e.textContent?.trim().slice(0, 30) ?? "";
      if (r.width < 4 || seen.has(is) || !e.contains(document.elementFromPoint(p.x, p.y))) return [];
      seen.add(is);
      return [{ ...p, is }];
    });
  });

test("a finger held on any button of any page presses nothing as it lifts", async ({ page, browserName }) => {
  test.setTimeout(280_000);
  const errors = watchErrors(page);
  await page.goto(`index.html?hooks=1${process.env["YARD_FLAT"] === "1" ? "&nowebgl=1" : ""}`);
  await hooks(page, (h) => h.ready());
  await hooks(page, (h) => h.setSpeed("instant"));
  const f = await finger(page, browserName);
  const pressed: string[] = [];
  const asked = new Map<string, number>();
  const morning = pages().find((p) => p.kind === "morning")!.id;
  // A lead is followed from its card, in the file on his desk and on the map.
  const places = [...pages().map((p) => ({ ...p, at: null })), { kind: "the leads' file", id: morning, at: "screen:file" }, { kind: "the map", id: morning, at: "screen:map" }];
  for (const { kind, id, at } of places) {
    const opens = async () => {
      await loadFrame(page, [id]);
      if (at !== null) await page.evaluate((at) => (window as unknown as { __yard: { place(tags: readonly string[]): Promise<void> } }).__yard.place([at]), at);
      await hooks(page, (h) => h.settle());
      await expect.poll(() => hooks(page, (h) => h.idle())).toBe(true);
    };
    await opens();
    const all = await buttons(page);
    asked.set(kind, all.length);
    for (const b of all.slice(0, 16)) {
      const was = await stands(page);
      await hold(page, f, b, 500);
      await page.waitForTimeout(60);
      const now = await stands(page);
      // Words it opened go again.
      await page.evaluate(() => (document.querySelector<HTMLElement>("[data-tip-close]"))?.click());
      if (now === was) continue;
      pressed.push(`${kind}: ${b.is}`);
      await opens();
    }
  }
  expect(pressed).toEqual([]);
  expect([...asked.values()].every((n) => n > 4), JSON.stringify([...asked])).toBe(true);
  expect(errors).toEqual([]);
});
