// How the last fight goes (docs/yard/BALANCE.md asks that first): for each run that comes to it a line a day, what the row handed
// over, who sat in it, what was pressed and what it cost, and at the end how the last fights compare.
//   node games/make-them-work/players/last.ts [--runs 60] [--difficulty hard] [--show 3] [--act 4]

import { parseArgs } from "node:util";
import type { Difficulty } from "../../../packages/run/src/index.ts";
import { game } from "../content/index.ts";
import type { Shown } from "../fight/door.ts";
import type { Fight } from "../fight/rules.ts";
import { pilots } from "./run.ts";

const { values: v } = parseArgs({ options: { runs: { type: "string", default: "60" }, seed: { type: "string", default: "1" }, difficulty: { type: "string", default: "hard" }, show: { type: "string", default: "3" }, act: { type: "string", default: "4" } } });
type Day = { readonly day: number; readonly night: boolean; readonly hours: number; readonly cost: number; readonly crew: number; readonly cans: number; readonly plays: number };
type Last = { readonly group: string; readonly won: boolean; readonly days: Day[]; readonly deck: number; readonly from: number };
const all: Last[] = [];
for (let i = 0; i < Number(v.runs); i++) {
  const run = game.rules, player = pilots.knows(Number(v.seed) + i);
  let s = run.newRun({ seed: Number(v.seed) + i, difficulty: v.difficulty as Difficulty }), now: Last | null = null, plays = 0;
  while (run.ended(s) === null) {
    const key = player(s), r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    if (s.place.at === "fight" && s.asks.length === 0 && s.place.rank === "boss" && s.act === Number(v.act)) {
      const f = s.place.fight as Fight;
      now ??= { group: s.place.group, won: false, days: [], deck: s.deck.length, from: f.patience };
      if (key.startsWith("f:play")) plays++;
      for (const e of r.events) {
        if (e.e !== "fight" || (key !== "f:end" && key !== "f:ot" && (e.event as Shown).fight.over === null)) continue;
        const { ev, fight } = e.event as Shown;
        (now as Last).days.push({ day: f.day, night: key === "f:ot", hours: ev.reduce((n, x) => n + (x.t === "strike" && x.side === 0 ? x.n - x.held : 0), 0), cost: f.patience - fight.patience, crew: f.crew.length, cans: f.crew.reduce((n, m) => n + m.cans, 0), plays });
        plays = 0;
        if (fight.over !== null) {
          all.push({ ...(now as Last), won: fight.over === "won" });
          now = null;
        }
      }
    }
    s = r.state;
  }
}
for (const l of all.slice(0, Number(v.show))) console.log(`${l.group}, ${l.won ? "won" : "lost"}, a deck of ${l.deck}, patience ${l.from}\n${l.days.map((d) => `  day ${d.day}: ${d.plays} cards, ${d.crew} in the row with ${d.cans} cans, ${d.night ? "OVERTIME" : "end turn"}: ${d.hours} hours, costs ${d.cost}`).join("\n")}`);
const mid = (of: readonly number[]): number => [...of].sort((a, b) => a - b)[of.length >> 1] ?? 0;
for (const group of [...new Set(all.map((l) => l.group))].sort()) {
  const of = all.filter((l) => l.group === group), won = of.filter((l) => l.won);
  console.log(`${group.padEnd(11)} ${won.length} of ${of.length} won in ${mid(won.map((l) => l.days.length))} days (${won.map((l) => l.days.length).sort((a, b) => a - b).join(" ")}), nights ${mid(won.map((l) => l.days.filter((d) => d.night).length))}, the greatest turn ${mid(won.map((l) => Math.max(...l.days.map((d) => d.hours))))} hours and ${Math.round(100 * mid(won.map((l) => Math.max(...l.days.map((d) => d.hours)) / l.days.reduce((n, d) => n + d.hours, 0))))}% of all, patience ${mid(of.map((l) => l.from))}, costs ${mid(won.map((l) => l.days.reduce((n, d) => n + d.cost, 0)))}`);
}
