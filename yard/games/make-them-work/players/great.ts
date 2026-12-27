// Looks through runs for a great turn to show (fight/great.ts): the last turn of a won fight, with a few cards before its night, the
// most hours of all and more than one way of building in it. Writes the fight as it stood that morning, and the keys.
//   node games/make-them-work/players/great.ts [--runs 60]      then look at it: ?start=great

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { game } from "../content/index.ts";
import { CARDS } from "../fight/cards.ts";
import { type Fight, cardOf, step } from "../fight/rules.ts";
import { pilots } from "./run.ts";

const { values: v } = parseArgs({ options: { runs: { type: "string", default: "60" } } });
type Great = { readonly fight: Fight; readonly keys: readonly string[]; readonly hours: number; readonly far: number; readonly gear: readonly string[]; readonly act: number };
let best: Great | null = null, most = 0;
for (let seed = 1; seed <= Number(v.runs); seed++) {
  const run = game.rules, player = pilots.knows(seed);
  let s = run.newRun({ seed, difficulty: "hard" }), morning: Fight | null = null, keys: string[] = [];
  while (run.ended(s) === null) {
    const key = player(s), f = s.place.at === "fight" && s.asks.length === 0 ? (s.place.fight as Fight) : null;
    if (f !== null) {
      if (morning === null || morning.day !== f.day || morning.group !== f.group) ((morning = f), (keys = []));
      keys.push(key.slice(2));
      const { state, events } = step(f, key.slice(2));
      if (state.over === "won" && key === "f:ot") {
        const hours = events.reduce((n, e) => n + (e.t === "strike" && e.side === 0 ? e.n : 0), 0), plays = keys.filter((k) => k.startsWith("play:"));
        const ways = new Set([...plays.map((k) => cardOf(f, k.split(":")[1]!).id), ...f.stays.map((uid) => cardOf(f, uid).id)].map((id) => CARDS[id]!.build).filter((b) => b !== "starter"));
        const rounds = events.filter((e) => e.t === "round").length, worth = Math.min(hours, 9000) * (rounds >= 4 && rounds <= 9 ? 1 : 0.15) * Math.min(3, ways.size) * (plays.length >= 2 && plays.length <= 5 ? 1 : 0.2) * (f.crew.length >= 6 ? 1 : 0.5);
        if (worth > most) ((most = worth), (best = { fight: morning, keys: [...keys], hours, far: s.own.far, gear: s.artifacts.map((a) => a.id), act: s.act }), console.log(`seed ${seed}, act ${s.act}, ${f.group}, day ${f.day}: ${hours} hours in ${rounds} rounds by ${[...ways].join(" and ")}, ${keys.join(" ")}`));
      }
    }
    const r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
}
writeFileSync(join(import.meta.dirname, "..", "fight", "great.json"), `${JSON.stringify(best)}\n`);
