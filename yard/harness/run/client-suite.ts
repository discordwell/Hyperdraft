// A stage's end runs the game's client typecheck and suite when its merge changes the game's rules (WHY.md ask 8: the
// second game's mechanic stage renamed an engine operation, its client had no line for the new one, the fight page went
// blank whenever the card was in hand, and the client reached the trunk with 44 red tests, because a gameplay stage's
// end ran `pnpm game` alone).
//
// Which stages' ends run it: every stage end whose diff from the trunk changes a file of the game's own folder outside
// its client (its pack, its modules, its tuning: the game's rules), when the game's manifest names a client the shell
// draws, and when none of the stage's lanes' loops is `pnpm gfx`. A graphics stage's end already runs the client's
// typecheck and tests inside `pnpm gfx` and is refused on any red there: that is how the next screen stage mends a
// client found red. A stage that changes no rules of its game, and a game with no client yet, run nothing here.
//
// A client red at the merged head is not refused for a red the trunk already had: the suite is run again in the same
// lane with the game's rules files as the trunk holds them and everything else (the client among it) as merged, and only
// what is red with the stage's rules and green with the trunk's refuses the merge. So a client already red on the trunk
// (the second game's, until its next screen stage) never strands a stage before that screen stage, and a stage that
// makes it redder is still refused, with the lines that name what the client does not know.
//
// Unless the stage cannot write the client: a game's client is the graphics lane's (lanes.ts), so a gameplay stage
// refused for it could mend nothing in its own lane, and the screen stage that can comes after it (the HS check,
// 2026-12-11: the second game's slice lane, at its rules of that day, left 42 tests red that the trunk's rules left
// green; refused, it would have waited on its own next stage). Such a stage merges, and its red is carried as a late
// note placed at the next stage that draws the game, whose pnpm gfx refuses a red client, naming each red line.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { appendLateNote, readLateNotes } from "../brief/late-notes.ts";
import type { LateRow } from "../brief/late-notes.ts";
import { STAGES } from "../graph.ts";
import * as L from "./lanes.ts";
import { runTimed } from "./push.ts";
import type { Fault } from "./guard.ts";

/** The gate the runner adds for the client of a stage whose work the client follows (graph.ts `clientFollows`;
 * stage.ts `withClientSuite`). */
export const CLIENT_CHECK = "run.client-suite";

/** A red line of the client's: a typecheck error as tsc prints it, or a failing test by its full name, with its first line of error. */
export type Red = { readonly id: string; readonly line: string };

/** The client's folder under the worktree, from the manifest the worktree holds; null with no client the shell draws. */
export function clientFolder(wt: string, game: string): string | null {
  const f = join(wt, "yard", "games", game, "game.json");
  if (!existsSync(f)) return null;
  const m = JSON.parse(readFileSync(f, "utf8")) as { readonly client?: unknown };
  if (typeof m.client !== "string" || !m.client.endsWith(".tsx")) return null;
  return m.client.split("/").slice(0, -1).join("/");
}

/** The game's rules files the diff from `trunk` to the worktree's HEAD changes: under its folder, outside its client. */
export function rulesChanged(wt: string, game: string, trunk: string, client: string | null): readonly string[] {
  const r = L.gitTry(wt, ["diff", "--name-only", "--no-renames", trunk, "HEAD", "--", `yard/games/${game}/`]);
  if (r.code !== 0) return [];
  return r.out
    .split("\n")
    .filter((f) => f.trim() !== "")
    .filter((f) => client === null || !f.startsWith(`${client}/`));
}

/** Every folder under `dir` (from the worktree's root) that holds a tsconfig.json. */
function projects(wt: string, dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string): void => {
    const abs = join(wt, d);
    if (!existsSync(abs)) return;
    if (existsSync(join(abs, "tsconfig.json"))) out.push(d);
    for (const e of readdirSync(abs, { withFileTypes: true })) if (e.isDirectory() && !["node_modules", "dist", "out"].includes(e.name) && !e.name.startsWith(".")) walk(`${d}/${e.name}`);
  };
  walk(dir);
  return out.sort();
}

/** What a vitest JSON report says failed: each failing test by its full name, with the first line of its error. */
export function failedTests(json: string): readonly Red[] {
  let r: { readonly testResults?: readonly { readonly name?: string; readonly message?: string; readonly status?: string; readonly assertionResults?: readonly { readonly fullName?: string; readonly status?: string; readonly failureMessages?: readonly string[] }[] }[] };
  try {
    r = JSON.parse(json) as typeof r;
  } catch {
    return [{ id: "vitest", line: "the suite wrote no report it could be read from" }];
  }
  const out: Red[] = [];
  for (const file of r.testResults ?? []) {
    const failed = (file.assertionResults ?? []).filter((a) => a.status === "failed");
    for (const a of failed) out.push({ id: `test: ${a.fullName ?? "?"}`, line: `${a.fullName ?? "?"}: ${(a.failureMessages?.[0] ?? "").split("\n")[0]!.slice(0, 240)}` });
    // A file that failed before any test ran (an import that throws, a module the client does not resolve).
    if (failed.length === 0 && file.status === "failed") out.push({ id: `file: ${file.name ?? "?"}`, line: `${(file.name ?? "?").replace(/^.*\/yard\//, "yard/")}: ${(file.message ?? "").split("\n")[0]!.slice(0, 240)}` });
  }
  return out;
}

/** What tsc printed as errors: each by its file, line and message. */
export function typeErrors(out: string): readonly Red[] {
  return out
    .split("\n")
    .filter((l) => /error TS\d+:/.test(l))
    .map((l) => ({ id: `tsc: ${l.trim()}`, line: l.trim().slice(0, 300) }));
}

export type SuiteRun = { readonly red: readonly Red[]; readonly ms: number; readonly hung: boolean };

/** The client's typecheck (every project in its folder) and its suite (when it has a vitest.config.ts), run in the worktree's yard/. */
export async function runClient(wt: string, client: string, report: string, limitMs: number): Promise<SuiteRun> {
  const yard = join(wt, "yard");
  const folder = client.replace(/^yard\//, "");
  const began = Date.now();
  const red: Red[] = [];
  let hung = false;
  for (const p of projects(wt, client)) {
    const r = await runTimed(join(yard, "node_modules", ".bin", "tsc"), ["-p", p.replace(/^yard\//, "")], yard, Math.max(1000, limitMs - (Date.now() - began)));
    hung ||= r.hung;
    red.push(...typeErrors(`${r.out}\n${r.err}`));
  }
  if (existsSync(join(yard, folder, "vitest.config.ts"))) {
    mkdirSync(join(report, ".."), { recursive: true });
    rmSync(report, { force: true });
    const r = await runTimed(join(yard, "node_modules", ".bin", "vitest"), ["run", "--config", `${folder}/vitest.config.ts`, "--reporter=json", `--outputFile=${report}`], yard, Math.max(1000, limitMs - (Date.now() - began)));
    hung ||= r.hung;
    if (r.code !== 0 || existsSync(report)) red.push(...(existsSync(report) ? failedTests(readFileSync(report, "utf8")) : [{ id: "vitest", line: `the suite ended (exit ${String(r.code)}) with no report: ${(r.err || r.out).trim().split("\n").slice(-2).join(" ").slice(0, 240)}` }]));
    rmSync(report, { force: true });
  }
  return { red, ms: Date.now() - began, hung };
}

/**
 * Writes `files` into the worktree as `trunk` holds them for `fn`, then as HEAD holds them, whatever `fn` does: the tree
 * is as it was after, and the index is never touched (a checkout of paths over the work tree is never run, lanes.ts). A
 * file one side lacks is removed while that side stands.
 */
async function withTrunkRules<T>(wt: string, trunk: string, files: readonly string[], fn: () => Promise<T>): Promise<T> {
  const put = (ref: string) => {
    for (const f of files) {
      const blob = L.blobAt(wt, ref, f);
      if (blob === null) rmSync(join(wt, f), { force: true });
      else {
        mkdirSync(dirname(join(wt, f)), { recursive: true });
        writeFileSync(join(wt, f), blob);
      }
    }
  };
  try {
    put(trunk);
    return await fn();
  } finally {
    put("HEAD");
  }
}

/** `carried`: the stage's own red, when the stage cannot write the client and its merge goes on (carryClientRed).
 * `slow`: the milliseconds the run at the merged head took, when it ended past its limit and before its hard stop. */
export type ClientAtEnd = { readonly fault: Fault | null; readonly lines: readonly string[]; readonly carried?: readonly Red[]; readonly slow?: number };

/** The first stage after `from` in the graph's order that holds the graphics lane: the one that can mend the client. */
export function nextDrawingStage(from: string): string | null {
  const i = STAGES.findIndex((g) => g.id === from);
  if (i < 0) return null;
  return STAGES.slice(i + 1).find((g) => g.lanes.includes("graphics"))?.id ?? null;
}

/**
 * The stage's own client red, carried as a maintainer's late note placed at the next stage that draws the game, in the
 * run folder `runDir`; written once (the same words placed at the same stage are the note already there). Null when no
 * later stage draws the game: the red then refuses the merge as before.
 */
export function carryClientRed(runDir: string, game: string, from: string, reds: readonly Red[], now: string): { readonly stage: string; readonly note: LateRow } | null {
  const stage = nextDrawingStage(from);
  if (stage === null) return null;
  const shown = reds.slice(0, 6).map((r) => r.line.replace(/\s+/g, " ").slice(0, 160)).join("; ");
  const rule = `The ${game} client is mended for the rules ${from} merged: ${reds.length} of its typecheck lines and tests are red with them and green with the rules before (${shown}${reds.length > 6 ? `; and ${reds.length - 6} more` : ""}), and ${from}'s lanes could not write the client.`;
  const flat = (x: string) => x.replace(/\s+/g, " ").trim();
  const again = readLateNotes(runDir).find((n) => n.by === "maintainer" && n.placed === stage && flat(n.rule) === flat(rule));
  return { stage, note: again ?? appendLateNote(runDir, game, { at: now, by: "maintainer", rule, quote: null, mark: null, binding: null, placed: stage }) };
}

/**
 * At a stage's end, at the merged head in the lane's worktree `wt`: the client's typecheck and suite when the merge
 * changes the game's rules (above). A fault refuses the merge (`client.red`), naming what is red with the stage's rules
 * and green with the trunk's; the lines say what ran, or why nothing did.
 *
 * `hardStop`: the suite runs to that many times `limitMs` before it is stopped (`client.over-budget`), and one that ends
 * past `limitMs` and before it is carried as slow (`slow`), however it ended; its red is read as any red. Without it the
 * suite is stopped at `limitMs` (the gate's run, which the end runs again).
 */
export async function clientAtEnd(a: { readonly wt: string; readonly game: string; readonly trunk: string; readonly gfx: boolean; readonly writes: boolean; readonly report: string; readonly limitMs: number; readonly hardStop?: number }): Promise<ClientAtEnd> {
  const client = clientFolder(a.wt, a.game);
  if (client === null) return { fault: null, lines: [] };
  if (a.gfx) return { fault: null, lines: [] };
  const rules = rulesChanged(a.wt, a.game, a.trunk, client);
  if (rules.length === 0) return { fault: null, lines: [] };
  const stopMs = a.limitMs * (a.hardStop ?? 1);
  const head = await runClient(a.wt, client, a.report, stopMs);
  const what = `the ${a.game} client's typecheck and suite`;
  const secs = (ms: number): number => Math.round(ms / 100) / 10;
  if (head.hung) return { fault: { code: "client.over-budget", path: client, message: `${what} ran past ${a.hardStop === undefined ? `${secs(a.limitMs)} s` : `their hard stop of ${secs(stopMs)} s, ${a.hardStop} times their limit of ${secs(a.limitMs)} s,`} at the merged head and were stopped` }, lines: [] };
  // 2026-12-17 (BRIEF 5.47, the owner, 2026-12-15): a green loop past its budget is carried, not a failed end.
  const isSlow = a.hardStop !== undefined && head.ms > a.limitMs;
  const slow = isSlow ? { slow: head.ms } : {};
  const carriedSlow = `past their limit of ${secs(a.limitMs)} s: carried as slow, not a fault of the stage's`;
  const slowLine = isSlow ? [`${what}: ${secs(head.ms)} s at the merged head, ${carriedSlow}`] : [];
  if (head.red.length === 0) return { fault: null, lines: [`${what}: green in ${secs(head.ms)} s at the merged head, which changes ${rules.length} of the game's rules files${isSlow ? `, ${carriedSlow}` : ""}`], ...slow };
  // Red: read again with the game's rules as the trunk holds them, so only the stage's own red refuses its merge.
  const base = await withTrunkRules(a.wt, a.trunk, rules, () => runClient(a.wt, client, a.report, stopMs));
  const before = new Set(base.red.map((r) => r.id));
  const mine = head.red.filter((r) => !before.has(r.id));
  if (mine.length === 0)
    return { fault: null, lines: [`${what}: ${head.red.length} red at the merged head, all red with the trunk's rules too: the client was red before this stage, and a screen stage mends it (its pnpm gfx refuses a red client); this merge is not refused for it. The first: ${head.red[0]!.line}`, ...slowLine], ...slow };
  if (!a.writes) return { fault: null, lines: [`${what}: ${mine.length} red at the merged head where the trunk's rules leave them green; this stage's lanes cannot write the client, so they are carried to the next stage that draws the game`, ...slowLine], carried: mine, ...slow };
  const shown = mine.slice(0, 4).map((r) => r.line);
  return {
    fault: { code: "client.red", path: client, message: `${what} are red at the merged head where they are green with the trunk's rules (${mine.length} red of the stage's own${base.red.length > 0 ? `, beside ${base.red.length} the trunk had already` : ""}): ${shown.join("; ")}${mine.length > shown.length ? `; and ${mine.length - shown.length} more` : ""}. The client does not know what the stage's rules now hold: give it a line for each operation and kind the rules have` },
    lines: [],
  };
}
