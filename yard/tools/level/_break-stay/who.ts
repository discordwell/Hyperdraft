// node who.ts <boards:k> <case> regular|hard <file>: replays "to there" and the best line of N later, and says who is there each turn.
import { readFileSync } from "node:fs";
import { begin, goKey } from "./lib.ts";
const [ref, id, difficulty, file] = process.argv.slice(2) as [string, string, "regular" | "hard", string];
const t = readFileSync(file, "utf8").split("\n");
const there = t.find((l) => l.includes("to there:"))!.split("to there: ")[1]!.split(" ").filter((x) => x);
for (const l of t.filter((x) => /^\s+(now|\d later), most/.test(x) && x.includes("|"))) {
  let s = begin(ref, id, { day: 5, difficulty } as never);
  console.log(l.split("|")[0]!.trim());
  for (const k of [...there, ...l.split("| ")[1]!.split(" ").filter((x) => x)]) {
    const e = (s.screen as any).enc;
    if (k.startsWith("endTurn")) console.log(`   T${e.turn} hp ${s.run.hp}/${s.run.maxHp} here ${e.enemies.map((x: any) => x.enemy + (x.uid)).join(" ")} | ${k}`);
    s = goKey(s, k);
  }
  console.log(`   ends hp ${s.run.hp}/${s.run.maxHp}`);
}
