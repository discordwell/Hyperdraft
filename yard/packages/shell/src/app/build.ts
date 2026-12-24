// The build's commit, where a person reads it: the run log's header (BRIEF 5.13), the page's title and a variant's mark.
// The build writes it beside the page as `build.json` (node/build-file.ts) and the page reads it as it starts,
// so it is never in the bundle: the bundle's hashes, and so the build's id (loops/facts.ts `buildId`), are of the source
// alone, and two builds of one source have one id whatever the commit.
//
// The file names the page's first script too, by which a page left open finds that another build stands at its address
// now (newest.ts).

/** What `build.json` holds. */
export type BuildFile = {
  readonly commit: string | null;
  /** The page's first script by its address from the page, or by its whole one where the files come from a second place (scripts/roguelike/from-elsewhere.mjs); named by a hash of all it was built from; null in a file an earlier build wrote. */
  readonly page: string | null;
};

/** The file's name beside the page. */
export const BUILD_FILE = "build.json";

/** How long the page waits for the file as it starts before it goes on without a commit. */
const WAIT_MS = 2000;

/** What the file beside the page says now, or null: no file (a page served without it, a test), or one that does not answer in time. */
export async function readBuild(base: string, get: typeof fetch = fetch): Promise<BuildFile | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), WAIT_MS);
  try {
    const r = await get(new URL(BUILD_FILE, base), { signal: stop.signal, cache: "no-store" });
    if (!r.ok) return null;
    const { commit, page } = ((await r.json()) ?? {}) as Partial<Record<keyof BuildFile, unknown>>;
    return {
      commit: typeof commit === "string" && /^[0-9a-z][0-9a-z.-]{0,63}$/i.test(commit) ? commit : null,
      page: typeof page === "string" && /^(?:https?:\/\/[\w.:-]+\/)?[\w./-]{1,200}$/.test(page) ? page : null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
