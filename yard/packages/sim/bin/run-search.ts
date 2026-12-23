// The run search's cost and choices, a run at a time on this thread: each run's end, its seconds, its fights (and its
// hard fights by act) and the trials its route played, one JSON line a run.
//
//   node packages/sim/bin/run-search.ts --game pelagic --hard --runs 1 [--from K] [any sim flag] [--decisions PATH]
//
// --bot rs is the default, and any other sim flag reads as `pnpm sim:runs` reads it (--boss-c3 4,6,4, --rs-cache 0).
// --decisions PATH writes every decision of every run (its seed, act, day, screen and key) to PATH, one JSON line each,
// so two settings can be compared decision by decision.

import { appendFileSync, writeFileSync } from "node:fs";
import { observe } from "@yard/core";
import { describeSpec, parseFlags } from "../src/cli.ts";
import { playMeasuredRun } from "../src/harness.ts";
import { newStats } from "../src/metrics.ts";
import { RunSearchBot } from "../src/run-search.ts";
import { seedsOf } from "../src/seeds.ts";
import { loadGame, makeBot } from "../src/task.ts";
import { applyOverrides } from "../src/overrides.ts";

const argv = process.argv.slice(2);
const at = argv.indexOf("--decisions");
const decisions = at < 0 ? null : argv.splice(at, 2)[1]!;
const flags = parseFlags(argv.includes("--bot") ? argv : ["--bot", "rs", ...argv]);
const game = applyOverrides(await loadGame(flags.game), flags.overrides);
const bot = makeBot(game, flags.spec);
const rs = bot instanceof RunSearchBot ? bot : null;
if (decisions !== null) writeFileSync(decisions, "");
console.error(`# ${describeSpec(flags)}`);
for (const seed of seedsOf(flags.pool, flags.runs, flags.from)) {
  const stats = newStats();
  const row = playMeasuredRun(game, seed, bot, stats, {
    difficulty: flags.difficulty,
    cap: 20_000,
    tier0: "off",
    relics: flags.overrides.relics ?? [],
    cards: flags.overrides.cards ?? [],
    ...(decisions === null
      ? {}
      : {
          onStep: ({ before, decision }) => {
            const screen = observe(game, before).screen.view;
            const route = rs?.last ?? null;
            appendFileSync(decisions, `${JSON.stringify({ seed, act: before.run.act, day: before.run.day, hp: before.run.hp, screen, key: decision.key, ...(route === null ? {} : { route }) })}\n`);
          },
        }),
  });
  const hard: Record<number, number> = {};
  for (const [c, e] of Object.entries(stats.encounters)) {
    const def = game.content.cases[c as keyof typeof game.content.cases];
    if (def?.tier === "elite") hard[def.act] = (hard[def.act] ?? 0) + e.played;
  }
  const out = { seed, result: row.result, act: row.act, day: row.day, encounters: row.encounters, hard, bossHp: row.bossHp, seconds: Number(row.seconds.toFixed(2)), botSeconds: Number(row.botSeconds.toFixed(2)), ...(rs === null ? {} : { route: { ...rs.tally } }) };
  console.log(JSON.stringify(out));
}
