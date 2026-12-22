// The sim's runs in the run log's format (BRIEF 5.13: "Human, bot and model runs share the format"): a harness run
// hooked to @yard/protocol's recorder, so a bot's run reads like a player's, and the reader replays either. A run under
// content overrides names them in the header (`variant`), and the reader applies them before replaying.

import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Difficulty, Game, GameState } from "@yard/core";
import { actionKey } from "@yard/core";
import type { RunLogLine, RunLogSetup, Who } from "@yard/protocol";
import { RunRecorder } from "@yard/protocol";
import type { RunOptions, StepSeen } from "./harness.ts";
import type { Overrides } from "./overrides.ts";
import { NO_OVERRIDES, applyOverrides } from "./overrides.ts";

let commit: string | null | undefined;

/** This checkout's commit, with "-dirty" when the game's tracked files have changes; null outside git. Read once. */
export function gitCommit(): string | null {
  if (commit !== undefined) return commit;
  const yard = fileURLToPath(new URL("../../..", import.meta.url));
  try {
    const head = execFileSync("git", ["rev-parse", "--short=8", "HEAD"], { cwd: yard, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no", "--", "."], { cwd: yard, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() !== "";
    commit = dirty ? `${head}-dirty` : head;
  } catch {
    commit = null;
  }
  return commit;
}

/** Where a task's run logs go and who plays them (a preset's name). Plain JSON, so it rides on a worker's task. */
export type RunLogTarget = { readonly dir: string; readonly who: string; readonly commit: string | null };

/** The overrides a log names, or undefined for none. */
function variantOf(o: Overrides): Overrides | undefined {
  return o.tuning.length === 0 && o.content.length === 0 && (o.relics ?? []).length === 0 && (o.cards ?? []).length === 0 ? undefined : o;
}

/** The game a log's header names: the base game with its `variant` (sim Overrides) applied. */
export function gameForLog(base: Game, variant: unknown): Game {
  if (variant === undefined || variant === null) return base;
  return applyOverrides(base, variant as Overrides);
}

/**
 * A recorder for one harness run: pass `onStep` in RunOptions, then `finish` gives the log's lines. The start is the
 * first step's state; the setup is the seed and difficulty with the run's relics and deck overrides, the cold open read
 * off the start.
 */
export function harnessRecorder(
  game: Game,
  runSeed: number,
  o: Pick<RunOptions, "difficulty" | "relics" | "cards">,
  who: Who,
  target: { readonly commit: string | null; readonly overrides?: Overrides; readonly runId?: string; readonly playerId?: string },
): { readonly onStep: (seen: StepSeen) => void; finish(): RunLogLine[] | null } {
  let rec: RunRecorder | null = null;
  let last: GameState | null = null;
  const variant = variantOf(target.overrides ?? NO_OVERRIDES);
  const name = who.kind === "human" ? "human" : who.name;
  return {
    onStep(seen) {
      if (rec === null) {
        const setup: RunLogSetup = {
          seed: runSeed,
          difficulty: o.difficulty as Difficulty,
          coldOpen: seen.before.run.coldOpen,
          ...(seen.before.run.deal === undefined ? {} : { deal: seen.before.run.deal }),
          ...(seen.before.run.tuning === undefined ? {} : { tuning: seen.before.run.tuning }),
          ...((o.relics ?? []).length > 0 ? { relics: o.relics } : {}),
          ...((o.cards ?? []).length > 0 ? { deck: Object.values(seen.before.run.deck).sort((a, b) => a.uid - b.uid).map((c) => ({ card: c.card, upgraded: c.tier > 0 })) } : {}),
        };
        rec = RunRecorder.start(
          game,
          {
            runId: target.runId ?? `r-${randomUUID()}`,
            playerId: target.playerId ?? `bot-${name.replace(/[^A-Za-z0-9-]/g, "-")}-0000`.slice(0, 64),
            who,
            commit: target.commit,
            startedAt: new Date().toISOString(),
            setup,
            ...(variant === undefined ? {} : { variant }),
          },
          seen.before,
        );
      }
      rec.commit(actionKey(seen.action), seen.action, seen.events, seen.after, false);
      last = seen.after;
    },
    finish() {
      if (rec === null || last === null) return null;
      rec.finish(last, new Date().toISOString());
      return rec.allLines();
    },
  };
}

/** Writes a log's lines to `<dir>/<runId>.jsonl`; returns the path. */
export function writeRunLog(dir: string, lines: readonly RunLogLine[]): string {
  const head = lines[0];
  if (head?.t !== "head") throw new Error("a run log starts with its header");
  mkdirSync(dir, { recursive: true });
  const path = join(dir, `${head.runId}.jsonl`);
  writeFileSync(path, lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
  return path;
}
