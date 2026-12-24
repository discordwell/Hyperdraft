// Writes client/reaches.ts: how far each foe whose body is out of a file reaches, off his file (reach.ts). Run again after a
// file is new, or a body stands otherwise; client/test/bodies.test.tsx fails one that no longer reaches as it says. From yard/:
//
//   node_modules/.bin/vitest run --config games/only-skating/art/spans/vitest.config.ts bodies

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { it } from "vitest";
import { WHOSE } from "../../client/bodies.ts";
import { readBare } from "../../client/test/glb.ts";
import type { Figure } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { FOES, reachOf } from "./reach.ts";

it("writes what each body reaches", async () => {
  const files = new Map<string, Figure>(), rows: string[] = [];
  for (const foe of FOES) {
    const { body } = WHOSE[foe]!, figure = files.get(body) ?? (await readBare(`${body}.glb`)), { left, right } = reachOf(foe, figure);
    files.set(body, figure);
    rows.push(`  ${foe}: { left: ${left}, right: ${right} },`);
  }
  writeFileSync(join(import.meta.dirname, "../../client/reaches.ts"), `// Written by games/only-skating/art/spans/bodies.test.ts: do not edit. How far each foe whose body is out of a file reaches
// left and right of his feet as he stands, in shares of his height, off that file.

import type { Span } from "./spans.ts";

export const REACHES: Readonly<Partial<Record<string, Span>>> = {
${rows.join("\n")}
};
`);
});
