// What a crew costs: a list as it came to an act, played on to the end of that act with the same people all the way. Of one list it says what three of them pay, what six do, and what three do with somebody else among them.
//   node games/make-them-work/players/crew.ts play SAVED.json [...] [--keep 3,6,0] [--luck 1,2,3] [--swap partner=lawyer] [--add lawyer,rival] [--rule cans=1]
//       lists saved on the map before an act (rooms.ts door, before4.ts save). --keep: so many of his people, whoever is worth most in the counts first (table.ts `POWER`); 0: all of them. A line of JSON for each act
//   node games/make-them-work/players/crew.ts tell FILE [...]     what such lines come to, by act and by how many they were

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import type { RunState } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { game } from "../content/index.ts";
import type { Shown } from "../fight/door.ts";
import { cardOfWho, whoOf } from "../fight/joins.ts";
import type { Fight } from "../fight/rules.ts";
import { turned } from "./bite.ts";
import { kit, whole } from "./run.ts";
import { POWER } from "./table.ts";
import { EXPERT, type Sight, byDay, think } from "./think.ts";

type S = RunState<Mine>;
type Fought = { readonly room: string; readonly from: number; readonly to: number; readonly days: number; readonly won: boolean; /** How many had the day off. */ readonly off: number; /** Who handed over most, and what share of everything. */ readonly best: string; readonly share: number };
type Act = { readonly list: string; readonly act: number; readonly crew: readonly string[]; readonly luck: number; readonly lost: boolean; readonly fights: readonly Fought[] };
/** He finds what a list can do by day, as whoever reads does (rooms.ts `finds`), and turns everybody down. */
const FINDS: Sight = { beam: 4, deep: 2, long: 10, lives: true }, NOBODY = { likes: () => -Infinity, most: 0 };
/** Whoever stands there for so long has neither won nor lost, and is counted with those who lost. */
const LONGEST = 16;

const his = (s: S): S["deck"] => s.deck.filter((c) => whoOf(c.id) !== null);
function crewed(s: S, keep: number, swap: ReadonlyMap<string, string>, add: readonly string[]): S {
  const deck = [...s.deck.map((c) => ((to) => (to === undefined ? c : { ...c, id: cardOfWho(to) }))(swap.get(whoOf(c.id) ?? ""))), ...add.map((who, i) => ({ uid: `c${9000 + i}`, id: cardOfWho(who), level: 0 }))];
  const some = his({ ...s, deck }), worth = (c: S["deck"][number]): number => (POWER[whoOf(c.id)!] ?? 1) + 1.5 * c.level, stay = new Set((keep === 0 ? some : [...some].sort((a, b) => worth(b) - worth(a)).slice(0, keep)).map((c) => c.uid));
  return { ...s, deck: deck.filter((c) => whoOf(c.id) === null || stay.has(c.uid)) };
}
function played(list: string, from: S, luck: number): Act {
  let s: S = { ...from, dice: { ...from.dice, seed: from.dice.seed + 1_000_003 * luck } }, plan: string[] = [], by: Record<string, number> = {}, stuck = false;
  const between = whole(kit.knows(s.dice.seed), EXPERT, Infinity, new Set(), null, NOBODY), fights: Fought[] = [];
  let began = 0;
  while (game.rules.ended(s) === null && s.act === from.act && !stuck) {
    const f = s.place.at === "fight" && s.asks.length === 0 ? (s.place.fight as Fight) : null;
    if (f === null) (plan = []), (by = {}), (began = s.health);
    else if (plan.length === 0) plan = [...(byDay(f) ?? think(f, FINDS))];
    const key = f === null ? between(s) : `f:${plan.shift()!}`, r = game.rules.step(s, key);
    if (!r.ok) throw new Error(`${list}, ${key}: ${r.why}`);
    if (f !== null) for (const e of r.events) if (e.e === "fight") {
      const { ev, fight } = e.event as Shown, names = new Map([...f.crew, ...fight.crew].map((m) => [m.id, m.who]));
      for (const x of ev) if (x.t === "strike" && x.side === 0) ((who) => (by[who] = (by[who] ?? 0) + x.n))(x.by === 0 ? "card" : (names.get(x.by) ?? "?"));
      if (key === "f:end" || key === "f:ot" || ev.some((x) => x.t === "draw")) plan = [];
      stuck = fight.day > LONGEST;
      if (fight.over === null && !stuck) continue;
      const all = Object.values(by).reduce((a, b) => a + b, 0), [best, n] = Object.entries(by).filter(([who]) => who !== "card").sort((a, b) => b[1] - a[1])[0] ?? ["nobody", 0];
      fights.push({ room: f.group, from: began, to: fight.patience, days: fight.day, won: fight.over === "won", off: fight.resting?.length ?? 0, best, share: n / Math.max(1, all) });
    }
    s = r.state;
  }
  return { list, act: from.act, crew: his(from).map((c) => whoOf(c.id)! + "+".repeat(c.level)), luck, lost: stuck || game.rules.ended(s) === "lost", fights };
}
const mean = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0) / Math.max(1, of.length);
function tell(all: readonly Act[]): void {
  for (const act of [2, 3, 4]) for (const n of [...new Set(all.filter((r) => r.act === act).map((r) => r.crew.length))].sort((a, b) => a - b)) {
    const of = all.filter((r) => r.act === act && r.crew.length === n), fs = of.flatMap((r) => r.fights);
    console.log(`act ${act}, ${String(n).padStart(2)} people: ${of.filter((r) => r.lost).length} of ${of.length} acts lost; a fight costs ${mean(fs.map((f) => f.from - f.to)).toFixed(1)} and takes ${mean(fs.map((f) => f.days)).toFixed(1)} days; the best one does ${Math.round(100 * mean(fs.map((f) => f.share)))} of 100 hours; ${mean(fs.map((f) => f.off)).toFixed(1)} have the day off`);
  }
}

if (process.argv[1] === import.meta.filename) {
  const { values: v, positionals: [what, ...files] } = parseArgs({ allowPositionals: true, options: { keep: { type: "string", default: "0" }, luck: { type: "string", default: "1" }, swap: { type: "string", default: "" }, add: { type: "string", default: "" }, rule: { type: "string", default: "" } } });
  turned(v.rule);
  if (what === "tell") tell(files.flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Act)));
  else if (what === "play") {
    const swap = new Map(v.swap.split(",").filter(Boolean).map((x) => x.split("=") as [string, string]));
    for (const file of files) for (const keep of v.keep.split(",").map(Number)) for (const luck of v.luck.split(",").map(Number)) {
      const s = crewed(JSON.parse(readFileSync(file, "utf8")) as S, keep, swap, v.add.split(",").filter(Boolean));
      if (his(s).length >= keep) console.log(JSON.stringify(played(basename(file, ".json"), s, luck)));
    }
  } else throw new Error("play SAVED, or tell FILE");
}
