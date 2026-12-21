// Every fight ends (ledger B5.29-fights-end). The third game's slice closed with a fight neither side could finish listed
// as an ordinary defect (Cell Nine: a push the deck can never raise its bars to, Fright that never falls, and Block
// that covers every hit: no win, no loss, no control that ends it), and the first game's last act holds a fight of 113
// turns with no health lost (Graves: his Block and his guest hold a deck that cannot break him).
//
// The reading is the sim's (`FightEnds`, harness unit HT-A; `pnpm sim:ends`, kept at `<runs>/<game>/lab/fight-ends.json`):
// the strongest player's whole runs, every fight cut off at the cap or run far past the game's own ordinary fights played
// again from the same start by a player five times as wide. A fight the wider player cannot end either is the game's:
// its rules keep the fight going, and the stage fails, naming the seed, the board and why it does not end. One both end
// far past the game's ordinary fights is the game's and slow: listed. A fight only the strongest player stalls in is
// the player's: listed here, and read by `content.player-cause`, never failed.
//
// The mend is the game's rules: what repeats costs more each time it repeats. Never a turn limit, a cap on turns, or a
// control that skips or ends the fight: those hide the loop and leave the fight unwinnable.
//
// The runs people and lookers played are read too (harness unit HU-b; HT's "not built" 1: the third game's Cell Nine,
// met by the expert a looker walked on run seed 1001515, a room after the measuring player dies): the run logs of the
// game (the owner's, under playtests/runlogs; a looker's or a session's, under the game's run folder) and the walks a
// looker names under the stage results (`run-hard-<seed>.txt`, walked again by the expert). Each long fight in them is
// played again from its start by the run's own player and by one five times as wide, and judged the same way; a fight
// neither can end fails the gate with the run named. A log another build wrote is listed as not read, with why.
//
// The earliest stage is T5: T4 writes the module and the probe pack, and T5 is the first with whole runs of the acts'
// fights a player can play. It gates T5 and every later stage that changes the rules or the content: A1 (rules and
// engine), A3 (the pool), A4 (the acts' foes and fights), A6 (tuning), A7 (fixes from play), F1 (acts 2 and 3), F3 (the
// run's tuning), F4 (the variants), and F6, where every gate is read at one head.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { BotSpec, FightEnds, LongFight, RecordedRun, StallWhy, Trap } from "../../../packages/sim/src/index.ts";
import { LIMITS } from "../../targets.ts";
import { madeRuns } from "../players/job-result.ts";
import type { Check, Ctx, Fault, Game, Verdict } from "../types.ts";

const ROW = "B5.29-fights-end";
/** No fight a play leaves the player in that he can neither win nor leave (BRIEF 5.32; ask beast T7-abandoned-run). */
const SOFT = "LN154";

/** Where a stage keeps the reading (the sim's FIGHT_ENDS_FILE under the run folder's lab). */
export const fightEndsPath = (ctx: Ctx): string => join(madeRuns(ctx), ctx.gameId, "lab", "fight-ends.json");
const shownPath = (ctx: Ctx): string => join("runs", ctx.gameId, "lab", "fight-ends.json");

/** The reading's command from yard/: the package's `sim:ends` script (builder A's), or null when this tree has none. */
export function endsScript(root: string): string | null {
  try {
    const scripts = (JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { readonly scripts?: Readonly<Record<string, string>> }).scripts ?? {};
    const m = /^node\s+(\S+\.ts)/.exec(scripts["sim:ends"] ?? "");
    return m === null ? null : m[1]!;
  } catch {
    return null;
  }
}

/**
 * The reading's arguments: the ladder's strongest rung on Hard over the census's runs, and the first-time player's runs
 * (`fights.first-runs`), written to `out`.
 */
export const endsArgv = (gameId: string, flags: readonly string[], workers: string, out: string): string[] => ["--game", gameId, ...flags, "--hard", "--runs", String(LIMITS["census.runs"].value), "--workers", workers, "--first", String(LIMITS["fights.first-runs"].value), "--out", out];

/** Every file under `dir`, depth first; none when it is missing. */
function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? filesUnder(p) : [p];
  });
}

/**
 * The runs people and lookers played of this game: its run logs (a .jsonl whose header names the game, under
 * playtests/runlogs and the game's run folder) and the walks a looker names in the stage results (`run-hard-<seed>.txt`,
 * `run-regular-<seed>.txt`), each once.
 */
export function recordedRuns(game: Game, ctx: Ctx, walker: BotSpec): RecordedRun[] {
  return recordedRunsIn(new Set([game.content.name, ctx.gameId]), ctx.root, join(madeRuns(ctx), ctx.gameId), walker);
}

/** `recordedRuns` for a game named `names`, whose tree is `root` (yard/) and whose run folder is `folder`. */
export function recordedRunsIn(names: ReadonlySet<string>, root: string, folder: string, walker: BotSpec): RecordedRun[] {
  const out: RecordedRun[] = [];
  for (const f of [...filesUnder(join(root, "playtests", "runlogs")), ...filesUnder(folder)].filter((x) => x.endsWith(".jsonl")).sort()) {
    const head = readFileSync(f, "utf8").split("\n", 1)[0] ?? "";
    if (!head.includes('"t":"head"')) continue;
    try {
      if (names.has((JSON.parse(head) as { readonly game?: string }).game ?? "")) out.push({ kind: "log", file: f });
    } catch {
      continue;
    }
  }
  const walks = new Map<string, RecordedRun>();
  for (const f of filesUnder(join(folder, "results")).filter((x) => x.endsWith(".md")).sort())
    for (const m of readFileSync(f, "utf8").matchAll(/\brun-(hard|regular)-(\d{6,9})\.txt\b/g)) {
      const key = `${m[1]}-${m[2]}`;
      if (!walks.has(key)) walks.set(key, { kind: "walk", name: `the walk run-${key} (${relative(folder, f)}), by the expert`, spec: walker, seed: Number(m[2]), difficulty: m[1] as "hard" | "regular" });
    }
  return [...out, ...walks.values()];
}

/**
 * `sim:ends`'s arguments for the runs people and lookers played, for the gate's measures job (harness/jobs/ends-chunk.ts):
 * the same runs the gate finds for the reading at `reading` (`<runs>/<game>/lab/fight-ends.json`), listed beside it.
 * Regression (beast T5 round 9, 2026-12-15): the job's chunk passed no list, the gate held its reading as one that
 * "did not read the 4 runs people and lookers played", and advance, which makes no measure in line, halted the run.
 */
export function recordedArgs(name: string, gameId: string, root: string, reading: string, walker: BotSpec): string[] {
  const recorded = recordedRunsIn(new Set([name, gameId]), root, dirname(dirname(reading)), walker);
  const list = reading.replace(/\.json$/, "-recorded.json");
  mkdirSync(dirname(list), { recursive: true });
  writeFileSync(list, `${JSON.stringify(recorded, null, 1)}\n`);
  return ["--recorded", list];
}

/** Whether a reading was made before the runs people and lookers played that it should read, or before one was added. */
const lacksRecorded = (r: FightEnds, recorded: readonly RecordedRun[]): boolean => recorded.length > 0 && JSON.stringify((r.recorded?.runs ?? []).map((x) => x.run).sort()) !== JSON.stringify(runNames(recorded));

/**
 * Whether the reading at `reading` (`<runs>/<game>/lab/fight-ends.json`) lacks runs people and lookers played that the
 * game's folders hold now, for `advance` (cmd/advance.ts `measuresFirst`): a finished gate job's reading that does is
 * made again by its job, since what a reading read of those runs is no part of the job's stamp. No reading: false.
 */
export function recordedBehind(names: ReadonlySet<string>, root: string, reading: string): boolean {
  try {
    const r = JSON.parse(readFileSync(reading, "utf8")) as FightEnds;
    return r.tool === "fight-ends" && lacksRecorded(r, recordedRunsIn(names, root, dirname(dirname(reading)), { bot: "greedy" }));
  } catch {
    return false;
  }
}

/** The recorded runs' names, as a reading holds them. */
export const runNames = (runs: readonly RecordedRun[]): string[] => runs.map((r) => (r.kind === "log" ? `the run ${r.file.split("/").at(-1)}` : r.name)).sort();

/** Makes the reading where the gate reads it, on the check's slots of the worker lock; its log is kept beside it. */
async function makeEnds(ctx: Ctx, recorded: readonly RecordedRun[]): Promise<string | null> {
  const bin = endsScript(ctx.root);
  if (bin === null) return "this tree has no `pnpm sim:ends` (the reading of fights that cannot end, builder A's)";
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const { censusPlayerFlags } = await import("../content/lab-result.ts");
  const flags = await censusPlayerFlags(readManifest(ctx.gameId));
  if (flags === null) return "the game's ladder has no strongest rung to read it with";
  const out = fightEndsPath(ctx);
  mkdirSync(dirname(out), { recursive: true });
  const list = out.replace(/\.json$/, "-recorded.json");
  writeFileSync(list, `${JSON.stringify(recorded, null, 1)}\n`);
  const argv = [join(ctx.root, bin), ...endsArgv(ctx.gameId, flags, String(Math.max(1, ctx.workers)), out), "--recorded", list];
  const run = spawnSync(process.execPath, argv, { cwd: ctx.root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(out.replace(/\.json$/, ".log"), `${new Date().toISOString()} node ${argv.join(" ")}\nexit ${run.status}\n${run.stdout ?? ""}${run.stderr ?? ""}`);
  const { stampReading } = await import("../content/lab-result.ts");
  if (run.status === 0) await stampReading(out, ctx.root, ctx.gameId);
  return null;
}

/**
 * The reading for the game the gate reads, or why there is none: missing, of another tool, of other content, or read
 * by another engine or other players (a rule mended in a module's code leaves the content hash as it was).
 */
export async function readEnds(game: Game, ctx: Ctx, recorded: readonly RecordedRun[] = []): Promise<{ readonly ends: FightEnds | null; readonly why: string | null }> {
  const file = fightEndsPath(ctx);
  if (!existsSync(file)) return { ends: null, why: `no reading at ${shownPath(ctx)}` };
  try {
    const r = JSON.parse(readFileSync(file, "utf8")) as FightEnds;
    if (r.tool !== "fight-ends") return { ends: null, why: `${shownPath(ctx)} is not the reading of fights that cannot end` };
    // A reading made before the first-time player's arm (ask beast T7-abandoned-run) is made again.
    if (ctx.plant === null && r.first === undefined) return { ends: null, why: `${shownPath(ctx)} has no first-time player's runs` };
    const now = contentHash(game.content);
    if (r.contentHash !== undefined && r.contentHash !== now) return { ends: null, why: `${shownPath(ctx)} was read on content ${r.contentHash}, and the game's is ${now}` };
    // A reading made before the people's and the lookers' runs it should read, or before one of them was added.
    if (ctx.plant === null && lacksRecorded(r, recorded))
      return { ends: null, why: `${shownPath(ctx)} did not read the ${recorded.length} runs people and lookers played that the game's folders hold now` };
    if (ctx.plant === null) {
      const { codeStale } = await import("../content/lab-result.ts");
      const old = await codeStale(r as FightEnds & { readonly code?: import("../content/lab-result.ts").CodeStamp }, ctx.root, ctx.gameId);
      if (old !== null) return { ends: null, why: `${shownPath(ctx)}: ${old}` };
    }
    return { ends: r, why: null };
  } catch (e) {
    return { ends: null, why: `${shownPath(ctx)} does not parse: ${e instanceof Error ? e.message : String(e)}` };
  }
}

/** Why a long fight does not end, in words a person would say. */
export function whySaid(w: StallWhy): string {
  switch (w.why) {
    case "no-health":
      return `nobody's health moved over its last ${w.turns} turns: nobody hurts anybody`;
    case "count-resets":
      return `${w.count} climbs from ${w.low} to ${w.high} and comes back, ${w.times} times over its last turns`;
    case "state-kept":
      return `from turn ${w.since} the board at each turn's start comes back every ${w.period} turns: nothing either side does moves the fight on`;
    case "player-waits":
      return `the player played nothing over its last ${w.turns} turns`;
    case "work-undone":
      return `${w.count}, which the player raised every turn (to ${w.high}), was back where it started by the next turn, ${w.times} times: every turn undoes his work`;
  }
}

const playSaid = (p: LongFight["player"]): string => `${p.turns} turns, ${p.end === "capped" || p.end === "stalled" ? "and it was still going" : p.end}`;

export const FIX = "mend the game's rules so that what repeats costs more each time it repeats: a heal, a Block, a guest or a count that comes back every turn comes back smaller, or a pressure that holds grows, so one side must break through. Never a turn limit, a cap on turns, or a control that skips or ends the fight: those hide the loop and leave the fight unwinnable";

/** The verdict on a reading: each fight of the game's a fault, each of the player's an entry. */
export function judgeEnds(r: FightEnds): { readonly faults: Fault[]; readonly entries: { readonly path: string }[]; readonly lines: string[] } {
  const faults: Fault[] = [];
  const entries: { path: string }[] = [];
  const lines: string[] = [];
  // One fault a fight that cannot end, however many runs met it: its first reading (the longest) names the seed.
  const told = new Set<string>();
  for (const f of r.long) {
    const why = f.why.length === 0 ? "nothing in its log says why" : f.why.map(whySaid).join("; ");
    const said = `${f.name} (act ${f.act}, ${f.tier}), run seed ${f.seed}, its fight ${f.fight + 1}: the strongest player played ${playSaid(f.player)}; a player ${r.width} times as wide played ${playSaid(f.wider)}`;
    if (f.fault === "game") {
      if (told.has(f.case)) continue;
      told.add(f.case);
      const runs = r.long.filter((x) => x.fault === "game" && x.case === f.case).length;
      faults.push({
        code: "fights.never-ends",
        path: f.case,
        message: `${said}. Neither side can finish it${runs > 1 ? ` (nor in ${runs - 1} more runs that met it)` : ""}: ${why}. The board where it stopped: ${f.board}`,
        row: ROW,
        fix: FIX,
      });
    } else if (f.fault === "slow") {
      // It ends, far past the game's ordinary fights for the wider player too: the game's, listed (the first game's last
      // boss, 20 to 79 turns), for the tuning stages to shorten by the same mend.
      entries.push({ path: f.case });
      lines.push(`the game's, and it ends, slowly: ${said}; ${why}`);
    } else {
      entries.push({ path: f.case });
      lines.push(`the player's, not the game's: ${said}; ${why}`);
    }
  }
  // The runs people and lookers played: a fight none of them and no wider player could end fails, with the run named.
  for (const f of r.recorded?.long ?? []) {
    const why = f.why.length === 0 ? "nothing in its log says why" : f.why.map(whySaid).join("; ");
    const said = `${f.name} (act ${f.act}, ${f.tier}), in ${f.run}, its fight ${f.fight + 1}: the run's own player played ${playSaid(f.player)}; a player ${r.width} times as wide played ${playSaid(f.wider)}`;
    if (f.fault === "game") {
      if (told.has(f.case)) continue;
      told.add(f.case);
      faults.push({ code: "fights.never-ends", path: f.case, message: `${said}. Neither side can finish it: ${why}. The board where it stopped: ${f.board}`, row: ROW, fix: FIX });
    } else {
      entries.push({ path: f.case });
      lines.push(`${f.fault === "slow" ? "the game's, and it ends, slowly" : "the player's, not the game's"} (a run played by others): ${said}; ${why}`);
    }
  }
  // A state a play drove a fight into that no player wins from: where a recorded run stops (a person who met a soft lock
  // stopped playing), and from the second turn of every fight the first-time player did not win.
  // One neither player ends there is a fight that never ends, read first; one they lose is a soft lock he can lose and start
  // again from (LN154).
  const unended = (t: Trap): boolean => t.fault === "soft-lock" && [t.player, t.wider].every((p) => p.end === "capped" || p.end === "stalled");
  const all = [...(r.recorded?.left ?? []), ...(r.first?.traps ?? [])];
  const traps = [...all.filter(unended), ...all.filter((t) => !unended(t))];
  for (const t of traps) {
    const why = t.why.length === 0 ? "nothing in its log says why" : t.why.map(whySaid).join("; ");
    if (t.fault === "soft-lock") {
      // A fight already failed as one that cannot end is not failed twice.
      if (told.has(t.case) || told.has(`soft ${t.case}`)) continue;
      told.add(`soft ${t.case}`);
      const more = traps.filter((x) => x.fault === "soft-lock" && x.case === t.case).length - 1;
      faults.push({
        code: unended(t) ? "fights.never-ends" : "fights.soft-lock",
        path: t.case,
        message: `${t.says}${more > 0 ? ` (nor in ${more} more fights like it)` : ""}: ${why}. The board where it was left: ${t.board}`,
        row: SOFT,
        fix: "give the player an answer he always holds to the state a foe is driven into (a card every deck holds from the first fight, shown on the screen), or mend the rule so the state does not undo his work every turn",
      });
    } else if (t.fault === "lost") {
      entries.push({ path: t.case });
      lines.push(`a lost position, not a soft lock: ${t.says}; ${why}`);
    }
  }
  return { faults, entries, lines };
}

const check: Check = {
  id: "fights.every-fight-ends",
  rows: [ROW, SOFT],
  level: "lab",
  cls: "gate",
  side: { is: "unplayable", codes: { "fights.never-ends": "no-end" }, why: "a fight neither player can end" },
  measures: ["fight-ends"],
  stages: ["T5", "A1", "A3", "A4", "A6", "A7", "F1", "F3", "F4", "F6"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  plants: ["fights.both-block", "fights.only-wide-ends", "fights.taunt-lock"],
  least: () => 1,
  needs: "The reading of fights that cannot end for the content the gate reads (`pnpm sim:ends --game <game>`, the strongest player's whole runs on Hard, each long fight played again by a player five times as wide); the gate makes it when it is missing or of other content.",
  async run(game, ctx): Promise<Verdict> {
    // A looker walks with the expert (sim cli.ts SKILLS.expert), as the screen stage's lookers do.
    const { SKILLS, parseFlags, splitFlags } = await import("../../../packages/sim/src/index.ts");
    const recorded = ctx.plant === null ? recordedRuns(game, ctx, parseFlags(splitFlags(SKILLS.expert.flags)).spec) : [];
    let r = await readEnds(game, ctx, recorded);
    let blind: string | null = null;
    const { inlineMeasureBarred } = await import("../../run/verdict.ts");
    if (r.ends === null && ctx.plant === null && inlineMeasureBarred()) {
      // Inside `advance` no measure is made in line (harness unit HY, gap 1a): the gate's measures job made it, or the
      // check reads nothing and holds its stage.
      const { notMadeInLine } = await import("../content/lab-result.ts");
      const f = notMadeInLine("the reading of fights that cannot end", shownPath(ctx));
      return { check: check.id, state: "fail", examined: 0, stamp: { ...ctx.stamp, player: "none", difficulty: "hard", acts: "whole runs", seeds: "none" }, faults: [f], evidence: `${f.message} (${r.why ?? "no reading"})` };
    }
    if (r.ends === null && ctx.plant === null) {
      blind = await makeEnds(ctx, recorded);
      r = await readEnds(game, ctx, recorded);
    } else if (r.ends === null) {
      // A planted game is read on this thread.
      const { readPlanted } = await import("./ends-planted.ts");
      r = { ends: await readPlanted(game, ctx), why: null };
    }
    const stamp = { ...ctx.stamp, player: r.ends?.arm ?? "none", difficulty: "hard", acts: "whole runs", seeds: r.ends === null ? "none" : `${r.ends.fights} fights` };
    if (r.ends === null)
      return {
        check: check.id,
        state: blind !== null ? "blind" : "fail",
        examined: 0,
        stamp,
        faults: blind !== null ? [] : [{ code: "fights.no-ends", path: shownPath(ctx), message: r.why ?? "no reading", row: ROW, fix: `run it: pnpm sim:ends --game ${ctx.gameId}` }],
        evidence: blind ?? r.why ?? "no reading",
      };
    const e = r.ends;
    const j = judgeEnds(e);
    return {
      check: check.id,
      state: j.faults.length > 0 || e.fights < 1 ? "fail" : "pass",
      examined: e.fights,
      stamp,
      faults: j.faults,
      entries: j.entries,
      evidence: [
        `the reading ${shownPath(ctx)}: ${e.arm}; ${e.fights} fights; a long fight is past ${e.fence.far} turns (the far fence over ${e.fence.fights} ${e.fence.from} fights: median ${e.fence.median}, quartiles ${e.fence.q1} and ${e.fence.q3}) or cut off at ${e.fence.cap}`,
        e.long.length === 0 ? "every fight ended" : `${e.long.filter((f) => f.fault === "game").length} the game's that cannot end, ${e.long.filter((f) => f.fault === "slow").length} the game's that end slowly, ${e.long.filter((f) => f.fault === "player").length} the player's`,
        e.recorded === undefined ? "no run people or lookers played was read" : `${e.recorded.runs.length} runs people and lookers played (${e.recorded.runs.filter((x) => x.unread !== undefined).length} not read: ${e.recorded.runs.filter((x) => x.unread !== undefined).slice(0, 3).map((x) => `${x.run}, ${x.unread}`).join("; ") || "none"}), ${e.recorded.long.length} long fights in them, ${e.recorded.long.filter((f) => f.fault === "game").length} that cannot end; ${(e.recorded.left ?? []).length} stop inside a fight, ${(e.recorded.left ?? []).filter((t) => t.fault === "soft-lock").length} where no player wins from where it stops`,
        e.first === undefined ? "the first-time player was not read" : `the first-time player: ${e.first.runs} runs, ${e.first.fights} fights, ${e.first.traps.length} not won, each played on from its second turn by the strongest player and a wider one: ${e.first.traps.filter((t) => t.fault === "soft-lock").length} soft locks, ${e.first.traps.filter((t) => t.fault === "lost").length} lost positions, ${e.first.traps.filter((t) => t.fault === "none").length} won from there`,
        ...j.lines,
      ].join("; "),
    };
  },
};

export default check;
