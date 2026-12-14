// A2's measuring job (DESIGN 2.2's A2 row: "a job and `solo`"; harness/stages/A2.md "The job"): the pilot as it stands
// plays the draft pack, and the job keeps what it did with its cards: each card drawn, played and held at a turn's end,
// with where its runs died. The game's own data: its manifest and pack, and the run policy the pilot was fitted to
// for this game when one exists (`players/run-policy.json`), else the prior table.
//
// The stage's count proper, each mechanic action's uses scored against the other choices of its turn, needs a choice
// log from the turn search that no command writes yet: the job refuses that part by name, in its bill and its result,
// and the stage's seat makes the count by hand (A2.md says how).
//
//   pnpm yard job A2 --game <id> --round <n> --out <file>

import type { JobChunk, JobCtx } from "../cmd/job.ts";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { fittedPolicy, jobWorkers, seedBlocks, startBudget, wilson } from "./common.ts";
import { runsSummary, simOutOf } from "./ladder.ts";

/** Whole runs the pilot plays: enough that every card of a draft pack is drawn many times. */
const RUNS = 100;
const BLOCK = 50;

type Cards = Readonly<Record<string, { readonly drawn: number; readonly played: number; readonly held?: number; readonly spent?: number }>>;

/**
 * What the pilot did with each card: drawn, played, and the share of draws it played, the least played first. A card
 * the turn's end takes (the defining module's payload: a card laid on a row, a card spent on a step) is played as much
 * as one played from the hand, and is not held: the second game lays every card through its turn's end, and its
 * pilot read as playing none of 7,000 draws while it laid half of them (2026-12-12).
 */
export function cardUse(outs: readonly { readonly stats?: { readonly cards?: Cards } }[]) {
  const t = new Map<string, { drawn: number; played: number; held: number }>();
  for (const o of outs)
    for (const [id, c] of Object.entries(o.stats?.cards ?? {})) {
      const x = t.get(id) ?? { drawn: 0, played: 0, held: 0 };
      x.drawn += c.drawn;
      x.played += c.played + (c.spent ?? 0);
      x.held += Math.max(0, (c.held ?? 0) - (c.spent ?? 0));
      t.set(id, x);
    }
  return [...t.entries()]
    .filter(([, c]) => c.drawn > 0)
    .map(([card, c]) => ({ card, drawn: c.drawn, played: c.played, held: c.held, playedShare: Math.round((Math.min(c.played, c.drawn) / c.drawn) * 1000) / 10 }))
    .sort((a, b) => a.playedShare - b.playedShare);
}

export function pilotJob(m: Manifest): Record<string, unknown> {
  const p = fittedPolicy(m);
  const policy = "flag" in p ? p.flag : ["--policy", "prior"];
  const chunks: JobChunk[] = seedBlocks(RUNS, BLOCK).map((b) => ({
    id: `pilot-${b.from}`,
    from: b.from,
    to: b.to,
    cmd: [process.execPath, "packages/sim/bin/sim-runs.ts", "--game", m.id, "--bot", "t2", ...policy, "--seeds", "dev", "--from", String(b.from), "--runs", String(b.to - b.from), "--workers", "{workers}", "--out", "{out}"],
    // Whole runs, no picture: it may run on the machine that would finish first (harness unit HY, HX's not-held 2).
    measure: true as const,
  }));
  const [lo, hi] = wilson(RUNS / 2, RUNS);
  return {
    what: `the pilot as it stands (the turn search on ${"flag" in p && p.flag.length > 0 ? "this game's fitted run policy" : "flag" in p ? "the sim's own run policy" : "the prior run policy"}) on the draft pack: each card drawn, played and held, and where its runs died`,
    arms: 1,
    seeds: RUNS,
    interval: `about ${Math.round((hi - lo) / 2)} points either way at a rate of one half`,
    chunks,
    chunkThreadSeconds: 20 * BLOCK,
    workers: jobWorkers(),
    wallBudget: startBudget(),
    combine: (results: readonly unknown[]) => {
      const outs = results.map((r, i) => simOutOf(chunks[i]!.id, r, { cards: true }) as { stats?: { cards?: Cards } });
      const s = runsSummary(outs);
      // `capped`: runs the pilot never ended; the pilot's gate (players.pilot) fails a pilot that stalls.
      return { runs: s.runs, won: s.won, winRate: s.winRate, interval: s.interval, capped: s.capped, dies: s.dies.slice(0, 10), cards: cardUse(outs) };
    },
    lacks: [CHOICE_LOG_LACK],
  };
}

/** The part the pilot's job refuses until a tool writes the turn search's choices; its gate lists it for the seat. */
export const CHOICE_LOG_LACK = {
  part: "each mechanic action's uses by the pilot, each scored against the other choices of its turn",
  tool: "a choice log from the turn search (packages/sim): each turn's plans with their scores and the mechanic actions each holds, which no command writes",
} as const;

export function job(ctx: JobCtx): Record<string, unknown> {
  return pilotJob(readManifest(ctx.game));
}
