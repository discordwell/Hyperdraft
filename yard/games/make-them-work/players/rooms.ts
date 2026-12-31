// One room by itself, from its door on, with lists that came as far as its act: what it costs evening by evening, who did the work, and what everybody up there got to do before they signed.
//   node games/make-them-work/players/rooms.ts play SAVED.json [...] [--room all|ID,ID] [--luck 1,2] [--who finds|reads|knows|looks] [--part 1/7] [--rule act3.first=4,coach.n=2] [--swap exit=chairs]
//       each list, saved on the map before its act (before4.ts save [--act 3]), against each room of that act where it stands; a line of JSON for each fight. --each 5: with rooms by name, so many of the lists for each
//   node games/make-them-work/players/rooms.ts door RUN ACT OUT.json     somebody's run as it stood on the map before that act, to be played on by somebody else
//   node games/make-them-work/players/rooms.ts played RUN [...]     the same lines for every fight of a run somebody played at the interface: RUN is its folder, with log.jsonl
//   node games/make-them-work/players/rooms.ts tell FILE [...] [--people] [--fights] [--act]     what such lines come to, room by room; everybody up there, by what they got to do; fight by fight; or act by act

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { keptOf } from "../../../packages/players/src/kept.ts";
import type { RunState } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { game } from "../content/index.ts";
import { cityOf } from "../content/cities.ts";
import type { Shown } from "../fight/door.ts";
import { BUILDINGS, standsIn } from "../fight/people.ts";
import { type Ev, type Fight, apply, clone, step } from "../fight/rules.ts";
import { turned } from "./bite.ts";
import { EXPERT, NEWCOMER, type Sight, byDay, think } from "./think.ts";

type S = RunState<Mine>;
/** What somebody up there got to do: the days they stood there, how often they worked, what of it came to him and what he shrugged off, and how they went: signed, there to the end, or never come down. */
type Up = { readonly who: string; readonly step: number; readonly top: boolean; days: number; works: number; hit: number; held: number; signed: boolean; came: boolean };
/** One evening: patience after it, what the room took and what was shrugged off, what Doug's own work took, the cards played, and whether either button would have won as the day began. */
type Day = { patience: number; hours: number; hit: number; held: number; tired: number; plays: number; night: boolean; endWins: boolean; nightWins: boolean };
export type Room = { readonly file: string; readonly who: string; readonly room: string; readonly act: number; readonly rank: string; readonly from: number; to: number; most: number; won: boolean; early: boolean; /** By what the last day was decided: before either button, or by one of them. */ how?: "day" | "end" | "night"; days: Day[]; by: Record<string, number>; up: Up[] };

const READER: Sight = { beam: 8, deep: 3, long: 12, lives: true }, SIGHTS: Readonly<Record<string, Sight>> = { reads: READER, finds: { beam: 4, deep: 2, long: 10, lives: true }, knows: { ...EXPERT, fair: true }, looks: { ...NEWCOMER, fair: true } };
/** Whoever stands there for so long has neither won nor lost, and is counted with those who lost. */
const LONGEST = 16;

/** Writes down a fight as it goes, whoever plays it. */
class Book {
  readonly room: Room;
  private readonly up = new Map<number, Up>();
  private day: Day;
  private readonly names = new Map<number, string>();
  constructor(f: Fight, of: Pick<Room, "file" | "who">) {
    const b = BUILDINGS[f.group]!;
    this.room = { ...of, room: f.group, act: b.act, rank: b.rank, from: f.patience, to: f.patience, most: f.most, won: false, early: false, days: [], by: {}, up: [] };
    this.day = this.fresh(f);
    this.seen(f);
  }
  private fresh(f: Fight): Day {
    return { patience: f.patience, hours: 0, hit: 0, held: 0, tired: 0, plays: 0, night: false, endWins: apply(clone(f), "end").over === "won", nightWins: apply(clone(f), "ot").over === "won" };
  }
  private seen(f: Fight): void {
    for (const m of [...f.room, ...f.lift]) {
      if (!this.up.has(m.id)) this.up.set(m.id, { who: m.who, step: m.step, top: m.top === true, days: 0, works: 0, hit: 0, held: 0, signed: false, came: false });
      if (f.room.includes(m)) this.up.get(m.id)!.came = true;
    }
    for (const m of f.crew) this.names.set(m.id, m.who);
  }
  takes(was: Fight, key: string, ev: readonly Ev[], f: Fight): void {
    this.seen(was);
    if (key.startsWith("play:")) this.day.plays++;
    const ends = key === "end" || key === "ot";
    if (ends) for (const m of was.room) this.up.get(m.id)!.days++;
    for (const e of ev) {
      if (e.t === "join" || e.t === "arrive" || e.t === "poach") {
        this.names.set(e.man.id, e.man.who);
        if (e.t === "arrive" && !this.up.has(e.man.id)) this.up.set(e.man.id, { who: e.man.who, step: e.man.step, top: e.man.top === true, days: 0, works: 0, hit: 0, held: 0, signed: false, came: true });
        if (e.t === "arrive") this.up.get(e.man.id)!.came = true;
      }
      const m = "id" in e ? this.up.get(e.id) : undefined;
      if (e.t === "work" && e.side === 1 && m !== undefined) m.works++;
      if ((e.t === "signs" || e.t === "full") && m !== undefined) m.signed = true;
      if (e.t === "tired") this.day.tired += e.n;
      if (e.t !== "strike") continue;
      const real = e.n - e.held;
      if (e.side === 0) {
        const whose = e.by === 0 ? "card" : (this.names.get(e.by) ?? "?");
        this.room.by[whose] = (this.room.by[whose] ?? 0) + real;
        this.day.hours += real;
      } else {
        const by = this.up.get(e.by);
        if (by !== undefined) (by.hit += real), (by.held += e.held);
        (this.day.hit += real), (this.day.held += e.held);
      }
    }
    if (!ends && f.over === null) return;
    this.room.days.push({ ...this.day, patience: f.patience, night: key === "ot" });
    this.room.to = f.patience;
    if (f.over === null) this.day = this.fresh(f);
    else Object.assign(this.room, { won: f.over === "won", early: f.early === true, how: key === "end" ? "end" : key === "ot" ? "night" : "day", up: [...this.up.values()] });
  }
}

/** The same run, come to a fight in this room next: the first stop he can go to is that one. */
function comesTo(s: S, room: string): S {
  const go = game.rules.legal(s).find((a) => a.do === "go");
  if (go === undefined || go.do !== "go") throw new Error("this run does not stand on the map");
  const b = BUILDINGS[room]!, stops = s.chart.stops.map((x) => (x.id === go.stop ? { ...x, kind: b.rank, group: room, more: { ...(x.more as object | undefined), bus: undefined } } : x));
  const r = game.rules.step({ ...s, chart: { ...s.chart, stops: stops as never } }, go.key);
  if (!r.ok || r.state.place.at !== "fight") throw new Error(`${room}: ${r.ok ? r.state.place.at : r.why}`);
  return r.state;
}
export function room(file: string, s: S, id: string, luck: number, who: string): Room {
  let f = (comesTo({ ...s, dice: { ...s.dice, seed: s.dice.seed + 1_000_003 * luck } }, id).place as { readonly fight: Fight }).fight;
  const book = new Book(f, { file, who });
  while (f.over === null && f.day <= LONGEST)
    for (const key of (who === "finds" ? byDay(f) : null) ?? think(f, SIGHTS[who]!)) {
      const { state, events } = step(f, key);
      book.takes(f, key, events, state);
      f = state;
      if (key === "end" || key === "ot" || f.over !== null || events.some((e) => e.t === "draw")) break;
    }
  return book.room;
}
/** The same run with another card in the place of each of these, as good as it was: `exit=chairs`; `line` is a plain line of the fridge, the first there is. Null where the list has none of them. */
function swapped(s: S, how: string | undefined): S | null {
  if (how === undefined) return s;
  const [out, into] = how.split("=") as [string, string], lines = ["lawn", "gutters", "garage", "drawer"], first = s.deck.find((c) => lines.includes(c.id))?.uid;
  const [id, better] = [into.replace("+", ""), into.endsWith("+")], goes = (c: S["deck"][number]): boolean => (out === "line" ? c.uid === first : c.id === out);
  return s.deck.some(goes) ? { ...s, deck: s.deck.map((c) => (goes(c) ? { ...c, id: id === "line" ? "garage" : id, level: better ? 1 : c.level } : c)) } : null;
}
/** A run that was played at the interface, state by state and key by key; what was taken back is not in it. */
function walked(dir: string): { readonly ways: readonly S[]; readonly keys: readonly string[] } {
  const { seed, difficulty, start } = JSON.parse(readFileSync(join(keptOf(dir, "session.json"), "session.json"), "utf8")) as { readonly seed: number; readonly difficulty: "hard" | "regular"; readonly start?: S };
  const ways: S[] = [start ?? game.rules.newRun({ seed, difficulty })], keys: string[] = [];
  for (const { key } of readFileSync(join(dir, "log.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as { readonly key?: string })) {
    if (key === undefined) continue;
    if (key === "undo") { ways.pop(); keys.pop(); continue; }
    const r = game.rules.step(ways.at(-1)!, key);
    if (!r.ok) throw new Error(`${key}: ${r.why}`);
    ways.push(r.state);
    keys.push(key);
  }
  return { ways, keys };
}
/** Every fight of it. */
function played(dir: string): readonly Room[] {
  const { ways, keys } = walked(dir), all: Room[] = [];
  let book: Book | null = null;
  keys.forEach((key, i) => {
    const s = ways[i]!;
    if (s.place.at !== "fight" || s.asks.length > 0 || !key.startsWith("f:")) return;
    const was = s.place.fight as Fight;
    book ??= new Book(was, { file: basename(dirname(dir)), who: "player" });
    const r = game.rules.step(s, key);
    if (!r.ok) return;
    for (const e of r.events) if (e.e === "fight") ((x) => book!.takes(was, key.slice(2), x.ev, x.fight))(e.event as Shown);
    if (book.room.up.length > 0) (all.push(book.room), (book = null));
  });
  return all;
}

const mid = (of: readonly number[], at = 0.5): number => [...of].sort((a, b) => a - b)[Math.min(of.length - 1, Math.floor(of.length * at))] ?? 0;
const mean = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0) / Math.max(1, of.length);
const pc = (of: readonly boolean[]): string => `${Math.round((100 * of.filter(Boolean).length) / Math.max(1, of.length))}%`;
const cost = (r: Room): number => r.from - r.to;
/** The first day on which a night would have won it before any card; the day it was won where there was none. */
const sureOn = (r: Room): number => ((i) => (i < 0 ? r.days.length : i + 1))(r.days.findIndex((d) => d.nightWins));
const best = (r: Room): readonly [string, number] => ((all, n) => all.map(([who, x]) => [who, x / Math.max(1, n)] as const).sort((a, b) => b[1] - a[1])[0] ?? (["nobody", 0] as const))(Object.entries(r.by).filter(([who]) => who !== "card"), Object.values(r.by).reduce((a, b) => a + b, 0));
function line(name: string, of: readonly Room[]): string {
  const won = of.filter((r) => r.won), costs = won.map(cost);
  return `${name.padEnd(14)} lost ${String(of.length - won.length).padStart(2)} of ${String(of.length).padEnd(3)} | costs ${mean(costs).toFixed(1).padStart(4)} (middle ${mid(costs)}, quarters ${mid(costs, 0.25)} ${mid(costs, 0.75)}, most ${Math.max(0, ...costs)}), 0 to 2 in ${pc(won.map((r) => cost(r) < 3))} | before any evening ${pc(of.map((r) => r.won && r.days.length === 1))}, by day ${pc(of.map((r) => r.won && r.how === "day"))} | ${mean(won.map((r) => r.days.length)).toFixed(1)} days, sure on ${mean(won.map(sureOn)).toFixed(1)} | evenings ${[0, 1, 2, 3].map((d) => mean(of.filter((r) => r.days.length > d).map((r) => r.days[d]!.hit)).toFixed(0)).join(" ")} (shrugged ${[0, 1, 2, 3].map((d) => mean(of.filter((r) => r.days.length > d).map((r) => r.days[d]!.held)).toFixed(0)).join(" ")}) | best one ${Math.round(100 * mean(of.map((r) => best(r)[1])))}%`;
}
function tell(all: readonly Room[], how: { readonly people?: boolean; readonly fights?: boolean; readonly act?: boolean }): void {
  if (how.fights === true) for (const r of all) console.log(`${r.file.padEnd(8)} ${r.act} ${r.rank.padEnd(5)} ${r.room.padEnd(13)} ${r.from}: ${r.days.map((d) => `${d.patience}${d.night ? "*" : ""}(${Math.round(d.hours)}h ${d.plays}c${d.held > 0 ? ` held ${d.held}` : ""}${d.endWins ? " END WINS" : d.nightWins ? " sure" : ""})`).join(" ")} ${r.won ? (r.early ? "won early" : "won") : "LOST"}; ${best(r)[0]} ${Math.round(100 * best(r)[1])}%`);
  const names = [...new Set(all.map((r) => r.room))].sort((a, b) => BUILDINGS[a]!.act - BUILDINGS[b]!.act || (BUILDINGS[a]!.city ?? "").localeCompare(BUILDINGS[b]!.city ?? "") || BUILDINGS[a]!.rank.localeCompare(BUILDINGS[b]!.rank));
  if (how.fights !== true && how.act !== true) for (const id of names) {
    const of = all.filter((r) => r.room === id);
    console.log(line(id, of));
    if (how.people === true) for (const who of new Set(of.flatMap((r) => r.up.map((m) => `${m.top ? "BOSS " : ""}${m.who}*${m.step}`)))) {
      const ups = of.flatMap((r) => r.up.filter((m) => `${m.top ? "BOSS " : ""}${m.who}*${m.step}` === who)), came = ups.filter((m) => m.came);
      if (ups.length >= of.length / 4) console.log(`    ${who.padEnd(20)} came ${pc(ups.map((m) => m.came)).padStart(4)}, there ${mean(came.map((m) => m.days)).toFixed(1)} days; never worked ${pc(came.map((m) => m.works === 0)).padStart(4)}; works ${mean(ups.map((m) => m.works)).toFixed(1)}, takes ${mean(ups.map((m) => m.hit)).toFixed(1)}, shrugged off ${mean(ups.map((m) => m.held)).toFixed(1)}`);
    }
  }
  for (const act of [1, 2, 3, 4]) for (const kind of ["rooms", "boss"]) ((of) => of.length > 0 && console.log(line(`act ${act} ${kind}`, of)))(all.filter((r) => r.act === act && (r.rank === "boss") === (kind === "boss")));
}

if (process.argv[1] === import.meta.filename) {
  const { values: v, positionals: [what, ...files] } = parseArgs({ allowPositionals: true, options: { swap: { type: "string" }, room: { type: "string", default: "all" }, luck: { type: "string", default: "1" }, who: { type: "string", default: "reads" }, part: { type: "string", default: "1/1" }, rule: { type: "string", default: "" }, each: { type: "string", default: "1000" }, people: { type: "boolean" }, fights: { type: "boolean" }, act: { type: "boolean" } } });
  turned(v.rule);
  const say = (x: unknown): void => console.log(JSON.stringify(x));
  if (what === "door") {
    const [dir, act, out] = files as [string, string, string], s = walked(dir).ways.find((x) => x.act === Number(act) && x.place.at === "chart" && x.asks.length === 0);
    if (s === undefined) throw new Error(`${dir} never stood on the map of act ${act}`);
    writeFileSync(out, `${JSON.stringify(s)}\n`);
    say({ out, city: cityOf(s.chart), patience: s.health, of: s.healthMax, money: s.gold, list: s.deck.map((c) => c.id + "+".repeat(c.level)) });
  } else if (what === "played") for (const dir of files) played(dir).forEach(say);
  else if (what === "tell") tell(files.flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Room)), v);
  else if (what === "play") {
    const [part, parts] = v.part.split("/").map(Number) as [number, number], some = v.room.split(",");
    let i = 0;
    const lists = files.filter((x) => existsSync(x));
    for (const [n, file] of lists.entries()) {
      const s = swapped(JSON.parse(readFileSync(file, "utf8")) as S, v.swap);
      if (s === null) continue;
      for (const id of Object.keys(BUILDINGS)) for (const luck of v.luck.split(",").map(Number)) {
        const b = BUILDINGS[id]!;
        if (b.act !== s.act || b.past === true || (v.room === "all" ? b.rank === "boss" || !standsIn(id, cityOf(s.chart)) : !some.includes(id) || (n + 3 * some.indexOf(id)) % lists.length >= Number(v.each))) continue;
        if (i++ % parts === part - 1) say(room(basename(file, ".json"), s, id, luck, v.who));
      }
    }
  } else throw new Error("play SAVED, played RUN, or tell FILE");
}
