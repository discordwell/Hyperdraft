// `pnpm yard film check NAME [URL]`: the game plays itself for a while in the film's browser, and one line says how loud it
// is, how long its music was away, and which pages changed in one frame. `pnpm yard playable` says it of every build.
// Advice, never a gate (yardkit, 2026-12-23: asked of each build that is hosted).

import { execFile } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { graphicsOf } from "../../loops/client.ts";
import { needClient } from "../../loops/steps.ts";
import { type Page, pastPanels } from "../../loops/whole.ts";
import { perform, still } from "../../packages/shell/gfx/drive.ts";
import { serve } from "../../packages/shell/gfx/serve.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import type { ShellHooks } from "../../packages/shell/src/page.ts";
import { filmBrowser, filmNeeds } from "./needs.ts";

type Seen = { readonly cuts: string[]; readonly pages: string[]; hole: number; on: string; music: boolean };
type Win = { readonly __yard: ShellHooks; __seen: Seen };

/** What stands in the page meanwhile: hears each change of page, and whether any music plays. */
function watch(): void {
  const seen: Seen = { cuts: [], pages: [], hole: 0, on: "", music: false };
  (window as unknown as Win).__seen = seen;
  const kind = () => document.body.getAttribute("data-page-kind") ?? "a page of its own";
  let was = kind(), quiet = 0;
  new MutationObserver(() => {
    const now = kind(), change = `${was} to ${now}`;
    if (now === was) return;
    was = now;
    seen.pages.push(now);
    // A change that takes its time stands on the root while it lasts (packages/shell/src/app/turn.ts), or the game brings
    // the page in itself, piece by piece; a button's own shade as it is pressed is a transition, and no part of it.
    if (document.documentElement.hasAttribute("data-turn-from")) return;
    const comes = () => document.getAnimations().some((a) => a.playState === "running" && !(a instanceof CSSTransition) && a.effect?.getComputedTiming().iterations !== Infinity);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!comes() && !seen.cuts.includes(change)) seen.cuts.push(change);
    }));
  }).observe(document.body, { attributes: true, attributeFilter: ["data-page-kind"] });
  setInterval(() => {
    const a = (window as unknown as Win).__yard.audio();
    if (a?.context !== "running") return;
    if (a.beds.some((b) => b.playing)) return void ([seen.music, quiet] = [true, 0]);
    quiet += 0.25;
    if (quiet > seen.hole) [seen.hole, seen.on] = [quiet, was];
  }, 250);
}

/** Plays from the title for `seconds`, by the game's own gestures: into the next page where an act leads there, else any act. The film's browser calls it. */
export async function play(page: Page, seconds: number): Promise<Seen> {
  const end = Date.now() + seconds * 1000;
  await page.evaluate(watch);
  await still(page, 10_000).catch(() => undefined);
  // A title that has the difficulties itself begins a run at one press.
  const direct = (await page.locator('[data-control="new-regular"]').count()) > 0;
  for (const control of direct ? ["new-regular"] : ["new-run", "start"]) {
    await still(page, 10_000).catch(() => undefined);
    await page.locator(`[data-control="${control}"]`).first().click({ timeout: 5000 }).catch(() => undefined);
    await page.waitForTimeout(900);
  }
  for (let n = 1; Date.now() < end; n++) {
    await still(page, 8000).catch(() => undefined);
    await pastPanels(page).catch(() => undefined);
    const key = await page.evaluate((n) => {
      const all = (window as unknown as Win).__yard.ahead(), here = document.body.getAttribute("data-page-kind");
      const on = all.find((a) => a.page !== here && a.page !== "ending") ?? all[(n * 7) % Math.max(1, all.length)];
      return on?.key ?? null;
    }, n);
    if (key === null) await page.locator("[data-move-on]:visible").last().click({ timeout: 2000 }).catch(() => undefined);
    else await perform(page, key).catch(() => page.evaluate((k) => (window as unknown as Win).__yard.act(k), key));
    await page.waitForTimeout(500);
  }
  return page.evaluate(() => (window as unknown as Win).__seen);
}

/** The line, from what the session's sound measured (look.py `session`) and what the page showed. */
export function lineOf(seconds: number, loudness: { readonly lufs: number | null; readonly truePeakDb: number | null }, seen: Seen): string {
  const loud = loudness.lufs === null ? "it makes no sound" : `${loudness.lufs} LUFS${loudness.lufs < -20 || loudness.lufs > -16 ? " (BAR.md asks -20 to -16)" : ""}, true peak ${loudness.truePeakDb} dB`;
  const hole = !seen.music ? "no music played in this build" : `the longest hole in its music ${seen.hole} s${seen.hole > 0 ? ` (${seen.on})` : ""}`;
  return `${seconds} s of play: ${loud}; ${hole}; ${seen.cuts.length === 0 ? "no page changed in one frame" : `changed in one frame: ${seen.cuts.join(", ")}`} (${seen.pages.length} page changes)`;
}

const FILM = fileURLToPath(new URL("film.mjs", import.meta.url));

/** Plays the page at `url` and says the line; throws where the machine has no place for a browser, or no page opens. */
export async function filmCheck(id: string, url: string, seconds = 45): Promise<string> {
  const { python, ffmpeg } = filmNeeds(), browser = filmBrowser(), name = `${id}-check`;
  const env = { ...process.env, FILM_PYTHON: python, FILM_FFMPEG: ffmpeg, ...(browser === undefined ? {} : { FILM_BROWSER: browser }) };
  const film = (...args: string[]) => new Promise<string>((ok, no) => execFile(process.execPath, [FILM, ...args], { env, maxBuffer: 1 << 24 }, (e, out, err) => (e === null ? ok(out) : no(new Error(`${out}${err}`.trim().split("\n")[0])))));
  await film("start", name, url, "--fresh", "--seed", "7", "--wait", "5");
  let said = "";
  try {
    said = await film("do", name, `return (await import(${JSON.stringify(import.meta.url)})).play(page, ${seconds})`);
  } finally {
    const session = /the session: (.*)/.exec(await film("stop", name))?.[1];
    if (session !== undefined && said !== "") said = lineOf(seconds, (JSON.parse(readFileSync(join(session, "session.json"), "utf8")) as { readonly loudness: Parameters<typeof lineOf>[1] }).loudness, JSON.parse(said.slice(0, said.indexOf("\n}") + 2)) as Seen);
    // A check is no film: nothing of it is looked at again.
    if (session !== undefined) rmSync(fileURLToPath(new URL(`../../loops/.cache/${name}`, import.meta.url)), { recursive: true, force: true });
  }
  return said;
}

// `node harness/film/check.ts --game ID [--site DIR]`: a part of `yard playable`, on the build it has made.
if (import.meta.main) {
  const { values } = parseArgs({ options: { game: { type: "string" }, site: { type: "string" } } });
  const m = readManifest(values.game!);
  const server = await serve(0, values.site ?? graphicsOf(m, needClient(m, "film check")).dist);
  try {
    console.log(await filmCheck(m.id, `${server.url}index.html`));
  } finally {
    server.close();
  }
}
