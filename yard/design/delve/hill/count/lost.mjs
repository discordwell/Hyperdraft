// node count/lost.mjs <dump.json>: the seeds of the hills that none of the three wins, however it was won, in one line.
import { readFileSync } from "node:fs";
const by = JSON.parse(readFileSync(process.argv[2], "utf8"));
console.log(by.sneak.map((r, i) => (["sneak", "race", "hunt"].some((n) => by[n][i].won) ? null : i + 1)).filter((x) => x !== null).join(" "));
