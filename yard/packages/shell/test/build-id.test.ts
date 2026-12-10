// The build's id is of what the page is built from, never of the commit (vite.config.ts `buildFile`, app/build.ts).
// Regression (the HG check's open note, 2026-12-09; builder A's gate records): the build carried the commit, "-dirty"
// with any tracked change under yard/, inside the bundle, so the bundle's hashes, the page and the id the gate files its
// records under (loops/facts.ts `buildId`) moved with every commit and every dirty tree: one source built to
// a7c13088074d clean and cb1242528432 with a note changed, and a gate after any merge made its records again. Two builds
// of one source, as two commits name them, have one page; the commit is beside it in build.json, where the page reads
// it for the run log's header and its title.

import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "vite";
import { afterAll, describe, expect, it } from "vitest";
import { BUILD_FILE, readBuildCommit } from "../src/app/build.ts";

const SHELL = join(import.meta.dirname, "..");
const out = mkdtempSync(join(tmpdir(), "yard-build-id-"));
afterAll(() => rmSync(out, { recursive: true, force: true }));

/** The stub built as the commit `commit` names it, into a folder of its own. */
async function builtAt(commit: string): Promise<string> {
  const dir = join(out, commit);
  const was = { game: process.env["YARD_GAME"], commit: process.env["VITE_YARD_COMMIT"] };
  process.env["YARD_GAME"] = "stub";
  process.env["VITE_YARD_COMMIT"] = commit;
  try {
    await build({ root: SHELL, configFile: join(SHELL, "vite.config.ts"), logLevel: "error", build: { outDir: dir, emptyOutDir: true, sourcemap: false } });
  } finally {
    for (const [k, v] of [["YARD_GAME", was.game], ["VITE_YARD_COMMIT", was.commit]] as const) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
  return dir;
}

describe("the build's id", () => {
  it("is the same for two builds of one source, whatever commit each names, and the commit stands beside the page", async () => {
    const a = await builtAt("aaaaaaaa");
    const b = await builtAt("bbbbbbbb-dirty");
    // The page and every script it loads are the same, byte for byte.
    expect(readFileSync(join(b, "index.html"), "utf8")).toBe(readFileSync(join(a, "index.html"), "utf8"));
    const assets = (d: string) => readdirSync(join(d, "assets")).sort();
    expect(assets(b)).toEqual(assets(a));
    for (const f of assets(a)) expect(readFileSync(join(a, "assets", f), "utf8").includes("aaaaaaaa"), f).toBe(false);
    // Where a person reads it.
    expect(JSON.parse(readFileSync(join(a, BUILD_FILE), "utf8"))).toEqual({ commit: "aaaaaaaa" });
    expect(JSON.parse(readFileSync(join(b, BUILD_FILE), "utf8"))).toEqual({ commit: "bbbbbbbb-dirty" });
  }, 120_000);

  it("is read by the page from the file beside it, and is nothing without one", async () => {
    const answer = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
    expect(await readBuildCommit("http://x/play/", answer(200, { commit: "9aaf9a8a-dirty" }))).toBe("9aaf9a8a-dirty");
    expect(await readBuildCommit("http://x/play/", answer(404, null))).toBeNull();
    expect(await readBuildCommit("http://x/play/", answer(200, { commit: "<script>" }))).toBeNull();
    expect(await readBuildCommit("http://x/play/", (async () => { throw new Error("offline"); }) as unknown as typeof fetch)).toBeNull();
  });
});
