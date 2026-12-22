// The newcomer's calibration (blind spot 5): a candidate bot read against the
// model players on the lines that decide Act 1. It plays the players' own
// seeds once per salt (so the cold opens, the seed's offers and the boss case
// match theirs, and the fallible and run-spread rolls differ), and the dev pool for
// volume, then prints each line with the players' mean and standard error and
// the candidate's z, and the candidate's draft read on the players' own card
// rewards (players.ts pickFit).
//
//   pnpm sim:calibrate --skill newcomer --salts 50 --dev 300 --workers 4
//   pnpm sim:calibrate --bot t2 --fallible 6 --policy newcomer --run-temp 4
//
// The flags are sim:runs's (src/cli.ts) plus --salts N (default 25),
// --dev N (dev[0..N), default 0) and --record PATH (default
// players/pilot-1.json, written by bin/players-record.ts, which holds the first
// game's players: another --game needs its own --record). Writes the
// profiles as JSON under out/.
//
// With --fit PATH it plays nothing and writes a run policy table fitted to
// the players' choices on their own screens: the draft (what a card does and
// taking one) from the face prior (--draft-prior, default policy/prior.json)
// on their card rewards, then the board (following, Rest, Study, the Fence)
// from the candidate's table on their board days, each a conditional logit at
// the candidate's --run-temp (default 4) with its ridge chosen by
// leave-one-run-out cross-validation (players.ts chooseRidge). The table
// keeps the candidate's other weights and play rates.
//
//   pnpm sim:calibrate --fit packages/sim/policy/newcomer.json --run-temp 4

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_GAME } from "@yard/core";
import { BOARD_FEATURES, DRAFT_FEATURES, boardRows, botOptions, chooseRidge, chunk, describeSpec, fitPicks, formatMatch, loadGame, loadTable, matchLines, namedEnemies, parseFlags, pickFit, pickRows, profileOf, runJobs, runOfRow, seedsOf, tableOf, takeRates } from "../src/index.ts";
import type { BotSpec, PickRow, PlayerRecord, PlayerRun, PolicyTable, RunWeights, Task } from "../src/index.ts";

const argv = process.argv.slice(2);
let salts = 25;
let devRuns = 0;
let recordPath: string | null = null;
let fitOut: string | null = null;
let draftPrior = "prior";
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--salts") salts = Number(argv[++i]);
  else if (argv[i] === "--dev") devRuns = Number(argv[++i]);
  else if (argv[i] === "--record") recordPath = resolve(argv[++i]!);
  else if (argv[i] === "--fit") fitOut = resolve(argv[++i]!);
  else if (argv[i] === "--draft-prior") draftPrior = argv[++i]!;
  else rest.push(argv[i]!);
}
const flags = parseFlags(rest);
// The default record holds the first game's model players; another game's are never read in place of its own.
if (recordPath === null && flags.gameId !== DEFAULT_GAME) throw new Error(`calibrate: players/pilot-1.json holds ${DEFAULT_GAME}'s players; give ${flags.gameId}'s with --record PATH`);
const record = JSON.parse(readFileSync(recordPath ?? fileURLToPath(new URL("../players/pilot-1.json", import.meta.url)), "utf8")) as PlayerRecord;
const players = record.runs.filter((r) => r.counted);
const seeds = [...new Set(players.map((r) => r.seed))].sort((a, b) => a - b);
const game = await loadGame(flags.game);

if (fitOut !== null) {
  const base = botOptions(flags.spec).run;
  const temp = flags.spec.spread?.temp ?? 4;
  const ridges = [100, 30, 10, 3, 1, 0.3, 0.1, 0.03, 0.01];
  const show = (what: string, rows: readonly PickRow[], unfitted: RunWeights, c: ReturnType<typeof chooseRidge>, fitted: RunWeights) => {
    const uniform = rows.reduce((a, r) => a - Math.log(r.xs.length), 0) / rows.length;
    console.log(`${what}: ${rows.length} choices; mean log-likelihood a choice, uniform ${uniform.toFixed(3)}, the prior ${pickFit(rows, unfitted, temp).logLik.toFixed(3)} (best option is the pick on ${(100 * pickFit(rows, unfitted, temp).agree).toFixed(0)}%).`);
    for (const r of c.readings) console.log(`  ridge ${String(r.ridge).padStart(5)}: held-out ${r.logLik.toFixed(3)} +- ${r.se.toFixed(3)}, best is the pick ${(100 * r.agree).toFixed(0)}%${r.ridge === c.ridge ? "  <- kept" : ""}`);
    const f = pickFit(rows, fitted, temp);
    console.log(`  fitted on all: ${f.logLik.toFixed(3)}, best is the pick ${(100 * f.agree).toFixed(0)}%`);
  };
  // The draft: what a card does, from the face prior, on the players' card rewards.
  const face = loadTable(draftPrior).weights;
  // Read face by face: the table written here has no deck reading (PolicyTable.readsDeck), whatever the candidate's has.
  const draftByRun = players.map((r) => pickRows(game, [r], { rates: base.rates }));
  const draftPrior0: RunWeights = { ...base.weights, ...Object.fromEntries(DRAFT_FEATURES.map((k) => [k, face[k] ?? 0])) };
  const dc = chooseRidge(draftByRun, draftPrior0, temp, DRAFT_FEATURES, ridges);
  const draftW = fitPicks(draftByRun.flat(), draftPrior0, temp, dc.ridge, DRAFT_FEATURES);
  show("card rewards", draftByRun.flat(), draftPrior0, dc, draftW);
  // The board, from the candidate's table, read with the fitted draft (Study's and the Fence's worth use the card weights).
  const withDraft = { weights: draftW, rates: base.rates };
  const boardByRun = players.map((r) => boardRows(game, [r], withDraft));
  const bc = chooseRidge(boardByRun, draftW, temp, BOARD_FEATURES, ridges);
  const weights = fitPicks(boardByRun.flat(), draftW, temp, bc.ridge, BOARD_FEATURES);
  show("board days", boardByRun.flat(), draftW, bc, weights);
  const round = (w: RunWeights) => Object.fromEntries(Object.entries(w).map(([k, v]) => [k, Math.round(v * 10000) / 10000]));
  const table: PolicyTable = {
    version: 1,
    about: {
      made: new Date().toISOString().slice(0, 10),
      by: "pnpm sim:calibrate --fit",
      what: `the model players' choices on their own screens (${record.batch}, ${players.length} counted runs, build ${record.build ?? "?"}): card weights from the face prior (${draftPrior}) and board weights from ${flags.spec.policy ?? "run-policy"}, each a conditional logit at temperature ${temp} with its ridge by leave-one-run-out cross-validation; other weights and the play rates from ${flags.spec.policy ?? "run-policy"}`,
      temp,
      draft: { n: draftByRun.flat().length, ridge: dc.ridge, readings: dc.readings },
      board: { n: boardByRun.flat().length, ridge: bc.ridge, readings: bc.readings },
    },
    weights: round(weights),
    rates: base.rates,
  };
  writeFileSync(fitOut, JSON.stringify(table, null, 1) + "\n");
  console.log(`wrote ${fitOut}`);
  process.exit(0);
}

/** The spec with every keyed roll salted by `salt`. */
const salted = (s: BotSpec, salt: number): BotSpec => ({ ...s, ...(s.fallible === undefined ? {} : { fallible: { ...s.fallible, salt } }), ...(s.spread === undefined ? {} : { spread: { ...s.spread, salt } }), ...(s.habits === "full" ? { habitsSalt: salt } : {}) });
const task = (spec: BotSpec, list: readonly number[]): Task => ({ game: flags.game, spec, seeds: list, difficulty: flags.difficulty, overrides: flags.overrides });
const own: Task[] = Array.from({ length: salts }, (_, salt) => task(salted(flags.spec, salt), seeds));
const dev: Task[] = devRuns === 0 ? [] : chunk(seedsOf("dev", devRuns, 0), Math.min(flags.taskSize, 25)).map((s) => task(flags.spec, s));

const t0 = performance.now();
let done = 0;
const results = await runJobs("fightLog", [...own, ...dev], flags.workers, () => {
  done++;
  process.stderr.write(`\r${done}/${own.length + dev.length} tasks`);
});
process.stderr.write("\n");
const rowsOf = (from: number, to: number): PlayerRun[] => results.slice(from, to).flatMap((r, i) => (r?.rows ?? []).map((row) => runOfRow(row, `salt ${from + i}`)));
const candOwn = rowsOf(0, own.length);
const candDev = rowsOf(own.length, own.length + dev.length);

const named = namedEnemies(game);
const pp = profileOf(players, named);
const cp = profileOf(candOwn, named);
const dp = candDev.length === 0 ? null : profileOf(candDev, named);
const label = describeSpec({ ...flags, skill: flags.skill });
const lines = matchLines(pp, cp, dp);
console.log(`Players: ${players.length} counted runs of ${record.batch} (build ${record.build ?? "?"}) on seeds ${seeds.join(", ")}.`);
console.log(`Candidate: ${label}; ${candOwn.length} runs on the players' seeds (${salts} salts)${dp === null ? "" : `, ${candDev.length} on dev[0..${devRuns})`}.\n`);
console.log(formatMatch(lines, "candidate"));
const decisive = lines.filter((l) => /^(won|HP lost|turns|Study|Rest|Fence|fights a run)/.test(l.name) && Number.isFinite(l.z));
console.log(`\nSum of z squared over the ${decisive.length} survival, HP, turn and off-duty lines: ${decisive.reduce((a, l) => a + l.z ** 2, 0).toFixed(1)}`);
console.log(`Deaths: players ${JSON.stringify(pp.deaths)}; candidate ${JSON.stringify(cp.deaths)} of ${cp.runs}${dp === null ? "" : `; dev ${JSON.stringify(dp.deaths)} of ${dp.runs}`}`);

// The draft, read on the players' own card rewards.
const policy = botOptions(flags.spec).run;
const rows = pickRows(game, players, policy);
const temp = flags.spec.spread?.temp ?? null;
const fit = pickFit(rows, policy.weights, temp ?? 4);
console.log(`\nDraft on the players' ${fit.n} card rewards: the policy's best is their pick on ${(100 * fit.agree).toFixed(1)}%; mean log-likelihood ${fit.logLik.toFixed(3)} at temperature ${temp ?? "4 (no run spread set)"} (uniform ${(rows.reduce((a, r) => a - Math.log(r.xs.length), 0) / rows.length).toFixed(3)}).`);

// Take rates of the cards the players were offered most, theirs against the candidate's.
const pr = takeRates(players);
const cr = takeRates([...candOwn, ...candDev]);
const shown = [...pr].filter(([, s]) => s.offered >= 4).sort((a, b) => b[1].offered - a[1].offered);
const name = (id: string) => game.content.cards[id as keyof typeof game.content.cards]?.name ?? id;
console.log("\n| card | players taken/offered | candidate taken/offered |\n|---|---|---|");
for (const [id, s] of shown) {
  const c = cr.get(id);
  console.log(`| ${name(id)} | ${s.taken}/${s.offered} (${((100 * s.taken) / s.offered).toFixed(0)}%) | ${c === undefined ? "-" : `${c.taken}/${c.offered} (${((100 * c.taken) / Math.max(1, c.offered)).toFixed(0)}%)`} |`);
}

const wall = (performance.now() - t0) / 1000;
console.log(`\nwall ${wall.toFixed(1)} s on ${flags.workers} threads; ${((wall * flags.workers) / Math.max(1, candOwn.length + candDev.length)).toFixed(2)} s per run per thread`);
const out = flags.out !== null ? resolve(flags.out) : fileURLToPath(new URL(`../out/calibrate-${Date.now()}.json`, import.meta.url));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ candidate: label, salts, dev: devRuns, players: pp, own: cp, devProfile: dp, lines, draft: fit, table: tableOf(flags.spec).about, candOwn, candDev }));
console.log(`JSON: ${out}`);
