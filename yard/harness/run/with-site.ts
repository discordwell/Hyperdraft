// A build in a browser as a player gets it from the site, for the commands that open one and say what they met there
// (`yard slow`, `yard listen`): the build made as the site makes it unless there is one, its server, and the browser.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { MACHINE_EXIT } from "../../loops/steps.ts";
import type { Browser } from "../../loops/whole.ts";
import { ManifestError, readManifest } from "../../packages/core/node/manifest.ts";
import { BROWSER_COVER_ENV, withBrowser } from "../../packages/lock/src/index.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { tempDir } from "../../packages/tmp/src/index.ts";
import { buildAsSite } from "./site-copy.ts";
import { serveAsSite } from "./site-serve.ts";

/** Has git bring the pictures of the store into the copy a build is made from. A machine may be set to leave them out of its checkouts. */
const WITH_PICTURES = { GIT_CONFIG_COUNT: "2", GIT_CONFIG_KEY_0: "filter.lfs.smudge", GIT_CONFIG_VALUE_0: "git-lfs smudge -- %f", GIT_CONFIG_KEY_1: "filter.lfs.process", GIT_CONFIG_VALUE_1: "git-lfs filter-process" } as const;

/** Of a build's pictures, how many are the store's pointers: such a page comes much too soon. */
function pointersIn(site: string): { readonly pointers: number; readonly pictures: number } {
  const dir = join(site, "assets"), pictures = (existsSync(dir) ? readdirSync(dir) : []).filter((f) => /\.(?:webp|png|jpe?g|avif)$/.test(f));
  return { pictures: pictures.length, pointers: pictures.filter((f) => statSync(join(dir, f)).size < 1000 && readFileSync(join(dir, f), "utf8").startsWith("version https://git-lfs")).length };
}

export type Site = {
  /** The command that asks, which begins what is said of a failure. */
  readonly command: string;
  /** Why the browser is wanted, for who waits for it. */
  readonly why: string;
  /** One of `at`, `site` and `game`: a page served somewhere, a finished build, or the game to build. */
  readonly at?: string | undefined;
  readonly site?: string | undefined;
  readonly game?: string | undefined;
  /** In a browser beside the machine's one (packages/lock), as `yard playable` asks. */
  readonly beside: boolean;
  /** What the browser is started with. */
  readonly flags: readonly string[];
};

/** Runs `use` on the page. Its exit, or 2 where there is no such game, 75 where the machine gave no browser. */
export async function withSite(o: Site, use: (browser: Browser, url: string, lacks: { readonly pointers: number; readonly pictures: number }) => Promise<void>): Promise<number> {
  let site = o.site;
  if (o.at === undefined && site === undefined) {
    try {
      const m = readManifest(o.game!);
      site = join(tempDir(`yard-${o.command}-`), "site");
      Object.assign(process.env, WITH_PICTURES);
      buildAsSite(m, site);
    } catch (e) {
      if (!(e instanceof ManifestError)) throw e;
      console.error(`${o.command}: ${e.message}`);
      return 2;
    }
  }
  const lacks = site === undefined ? { pointers: 0, pictures: 0 } : pointersIn(site);
  const opened = async (env: NodeJS.ProcessEnv): Promise<number> => {
    Object.assign(process.env, env);
    const server = o.at === undefined ? await serveAsSite(0, site!) : null;
    try {
      let browser: Browser;
      try {
        browser = await launch([...o.flags, ...(server === null ? [] : [server.trust])]);
      } catch (e) {
        console.error(`${o.command}: no browser could be started: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
        return MACHINE_EXIT;
      }
      try {
        await use(browser, o.at ?? server!.url, lacks);
        return 0;
      } finally {
        await browser.close();
      }
    } finally {
      server?.close();
    }
  };
  return o.beside ? opened({ [BROWSER_COVER_ENV]: "1" }) : withBrowser(o.why, opened);
}
