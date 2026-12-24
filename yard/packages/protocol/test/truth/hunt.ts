// The checks of checks.ts over as many encounters as asked, printing every fault with the seed that has it: what
// properties.test.ts does over its own seeds, for a search. Run from yard/:
//
//   node packages/protocol/test/truth/hunt.ts <plays|turns> <first seed> <encounters>

import { observe } from "@yard/core";
import { FIGHT_TAKES, checkEnemyTurn, checkPlay, promisesOf, states, told } from "./checks.ts";

const [what, from, count] = [process.argv[2]!, Number(process.argv[3]), Number(process.argv[4])];
let n = 0;
let faults = 0;
const say = (seed: number, s: string) => {
  faults++;
  console.log(`seed ${seed}, ${s}`);
};
for (const { state, seed, r } of states(told, from, count)) {
  if (what === "plays") {
    const v = observe(told.game, state);
    if (v.screen.view !== "encounter") continue;
    const at: string = v.screen.case.id;
    for (const l of v.legal) {
      if (l.action.t !== "play") continue;
      const uid = l.action.card;
      const card = v.screen.hand.find((h) => h.uid === uid)!;
      for (const u of promisesOf(told.game, card).unread) say(seed, `unread: ${u}`);
      for (const b of checkPlay(told, v, card, l, state, r)) if (FIGHT_TAKES[at]?.test(b) !== true) say(seed, `${at} turn ${v.screen.turn}: ${b}`);
      n++;
    }
  } else {
    const res = checkEnemyTurn(told, state);
    if (res.checked) n++;
    for (const b of res.bad) say(seed, b);
  }
}
console.log(`${what} from ${from}: ${count} encounters, ${n} checked, ${faults} faults`);
