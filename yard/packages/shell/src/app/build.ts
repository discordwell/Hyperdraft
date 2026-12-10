// The build's commit, where a person reads it: the run log's header (BRIEF 5.13), the page's title and a variant's mark.
// The build writes it beside the page as `build.json` (vite.config.ts `buildFile`) and the page reads it as it starts,
// so it is never in the bundle: the bundle's hashes, and so the build's id (loops/facts.ts `buildId`), are of the source
// alone, and two builds of one source have one id whatever the commit.

/** What `build.json` holds. */
export type BuildFile = { readonly commit: string | null };

/** The file's name beside the page. */
export const BUILD_FILE = "build.json";

/** How long the page waits for the file as it starts before it goes on without a commit. */
const WAIT_MS = 2000;

/**
 * The commit `build.json` beside the page names ("-dirty" when built with changes), or null: no file (a page served
 * without it, a test), one that does not answer in time, or one that names none.
 */
export async function readBuildCommit(base: string, get: typeof fetch = fetch): Promise<string | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), WAIT_MS);
  try {
    const r = await get(new URL(BUILD_FILE, base), { signal: stop.signal, cache: "no-store" });
    if (!r.ok) return null;
    const body = (await r.json()) as Partial<BuildFile> | null;
    const commit = body?.commit;
    return typeof commit === "string" && /^[0-9a-z][0-9a-z.-]{0,63}$/i.test(commit) ? commit : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
