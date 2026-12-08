// pnpm discover:look --game <module>#<export> --report DIR [--in shell|best] [--pilot before|refit] [--shuffles N]
//                    [--uses a,b] [--card a,b] [--with a,b,c] [--upgrade a,b] [--pair a+b,c+d] [--copies N]
//                    [--stress K] [--hits K] [--bot JSON] [--workers N]
//
// A closer look at single claims of a report, on fresh shuffles of its gauntlet: a card's uses (its play, its text on
// being spent, its marks), a card's value, several cards added together (--with), an upgrade's value or a pair, in the
// report's shell or its best build, with every enemy's HP times --stress and every hit times --hits, by
// the pilot the report was played by or by its refit. Prints each as a paired difference with its interval. The
// discovery reads a hundred cards on a few dozen fights each; this reads a few on as many as are asked for.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { contentHash } from "@yard/core";
import { DiskCache, Lab, Pool, add, bestUse, copies, fmt, loadGame, modes, pairs, setUpgraded, paired } from "../src/index.ts";
import type { Gauntlet, Pilot, Report } from "../src/index.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const list = (name: string): string[] => (flag(name) ?? "").split(",").filter((x) => x !== "");
const [module, name] = (flag("--game") ?? "").split("#");
const dir = flag("--report");
if (module === undefined || name === undefined || module === "" || dir === undefined) throw new Error("--game <module>#<export> and --report DIR are needed");
const report = JSON.parse(readFileSync(join(dir, "report.json"), "utf8")) as Report;
const ref = { module, export: name };
const game = await loadGame(ref);
const shuffles = Number(flag("--shuffles") ?? 24);
const n = Number(flag("--copies") ?? 2);
const where = flag("--in") ?? "shell";
const build = where === "best" ? report.best.build : report.shell.build;
// --bot '<json>' plays by another of the engine's players (as data), in place of the report's pilot.
const pilot: Pilot = flag("--bot") !== undefined ? { bot: JSON.parse(flag("--bot")!) as Pilot["bot"], rules: [] } : flag("--pilot") === "refit" && report.refit !== null ? report.refit.pilot : report.pilot;
// Fresh shuffles: neither the report's working fights nor its held-out ones.
const g: Gauntlet = { ...report.gauntlet, shuffles, seedBase: report.gauntlet.seedBase + 37_000_000 };
// Kept in the report's folder with the discovery's own results, so a look stopped part-way carries on.
const pool = new Pool(Number(flag("--workers") ?? 4), new DiskCache(dir), contentHash(game.content));
const lab = new Lab(pool, ref, g, pilot, Number(flag("--stress") ?? report.stress), undefined, Number(flag("--hits") ?? 1));
console.log(`${report.game}: in the ${where === "best" ? "best build" : "shell"}, ${g.fights.length} fights x ${shuffles} fresh shuffles, pilot ${JSON.stringify(pilot.bot)}, enemy HP x ${lab.stress}, hits x ${lab.hits}`);
try {
  const none = await lab.values(build);
  const line = async (b: typeof build): Promise<string> => {
    const outs = await lab.outs(b);
    const v = await lab.values(b);
    const dealt = await lab.values(b, {}, "dealt");
    const mean = (xs: readonly number[]): number => xs.reduce((x, y) => x + y, 0) / xs.length;
    return `${mean(v).toFixed(1)} HP left, wins ${outs.filter((o) => o.won).length} of ${outs.length}, ${mean(outs.map((o) => o.turns)).toFixed(1)} turns, ${mean(dealt).toFixed(1)} damage a turn`;
  };
  console.log(`the build alone: ${await line(build)}`);
  const together = list("--with");
  if (together.length > 0) {
    const b = together.reduce((x, c) => add(x, c, n), build);
    console.log(`with ${n} copies each of ${together.join(", ")}: ${await line(b)}; against the build alone ${fmt(paired(await lab.values(b), none))} HP left, ${fmt(paired(await lab.values(b, {}, "dealt"), await lab.values(build, {}, "dealt")))} damage a turn`);
  }
  for (const m of await modes(lab, game, build, list("--uses"))) {
    const best = bestUse(m);
    console.log(`uses of ${m.card}: play ${fmt(m.play)}; spent text ${m.spent === null ? "none" : fmt(m.spent)}; marks ${m.marks === null ? "none" : fmt(m.marks)}; played ${Math.round(100 * m.played)}%, spent ${Math.round(100 * m.spentShare)}% of draws; best use: ${best.use}`);
  }
  for (const card of list("--card")) {
    const b = copies(build, card) > 0 ? build : add(build, card, n);
    console.log(`${card}, ${copies(build, card) > 0 ? "as held" : `${n} copies in`}: ${fmt(paired(await lab.values(b), none))}`);
  }
  for (const card of list("--upgrade")) {
    const b = copies(build, card) > 0 ? setUpgraded(build, card, false) : add(build, card, n);
    console.log(`upgrade of ${card} (${copies(b, card)} copies): ${fmt(paired(await lab.values(setUpgraded(b, card, true)), await lab.values(b)))}`);
  }
  const pairList = list("--pair").map((p) => p.split("+") as [string, string]);
  for (const p of await pairs(lab, build, pairList)) {
    console.log(`${p.a} + ${p.b}: together ${fmt(p.together)} HP left, beyond their sum ${fmt(p.beyond)}; damage a turn together ${fmt(p.dealtTogether)}, beyond their sum ${fmt(p.dealtBeyond)}`);
  }
  console.log(`${pool.fights} fights played, ${pool.cached} read from disk, ${(pool.threadSeconds() / 60).toFixed(1)} thread-minutes`);
} finally {
  await pool.close();
}
