// The nine stage shapes (DESIGN 2.1) as files, and the check every one of them must pass. A workflow script cannot
// import, so each shape carries two pasted blocks: the standard prefix of the `revive-workflow-agents` skill
// (`prefix.js`, copied from the skill's SKILL.md) and the shapes' common helpers (`common.js`). `paste` writes them
// in; `shapeFaults` says where a shape has drifted from either, or from the workflow runtime's rules.
//
//   node harness/brief/shapes.ts paste    rewrite the pasted blocks of every shape from prefix.js and common.js
//   node harness/brief/shapes.ts check    print every shape's faults; exit 1 if any

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import type { Shape } from "../graph.ts";

export const SHAPES: readonly Shape[] = ["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"];

const BRIEF = import.meta.dirname;
export const SHAPES_DIR = join(BRIEF, "..", "shapes");
export const shapeFile = (shape: Shape, dir = SHAPES_DIR): string => join(dir, `${shape}.js`);

const PLACEHOLDER = "//@paste\n";
const PREFIX_END = "// ---- end of prefix\n";
const COMMON_END = "// ---- end of YARD shape common\n";
/** The one line `wf_revive.py rerun` replaces; the prefix must hold it exactly once. */
export const DONE_MARK = "// wf-revive:done";

export const prefixText = (): string => readFileSync(join(BRIEF, "prefix.js"), "utf8");
export const commonText = (): string => readFileSync(join(BRIEF, "common.js"), "utf8");

/** The prefix as the skill prints it, where the skill is installed (the skill's own test reads it the same way). */
export function skillPrefix(home = homedir()): string | null {
  const file = join(home, ".claude", "skills", "revive-workflow-agents", "SKILL.md");
  if (!existsSync(file)) return null;
  const text = readFileSync(file, "utf8");
  const section = text.split(/^## /m).find((part) => part.startsWith("Make a script revivable\n"));
  const block = section?.match(/^```js\n([\s\S]*?)^```$/m);
  return block ? block[1]! : null;
}

export type Parts = { readonly meta: string; readonly prefix: string; readonly common: string; readonly body: string };

/** A shape's four parts: the `meta` literal, the pasted prefix, the pasted common block, its own body. */
export function partsOf(text: string): Parts | string {
  const m = /^export const meta = (\{[\s\S]*?\n\})\n/.exec(text);
  if (!m || m.index !== 0) return "does not start with `export const meta = {...}` closed by a `}` line";
  const rest = text.slice(m[0].length);
  if (rest.startsWith(PLACEHOLDER)) return { meta: m[1]!, prefix: "", common: "", body: rest.slice(PLACEHOLDER.length) };
  const p = rest.indexOf(PREFIX_END);
  if (p < 0) return "has no standard prefix after its meta (and no //@paste line)";
  const prefix = rest.slice(0, p + PREFIX_END.length);
  const after = rest.slice(prefix.length);
  const c = after.indexOf(COMMON_END);
  if (c < 0) return "has no YARD shape common block after the prefix";
  return { meta: m[1]!, prefix, common: after.slice(0, c + COMMON_END.length), body: after.slice(c + COMMON_END.length) };
}

/** The shape with its pasted blocks written from prefix.js and common.js. */
export function pasted(text: string): string {
  const parts = partsOf(text);
  if (typeof parts === "string") throw new Error(parts);
  return `export const meta = ${parts.meta}\n${prefixText()}${commonText()}${parts.body}`;
}

/** Syntax, as the workflow runtime reads a script: the meta literal apart, the rest as an async function's body.
 * `node --check` on the file itself proves nothing: under a `"type": "module"` package a script's top-level
 * `return` always fails, and with no type Node 25 reads `export` as ambiguous and passes a broken file. */
export function syntaxFaults(parts: Parts): string[] {
  const dir = mkdtempSync(join(tmpdir(), "yard-shape-check-"));
  try {
    const file = join(dir, "body.cjs");
    writeFileSync(file, `(async function shape(args, agent, parallel, pipeline, log, phase, budget, workflow) {\n${parts.prefix}${parts.common}${parts.body}\n})\n`);
    const r = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (r.status === 0) return [];
    const why = (r.stderr || r.stdout).split("\n").find((l) => /Error/.test(l)) ?? "a syntax error";
    return [`node --check on its body fails: ${why.trim()}`];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Why the `meta` literal is not the pure literal the runtime requires, or null. */
function metaFault(meta: string): string | null {
  const outsideStrings = meta.replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, "''");
  if (outsideStrings.includes("`")) return "meta holds a template literal; it must be a pure literal";
  let value: unknown;
  try {
    value = runInNewContext(`(${meta})`, Object.create(null) as object, { timeout: 100 });
  } catch (e) {
    return `meta is not a pure literal: ${e instanceof Error ? e.message : String(e)}`;
  }
  const v = value as { name?: unknown; description?: unknown; phases?: unknown };
  if (typeof v.name !== "string" || typeof v.description !== "string") return "meta has no name or no description";
  if (v.phases !== undefined && !(Array.isArray(v.phases) && v.phases.every((p: { title?: unknown }) => typeof p?.title === "string"))) return "meta.phases is not a list of { title }";
  return null;
}

/** Every way a shape breaks the rules a stage script lives by. Empty: the shape passes. */
export function shapeFaults(text: string, shape: string): string[] {
  const parts = partsOf(text);
  if (typeof parts === "string") return [`${shape}: ${parts}`];
  const out: string[] = [];
  const f = (m: string) => void out.push(`${shape}: ${m}`);
  const meta = metaFault(parts.meta);
  if (meta) f(meta);
  if (parts.prefix !== prefixText()) f("its prefix is not the standard prefix (harness/brief/prefix.js), byte for byte; run `node harness/brief/shapes.ts paste`");
  if (parts.common !== commonText()) f("its common block is not harness/brief/common.js, byte for byte; run `node harness/brief/shapes.ts paste`");
  if (parts.prefix.split("\n").filter((l) => l.includes(DONE_MARK)).length !== 1) f(`its prefix does not hold the line marked \`${DONE_MARK}\` exactly once`);
  const own = parts.common + parts.body;
  if (/\bagent\s*\(/.test(own)) f("calls agent() outside the prefix; every agent runs through step(label, ...)");
  if (!/\bstep\s*\(\s*label\(/.test(own)) f("never calls step(label(...), ...)");
  for (const banned of ["Date.now", "Math.random", "new Date("]) if (own.includes(banned)) f(`uses ${banned}, which the workflow runtime forbids (it would break resume)`);
  if (/\brequire\s*\(|\bimport\s*\(|\bprocess\./.test(own)) f("reaches for the filesystem or Node; a workflow script has neither");
  if (!/return result\(/.test(parts.body)) f("never returns result(...): the object `advance` reads, with `stopped` from finish()");
  if (/\bconst SHAPE = '([a-z-]+)'/.exec(parts.body)?.[1] !== shape) f(`does not name itself: \`const SHAPE = '${shape}'\``);
  if (!meta) {
    const titles = new Set(((runInNewContext(`(${parts.meta})`, Object.create(null) as object) as { phases?: { title: string }[] }).phases ?? []).map((p) => p.title));
    for (const m of parts.body.matchAll(/side\([^\n]*?,\s*'([^']+)'\)/g)) if (!titles.has(m[1]!)) f(`its phase '${m[1]}' is not in meta.phases`);
  }
  out.push(...syntaxFaults(parts).map((m) => `${shape}: ${m}`));
  return out;
}

function main(verb: string | undefined): number {
  if (verb === "paste") {
    for (const s of SHAPES) writeFileSync(shapeFile(s), pasted(readFileSync(shapeFile(s), "utf8")));
    console.log(`pasted the prefix and the common block into ${SHAPES.length} shapes`);
    return 0;
  }
  if (verb === "check") {
    const faults = SHAPES.flatMap((s) => (existsSync(shapeFile(s)) ? shapeFaults(readFileSync(shapeFile(s), "utf8"), s) : [`${s}: harness/shapes/${s}.js does not exist`]));
    const skill = skillPrefix();
    if (skill !== null && skill !== prefixText()) faults.push("harness/brief/prefix.js differs from the revive-workflow-agents skill's prefix: copy the skill's block in, then paste");
    for (const l of faults) console.log(l);
    console.log(faults.length ? `${faults.length} faults` : `${SHAPES.length} shapes pass${skill === null ? " (the skill is not installed here, so prefix.js was not compared with it)" : ""}`);
    return faults.length ? 1 : 0;
  }
  console.error("usage: node harness/brief/shapes.ts paste | check");
  return 2;
}

if (import.meta.main) process.exitCode = main(process.argv[2]);
