// How full his row gets, act by act: how many sit in it on the first days and at the end, how often every seat is taken, and how many find none.
//   node games/make-them-work/players/rows.ts --seed 1 --runs 5 --who knows --difficulty hard [--json]

import { parseArgs } from "node:util";
import type { Difficulty } from "../../../packages/run/src/index.ts";
import { game } from "../content/index.ts";
import type { Fight } from "../fight/rules.ts";
import { DESKS } from "../fight/rules.ts";
import { pilots } from "./run.ts";

const { values: v } = parseArgs({ options: { runs: { type: "string", default: "10" }, seed: { type: "string", default: "1" }, who: { type: "string", default: "knows" }, difficulty: { type: "string", default: "hard" } } });
for (let seed = Number(v.seed); seed < Number(v.seed) + Number(v.runs); seed++) {
  const run = game.rules, player = pilots[v.who as "knows"](seed);
  let s = run.newRun({ seed, difficulty: v.difficulty as Difficulty }), days: number[] = [], full = 0, day = 0, home = 0;
  while (run.ended(s) === null) {
    const at = s.place.at === "fight" && s.asks.length === 0 ? s.place : null, was = at?.fight as Fight | undefined;
    if (was !== undefined && was.day !== day) (day = was.day), days.push(was.crew.length);
    const key = player(s), act = s.act, rank = at?.rank, r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    for (const e of r.events) if (e.e === "fight") {
      const { ev, fight } = e.event as { ev: { t: string }[]; fight: Fight };
      full = Math.max(full, fight.crew.length);
      home += ev.filter((x) => x.t === "home").length;
      if (fight.over !== null) (console.log(JSON.stringify({ seed, act, rank, days, end: fight.crew.length, full: full >= DESKS, home, won: fight.over === "won" })), (days = []), (full = day = home = 0));
    }
    s = r.state;
  }
}
