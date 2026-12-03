// Triage of a batch of model-player runs: replays every run's log, reads its
// report, and writes one results table per player tier and one list of
// observations by kind, each beside the screen the player saw when it chose
// the action it cites. A claim stays quarantined until its run replays
// (bible part 3 section 4, Tier 2).

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { observe } from "@yard/core";
import type { Game, GameState } from "@yard/core";
import { renderObservation } from "@yard/protocol";
import { OBSERVATION_KINDS, parseReport } from "./report.ts";
import type { ObservationKind, Report } from "./report.ts";
import { replay } from "./session.ts";
import type { LogLine, SessionMeta } from "./session.ts";
import { FILES, readLog, readMeta, readRejections } from "./store.ts";
import { summarize } from "./summary.ts";
import type { Summary } from "./summary.ts";

/** Written by the runner that launched the player (codex-player.sh), so the tier never rests on the model's word. */
export type PlayerInfo = { readonly runner: string; readonly model: string; readonly brief: string };

export type CitedLine = {
  readonly line: number;
  /** The full screen before the line's action: what the player chose from. */
  readonly screen: string;
  readonly action: string | null;
  readonly happened: readonly string[];
};

export type TriagedObservation = {
  readonly run: string;
  readonly kind: ObservationKind;
  readonly line: number;
  readonly expected: string;
  readonly happened: string;
  /** Null when the run's log did not replay: the claim cannot be checked. */
  readonly cited: CitedLine | null;
};

export type RunTriage = {
  readonly run: string;
  readonly tier: string;
  readonly done: boolean;
  readonly seed: number | null;
  readonly difficulty: string | null;
  /** "ok", or why the log did not replay. */
  readonly replay: string;
  readonly summary: Summary | null;
  readonly reported: Report["result"]["outcome"] | null;
  readonly reportErrors: readonly string[];
  /** Paths outside its allowance that the player's commands named (Codex transcripts only). */
  readonly offLimits: readonly string[];
  readonly observations: readonly TriagedObservation[];
};

const SYSTEM = ["/bin/", "/usr/", "/opt/", "/dev/", "/etc/", "/System/", "/Library/", "/private/etc/"];

/**
 * The paths a Codex player's shell commands named that its brief puts off
 * limits: anything but its run folder, the batch's manual.md, the briefs and
 * system tools. A flag for a person to read, not proof of a read: a path can
 * appear in a command without being opened.
 */
export function offLimitPaths(transcript: string, runDir: string): string[] {
  const manual = join(dirname(runDir), "manual.md");
  const found = new Set<string>();
  for (const raw of transcript.split("\n")) {
    let item: unknown;
    try {
      item = (JSON.parse(raw) as { item?: unknown }).item;
    } catch {
      continue;
    }
    if (typeof item !== "object" || item === null) continue;
    const it = item as { type?: unknown; command?: unknown };
    if (it.type !== "command_execution" || typeof it.command !== "string") continue;
    // A path is "/" or "../" then name segments; an awk or sed pattern such as "/^#/" is not one.
    for (const m of it.command.matchAll(/(?:^|[\s'"=(])((?:\/|\.\.\/)[\w.@+-]+(?:\/[\w.@+-]*)*)/g)) {
      const path = resolve(runDir, m[1]!);
      if (SYSTEM.some((p) => path.startsWith(p)) || path === manual || path === runDir || path.startsWith(`${runDir}/`) || /\/packages\/players\/briefs(\/|$)/.test(path)) continue;
      found.add(path);
    }
  }
  return [...found].sort();
}

/** Every folder under `dir` (itself included) that holds a session. */
export function findRuns(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    if (existsSync(join(d, FILES.meta))) out.push(d);
    for (const name of readdirSync(d).sort()) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
    }
  };
  walk(dir);
  return out;
}

function readPlayer(dir: string): PlayerInfo | null {
  const path = join(dir, FILES.player);
  if (!existsSync(path)) return null;
  try {
    const p = JSON.parse(readFileSync(path, "utf8")) as Partial<PlayerInfo>;
    if (typeof p.runner === "string" && typeof p.model === "string" && typeof p.brief === "string") return { runner: p.runner, model: p.model, brief: p.brief };
  } catch {
    // An unreadable player.json leaves the tier unknown, which the table shows.
  }
  return null;
}

export function tierOf(p: PlayerInfo | null): string {
  return p === null ? "unknown player" : `${p.brief}, ${p.runner} ${p.model}`;
}

/** The full screens before each cited line, from one replay. */
function citedScreens(game: Game, meta: SessionMeta, lines: readonly LogLine[], wanted: ReadonlySet<number>): Map<number, CitedLine> {
  const out = new Map<number, CitedLine>();
  const screenOf = (s: GameState) => renderObservation(observe(game, s), { compactSpends: true });
  if (wanted.has(0)) out.set(0, { line: 0, screen: screenOf(replay(game, meta, lines, { to: 0 })), action: null, happened: [] });
  replay(game, meta, lines, {
    visit: ({ line, before }) => {
      if (wanted.has(line.line)) out.set(line.line, { line: line.line, screen: screenOf(before), action: line.action, happened: line.happened });
    },
  });
  return out;
}

export function triageRun(game: Game, dir: string, root: string): RunTriage {
  const run = relative(root, dir) || basename(dir);
  const tier = tierOf(readPlayer(dir));
  const done = existsSync(join(dir, "DONE"));
  let meta: SessionMeta;
  let lines: LogLine[];
  try {
    meta = readMeta(dir);
    lines = readLog(dir);
  } catch (e) {
    return { run, tier, done, seed: null, difficulty: null, replay: e instanceof Error ? e.message : String(e), summary: null, reported: null, reportErrors: [], offLimits: [], observations: [] };
  }
  let summary: Summary | null = null;
  let replayed = "ok";
  try {
    summary = summarize(game, meta, lines, readRejections(dir).length);
  } catch (e) {
    replayed = e instanceof Error ? e.message : String(e);
  }
  const reportPath = join(dir, FILES.report);
  let report: Report | null = null;
  let reportErrors: string[] = [];
  if (!existsSync(reportPath)) reportErrors = [`no ${FILES.report}`];
  else {
    try {
      const parsed = parseReport(JSON.parse(readFileSync(reportPath, "utf8")) as unknown, lines.length);
      if (parsed.ok) report = parsed.value;
      else reportErrors = [...parsed.errors];
    } catch (e) {
      reportErrors = [`${FILES.report} is not JSON: ${e instanceof Error ? e.message : String(e)}`];
    }
  }
  const transcript = join(dir, "transcript.jsonl");
  const offLimits = existsSync(transcript) ? offLimitPaths(readFileSync(transcript, "utf8"), resolve(dir)) : [];
  const obs = report?.observations ?? [];
  const cited = replayed === "ok" ? citedScreens(game, meta, lines, new Set(obs.map((o) => o.line))) : new Map<number, CitedLine>();
  return {
    run,
    tier,
    done,
    seed: meta.seed,
    difficulty: meta.difficulty,
    replay: replayed,
    summary,
    reported: report?.result.outcome ?? null,
    reportErrors,
    offLimits,
    observations: obs.map((o) => ({ run, kind: o.kind, line: o.line, expected: o.expected, happened: o.happened, cited: cited.get(o.line) ?? null })),
  };
}

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

function resultCell(r: RunTriage): string {
  if (r.summary === null) return "no replay";
  return r.summary.result;
}

/** "won" against "won", "lost" against "lost", "unfinished" against "in progress". */
function reportAgrees(r: RunTriage): string {
  if (r.reported === null || r.summary === null) return "-";
  const truth = r.summary.result === "in progress" ? "unfinished" : r.summary.result;
  return r.reported === truth ? r.reported : `${r.reported} (replay: ${truth})`;
}

export function triageMarkdown(runs: readonly RunTriage[], root: string): string {
  const out: string[] = ["# Playtest triage", "", `Runs under \`${basename(root)}\`: ${runs.length}. Results come from replaying each log, never from the player's report.`, ""];
  const tiers = [...new Set(runs.map((r) => r.tier))].sort();
  for (const tier of tiers) {
    const of = runs.filter((r) => r.tier === tier);
    const won = of.filter((r) => r.summary?.result === "won").length;
    const finished = of.filter((r) => r.summary !== null && r.summary.result !== "in progress").length;
    out.push(`## Results: ${tier}`, "", `${of.length} runs, ${finished} finished, ${won} won.`, "");
    out.push("| Run | Seed | Setting | Result | Reported | Act, day | HP | Encounters won/lost | HP lost by encounter | Turns by encounter | Lines | Rejected | Report | Off-limits paths | Done |");
    out.push("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
    for (const r of of) {
      const s = r.summary;
      const enc = s?.encounters ?? [];
      out.push(
        `| ${cell(r.run)} | ${r.seed ?? "-"} | ${r.difficulty ?? "-"} | ${resultCell(r)} | ${reportAgrees(r)} | ${s === null ? "-" : `${s.act}, ${s.day}`} | ${s === null ? "-" : `${s.hp}/${s.maxHp}`} | ${enc.filter((e) => e.result === "victory").length}/${enc.filter((e) => e.result === "loss").length} | ${enc.map((e) => e.hpLost).join(", ")} | ${enc.map((e) => e.turns).join(", ")} | ${s?.lines ?? "-"} | ${s?.rejected ?? "-"} | ${r.reportErrors.length === 0 ? "valid" : `${r.reportErrors.length} errors`} | ${r.offLimits.length} | ${r.done ? "yes" : "no"} |`,
      );
    }
    out.push("");
  }
  const broken = runs.filter((r) => r.replay !== "ok" || r.reportErrors.length > 0 || r.offLimits.length > 0);
  if (broken.length > 0) {
    out.push("## Runs to look at: no replay, an invalid report, or commands naming off-limits paths", "");
    for (const r of broken) {
      if (r.replay !== "ok") out.push(`- ${r.run}: replay failed: ${r.replay}`);
      for (const e of r.reportErrors) out.push(`- ${r.run}: report: ${e}`);
      for (const p of r.offLimits) out.push(`- ${r.run}: a command named ${p}`);
    }
    out.push("");
  }
  out.push("## Observations", "");
  const all = runs.flatMap((r) => r.observations);
  if (all.length === 0) out.push("None reported.", "");
  for (const kind of OBSERVATION_KINDS) {
    const of = all.filter((o) => o.kind === kind);
    if (of.length === 0) continue;
    out.push(`### ${kind} (${of.length})`, "");
    for (const o of of) {
      out.push(`#### ${o.run}, line ${o.line}`, "", `- Expected: ${o.expected}`, `- Happened: ${o.happened}`);
      if (o.cited === null) {
        out.push("- Quarantined: the run's log did not replay, so the claim cannot be checked against what the player saw.", "");
        continue;
      }
      if (o.cited.action !== null) out.push(`- The action at line ${o.line}: \`${o.cited.action}\``);
      if (o.cited.happened.length > 0) out.push(`- The game said: ${o.cited.happened.map((h) => `"${h}"`).join(" ")}`);
      out.push("", `The screen before line ${o.line}${o.line === 0 ? " (the first screen)" : ""}:`, "", "```", o.cited.screen, "```", "");
    }
  }
  return out.join("\n");
}

export function triage(game: Game, root: string): { readonly runs: readonly RunTriage[]; readonly markdown: string } {
  const runs = findRuns(root).map((d) => triageRun(game, d, root));
  return { runs, markdown: triageMarkdown(runs, root) };
}
