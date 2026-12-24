// One boss alone, against the runs that come to it: the ordinary player goes to the last stop of its act, and whoever is asked for fights it there.
//
//   node players/boss.ts --boss capstan [--runs 40] [--seed 1] [--who TWO] [--taste looks|known|none] [--difficulty hard] [--seconds 100] [--show 1] [--try '{...}'] [--never hold|throw] [--set '{"capstan.hull":50,"chain.pull":5}']
//
// `--taste none` adds no part on its way there: it is met with the first hands alone.
// `--never` is the same fights with one way of playing them forbidden, so that one sees which of them the boss is: no hand takes hold of what is his, or nothing is thrown at him and nobody hits him.
// `--show` tells one fight turn by turn. `--try` is that of run.ts.

import { GROUPS } from "../content/foes.ts";
import { book, run } from "../content/index.ts";
import type { Door } from "../fight/door.ts";
import type { FoeHooks, State } from "../fight/types.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { type Fighter, fighter } from "./fighter.ts";
import { addsNone } from "./first.ts";
import { pilot } from "./run.ts";
import { tryOut } from "./try.ts";

const arg = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
const boss = arg("boss", ""), runs = Number(arg("runs", "40")), first = Number(arg("seed", "1")), who = arg("who", "TWO") as Fighter, show = arg("show", "") !== "";
tryOut(arg("try", ""));
const act = GROUPS[boss]?.act;
if (GROUPS[boss]?.rank !== "boss" || act === undefined) throw new Error(`"${boss}" is no boss`);
const until = Date.now() + 1000 * Number(arg("seconds", "100"));

const door = book.door as unknown as Door;
const never = arg("never", ""), VERBS: Readonly<Record<string, readonly string[]>> = { hold: ["grab"], throw: ["throw", "strike"] }, kind = door.known.foes.get(boss) as { hooks: { forbids?: NonNullable<FoeHooks["forbids"]> } };
if (never !== "" && VERBS[never] === undefined) throw new Error("--never hold, or --never throw");
// What `--try` cannot reach, for the engine reads it once.
for (const [path, n] of Object.entries(JSON.parse(arg("set", "{}")) as Record<string, number>)) { const [id = "", field = ""] = path.split("."), of = door.known.foes.get(id) as Record<string, number> | undefined; if (of?.[field] === undefined) throw new Error(`--set: there is no ${path}`); of[field] = n; }
if (never !== "") { const was = kind.hooks.forbids; kind.hooks.forbids = (c, f, n, act) => (VERBS[never]!.includes(act.verb) && c.s.foes.some((x) => x.id === act.on)) || was?.(c, f, n, act) === true; }
const all: { won: boolean; turns: number; from: number; to: number }[] = [];
let lostBefore = 0;
for (let seed = first; seed < first + runs && Date.now() < until; seed++) {
  const taste = arg("taste", "looks"), habits = { ...HABITS, taste: taste === "looks" ? "looks" : "known" } as const, by = pilot(habits, "QUICK", seed), go = (x: RunState): string => (taste !== "none" || (x.asks.length === 0 && (x.place.at === "fight" || x.place.at === "chart")) ? by(x) : addsNone(x, habits)), strikes = fighter(who, seed);
  let s: RunState = run.newRun({ seed, difficulty: arg("difficulty", "hard") as Difficulty });
  s = { ...s, chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.kind === "boss" && s.act === act ? { ...x, group: boss } : x)) } };
  while (run.ended(s) === null && s.act <= act && !(s.place.at === "fight" && s.place.rank === "boss" && s.act === act)) {
    const r = run.step(s, go(s));
    if (!r.ok) throw new Error(r.why);
    s = r.state;
    if (s.act === act) s = { ...s, chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.kind === "boss" ? { ...x, group: boss } : x)) } };
  }
  if (s.place.at !== "fight" || s.place.group !== boss) { lostBefore++; continue; }
  const from = s.blood;
  let turns = 0, blood = from;
  while (s.place.at === "fight" && s.asks.length === 0 && run.ended(s) === null && turns < 60) {
    const f = s.place.fight as State, key = strikes(f), r = run.step(s, `f:${key}`);
    if (!r.ok) throw new Error(`${key}: ${r.why}`);
    if (key === "end") turns++;
    if (show) console.log(key === "end" ? `-- turn ${f.turn}  blood ${f.blood}  wounds ${f.wounds.map((w) => w.n).join()}  ${f.foes.map((x) => `${x.kind} ${x.hull}/${x.max} pull ${door.ask(f).pull(x.id)} grip ${door.ask(f).gripOn(x.id)} [${x.acts.map((a) => `${a.t}${a.rib ?? ""}:${a.n ?? ""}`).join(" ")}]`).join("; ")}  hands ${f.arms.map((a) => `${a.card}${a.grip}${a.on === null ? "" : `>${a.on}`}`).join(" ")}` : `   ${key}`);
    s = r.state;
    if (s.place.at === "fight") blood = (s.place.fight as State).blood;
  }
  const won = run.ended(s) !== "lost" && turns < 60;
  all.push({ won, turns, from, to: won ? (s.place.at === "fight" ? blood : s.blood) : 0 });
  if (show) { console.log(seed, all.at(-1)); if (arg("show", "") !== "lost" || !won) break; }
}
const mean = (of: readonly number[]): string => (of.reduce((n, x) => n + x, 0) / Math.max(1, of.length)).toFixed(1), lost = all.filter((x) => !x.won).length, costs = all.map((x) => x.from - x.to).toSorted((a, b) => a - b);
console.log(`${boss}, ${who}${never === "" ? "" : `, never ${never}`}: ${all.length} fights, won ${((100 * (all.length - lost)) / Math.max(1, all.length)).toFixed(0)} %, turns ${mean(all.map((x) => x.turns))}, costs ${mean(costs)} blood (a lost one all of it), ${costs[Math.floor(costs.length / 4)]} to ${costs[Math.floor((3 * costs.length) / 4)]} for the middle half, nothing in ${costs.filter((x) => x <= 0).length}; ${lostBefore} runs were over before`);
