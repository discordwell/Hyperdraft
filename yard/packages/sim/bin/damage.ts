// pnpm sim:damage: the damage census (src/damage-census.ts, tune-damage-census 2026-12-06). What a build deals turn by
// turn, how it scales (Grit and Bleeding by turns 3 and 6, the share Bleeding and Exposed add), how fast it kills each
// elite and boss form, and whether it can pass a case by fighting.
//
//   pnpm sim:damage runs --skill expert --hard --runs 300 --out runs.json
//       Whole runs with the census: survival, act damage, days off, elites, what Study upgraded, Spit on Your Hands
//       played and spent, reward variety, the fight table by tier and case, and the builds the runs left (kept in the JSON).
//       --values FILE (a card's value by id, as JSON) adds the luck table: the runs split by the first three rewards.
//   pnpm sim:damage ab A.json B.json
//       Two `runs --out` files on the same seeds (an override arm against its base), paired by seed: survival, act
//       damage, and per tier HP lost, turns, the best turn, damage a turn and the turn the largest enemy fell.
//       Reward variety is reported separately for each arm on the shared seeds.
//   pnpm sim:damage luck runs.json --arms card-arms.json   (or --values FILE)
//       The luck table of a `runs --out` file: its runs split into quartiles by their first three rewards, each card
//       valued by its forced in-and-out arms (bin/card-arms.ts, the HP the act ends on taken against never taken).
//   pnpm sim:damage fight --builds runs.json --cases elite,boss --hard --samples 2 --out fight.json
//       Plays the builds the runs left (won runs only; --max N of them, evenly) into named cases or tiers (normal,
//       elite, boss; ids too) from a fresh state at --hp (default 70) on --day (default 11) with the late-act flags.
//       --only (the default; --cracking turns it off) makes every symbol step ask 99, so a case is won only by
//       fighting and an elite or boss fight stops when its largest enemy falls. --starter plays the starter deck.
//
// Other flags are sim:runs's (src/cli.ts): --skill, --prefer, --upgrade-first, --tuning, --content, --seeds, --from.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { CaseId } from "@yard/core";
import type { Build, BuildFight, CardArmsFile, CensusRun } from "../src/index.ts";
import { abLines, byBuildLines, chunk, describeSpec, fightTableLines, inOutValues, loadGame, luckLines, parseFlags, runJobs, runLines, seedsOf } from "../src/index.ts";
import { rewardLines } from "../src/reward-variety.ts";

const [mode, ...argv] = process.argv.slice(2);
if (mode === "ab") {
  // Two `runs --out` files on the same seeds, paired by seed.
  const read = (p: string): CensusRun[] => (JSON.parse(readFileSync(resolve(p), "utf8")) as { runs: CensusRun[] }).runs;
  const a = read(argv[0]!);
  const b = read(argv[1]!);
  for (const l of [...abLines(a, b), ...rewardLines(a, b)]) console.log(l);
  process.exit(0);
}
if (mode === "luck") {
  const runs = (JSON.parse(readFileSync(resolve(argv[0]!), "utf8")) as { runs: CensusRun[] }).runs;
  const flag = (f: string): string | null => {
    const i = argv.indexOf(f);
    return i < 0 ? null : argv[i + 1]!;
  };
  const arms = flag("--arms");
  const valuesPath = flag("--values");
  if (arms === null && valuesPath === null) throw new Error("usage: damage.ts luck RUNS.json --arms ARMS.json | --values FILE");
  const values = arms !== null ? inOutValues(JSON.parse(readFileSync(resolve(arms), "utf8")) as CardArmsFile) : (JSON.parse(readFileSync(resolve(valuesPath!), "utf8")) as Record<string, number>);
  for (const l of luckLines(runs, values)) console.log(l);
  process.exit(0);
}
if (mode !== "runs" && mode !== "fight") throw new Error("usage: damage.ts runs|fight|ab|luck [flags]");
let buildsFile: string | null = null;
let valuesFile: string | null = null;
let cases: string[] = ["elite", "boss"];
let samples = 2;
let hp = 70;
let day = 11;
let only = true;
let starter = false;
let max = Number.POSITIVE_INFINITY;
let turnCap = 30;
const shared: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]!;
  if (a === "--builds") buildsFile = argv[++i]!;
  else if (a === "--values") valuesFile = argv[++i]!;
  else if (a === "--cases") cases = argv[++i]!.split(",").filter((x) => x.length > 0);
  else if (a === "--samples") samples = Math.max(1, Number(argv[++i]));
  else if (a === "--hp") hp = Math.max(1, Number(argv[++i]));
  else if (a === "--day") day = Math.max(1, Number(argv[++i]));
  else if (a === "--cracking") only = false;
  else if (a === "--starter") starter = true;
  else if (a === "--max") max = Math.max(1, Number(argv[++i]));
  else if (a === "--turn-cap") turnCap = Math.max(1, Number(argv[++i]));
  else shared.push(a);
}
const flags = parseFlags(shared);
let done = 0;
const progress = (n: number) => (): void => {
  process.stderr.write(`\r${++done}/${n} jobs`);
};
const write = (path: string | null, data: unknown): void => {
  if (path === null) return;
  const out = resolve(path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(data));
  console.log(`JSON: ${out}`);
};

if (mode === "runs") {
  const seeds = seedsOf(flags.pool, flags.runs, flags.from);
  const jobs = chunk(seeds, flags.taskSize).map((s) => ({ game: flags.game, spec: flags.spec, seeds: s, difficulty: flags.difficulty, overrides: flags.overrides }));
  const res = await runJobs("censusRuns", jobs, Math.max(1, flags.workers), progress(jobs.length));
  process.stderr.write("\n");
  const runs: CensusRun[] = res.flatMap((r) => r ?? []);
  console.log(`${describeSpec({ ...flags })} on ${flags.pool}[${flags.from}..${flags.from + seeds.length})`);
  for (const l of runLines(runs)) console.log(l);
  for (const l of rewardLines(runs)) console.log(l);
  console.log("");
  for (const l of fightTableLines(runs.flatMap((r) => r.fights))) console.log(l);
  if (valuesFile !== null) {
    console.log("");
    for (const l of luckLines(runs, JSON.parse(readFileSync(resolve(valuesFile), "utf8")) as Record<string, number>)) console.log(l);
  }
  write(flags.out, { flags: describeSpec({ ...flags }), seeds: `${flags.pool}[${flags.from}..${flags.from + seeds.length})`, runs });
  process.exit(0);
}

// Fight mode: the builds, the cases, the flags each case is met with.
// The game --game names (BUILD.md X1; the join, 2026-12-07: this command came from the retune after X1).
const content = (await loadGame(flags.game)).content;
const tiers = new Set(["normal", "elite", "boss"]);
const caseIds: string[] = cases.flatMap((c) =>
  tiers.has(c) ? Object.values(content.cases).filter((d) => d.tier === c && d.act === 1).map((d) => d.id as string) : [c],
);
// The Hard-only elite is met only on Hard (rule 132); every case is checked to exist.
for (const c of caseIds) if (content.cases[c as CaseId] === undefined) throw new Error(`no case ${c}`);
// Rule 185: day 5 sets word_out and day 9 ragman_paying, which bring the ordinary cases' later people.
// The first game's flags by their ids (a game without them sets nothing: they are kept only where the content has them).
const known = (ids: readonly string[]): string[] => ids.filter((f) => f in content.flags);
const late = known([...(day >= 5 ? ["word_out"] : []), ...(day >= 9 ? ["ragman_paying"] : [])]);
// A boss form is met with the flags that choose it (rule 107), as lint 8 reads it.
const caseFlags: Record<string, string[]> = { sorkins_vault: known(["sorkin_tickets"]), the_roofs: known(["sorkin_tickets", "ragman_warned"]) };

let builds: { id: number; build: Build }[];
if (starter) {
  // One build, played on --samples shuffles a case.
  const deck = [...content.starterDeck, ...(flags.difficulty === "hard" ? [content.hardJunk] : [])].map((card) => ({ card, upgraded: false }));
  builds = [{ id: 1, build: { deck, relics: [] } }];
} else {
  if (buildsFile === null) throw new Error("give --builds FILE (a `damage.ts runs --out` file) or --starter");
  const file = JSON.parse(readFileSync(resolve(buildsFile), "utf8")) as { runs: CensusRun[] };
  const won = file.runs.filter((r) => r.fightRun.result === "won");
  const n = Math.min(won.length, max);
  builds = Array.from({ length: n }, (_, i) => won[Math.floor((i * won.length) / n)]!).map((r) => ({ id: r.fightRun.seed, build: r.build }));
}
// A job a case and a few builds, so one build into many cases still spreads over the workers.
const jobs = chunk(builds, 4).flatMap((b) => caseIds.map((c) => ({
  game: flags.game, spec: flags.spec, difficulty: flags.difficulty, overrides: flags.overrides, builds: b, cases: [c], samples, hp, day,
  flags: late, caseFlags, only, turnCap,
})));
const res = await runJobs("fightBuilds", jobs, Math.max(1, flags.workers), progress(jobs.length));
process.stderr.write("\n");
const fights: BuildFight[] = res.flatMap((r) => r ?? []);
console.log(`${starter ? "the starter deck" : `${builds.length} builds from ${buildsFile}`} into ${caseIds.length} cases x ${samples} at ${hp} HP on day ${day}, ${only ? "fight only (no case can be cracked; elites and bosses stop at the kill)" : "cracking allowed"}; ${describeSpec({ ...flags })}`);
for (const l of fightTableLines(fights)) console.log(l);
write(flags.out, { flags: describeSpec({ ...flags }), cases: caseIds, hp, day, only, fights });
