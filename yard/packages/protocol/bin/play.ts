// The text game: `pnpm play [--seed N] [--hard] [--tuning NAME] [--json] [--example ID]` (NAME: one of the game's
// named tunings, BRIEF 5.11; default its own). Reads one command a
// line from stdin, prints the screen after each. With --json, prints the
// Observation and the named actions as one JSON line per state (for agents).
// Unit: protocol (U7).

import { createInterface } from "node:readline";
import { noir, wineCellarExample } from "@yard/content-noir";
import { buildExampleState, newRun, observe, seed, step, withNamedTuning } from "@yard/core";
import type { GameState } from "@yard/core";
import { actionNames, narrate, parseCommand, renderObservation } from "../src/index.ts";

const examples = [wineCellarExample];

type Options = { readonly seed: number; readonly hard: boolean; readonly json: boolean; readonly example: string | null; readonly tuning: string | null };

function parseArgs(argv: readonly string[]): Options {
  let n = 1;
  let hard = false;
  let json = false;
  let example: string | null = null;
  let tuning: string | null = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--hard") hard = true;
    else if (a === "--json") json = true;
    else if (a === "--example") example = argv[++i] ?? null;
    else if (a === "--tuning") tuning = argv[++i] ?? null;
    else if (a === "--seed") {
      const v = Number(argv[++i]);
      if (!Number.isSafeInteger(v) || v < 0 || v > 0xffffffff) throw new Error("--seed takes an integer from 0 to 4294967295");
      n = v;
    } else throw new Error(`unknown argument ${a}; usage: play [--seed N] [--hard] [--tuning NAME] [--json] [--example ${examples.map((e) => e.id).join("|")}]`);
  }
  return { seed: n, hard, json, example, tuning };
}

export async function main(argv: readonly string[]): Promise<void> {
  const opts = parseArgs(argv);
  // An example starts from its stated setup, so the bible's replay can be played by hand.
  const example = opts.example === null ? null : examples.find((e) => e.id === opts.example);
  if (example === undefined) throw new Error(`no example ${opts.example}; examples: ${examples.map((e) => e.id).join(", ")}`);
  const game = opts.tuning === null ? noir : withNamedTuning(noir, opts.tuning);
  let state: GameState =
    example === null ? newRun(game, { seed: seed(opts.seed), difficulty: opts.hard ? "hard" : "regular" }) : buildExampleState(game, example.setup);
  const out = (line: string) => process.stdout.write(`${line}\n`);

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
    const what = example === null ? `Seed ${opts.seed}${opts.hard ? ", hard" : ""}${opts.tuning === null ? "" : `, ${opts.tuning}`}` : `Example ${example.title}, with its stated rolls`;
    out(`HYPERDRAFT YARD, noir. ${what}. Type a number, an action's name, or "quit".`);
  }
  let named = show([]);
  const lines = createInterface({ input: process.stdin, terminal: false });
  for await (const line of lines) {
    const cmd = line.trim();
    if (cmd === "quit" || cmd === "exit") break;
    if (cmd === "") continue;
    const parsed = parseCommand(cmd, named, obs);
    if (!parsed.ok) {
      complain(parsed.error);
      continue;
    }
    const result = step(game, state, parsed.legal.action);
    if (!result.ok) {
      complain(`rejected: ${result.rejected.reason}`);
      continue;
    }
    const before = obs;
    state = result.state;
    named = show(narrate(result.events, before, observe(game, state)));
    if (state.screen.screen === "over") break;
  }
  lines.close();
}

await main(process.argv.slice(2));
