// `pnpm yard slow --game <id>`: the first minute of a game on the owner's line (harness/run/slow.ts): how long until its title
// can be pressed, and from the press until the first page of the run, or the story it opens with, stands whole. Advice; it
// holds nothing.
//
//   pnpm yard slow --game ID [--at URL | --site DIR] [--window 1728x934] [--warm] [--kb 130] [--ms 350] [--after 0] [--music] [--out DIR]
//
// --at URL     a page served somewhere, the live one too: no record of the run is sent
// --site DIR   a finished build, in place of one made now as the site makes it (harness/run/site-copy.ts)
// --window     with a `t` behind it a finger's (844x390t)
// --warm       a second visit too, by the same browser: it has the files and the run of the first
// --kb, --ms   what the line brings a second, and how long an answer takes to begin
// --after      how long the title is looked at before the press, ms
// --music      watched on until the music that was asked for has come, at most a minute
// --out DIR    each visit as JSON, and a picture of each second
// --beside     in a browser beside the machine's one (packages/lock), as `yard playable` asks
//
// Exits 0 whatever it found, 2 where it was asked wrongly, 75 where the machine gave no browser.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { Browser } from "../../loops/whole.ts";
import { MACHINE_EXIT } from "../../loops/steps.ts";
import { ManifestError, readManifest } from "../../packages/core/node/manifest.ts";
import { BROWSER_COVER_ENV, withBrowser } from "../../packages/lock/src/index.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { tempDir } from "../../packages/tmp/src/index.ts";
import { buildAsSite } from "../run/site-copy.ts";
import { serveAsSite } from "../run/site-serve.ts";
import { adviceOf, madeOf } from "../run/slow-read.ts";
import { SOFTWARE_GL, visits, windowOf } from "../run/slow.ts";
import { TARGETS } from "../targets.ts";

export const about = "--game <id> [--at <url> | --site <dir>] [--warm]: on a slow line, the seconds to the title and from the press to the first whole page, and what they are made of";

/** Has git bring the pictures of the store into the copy a build is made from. A machine may be set to leave them out of its checkouts. */
const WITH_PICTURES = { GIT_CONFIG_COUNT: "2", GIT_CONFIG_KEY_0: "filter.lfs.smudge", GIT_CONFIG_VALUE_0: "git-lfs smudge -- %f", GIT_CONFIG_KEY_1: "filter.lfs.process", GIT_CONFIG_VALUE_1: "git-lfs filter-process" } as const;

/** Of a build's pictures, how many are the store's pointers: such a page comes much too soon. */
function pointersIn(site: string): { readonly pointers: number; readonly pictures: number } {
  const dir = join(site, "assets"), pictures = (existsSync(dir) ? readdirSync(dir) : []).filter((f) => /\.(?:webp|png|jpe?g|avif)$/.test(f));
  return { pictures: pictures.length, pointers: pictures.filter((f) => statSync(join(dir, f)).size < 1000 && readFileSync(join(dir, f), "utf8").startsWith("version https://git-lfs")).length };
}

const GOALS = { title: TARGETS["slow.title"].value, whole: TARGETS["slow.whole"].value } as const;

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, at: { type: "string" }, site: { type: "string" }, window: { type: "string", default: "1728x934" }, warm: { type: "boolean", default: false }, kb: { type: "string", default: "130" }, ms: { type: "string", default: "350" }, after: { type: "string", default: "0" }, music: { type: "boolean", default: false }, out: { type: "string" }, beside: { type: "boolean", default: false } } });
  const window = windowOf(v.window), line = { kb: Number(v.kb), ms: Number(v.ms) }, after = Number(v.after);
  if ((v.game === undefined && v.at === undefined) || window === null || !(line.kb > 0) || !(line.ms >= 0) || !(after >= 0)) {
    console.error("usage: pnpm yard slow --game <id> [--at <url> | --site <dir>] [--window 1728x934] [--warm] [--kb 130] [--ms 350] [--after 0] [--music] [--out <dir>]");
    return 2;
  }
  let site = v.site;
  if (v.at === undefined && site === undefined) {
    try {
      const m = readManifest(v.game!);
      site = join(tempDir("yard-slow-"), "site");
      Object.assign(process.env, WITH_PICTURES);
      buildAsSite(m, site);
    } catch (e) {
      if (!(e instanceof ManifestError)) throw e;
      console.error(`slow: ${e.message}`);
      return 2;
    }
  }
  const { pointers, pictures } = site === undefined ? { pointers: 0, pictures: 0 } : pointersIn(site);
  const measure = async (env: NodeJS.ProcessEnv): Promise<number> => {
    Object.assign(process.env, env);
    const server = v.at === undefined ? await serveAsSite(0, site!) : null;
    try {
      let browser: Browser;
      try {
        browser = await launch([SOFTWARE_GL, ...(server === null ? [] : [server.trust])]);
      } catch (e) {
        console.error(`slow: no browser could be started: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
        return MACHINE_EXIT;
      }
      try {
        for (const { visit, pressed, read, errors } of await visits(browser, v.at ?? server!.url, { line, window, after, warm: v.warm, music: v.music, out: v.out === undefined ? null : resolve(v.out) })) {
          const [first, ...rest] = adviceOf(read, line, GOALS);
          console.log(`${v.game ?? v.at}, ${visit === "cold" ? "a first visit" : "a second visit"}, ${window.said}${pressed === null ? "" : `, ${pressed} pressed`}\n  ${first}`);
          for (const l of [...rest, ...(pointers === 0 ? [] : [`The numbers are too good: ${pointers} of the build's ${pictures} pictures were not fetched here (git lfs)`]), ...madeOf(read), ...errors.slice(0, 3).map((e) => `the page threw: ${e}`)]) console.log(`  ${l}`);
        }
        return 0;
      } finally {
        await browser.close();
      }
    } finally {
      server?.close();
    }
  };
  return v.beside ? measure({ [BROWSER_COVER_ENV]: "1" }) : withBrowser(`the slow line of ${v.game ?? "a page"}`, measure);
}
