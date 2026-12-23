// A game's wiki opened as a reader does, in the build that is played: its first page and one page of each part it links
// to, for errors, missing files and a page with nothing on it. It advises.

import type { Browser } from "./whole.ts";

/** Pages looked at: the first, and as many of those it links to. */
const PAGES = 7;
/** Fewer letters than this is a page that did not come up, in the time one that draws itself by script is given. */
const EMPTY = 40;
const DRAWN_MS = 15_000;

export type WikiRead = { readonly pages: number; readonly faults: readonly string[] };

export async function readWiki(browser: Browser, home: string): Promise<WikiRead> {
  const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
  const faults = new Set<string>();
  let at = "";
  page.on("pageerror", (e) => faults.add(`wiki, ${at}: ${e.message.split("\n")[0]}`));
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && faults.add(`wiki, ${at}: ${m.text().split("\n")[0]!.slice(0, 200)}`));
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("favicon.ico") && faults.add(`wiki, ${at}: ${r.url().replace(home, "")} is not there`));
  const open = async (url: string): Promise<void> => {
    at = url.replace(home, "") || "its first page";
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction((n) => document.body.innerText.trim().length >= n, EMPTY, { timeout: DRAWN_MS }).catch(() => undefined);
    const letters = await page.evaluate(() => document.body.innerText.trim().length);
    if (letters < EMPTY) faults.add(`wiki, ${at}: nothing is on it (${letters} letters)`);
  };
  try {
    await open(home);
    // One page a part: links are grouped by the folder they go to.
    const links = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>("a[href]")].map((a) => a.href.replace(/#.*$/, "")));
    const parts = new Map<string, string>();
    for (const l of links) if (l.startsWith(home) && l !== home && l !== `${home}index.html`) {
      const part = l.slice(home.length).split("/")[0]!;
      if (!parts.has(part)) parts.set(part, l);
    }
    const some = [...parts.values()].slice(0, PAGES - 1);
    for (const l of some) await open(l);
    return { pages: 1 + some.length, faults: [...faults] };
  } finally {
    await page.context().close();
  }
}
