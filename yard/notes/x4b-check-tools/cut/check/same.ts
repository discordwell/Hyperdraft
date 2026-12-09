// X4b check: whether the greedy and the searching player take the same row every turn of the 20 fights.
import { KEYS, botFight, game, tally0 } from "./helpers.ts";
let same = 0, turns = 0, fights = 0;
for (const key of KEYS) for (const seed of [1, 2, 3, 4]) {
  const a = botFight(game, "t2", key, seed, tally0()), b = botFight(game, "greedy", key, seed, tally0());
  fights++; turns += a.length;
  if (JSON.stringify(a) === JSON.stringify(b)) same++;
}
console.log(`${same} of ${fights} fights the same row every turn (${turns} turns by t2)`);
