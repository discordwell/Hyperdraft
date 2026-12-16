// `pnpm yard withdraw --game <id> --from <stage> --why "<line>"`: takes back the runner's last step back from a stage
// (brief 5.47, LN384; run/withdraw.ts). The target returns to the round it had passed, the stages it reopened to the
// round and status they had, a workflow of theirs set aside is theirs again (read when it returns, or from its result
// file), and the gate of the stage that stepped back is read again by the next advance, under the rules as they are now.
// It refuses, saying why, when a stage it reopened has since launched a round whose work would be lost.
//
// The lanes: the target's new round, launched, is set aside (the session stops its workflow); what its lane holds is
// committed on its branch, and the lane goes back to the stage that stepped back, whose gate reads it.
//
//   --dry   print what it would do, and write nothing
//   --runs <dir>  --repo <dir> (the trunk's checkout, whose lanes the stages run in)  --now <iso>
// Run twice, the second does nothing. Then: `pnpm yard advance --game <id>`.

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type StageId, stageOf } from "../graph.ts";
import { appendDecisions } from "../run/decisions.ts";
import { appendJournal, readJournal } from "../run/journal.ts";
import { readConfig, readRecord, topOf } from "../run/lanes.ts";
import { parkStage, startStage } from "../run/stage.ts";
import { Tx, readState, writeState } from "../run/state.ts";
import { type Withdrawal, applyWithdrawal, withdrawal } from "../run/withdraw.ts";

export const about = "--game <id> --from <stage> --why <line> [--dry]: take back the runner's last step back from a stage";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

/** What a withdrawal does, stage by stage, in lines. */
export function withdrawLines(w: Withdrawal, game: string): string[] {
  return [
    `Withdraw the step back from ${w.from} to ${w.to} (${w.at}):`,
    ...w.stages.map((x) => `  ${x.id.padEnd(3)} ${stageOf(x.id).title}: round ${x.now.round} (${x.now.status}) back to round ${x.back.round} (${x.id === w.from ? "at its gate, read again" : x.back.status}${x.back.run && x.back.status !== "done" ? `, ${x.back.run} is its own again` : ""}).`),
    ...(w.setAside === null ? [] : [`  ${w.setAside.id} round ${w.setAside.round} is set aside: its result is not read${w.setAside.run ? `; stop its workflow ${w.setAside.run} if it still runs` : ""}. What its lane holds stays on its branch.`]),
    `Then: pnpm yard advance --game ${game}`,
  ];
}

export type WithdrawOptions = { readonly dir: string; readonly repo: string | null; readonly from: StageId; readonly why: string; readonly now: string; readonly dry: boolean };

/** Withdraws (or, dry, says what it would). Throws, changing nothing, when it cannot. */
export function withdraw(o: WithdrawOptions): { readonly done: "withdrawn" | "already" | "dry"; readonly lines: readonly string[] } {
  const s = readState(o.dir);
  const journal = readJournal(o.dir);
  const taken = journal.filter((r) => r.event === "step-back" && r.stage === o.from && r["by"] === undefined);
  if (taken.length > 0 && taken.every((r) => journal.some((w) => w.key === `withdrawn|${r.key}` && w["why"] === o.why))) return { done: "already", lines: [`Already withdrawn: ${o.from}'s step back. Next: pnpm yard advance --game ${s.game}`] };
  const w = withdrawal(s, journal, o.from);
  const lines = withdrawLines(w, s.game);
  if (o.dry) return { done: "dry", lines: [...lines, "Dry: nothing was written."] };
  const t = new Tx(o.now);
  applyWithdrawal(s, t, w, o.why);
  // The lanes: the target's round set aside keeps its work on its branch, and the stage that stepped back holds its lane
  // again, so its gate reads its own work.
  const said: string[] = [];
  const lanes = o.repo !== null && (() => { try { readConfig(o.repo); return true; } catch { return false; } })();
  if (lanes) {
    const a = (stage: StageId) => ({ repo: o.repo!, game: s.game, stage, now: o.now });
    for (const lane of stageOf(o.from).lanes) {
      const r = readRecord(o.repo!, s.game, lane);
      if (r === null || r.state !== "held" || r.stage === o.from) continue;
      const p = parkStage(a(r.stage));
      said.push(...p.lines, ...p.faults.map((f) => `  ${f.code} ${f.path}: ${f.message}`));
    }
    const back = startStage(a(o.from));
    said.push(...back.lines, ...back.faults.map((f) => `  ${f.code} ${f.path}: ${f.message}`));
  }
  appendJournal(o.dir, t.rows);
  appendDecisions(o.dir, t.decisions);
  writeState(o.dir, s);
  return { done: "withdrawn", lines: [...lines.slice(0, -1), ...said, `Withdrawn. Next: pnpm yard advance --game ${s.game}`] };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, from: { type: "string" }, why: { type: "string" }, dry: { type: "boolean" }, runs: { type: "string" }, repo: { type: "string" }, now: { type: "string" } } });
  const usage = (why: string) => (console.error(`yard withdraw: ${why}\nusage: pnpm yard withdraw --game <id> --from <stage> --why "<line>" [--dry] [--runs <dir>] [--repo <dir>] [--now <iso>]`), 2);
  const game = values.game;
  if (game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game)) return usage("--game <id> is needed");
  if (values.from === undefined) return usage("--from names the stage that stepped back");
  if (!values.why?.trim()) return usage('--why says, in a line, why the step back is taken back');
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), game);
  if (!existsSync(join(dir, "run.json"))) return usage(`no run at ${dir}`);
  const now = new Date(values.now ?? new Date().toISOString());
  if (Number.isNaN(now.getTime())) return usage("--now is not a time");
  let repo: string | null = null;
  try {
    repo = topOf(resolve(values.repo ?? YARD));
  } catch {
    repo = null;
  }
  try {
    for (const l of withdraw({ dir, repo, from: values.from, why: values.why.trim(), now: now.toISOString(), dry: values.dry ?? false }).lines) console.log(l);
    return 0;
  } catch (e) {
    console.error(`yard withdraw: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
