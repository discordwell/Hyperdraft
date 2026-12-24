// The files a run's first page needs besides the page's own script, as the build has them (node/first-files.ts).

import { describe, expect, it } from "vitest";
import { firstFilesOf, sourceOf } from "../node/first-files.ts";

type Bundle = Parameters<typeof firstFilesOf>[0];
const chunk = (fileName: string, o: { entry?: boolean; imports?: string[]; from?: string[]; code?: string } = {}) =>
  [fileName, { type: "chunk", fileName, isEntry: o.entry === true, imports: o.imports ?? [], moduleIds: o.from ?? [], code: o.code ?? "" }] as const;
const asset = (fileName: string) => [fileName, { type: "asset", fileName, source: "table()" }] as const;
const bundle = (...files: (readonly [string, object])[]): Bundle => Object.fromEntries(files) as unknown as Bundle;

/** An address as `?worker&url` gives it where the client is read in Node. */
const at = (path: string): string => `/@fs/y/games/a/${path}?worker_file&type=module`;

describe("what a run's first page needs besides the script", () => {
  it("is known by its source, whatever its address asks", () => {
    expect(sourceOf(at("play/shadow/page.js"))).toBe("/y/games/a/play/shadow/page.js");
    expect(sourceOf("/y/games/a/work.ts")).toBe("/y/games/a/work.ts");
  });

  it("is the file the build made of each, behind the parts of the script that name it and what those import", () => {
    const b = bundle(
      chunk("assets/index-1.js", { entry: true, imports: ["assets/engine-1.js"] }),
      chunk("assets/engine-1.js"),
      chunk("assets/table-1.js", { imports: ["assets/engine-1.js", "assets/bones-1.js"], from: [`/y/games/a/play/shadow/page.js?worker&url`], code: 'const u = "" + new URL("page-A1_b.js", import.meta.url).href' }),
      chunk("assets/bones-1.js"),
      chunk("assets/later-1.js", { code: "import('./page-other.js')" }),
      asset("assets/page-A1_b.js"),
      asset("assets/page-A1_b.css"),
    );
    expect(firstFilesOf(b, [at("play/shadow/page.js")])).toEqual({
      files: [{ url: "./assets/table-1.js", part: true }, { url: "./assets/bones-1.js", part: true }, { url: "./assets/page-A1_b.js", part: false }],
      lost: [],
    });
  });

  it("asks for no part of the script that the page has at its start, and for nothing twice", () => {
    const b = bundle(chunk("assets/index-1.js", { entry: true, code: '"page-A1.js"' }), asset("assets/page-A1.js"));
    expect(firstFilesOf(b, [at("page.js"), at("page.js")])).toEqual({ files: [{ url: "./assets/page-A1.js", part: false }], lost: [] });
    expect(firstFilesOf(b, [])).toEqual({ files: [], lost: [] });
  });

  it("tells two of one name apart by the part that holds the source, and names one the build has not", () => {
    const b = bundle(
      chunk("assets/index-1.js", { entry: true }),
      chunk("assets/one-1.js", { from: [`/y/games/a/one/page.js?worker&url`], code: '"page-One.js"' }),
      chunk("assets/two-1.js", { from: [`/y/games/a/two/page.js?worker&url`], code: '"page-Two.js"' }),
      asset("assets/page-One.js"),
      asset("assets/page-Two.js"),
    );
    expect(firstFilesOf(b, [at("two/page.js"), at("gone.js")])).toEqual({
      files: [{ url: "./assets/two-1.js", part: true }, { url: "./assets/page-Two.js", part: false }],
      lost: ["/y/games/a/gone.js"],
    });
  });
});
