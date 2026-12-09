// The one-tuning check (2026-12-08): plays one whole run by a named skill and prints where it is every 200 actions and
// at each fight's end. The Act 3 stall: node run-watch.ts <yard dir> expert 1063010 regular 3000
//   node run-watch.ts <yard dir> <skill> <seed> <regular|hard> [maxActions] [tuning]
import { join } from "node:path";
const [dir, skill, seedS, diff, maxS, tuning] = process.argv.slice(2) as [string, string, string, string, string?, string?];
const sim = (await import(join(dir, "packages/sim/src/index.ts"))) as any;
const core = (await import(join(dir, "packages/core/src/index.ts"))) as any;
const ref0 = sim.gameRefOf(sim.manifestOf("four-dollars"));
const game = await sim.loadGame(tuning ? { ...ref0, tuning } : ref0);
const spec = sim.parseFlags(["--skill", skill]).spec;
const bot = sim.makeBot(game, spec);
bot.reset();
let s = core.newRun(game, { seed: core.seed(Number(seedS)), difficulty: diff });
const t0 = Date.now();
const max = Number(maxS ?? 20000);
let lastEnc = "";
for (let n = 0; n < max && s.screen.screen !== "over"; n++) {
  const obs = core.observe(game, s);
  const key = bot.decide(obs, sim.publicModel(game, s)).key;
  const l = core.legalAction(game, s, key);
  const r = core.step(game, s, l.action, { events: false });
  s = r.state;
  const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
  const tag = enc ? `${enc.caseId} turn ${enc.turn}` : s.screen.screen;
  if (n % 200 === 0 || (enc === null && lastEnc !== "")) {
    console.log(`${n} ${((Date.now() - t0) / 1000).toFixed(0)}s act ${s.run.act} day ${s.run.day} hp ${s.run.hp} ${tag}${enc ? ` enemies ${enc.enemies.map((e: any) => `${e.enemy} ${e.hp}/${e.maxHp}`).join(",")} drunk ${enc.player.drunk} hand ${enc.piles.hand.length} draw ${enc.piles.unseen.length + enc.piles.window.length} discard ${enc.piles.discard.length}` : ""}`);
  }
  lastEnc = enc ? tag : "";
}
console.log("end", s.screen.screen, s.screen.screen === "over" ? s.screen.result : "", "act", s.run.act, "day", s.run.day);
