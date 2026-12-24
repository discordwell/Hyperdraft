// The checks of checks.ts over as many encounters as asked, printing every fault with the seed that has it. Run from yard/:
//
//   node packages/protocol/test/truth/hunt.ts <plays|turns|ends|fills|scries> <first seed> <encounters> [wide|narrow] [case]
//
// `narrow` is what properties.test.ts goes over; `wide` is every teller, act, kind of lead and difficulty alike (wide.ts).

import type { GameState } from "@yard/core";
import type { Kind } from "./checks.ts";
import { ask, states, told } from "./checks.ts";
import type { Rand } from "./helpers.ts";
import type { Instrumented } from "./instrument.ts";
import { seedsFrom, wideStates } from "./wide.ts";

const [what, from, count, how, only] = [process.argv[2]! as Kind, Number(process.argv[3]), Number(process.argv[4]), process.argv[5] ?? "narrow", process.argv[6]];
let n = 0;
let faults = 0;

function* narrow(): Generator<{ on: Instrumented; state: GameState; seed: number; r: Rand }> {
  for (const x of states(told, from, count)) yield { on: told, ...x };
}

const seen = new Set<string>();
for (const { on, state, seed, r } of how === "wide" ? wideStates(seedsFrom(from, count), only, what === "scries") : narrow()) {
  if (state.screen.screen !== "encounter") continue;
  const { caseId, turn } = state.screen.enc;
  const say = (s: string) => {
    faults++;
    // One line for each fault of a fight: the same words again say nothing new.
    const key = `${seed} ${s.replace(/\d+/g, "N")}`;
    if (!seen.has(key)) console.log(`seed ${seed} (${state.run.tuning ?? "as told"}, ${state.run.difficulty}), ${caseId} turn ${turn}: ${s}`);
    seen.add(key);
  };
  try {
    const res = ask(what, on, state, r);
    n += res.checked;
    res.bad.forEach(say);
  } catch (e) {
    say(`THREW ${e instanceof Error ? e.stack!.split("\n").slice(0, 4).join(" | ") : String(e)}`);
  }
}
console.log(`${what} ${how} from ${from}: ${count} encounters, ${n} checked, ${faults} faults`);
