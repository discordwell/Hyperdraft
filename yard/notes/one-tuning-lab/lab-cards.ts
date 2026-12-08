// Lab script (one-tuning, 2026-12-08): each reward card's marginal value, added to real decks at the point it is
// offered, with the strategy lab (packages/discover: the same fights and shuffles for every arm, paired).
//
//   node notes/one-tuning-lab/lab-cards.ts --runs RUNS.json --act N [--shells 3] [--shuffles 4] [--hp 55]
//        [--cards all|id,id] [--faces base|up|both] [--relics id,id] [--dial xl] [--workers 3] --out DIR
//
// Shells: the decks (and relics) the expert's runs (lab-runs.ts on extra loose) held as they started act N's first
// elite, the `--shells` nearest the median deck size, one a build where it can. Fights: act N's three elites and its
// boss, at `--hp`, `--shuffles` shuffles each. Arms: each shell, and each shell with one card added (its base face, its
// upgraded face). Read by three measures: HP left (a loss counts minus 40% of max HP), damage a turn, HP kept a turn.
// `--relics a,b` instead adds relics one at a time (a relic's value), and `--grit N` adds a relic-less N Grit at the
// start (the Grit study; see lab-grit). Resumable: every fight is kept in DIR/cache.jsonl.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DiskCache, Lab, Pool, add, flipOne, paired, withRelic } from "../../packages/discover/src/index.ts";
import type { Build, Est, Gauntlet, Pilot, Slot } from "../../packages/discover/src/index.ts";
import type { RunRow } from "./lab-runs.ts";

const argv = process.argv.slice(2);
const flag = (n: string, d?: string): string => {
  const i = argv.indexOf(n);
  if (i < 0) {
    if (d === undefined) throw new Error(`${n} is needed`);
    return d;
  }
  return argv[i + 1]!;
};
const act = Number(flag("--act"));
const nShells = Number(flag("--shells", "3"));
const shuffles = Number(flag("--shuffles", "4"));
const hp = Number(flag("--hp", "55"));
const faces = flag("--faces", "base");
const dial = flag("--dial", "xl");
const workers = Math.min(3, Number(flag("--workers", "3")));
const out = resolve(flag("--out"));
const pilotName = flag("--pilot", "t2");
mkdirSync(out, { recursive: true });

const meta = JSON.parse(readFileSync(new URL("./card-meta.json", import.meta.url), "utf8")) as Record<string, { archetype: string; rarity: string; type: string; reward: boolean }>;
const runs = (JSON.parse(readFileSync(flag("--runs"), "utf8")) as { rows: RunRow[] }).rows;

const ELITES: Record<number, string[]> = {
  1: ["big_sals_back_office", "twelve_dollars_and_a_watch", "the_school_on_cable_street"],
  2: ["the_deacons_furnace", "pour_night", "bennys_envelope"],
  3: ["ashworths_mirrors", "the_athenaeum_choir", "every_death_in_harrow"],
};
const BOSS: Record<number, string> = { 1: "the_ledger_cage", 2: "sluice_gate_nine", 3: "the_spur" };

function buildOf(deck: readonly string[]): string {
  const c = new Map<string, number>();
  for (const card of deck) {
    const m = meta[card.replace(/\+$/, "")];
    if (m === undefined || m.archetype === "starter" || m.archetype === "junk") continue;
    c.set(m.archetype, (c.get(m.archetype) ?? 0) + 1);
  }
  return [...c].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "starter";
}

// The shells.
const snaps = runs.flatMap((r) => {
  const s = r.snaps.filter((x) => x.act === act && x.tier === "elite").sort((a, b) => a.day - b.day)[0];
  return s === undefined ? [] : [s];
});
const sizes = snaps.map((s) => s.deck.length).sort((a, b) => a - b);
const med = sizes[sizes.length >> 1]!;
const byNear = [...snaps].sort((a, b) => Math.abs(a.deck.length - med) - Math.abs(b.deck.length - med));
const shells: { build: Build; from: string }[] = [];
const usedBuilds = new Set<string>();
for (const s of byNear) {
  if (shells.length >= nShells) break;
  const b = buildOf(s.deck);
  if (usedBuilds.has(b) && byNear.length > nShells * 3) continue;
  usedBuilds.add(b);
  shells.push({ build: { deck: s.deck.map((c): Slot => [c.replace(/\+$/, ""), c.endsWith("+")]), relics: s.relics }, from: `${b}, ${s.deck.length} cards, ${s.relics.length} relics, ${s.case} day ${s.day}` });
}

const cards = flag("--cards", "all") === "all" ? Object.keys(meta).filter((c) => meta[c]!.reward).sort() : flag("--cards").split(",");
const relics = flag("--relics", "") === "" ? [] : flag("--relics").split(",");

const gauntlet: Gauntlet = { fights: [...ELITES[act]!, BOSS[act]!].map((c) => ({ case: c, difficulty: "hard" as const, hp })), shuffles, seedBase: 7_700_000 + act * 10_000, death: 28 };
const pilot: Pilot = { bot: pilotName === "greedy" ? { bot: "greedy" } : { bot: "t2" }, rules: [] };
const gameRef = { module: fileURLToPath(new URL("./games-export.ts", import.meta.url)), export: dial };
const pool = new Pool(workers, new DiskCache(join(out, "cache")), `${dial}|${act}`);
const labs = shells.map(() => new Lab(pool, gameRef, gauntlet, pilot));

type Row = { what: string; rarity: string; archetype: string; value: Est; dealt: Est; taken: Est };
const rows: Row[] = [];
const t0 = performance.now();

async function armValues(build: (b: Build) => Build): Promise<{ value: number[]; dealt: number[]; taken: number[]; base: { value: number[]; dealt: number[]; taken: number[] } }> {
  const v: number[] = [], d: number[] = [], t: number[] = [], bv: number[] = [], bd: number[] = [], bt: number[] = [];
  await Promise.all(
    shells.map(async (s, i) => {
      const lab = labs[i]!;
      const b = build(s.build);
      const [a1, a2, a3, b1, b2, b3] = await Promise.all([lab.values(b), lab.values(b, {}, "dealt"), lab.values(b, {}, "taken"), lab.values(s.build), lab.values(s.build, {}, "dealt"), lab.values(s.build, {}, "taken")]);
      v.push(...a1); d.push(...a2); t.push(...a3); bv.push(...b1); bd.push(...b2); bt.push(...b3);
    }),
  );
  return { value: v, dealt: d, taken: t, base: { value: bv, dealt: bd, taken: bt } };
}

const arms: { what: string; rarity: string; archetype: string; build: (b: Build) => Build }[] = [];
for (const r of relics) arms.push({ what: `relic:${r}`, rarity: "relic", archetype: "relic", build: (b) => withRelic(b, r) });
if (relics.length === 0) {
  for (const c of cards) {
    const m = meta[c]!;
    if (faces === "base" || faces === "both") arms.push({ what: c, rarity: m.rarity, archetype: m.archetype, build: (b) => add(b, c, 1, false) });
    if (faces === "up" || faces === "both") arms.push({ what: `${c}+`, rarity: m.rarity, archetype: m.archetype, build: (b) => add(b, c, 1, true) });
    // An upgrade of a card the shell holds: one copy flipped (the starters' Study value).
    if (faces === "flip") arms.push({ what: `${c}^`, rarity: m.rarity, archetype: m.archetype, build: (b) => flipOne(b, c, true) });
    // An upgrade the shell already holds taken away (one upgraded copy back to its base face): minus the upgrade's worth.
    if (faces === "unflip") arms.push({ what: `${c}v`, rarity: m.rarity, archetype: m.archetype, build: (b) => flipOne(b, c, false) });
    // One copy and two copies (a second copy's worth is the difference), base faces.
    if (faces === "copies") {
      arms.push({ what: c, rarity: m.rarity, archetype: m.archetype, build: (b) => add(b, c, 1, false) });
      arms.push({ what: `${c}x2`, rarity: m.rarity, archetype: m.archetype, build: (b) => add(b, c, 2, false) });
    }
  }
}

let done = 0;
await Promise.all(
  arms.map(async (a) => {
    const x = await armValues(a.build);
    rows.push({ what: a.what, rarity: a.rarity, archetype: a.archetype, value: paired(x.value, x.base.value), dealt: paired(x.dealt, x.base.dealt), taken: paired(x.taken, x.base.taken) });
    done++;
    if (done % 10 === 0) process.stderr.write(`${done}/${arms.length} arms, ${((performance.now() - t0) / 1000).toFixed(0)} s, ${pool.fights} fights played, ${pool.cached} from disk\n`);
  }),
);
await pool.close();
const shellValues = await Promise.resolve(null);
void shellValues;
rows.sort((a, b) => b.value.mean - a.value.mean);
writeFileSync(join(out, "rows.json"), JSON.stringify({ act, hp, shuffles, shells: shells.map((s) => s.from), rows }, null, 1));
const f = (e: Est): string => `${e.mean >= 0 ? "+" : ""}${e.mean.toFixed(1)} [${e.lo.toFixed(1)}, ${e.hi.toFixed(1)}]`;
const lines = [`# act ${act}: ${rows.length} arms, ${shells.length} shells x ${gauntlet.fights.length} fights x ${shuffles} shuffles, HP ${hp}`, ...shells.map((s) => `shell: ${s.from}`), "", "| card | rarity | archetype | HP left | damage a turn | HP kept a turn |", "|---|---|---|---|---|---|"];
for (const r of rows) lines.push(`| ${r.what} | ${r.rarity} | ${r.archetype} | ${f(r.value)} | ${f(r.dealt)} | ${f(r.taken)} |`);
writeFileSync(join(out, "rows.md"), lines.join("\n") + "\n");
process.stderr.write(`done: ${rows.length} arms in ${((performance.now() - t0) / 1000).toFixed(0)} s -> ${out}\n`);
process.exit(0);
