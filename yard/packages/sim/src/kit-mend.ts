// Mends to a hosted build's own sim, made in its scratch copy as the kit is laid (kit.ts `layKit`). The kit plays a build
// by its own search, so a fault there that hides plays from the search must be mended there too. A mend is made once, by
// text the build must hold; a build that holds neither the fault nor the mend is refused by name, never played as it is.

import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const KEYS = ["nodeKey", "outcomeKey"] as const;

type Mended = { readonly text: string } | { readonly why: string };

/** The text of a build's model.ts with the rest of a position in its keys (rest-key.ts), or why it cannot be. */
export function withRestKeys(model: string): Mended {
  const kept = withKeptMech(model);
  if ("why" in kept || kept.text.includes("deckKey(es")) return kept;
  // A won fight is told apart by the deck it leaves the run, too.
  const text = kept.text.replace(/(if \(enc\.outcome === "victory"\) return `won\|[^`]*`);/, "$1 + deckKey(es, true);");
  if (text === kept.text) return { why: "its outcomeKey of a won fight is not written as the mend expects" };
  return { text: `import { deckKey } from "./deck-change.ts";\n${text}` };
}

function withKeptMech(model: string): Mended {
  if (model.includes("restKey(es")) return { text: model };
  let text = model;
  for (const name of KEYS) {
    const made = text.replace(new RegExp(`(export function ${name}\\(es: EncSim\\): string \\{\\n(?:(?!^\\}$).*\\n)*?)  return k;\\n\\}`, "m"), (_all, head: string) => `${head}  return k + restKey(es${name === "outcomeKey" ? ", true" : ""});\n}`);
    if (made === text) return { why: `its ${name} is not written as the mend expects` };
    text = made;
  }
  // A won fight is told apart by what it leaves the run, a module's part of the run included.
  text = text.replace(/(if \(enc\.outcome === "victory"\) return `won\|[^`]*)`;/, "$1|${JSON.stringify((es.run as { mech?: unknown }).mech) ?? \"\"}`;");
  return { text: `import { restKey } from "./rest-key.ts";\n${text}` };
}

const EVALUATE = "export function evaluate(es: EncSim, w: EvalWeights = EVAL_WEIGHTS, ctx: LeafContext = NO_CONTEXT): number {\n";

/** The text of a build's eval.ts that charges at every leaf for what a fight does to the run's deck (lasting.ts), or why it cannot be. */
export function withLasting(text: string): Mended {
  if (text.includes("lastingValue(es)")) return { text };
  if (!text.includes(EVALUATE)) return { why: "its evaluate is not written as the mend expects" };
  const inner = "function fightValue(es: EncSim, w: EvalWeights, ctx: LeafContext): number {\n";
  const outer = `${EVALUATE}  const v = fightValue(es, w, ctx);\n  return es.enc.outcome === "loss" || es.run.hp <= 0 ? v : v + lastingValue(es);\n}\n\n`;
  return { text: `import { lastingValue } from "./lasting.ts";\n${text.replace(EVALUATE, () => outer + inner)}` };
}

/** Files a mend brings that are this checkout's, whatever the build holds; and those the build may have of its own. */
const LAID = ["rest-key.ts", "deck-change.ts", "lasting.ts"] as const;
const LAID_WHERE_MISSING = ["own-table.ts", "trials.ts", "honest-sample.ts"] as const;

/** The files a mend is made of: a row's kit names them too (kit.ts `kitHash`), since they decide what the search sees. */
export const MENDS = ["kit-mend.ts", ...LAID, ...LAID_WHERE_MISSING] as const;

/**
 * Makes the mends in the build whose yard folder is `yard`. Two commands may do it at once: each file is put in place whole.
 * A copy mended by an older checkout gets this one's files.
 */
export function mendBuild(yard: string, from: string = import.meta.dirname): void {
  const src = join(yard, "packages/sim/src");
  const put = (name: string, text: string): void => {
    const to = join(src, name);
    if (existsSync(to) && readFileSync(to, "utf8") === text) return;
    const part = `${to}.${process.pid}-${randomBytes(3).toString("hex")}`;
    writeFileSync(part, text);
    renameSync(part, to);
  };
  const mended = ([["model.ts", withRestKeys], ["eval.ts", withLasting]] as const).map(([name, mend]) => {
    const made = mend(readFileSync(join(src, name), "utf8"));
    if ("why" in made) throw new Error(`this build's search cannot be mended (packages/sim/src/${name}): ${made.why}`);
    return [name, made.text] as const;
  });
  for (const name of LAID) put(name, readFileSync(join(from, name), "utf8"));
  for (const name of LAID_WHERE_MISSING) if (!existsSync(join(src, name))) put(name, readFileSync(join(from, name), "utf8"));
  for (const [name, text] of mended) put(name, text);
}
