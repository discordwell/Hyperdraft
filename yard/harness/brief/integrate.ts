// The edits that wire this unit into `yard advance`. advance.ts is N1's file and no wave-3 unit may write it, so the
// edits are data here: the integrator applies them in one step, and until then the tests run `advance` from a
// mirror of the harness with them applied (`mirrorHarness`), so the edits that land are the edits that were tested.
//
//   node harness/brief/integrate.ts check   says whether harness/cmd/advance.ts has the edits (exit 0) or not (1)
//   node harness/brief/integrate.ts apply   applies them to harness/cmd/advance.ts (the integrator's step)

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const HARNESS = join(import.meta.dirname, "..");
export const ADVANCE = join(HARNESS, "cmd", "advance.ts");

export type Edit = { readonly why: string; readonly old: string; readonly new: string };

export const ADVANCE_EDITS: readonly Edit[] = [
  {
    why: "the header's step 3",
    old: "//   3. Notes: owner notes are applied (N3 brings note intake; nothing is applied yet).\n",
    new: "//   3. Notes: a late-note row a result took is journaled; a row nobody took in one cycle is red (exit 1).\n",
  },
  {
    why: "import N3's briefs and late notes",
    old: 'import { main as checkMain } from "./check.ts";\n',
    new: 'import { main as checkMain } from "./check.ts";\nimport { type BriefIndex, briefIndex, lateNotesStep, notesStatusLine, redLines, writeStageBriefs } from "../brief/advance.ts";\n',
  },
  {
    why: "the red late-note rows in the output",
    old: "  /** Where the run waits, in words: a stop, a halt. */\n  readonly lines: readonly string[];\n};\n",
    new: "  /** Where the run waits, in words: a stop, a halt. */\n  readonly lines: readonly string[];\n  /** Late-note rows nobody took in one cycle: red, back to intake (DESIGN 1.4). */\n  readonly notes: readonly string[];\n};\n",
  },
  {
    why: "the placeholder briefs go: N3 generates them",
    old: `/** A placeholder brief until N3 generates them from the ledger, the stage texts and the late notes. */
function writeBriefs(dir: string, id: StageId, round: number, role: string, why: string, shape: Shape): string {
  const folder = join(dir, "briefs", id, \`r\${round}\`);
  mkdirSync(folder, { recursive: true });
  for (const r of ROLES[shape]) {
    const text = [
      \`# \${id} \${stageOf(id).title}, round \${round} (\${role}): \${r}\`,
      "",
      \`Why this round: \${why}\`,
      \`The gate: \${stageOf(id).gate}. The last verdicts: verdicts/\${id}.json.\`,
      "Read late-notes.md before you start, at each append to your notes file, and before you finish; its rows outrank this brief where the two differ.",
      \`Keep a notes file at notes/\${id}-\${r}.md, appended as you work and read first when it exists.\`,
      \`Write your result as JSON to results/\${id}/r\${round}/\${r}.json.\`,
      "",
      "(N3 generates the full brief: the standard head, the ledger rows bound to this stage, its inputs, the stage text.)",
      "",
    ].join("\\n");
    writeFileSync(join(folder, \`\${r}.md\`), text);
  }
  return folder;
}

`,
    new: "",
  },
  {
    why: "STATUS.md's late-notes line",
    old: '    "Late notes: N3 brings note intake.",\n',
    new: "    notesStatusLine(dir, journal),\n",
  },
  {
    why: "step 3: the late notes",
    old: "    // 3. Notes: N3 brings note intake and the late-notes rows.\n",
    new: "    // 3. Notes: each late-note row a result took, and each nobody took in one cycle (DESIGN 1.4).\n    {\n      const t = tx();\n      lateNotesStep(dir, journal, t);\n      commit(t);\n    }\n",
  },
  {
    why: "step 5: one index of checks, targets and rows for every brief written this pass",
    old: "  const launches: Launch[] = [];\n  for (const g of STAGES) {\n    const st = s.stages[g.id]!;\n    if (st.status !== \"ready\") continue;\n    launches.push(launchOf(o, dir, run, g.id, st.round, st.part, st.work[st.part]!, st.role, st.why));\n  }\n",
    new: "  const launches: Launch[] = [];\n  const index = STAGES.some((g) => s.stages[g.id]!.status === \"ready\") ? await briefIndex(o.harness) : null;\n  for (const g of STAGES) {\n    const st = s.stages[g.id]!;\n    if (st.status !== \"ready\") continue;\n    launches.push(launchOf(o, dir, run, g.id, st.round, st.part, st.work[st.part]!, st.role, st.why, index!));\n  }\n",
  },
  {
    why: "the red rows in advance's outcome",
    old: "halt: s.halt?.message ?? null, lines };\n",
    new: "halt: s.halt?.message ?? null, lines, notes: redLines(dir, journal, o.game) };\n",
  },
  {
    why: "launchOf takes the index",
    old: "function launchOf(o: AdvanceOptions, dir: string, run: RunConfig, id: StageId, round: number, part: number, work: Work, role: string, why: string): Launch {\n",
    new: "function launchOf(o: AdvanceOptions, dir: string, run: RunConfig, id: StageId, round: number, part: number, work: Work, role: string, why: string, index: BriefIndex): Launch {\n",
  },
  {
    why: "a shape's launch line carries its generated briefs, its seats and worker.md's folder",
    old: "  const briefs = writeBriefs(dir, id, round, role, why, work);\n",
    new: "  const { folder: briefs, agents, worker } = writeStageBriefs({ game: run.game, dir, id, round, part, role, shape: work, index });\n",
  },
  {
    why: "the args a shape reads",
    old: "args: { game: run.game, run: dir, stage: id, round, part, role, roles: ROLES[work], briefs } } },\n",
    new: "args: { game: run.game, run: dir, stage: id, round, part, role, roles: ROLES[work], briefs, worker, agents } } },\n",
  },
  {
    why: "print the red rows",
    old: "  for (const l of out.lines) console.log(l);\n",
    new: "  for (const l of out.lines) console.log(l);\n  for (const n of out.notes) console.log(n);\n",
  },
  {
    why: "a red row turns advance red",
    old: '    return out.standing === "halted" ? 1 : 0;\n',
    new: '    return out.standing === "halted" || out.notes.length > 0 ? 1 : 0;\n',
  },
];

/** The text with every edit applied. Throws on an edit whose old text is not there exactly once. */
export function applyEdits(text: string, edits: readonly Edit[] = ADVANCE_EDITS): string {
  let out = text;
  for (const e of edits) {
    const at = out.indexOf(e.old);
    if (at < 0 || out.indexOf(e.old, at + 1) >= 0) throw new Error(`advance.ts: the edit "${e.why}" does not find its text exactly once`);
    out = out.slice(0, at) + e.new + out.slice(at + e.old.length);
  }
  return out;
}

/** Whether advance.ts already carries the edits. */
export const integrated = (text = readFileSync(ADVANCE, "utf8")): boolean => text.includes('from "../brief/advance.ts"');

/**
 * A harness folder whose every entry links to the real one, except `cmd/advance.ts`, which is advance.ts with the
 * edits applied (or the real file once it has them). Node resolves a link to its real path, so every module but the
 * patched one loads from the real harness. `remove()` deletes it.
 */
export function mirrorHarness(): { readonly dir: string; readonly advance: string; readonly remove: () => void } {
  const root = mkdtempSync(join(tmpdir(), "yard-n3-mirror-"));
  const dir = join(root, "harness");
  mkdirSync(join(dir, "cmd"), { recursive: true });
  for (const e of readdirSync(HARNESS)) if (e !== "cmd") symlinkSync(join(HARNESS, e), join(dir, e));
  // harness/tsconfig.json extends ../tsconfig.base.json, which a transformer resolves from the link's place.
  symlinkSync(join(HARNESS, "..", "tsconfig.base.json"), join(root, "tsconfig.base.json"));
  for (const e of readdirSync(join(HARNESS, "cmd"))) if (e !== "advance.ts") symlinkSync(join(HARNESS, "cmd", e), join(dir, "cmd", e));
  const text = readFileSync(ADVANCE, "utf8");
  writeFileSync(join(dir, "cmd", "advance.ts"), integrated(text) ? text : applyEdits(text));
  return { dir, advance: join(dir, "cmd", "advance.ts"), remove: () => rmSync(root, { recursive: true, force: true }) };
}

function main(verb: string | undefined): number {
  const text = readFileSync(ADVANCE, "utf8");
  if (verb === "check") {
    console.log(integrated(text) ? "advance.ts carries N3's edits" : "advance.ts does not carry N3's edits yet: node harness/brief/integrate.ts apply");
    return integrated(text) ? 0 : 1;
  }
  if (verb === "apply") {
    if (integrated(text)) return console.log("advance.ts carries N3's edits already"), 0;
    writeFileSync(ADVANCE, applyEdits(text));
    console.log(`applied ${ADVANCE_EDITS.length} edits to harness/cmd/advance.ts`);
    return 0;
  }
  console.error("usage: node harness/brief/integrate.ts check | apply");
  return 2;
}

if (import.meta.main && existsSync(ADVANCE)) process.exitCode = main(process.argv[2]);
