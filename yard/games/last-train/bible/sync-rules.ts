// Brings bible/rules.json's sentences back to what the game says (A1), over core's `syncRules`: each module rule's
// sentence as the game's tuning plays it, and each promise's as the plan says it. A rule's kind, examples and edge, and
// which rules and examples keep a promise, are the file's own. It writes nothing and exits 1 on any of `syncRules`'
// faults. test/rules-file.test.ts holds the file equal to what this writes.
//
//   node games/last-train/bible/sync-rules.ts           rewrite the file
//   node games/last-train/bible/sync-rules.ts --check   exit 1 if the file would change, writing nothing

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { RulesFile } from "../../../packages/core/src/index.ts";
import { rulesJson, syncRules } from "../../../packages/core/src/index.ts";

export const RULES_FILE = fileURLToPath(new URL("./rules.json", import.meta.url));

async function main(argv: readonly string[]): Promise<number> {
  const check = argv.includes("--check");
  // Imported here, so a test that reads `RULES_FILE` loads the pack only through its own import.
  const { game } = await import("../content/index.ts");
  const { PROMISES } = await import("./plan.ts");
  const out = syncRules(JSON.parse(readFileSync(RULES_FILE, "utf8")) as RulesFile, game, PROMISES);
  for (const f of out.faults) console.error(f);
  if (out.faults.length > 0) {
    console.error(`bible/rules.json: not written; ${out.faults.length} faults`);
    return 1;
  }
  if (out.changed.length === 0) {
    console.log("bible/rules.json: in step with the modules and the plan");
    return 0;
  }
  console.log(`${check ? "would change" : "changed"}: ${out.changed.join(", ")}`);
  if (check) return 1;
  writeFileSync(RULES_FILE, rulesJson(out.file));
  return 0;
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = await main(process.argv.slice(2));
