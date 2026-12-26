// What a new build costs a player who has the one before it (vite.config.ts). Two bugs. 2026-12-09: the commit stood inside
// the scripts, so each merge made every file new. 2026-12-23: the scripts asked for each other by their files' names, so one
// word changed in the shell gave nearly every file a new name, and 650 to 730 KB came again, nine seconds on the owner's line.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "vite";
import { expect, it, vi } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { BUILD_FILE } from "../src/app/build.ts";

const SHELL = join(import.meta.dirname, "..");

/** The stub built as the commit `commit` names it, with one more word in the source `changed` ends in. */
async function builtAt(commit: string, changed: string | null) {
  const dir = join(testDir("yard-build-id-"), commit);
  vi.stubEnv("YARD_GAME", "stub");
  vi.stubEnv("VITE_YARD_COMMIT", commit);
  const word = { name: "one-more-word", transform: (code: string, id: string) => (changed !== null && id.endsWith(changed) ? `${code}\nglobalThis.oneMoreWord = 1;\n` : undefined) };
  await build({ root: SHELL, configFile: join(SHELL, "vite.config.ts"), logLevel: "error", plugins: [word], build: { outDir: dir, emptyOutDir: true, sourcemap: false } });
  const read = (f: string) => readFileSync(join(dir, f), "utf8");
  return { read, assets: readdirSync(join(dir, "assets")), says: JSON.parse(read(BUILD_FILE)) as { readonly commit: string; readonly page: string } };
}

it("one word changed makes new the file that holds it and the page's own start, and the commit makes none", { timeout: 240_000 }, async () => {
  const was = await builtAt("aaaaaaaa", null), is = await builtAt("bbbbbbbb-dirty", join("shell", "src", "ui", "settings.ts"));
  expect(is.assets.length).toBeGreaterThan(4);
  expect(is.assets.filter((f) => !was.assets.includes(f)).map((f) => f.replace(/-[\w-]{8}\.\w+$/, "")).sort()).toEqual(["index", "shell"]);
  for (const f of ["index.html", ...was.assets.map((x) => `assets/${x}`)]) expect(was.read(f).includes("aaaaaaaa"), f).toBe(false);
  // Beside the page stand the commit, and the start by whose name a page left open finds the newer build.
  expect([was.says.commit, is.says.commit]).toEqual(["aaaaaaaa", "bbbbbbbb-dirty"]);
  expect(was.assets).toContain(was.says.page.replace("assets/", ""));
  expect(is.says.page).not.toBe(was.says.page);
});
