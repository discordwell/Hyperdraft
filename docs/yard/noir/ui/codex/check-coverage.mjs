// Checks that the Codex UI design names everything the brief asks it to cover:
// every field of the Observation types and the View, every GameEvent kind,
// every BlockKind, every Action type, and the brief's eleven sections.
// A name counts as covered when it appears in backticks somewhere in the design.
//
//   node docs/yard/noir/ui/codex/check-coverage.mjs [design.md]
//
// Exits 1 when anything is missing. This is a floor, not a review: a generic
// field name such as `text` passes as soon as any row mentions it.

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const core = (f) => readFileSync(resolve(root, "yard/packages/core/src", f), "utf8");
const designPath = resolve(root, process.argv[2] ?? "docs/yard/noir/ui/design-codex.md");
const design = readFileSync(designPath, "utf8");
const ticked = new Set([...design.matchAll(/`([^`\n]+)`/g)].flatMap((m) => m[1].split(/[^A-Za-z0-9_]+/)));

/** Field names of each `export type X = {...}` in a source, keyed by type name. */
function fieldsOf(src, names) {
  const out = {};
  for (const name of names) {
    const start = src.indexOf(`export type ${name} =`);
    if (start < 0) throw new Error(`type ${name} not found`);
    // The declaration ends at the first line that closes a top-level type.
    const rest = src.slice(start);
    const end = rest.search(/\n};\n|\n} \| null;\n|;\n\n/);
    const body = rest.slice(0, end < 0 ? undefined : end + 3);
    out[name] = [...new Set([...body.matchAll(/readonly (\w+)\??:/g)].map((m) => m[1]))];
  }
  return out;
}

const observeTypes = ["CardFaceView", "CardView", "HandCardView", "IntentView", "EnemyView", "StepView", "EncounterView", "LeadView", "BoardView", "RewardView", "FenceView", "StudyView", "OverView", "RunView", "Observation"];
const fields = { ...fieldsOf(core("observe.ts"), observeTypes), View: fieldsOf(core("view.ts"), ["View"]).View };

const events = core("events.ts");
const eventKinds = [...events.matchAll(/\| \{ readonly e: "(\w+)"/g)].map((m) => m[1]);
const blockSrc = events.slice(events.indexOf("export type BlockKind"), events.indexOf("export type EventBlock"));
const blockKinds = [...blockSrc.matchAll(/"(\w+)"/g)].map((m) => m[1]);
const actionKinds = [...core("actions.ts").matchAll(/\| \{ readonly t: "(\w+)"/g)].map((m) => m[1]);

const sections = ["choices", "screen inventory", "wireframes", "play against spend", "animation", "run screens", "tokens", "teaching", "failures", "data gaps", "open questions"];
const headings = [...design.matchAll(/^#{1,3} (.+)$/gm)].map((m) => m[1].toLowerCase());

const missing = [];
for (const [type, names] of Object.entries(fields)) for (const f of names) if (!ticked.has(f)) missing.push(`field ${type}.${f}`);
for (const k of eventKinds) if (!ticked.has(k)) missing.push(`event ${k}`);
for (const k of blockKinds) if (!ticked.has(k)) missing.push(`block ${k}`);
for (const k of actionKinds) if (!ticked.has(k)) missing.push(`action ${k}`);
for (const s of sections) if (!headings.some((h) => h.includes(s))) missing.push(`section "${s}"`);
for (const size of ["1440x900", "1024x768"]) if (!design.includes(size) && !design.includes(size.replace("x", "×"))) missing.push(`wireframe size ${size}`);

const fieldCount = Object.values(fields).reduce((n, f) => n + f.length, 0);
console.log(`${designPath}: ${design.split("\n").length} lines`);
console.log(`checked ${fieldCount} fields, ${eventKinds.length} events, ${blockKinds.length} blocks, ${actionKinds.length} actions, ${sections.length} sections`);
if (missing.length === 0) console.log("nothing missing");
else console.log(`missing ${missing.length}:\n  ${missing.join("\n  ")}`);
process.exit(missing.length === 0 ? 0 : 1);
