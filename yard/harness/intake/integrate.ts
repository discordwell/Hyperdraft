// The edits that wire N5 into files other units own. N5 may write only its own paths, so the edits are data here and
// the integrator applies them in one step. Until then the tests run from a mirror of the harness with them applied
// (`mirrorHarness`), so the edits that land are the edits that were tested.
//
//   node harness/intake/integrate.ts check   says which files carry N5's edits (exit 0 when all do)
//   node harness/intake/integrate.ts apply   applies the missing ones
//
// The edits:
//   brief/generate.ts  a brief carries only the brief-held rows bound to its stage (harness/intake/carry.json)
//   cmd/note.ts        `yard note apply` is intake (harness/intake/cli.ts)
//   ledger/check.ts    a game's row may wait on a stage of graph.ts, as a build's row waits on a unit of BUILD.md
//   cmd/advance.ts     a stop page's stage writes the whole page (harness/stop), beside the runner's page.md

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const HARNESS = join(import.meta.dirname, "..");

export type Edit = { readonly why: string; readonly old: string; readonly new: string };
export type FileEdits = { readonly file: string; readonly edits: readonly Edit[] };

export const EDITS: readonly FileEdits[] = [
  {
    file: "brief/generate.ts",
    edits: [
      { why: "import the stage binding", old: 'import { readLateNotes } from "./late-notes.ts";\n', new: 'import { readLateNotes } from "./late-notes.ts";\nimport { carries } from "../intake/carry.ts";\n' },
      {
        why: "a brief carries only the rows bound to its stage",
        old: "    if (line !== null) out.push(`- ${code(r.id)} (${r.mark}, ${r.binding}): ${sayRule(line)}`);\n",
        new: "    if (line !== null && carries(r.id, input.id)) out.push(`- ${code(r.id)} (${r.mark}, ${r.binding}): ${sayRule(line)}`);\n",
      },
      { why: "the heading says so", old: '    "## Lines every brief carries",\n', new: '    "## Lines this stage carries",\n' },
    ],
  },
  {
    file: "cmd/note.ts",
    edits: [
      {
        why: "`yard note apply` is intake",
        old: "export async function main(argv: readonly string[]): Promise<number> {\n",
        new: 'export async function main(argv: readonly string[]): Promise<number> {\n  if (argv[0] === "apply") return ((await import("../intake/cli.ts")) as { main(a: readonly string[]): Promise<number> }).main(argv.slice(1));\n',
      },
      {
        why: "the command list names it",
        old: "export const about = '--game <id> \"<row>\" | --place <id>=<where> | --list: a late note for every running stage';\n",
        new: "export const about = '--game <id> \"<row>\" | --place <id>=<where> | --list | apply: a late note for every running stage; apply is intake';\n",
      },
    ],
  },
  {
    file: "ledger/check.ts",
    edits: [
      {
        why: "a game's row waits on a stage",
        old: "      if (units !== null && units.size > 0 && !units.has(h.unit)) fail(r.id, `is pending on '${h.unit}', which is no unit of BUILD.md`);\n",
        new: "      if (units !== null && units.size > 0 && !units.has(h.unit) && !(input.graph?.stages.has(h.unit) ?? false)) fail(r.id, `is pending on '${h.unit}', which is no unit of BUILD.md and no stage of graph.ts`);\n",
      },
    ],
  },
  {
    file: "cmd/advance.ts",
    edits: [
      { why: "import the stop page", old: 'import { main as checkMain } from "./check.ts";\n', new: 'import { main as checkMain } from "./check.ts";\nimport { writeStopPage } from "../stop/write.ts";\n' },
      {
        why: "the page stage writes the whole page too",
        old: "        const page = writePage(dir, s, n);\n        s.stops[`${n}`].page = page;\n",
        new: "        writePage(dir, s, n);\n        const page = (await writeStopPage({ dir, n, state: s, now: o.now, harness: o.harness })).page;\n        s.stops[`${n}`].page = page;\n",
      },
    ],
  },
];

/** The text with every edit of one file applied. Throws on an edit whose old text is not there exactly once. */
export function applyEdits(file: string, text: string, edits: readonly Edit[]): string {
  let out = text;
  for (const e of edits) {
    const at = out.indexOf(e.old);
    if (at < 0 || out.indexOf(e.old, at + 1) >= 0) throw new Error(`${file}: the edit "${e.why}" does not find its text exactly once`);
    out = out.slice(0, at) + e.new + out.slice(at + e.old.length);
  }
  return out;
}

/** Whether a file carries the edits: every edit's new text is in it. */
export const carriesEdits = (f: FileEdits, text: string): boolean => f.edits.every((e) => text.includes(e.new));

/** The file as it was before the edits, from a text that may carry them. */
export const withoutEdits = (f: FileEdits, text: string): string => [...f.edits].reverse().reduce((t, e) => (t.includes(e.new) ? t.replace(e.new, e.old) : t), text);

/** A file's text with N5's edits, applied unless it carries them already. */
export const edited = (f: FileEdits, text = readFileSync(join(HARNESS, f.file), "utf8")): string => (carriesEdits(f, text) ? text : applyEdits(f.file, text, f.edits));

/**
 * A harness folder whose entries link to the real one, except the files N5 edits, which are written with the edits.
 * Node resolves a link to its real path, so every other module loads from the real harness. `remove()` deletes it.
 */
export function mirrorHarness(only: readonly string[] = EDITS.map((f) => f.file)): { readonly dir: string; readonly remove: () => void } {
  const root = mkdtempSync(join(tmpdir(), "yard-n5-mirror-"));
  const dir = join(root, "harness");
  mkdirSync(dir);
  symlinkSync(join(HARNESS, "..", "tsconfig.base.json"), join(root, "tsconfig.base.json"));
  const mine = EDITS.filter((f) => only.includes(f.file));
  const tops = new Set(mine.map((f) => f.file.split("/")[0]!));
  for (const e of readdirSync(HARNESS)) {
    if (!tops.has(e)) {
      symlinkSync(join(HARNESS, e), join(dir, e));
      continue;
    }
    mkdirSync(join(dir, e));
    for (const c of readdirSync(join(HARNESS, e))) {
      const f = mine.find((x) => x.file === `${e}/${c}`);
      if (f === undefined) symlinkSync(join(HARNESS, e, c), join(dir, e, c));
      else writeFileSync(join(dir, e, c), edited(f));
    }
  }
  return { dir, remove: () => rmSync(root, { recursive: true, force: true }) };
}

function main(verb: string | undefined): number {
  const state = EDITS.map((f) => {
    const path = join(HARNESS, f.file);
    const text = existsSync(path) && statSync(path).isFile() ? readFileSync(path, "utf8") : null;
    return { f, path, text, has: text !== null && carriesEdits(f, text) };
  });
  if (verb === "check") {
    for (const s of state) console.log(`${s.f.file}: ${s.has ? "carries N5's edits" : "does not carry N5's edits yet"}`);
    return state.every((s) => s.has) ? 0 : 1;
  }
  if (verb === "apply") {
    // Every edit is tried before any file is written: all land, or none.
    const out = state.filter((s) => !s.has).map((s) => ({ ...s, next: applyEdits(s.f.file, s.text ?? "", s.f.edits) }));
    for (const s of out) writeFileSync(s.path, s.next);
    console.log(out.length ? `applied N5's edits to ${out.map((s) => `harness/${s.f.file}`).join(", ")}` : "every file carries N5's edits already");
    return 0;
  }
  console.error("usage: node harness/intake/integrate.ts check | apply");
  return 2;
}

if (import.meta.main) process.exitCode = main(process.argv[2]);
