// The one-tuning check (2026-12-08): replays the fire census's one stalemate (a sampled random deck, the greedy policy)
// and prints its last state: node stalemate.ts <yard dir> [seed=7001603] [tuning].
import { join } from "node:path";
const dir = process.argv[2]!;
const seedN = Number(process.argv[3] ?? 7001603);
const tuning = process.argv[4];
const sim = (await import(join(dir, "packages/sim/src/index.ts"))) as any;
const core = (await import(join(dir, "packages/core/src/index.ts"))) as any;
const noir = ((await import(join(dir, "packages/content-noir/src/index.ts"))) as any).noir;
const game = tuning ? core.withNamedTuning(noir, tuning) : noir;
const r = sim.rand(seedN);
const setup = sim.randomEncounterSetup(game, r);
const log = core.createLog(true);
const start = sim.encounterState(game, setup, seedN, log);
const played = sim.playEncounter(game, start, r, { cap: 3000, deep: false, policy: sim.greedyPolicy });
console.log("case", setup.caseId, "outcome", played.outcome);
console.log("deck", JSON.stringify(setup.deck ?? setup.cards ?? Object.keys(setup)));
console.log("relics", JSON.stringify(setup.relics));
const s = played.state ?? played.final;
if (s && s.screen.screen === "encounter") {
  const enc = s.screen.enc;
  console.log("turn", enc.turn, "hp", s.run.hp, "enemies", enc.enemies.map((e: any) => `${e.enemy} ${e.hp}/${e.maxHp} block ${e.block}`).join("; "));
  console.log("progress", JSON.stringify(enc.progress).slice(0, 400));
} else console.log(Object.keys(played));
if (s && s.screen.screen === "encounter") {
  const enc = s.screen.enc;
  console.log("drunk", enc.player.drunk, "energy", enc.player.energy, "piles", JSON.stringify(enc.piles).slice(0, 400), "deck", JSON.stringify(s.run.deck).slice(0, 600));
  const obs = core.observe(game, s);
  console.log("legal", core.legalActions(game, s).map((l: any) => l.key).join(" "));
  console.log("step", JSON.stringify(enc.progress.beats[0]).slice(0, 300));
}
