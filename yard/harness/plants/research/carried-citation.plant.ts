// A citation's source carried into a segment that opens a new tag (ask T1-cite-carry, 2026-12-13): in "[read: <another
// reader> R1; read R9999]" the second id was read against the other reader's table, and passed where that table held it
// too, though it cites the citing file's own. A copy of the game's research folder where the first reader cites so and
// only the second reader's table holds R9999. research.tags must fail it.

import { readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, firstReader, plantAfterTitle, plantedCopy } from "../../checks/research/run.ts";

/** research.md's table of readers: each short name and its first Markdown file. */
function readers(dir: string): [string, string][] {
  const lines = readFileSync(join(dir, "research.md"), "utf8").split("\n");
  const at = lines.findIndex((l) => /^\s*\|\s*short name\s*\|\s*files?\s*\|/i.test(l));
  const out: [string, string][] = [];
  for (const l of lines.slice(at + 1)) {
    if (!l.trim().startsWith("|")) break;
    const cells = l.split("|").map((c) => c.trim());
    const file = /([\w.-]+\.md)/.exec(cells[2] ?? "")?.[1];
    if (file !== undefined && !/^-+$/.test(cells[1] ?? "")) out.push([cells[1]!.replace(/`/g, ""), file]);
  }
  return out;
}

const plant: Plant = {
  id: "research.carried-citation",
  rows: ["L80"],
  what: "a reader cites \"[read: <another reader> R1; read R9999]\", R9999 in the other reader's table and not its own",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "carried-citation");
    const dir = research.dir!;
    const first = firstReader(dir);
    const [short, file] = readers(dir).find(([, f]) => f !== basename(first) && /^## References/m.test(readFileSync(join(dir, f), "utf8")))!;
    const other = join(dir, file);
    const text = readFileSync(other, "utf8").split("\n");
    const head = text.findIndex((l) => /^## References/.test(l));
    const sep = text.findIndex((l, i) => i > head && /^\s*\|?\s*:?-{2,}/.test(l));
    const firstRow = text[sep + 1] ?? "";
    const id = /\|\s*(R?\d+)\s*\|/.exec(firstRow)?.[1] ?? "R1";
    text.splice(sep + 1, 0, `| ${/^R/.test(id) ? "R9999" : "9999"} | a planted site | A planted page | 2026-12-13 | the plant |`);
    writeFileSync(other, text.join("\n"));
    plantAfterTitle(first, `Two readings agree [read: ${short} ${/^R/.test(id) ? id : `R${id}`}; read R9999].`);
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
