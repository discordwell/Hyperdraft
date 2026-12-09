// Lab script (one-tuning, 2026-12-08): the same decks under each candidate dial, in the same fights on the same
// shuffles (the strategy lab, packages/discover), so a dial is read by what it does to a built deck: HP left, turns,
// damage a turn and the biggest turn, paired against extra loose as it is.
//
//   node notes/one-tuning-lab/lab-dials.ts --decks DECKS.json --dials xl,d1,d2 [--shuffles 4] [--hp 55]
//        [--pilot t2|greedy] [--workers 2] --out DIR
//
// DECKS.json: [{ "name", "act", "deck": ["jab", "jab+", ...], "relics": [...] }]; each deck plays act N's three elites
// and its boss. A dial is an export of games-export.ts.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DiskCache, Lab, Pool, estimate, paired } from "../../packages/discover/src/index.ts";
import type { Build, Est, FightOut, Gauntlet, Pilot, Slot } from "../../packages/discover/src/index.ts";

const argv = process.argv.slice(2);
const flag = (n: string, d?: string): string => {
  const i = argv.indexOf(n);
  if (i < 0) {
    if (d === undefined) throw new Error(`${n} is needed`);
    return d;
  }
  return argv[i + 1]!;
};
const decks = JSON.parse(readFileSync(flag("--decks"), "utf8")) as { name: string; act: number; deck: string[]; relics: string[] }[];
const dials = flag("--dials").split(",");
const shuffles = Number(flag("--shuffles", "4"));
const hp = Number(flag("--hp", "55"));
const pilotName = flag("--pilot", "t2");
const workers = Math.min(3, Number(flag("--workers", "2")));
const out = resolve(flag("--out"));
mkdirSync(out, { recursive: true });

const ELITES: Record<number, string[]> = {
  1: ["big_sals_back_office", "twelve_dollars_and_a_watch", "the_school_on_cable_street"],
  2: ["the_deacons_furnace", "pour_night", "bennys_envelope"],
  3: ["ashworths_mirrors", "the_athenaeum_choir", "every_death_in_harrow"],
};
const BOSS: Record<number, string> = { 1: "the_ledger_cage", 2: "sluice_gate_nine", 3: "the_spur" };
const pilot: Pilot = { bot: pilotName === "greedy" ? { bot: "greedy" } : { bot: "t2" }, rules: [] };
const pool = new Pool(workers, new DiskCache(join(out, "cache")), "dials");
const module = fileURLToPath(new URL("./games-export.ts", import.meta.url));

type Read = { value: number[]; dealt: number[]; turns: number[]; top: number[]; won: number[] };
function readOf(outs: FightOut[], g: Gauntlet): Read {
  return {
    value: outs.map((o) => (o.won ? o.hpLeft : -g.death)),
    dealt: outs.map((o) => o.dealt.reduce((a, b) => a + b, 0) / Math.max(1, o.turns)),
    turns: outs.map((o) => o.turns),
    top: outs.map((o) => Math.max(0, ...o.dealt)),
    won: outs.map((o) => (o.won ? 1 : 0)),
  };
}

const lines: string[] = [`# dials on decks: ${dials.join(", ")}; ${shuffles} shuffles a fight, HP ${hp}, pilot ${pilotName}`, ""];
const results: Record<string, Record<string, { mean: Record<string, number>; vsXl: Record<string, Est> | null }>> = {};
for (const d of decks) {
  const gauntlet: Gauntlet = { fights: [...ELITES[d.act]!, BOSS[d.act]!].map((c) => ({ case: c, difficulty: "hard" as const, hp })), shuffles, seedBase: 8_800_000 + d.act * 10_000, death: 28 };
  const build: Build = { deck: d.deck.map((c): Slot => [c.replace(/\+$/, ""), c.endsWith("+")]), relics: d.relics };
  const reads: Record<string, Read> = {};
  await Promise.all(
    dials.map(async (dial) => {
      const lab = new Lab(pool, { module, export: dial }, gauntlet, pilot);
      reads[dial] = readOf(await lab.outs(build), gauntlet);
    }),
  );
  lines.push(`## ${d.name} (act ${d.act}, ${d.deck.length} cards, ${d.relics.length} relics)`, "", "| dial | won | HP left | vs extra loose | turns | vs | damage a turn | vs | biggest turn | vs |", "|---|---|---|---|---|---|---|---|---|---|");
  results[d.name] = {};
  const base = reads[dials[0]!]!;
  for (const dial of dials) {
    const r = reads[dial]!;
    const m = (xs: number[]) => estimate(xs).mean;
    const f = (e: Est) => `${e.mean >= 0 ? "+" : ""}${e.mean.toFixed(1)} [${e.lo.toFixed(1)}, ${e.hi.toFixed(1)}]`;
    const vs = dial === dials[0] ? null : { value: paired(r.value, base.value), turns: paired(r.turns, base.turns), dealt: paired(r.dealt, base.dealt), top: paired(r.top, base.top) };
    results[d.name]![dial] = { mean: { won: m(r.won), value: m(r.value), turns: m(r.turns), dealt: m(r.dealt), top: m(r.top) }, vsXl: vs };
    lines.push(`| ${dial} | ${(100 * m(r.won)).toFixed(0)}% | ${m(r.value).toFixed(1)} | ${vs ? f(vs.value) : "-"} | ${m(r.turns).toFixed(2)} | ${vs ? f(vs.turns) : "-"} | ${m(r.dealt).toFixed(1)} | ${vs ? f(vs.dealt) : "-"} | ${m(r.top).toFixed(0)} | ${vs ? f(vs.top) : "-"} |`);
  }
  lines.push("");
  writeFileSync(join(out, "dials.md"), lines.join("\n") + "\n");
}
await pool.close();
writeFileSync(join(out, "dials.json"), JSON.stringify(results, null, 1));
process.stderr.write(`done -> ${out}\n`);
process.exit(0);
