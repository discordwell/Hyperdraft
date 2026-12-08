// The anchor (tune-summons, 2026-12-06; notes/tune-summons.notes.md): whole three-act runs on a tree's own sim, with each fight's row from the tree's
// FightLog plus, for every boss fight, the boss's HP as it ended (the margin of a loss). Reads only; writes JSON to --out.
//   node anchor.ts --tree <yard dir> --skill expert [--hard] --from 0 --runs 38 --out file.json
import { writeFileSync } from "node:fs";

const argv = process.argv.slice(2);
const arg = (k: string, d: string | null = null): string | null => {
  const i = argv.indexOf(k);
  return i < 0 ? d : argv[i + 1]!;
};
const tree = arg("--tree")!;
const sim = await import(`${tree}/packages/sim/src/index.ts`);
const flags: string[] = ["--skill", arg("--skill", "expert")!];
if (argv.includes("--hard")) flags.push("--hard");
const f = sim.parseFlags(flags);
const from = Number(arg("--from", "0"));
const runs = Number(arg("--runs", "10"));
const seeds: number[] = sim.seedsOf(arg("--pool", "dev"), runs, from);
const game = await sim.loadGame(sim.NOIR);
const bot = sim.makeBot(game, f.spec);
const log = new sim.FightLog(game);
const out: unknown[] = [];
for (const s of seeds) {
  log.begin();
  const stats = sim.newStats();
  // Each boss fight: its act, case, the boss's HP and max as the last step before it ended left it, and HP in.
  const bosses: { act: number; case: string; bossHp: number; bossMax: number; bossName: string; hpIn: number; enemiesLeft: number }[] = [];
  let cur: (typeof bosses)[number] | null = null;
  const onStep = (seen: { before: any; after: any }): void => {
    log.onStep(seen);
    const st = seen.after;
    if (st.screen.screen === "encounter") {
      const enc = st.screen.enc;
      const c = game.content.cases[enc.caseId];
      if (c?.tier !== "boss") { cur = null; return; }
      if (cur === null || cur.case !== enc.caseId || cur.act !== st.run.act) {
        cur = { act: st.run.act, case: enc.caseId, bossHp: 0, bossMax: 0, bossName: "", hpIn: seen.before.run.hp, enemiesLeft: 0 };
        bosses.push(cur);
      }
      const boss = enc.enemies.find((e: any) => game.content.enemies[e.enemy]?.role === "boss");
      if (boss !== undefined) { cur.bossHp = boss.hp; cur.bossMax = boss.maxHp; cur.bossName = boss.enemy; }
      cur.enemiesLeft = enc.enemies.length;
    } else cur = null;
  };
  const row = sim.playMeasuredRun(game, s, bot, stats, { difficulty: f.difficulty, cap: 40_000, tier0: "off", onStep, relics: [], cards: [] });
  const fr = log.finish(row, stats);
  out.push({
    seed: s, result: fr.result, act: fr.act, day: fr.day, offDuty: fr.offDuty,
    fights: fr.fights.map((x: any) => ({ case: x.case, tier: x.tier, act: x.act, day: x.day, hpStart: x.hpStart, hpEnd: x.hpEnd, result: x.result, turns: x.turns, steps: x.steps, filled: x.filled })),
    bosses, seconds: fr.seconds,
  });
  process.stderr.write(".");
}
writeFileSync(arg("--out")!, JSON.stringify(out));
