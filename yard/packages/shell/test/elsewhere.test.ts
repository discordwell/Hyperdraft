// A game's files from a second, faster place (scripts/roguelike/from-elsewhere.mjs; the Mac, 2026-12-24): what the second
// page names, what is laid out to be sent there, and how it is proved to lie there. The page at work, in both browsers:
// gfx/input/elsewhere.touch.spec.ts.

import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import type { Elsewhere, Place, Way } from "../gfx/input/elsewhere-page.ts";
import { PROGRAM, place, plant } from "../gfx/input/elsewhere-page.ts";
import { readBuild } from "../src/app/build.ts";

const THERE = "https://other.example/";

// A copy of `yard` alone has none of the site's scripts.
describe.skipIf(!existsSync(PROGRAM))("a game's files from a second place", () => {
  let program: Elsewhere;
  beforeAll(async () => void (program = (await import(PROGRAM)) as Elsewhere));

  /** The small build laid out in a folder of its own, with `more` in it and its page's words told apart by it. */
  const built = (way: Way = "template", more: Readonly<Record<string, string>> = {}): string => {
    const dir = testDir("elsewhere-build-");
    plant(dir, way);
    for (const [name, text] of Object.entries(more)) writeFileSync(join(dir, name), text);
    return dir;
  };
  /** The page of the build in `dir`, in its parts: what stands in its head before anything else, and the rest. */
  const second = (dir: string, address = THERE) => {
    const files = program.secondFiles(dir, address), page = files["index.html"]!;
    const open = page.indexOf("<script>") + "<script>".length, end = page.indexOf("</script>", open);
    return { files, page, part: page.slice(open, end), before: page.slice(0, open), rest: page.slice(end) };
  };

  for (const way of ["template", "tag"] as const)
    it(`has a page that names every file there, and here only as a second way (${way})`, () => {
      const { page, part, before, rest } = second(built(way));
      // Nothing is asked for before the page's own part stands, and that part is a program whole.
      expect(before).not.toContain("assets/");
      expect(before).toMatch(/<head>\s*<meta charset="utf-8">\s*<script>$/);
      expect(() => new Function(part)).not.toThrow();
      expect(part).toContain(`"${THERE}", /^assets\\//, "assets/index-aaaaaaaa.js"`);
      const map = JSON.parse(/<script type="importmap">(.*?)<\/script>/.exec(rest)![1]!) as { readonly imports: Readonly<Record<string, string>> };
      expect(map.imports).toEqual({
        "./assets/part.js": "./assets/part-aaaaaaaa.js", "./assets/later.js": "./assets/later-aaaaaaaa.js",
        [`${THERE}assets/part.js`]: `${THERE}assets/part-aaaaaaaa.js`, [`${THERE}assets/later.js`]: `${THERE}assets/later-aaaaaaaa.js`,
      });
      const face = `src: url("${THERE}assets/own-aaaaaaaa.woff2") format("woff2"),url("./assets/own-aaaaaaaa.woff2") format("woff2")`;
      expect(rest).toContain(face);
      expect(rest.replace(/<script type="importmap">.*?<\/script>/, "").replace(face, "")).not.toContain("./assets/");
      expect(rest).toContain(`<img id="first" alt="" src="${THERE}assets/first-aaaaaaaa.gif">`);
      // The page's script begins once it is known where it comes from: only the page's part names it as one.
      expect(rest).not.toMatch(/<script type="module"[^>]* src=/);
      if (way === "tag") expect(part).toContain(`[{"type":"module","crossorigin":"","src":"${THERE}assets/index-aaaaaaaa.js"}]`);
      else expect(rest).toContain(`<link rel="modulepreload" crossorigin href="${THERE}assets/index-aaaaaaaa.js">`);
      expect(page).toContain("<title>Its files are elsewhere</title>");
    });

  it("holds a sheet the page links to, whose own files are named from the page, and names it to the page's part alone", () => {
    const { rest, part } = second(built());
    expect(rest).toContain(`<style>#sheet { color: rgb(0, 128, 0); background: url("${THERE}assets/named-aaaaaaaa.gif") }</style>`);
    expect(part).toContain(`[{"rel":"stylesheet","crossorigin":"","href":"${THERE}assets/sheet-aaaaaaaa.css"}]`);
    // A browser that reads the page's words ahead finds no link to ask for, switched off or not (Chromium asked, 2026-12-24).
    expect(rest).not.toContain("sheet-aaaaaaaa.css");
  });

  it("is known by its first script wherever that comes from, at an address with or without its last stroke", async () => {
    const dir = built(), { files } = second(dir, "https://other.example/game"), said = files["build.json"]!;
    expect(JSON.parse(said)).toEqual({ commit: "aaaaaaaa", page: "https://other.example/game/assets/index-aaaaaaaa.js" });
    expect(files["index.html"]).toContain(`src="https://other.example/game/assets/first-aaaaaaaa.gif"`);
    // As a page left open reads it (app/build.ts).
    expect(await readBuild("https://site.example/roguelike/x/", () => Promise.resolve(new Response(said)))).toEqual(JSON.parse(said));
    // The build itself is as it was: the page that names its own files is put back by it.
    expect(readFileSync(join(dir, "index.html"), "utf8")).not.toContain("other.example");
  });

  const run = (...args: string[]): Promise<{ readonly code: number; readonly out: string }> =>
    promisify(execFile)(process.execPath, [PROGRAM, ...args]).then((r) => ({ code: 0, out: r.stdout + r.stderr }), (e: { code: number; stdout: string; stderr: string }) => ({ code: e.code, out: e.stdout + e.stderr }));

  it("lays the builds of a game in one folder, each file once, and lets go what only an old one has", async () => {
    const into = join(testDir("elsewhere-pack-"), "game"), has = (name: string) => existsSync(join(into, name));
    const one = built("template", { "assets/old-aaaaaaaa.json": "1", "assets/index-aaaaaaaa.js.map": "a map", "assets/index-aaaaaaaa.js.br": "packed", "assets/shelf-0123456789ab.webp": "the front page's" });
    expect((await run("pack", one, into)).code).toBe(0);
    expect(has("assets/index-aaaaaaaa.js") && has("assets/old-aaaaaaaa.json")).toBe(true);
    // What no page of the game asks for there.
    expect(["index.html", "build.json", "assets/index-aaaaaaaa.js.map", "assets/index-aaaaaaaa.js.br", "assets/shelf-0123456789ab.webp"].filter(has)).toEqual([]);
    expect(readFileSync(join(into, "_headers"), "utf8")).toMatch(/^\/\*\n(?: {2}.+\n)*? {2}Access-Control-Allow-Origin: \*\n/);
    expect(has("404.html")).toBe(true);

    const two = built("template", { "assets/new-bbbbbbbb.json": "2" });
    expect((await run("pack", two, into)).out).toContain("of 2 builds; 1 of them new with aaaaaaaa, 0 gone");
    expect(has("assets/old-aaaaaaaa.json") && has("assets/new-bbbbbbbb.json")).toBe(true);
    // The same build once more is one build.
    expect((await run("pack", two, into)).out).toContain("of 2 builds; 0 of them new with aaaaaaaa, 0 gone");
    expect((await run("pack", two, into, "--keep", "1")).out).toContain("of 1 build; 0 of them new with aaaaaaaa, 1 gone");
    expect([has("assets/old-aaaaaaaa.json"), has("assets/new-bbbbbbbb.json"), has("404.html")]).toEqual([false, true, true]);

    // A page that is open would get another file than its own.
    const other = await run("pack", built("template", { "assets/told-aaaaaaaa.json": `{"told":"else"}` }), into);
    expect(other).toMatchObject({ code: 1 });
    expect(other.out).toContain("assets/told-aaaaaaaa.json is another file in a build before this one");
  });

  let ends: Place[] = [];
  afterEach(async () => void (await Promise.all(ends.splice(0).map((p) => p.close()))));

  it("is proved to lie there byte for byte, with what a page of another address needs, before a page names it", async () => {
    const dir = built(), into = join(testDir("elsewhere-prove-"), "game"), known = `${into}-there.json`;
    await run("pack", dir, into);
    const there = await place(into, program.HEADERS), bare = await place(into, {});
    ends = [there, bare];
    const at = (p: Place) => `http://localhost:${p.port}/`;
    expect(await run("prove", dir, at(there), "--known", known)).toMatchObject({ code: 0, out: expect.stringContaining("byte for byte") });
    expect((await run("prove", dir, at(there), "--known", known)).out).toContain("0 read whole now and the others before");

    await there.answers(["assets/later-aaaaaaaa.js"]);
    expect(await run("prove", dir, at(there), "--known", known)).toMatchObject({ code: 1, out: expect.stringContaining("assets/later-aaaaaaaa.js: 404") });
    await there.answers("up");
    const other = built("template", { "assets/told-aaaaaaaa.json": `{"told":"something else"}` });
    expect(await run("prove", other, at(there))).toMatchObject({ code: 1, out: expect.stringContaining("assets/told-aaaaaaaa.json: other bytes than the build's") });
    expect(await run("prove", dir, at(bare))).toMatchObject({ code: 1, out: expect.stringContaining("without Access-Control-Allow-Origin: *") });
  });
});
