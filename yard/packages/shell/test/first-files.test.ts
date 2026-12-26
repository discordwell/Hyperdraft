// The files a run's first page needs besides the page's own script, as the build has them (node/first-files.ts): they are asked
// for while the script's last file is on its way (early.test.ts). Why this is kept: KEEP.md.

import { expect, it } from "vitest";
import { firstFilesOf } from "../node/first-files.ts";

const chunk = (fileName: string, o: { entry?: boolean; imports?: string[]; from?: string; code?: string } = {}) =>
  ({ type: "chunk", fileName, isEntry: o.entry === true, imports: o.imports ?? [], moduleIds: o.from === undefined ? [] : [`${o.from}?worker&url`], code: o.code ?? "" }) as const;
const asset = (fileName: string) => ({ type: "asset", fileName, source: "table()" }) as const;

it("each is found by its source, of two of one name too, behind the parts of the script that name it and that the page has not", () => {
  const files = [
    chunk("assets/index-1.js", { entry: true, imports: ["assets/engine-1.js"] }),
    chunk("assets/engine-1.js"),
    chunk("assets/one-1.js", { from: "/y/games/a/one/page.js", code: '"page-One.js"' }),
    chunk("assets/two-1.js", { from: "/y/games/a/two/page.js", code: '"page-Two.js"', imports: ["assets/engine-1.js", "assets/bones-1.js"] }),
    chunk("assets/bones-1.js"),
    asset("assets/page-One.js"),
    asset("assets/page-Two.js"),
  ];
  const bundle = Object.fromEntries(files.map((f) => [f.fileName, f])) as unknown as Parameters<typeof firstFilesOf>[0];
  // An address as `?worker&url` gives it where the client is read in Node.
  expect(firstFilesOf(bundle, ["/@fs/y/games/a/two/page.js?worker_file&type=module", "/@fs/y/games/a/gone.js"])).toEqual({
    files: [{ url: "./assets/two-1.js", part: true }, { url: "./assets/bones-1.js", part: true }, { url: "./assets/page-Two.js", part: false }],
    lost: ["/y/games/a/gone.js"],
  });
});
