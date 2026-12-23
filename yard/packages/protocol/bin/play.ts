// The text game: `pnpm play [--seed N] [--hard] [--variant NAME] [--json] [--example ID | --start ID] [--runlog FILE
// [--who human|NAME]] [--game ID]`. Reads one command a line from stdin, prints the screen after each. NAME: one of the game's
// variants (BRIEF 5.11, core variant.ts; default its own; --tuning is its older name). With --json, prints the
// Observation and the named actions as one JSON line per state (for agents). With --runlog, writes the run's log (BRIEF
// 5.13, src/runlog) to FILE as it is played, in the format the client and the sim's bots write: played by a model named
// NAME (default "text"), or by a person with `--who human`; quitting before the end writes it as abandoned. --game names
// the game by its manifest (default four-dollars); its examples are its pack's `examples` export, and
// its starts, fights it opens by themselves on a seed and a difficulty, its `starts` export (Last Train's Slag Run).
// Unit: protocol (U7).

import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { buildExampleState, newRun, observe, seed, step, withNamedTuning } from "@yard/core";
import { gameArg, onCore, packUrl, readManifest } from "../../core/node/manifest.ts";
import type { Difficulty, Example, Game, GameState } from "@yard/core";
import type { RunLogChunk, Who } from "../src/index.ts";
import { RunRecorder, actionNames, aheadText, narrate, parseCommand, renderIntro, renderObservation, settingDone } from "../src/index.ts";

type Options = { readonly seed: number; readonly hard: boolean; readonly json: boolean; readonly example: string | null; readonly start: string | null; readonly tuning: string | null; readonly runlog: string | null; readonly who: Who };

function parseArgs(argv: readonly string[]): Options {
  let n = 1;
  let hard = false;
  let json = false;
  let example: string | null = null;
  let start: string | null = null;
  let tuning: string | null = null;
  let runlog: string | null = null;
  let who: Who = { kind: "model", name: "text" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--hard") hard = true;
    else if (a === "--runlog") runlog = argv[++i] ?? null;
    else if (a === "--who") {
      const v = argv[++i] ?? "";
      who = v === "human" ? { kind: "human" } : { kind: "model", name: v };
    }
    else if (a === "--json") json = true;
    else if (a === "--example") example = argv[++i] ?? null;
    else if (a === "--start") start = argv[++i] ?? null;
    // BUILD.md V1: --variant names the game's variant as the client's ?variant= does; --tuning is its older name.
    else if (a === "--tuning" || a === "--variant") tuning = argv[++i] ?? null;
    else if (a === "--game") i++;
    else if (a === "--seed") {
      const v = Number(argv[++i]);
      if (!Number.isSafeInteger(v) || v < 0 || v > 0xffffffff) throw new Error("--seed takes an integer from 0 to 4294967295");
      n = v;
    } else throw new Error(`unknown argument ${a}; usage: play [--seed N] [--hard] [--variant NAME] [--json] [--example ID | --start ID] [--runlog FILE [--who human|NAME]] [--game ID]`);
  }
  if (example !== null && start !== null) throw new Error("--example and --start each open a state of their own: give one");
  return { seed: n, hard, json, example, start, tuning, runlog, who };
}

/** This checkout's commit, "-dirty" with tracked changes; null outside git. */
function gitCommit(): string | null {
  const yard = new URL("../../..", import.meta.url).pathname;
  try {
    const head = execFileSync("git", ["rev-parse", "--short=8", "HEAD"], { cwd: yard, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no", "--", "."], { cwd: yard, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() !== "";
    return dirty ? `${head}-dirty` : head;
  } catch {
    return null;
  }
}

export async function main(argv: readonly string[]): Promise<void> {
  const opts = parseArgs(argv);
  const m = onCore(readManifest(gameArg(argv)), "the text game");
  const pack = (await import(packUrl(m))) as Record<string, unknown>;
  const asWritten = pack[m.pack.export] as Game;
  const examples = (pack["examples"] ?? []) as readonly Example[];
  // An example starts from its stated setup, so the bible's replay can be played by hand.
  const example = opts.example === null ? null : examples.find((e) => e.id === opts.example);
  if (example === undefined) throw new Error(`no example ${opts.example}; examples: ${examples.map((e) => e.id).join(", ")}`);
  const game = opts.tuning === null ? asWritten : withNamedTuning(asWritten, opts.tuning);
  const starts = (pack["starts"] ?? {}) as Readonly<Record<string, (game: Game, runSeed: number, difficulty: Difficulty) => GameState>>;
  const start = opts.start === null ? null : starts[opts.start];
  if (start === undefined) throw new Error(`no start ${opts.start}; starts: ${Object.keys(starts).join(", ")}`);
  const difficulty: Difficulty = opts.hard ? "hard" : "regular";
  let state: GameState = example !== null ? buildExampleState(game, example.setup) : start !== null ? start(game, opts.seed, difficulty) : newRun(game, { seed: seed(opts.seed), difficulty });
  const out = (line: string) => process.stdout.write(`${line}\n`);
  // The run's log (BRIEF 5.13): a whole run from its seed; an example's stated setup, or a start's, is no run's start.
  const file = example === null && start === null ? opts.runlog : null;
  const rec =
    file === null
      ? null
      : RunRecorder.start(
          game,
          { runId: `r-${randomUUID()}`, playerId: opts.who.kind === "human" ? "p-text-human-0000" : `model-${opts.who.name.replace(/[^A-Za-z0-9-]/g, "-")}-0000`.slice(0, 64), who: opts.who, commit: gitCommit(), startedAt: new Date().toISOString(), setup: { seed: opts.seed, difficulty: state.run.difficulty, coldOpen: state.run.coldOpen, ...(state.run.deal === undefined ? {} : { deal: state.run.deal }), ...(state.run.tuning === undefined ? {} : { tuning: state.run.tuning }) } },
          state,
          () => Date.now(),
        );
  if (file !== null) writeFileSync(file, "");
  const flush = () => {
    const c: RunLogChunk | null = rec?.takeChunk() ?? null;
    if (c !== null && file !== null) appendFileSync(file, c.lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
  };
  flush();

  let obs = observe(game, state);
  const show = (happened: readonly string[]) => {
    obs = observe(game, state);
    const named = actionNames(obs);
    if (opts.json) out(JSON.stringify({ happened, observation: obs, actions: named.map((n, i) => ({ n: i + 1, name: n.name, key: n.legal.key })) }));
    else out(`${happened.length === 0 ? "" : `\n${happened.map((l) => `> ${l}`).join("\n")}\n`}\n${renderObservation(obs)}`);
    return named;
  };
  const complain = (error: string) => (opts.json ? out(JSON.stringify({ error })) : out(error));

  if (!opts.json) {
    const what = example === null ? `${opts.start === null ? "Seed" : `Start ${opts.start}, seed`} ${opts.seed}${opts.hard ? ", hard" : ""}${opts.tuning === null ? "" : `, ${opts.tuning}`}` : `Example ${example.title}, with its stated rolls`;
    out(`HYPERDRAFT YARD, ${game.content.name}. ${what}. Type a number, an action's name, "try" and an action to see what it would do, or "quit".`);
  }
  // A new run opens on the pack's introduction, as the shell's does, so a seat never meets the story cold.
  const intro = example === null && start === null ? renderIntro(game.content.intro) : null;
  if (intro !== null) out(opts.json ? JSON.stringify({ intro: intro.split("\n\n") }) : `\n${intro}`);
  let named = show([]);
  const lines = createInterface({ input: process.stdin, terminal: false });
  for await (const line of lines) {
    const cmd = line.trim();
    if (cmd === "quit" || cmd === "exit") break;
    if (cmd === "") continue;
    // "try play Nip": what it would do, changing nothing.
    if (cmd.startsWith("try ")) {
      for (const l of aheadText(game, state, cmd.slice(4))) out(opts.json ? JSON.stringify({ ahead: l }) : l);
      continue;
    }
    const parsed = parseCommand(cmd, named, obs, game);
    if (!parsed.ok) {
      complain(parsed.error);
      continue;
    }
    const result = step(game, state, parsed.legal.action);
    if (!result.ok) {
      complain(`rejected: ${result.rejected.reason === "illegal" ? (result.rejected.why ?? "illegal") : result.rejected.reason}`);
      continue;
    }
    const before = obs;
    rec?.commit(parsed.legal.key, parsed.legal.action, result.events, result.state, false);
    state = result.state;
    if (state.screen.screen === "over") rec?.finish(state, new Date().toISOString());
    flush();
    const after = observe(game, state);
    named = show([...settingDone(parsed.legal.action, before, after), ...narrate(result.events, before, after, { content: game.content })]);
    if (state.screen.screen === "over") break;
  }
  lines.close();
  // Quit before the end: the run was abandoned.
  if (rec !== null && !rec.finished) {
    rec.finish(state, new Date().toISOString());
    flush();
  }
}

await main(process.argv.slice(2));
