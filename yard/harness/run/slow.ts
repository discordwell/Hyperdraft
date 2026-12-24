// The first minute of a game on a slow line: opened with Chrome's own brake, the first way into a run pressed as soon as it is
// there, and read by slow-read.ts. From the owner's side of the world a round trip takes 350 ms and the line brings 0.1 to 0.3
// MB a second (2026-12-24, eleven live games): there the first minute fell apart, and no machine here showed it.
//
// The brake is on what the page and its frames ask for. A dedicated worker's own files come unbraked.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Browser, Page } from "../../loops/whole.ts";
import { type Got, type Line, type SlowRead, type Watched, isPicture, readVisit, watch } from "./slow-read.ts";

export type Window = { readonly said: string; readonly width: number; readonly height: number; readonly touch: boolean };
/** `1728x934`, or with a `t` behind it a finger's (`844x390t`). */
export function windowOf(said: string): Window | null {
  const m = /^(\d{3,4})x(\d{3,4})(t?)$/.exec(said);
  return m === null ? null : { said, width: Number(m[1]), height: Number(m[2]), touch: m[3] === "t" };
}

/** What a browser is started with beside `SiteServer.trust`: without a graphics card a page would have no WebGL, and would load another stage than a player's does. */
export const SOFTWARE_GL = "--enable-unsafe-swiftshader";

export type Visit = { readonly visit: "cold" | "warm"; readonly pressed: string | null; readonly read: SlowRead; readonly errors: readonly string[]; readonly watched: Watched; readonly files: readonly Got[] };
export type VisitOptions = {
  readonly line: Line;
  readonly window: Window;
  /** How long after a way into a run can be pressed it is pressed, ms: a player looks at the title for a while. */
  readonly after: number;
  /** A second visit by the same browser, which has the files and the run of the first. */
  readonly warm: boolean;
  /** Whether the page is watched on until its music has come too. */
  readonly music: boolean;
  /** Where the visits and a picture of each second are left. */
  readonly out: string | null;
};

/** The longest a title, and a whole page after the press, is waited for. */
const TITLE_MS = 60_000, WHOLE_MS = 60_000;
/** How long the page is watched on once it was whole: what comes half after that is seen too. */
const AFTER_MS = 3000;
/** What a phone's or a desk's line sends, bytes a second: enough for what a page asks. */
const UP = 60_000;

type Way = { readonly x: number; readonly y: number; readonly name: string };
type InPage = { readonly __slow: Watched & { way(): Way | null; worn(urls: readonly string[]): void } };

export async function visits(browser: Browser, url: string, o: VisitOptions): Promise<readonly Visit[]> {
  const { width, height, touch } = o.window;
  const ctx = await browser.newContext({ viewport: { width, height }, ...(touch ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
  try {
    await ctx.addInitScript(watch);
    const cold = await visit(await ctx.newPage(), url, "cold", o);
    return o.warm ? [cold, await visit(await ctx.newPage(), url, "warm", o)] : [cold];
  } finally {
    await ctx.close().catch(() => undefined);
  }
}

async function visit(page: Page, url: string, name: Visit["visit"], o: VisitOptions): Promise<Visit> {
  const cdp = await page.context().newCDPSession(page), errors: string[] = [];
  page.on("pageerror", (e) => void errors.push(e.message.split("\n")[0]!));
  await cdp.send("Network.enable");
  // A page of the site would keep a record of this run among the players', and ask its wiki's answers of a model.
  await cdp.send("Network.setBlockedURLs", { urls: ["*runlog*", "*/ask"] });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: o.line.ms, downloadThroughput: 1000 * o.line.kb, uploadThroughput: UP });

  // The browser's clock for files is not the page's: each request says both, and the first ties them.
  type Row = { url: string; type: string; from: number; to: number | null; bytes: number };
  const files = new Map<string, Row>();
  let clock = 0;
  const wall = (timestamp: number): number => 1000 * timestamp + clock;
  cdp.on("Network.requestWillBeSent", (e) => {
    if (clock === 0) clock = 1000 * (e.wallTime - e.timestamp);
    if (/^https?:/.test(e.request.url)) files.set(e.requestId, { url: e.request.url, type: e.type ?? "Other", from: wall(e.timestamp), to: null, bytes: 0 });
  });
  cdp.on("Network.dataReceived", (e) => void (files.has(e.requestId) && (files.get(e.requestId)!.bytes += e.encodedDataLength)));
  cdp.on("Network.loadingFinished", (e) => {
    const f = files.get(e.requestId);
    if (f !== undefined) [f.to, f.bytes] = [wall(e.timestamp), Math.max(f.bytes, e.encodedDataLength)];
  });
  cdp.on("Network.loadingFailed", (e) => void (files.has(e.requestId) && (files.get(e.requestId)!.to = wall(e.timestamp))));

  const film = o.out === null ? null : filmed(page, o.out, name);
  try {
    await page.goto(url, { waitUntil: "commit", timeout: TITLE_MS });
    const way = (): Promise<Way | null> => page.evaluate(() => (window as unknown as InPage).__slow.way());
    const watched = (): Promise<{ readonly w: Watched; readonly now: number }> => page.evaluate(() => ({ w: (({ origin, seen, pressed, asked, heard }) => ({ origin, seen, pressed, asked, heard }))((window as unknown as InPage).__slow), now: performance.now() }));
    const got = (origin: number): readonly Got[] => [...files.values()].map((f) => ({ ...f, from: f.from - origin, to: f.to === null ? null : f.to - origin }));
    const press = (at: Way): Promise<void> => (o.window.touch ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y));

    const begun = Date.now();
    let to = await way();
    while (to === null && Date.now() - begun < TITLE_MS) {
      await page.waitForTimeout(20);
      to = await way();
    }
    if (to !== null) {
      await page.waitForTimeout(o.after);
      to = (await way()) ?? to;
      await press(to);
    }
    const pressed = to?.name ?? null;
    let { w, now } = await watched(), read = readVisit(w, got(w.origin), now);
    for (const from = Date.now(); to !== null && Date.now() - from < WHOLE_MS; ) {
      if (read.whole !== null && now >= w.pressed[0]! + read.whole + AFTER_MS && (!o.music || (read.music.length > 0 && read.music.every((t) => t.to !== null && now > w.pressed[0]! + t.to + AFTER_MS)))) break;
      // A title with one button for a run leads to a page the run is chosen on.
      if (to.name === "new-run" && w.seen.at(-1)?.kind === "newRun") {
        const on = await way();
        if (on !== null && on.name !== "new-run") await press((to = on));
      }
      await page.waitForTimeout(150);
      await page.evaluate((urls) => (window as unknown as InPage).__slow.worn(urls), got(w.origin).filter((g) => g.to === null && isPicture(g) && (w.asked[g.url] ?? null)?.page !== true).map((g) => g.url));
      ({ w, now } = await watched());
      read = readVisit(w, got(w.origin), now);
    }
    const said: Visit = { visit: name, pressed, read, errors, watched: w, files: got(w.origin) };
    if (o.out !== null) writeFileSync(join(o.out, `${name}.json`), `${JSON.stringify(said, null, 1)}\n`);
    return said;
  } finally {
    await film?.();
    await page.close().catch(() => undefined);
  }
}

/** A picture of the page about each second, named by when it was taken. What this returns ends it. */
function filmed(page: Page, dir: string, name: string): () => Promise<void> {
  mkdirSync(dir, { recursive: true });
  const from = Date.now();
  let on = true;
  const all = (async () => {
    while (on) {
      const at = Date.now();
      await page.screenshot({ path: join(dir, `${name}-${((at - from) / 1000).toFixed(1).padStart(4, "0")}s.jpg`), type: "jpeg", quality: 60, timeout: 20_000 }).catch(() => undefined);
      await new Promise((go) => setTimeout(go, Math.max(50, 1000 - (Date.now() - at))));
    }
  })();
  return () => ((on = false), all);
}
