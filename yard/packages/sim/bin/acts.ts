// The acts of a game: what somebody gets to do in a turn, on any commit of any game on this engine. Four questions, one
// command: what is done turn by turn, by the build's strongest player and by a simple one; what each thing gives, saves,
// returns and denies, told from the rules' events and by taking it away; whether the strongest player sees the best of it;
// and which choices always go one way.
//
//   node packages/sim/bin/acts.ts --game ID --commit SHA --dir DIR [--workers W]
//   node packages/sim/bin/acts.ts --read DIR
//   node packages/sim/bin/acts.ts --watch DIR --thing KEY [--with KEY] [--boards N]
//
//   --game ID          the game, by its manifest's id; --commit SHA: the build
//   --dir DIR          everything is written here as it is played: best.jsonl and simple.jsonl (whole runs, rows of
//                      play-build.ts --acts), fights.jsonl, and page.md. A stopped command goes on where it was
//   --best PLAYER      the strongest player, as play-build.ts takes one (default: the one players/strongest.json has for the game)
//   --simple PLAYER    the simple one (default "blind": a first evening's, that plays the hand as it lies)
//   --runs N           runs of the strongest (default 24); --simple-runs N (default 24); --from K: the first seed
//   --boards N         fights a thing is tried in, with it and with a blank (default 48): every thing in half as many, the
//                      better third in all, the best twenty and five middling ones in three times as many, and the best
//                      eight two by two
//   --only runs|fights the one half
//   --workers W        processes at once (default: the machine's worker slots)
//   --read DIR         the page of what DIR holds, played nowhere
//   --watch DIR        fights of a thing turn by turn, and the same fights with the blank

import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { keptBuild } from "../../../harness/run/build-cache.ts";
import { capacity } from "../../lock/src/index.ts";
import type { Told } from "../src/acts-gain.ts";
import { boardsOf, gainOf, sure } from "../src/acts-gain.ts";
import { page } from "../src/acts-page.ts";
import { withActs } from "../src/acts-read.ts";
import { mendBuild } from "../src/kit-mend.ts";
import { readRows } from "../src/kit-row.ts";
import { seedsOf } from "../src/seeds.ts";
import { strongestOf } from "../src/strongest.ts";
import type { ActsFight, ActsThing } from "./acts-fights.ts";
import { BLANK, layFights } from "./acts-fights.ts";
import type { CaseSeen, FightJob, Usual } from "./pairs-play.ts";
import { Pool } from "./pairs-pool.ts";
import type { Unit } from "./pairs-worker.ts";

const YARD = resolve(import.meta.dirname, "../../..");
class Say extends Error {}

const TAKES = ["game", "commit", "dir", "best", "simple", "runs", "simple-runs", "from", "boards", "only", "workers", "read", "watch", "thing", "with"];
type Args = Readonly<Record<string, string>>;

function argsOf(argv: readonly string[]): Args {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i]!.replace(/^--/, "");
    if (name === "help") out[name] = "yes";
    else if (TAKES.includes(name) && argv[i]!.startsWith("--") && argv[i + 1] !== undefined) out[name] = argv[++i]!;
    else throw new Say(`unknown flag or no value: ${argv[i]}`);
  }
  return out;
}
const count = (a: Args, k: string, otherwise: number): number => {
  const v = a[k];
  if (v === undefined) return otherwise;
  if (!/^\d+$/.test(v)) throw new Say(`--${k} needs a whole number, not ${v}`);
  return Number(v);
};

/** What a folder is about, and what its page needs beside the rows. */
type Head = { readonly v: 1; readonly row: "head"; readonly game: string; readonly title: string; readonly commit: string };
type Row =
  | Head
  | { readonly v: 1; readonly row: "things"; readonly things: readonly ActsThing[]; readonly cases: readonly CaseSeen[]; readonly usual: readonly Usual[] }
  | { readonly v: 1; readonly row: "fight"; readonly key: string; readonly board: number; readonly fight: ActsFight }
  | { readonly v: 1; readonly row: "time"; readonly what: string; readonly seconds: number };

const rowsOf = (file: string): Row[] =>
  existsSync(file)
    ? readFileSync(file, "utf8").split("\n").flatMap((l) => {
        try {
          return l === "" ? [] : [JSON.parse(l) as Row];
        } catch {
          return [];
        }
      })
    : [];
const runsIn = (file: string) => (existsSync(file) ? withActs(readRows(readFileSync(file, "utf8"))) : []);

// ---- whole runs -----------------------------------------------------------------------------------------------------

function playRuns(a: Args, o: { readonly player: string; readonly out: string; readonly runs: number }): Promise<void> {
  const args = ["packages/sim/bin/play-build.ts", "--acts", "--game", a["game"]!, "--commit", a["commit"]!, "--player", o.player, "--seeds", "dev", "--from", String(count(a, "from", 0)), "--runs", String(o.runs), "--workers", String(count(a, "workers", capacity())), "--out", o.out];
  return new Promise((done, failed) => {
    const child = spawn(process.execPath, args, { cwd: YARD, stdio: ["ignore", "inherit", "inherit"] });
    child.on("error", failed);
    child.on("exit", (code) => (code === 0 || code === 1 ? done() : failed(new Error(`the runs of ${o.player} ended with ${code}`))));
  });
}

// ---- fights with a thing and with a blank ----------------------------------------------------------------------------

/** Usual decks are from so many runs. */
const USUAL_RUNS = 6;
const USUAL_SEEDS = seedsOf("dev", USUAL_RUNS, 0);
const BEST = 20;
const MIDDLING = 5;
const PAIRED = 8;

class Fights {
  private readonly file: string;
  private readonly pool: Pool;
  private readonly known = new Map<string, ActsFight>();
  things: readonly ActsThing[] = [];
  cases: readonly CaseSeen[] = [];
  usual: readonly Usual[] = [];

  private constructor(file: string, pool: Pool) {
    this.file = file;
    this.pool = pool;
    for (const r of rowsOf(file)) {
      if (r.row === "fight") this.known.set(`${r.key} ${r.board}`, r.fight);
      if (r.row === "things") Object.assign(this, { things: r.things, cases: r.cases, usual: r.usual });
    }
  }

  static async of(a: Args, file: string): Promise<Fights> {
    const kept = keptBuild({ repo: dirname(YARD), commit: a["commit"]!, yard: YARD });
    if ("why" in kept) throw new Say(kept.why);
    mendBuild(kept.yard);
    const game = a["game"]!;
    const manifest = [kept.yard, YARD].map((y) => join(y, "games", game, "game.json")).find(existsSync);
    if (manifest === undefined) throw new Say(`the build has no game '${game}'`);
    const { pack, title } = JSON.parse(readFileSync(manifest, "utf8")) as { readonly pack: { readonly module: string; readonly export: string }; readonly title: string };
    if (rowsOf(file).length === 0) appendFileSync(file, `${JSON.stringify({ v: 1, row: "head", game, title, commit: kept.commit } satisfies Head)}\n`);
    const table = join("games", game, "players/run-policy.json");
    const quick = ["--game", game, "--bot", "greedy"];
    const flags = [...(existsSync(join(kept.yard, table)) ? [[...quick, "--policy", table]] : []), [...quick, "--policy", "prior"], quick];
    const f = new Fights(file, new Pool({ yard: kept.yard, dir: layFights(kept.yard), pack, flags, workers: count(a, "workers", capacity()) }));
    const cases = await f.pool.open();
    if (f.usual.length === 0) {
      const usual = await f.pool.usualRuns(USUAL_SEEDS);
      const things = (await f.pool.things(usual)) as readonly ActsThing[];
      Object.assign(f, { usual, things, cases });
      f.write({ v: 1, row: "things", things, cases, usual });
    } else await f.pool.things(f.usual);
    return f;
  }

  private write(r: Row): void {
    appendFileSync(this.file, `${JSON.stringify(r)}\n`);
  }

  /** The fights of `keys` (each a thing, or several with " + " between them) on boards `from` to `to`, those not played yet. */
  async play(keys: readonly string[], from: number, to: number): Promise<void> {
    const boards = boardsOf(this.usual, this.cases, to);
    const acts = new Map(this.things.map((t) => [t.key, t.act]));
    const units: { readonly key: string; readonly board: number; readonly unit: Unit }[] = [];
    for (let board = from; board < to; board++)
      for (const key of keys) {
        const on = boards[board]!;
        const things = partsOf(key);
        // Nothing is tried before the act it can first be had in.
        if (this.known.has(`${key} ${board}`) || things.some((k) => (acts.get(k) ?? 1) > on.act)) continue;
        const job: FightJob = { things, board: on, who: "quick" };
        units.push({ key, board, unit: { pair: [], jobs: [job] } });
      }
    await this.pool.play(units.map((u) => u.unit), (i, fights) => {
      const { key, board } = units[i]!;
      const fight = fights[0] as unknown as ActsFight;
      this.known.set(`${key} ${board}`, fight);
      this.write({ v: 1, row: "fight", key, board, fight });
    });
  }

  async watch(key: string, boards: readonly number[]): Promise<void> {
    const all = boardsOf(this.usual, this.cases, Math.max(...boards) + 1);
    for (const n of boards)
      await this.pool.play([{ pair: [], jobs: [key, blankFor(key)].map((k): FightJob => ({ things: partsOf(k), board: all[n]!, who: "quick", watch: true })) }], (_, fights) => {
        (fights as unknown as ActsFight[]).forEach((f, i) => console.log(told(i === 0 ? key : "the blank", all[n]!.case, f)));
      });
  }

  close(): void {
    this.pool.close();
  }
}

const partsOf = (key: string): string[] => (key === NOTHING ? [] : key.split(" + "));
const NOTHING = "nothing";
/** What stands in a thing's place: a blank card for each card of it, and nothing for a relic, which takes no place in a deck. */
export const blankFor = (key: string): string => partsOf(key).flatMap((k) => (k.startsWith("card:") ? [BLANK] : [])).join(" + ") || NOTHING;

function told(who: string, at: string, f: ActsFight): string {
  if (f.end === "bad") return `\n${who} at ${at}: cannot be fought (${f.why ?? "the game does not say why"})`;
  const turns = (f.rows ?? []).map((t) => `  ${t.turn}. ${t.did.join(", ") || "nothing"} | foes meant ${t.foes.meant}, did ${t.foes.did}, dead ${t.foes.denied.dead}, held ${t.foes.denied.held}, came to nothing ${t.foes.denied.other}${t.by === undefined ? "" : ` | ${Object.entries(t.by).map(([k, d]) => `${k} ${Object.entries(d).map(([w, n]) => `${w} ${n}`).join(" ")}`).join("; ")}`}`);
  return [`\n${who} at ${at}: ${f.end} on turn ${f.turns}, ${f.lost} health lost, foes acted ${f.foes.did} times of ${f.foes.meant}`, ...turns].join("\n");
}

/** Every thing (or pair) a file holds fights of, against its blank on the same boards. */
function gains(rows: readonly Row[], names: ReadonlyMap<string, ActsThing>): Told[] {
  const by = new Map<string, Map<number, ActsFight>>();
  for (const r of rows) if (r.row === "fight") (by.get(r.key) ?? by.set(r.key, new Map()).get(r.key)!).set(r.board, r.fight);
  return [...by].flatMap(([key, fights]) => {
    if (key === NOTHING || partsOf(key).every((k) => k === BLANK)) return [];
    const blank = by.get(blankFor(key));
    const pairs = [...fights].flatMap(([n, thing]) => {
      const b = blank?.get(n);
      return b === undefined ? [] : [{ thing, blank: b }];
    });
    const parts = partsOf(key).map((k) => names.get(k)!);
    return pairs.length === 0 || parts.includes(undefined as never) ? [] : [{ thing: { ...parts[0]!, key, name: parts.map((p) => p.name).join(" + ") }, gain: gainOf(pairs) }];
  }).sort((x, y) => sure(y.gain) - sure(x.gain));
}

const namesIn = (rows: readonly Row[]): ReadonlyMap<string, ActsThing> => new Map(rows.flatMap((r) => (r.row === "things" ? r.things.map((t) => [t.key, t] as const) : [])));

async function playFights(a: Args, file: string): Promise<void> {
  const boards = count(a, "boards", 48);
  const f = await Fights.of(a, file);
  try {
    const { things } = f;
    const say = (what: string): void => console.error(`${new Date().toISOString().slice(11, 19)} ${what}`);
    say(`${things.length} things, ${f.usual.length} usual decks`);
    const list = (): string[] => gains(rowsOf(file), namesIn(rowsOf(file))).flatMap((t) => (t.thing.key.includes(" + ") ? [] : [t.thing.key]));
    await f.play([BLANK, NOTHING, ...things.map((t) => t.key)], 0, Math.ceil(boards / 2));
    const first = list();
    const middling = first.slice(Math.floor(first.length / 2)).slice(0, MIDDLING);
    say("each thing once round; the better third again");
    await f.play([BLANK, NOTHING, ...first.slice(0, Math.max(BEST, Math.ceil(first.length / 3))), ...middling], Math.ceil(boards / 2), boards);
    const again = [...new Set([...list().slice(0, BEST), ...middling])];
    say(`the best ${BEST} once more`);
    await f.play([BLANK, NOTHING, ...again], boards, 3 * boards);
    const best = gains(rowsOf(file), namesIn(rowsOf(file))).filter((t) => again.includes(t.thing.key) && !t.thing.key.includes(" + ")).slice(0, PAIRED).map((t) => t.thing.key);
    const pairs = best.flatMap((x, i) => best.slice(i + 1).map((y) => `${x} + ${y}`));
    const blanks = [...new Set(pairs.map(blankFor))].filter((k) => k !== BLANK && k !== NOTHING);
    say(`the best two by two: ${pairs.length}`);
    await f.play([...blanks, ...pairs], 0, boards);
    say("the fights are played");
  } finally {
    f.close();
  }
}

// ---- the command ----------------------------------------------------------------------------------------------------

function read(dir: string): string {
  const rows = rowsOf(join(dir, "fights.jsonl"));
  const head = rows.find((r) => r.row === "head");
  const [best, simple] = [runsIn(join(dir, "best.jsonl")), runsIn(join(dir, "simple.jsonl"))];
  const at = best[0] ?? simple[0];
  if (at === undefined && head === undefined) throw new Say(`${dir} holds nothing yet`);
  const names = namesIn(rows);
  const seconds = rows.flatMap((r) => (r.row === "time" ? [r] : []));
  return page({ title: head?.title ?? at!.game, commit: head?.commit ?? at!.commit, best, simple, names, gains: gains(rows, names), seconds: seconds.reduce((s, r) => s + r.seconds, 0) });
}

async function run(a: Args): Promise<void> {
  if (a["game"] === undefined || a["commit"] === undefined || a["dir"] === undefined) throw new Say("--game, --commit and --dir are needed; the flags are listed at the top of packages/sim/bin/acts.ts");
  const dir = resolve(a["dir"]);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "fights.jsonl");
  const time = async (what: string, body: () => Promise<void>): Promise<void> => {
    const from = performance.now();
    await body();
    const seconds = Math.round((performance.now() - from) / 1000);
    appendFileSync(file, `${JSON.stringify({ v: 1, row: "time", what, seconds } satisfies Row)}\n`);
    console.error(`${what}: ${seconds} s`);
    writeFileSync(join(dir, "page.md"), read(dir));
  };
  if (a["only"] !== "fights") {
    await time("the simple player's runs", () => playRuns(a, { player: a["simple"] ?? "blind", out: join(dir, "simple.jsonl"), runs: count(a, "simple-runs", 24) }));
    await time("the strongest player's runs", () => playRuns(a, { player: a["best"] ?? strongestOf(YARD, a["game"]!)?.player ?? "strongest", out: join(dir, "best.jsonl"), runs: count(a, "runs", 24) }));
  }
  if (a["only"] !== "runs") await time("fights with each thing and with a blank", () => playFights(a, file));
  console.log(readFileSync(join(dir, "page.md"), "utf8"));
}

async function watch(a: Args): Promise<void> {
  const dir = resolve(a["watch"]!);
  const file = join(dir, "fights.jsonl");
  const head = rowsOf(file).find((r) => r.row === "head");
  if (head === undefined || a["thing"] === undefined) throw new Say("--watch needs a folder with fights in it, and --thing KEY");
  const f = await Fights.of({ ...a, game: head.game, commit: head.commit, workers: "1" }, file);
  try {
    const from = count(a, "from", 0);
    await f.watch([a["thing"], ...(a["with"] === undefined ? [] : [a["with"]])].join(" + "), Array.from({ length: count(a, "boards", 3) }, (_, i) => from + i));
  } finally {
    f.close();
  }
}

try {
  const a = argsOf(process.argv.slice(2));
  if (a["help"] !== undefined) console.log(readFileSync(import.meta.filename, "utf8").split("\n\nimport ")[0]!.replace(/^\/\/ ?/gm, ""));
  else if (a["read"] !== undefined) {
    const text = read(resolve(a["read"]));
    writeFileSync(join(resolve(a["read"]), "page.md"), text);
    console.log(text);
  } else if (a["watch"] !== undefined) await watch(a);
  else await run(a);
} catch (e) {
  if (!(e instanceof Say)) throw e;
  console.error(e.message);
  process.exitCode = 1;
}
