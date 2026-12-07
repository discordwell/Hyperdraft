// `pnpm yard marks [--harness <dir>] [--rows <rows.json>]`: the marks page for the owner (DESIGN 1.3). Every ledger
// row once, in one line: the rows where two readings stand first, then every-game rows held by a gate, then the rest.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { openHarness } from "../checks/registry.ts";
import { marksPage, renderMarks } from "../ledger/render.ts";
import { parseRows } from "../ledger/schema.ts";

export const about = "every ledger row's reading in one line, the unsure ones first (DESIGN 1.3)";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { harness: { type: "string" }, rows: { type: "string" } } });
  const h = await openHarness(resolve(values.harness ?? HARNESS));
  const { rows, faults } = values.rows === undefined ? { rows: h.rows, faults: h.rowFaults } : parseRows(JSON.parse(readFileSync(resolve(values.rows), "utf8")));
  console.log(renderMarks(marksPage(rows, h.registry)));
  if (faults.length > 0) {
    console.error(`\nSome rows could not be read and are not on the page:\n${faults.map((f) => `  ${f}`).join("\n")}`);
    return 1;
  }
  return 0;
}
