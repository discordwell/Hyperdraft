// Where a new game now meets each lesson of the audit (lessons.json), read from what the harness gives a game with no
// rows of its own: every brief of every stage, generated as `yard advance` would generate it; the registered checks; the
// defaults; the stage texts. Writes notes/hn-audit/where-met.md. Run from yard/:
//   node --experimental-strip-types notes/hn-audit/where-met.ts
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type Shape, STAGES } from "../../harness/graph.ts";
import { castOf, seatsOf, workOf } from "../../harness/brief/cast.ts";
import { briefIndex, briefText } from "../../harness/brief/generate.ts";
import { openHarness } from "../../harness/checks/registry.ts";
import { parseThen } from "../../harness/ledger/schema.ts";

const HERE = import.meta.dirname;
const YARD = join(HERE, "..", "..");
type Lesson = { id: string; lesson: string; gap: string; hold: string; rows: { id: string; binding: string | null }[]; rank?: number };
const lessons = JSON.parse(readFileSync(join(HERE, "lessons.json"), "utf8")) as Lesson[];

/** The rows list A wrote for lessons that had none (list-a.mjs NEW). */
const NEW_ROWS: Readonly<Record<string, readonly string[]>> = {
  "run-page-in-world": ["B5.27-run-page"],
  "intro-pictured": ["B5.24-intro-pictured"],
  "theme-of-its-kind": ["B5.25-kind"],
  "act1-curve": ["B5.23-act1"],
  "lone-card-trim": ["B5.19-lone-card"],
  "hidden-intent-answer": ["B5.23-hidden"],
  "undo-by-lift": ["B5.23-undo"],
  "send-up-marks": ["B5.26-send-up"],
  "risk-relics": ["B1.4-risk-relics"],
  "nerf-the-card": ["P19"],
  "not-a-clone": ["B5.16-own-turn"],
  "story-shown-to-owner": ["B5.22-story-shown"],
  "elite-pay-ceiling": ["B5.19-elite-pay"],
  "licensed-credits": ["B5.26-licence"],
  "hook-swept": ["B5.17-hook-swept"],
};
/** Lessons a stage's own text (or head.md, in every brief) states, read by the words it uses. */
const TEXTS: Readonly<Record<string, readonly [file: string, words: RegExp][]>> = {
  "map-shows-ahead": [["T2.draft.md", /golden rule/]],
  "intro-pictured": [["T2.draft.md", /two or three pictured screens/]],
  "theme-of-its-kind": [["T1.architect.md", /B5\.25-kind/], ["T2.judge.md", /B5\.25-kind/]],
  "send-up-marks": [["T1.architect.md", /B5\.26-send-up/]],
  "hidden-intent-answer": [["T3.draft.md", /B5\.23-hidden/]],
  "not-a-clone": [["T3.draft.md", /B5\.16-own-turn/]],
  "look-direction-two-steps": [["T6.synthesis.md", /L138/]],
  "lone-card-trim": [["A6.md", /B5\.19-lone-card/]],
  "act1-curve": [["A6.md", /B5\.23-act1/]],
  "owner-numbers-as-given": [["../head.md", /built first exactly as given/]],
};

const GAME = "new-game-probe";
const scratch = mkdtempSync(join(tmpdir(), "yard-hn-met-"));
const worker = join(scratch, "poteto-mode");
const dir = join(scratch, "runs", GAME);
mkdirSync(worker, { recursive: true });
mkdirSync(dir, { recursive: true });
writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
writeFileSync(join(dir, "run.json"), `${JSON.stringify({ game: GAME, theme: "A theme of its own, in one sentence." })}\n`);
const index = await briefIndex();
const AGENT_WORK = new Set(["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"]);
const told = new Map<string, Set<string>>(); // row id -> stages whose first-round briefs name it
for (const g of STAGES)
  workOf(g.id, "first").forEach((w, part) => {
    if (!AGENT_WORK.has(w)) return;
    const cast = castOf(g.id, w as Shape, "first");
    for (const seat of seatsOf(w as Shape, cast)) {
      const text = briefText({ game: GAME, dir, id: g.id, round: 1, part, role: "first", shape: w as Shape, index, worker }, cast, seat);
      for (const m of text.matchAll(/^- `([A-Z][^`]*)` \(/gm)) (told.get(m[1]!) ?? told.set(m[1]!, new Set()).get(m[1]!)!).add(g.id);
    }
  });
rmSync(scratch, { recursive: true, force: true });
const { registry } = await openHarness(join(YARD, "harness"));
const byId = new Map(index.rows.map((r) => [r.id, r]));
const order = (s: Set<string>) => STAGES.map((g) => g.id).filter((id) => s.has(id));

function rowMet(id: string): string | null {
  const r = byId.get(id);
  if (r === undefined) return null;
  if (r.scope !== "every-game") return `\`${id}\` stays ${r.scope.replace("game:", "")}'s (${r.alone})`;
  const h = r.holder;
  const stages = told.get(id);
  const briefs = stages && stages.size ? `the briefs of ${order(stages).join(" ")}` : null;
  switch (h.kind) {
    case "check":
      return `\`${id}\`: check ${h.id} (${registry.checks.get(h.id)?.cls ?? "?"})${briefs ? `, named in ${briefs}` : ""}`;
    case "brief":
      return `\`${id}\`: a carried line in ${briefs ?? "no brief"}`;
    case "edge":
      return `\`${id}\`: the edge ${h.from}>${h.to}${briefs ? `, named in ${briefs}` : ""}`;
    case "default":
      return `\`${id}\`: the default at ${h.path}`;
    case "stop":
      return `\`${id}\`: the stop page's ${h.part}`;
    case "none":
      return `\`${id}\`: ${h.proxy}`;
    case "pending": {
      const then = parseThen(h.then);
      if (then.kind === "brief") return `\`${id}\`: a carried line in ${briefs ?? "no brief"} (its check later: ${h.unit})`;
      const what = then.kind === "check" ? `${then.cls} ${then.id}` : then.kind === "edge" ? `the edge ${then.from}>${then.to}` : `a default (${then.what})`;
      return `\`${id}\`: waits on ${h.unit} for ${what}${briefs ? `; named in ${briefs}` : ""}`;
    }
  }
}

const stagesDir = join(YARD, "harness", "stages");
const texts = Object.fromEntries(readdirSync(stagesDir).map((f) => [f, readFileSync(join(stagesDir, f), "utf8")]));
texts["../head.md"] = readFileSync(join(YARD, "harness", "head.md"), "utf8");
const esc = (s: string) => s.replaceAll("|", "\\|");
const lines: string[] = [
  "# Where a new game meets each lesson (HN-A, 2026-12-10)",
  "",
  "Written by `where-met.ts` in this folder (`node --experimental-strip-types notes/hn-audit/where-met.ts` from `yard/`): every brief of every stage's first round is generated for a game with no rows of its own, and each lesson's rows are found in them. A row named in a stage's brief is met there; a check, a default or a stop part holds it in code; a row of one game says why it is that game's alone. The gap column is the audit's, before this unit.",
  "",
  "| # | Lesson | Gap before | Where a new game meets it now |",
  "|---|---|---|---|",
];
const ranked = [...lessons].sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
let n = 0;
const tally: Record<string, number> = {};
for (const l of ranked) {
  const ids = [...new Set([...l.rows.filter((r) => r.binding !== null).map((r) => r.id), ...(NEW_ROWS[l.id] ?? [])])];
  const met = ids.map(rowMet).filter((x): x is string => x !== null);
  const text = (TEXTS[l.id] ?? []).filter(([f, re]) => re.test(texts[f] ?? "")).map(([f]) => (f === "../head.md" ? "head.md, in every brief" : `the stage text ${f.replace(/\.md$/, "")}`));
  const every = ids.some((id) => byId.get(id)?.scope === "every-game");
  // A lesson the audit found held with no row of its own (a check, a default, a stage text, a judge): as it was.
  let kind = !every && text.length === 0 ? "not yet" : met.some((m) => /carried line in the briefs|named in the briefs/.test(m)) || text.length > 0 ? "told" : met.some((m) => /: check |default at|stop page|the edge /.test(m)) ? "held in code" : met.some((m) => /a judge/.test(m)) ? "judged" : "waits";
  // A lesson the audit found held (a check, a default, a stage text, a judge) with rows that wait, or none: as it was.
  // One it found told in prose with nothing computing it (tier 2) is told as before, and its check still waits.
  const before: string[] = [];
  if ((kind === "waits" || kind === "not yet") && l.gap === "none") (before.push(`held as the audit found it: ${l.hold}`), (kind = "held as before"));
  else if (kind === "waits" && (l as { tier?: number }).tier === 2) (before.push("told in prose by the stage texts, as the audit read them"), (kind = "told in prose; its check waits"));
  const where = [...text, ...met, ...before].join("; ") || "nothing yet";
  tally[kind] = (tally[kind] ?? 0) + 1;
  lines.push(`| ${l.rank ?? ++n + 53} | **${l.id}** (${kind}) | ${l.gap} | ${esc(where)} |`);
}
lines.splice(4, 0, `Counts: ${Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(", ")}. "told": a brief line, a stage text or head.md names it to the seats that decide it; "held in code": a registered check, a default, an edge or a stop part, with nothing for a seat to do; "judged": a named judge seat; "waits": every game's row, pending on the check or default it names; "held as before": the audit found it held (a check, a default, a stage text or a judge) and its rows wait or it has none; "told in prose; its check waits": the audit's tier 2, a stage text tells it and nothing computes it yet; "not yet": no every-game row and no text.`, "");
writeFileSync(join(HERE, "where-met.md"), `${lines.join("\n")}\n`);
console.log(Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(", "));
