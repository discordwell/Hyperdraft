// Re-keys the table after the game's strings move (BUILD-WORDS.md W1, "Re-keying"). A client key is its file and line
// and a content key its object's path, so a branch that moves a file's lines, renumbers a list or builds a plan line
// gives a string a new key, and the table's entry for it no longer finds it (apply.ts reports it moved and applies
// nothing). Run from yard/, on a current census (node tools/words/census.ts first):
//
//   node tools/words/rekey.ts               renames each entry that follows its string in its section file
//                                           (sections/<section>.words.json), retires a cut whose string is gone when
//                                           another string took its key, then brings the rest along: join.ts,
//                                           census.ts (it reads the table's plan lines), census.ts sections, join.ts
//   node tools/words/rekey.ts --dry-run     prints the plan and writes nothing
//   --with <answers.json>                   first applies a person's answers to what an earlier run listed, through
//                                           the same section files: { "answers": [{ "key", "to"?, "old"?, "new"?, "why"? }] }
//   --report <file>                         also writes the plan as markdown
//   --since <commit>                        the commit the table was last current at (default: the last commit that
//                                           wrote census.json); a client key's entry settled there follows git's diff
//                                           of its file from there before its text (git-lines.ts)
//
// The rules are rekey-plan.ts's. Run twice, the second run changes nothing. What it cannot place it lists with what
// its key shows now, and join.ts --check fails until a person settles each; it never writes words.json itself.

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { followByGit } from "./git-lines.ts";
import type { Listed, Placed, Plan } from "./rekey-plan.ts";
import { applyRekey, planRekey } from "./rekey-plan.ts";
import type { Row } from "./rows.ts";
import type { SectionEntry, SectionFile, SectionName } from "./section-file.ts";
import { readSection, SECTION_IDS, writeSection } from "./section-file.ts";
import { SECTIONS } from "./sections.ts";

const here = dirname(fileURLToPath(import.meta.url));
const yard = resolve(here, "../..");
const out = join(yard, "../docs/yard/noir/words");
const dir = join(out, "sections");
const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
const argOf = (flag: string): string | undefined => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};

const node = (script: string, ...rest: string[]) => spawnSync(process.execPath, [join(here, script), ...rest], { cwd: yard, encoding: "utf8", maxBuffer: 1 << 26 });

// The plan names the census's keys, so the census on disk must be the game's now.
const census = node("census.ts", "--check");
if (census.status !== 0) {
  console.error(`rekey: the census is not current (${census.stderr.trim() || census.stdout.trim()}); run node tools/words/census.ts first`);
  process.exit(1);
}
const rows: readonly Row[] = (JSON.parse(readFileSync(join(out, "census.json"), "utf8")) as { rows: Row[] }).rows;
const files = new Map<SectionName, SectionFile>(SECTION_IDS.map((s) => [s, readSection(dir, s)]));
const changed = new Set<SectionName>();

// ------------------------------------------------------------------------------------------------ A person's answers

/** A person's answer to a listed entry: the key its string stands at now, and its texts as built and as decided. */
type Answer = { readonly key: string; readonly to?: string; readonly old?: string | null; readonly new?: string | null; readonly why?: string };

const withFile = argOf("--with");
let answered = 0;
/** A person's renames, key to key, which the plan takes as given, and the texts each brings. */
const moves = new Map<string, string>();
const withMove = new Map<string, Partial<SectionEntry>>();
if (withFile !== undefined) {
  const answers = (JSON.parse(readFileSync(resolve(withFile), "utf8")) as { answers: Answer[] }).answers;
  const find = (key: string): { s: SectionName; e: SectionEntry } | undefined => {
    for (const [s, f] of files) {
      const e = f.entries.find((x) => x.key === key);
      if (e !== undefined) return { s, e };
    }
    return undefined;
  };
  const faults: string[] = [];
  for (const a of answers) {
    const fields = { ...(a.old === undefined ? {} : { old: a.old }), ...(a.new === undefined ? {} : { new: a.new }), ...(a.why === undefined ? {} : { why: a.why }) };
    const fits = (e: SectionEntry) => Object.entries(fields).every(([k, v]) => e[k as keyof SectionEntry] === v);
    const to = a.to ?? a.key;
    // Applied on an earlier run: the entry stands at its key as answered. Looked at first, since a string that followed
    // after it may hold the answer's old key now (narrate.ts:325's line moved to :328 once :328's went to :336).
    const there = find(to);
    if (there !== undefined && fits(there.e)) continue;
    const at = find(a.key);
    if (at === undefined) {
      faults.push(`${a.key}: no entry has this key${to === a.key ? "" : `, and the one at ${to} is not as answered`}`);
      continue;
    }
    answered++;
    // A move goes with the plan, so it may land on a key whose entry moves away in the same run; its texts change only
    // if the plan takes the move.
    if (to === a.key) {
      Object.assign(at.e, fields);
      changed.add(at.s);
    } else {
      moves.set(a.key, to);
      withMove.set(a.key, fields);
    }
  }
  if (faults.length > 0) {
    console.error(`rekey: ${faults.length} answers do not fit the table:\n${faults.map((f) => `  ${f}`).join("\n")}`);
    process.exit(1);
  }
}

// ------------------------------------------------------------------------------------------------ The plan

const placed: Placed[] = [...files].flatMap(([section, f]) => f.entries.map((e) => ({ ...e, section })));
// A key two entries hold is one string twice in the table: which of them follows it is a person's (join.ts --check
// reports it too). Found by key, a rename would take whichever comes first.
const holders = new Map<string, Placed[]>();
for (const e of placed) holders.set(e.key, [...(holders.get(e.key) ?? []), e]);
const twice = [...holders].filter(([, es]) => es.length > 1);
if (twice.length > 0) {
  console.error(`rekey: ${twice.length} keys are held by two entries; settle each first:\n${twice.map(([k, es]) => `  ${k} (${es.map((e) => e.section).join(", ")})`).join("\n")}`);
  process.exit(1);
}
// Git's diff from the commit the table was last current at: there, the census's rows were the game's, so an entry whose
// key showed its text there was that string, and git says where its line went.
const root = resolve(yard, "..");
const censusPath = "docs/yard/noir/words/census.json";
const since = argOf("--since") ?? spawnSync("git", ["log", "-1", "--format=%H", "--", censusPath], { cwd: root, encoding: "utf8" }).stdout.trim();
const atSince = spawnSync("git", ["show", `${since}:${censusPath}`], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
const baseText = new Map<string, string>(atSince.status === 0 ? (JSON.parse(atSince.stdout) as { rows: Row[] }).rows.map((r) => [r.key, r.text]) : []);
const wereSettled = placed.filter((e) => /^yard\//.test(e.key) && baseText.has(e.key) && [e.old, e.new].includes(baseText.get(e.key)!)).map((e) => e.key);
const byGit = since === "" ? new Map<string, string>() : followByGit(root, since, wereSettled);
console.log(`rekey: git's diff from ${since === "" ? "no commit" : since.slice(0, 9)}: ${wereSettled.length} client keys settled there, ${byGit.size} lines it places`);
const plan = planRekey(rows, placed, moves, byGit);

const md = (s: string | null): string => (s === null ? "" : s.replace(/\|/g, "\\|").replace(/\n/g, " "));
const short = (s: string, n = 80): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const sectionOf = (r: Row): string => SECTIONS.find((s) => s.has(r))?.id ?? "none";
const count = (p: Plan, how: string) => p.renames.filter((r) => r.how === how).length;

function report(p: Plan): string {
  const lines = [
    "## Counts",
    "",
    "| | |",
    "|---|---:|",
    `| Entries in the table | ${placed.length} |`,
    `| Settled: the key shows the entry's old or new text, or its plan line is still planned | ${p.counts.settled} |`,
    `| Followed by git's diff: a string at a new key of its file | ${count(p, "git")} |`,
    `| Followed by its text: a string at a new key of its file or object | ${count(p, "moved")} |`,
    `| Matched: a plan line built | ${count(p, "plan")} |`,
    `| Matched: a new string set in code | ${count(p, "new")} |`,
    `| Moved by a person's answer (--with) | ${count(p, "answer")} |`,
    `| Retired: a cut whose string is gone, its key now another's | ${p.retired.length} |`,
    `| Done: a cut whose key and string are both gone | ${p.counts.gone} |`,
    `| New strings no built key shows yet | ${p.counts.newWaiting} |`,
    `| Listed for a person | ${p.listed.length} |`,
    `| Strings no entry holds (a section's writer gives each an entry) | ${p.unheld.length} |`,
    "",
    "## Renamed",
    "",
    "| Section | From | To | How | Text |",
    "|---|---|---|---|---|",
    ...p.renames.map((r) => `| ${r.section} | \`${r.from}\` | \`${r.to}\` | ${r.how} | ${md(short(r.text))} |`),
    "",
    "## Retired",
    "",
    "| Section | Key | The string it cut | Its key now holds |",
    "|---|---|---|---|",
    ...p.retired.map((r) => `| ${r.section} | \`${r.key}\` | ${md(short(r.old ?? ""))} | \`${r.by}\`'s string |`),
    "",
    "## For a person",
    "",
    "| Section | Key | Why | Shows now | Old | New |",
    "|---|---|---|---|---|---|",
    ...p.listed.map((l: Listed) => `| ${l.section} | \`${l.key}\` | ${md(l.why)} | ${l.now === null ? "*(no such key)*" : md(short(l.now))} | ${md(short(l.old ?? ""))} | ${l.new === null ? "*cut*" : md(short(l.new))} |`),
    "",
    "## Strings no entry holds",
    "",
    "| Key | Kind | Section | Text |",
    "|---|---|---|---|",
    ...p.unheld.map((r) => `| \`${r.key}\` | ${r.kind} | ${sectionOf(r)} | ${md(short(r.text))} |`),
  ];
  return `${lines.join("\n")}\n`;
}

const text = report(plan);
const reportTo = argOf("--report");
if (reportTo !== undefined) writeFileSync(resolve(reportTo), text);
console.log(text.split("\n## Renamed")[0]);
for (const l of plan.listed) console.log(`for a person: ${l.key} (${l.section}): ${l.why}; shows ${l.now === null ? "no such key" : `«${short(l.now, 60)}»`}`);
for (const r of plan.unheld) console.log(`no entry: ${r.key} (${r.kind}, ${sectionOf(r)}): «${short(r.text, 60)}»`);

if (DRY) {
  console.log(`rekey --dry-run: ${plan.renames.length} to rename, ${plan.retired.length} to retire${withFile === undefined ? "" : `, ${answered} answers to apply`}; nothing written`);
  process.exit(0);
}
if (plan.renames.length === 0 && plan.retired.length === 0 && changed.size === 0) {
  console.log("rekey: nothing to re-key; nothing written");
  process.exit(0);
}

// ------------------------------------------------------------------------------------------------ Writing

for (const s of applyRekey(new Map([...files].map(([s, f]) => [s, f.entries])), plan, withMove)) changed.add(s);
for (const s of changed) writeSection(dir, s, files.get(s)!);
console.log(`rekey: ${plan.renames.length} renamed, ${plan.retired.length} retired${withFile === undefined ? "" : `, ${answered} answers applied`}; ${[...changed].join(", ")} written`);

// The table, then the census (its plan rows read the table), the sections' key lists, and the table again on them.
for (const step of [["join.ts"], ["census.ts"], ["census.ts", "sections"], ["join.ts"]]) {
  const run = node(step[0]!, ...step.slice(1));
  const said = `${run.stdout}${run.stderr}`.trim().split("\n");
  console.log(`  ${step.join(" ")}: ${said.at(-1)}`);
  if (run.status !== 0) {
    console.error(said.join("\n"));
    process.exit(1);
  }
}
const check = node("join.ts", "--check");
console.log(check.status === 0 ? "  join.ts --check: passes" : `  join.ts --check: ${check.stderr.split("\n")[0]} (each listed above, for a person)`);
