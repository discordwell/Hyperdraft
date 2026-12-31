// The last fight of a run alone, from its door on: whoever is turning a last boss sees in a minute what a change does to him.
//   node games/make-them-work/players/doors.ts save FILE.json [FILE.json ...] > DOORS     plays runs that before4.ts saved on to the last door, and leaves a line for each that comes to it: what the fight begins with
//   node games/make-them-work/players/doors.ts play DOORS [--boss own|all|lobby,...] [--luck 1,2,3] [--who knows|as|reads|looks] [--part 1/6] [--days]
//       plays each of those fights, with his own list against his own boss or against any; a line of JSON for each
//       [--rule worried.n=14,bigtree.top=1200,bigtree.brings=gardener+lawyer*2/poster+intern*2,lobby.boss=cameback*2]     other numbers of a person or of a building, for this count only
//   node games/make-them-work/players/doors.ts tell FILE [FILE ...]     what such lines come to, boss by boss
// `knows` is whoever knows the game, who does not give himself up here (think.ts `fair`); `as`: as he is in the counts of whole runs.
// `reads` weighs more ways to play a turn than `knows` does, and wants to live (think.ts `lives`): he stands nearer to somebody who tries what each act would do before doing it.

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import type { RunState } from "../../../packages/run/src/index.ts";
import { cityOf } from "../content/cities.ts";
import type { Mine } from "../content/index.ts";
import { game } from "../content/index.ts";
import { THINGS } from "../fight/act4.ts";
import { BUILDINGS, PEOPLE } from "../fight/people.ts";
import { type Begins, type Fight, apply, clone, start, step } from "../fight/rules.ts";
import { pilots } from "./run.ts";
import { EXPERT, NEWCOMER, type Sight, think } from "./think.ts";

export type Door = Omit<Begins, "seed" | "group"> & { readonly file: string; readonly city: string; readonly boss: string };
/** One day of it: patience as it ends, the hours of his row, whether END TURN would have won as it began, before any card, and what the boss himself took. */
const LONGEST = 16;
const NOW = game.content.numbers.rules!["on"]!;
type Day = { readonly patience: number; readonly hours: number; readonly night: boolean; readonly sure: boolean; readonly boss: number; readonly plays: number };
export type Lasted = { readonly file: string; readonly boss: string; readonly luck: number; readonly who: string; readonly won: boolean; readonly from: number; readonly to: number; readonly days: readonly Day[] };
const READER: Sight = { beam: 8, deep: 3, long: 12, lives: true }, SIGHTS: Readonly<Record<string, Sight>> = { knows: { ...EXPERT, fair: true }, as: EXPERT, reads: READER, looks: { ...NEWCOMER, fair: true } };

function door(file: string): Door | null {
  let s = JSON.parse(readFileSync(file, "utf8")) as RunState<Mine>;
  const player = pilots.knows(s.dice.seed), city = cityOf(s.chart);
  while (game.rules.ended(s) === null) {
    if (s.place.at === "fight" && s.place.rank === "boss" && s.act === 4) {
      const f = s.place.fight as Fight;
      return { file: basename(file, ".json"), city, boss: s.place.group, deck: f.cards, rules: f.rules, patience: f.patience, most: f.most, started: f.resting ?? [], people: true };
    }
    const r = game.rules.step(s, player(s));
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
  return null;
}
export function last({ file, city: _, boss, ...begins }: Door, luck: number, who: string): Lasted {
  let f = start({ ...begins, rules: { ...begins.rules, on: NOW }, seed: luck, group: boss });
  const from = f.patience, days: Day[] = [];
  let plays = 0, sure = apply(clone(f), "end").over === "won", day = 0;
  // Whoever stands there for so long has neither won nor lost, and is counted with those who lost.
  while (f.over === null && f.day <= LONGEST) {
    for (const key of think(f, SIGHTS[who]!)) {
      const { state, events } = step(f, key), ends = key === "end" || key === "ot", drew = events.some((e) => e.t === "draw");
      const top = new Set([...f.room, ...f.lift].filter((m) => m.top === true).map((m) => m.id));
      f = state;
      if (!ends) plays++;
      day += events.reduce((n, e) => n + (e.t === "strike" && e.side === 0 ? e.n - e.held : 0), 0);
      if (ends || f.over !== null) {
        days.push({ patience: f.patience, hours: day, night: key === "ot", sure, plays, boss: events.reduce((n, e) => n + (e.t === "strike" && e.side === 1 && top.has(e.by) ? e.n - e.held : 0), 0) });
        (plays = 0), (day = 0), (sure = f.over === null && apply(clone(f), "end").over === "won");
      }
      if (ends || f.over !== null || drew) break;
    }
  }
  return { file, boss, luck, who, won: f.over === "won", from, to: f.patience, days };
}

const mid = (of: readonly number[], at = 0.5): number => [...of].sort((a, b) => a - b)[Math.min(of.length - 1, Math.floor(of.length * at))] ?? 0;
function tell(all: readonly Lasted[]): void {
  for (const boss of [...new Set(all.map((x) => x.boss))].sort()) {
    const of = all.filter((x) => x.boss === boss), won = of.filter((x) => x.won), costs = won.map((x) => x.from - x.to);
    const by = [0, 1, 2, 3, 4].map((d) => mid(of.filter((x) => x.days.length > d).map((x) => (d === 0 ? x.from : x.days[d - 1]!.patience) - x.days[d]!.patience)));
    console.log(`${boss.padEnd(13)} lost ${of.length - won.length} of ${of.length} (${Math.round((100 * (of.length - won.length)) / of.length)}%); won in ${mid(won.map((x) => x.days.length))} days, for ${mid(costs)} (a quarter for ${mid(costs, 0.25)} or less, a quarter for ${mid(costs, 0.75)} or more), under 15: ${Math.round((100 * costs.filter((n) => n < 15).length) / of.length)}%; evening by evening ${by.join(", ")}; the boss himself ${mid(of.map((x) => x.days.reduce((n, d) => n + d.boss, 0)))}; a day played for nothing in ${Math.round((100 * of.filter((x) => x.days.some((d) => d.sure)).length) / of.length)}%`);
  }
}

if (process.argv[1] === import.meta.filename) {
  const { values: v, positionals: [what, ...files] } = parseArgs({ allowPositionals: true, options: { boss: { type: "string", default: "own" }, luck: { type: "string", default: "1" }, who: { type: "string", default: "knows" }, part: { type: "string", default: "1/1" }, rule: { type: "string", default: "" } } });
  for (const [name, n] of v.rule.split(",").filter(Boolean).map((x) => x.split("=") as [string, string])) {
    const [who, what] = name.split(".") as [string, string], b = BUILDINGS[who] as unknown as Record<string, unknown> | undefined;
    if (who === "you") (THINGS as unknown as { word: string; hard: number }[]).find((x) => x.word === "YOU")!.hard = Number(n);
    else if (b === undefined) (PEOPLE[who] as unknown as Record<string, number>)[what] = Number(n);
    else if (what === "top") Object.assign(b, { top: [...(b["top"] as unknown[]).slice(0, 2), Number(n)], hardWeek: Number(n) });
    else if (what === "brings" || what === "who") b[what] = n.split("/").map((x) => x.split("+"));
    else if (what === "boss") b["top"] = [n, ...(b["top"] as unknown[]).slice(1)];
    else b[what] = Number(n);
  }
  const lines = <T,>(file: string): T[] => readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as T);
  if (what === "save") for (const file of files) ((d) => d !== null && console.log(JSON.stringify(d)))(door(file));
  else if (what === "tell") tell(files.flatMap((f) => lines<Lasted>(f)));
  else if (what === "play") {
    const [part, parts] = v.part.split("/").map(Number) as [number, number];
    const all = files.flatMap((f) => lines<Door>(f)).flatMap((d) => (v.boss === "own" ? [d.boss] : v.boss === "all" ? ["lobby", "hundredzeros", "bigtree"] : v.boss.split(",")).flatMap((boss) => v.luck.split(",").map((luck) => [{ ...d, boss }, Number(luck)] as const)));
    all.forEach(([d, luck], i) => i % parts === part - 1 && console.log(JSON.stringify(last(d, luck, v.who))));
  } else throw new Error("save FILE, play DOORS, or tell FILE");
}
