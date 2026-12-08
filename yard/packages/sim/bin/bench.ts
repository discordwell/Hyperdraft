// Microseconds per action on one thread (bible part 3 section 2, Speed: the
// target is 10). Random-policy encounters over every case with the event log
// off, as the simulator runs. Times `step` alone (which checks the action
// against legalActions and clones the state once) and the whole bot loop
// (legalActions to choose, then step).
//
//   node packages/sim/bin/bench.ts [encounters=3000] [--game ID]

import type { GameState } from "@yard/core";
import { gameArg, legalActions, step, withoutGame } from "@yard/core";
import { encounterState, gameRefOf, loadGame, manifestOf, rand, randomEncounterSetup, randomPolicy } from "../src/index.ts";

const game = await loadGame(gameRefOf(manifestOf(gameArg(process.argv.slice(2)))));
const N = Number(withoutGame(process.argv.slice(2))[0] ?? 3000);

function bench(encounters: number, seedBase: number): { actions: number; stepNs: number; loopNs: number } {
  let actions = 0;
  let stepNs = 0n;
  let loopNs = 0n;
  for (let i = 0; i < encounters; i++) {
    const r = rand(seedBase + i);
    let state: GameState = encounterState(game, randomEncounterSetup(game, r), seedBase + i);
    for (let n = 0; n < 3000 && state.screen.screen === "encounter"; n++) {
      const t0 = process.hrtime.bigint();
      const chosen = randomPolicy(r, legalActions(game, state));
      const t1 = process.hrtime.bigint();
      const result = step(game, state, chosen.action, { events: false });
      const t2 = process.hrtime.bigint();
      if (!result.ok) throw new Error(`rejected ${chosen.key}`);
      state = result.state;
      actions++;
      stepNs += t2 - t1;
      loopNs += t2 - t0;
    }
  }
  return { actions, stepNs: Number(stepNs), loopNs: Number(loopNs) };
}

bench(Math.min(500, N), 1); // warm up the JIT
const { actions, stepNs, loopNs } = bench(N, 1_000_000);
const us = (ns: number) => (ns / actions / 1000).toFixed(2);
console.log(`${actions} actions over ${N} encounters`);
console.log(`step:            ${us(stepNs)} µs per action`);
console.log(`choose and step: ${us(loopNs)} µs per action`);
