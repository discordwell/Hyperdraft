// Writes client/outlines.ts: the outline of everybody whose body is out of a file, as he stands at rest (outline.ts). Run
// again after a file is new, or a body stands otherwise; client/test/late.test.ts fails one that no longer stands in his.
// From yard/:
//
//   node_modules/.bin/vitest run --config games/only-skating/art/spans/vitest.config.ts outlines

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { it, vi } from "vitest";
import { WHOSE } from "../../client/bodies.ts";
import { fetchEveryBody } from "../../client/skin/figures.ts";
import { blankCanvas } from "../../client/test/canvas.ts";
import { readBare } from "../../client/test/glb.ts";
import { standsAtRest } from "./rest.ts";
import { outlineOf } from "./outline.ts";

vi.mock("../../../../packages/shell/src/cinema/figure/index.ts", async (real) => ({ ...(await real<object>()), readFigure: readBare }));

it("writes the outline of each body", async () => {
  vi.stubGlobal("document", { createElement: () => blankCanvas() });
  await fetchEveryBody();
  const known = new Map<string, string>(), rows: string[] = [];
  for (const key of Object.keys(WHOSE)) {
    const said = JSON.stringify(outlineOf(standsAtRest(key)).map((piece) => piece.map((ring) => ring.flatMap((p) => p.map((n) => Math.round(n * 1000))))));
    const as = known.get(said);
    rows.push(as === undefined ? `const ${key} = ${said};` : `const ${key} = ${as};`);
    if (as === undefined) known.set(said, key);
  }
  writeFileSync(join(import.meta.dirname, "../../client/outlines.ts"), `// Written by games/only-skating/art/spans/outlines.test.ts: do not edit. The outline of everybody whose body is out of a file,
// as he stands on the stage at rest: of each piece seen of him the ring round it and those round its holes, each corner right
// and up from the middle he is built about, in thousandths of the units he is built in.

type Piece = readonly (readonly number[])[];
${rows.join("\n")}
export const OUTLINES: Readonly<Partial<Record<string, readonly Piece[]>>> = { ${Object.keys(WHOSE).join(", ")} };
`);
});
