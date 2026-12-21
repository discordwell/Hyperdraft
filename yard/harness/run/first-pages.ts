// `node harness/run/first-pages.ts --game <id> --out <file>`: the first pages of the page sweep (checks/page/pages.ts
// `firstPages`) in a process of their own, for `pnpm yard playable` (playable.ts), which stops it at its time limit. It
// writes the pages that failed and how many it drew, or what threw before a page was drawn, and exits 0.

import { writeFileSync } from "node:fs";
import { firstPages } from "../checks/page/pages.ts";
import type { RenderFault } from "../checks/page/sweep-types.ts";
import { thrown } from "../../packages/sim/bin/walk-run.ts";

export type FirstPages = { readonly pages: number; readonly kinds: number; readonly failed: readonly RenderFault[]; readonly threw: string | null };

if (import.meta.main) {
  const at = (k: string): string => process.argv[process.argv.indexOf(k) + 1]!;
  let out: FirstPages;
  try {
    const o = await firstPages(at("--game"));
    out = { pages: o.pages, kinds: o.kinds, failed: o.renders, threw: null };
  } catch (e) {
    out = { pages: 0, kinds: 0, failed: [], threw: thrown(e) };
  }
  writeFileSync(at("--out"), `${JSON.stringify(out)}\n`);
  process.exit(0);
}
