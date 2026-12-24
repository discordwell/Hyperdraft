// The checks of held.ts over as many fights as asked, printing every fault with the seed that has it. Run from yard/:
//
//   node packages/client/test/truth/hunt.ts <held|undo> <first seed> <encounters> [case]

import { noir } from "@yard/content-noir";
import { gameForRun, observe } from "@yard/core";
import { seedsFrom, wideStates } from "../../../protocol/test/truth/wide.ts";
import { checkHeld, checkUndo, sessionAt } from "./held.ts";

const [what, from, count, only] = [process.argv[2]!, Number(process.argv[3]), Number(process.argv[4]), process.argv[5]];
let n = 0;
let whole = 0;
let faults = 0;
const seen = new Set<string>();
for (const { state, seed, r } of wideStates(seedsFrom(from, count), only)) {
  const game = gameForRun(noir, state.run);
  const v = observe(game, state);
  if (v.screen.view !== "encounter") continue;
  const at: string = v.screen.case.id;
  const { turn } = v.screen;
  const say = (s: string) => {
    faults++;
    const key = `${seed} ${s.replace(/\d+/g, "N")}`;
    if (!seen.has(key)) console.log(`seed ${seed} (${state.run.tuning ?? "as told"}, ${state.run.difficulty}), ${at} turn ${turn}: ${s}`);
    seen.add(key);
  };
  const plays = v.legal.filter((l) => l.action.t === "play");
  if (plays.length === 0) continue;
  try {
    if (what === "undo") {
      const res = checkUndo(noir, state, plays[r.below(plays.length)]!);
      if (res.undone) n++;
      res.bad.forEach(say);
    } else {
      const session = sessionAt(noir, state);
      for (const l of plays) {
        const res = checkHeld(session, game, state, l);
        n++;
        if (res.whole) whole++;
        res.bad.forEach(say);
      }
    }
  } catch (e) {
    // The last act's end, which only a run that came that far can reach (checks.ts `stepped`).
    if (e instanceof Error && e.message.includes("is the last act")) continue;
    say(`THREW ${e instanceof Error ? e.stack!.split("\n").slice(0, 5).join(" | ") : String(e)}`);
  }
}
console.log(`${what} from ${from}: ${count} encounters, ${n} checked (${whole} seen whole), ${faults} faults`);
