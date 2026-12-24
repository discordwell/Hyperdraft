// The build's id is of what the page is built from, never of the commit (vite.config.ts `buildFile`, app/build.ts).
// Regression (the HG check's open note, 2026-12-09; builder A's gate records): the build carried the commit, "-dirty"
// with any tracked change under yard/, inside the bundle, so the bundle's hashes, the page and the id the gate files its
// records under (loops/facts.ts `buildId`) moved with every commit and every dirty tree: one source built to
// a7c13088074d clean and cb1242528432 with a note changed, and a gate after any merge made its records again. Two builds
// of one source, as two commits name them, have one page; the commit is beside it in build.json, where the page reads
// it for the run log's header and its title.

import { readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { build } from "vite";
import { afterAll, describe, expect, it } from "vitest";
import { BUILD_FILE, readBuild } from "../src/app/build.ts";
import { testDir } from "../../tmp/src/test.ts";

const SHELL = join(import.meta.dirname, "..");
const out = testDir("yard-build-id-");
afterAll(() => rmSync(out, { recursive: true, force: true }));

/** The stub built as the commit `commit` names it, into a folder of its own; `changed`: with one more word in this source. */
async function builtAt(commit: string, changed?: string): Promise<string> {
  const dir = join(out, commit);
  const was = { game: process.env["YARD_GAME"], commit: process.env["VITE_YARD_COMMIT"] };
  process.env["YARD_GAME"] = "stub";
  process.env["VITE_YARD_COMMIT"] = commit;
  try {
    const word = { name: "one-more-word", transform: (code: string, id: string) => (changed !== undefined && id.endsWith(changed) ? `${code}\nglobalThis.oneMoreWord = 1;\n` : undefined) };
    await build({ root: SHELL, configFile: join(SHELL, "vite.config.ts"), logLevel: "error", plugins: [word], build: { outDir: dir, emptyOutDir: true, sourcemap: false } });
  } finally {
    for (const [k, v] of [["YARD_GAME", was.game], ["VITE_YARD_COMMIT", was.commit]] as const) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
  return dir;
}

const readBuildFile = (dir: string) => JSON.parse(readFileSync(join(dir, BUILD_FILE), "utf8")) as { commit: string; page: string };

describe("the build's id", () => {
  it("is the same for two builds of one source, whatever commit each names, and the commit stands beside the page", async () => {
    const a = await builtAt("aaaaaaaa");
    const b = await builtAt("bbbbbbbb-dirty");
    // The page and every script it loads are the same, byte for byte.
    expect(readFileSync(join(b, "index.html"), "utf8")).toBe(readFileSync(join(a, "index.html"), "utf8"));
    const assets = (d: string) => readdirSync(join(d, "assets")).sort();
    expect(assets(b)).toEqual(assets(a));
    for (const f of assets(a)) expect(readFileSync(join(a, "assets", f), "utf8").includes("aaaaaaaa"), f).toBe(false);
    // Where a person reads it, beside the page's first script, by which a page left open finds a newer build (app/newest.ts).
    const page = /<(?:script type="module"[^>]* src|link [^>]*data-early-script href)="\.\/([^"]+)"/.exec(readFileSync(join(a, "index.html"), "utf8"))![1]!;
    expect(assets(a)).toContain(page.replace("assets/", ""));
    expect(JSON.parse(readFileSync(join(a, BUILD_FILE), "utf8"))).toEqual({ commit: "aaaaaaaa", page });
    expect(JSON.parse(readFileSync(join(b, BUILD_FILE), "utf8"))).toEqual({ commit: "bbbbbbbb-dirty", page });
  }, 120_000);

  // Regression (2026-12-23): the scripts asked for each other by their files' names, so one word changed in the shell
  // gave nearly every file a new name, and a player with yesterday's build fetched 650 to 730 KB again, on the owner's
  // line nine seconds, several times a day.
  it("changes with one source, and of the scripts only the file that holds it and the page's own start are new", async () => {
    const was = await builtAt("cccccccc");
    const is = await builtAt("dddddddd", join("shell", "src", "ui", "settings.ts"));
    const scripts = (d: string) => readdirSync(join(d, "assets")).filter((f) => f.endsWith(".js"));
    const anew = scripts(is).filter((f) => !scripts(was).includes(f)).map((f) => f.replace(/-[\w-]{8}\.js$/, "")).sort();
    expect(scripts(is).length).toBeGreaterThan(3);
    expect(anew).toEqual(["index", "shell"]);
    // An open page finds the newer build by its start's name, which would stay without build-file.ts.
    const page = (d: string) => readBuildFile(d).page;
    expect(page(is)).not.toBe(page(was));
  }, 120_000);

  it("is read by the page from the file beside it, and is nothing without one", async () => {
    const answer = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
    const read = (get: typeof fetch) => readBuild("http://x/play/", get);
    expect(await read(answer(200, { commit: "9aaf9a8a-dirty", page: "assets/index-Bf3x_-9Q.js" }))).toEqual({ commit: "9aaf9a8a-dirty", page: "assets/index-Bf3x_-9Q.js" });
    // Its files come from a second place (scripts/roguelike/from-elsewhere.mjs): named whole.
    expect(await read(answer(200, { commit: "9aaf9a8a", page: "https://files.example/assets/index-Bf3x_-9Q.js" }))).toEqual({ commit: "9aaf9a8a", page: "https://files.example/assets/index-Bf3x_-9Q.js" });
    expect(await read(answer(200, { commit: "9aaf9a8a", page: "javascript:alert(1).js" }))).toEqual({ commit: "9aaf9a8a", page: null });
    // An earlier build's file names no script.
    expect(await read(answer(200, { commit: "9aaf9a8a" }))).toEqual({ commit: "9aaf9a8a", page: null });
    expect(await read(answer(404, null))).toBeNull();
    expect(await read(answer(200, { commit: "<script>", page: 'x" onload="' }))).toEqual({ commit: null, page: null });
    expect(await read((async () => { throw new Error("offline"); }) as unknown as typeof fetch)).toBeNull();
  });
});
