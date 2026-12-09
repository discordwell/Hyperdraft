// Plant runner for the one-tuning check: applies one fault at a time in a worktree, runs the named vitest scope,
// records which tests failed, and restores the file with git checkout.
//   node plants.ts <yard dir> <out.json> [plant id ...]
// Kept here as the check's record: node plants.ts <a clean yard folder> <out.json> [plant id ...].
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Plant = { id: string; what: string; file: string; old: string; new: string; scope: string[][] };

const CN = ["--project", "game", "packages/content-noir/test", "--tags-filter", "!sweep"];
const ELITE = ["--project", "game", "packages/sim/test/elite-take.test.ts", "packages/content-noir/test", "packages/core/test", "packages/protocol/test", "--tags-filter", "!sweep"];
const ELITE_SWEEP = ["--project", "sweeps", "packages/sim/test/elite-take.test.ts"];
const SAVE = ["--project", "client", "packages/client/test/shared/old-saves.test.ts", "packages/client/test/run/variants.test.ts"];
const SAVE_GAME = ["--project", "game", "packages/content-noir/test/tunings.test.ts", "packages/core/test", "packages/sim/test/runlog-human.test.ts", "packages/sim/test/runlog-read.test.ts", "packages/protocol/test", "packages/players/test", "--tags-filter", "!sweep"];
const SEL_CLIENT = ["--project", "client", "packages/client/test"];

const plants: Plant[] = [
  { id: "jab", what: "Jab+ 11 back to 12", file: "packages/content-noir/src/cards/starter.ts", old: "upgraded: face(1, [damage(11)]),", new: "upgraded: face(1, [damage(12)]),", scope: [CN] },
  { id: "duck", what: "Duck+ 9 back to 10", file: "packages/content-noir/src/cards/starter.ts", old: "upgraded: face(1, [block(9)]),", new: "upgraded: face(1, [block(10)]),", scope: [CN] },
  { id: "gumshoe", what: "Gumshoe+ damage 7 back to 8", file: "packages/content-noir/src/cards/starter.ts", old: "upgraded: face(1, [damage(7), block(7)]),", new: "upgraded: face(1, [damage(8), block(7)]),", scope: [CN] },
  { id: "snoop", what: "Snoop+ draws 1 back to 2", file: "packages/content-noir/src/cards/starter.ts", old: "upgraded: face(1, [scry(5), draw(1)]),", new: "upgraded: face(1, [scry(5), draw(2)]),", scope: [CN] },
  { id: "sweet_talk", what: "Sweet Talk+ 3 back to 5 Shaken", file: "packages/content-noir/src/cards/starter.ts", old: 'upgraded: face(1, [apply("shaken", 3)]),', new: 'upgraded: face(1, [apply("shaken", 5)]),', scope: [CN] },
  { id: "rough_up", what: "Rough Up+ Exposed 2 back to 3", file: "packages/content-noir/src/cards/starter.ts", old: 'upgraded: face(2, [damage(14), apply("exposed", 2)]),', new: 'upgraded: face(2, [damage(14), apply("exposed", 3)]),', scope: [CN] },
  { id: "dutch_cost", what: "Dutch Courage base cost 1 back to 0", file: "packages/content-noir/src/cards/bruiser.ts", old: 'base: face(1, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1))], ["exhaust"]),', new: 'base: face(0, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1))], ["exhaust"]),', scope: [CN] },
  { id: "dutch_cost_up", what: "Dutch Courage+ cost 1 back to 0", file: "packages/content-noir/src/cards/bruiser.ts", old: 'upgraded: face(1, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1)), gainEnergy(1)], ["exhaust"]),', new: 'upgraded: face(0, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1)), gainEnergy(1)], ["exhaust"]),', scope: [CN] },
  { id: "dutch_gain", what: "Dutch Courage first gain 1 back to 2", file: "packages/content-noir/src/cards/bruiser.ts", old: 'base: face(1, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1))], ["exhaust"]),', new: 'base: face(1, [gainGrit({ base: 2, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1))], ["exhaust"]),', scope: [CN] },
  { id: "dutch_gain_up", what: "Dutch Courage+ first gain 1 back to 3", file: "packages/content-noir/src/cards/bruiser.ts", old: 'upgraded: face(1, [gainGrit({ base: 1, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1)), gainEnergy(1)], ["exhaust"]),', new: 'upgraded: face(1, [gainGrit({ base: 3, per: 1, of: { count: "drunk" } }), gainGrit(perGrit(1)), gainEnergy(1)], ["exhaust"]),', scope: [CN] },
  { id: "jimmy", what: "Jimmy 3 back to 4 a hit", file: "packages/content-noir/src/cards/fixer.ts", old: "base: face(1, [damage(3, { times: { base: 2, per: 1, of: paired } })]),", new: "base: face(1, [damage(4, { times: { base: 2, per: 1, of: paired } })]),", scope: [CN] },
  { id: "jimmy_up", what: "Jimmy+ 4 back to 5 a hit", file: "packages/content-noir/src/cards/fixer.ts", old: "upgraded: face(1, [damage(4, { times: { base: 2, per: 1, of: paired } })]),", new: "upgraded: face(1, [damage(5, { times: { base: 2, per: 1, of: paired } })]),", scope: [CN] },
  { id: "elite_two", what: "an elite's own reward no longer joins its take (two screens again)", file: "packages/core/src/run/rewards.ts", old: "const joins = take && !joined && joinsTake(def, soured);", new: "const joins = false && take && !joined && joinsTake(def, soured);", scope: [ELITE, ELITE_SWEEP] },
  { id: "elite_odds", what: "own fault: the joined three drawn at normal odds, not elite", file: "packages/core/src/run/economy.ts", old: 'if (joins !== undefined) return [tier === "power" ? "power" : "rare", "rare", ...at(joins, size)];', new: 'if (joins !== undefined) return [tier === "power" ? "power" : "rare", "rare", ...at("normal", size)];', scope: [ELITE, ELITE_SWEEP] },
  { id: "elite_soured", what: "own fault: a soured elite's take also joins (five cards where it pays the take alone)", file: "packages/core/src/run/rewards.ts", old: "const joins = take && !joined && joinsTake(def, soured);", new: "const joins = take && !joined && joinsTake(def, false);", scope: [ELITE, ELITE_SWEEP] },
  { id: "save_drop_xl", what: "the retired list loses extra loose", file: "packages/content-noir/src/index.ts", old: '  { name: "extra-loose", contentHash: "585e444188bcfbd9" },\n', new: "", scope: [SAVE, SAVE_GAME] },
  { id: "save_any_hash", what: "own fault: continueRetired accepts any hash whose tuning name matches a retired one (another build's save continues)", file: "packages/core/src/tunings.ts", old: "const was = game.retired?.find((r) => r.contentHash === state.contentHash);", new: "const was = game.retired?.find((r) => r.name === (state.run.tuning ?? null));", scope: [SAVE, SAVE_GAME] },
  { id: "save_keep_name", what: "own fault: a moved save keeps the old tuning's name in its state", file: "packages/core/src/tunings.ts", old: "return { ...state, contentHash: contentHash(game.content), run: { ...run, ...runTuning(game) } };", new: "return { ...state, contentHash: contentHash(game.content), run: { ...state.run, ...runTuning(game) } };", scope: [SAVE, SAVE_GAME] },
  { id: "sel_tunings_back", what: "the variants come back on noir (as a trunk merge could bring the folder back)", file: "packages/content-noir/src/index.ts", old: "export const noir: Game = { content, rules, retired, ", new: 'export const noir: Game = { content, rules, retired, tunings: { base: content, list: [{ name: "one", title: "One", about: "The game.", sets: {} }, { name: "extra-loose", title: "Extra loose", about: "More.", sets: { "cards.jab.upgraded.effect.0.amount": 12 } }] }, ', scope: [["--project", "game", "packages/content-noir/test/tunings.test.ts", "--tags-filter", "!sweep"], SEL_CLIENT] },
  { id: "sel_hard_regular", what: "own fault: the HARD button starts a Regular run", file: "packages/client/src/run/NewRun.tsx", old: 'onClick={() => store.newRun("hard")}>', new: 'onClick={() => store.newRun("regular")}>', scope: [SEL_CLIENT] },
];

const [yard, outPath, ...only] = process.argv.slice(2);
if (yard === undefined || outPath === undefined) throw new Error("usage: plants.ts <yard dir> <out.json> [id ...]");
const results: Record<string, unknown>[] = (() => {
  try {
    return JSON.parse(readFileSync(outPath, "utf8"));
  } catch {
    return [];
  }
})();
for (const p of plants) {
  if (only.length > 0 && !only.includes(p.id)) continue;
  const path = join(yard, p.file);
  const src = readFileSync(path, "utf8");
  const n = src.split(p.old).length - 1;
  if (n !== 1) {
    results.push({ id: p.id, what: p.what, error: `old text found ${n} times` });
    continue;
  }
  writeFileSync(path, src.replace(p.old, p.new));
  const scopes = [];
  try {
    for (const scope of p.scope) {
      const t0 = Date.now();
      const r = spawnSync("npx", ["vitest", "run", ...scope, "--maxWorkers=2", "--reporter=json", "--outputFile", `${yard}/plant-${process.pid}.json`], { cwd: yard, encoding: "utf8", maxBuffer: 1 << 28 });
      let failed: string[] = [];
      let total = 0;
      try {
        const j = JSON.parse(readFileSync(`${yard}/plant-${process.pid}.json`, "utf8"));
        total = j.numTotalTests;
        failed = j.testResults.flatMap((f: { name: string; assertionResults: { status: string; fullName: string }[]; status: string; message?: string }) => [
          ...(f.status === "failed" && f.assertionResults.length === 0 ? [`${f.name.replace(yard + "/", "")}: ${(f.message ?? "").split("\n")[0]}`] : []),
          ...f.assertionResults.filter((a) => a.status === "failed").map((a) => `${f.name.replace(yard + "/", "")} > ${a.fullName}`),
        ]);
      } catch (e) {
        failed = [`(no json: exit ${r.status}) ${String(r.stderr).slice(-400)}`];
      }
      scopes.push({ scope: scope.join(" "), exit: r.status, total, failed, seconds: (Date.now() - t0) / 1000 });
    }
  } finally {
    execFileSync("git", ["checkout", "--", p.file], { cwd: yard });
  }
  const clean = spawnSync("git", ["diff", "--quiet"], { cwd: yard }).status === 0;
  results.push({ id: p.id, what: p.what, file: p.file, scopes, restored: clean });
  writeFileSync(outPath, JSON.stringify(results, null, 1));
  console.log(`${p.id}: ${scopes.map((s) => `${s.exit === 0 ? "GREEN" : "red"} (${s.failed.length} failed of ${s.total}, ${s.seconds}s)`).join("; ")} restored=${clean}`);
}
writeFileSync(outPath, JSON.stringify(results, null, 1));
