// Whole runs of the game's own players, with every turn of every fight written down as it is played.
//
//   node runs.ts YARD --who TWO --taste looks --seeds 1001-1100 [--arm quick-release] [--part 0/6] [--seconds 600] --out DIR
//
// `--arm` turns one choice round (turned.ts) and adds its name to <who>. Three files in DIR, a line at a time, so that a stopped command loses nothing and goes on where it was:
//   turns-<who>.jsonl   one row a turn (ledger.ts, TurnRow) with the fight it stands in
//   fights-<who>.jsonl  one row a fight: how it went, what each thing gave, saved, returned and denied, how it was laid
//   runs-<who>.jsonl    one row a run: its end, and every choice between fights with what else was open

import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { type Build, flag, load, pilotOf, type Taste, type Who } from "./build.ts";
import { type Tally, type TurnRow, Watch } from "./ledger.ts";
import { TURNED } from "./turned.ts";

export type Place = { readonly act: number; readonly day: number; readonly case: string; readonly tier: string };
export type FightRow = Place & {
  readonly seed: number;
  readonly nth: number;
  readonly won: boolean;
  readonly from: number;
  readonly to: number;
  readonly turns: number;
  readonly acts: number;
  readonly theirs: number;
  /** Steps after which the watched fight was not the fight itself: none, or the tool is at fault. */
  readonly wrong: number;
  readonly things: Readonly<Record<string, Tally>>;
  readonly kinds: Readonly<Record<string, { readonly open: number; readonly took: number }>>;
  /** How it was laid: enough to fight it again. */
  readonly setup: any;
};
export type Choice = { readonly act: number; readonly day: number; readonly at: string; readonly open: readonly string[]; readonly took: string; readonly of?: any };
export type RunRow = { readonly seed: number; readonly who: string; readonly taste: string; readonly won: boolean; readonly act: number; readonly day: number; readonly stuck: string | null; readonly seconds: number; readonly deck: readonly string[]; readonly people: readonly string[]; readonly arms: readonly string[]; readonly choices: readonly Choice[] };

export const faceOf = (c: any): string => (c.both ? `${c.id}/both` : c.way === null ? c.id : `${c.id}/${c.way}`);
const round = (t: Tally): Tally => ({ give: r3(t.give), save: r3(t.save), return: r3(t.return), deny: r3(t.deny), take: t.take, hull: r3(t.hull), plain: { acts: t.plain.acts, on: t.plain.on, off: t.plain.off, held: r3(t.plain.held), dead: r3(t.plain.dead) } });
const r3 = (x: number): number => Math.round(x * 1000) / 1000;

/** What a choice between fights was made among, in words that are the same from run to run. */
function choiceOf(b: Build, s: any, key: string): Choice | null {
  const legal: string[] = b.content.run.legal(s).map((a: any) => a.key), verb = (k: string): string => k.split(":")[0] as string;
  const [ask] = s.asks, at = ask ? ask.ask : s.place.at;
  if (at === "fight" || at === "seam" || at === "end") return null;
  const card = (c: any): string => faceOf({ both: false, ...c });
  const say = (k: string): string => {
    const [v = "", x = "", y = ""] = k.split(":");
    switch (v) {
      case "go": return `go:${s.chart.stops.find((q: any) => q.id === x)?.kind}`;
      case "deal": { const g = s.place.deals[Number(x)].goods; return g.kind === "part" ? `buy:part:${card(g.card)}` : g.kind === "person" ? `buy:person:${g.id}` : `buy:${g.kind}`; }
      case "graft": return `graft:${card(ask.wrecks[Number(x)].parts.find((p: any) => p.id === y))}`;
      case "take": return `take:${card(ask.cards.find((p: any) => p.id === x))}`;
      case "home": case "over": case "pick": { const c = s.deck.find((q: any) => q.uid === x); return c ? `${v}:${card(c)}` : k; }
      case "lift": case "down": { const t = s.place.things[Number(x)]; return `${v}:${t.card ? card(t.card) : t.salvage}`; }
      case "way": { const c = s.deck.find((q: any) => q.uid === ask.uid); return `way:${c?.id}/${x}`; }
      case "eat": case "strip": return v;
      default: return k;
    }
  };
  const mine = ask?.ask === "wrecks" ? `${key.split(":")[1]}` : null;
  const open = legal.filter((k) => mine === null || k.split(":")[1] === mine).map(say);
  return { act: s.act, day: s.day, at, open: [...new Set(open)], took: verb(key) === "" ? key : say(key), of: { blood: s.blood, max: s.bloodMax, containers: s.containers, lights: s.lights, deck: s.deck.length } };
}

/** What the fight door is given, told to whoever asks, for as long as `during` runs. */
export function hearing<T>(b: Build, hear: (setup: any) => void, during: () => T): T {
  const { door } = b.content.book, { start } = door;
  door.start = (x: any) => { hear(structuredClone(x)); return start(x); };
  try { return during(); } finally { door.start = start; }
}

export function playRun(b: Build, seed: number, who: Who, taste: Taste, on: { turn?(row: Place & { seed: number; nth: number } & TurnRow): void; fight?(row: FightRow): void }, choice = pilotOf(b, who, taste, seed)): RunRow {
  const began = Date.now(), choices: Choice[] = [];
  let setup: any = null, watch: Watch | null = null, seen: any = null, wrong = 0, place: Place | null = null, from = 0, nth = -1;
  /** `blood`: what she has left; 0 when she is lost. */
  const close = (blood: number): void => {
    if (watch === null || place === null) return;
    const { book } = watch, won = blood > 0;
    for (const row of book.turns) on.turn?.({ seed, nth, ...place, ...row });
    const mine = [...setup.deck.map(faceOf), ...setup.people.map((p: any) => p.id), ...setup.arms.filter((a: string) => a !== "plain")];
    const things = Object.fromEntries([...new Set([...mine, ...book.things.keys()])].map((id) => [id, round(book.of(id))]));
    on.fight?.({ seed, nth, ...place, won, from, to: blood, turns: book.turns.length, acts: book.turns.reduce((n, t) => n + t.done, 0), theirs: book.turns.reduce((n, t) => n + t.foes.did, 0), wrong: wrong + book.wrong, things, kinds: Object.fromEntries(book.kinds), setup });
    [watch, place, seen, wrong] = [null, null, null, 0];
  };
  const p = hearing(b, (x) => { setup = x; }, () => b.runs.play(seed, "hard", (s: any) => {
    const fighting = s.asks.length === 0 && s.place.at === "fight" && s.place.fight;
    if (!fighting) close(s.blood);
    const key = choice(s);
    if (fighting) {
      const f = s.place.fight;
      if (watch === null) {
        nth++;
        place = { act: s.act, day: s.day, case: s.place.group, tier: s.place.rank };
        from = s.blood;
        watch = new Watch(b.Watched, b.engine.copy, b.known, f);
      } else if (seen !== null && JSON.stringify(seen) !== JSON.stringify(f)) wrong++;
      seen = watch.press(f, key.slice(2)).s;
    } else { const c = choiceOf(b, s, key); if (c) choices.push(c); }
    return key;
  }));
  const { end } = p;
  // The run ended with this fight, or she gave it up there: its row is still to be written.
  const final = p.fights.at(-1);
  close(p.stuck === null && final ? (final.won ? final.to : 0) : 0);
  return { seed, who, taste, won: p.won, act: p.act, day: end.day, stuck: p.stuck, seconds: Math.round((Date.now() - began) / 100) / 10, deck: end.deck.map(faceOf), people: end.people.map((x: any) => x.id), arms: [...end.arms], choices };
}

const rows = (file: string): any[] => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
if (import.meta.main) {
  const b = await load(process.argv[2] as string), who = flag("who", "TWO") as Who, taste = flag("taste", "looks") as Taste, dir = flag("out", ".");
  const [a = 1001, z = 1100] = flag("seeds", "1001-1100").split("-").map(Number), [at = 0, of = 1] = flag("part", "0/1").split("/").map(Number), until = Date.now() + Number(flag("seconds", "600")) * 1000, arm = flag("arm", "base"), turn = TURNED[arm];
  if (turn === undefined) throw new Error(`--arm: one of ${Object.keys(TURNED).join(", ")}`);
  mkdirSync(dir, { recursive: true });
  const file = (what: string): string => `${dir}/${what}-${who}-${taste}${arm === "base" ? "" : `-${arm}`}.${at}.jsonl`;
  const had = new Set(rows(file("runs")).map((r) => r.seed));
  for (let seed = a + at; seed <= z && Date.now() < until; seed += of) {
    if (had.has(seed)) continue;
    const turns: string[] = [], fights: string[] = [];
    const r = playRun(b, seed, who, taste, { turn: (t) => void turns.push(JSON.stringify(t)), fight: (f) => void fights.push(JSON.stringify(f)) }, turn.by(b, pilotOf(b, who, taste, seed)));
    if (turns.length) appendFileSync(file("turns"), `${turns.join("\n")}\n`);
    if (fights.length) appendFileSync(file("fights"), `${fights.join("\n")}\n`);
    appendFileSync(file("runs"), `${JSON.stringify(r)}\n`);
  }
}
