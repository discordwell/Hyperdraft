// The text game: `pnpm play [--seed N] [--hard] [--json]`. Reads one command a
// line from stdin, prints the screen after each. With --json, prints the
// Observation and the named actions as one JSON line per state (for agents).
// Unit: protocol (U7).

import { createInterface } from "node:readline";
import { noir } from "@yard/content-noir";
import { newRun, observe, seed, step } from "@yard/core";
import type { GameState } from "@yard/core";
import { actionNames, parseCommand, renderObservation } from "../src/index.ts";

type Options = { readonly seed: number; readonly hard: boolean; readonly json: boolean };

function parseArgs(argv: readonly string[]): Options {
  let n = 1;
  let hard = false;
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--hard") hard = true;
    else if (a === "--json") json = true;
    else if (a === "--seed") {
      const v = Number(argv[++i]);
      if (!Number.isSafeInteger(v) || v < 0 || v > 0xffffffff) throw new Error("--seed takes an integer from 0 to 4294967295");
      n = v;
    } else throw new Error(`unknown argument ${a}; usage: play [--seed N] [--hard] [--json]`);
  }
  return { seed: n, hard, json };
}

export async function main(argv: readonly string[]): Promise<void> {
  const opts = parseArgs(argv);
  let state: GameState = newRun(noir, { seed: seed(opts.seed), difficulty: opts.hard ? "hard" : "regular" });
  const out = (line: string) => process.stdout.write(`${line}\n`);

  const show = () => {
    const obs = observe(noir, state);
    const named = actionNames(obs);
    if (opts.json) out(JSON.stringify({ observation: obs, actions: named.map((n, i) => ({ n: i + 1, name: n.name, key: n.legal.key })) }));
    else out(`\n${renderObservation(obs)}`);
    return named;
  };
  const complain = (error: string) => (opts.json ? out(JSON.stringify({ error })) : out(error));

  if (!opts.json) out(`HYPERDRAFT YARD, noir. Seed ${opts.seed}${opts.hard ? ", hard" : ""}. Type a number, an action's name, or "quit".`);
  let named = show();
  const lines = createInterface({ input: process.stdin, terminal: false });
  for await (const line of lines) {
    const cmd = line.trim();
    if (cmd === "quit" || cmd === "exit") break;
    if (cmd === "") continue;
    const parsed = parseCommand(cmd, named);
    if (!parsed.ok) {
      complain(parsed.error);
      continue;
    }
    const result = step(noir, state, parsed.legal.action);
    if (!result.ok) {
      complain(`rejected: ${result.rejected.reason}`);
      continue;
    }
    state = result.state;
    named = show();
    if (state.screen.screen === "over") break;
  }
  lines.close();
}

await main(process.argv.slice(2));
