// pnpm sim:asks: what a game's fights ask of the player and what they pay (src/fight-asks.ts, src/fight-pay.ts; BRIEF
// 5.24). The harness's fight checks read the same measures (harness/checks/fights/); this prints them for a game, a
// player and a set of boards.
//
//   pnpm sim:asks --game delve --bot t2 --policy prior --runs 24 --seeds confirm --workers 2
//   pnpm sim:asks --game delve --boards people.json --careless "--bot random" --shuffles 3 --out asks.json
//
// The boards are every fight the player's runs on Hard met (--runs, --seeds, --from), plus any in --boards (a case
// bench's file, `pnpm sim:cases --harvest`, all tiers). Each is played again on --shuffles shuffles: the elite and boss
// fights to their end by the player and by the careless one (--careless, sim flags; default random play), every fight to
// its first enemy turn by the player, and each card dealt in a fight's opening hands alone against that turn (the answer
// probe, --probe-shuffles). Printed: each fight's pay against its act's plain fights; each boss and elite fight's quiet
// share by both players and its row change; each fight's first turn against --health of the hero's health (default
// 0.1), and each act's.

import { readFileSync, writeFileSync } from "node:fs";
import type { CaseTier } from "@yard/core";
import type { CaseBoard } from "../src/index.ts";
import type { AnswerProbe, AskFight } from "../src/index.ts";
import { chunk, flatness, fightPays, firstTurns, foeReadings, loadGame, parseFlags, payGap, runJobs, seedsOf, seen, splitFlags } from "../src/index.ts";

const argv = process.argv.slice(2);
let careless = "--bot random";
let shuffles = 3;
let probeShuffles = 3;
let health = 0.1;
let out: string | null = null;
const files: string[] = [];
const shared: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]!;
  if (a === "--careless") careless = argv[++i]!;
  else if (a === "--shuffles") shuffles = Math.max(1, Number(argv[++i]));
  else if (a === "--probe-shuffles") probeShuffles = Math.max(1, Number(argv[++i]));
  else if (a === "--health") health = Number(argv[++i]);
  else if (a === "--boards") files.push(argv[++i]!);
  else if (a === "--out") out = argv[++i]!;
  else shared.push(a);
}
const base = parseFlags([...shared, "--hard"]);
const loose = parseFlags([...splitFlags(careless), ...shared.filter((x, i, xs) => x === "--game" || xs[i - 1] === "--game"), "--hard"]);
const game = await loadGame(base.game);
const workers = Math.max(1, base.workers);
const tier = (b: CaseBoard): CaseTier | undefined => game.content.cases[b.caseId as never]?.tier;
const name = (id: string): string => game.content.cases[id as never]?.name ?? id;
const pct = (x: number | null): string => (x === null ? "-" : `${Math.round(x * 100)}%`);

// ---- the pay, by the content alone ---------------------------------------------------------------------------------
const pays = fightPays(game);
console.log(`== pay by fight (seen: what a player meets on the reward screen or spends)`);
for (const p of pays.filter((x) => x.tier !== "normal")) {
  const plain = pays.filter((x) => x.tier === "normal" && x.act === p.act);
  const short = plain.map((x) => payGap(p.pay, x)).filter((g) => g.more.length === 0 || g.less.length > 0).length;
  const s = Object.entries(seen(p.pay)).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(", ") || "nothing seen";
  console.log(`   act ${p.act} ${p.tier.padEnd(5)} ${name(p.case).padEnd(32)} ${s}; rares ${p.pay.rares}; out-pays ${plain.length - short} of ${plain.length} plain`);
}

// ---- the boards ----------------------------------------------------------------------------------------------------
const seeds = seedsOf(base.pool, base.runs, base.from);
const harvest = chunk(seeds, 4).map((s) => ({ game: base.game, spec: base.spec, seeds: s, difficulty: base.difficulty, overrides: base.overrides, tiers: ["normal", "elite", "boss"] as const }));
const boards: CaseBoard[] = (await runJobs("caseHarvest", harvest as never, workers)).flatMap((r) => (r ?? []) as CaseBoard[]);
const fromRuns = boards.length;
for (const f of files) boards.push(...(JSON.parse(readFileSync(f, "utf8")) as CaseBoard[]));
console.log(`\n== ${fromRuns} boards from ${seeds.length} runs on Hard, ${boards.length - fromRuns} from ${files.length} files`);

const play = async (spec: typeof base.spec, bs: readonly CaseBoard[], stopAfter?: number): Promise<AskFight[]> =>
  (await runJobs("asks", chunk(bs, 6).map((b) => ({ game: base.game, spec, difficulty: base.difficulty, overrides: base.overrides, boards: b, samples: shuffles, ...(stopAfter === undefined ? {} : { stopAfter }) })) as never, workers)).flatMap((r) => (r ?? []) as AskFight[]);

// ---- foe turns -----------------------------------------------------------------------------------------------------
const hard = boards.filter((b) => tier(b) === "elite" || tier(b) === "boss");
const strongFights = await play(base.spec, hard);
const looseFights = await play(loose.spec, hard);
const looseBy = new Map(foeReadings(looseFights).map((r) => [r.case, r]));
console.log(`\n== boss and elite fights: the share of foe turns that ask nothing (player, careless), and the row change`);
for (const r of foeReadings(strongFights).sort((a, b) => a.act - b.act)) {
  const fl = flatness(strongFights.filter((f) => f.case === r.case));
  console.log(`   act ${r.act} ${r.tier.padEnd(5)} ${name(r.case).padEnd(32)} quiet ${pct(r.quiet).padStart(4)} / ${pct(looseBy.get(r.case)?.quiet ?? null).padStart(4)} of ${r.foeTurns} turns in ${r.fights} fights; row change ${fl === null ? "-" : `${fl.change} (spread ${fl.spread})${fl.flat ? " flat" : ""}`}`);
}

// ---- the first turn ------------------------------------------------------------------------------------------------
const first = await play(base.spec, boards, 1);
const dealt = new Map<string, Map<string, { card: string; tier: number }>>();
for (const f of first) {
  const d = dealt.get(f.case) ?? new Map<string, { card: string; tier: number }>();
  for (const c of f.hand) d.set(`${c.card}@${c.tier}`, c);
  dealt.set(f.case, d);
}
const probeJobs = chunk([...dealt].map(([c, d]) => ({ board: boards.find((b) => b.caseId === c)!, cards: [...d.values()] })), 2).map((fs) => ({ game: base.game, spec: base.spec, difficulty: base.difficulty, overrides: base.overrides, fights: fs, samples: probeShuffles }));
const probes = (await runJobs("answers", probeJobs as never, workers)).flatMap((r) => (r ?? []) as AnswerProbe[]);
const rows = firstTurns(first, probes, health);
console.log(`\n== the first turn: foes hit, hands with no answer, what the first enemy turn costs (no answer / one), hands with no answer losing ${pct(health)} or more`);
for (const a of [...new Set(rows.map((r) => r.act))]) {
  const rs = rows.filter((r) => r.act === a);
  const n = rs.reduce((s, r) => s + r.hands, 0);
  const sum = (k: "hit" | "bare" | "unlucky") => rs.reduce((s, r) => s + r[k], 0);
  console.log(`   act ${a}: ${n} hands, hit ${pct(sum("hit") / n)}, no answer ${pct(sum("bare") / n)}, unlucky ${pct(sum("unlucky") / n)}`);
  for (const r of rs) console.log(`      ${r.tier.padEnd(6)} ${name(r.case).padEnd(32)} ${String(r.hands).padStart(4)} hands  hit ${pct(r.hit / r.hands).padStart(4)}  no answer ${pct(r.bare / r.hands).padStart(4)}  cost ${pct(r.costBare)} / ${pct(r.costAnswered)}  unlucky ${pct(r.unlucky / r.hands)}`);
}
if (out !== null) {
  writeFileSync(out, JSON.stringify({ pays, hard: { strong: strongFights, careless: looseFights }, first, probes }));
  console.log(`\nJSON: ${out}`);
}
