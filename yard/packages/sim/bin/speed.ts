// Seconds a whole run takes on one thread, by named skill (loops-game, 2026-12-05): the number the sims' cost is
// read in. Plays `runs` dev seeds after a warm-up of 3 runs, on this thread, the way the sims play them (the harness
// with events), and prints the median and mean seconds a run, the CPU seconds a run, and runs a second.
//
//   node packages/sim/bin/speed.ts [--skill expert] [--runs 20] [--from 0]

import { noir } from "@yard/content-noir";
import type { SkillName } from "../src/index.ts";
import { SKILLS, makeBot, newStats, parseFlags, playMeasuredRun, seedsOf, splitFlags } from "../src/index.ts";

const args = process.argv.slice(2);
const flag = (name: string, d: string): string => {
  const i = args.indexOf(name);
  return i < 0 ? d : args[i + 1]!;
};
const skill = flag("--skill", "expert") as SkillName;
if (!Object.hasOwn(SKILLS, skill)) throw new Error(`--skill must be one of ${Object.keys(SKILLS).join(", ")}`);
const runs = Number(flag("--runs", "20"));
const from = Number(flag("--from", "0"));
const bot = makeBot(noir, parseFlags(splitFlags(SKILLS[skill].flags)).spec);
for (const s of seedsOf("dev", 3, 9500)) playMeasuredRun(noir, s, bot, newStats());
const times: number[] = [];
let actions = 0;
const cpu0 = process.cpuUsage();
for (const s of seedsOf("dev", runs, from)) {
  const stats = newStats();
  const t0 = performance.now();
  playMeasuredRun(noir, s, bot, stats);
  times.push((performance.now() - t0) / 1000);
  actions += stats.counters.actions;
}
const cpu = process.cpuUsage(cpu0);
const sorted = [...times].sort((a, b) => a - b);
const median = sorted[Math.floor(sorted.length / 2)]!;
const mean = times.reduce((a, b) => a + b, 0) / times.length;
console.log(`${skill}: ${runs} runs on dev[${from}..${from + runs}), median ${median.toFixed(3)} s, mean ${mean.toFixed(3)} s a run (CPU ${((cpu.user + cpu.system) / 1e6 / runs).toFixed(3)} s); ${(1 / mean).toFixed(2)} runs a second a thread; ${(actions / runs).toFixed(0)} actions a run`);
