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
// The earliest stage is T5: T4 writes the module and the probe pack, and T5 is the first with whole runs of the acts'
// fights a player can play. It gates T5 and every later stage that changes the rules or the content: A1 (rules and
// engine), A3 (the pool), A4 (the acts' foes and fights), A6 (tuning), A7 (fixes from play), F1 (acts 2 and 3), F3 (the
// run's tuning), F4 (the variants), and F6, where every gate is read at one head.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { FightEnds, LongFight, StallWhy } from "../../../packages/sim/src/index.ts";
import { LIMITS } from "../../targets.ts";
import { madeRuns } from "../players/job-result.ts";
import type { Check, Ctx, Fault, Game, Verdict } from "../types.ts";

const ROW = "B5.29-fights-end";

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

/** The reading's arguments: the ladder's strongest rung on Hard over the census's runs, written to `out`. */
export const endsArgv = (gameId: string, flags: readonly string[], workers: string, out: string): string[] => ["--game", gameId, ...flags, "--hard", "--runs", String(LIMITS["census.runs"].value), "--workers", workers, "--out", out];

/** Makes the reading where the gate reads it, on the check's slots of the worker lock; its log is kept beside it. */
async function makeEnds(ctx: Ctx): Promise<string | null> {
  const bin = endsScript(ctx.root);
  if (bin === null) return "this tree has no `pnpm sim:ends` (the reading of fights that cannot end, builder A's)";
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const { censusPlayerFlags } = await import("../content/lab-result.ts");
  const flags = await censusPlayerFlags(readManifest(ctx.gameId));
  if (flags === null) return "the game's ladder has no strongest rung to read it with";
  const out = fightEndsPath(ctx);
  mkdirSync(dirname(out), { recursive: true });
  const argv = [join(ctx.root, bin), ...endsArgv(ctx.gameId, flags, String(Math.max(1, ctx.workers)), out)];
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
export async function readEnds(game: Game, ctx: Ctx): Promise<{ readonly ends: FightEnds | null; readonly why: string | null }> {
  const file = fightEndsPath(ctx);
  if (!existsSync(file)) return { ends: null, why: `no reading at ${shownPath(ctx)}` };
  try {
    const r = JSON.parse(readFileSync(file, "utf8")) as FightEnds;
    if (r.tool !== "fight-ends") return { ends: null, why: `${shownPath(ctx)} is not the reading of fights that cannot end` };
    const now = contentHash(game.content);
    if (r.contentHash !== undefined && r.contentHash !== now) return { ends: null, why: `${shownPath(ctx)} was read on content ${r.contentHash}, and the game's is ${now}` };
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
  return { faults, entries, lines };
}

const check: Check = {
  id: "fights.every-fight-ends",
  rows: [ROW],
  level: "lab",
  cls: "gate",
  stages: ["T5", "A1", "A3", "A4", "A6", "A7", "F1", "F3", "F4", "F6"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  plants: ["fights.both-block", "fights.only-wide-ends"],
  least: () => 1,
  needs: "The reading of fights that cannot end for the content the gate reads (`pnpm sim:ends --game <game>`, the strongest player's whole runs on Hard, each long fight played again by a player five times as wide); the gate makes it when it is missing or of other content.",
  async run(game, ctx): Promise<Verdict> {
    let r = await readEnds(game, ctx);
    let blind: string | null = null;
    if (r.ends === null && ctx.plant === null) {
      blind = await makeEnds(ctx);
      r = await readEnds(game, ctx);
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
        e.long.length === 0 ? "every fight ended" : `${j.faults.length} the game's that cannot end, ${e.long.filter((f) => f.fault === "slow").length} the game's that end slowly, ${e.long.filter((f) => f.fault === "player").length} the player's`,
        ...j.lines,
      ].join("; "),
    };
  },
};

export default check;
