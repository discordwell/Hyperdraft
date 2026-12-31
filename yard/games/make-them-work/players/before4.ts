// The last act from its first map on, for whoever wants it played without the three acts before it.
//   node games/make-them-work/players/before4.ts save DIR --seed 601 [--runs 10] [--difficulty hard] [--act 3] [--round JSON]
//       plays whole runs as whoever knows the game does and leaves DIR/<seed>.json of each that comes to the map before act 4; a line of JSON for each run
//       `--act`: the act on whose first map it stops; `--round`: a run built round one list, as in bite.ts
//   node games/make-them-work/players/before4.ts play FILE [FILE ...] [--who knows|looks] [--luck 1,2,3,4,5]
//       plays each on to its end, once for each luck: the map and the last boss stay as they were saved, and hands, offers and everybody's
//       choices fall anew (0 leaves the run's own). A line of JSON for each: fight by fight, his patience as it began and after each evening
// Several side by side: give each its own seeds, or its own files.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parseArgs } from "node:util";
import type { Difficulty, RunState } from "../../../packages/run/src/index.ts";
import { cityOf } from "../content/cities.ts";
import type { Mine } from "../content/index.ts";
import { game } from "../content/index.ts";
import type { Shown } from "../fight/door.ts";
import type { Fight } from "../fight/rules.ts";
import { POWER } from "./people.ts";
import { type Round, kit, pilots, whole } from "./run.ts";
import { EXPERT } from "./think.ts";

type S = RunState<Mine>;
const run = game.rules;
const { values: v, positionals: [what, ...rest] } = parseArgs({ allowPositionals: true, options: { seed: { type: "string", default: "601" }, runs: { type: "string", default: "1" }, difficulty: { type: "string", default: "hard" }, who: { type: "string", default: "knows" }, luck: { type: "string", default: "1,2,3,4,5" }, act: { type: "string", default: "4" }, round: { type: "string" } } });
const say = (x: unknown): void => console.log(JSON.stringify(x));
const list = (s: S): readonly string[] => s.deck.map((c) => c.id + "+".repeat(c.level));
const next = (s: S, key: string): ReturnType<typeof run.step> & { ok: true } => {
  const r = run.step(s, key);
  if (!r.ok) throw new Error(`${key}: ${r.why}`);
  return r;
};

function save(dir: string, seed: number, difficulty: Difficulty): void {
  const round = v.round === undefined ? null : (JSON.parse(v.round) as Round), first = round === null ? [] : [round.who, ...round.mates];
  const player = round === null ? pilots.knows(seed) : whole(kit.knows(seed), EXPERT, Infinity, new Set(), round, { likes: (who) => (first.includes(who) ? 20 - first.indexOf(who) : (POWER[who] ?? 1)), most: 8, least: 2 });
  let s: S = run.newRun({ seed, difficulty });
  while (run.ended(s) === null && !(s.act === Number(v.act) && s.place.at === "chart" && s.asks.length === 0)) s = next(s, player(s)).state;
  const there = run.ended(s) === null;
  if (there) writeFileSync(join(dir, `${seed}.json`), `${JSON.stringify(s)}\n`);
  say({ seed, there, act: s.act, ...(there ? { city: cityOf(s.chart), patience: s.health, of: s.healthMax, money: s.gold, list: list(s) } : { lostTo: s.tally.lostTo }) });
}

type Fought = { readonly group: string; readonly rank: string; readonly days: number; readonly patience: readonly number[]; readonly won: boolean };
function play(file: string, who: "knows" | "looks", luck: number): void {
  let s = JSON.parse(readFileSync(file, "utf8")) as S;
  if (luck > 0) s = { ...s, dice: { ...s.dice, seed: s.dice.seed + 1_000_003 * luck } };
  const player = pilots[who](s.dice.seed), fights: Fought[] = [], city = cityOf(s.chart), from = s.health;
  let patience: number[] = [];
  while (run.ended(s) === null) {
    const key = player(s), r = next(s, key);
    if (s.place.at === "fight" && s.asks.length === 0) {
      const { group, rank } = s.place;
      if (patience.length === 0) patience = [(s.place.fight as Fight).patience];
      for (const e of r.events) {
        if (e.e !== "fight") continue;
        const { fight } = e.event as Shown;
        if (key === "f:end" || key === "f:ot" || fight.over !== null) patience.push(fight.patience);
        if (fight.over === null) continue;
        fights.push({ group, rank, days: fight.day, patience, won: fight.over === "won" });
        patience = [];
      }
    }
    s = r.state;
  }
  say({ file: basename(file, ".json"), city, who, luck, won: run.ended(s) === "won", from, to: s.health, of: s.healthMax, lostTo: s.tally.lostTo, fights, list: list(s) });
}

if (what === "save" && rest[0] !== undefined) {
  mkdirSync(rest[0], { recursive: true });
  for (let i = 0; i < Number(v.runs); i++) save(rest[0], Number(v.seed) + i, v.difficulty as Difficulty);
} else if (what === "play" && rest.length > 0) {
  for (const file of rest) for (const luck of v.luck.split(",")) play(file, v.who as "knows" | "looks", Number(luck));
} else throw new Error("save DIR, or play FILE");
