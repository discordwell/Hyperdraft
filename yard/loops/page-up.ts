// Opens a game's page and waits until it takes orders (`window.__yard`, which every page has under `?hooks=1`). A page
// that throws as it loads never gets there: it is told at once and by its own words, not by a wait of two minutes that
// ran out (2026-12-22: a landing took five minutes to say "Timeout 120000ms exceeded" of a page whose first line threw).

import type { Page, Win } from "./whole.ts";

/** The page threw while it loaded and did not come up. The message is the page's own. */
export class PageDied extends Error {}

/** How long a page that threw is still given to come up: some faults are got past. */
const GRACE_MS = 15_000;

/** Waits for a page's hooks, and until it answers them. */
export async function hooked(page: Page, timeout?: number): Promise<void> {
  await page.waitForFunction(() => "__yard" in window, null, timeout === undefined ? {} : { timeout });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

export async function openUp(page: Page, url: string, timeout?: number): Promise<void> {
  let threw: string | null = null;
  let late: NodeJS.Timeout | undefined;
  const died = (): PageDied => new PageDied(threw!);
  let hear: (e: Error) => void = () => undefined;
  const given = new Promise<never>((_, fail) => {
    hear = (e) => {
      if (threw !== null) return;
      threw = e.message.split("\n")[0]!;
      late = setTimeout(() => fail(died()), GRACE_MS);
    };
  });
  page.on("pageerror", hear);
  const up = async (): Promise<void> => {
    await page.goto(url);
    await hooked(page, timeout);
  };
  try {
    await Promise.race([up().catch((x: unknown) => Promise.reject(threw === null ? x : died())), given]);
  } finally {
    clearTimeout(late);
    page.off("pageerror", hear);
  }
}
