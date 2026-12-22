// Mends to a hosted build's own sim, made in its scratch copy as the kit is laid (kit.ts `layKit`). The kit plays a build
// by its own search, so a fault there that hides plays from the search must be mended there too. A mend is made once, by
// text the build must hold; a build that holds neither the fault nor the mend is refused by name, never played as it is.

import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const KEYS = ["nodeKey", "outcomeKey"] as const;

/** The text of a build's model.ts with the rest of a position in its keys (rest-key.ts), or why it cannot be. */
export function withRestKeys(model: string): { readonly text: string } | { readonly why: string } {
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

/** The files a mend is made of: a row's kit names them too (kit.ts `kitHash`), since they decide what the search sees. */
export const MENDS = ["kit-mend.ts", "rest-key.ts"] as const;

/**
 * Makes the mends in the build whose yard folder is `yard`. Two commands may do it at once: each file is put in place whole.
 * A copy mended by an older checkout gets this one's rest-key.ts.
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
  const made = withRestKeys(readFileSync(join(src, "model.ts"), "utf8"));
  if ("why" in made) throw new Error(`this build's search cannot be mended (packages/sim/src/model.ts): ${made.why}`);
  put("rest-key.ts", readFileSync(join(from, "rest-key.ts"), "utf8"));
  put("model.ts", made.text);
}
