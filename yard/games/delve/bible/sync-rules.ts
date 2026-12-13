// Brings bible/rules.json's sentences back to what the game says (A1). The modules' `rules` are what the engine and the
// text game read, and a module builds some of its sentences from its tuning, so a tuning change moves them; the plan's
// `PROMISES` are the promises' words. This rewrites each module rule's `text` and each promise's `text` from those, and
// changes nothing else: a rule's kind and examples, and which rules and examples keep a promise, are the file's own.
//
// It writes nothing and exits 1 when the file holds a module rule no module states any more, when a module states a
// rule the file lacks (a new rule needs its kind and its examples, which only a person can give), or when the plan's
// promises are not as many as the file's. test/rules.test.ts holds the file equal to the game.
//
//   node games/delve/bible/sync-rules.ts           rewrite the file
//   node games/delve/bible/sync-rules.ts --check   exit 1 if the file would change, writing nothing

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Mechanic, RulesFile } from "../../../packages/core/src/index.ts";

export const RULES_FILE = fileURLToPath(new URL("./rules.json", import.meta.url));

export type Synced = { readonly file: RulesFile; readonly faults: readonly string[]; readonly changed: readonly string[] };

/** The file with every module rule's and promise's sentence the game's own, and what stops that or what it changed. */
export function syncRules(file: RulesFile, modules: readonly Mechanic[], promises: readonly string[]): Synced {
  const faults: string[] = [];
  const changed: string[] = [];
  const said = new Map(modules.flatMap((m) => m.rules.map((r) => [r.id, { by: m.id as string, text: r.text }] as const)));
  const held = new Set(file.rules.map((r) => r.id));
  const rules = file.rules.map((r) => {
    if (r.by === "content") return r;
    const s = said.get(r.id);
    if (s === undefined || s.by !== r.by) {
      faults.push(`rule ${r.id}: module ${r.by} states no rule of that id; remove it from the file or give it back to the module`);
      return r;
    }
    if (s.text === r.text) return r;
    changed.push(`rule ${r.id}`);
    return { ...r, text: s.text };
  });
  for (const [id, s] of said)
    if (!held.has(id)) faults.push(`rule ${id}: module ${s.by} states it and the file lacks it; add it with its kind and its examples`);
  if (promises.length !== file.promises.length)
    faults.push(`the plan makes ${promises.length} promises and the file holds ${file.promises.length}; add or remove each with its rules and examples`);
  const kept = file.promises.map((p, i) => {
    const text = promises[i];
    if (text === undefined || text === p.text) return p;
    changed.push(`promise ${p.n}`);
    return { ...p, text };
  });
  return { file: { rules, promises: kept }, faults, changed };
}

/** The file as it is written: two-space JSON and a last newline, as it stands in the tree. */
export function rulesJson(file: RulesFile): string {
  return `${JSON.stringify(file, null, 2)}\n`;
}

async function main(argv: readonly string[]): Promise<number> {
  const check = argv.includes("--check");
  // Imported here, so a test that reads `syncRules` does not load the pack.
  const { game } = await import("../content/index.ts");
  const { modulesOf } = await import("../../../packages/core/src/index.ts");
  const { PROMISES } = await import("./plan.ts");
  const out = syncRules(JSON.parse(readFileSync(RULES_FILE, "utf8")) as RulesFile, modulesOf(game), PROMISES);
  for (const f of out.faults) console.error(f);
  if (out.faults.length > 0) {
    console.error(`${RULES_FILE}: not written; ${out.faults.length} faults`);
    return 1;
  }
  if (out.changed.length === 0) {
    console.log(`${RULES_FILE}: in step with the modules and the plan`);
    return 0;
  }
  console.log(`${check ? "would change" : "changed"}: ${out.changed.join(", ")}`);
  if (check) return 1;
  writeFileSync(RULES_FILE, rulesJson(out.file));
  return 0;
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = await main(process.argv.slice(2));
