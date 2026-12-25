// A game's files from a second, faster place (scripts/roguelike/from-elsewhere.mjs; 2026-12-24): what a player's page names
// there, what is laid out to be sent, and the proof that it lies there. The page at work: gfx/input/elsewhere.touch.spec.ts.

import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import type { Elsewhere, Place } from "../gfx/input/elsewhere-page.ts";
import { PROGRAM, place, plant } from "../gfx/input/elsewhere-page.ts";

/** The small build laid out in a folder of its own, with `more` in it. */
function built(more: Readonly<Record<string, string>> = {}): string {
  const dir = testDir("elsewhere-build-");
  plant(dir, "template");
  for (const [name, text] of Object.entries(more)) writeFileSync(join(dir, name), text);
  return dir;
}
const run = (...args: string[]): Promise<{ readonly code: number; readonly out: string }> =>
  promisify(execFile)(process.execPath, [PROGRAM, ...args]).then((r) => ({ code: 0, out: r.stdout + r.stderr }), (e: { code: number; stdout: string; stderr: string }) => ({ code: e.code, out: e.stdout + e.stderr }));
const ends: Place[] = [];
afterEach(async () => void (await Promise.all(ends.splice(0).map((p) => p.close()))));

// A copy of `yard` alone has none of the site's scripts.
describe.skipIf(!existsSync(PROGRAM))("a game's files from a second place", () => {
  it("are all named there, and here only as a second way; the browser asks for none before the page knows which", async () => {
    const THERE = "https://other.example/", dir = built(), files = ((await import(PROGRAM)) as Elsewhere).secondFiles(dir, THERE), page = files["index.html"]!;
    const open = page.indexOf("<script>") + "<script>".length, end = page.indexOf("</script>", open), rest = page.slice(end);
    expect(page.slice(0, open)).not.toContain("assets/");
    expect(() => new Function(page.slice(open, end))).not.toThrow();
    const map = /<script type="importmap">(.*?)<\/script>/.exec(rest)![1]!, face = `src: url("${THERE}assets/own-aaaaaaaa.woff2") format("woff2"),url("./assets/own-aaaaaaaa.woff2") format("woff2")`;
    expect(Object.keys((JSON.parse(map) as { readonly imports: object }).imports)).toEqual(expect.arrayContaining(["./assets/part.js", `${THERE}assets/part.js`]));
    expect(rest).toContain(face);
    expect(rest.replace(map, "").replace(face, "")).not.toContain("./assets/");
    // A sheet's address in the page's words was asked for ahead of its script (Chromium, 2026-12-24).
    expect(rest).not.toMatch(/sheet-aaaaaaaa\.css|<script type="module"[^>]* src=/);
    expect(JSON.parse(files["build.json"]!)).toEqual({ commit: "aaaaaaaa", page: `${THERE}assets/index-aaaaaaaa.js` });
    expect(readFileSync(join(dir, "index.html"), "utf8")).not.toContain("other.example");
  });

  it("of the last builds lie in one folder, so a page left open has its own; one name never holds two files", async () => {
    const into = join(testDir("elsewhere-pack-"), "game"), has = (name: string) => existsSync(join(into, name));
    await run("pack", built({ "assets/old-aaaaaaaa.json": "1", "assets/index-aaaaaaaa.js.map": "a map" }), into);
    const two = built({ "assets/new-bbbbbbbb.json": "2" });
    await run("pack", two, into);
    expect(["assets/index-aaaaaaaa.js", "assets/old-aaaaaaaa.json", "assets/new-bbbbbbbb.json", "index.html", "assets/index-aaaaaaaa.js.map"].map(has)).toEqual([true, true, true, false, false]);
    await run("pack", two, into, "--keep", "1");
    expect([has("assets/old-aaaaaaaa.json"), has("assets/new-bbbbbbbb.json")]).toEqual([false, true]);
    expect(await run("pack", built({ "assets/told-aaaaaaaa.json": `{"told":"else"}` }), into)).toMatchObject({ code: 1, out: expect.stringContaining("assets/told-aaaaaaaa.json is another file") });
  });

  it("are proved to lie there byte for byte, and open to a page of another address, before a page names them", async () => {
    const dir = built(), into = join(testDir("elsewhere-prove-"), "game");
    await run("pack", dir, into);
    const there = await place(into, ((await import(PROGRAM)) as Elsewhere).HEADERS), bare = await place(into, {});
    ends.push(there, bare);
    const prove = async (of: string, at: Place, says: string) => expect(await run("prove", of, `http://localhost:${at.port}/`)).toMatchObject({ code: says === "byte for byte" ? 0 : 1, out: expect.stringContaining(says) });
    await prove(dir, there, "byte for byte");
    await prove(dir, bare, "without Access-Control-Allow-Origin: *");
    await prove(built({ "assets/told-aaaaaaaa.json": `{"told":"something else"}` }), there, "assets/told-aaaaaaaa.json: other bytes than the build's");
    await there.answers(["assets/later-aaaaaaaa.js"]);
    await prove(dir, there, "assets/later-aaaaaaaa.js: 404");
  });
});
