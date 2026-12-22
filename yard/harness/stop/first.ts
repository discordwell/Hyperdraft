// A stop page's first screen (DESIGN 1.3; harness unit HU, 2026-12-11): what an owner with five minutes needs, in this
// order: how to play it, three to six pictures of the game as it now plays, what changed since he last looked, the five
// worst things still open in plain words, and what is his to decide. He plays first and reads second, by eye (BRIEF
// 5.4, 1.2). Everything else is below it, folded (page.ts).
//
// The second game's first stop (2026-12-11) opened on its story, then twenty composed style screens and 170 lines of
// the story; its open items were a wall of check ids and ask ids. Here an open item's words are its finding's first
// sentence by a rule the page's writer applies (PLAIN); an item whose first sentence still names an id is shown only in
// the folded list with its ids, and the first screen takes the next one.

import { foundLine, openFound } from "../run/found.ts";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { STAGES, stageOf, type StageId } from "../graph.ts";
import { readJournal, type JournalRow } from "../run/journal.ts";
import type { RunState, StopNo } from "../run/state.ts";

// ---- plain words ------------------------------------------------------------------------------------------------------

/**
 * The rule that makes a finding's words plain, as data: what is taken out, where its first sentence ends, and which
 * words are ids. A finding whose first sentence still holds an id is not plain, and no word of it is guessed away.
 */
export const PLAIN = {
  /** Taken out first: where a finding came from, said before it ("S21 (looker-screen): ...", "Looker-rules finding 4: ..."). */
  lead: /^(?:[A-Z]{1,2}\d+|[A-Za-z-]+ finding \d+)\s*(?:\([^()]*\))?\s*:\s*/,
  /** Then, again until none is left: a parenthesis says where a finding came from or what it waits on. */
  drop: /\s*\([^()]*\)/g,
  /** Where a first sentence ends, outside quotes: a full stop before a capital or a figure, a semicolon, a question. */
  ends: /(?:\.(?=\s+["'A-Z0-9])|;(?=\s)|[?!](?=\s))/g,
  /** Words that are ids, each with what it is. */
  ids: [
    { what: "a check's or a file's dotted name (screen.harder-way, play.spec)", re: /\b[a-z][a-z0-9]*\.[a-z][a-z0-9-]*\b/ },
    { what: "a stage, a ledger row or a finding (T7, LN22, B5.27, F1)", re: /\b[A-Z]{1,2}\d+(?:\.\d+)?\b/ },
    { what: "a round (r9)", re: /\br\d+\b/ },
    { what: "a workshop thing by its number (promise 34, rule 120, finding 5, probe 3)", re: /\b(?:promise|rule|finding|item|probe|ask|round|row|stage|step|gap|plant|lane|band|check|seat|premise|defect|fault|line|note)s? \d+\b/i },
    { what: "a commit", re: /\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/ },
    { what: "a path", re: /[\w.-]+\/[\w.-]+\/?/ },
    { what: "code", re: /`[^`]*`|\b[a-z]+[A-Z][A-Za-z]+\b|\b[A-Za-z]+_[A-Za-z_]+\b/ },
  ],
} as const;

/** Where the first sentence of `text` ends (an index past its last character), outside any quote. */
function firstEnd(text: string): number {
  let quote: string | null = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    const before = i === 0 ? " " : text[i - 1]!;
    const after = text[i + 1] ?? " ";
    if (c === '"') quote = quote === '"' ? null : quote ?? '"';
    else if (c === "'" && quote === null && /[\s(:]/.test(before) && /\S/.test(after)) quote = "'";
    else if (c === "'" && quote === "'" && /\S/.test(before) && /[\s.,;:!?)]/.test(after)) quote = null;
    if (quote !== null) continue;
    PLAIN.ends.lastIndex = i;
    const m = PLAIN.ends.exec(text);
    if (m !== null && m.index === i) return i + (c === "." || c === "?" || c === "!" ? 1 : 0);
  }
  return text.length;
}

/** The finding's first sentence in plain words, or null when it still names an id. */
export function plainOf(text: string): string | null {
  let t = text.trim().replace(PLAIN.lead, "");
  for (let prev = ""; prev !== t; ) [prev, t] = [t, t.replace(PLAIN.drop, "")];
  t = t.replace(/\s+/g, " ").trim();
  t = t.slice(0, firstEnd(t)).trim().replace(/[\s,:;—-]+$/, "");
  if (t === "" || PLAIN.ids.some((x) => x.re.test(t))) return null;
  t = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.?!]$/.test(t) ? t : `${t}.`;
}

/** The ids a text still names, each by what it is (PLAIN.ids), after its parentheses are taken out. */
export function idsIn(text: string): readonly string[] {
  let t = text;
  for (let prev = ""; prev !== t; ) [prev, t] = [t, t.replace(PLAIN.drop, "")];
  return PLAIN.ids.filter((x) => x.re.test(t)).map((x) => x.what);
}

/** Said in place of a question none of whose words are plain: the question is asked whole in the fold below. */
export const ASKED_BELOW = "A choice waits on your answer, asked in full below.";

/**
 * A question to the owner in plain words, for the first screen (the HU check's "Not held" 3, 2026-12-11: the third
 * game's licence question carried "licence.md section 4" and "(forks F1, F2)" onto it). The question's own plain words
 * when its writer gave them and they name no id; else its words by the rule: parentheses out, and each clause that
 * still names an id left to the fold, where the question stands whole. A question is never dropped from the screen.
 */
export function plainQuestion(ask: string, plain?: string): string {
  if (plain !== undefined && plain.trim() !== "" && idsIn(plain).length === 0) {
    const t = plain.replace(/\s+/g, " ").trim();
    return /[.?!]$/.test(t) ? t : `${t}.`;
  }
  let t = ask.replace(PLAIN.lead, "");
  for (let prev = ""; prev !== t; ) [prev, t] = [t, t.replace(PLAIN.drop, "")];
  t = t.replace(/\s+/g, " ").trim();
  const clauses: string[] = [];
  for (let rest = t; rest !== ""; ) {
    const end = firstEnd(rest);
    const clause = rest.slice(0, end).trim().replace(/[\s,:;—-]+$/, "");
    rest = rest.slice(end).replace(/^[\s;]+/, "");
    if (clause !== "" && !PLAIN.ids.some((x) => x.re.test(clause))) clauses.push(/[.?!]$/.test(clause) ? clause : `${clause}.`);
  }
  const out = clauses.map((c) => c.charAt(0).toUpperCase() + c.slice(1)).join(" ");
  return out === "" ? ASKED_BELOW : out;
}

// ---- what is open --------------------------------------------------------------------------------------------------

/** One open finding as the page lists it whole, and its plain words for the first screen, or null when it has none. */
export type OpenThing = { readonly stage: StageId; readonly raw: string; readonly plain: string | null };

/**
 * Everything still open, worst first (run/found.ts): what the landings and their readings found. A defect says itself in
 * plain words; a check by what it measures (`plainCheck`); a test, a diff or an ask stays in the fold.
 */
export function openThings(s: RunState, plainCheck: (check: string) => string | null = () => null): readonly OpenThing[] {
  return openFound(s)
    .filter((f) => f.kind !== "list")
    .map((f) => ({ stage: f.stage, raw: foundLine(f), plain: f.kind === "unplayable" ? "The newest build cannot be played through." : f.kind === "defect" ? plainOf(f.what.replace(/ \(waits on ask [^)]*\)$/, "")) : f.kind === "band" ? plainCheck(f.id) : null }));
}

// ---- what changed ----------------------------------------------------------------------------------------------------

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** A day as a person says it: "11 December". */
export const dayOf = (iso: string): string => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1] ?? ""}`;

const andList = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const named = (id: StageId): string => {
  const t = stageOf(id).title;
  return /^the\b/.test(t) ? t : `the ${t}`;
};

/**
 * When the owner last looked: the latest of his notes, his sends back and his leaving a stop. Null when he has not
 * looked yet (a run with no word of his).
 */
export function lastLooked(journal: readonly JournalRow[], s: RunState): string | null {
  const at = [
    ...journal.filter((r) => (r.event === "note" && r["by"] === "owner") || (r.event === "step-back" && r["by"] === "the owner")).map((r) => r.at),
    ...(["1", "2", "3"] as const).map((k) => s.stops[k].left).filter((x): x is string => x !== null),
  ].sort();
  return at.at(-1) ?? null;
}

/**
 * What changed since he last looked, in at most six lines a person would say aloud: the stages done since (again, or
 * for the first time), how many rounds the stage before the stop took, what became of his notes, and his sends back.
 * Read from the journal alone.
 */
export function changedLines(dir: string, s: RunState, n: StopNo, created: string): readonly string[] {
  const journal = readJournal(dir);
  const since = lastLooked(journal, s) ?? created;
  const merges = journal.filter((r) => r.event === "merge" && typeof r.stage === "string" && !stageOf(r.stage).work.includes("page"));
  const doneSince = [...new Set(merges.filter((r) => r.at > since).map((r) => r.stage!))].sort((a, b) => STAGES.findIndex((g) => g.id === a) - STAGES.findIndex((g) => g.id === b));
  const before = new Set(merges.filter((r) => r.at <= since).map((r) => r.stage!));
  const again = doneSince.filter((id) => before.has(id));
  const first = doneSince.filter((id) => !before.has(id));
  const lines: string[] = [];
  const when = lastLooked(journal, s) === null ? "Since the run began" : `Since you last looked, on ${dayOf(since)}`;
  if (again.length > 0) lines.push(`${when}, ${andList(again.map(named))} ${again.length === 1 ? "was" : "were"} done again.`);
  if (first.length > 0) lines.push(`${again.length > 0 ? "And" : `${when},`} ${andList(first.map(named))} ${first.length === 1 ? "was" : "were"} done for the first time.`);
  const page = STAGES.find((g) => g.stop === n);
  const last = page?.needs.find((x) => doneSince.includes(x));
  if (last !== undefined) {
    const rounds = journal.filter((r) => r.event === "round" && r.stage === last && r.at > since).length + 1;
    if (rounds > 1) lines.push(`Since then, ${named(last)} took ${rounds} rounds to pass.`);
  }
  const prevLeft = n === 1 ? created : s.stops[`${(n - 1) as StopNo}`].left ?? created;
  const his = journal.filter((r) => r.event === "note" && r["by"] === "owner" && r.key.startsWith("note|") && r.at >= prevLeft).map((r) => String(r["row"]));
  if (his.length > 0) {
    const taken = new Set(journal.filter((r) => r.event === "note" && r["state"] === "taken").map((r) => String(r["row"])));
    const inWork = his.filter((id) => taken.has(id)).length;
    lines.push(`Of your ${his.length} notes${n === 1 ? "" : " since the last stop"}, ${inWork} ${inWork === 1 ? "is" : "are"} in the build and ${his.length - inWork} wait${his.length - inWork === 1 ? "s" : ""} for a later stage.`);
  }
  const backs = journal.filter((r) => r.event === "step-back" && r["by"] === "the owner" && r.at > since);
  for (const b of backs) lines.push(`You sent the run back on ${dayOf(b.at)}, to ${andList((Array.isArray(b["to"]) ? (b["to"] as string[]) : []).map(named))}.`);
  if (n !== 1) {
    const file = join(dir, "changes.tsv");
    if (existsSync(file)) {
      const [head, ...rows] = readFileSync(file, "utf8").split("\n").filter((l) => l.trim() !== "");
      const cols = (head ?? "").split("\t").map((c) => c.trim().toLowerCase());
      const at = cols.indexOf("at");
      const power = cols.indexOf("power");
      const recent = rows.map((r) => r.split("\t")).filter((r) => at < 0 || (r[at] ?? "") >= since);
      const cuts = recent.filter((r) => (r[power] ?? "").trim().toLowerCase() === "down").length;
      const ups = recent.filter((r) => (r[power] ?? "").trim().toLowerCase() === "up").length;
      if (cuts + ups > 0) lines.push(`${cuts + ups} ${cuts + ups === 1 ? "change" : "changes"} moved the game's strength: ${cuts} ${cuts === 1 ? "cut" : "cuts"} and ${ups} ${ups === 1 ? "raise" : "raises"}.`);
    }
  }
  return lines.slice(0, 6);
}
