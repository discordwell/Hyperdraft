// `yard owner-runs` and C0 (BUILD.md Q5), proved on logs a scripted player made with a known draft and result, since no
// person's run is on disk: the count first; under ten runs "n = k, not a measurement" and no flag moved; a deck that
// beats the search's best in the lab reopens discovery and is saved as a regression case; a card used in a way
// strategy.json lacks is a claim; each run's tuning is named; with no run on disk, one line. C0's check passes on no
// run and catches its plant, a weak reference.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { noir } from "../../packages/content-noir/src/index.ts";
import { SCHEMA, newRun, seed } from "../../packages/core/src/index.ts";
import type { RunLog } from "../../packages/protocol/src/index.ts";
import { runLogText } from "../../packages/protocol/src/index.ts";
import { scriptedRun } from "../../packages/sim/test/scripted-human.ts";
import type { C0Ctx } from "../checks/players/c0.check.ts";
import { openHarness } from "../checks/registry.ts";
import type { Ctx } from "../checks/types.ts";
import { ownerRuns, strategyPath } from "../cmd/owner-runs.ts";
import { matchesAny } from "../run/guard.ts";
import { lanePaths } from "../run/lanes.ts";
import { settle, stampFor } from "../run/verdict.ts";

const YARD = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const tmp = mkdtempSync(join(tmpdir(), "yard-owner-runs-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** The scripted player: it takes the first offered card of the content's pool at every reward and upgrades by the same order. */
const pool = Object.values(noir.content.cards)
  .filter((c) => c.type !== "junk" && c.rarity !== "starter")
  .map((c) => c.id as string);
const script = { take: pool, upgrade: pool, remove: [] };
const runA = scriptedRun(noir, 12, script, { difficulty: "regular", runId: "r-person-a-00012" });
const runB = scriptedRun(noir, 11, script, { difficulty: "regular", runId: "r-person-b-00011" });

/** A folder holding these logs, and one bot's run that is no person's. */
function folder(name: string, logs: readonly RunLog[]): string {
  const dir = join(tmp, name);
  mkdirSync(dir, { recursive: true });
  for (const l of logs) writeFileSync(join(dir, `${l.header.runId}.jsonl`), runLogText(l));
  const bot = { ...runA, header: { ...runA.header, runId: "r-a-bot-00012", who: { kind: "bot" as const, name: "greedy" } } };
  writeFileSync(join(dir, "r-a-bot-00012.jsonl"), runLogText(bot));
  return dir;
}

/** A lab report as the discovery writes it, holding what owner-runs reads: its gauntlet (an act 1 boss and elite), pilot and best build. */
function labReport(name: string, best: readonly string[], relics: readonly string[] = []): string {
  const cases = Object.entries(noir.content.cases);
  const first = (tier: string) => cases.find(([, c]) => c.tier === tier && c.act === 1)![0];
  const report = {
    game: noir.content.name,
    difficulty: "regular",
    act: 1,
    seed: 1,
    pilot: { bot: { bot: "greedy" }, rules: [] },
    stress: 1,
    gauntlet: { fights: [{ case: first("boss"), difficulty: "regular", hp: 50 }, { case: first("elite"), difficulty: "regular", hp: 55 }], shuffles: 3, seedBase: 7_100_000, death: 28 },
    best: { build: { deck: best.map((c) => [c.replace(/\+$/, ""), c.endsWith("+")]), relics } },
  };
  const dir = join(tmp, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "report.json"), JSON.stringify(report));
  return dir;
}

const run = (o: { readonly folders: readonly string[]; readonly lab: string; readonly runs: string; readonly strategy?: string; readonly players?: readonly string[] }) =>
  ownerRuns({ gameId: "four-dollars", root: YARD, folders: o.folders, players: o.players ?? ["greedy"], lab: o.lab, strategy: o.strategy ?? join(tmp, "no-strategy.json"), workers: 0, runs: o.runs });

describe("yard owner-runs", () => {
  it("with no person's run on disk it prints one line, the count first, and writes nothing", async () => {
    const runs = join(tmp, "runs-empty");
    const r = await run({ folders: [join(tmp, "nothing-here"), folder("only-a-bot", [])], lab: "none", runs });
    expect(r.text.split("\n")).toHaveLength(1);
    expect(r.text).toMatch(/^Human runs: 0 \(n = 0, not a measurement\)\. None on disk in /);
    expect(r.n).toBe(0);
    expect(existsSync(runs)).toBe(false);
  });

  it("counts first, and under ten runs says 'n = k, not a measurement' and moves no flag, though the people got further than a certificate's gap", async () => {
    const runs = join(tmp, "runs-count");
    mkdirSync(join(runs, "four-dollars"), { recursive: true });
    writeFileSync(join(runs, "four-dollars", "cert.json"), JSON.stringify({ c0: { gap: -1 } }));
    const r = await run({ folders: [folder("two-people", [runA, runB])], lab: "none", runs, players: ["greedy", "random"] });
    const lines = r.text.split("\n");
    expect(lines[0]).toMatch(/^Human runs: 2 read \(.*\)\. n = 2, not a measurement; no flag moved/);
    const record = JSON.parse(readFileSync(r.record!, "utf8"));
    expect(record.n).toBe(2);
    expect(record.c0.moves).toEqual([]);
    expect(record.c0.measured).toBe(false);
    // The random bot dies within days on the same starts; C0 lists both runs as further. On the joined game (the retune
    // and teeth, 2026-12-07) one start's run also got further than greedy, which C0 lists too.
    expect(record.c0.ahead.map((a: { player: string }) => a.player).filter((p: string) => p === "random")).toEqual(["random", "random"]);
    // What each run drafted, upgraded and removed, and what it played most and for what.
    for (const l of [runA, runB]) expect(r.text).toContain(`## ${l.header.runId} · `);
    expect(r.text).toMatch(/^Drafted \([1-9]\d*\): /m);
    expect(r.text).toMatch(/^Upgraded \(\d+\): /m);
    expect(r.text).toMatch(/^Removed \(\d+\): /m);
    expect(r.text).toContain("Played most, and for what:");
    expect(r.text).toMatch(/^Against greedy on the same start: it /m);
  });

  it("a scripted deck that beats the search's best in the lab reopens discovery and is saved as a regression case", async () => {
    const runs = join(tmp, "runs-beats");
    const weak = labReport("lab-weak", [...noir.content.starterDeck]);
    const r = await run({ folders: [folder("person-a", [runA])], lab: weak, runs });
    const record = JSON.parse(readFileSync(r.record!, "utf8"));
    expect(record.runs[0].lab.beats).toBe(true);
    expect(record.runs[0].lab.fights).toBeGreaterThanOrEqual(48);
    expect(record.discovery).toEqual({ reopened: true, by: [runA.header.runId] });
    const saved = JSON.parse(readFileSync(join(runs, "four-dollars", "players", "cases", `${runA.header.runId}.json`), "utf8"));
    expect(saved.deck).toEqual(runA.footer!.summary.deck);
    expect(r.text).toContain(`Discovery reopens: ${runA.header.runId} beat the search's best in the lab.`);
  });

  it("a deck that does not beat the search's best reopens nothing and saves no case", async () => {
    const runs = join(tmp, "runs-even");
    const same = labReport("lab-same", runA.footer!.summary.deck, runA.footer!.summary.relics);
    const r = await run({ folders: [folder("person-a-again", [runA])], lab: same, runs });
    const record = JSON.parse(readFileSync(r.record!, "utf8"));
    expect(record.runs[0].lab.beats).toBe(false);
    expect(record.discovery).toEqual({ reopened: false, by: [] });
    expect(existsSync(join(runs, "four-dollars", "players", "cases"))).toBe(false);
    expect(r.text).toContain("Discovery: unchanged");
  });

  it("a card the script used that strategy.json lacks becomes a claim; once the file holds it, it does not", async () => {
    const first = await run({ folders: [folder("person-a-claims", [runA])], lab: "none", runs: join(tmp, "runs-claims-1") });
    const claims = first.read!.runs[0]!.claims;
    const use = claims.find((c) => c.what !== "upgrade");
    expect(use).toBeDefined();
    const strategy = join(tmp, "strategy.json");
    writeFileSync(strategy, JSON.stringify({ uses: [{ card: use!.card, use: use!.what }] }));
    const second = await run({ folders: [folder("person-a-claims-2", [runA])], lab: "none", runs: join(tmp, "runs-claims-2"), strategy });
    const after = second.read!.runs[0]!.claims.map((c) => `${c.card}|${c.what}`);
    expect(after).not.toContain(`${use!.card}|${use!.what}`);
    expect(after).toEqual(claims.map((c) => `${c.card}|${c.what}`).filter((k) => k !== `${use!.card}|${use!.what}`));
    expect(second.text).toContain("1 uses and 0 upgrades held");
  });

  it("a run on disk twice (the play copy's log and a sent copy, or an earlier part of it) counts once", async () => {
    const part: RunLog = { ...runA, header: { ...runA.header, runId: "r-person-a-part" }, actions: runA.actions.slice(0, 40), footer: null };
    const r = await run({ folders: [folder("twice-1", [runA]), folder("twice-2", [runA, part])], lab: "none", runs: join(tmp, "runs-twice") });
    expect(r.n).toBe(1);
    expect(r.text.split("\n")[0]).toMatch(/^Human runs: 1 read /);
    expect(r.text).toMatch(/^Counted once: .*twice-2\/r-person-a-00012\.jsonl, .*twice-2\/r-person-a-part\.jsonl \(the same run/m);
  });

  it("says which tuning each run was played on, and names the schema and tuning of a save it cannot replay", async () => {
    const tuned: RunLog = { ...runB, header: { ...runB.header, runId: "r-person-b-tuned", setup: { ...runB.header.setup, tuning: "loose" } as typeof runB.header.setup } };
    const dir = folder("tunings", [runA, tuned]);
    const state = newRun(noir, { seed: seed(5), difficulty: "hard" });
    const next = SCHEMA + 1;
    writeFileSync(join(dir, "run-later.json"), JSON.stringify({ v: 1, schema: next, contentHash: "0000000000000000", state: { ...state, schema: next, contentHash: "0000000000000000", run: { ...state.run, tuning: "extra-loose" } }, journal: [] }));
    const r = await run({ folders: [dir], lab: "none", runs: join(tmp, "runs-tunings") });
    expect(r.text).toContain(`## ${runA.header.runId} · `);
    expect(r.text).toMatch(new RegExp(`${runA.header.runId} · .* · tuning: the game's own \\(none named\\)`));
    // Read on a build that offers the tuning, or refused on one that does not: either way the run's tuning is named.
    expect(r.text).toMatch(/tuning: loose/);
    expect(r.text).toMatch(new RegExp(`Refused: .*run-later\\.json: .*\\(schema ${next}, tuning: extra-loose\\)`));
  });

  it("names a folder under the home folder with ~, in what it prints and in the record git tracks", async () => {
    // Wave 3c's plant: `shown` returning the path as it is left every other test green, since their folders are in the
    // OS temp folder. The record goes to runs/<game>/players/, which git tracks, and the repository is public.
    const home = join(tmp, "a-home");
    const was = process.env["HOME"];
    process.env["HOME"] = home;
    try {
      const dir = join(home, "my-runs");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, `${runA.header.runId}.jsonl`), runLogText(runA));
      const r = await run({ folders: [dir], lab: "none", runs: join(tmp, "runs-home") });
      const record = readFileSync(r.record!, "utf8");
      for (const text of [r.text, record]) {
        expect(text).not.toContain(home);
        expect(text).toContain("~/my-runs");
      }
    } finally {
      if (was === undefined) delete process.env["HOME"];
      else process.env["HOME"] = was;
    }
  });
});

describe("C0, the check", () => {
  const harness = openHarness(join(YARD, "harness"));
  const ctxOf = async (root: string): Promise<Ctx> => {
    const check = (await harness).registry.checks.get("players.c0")!;
    return { gameId: "four-dollars", plan: { source: "test", counts: {} }, root, stamp: stampFor(check, { mechanicsHash: "m", contentHash: "c", commit: "t", load: 0 }), workers: 0, plant: null };
  };

  it("is registered with its plant, and refused for nothing", async () => {
    const { registry } = await harness;
    expect(registry.checks.get("players.c0")?.cls).toBe("advisory");
    expect(registry.plants.has("players.weak-reference")).toBe(true);
    expect(registry.refused.filter((r) => r.id.startsWith("players."))).toEqual([]);
  });

  it("with no person's run it passes, having examined none, and says 'n = 0, not a measurement'", async () => {
    const check = (await harness).registry.checks.get("players.c0")!;
    const ctx: C0Ctx = { ...(await ctxOf(join(tmp, "c0-root"))), humanRuns: [join(tmp, "c0-nothing")] };
    const v = settle(check, { value: await check.run(noir, ctx) }, ctx.stamp, ctx.plan);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(0);
    expect(v.evidence).toMatch(/^n = 0, not a measurement; no flag moved/);
  });

  it("catches its plant: a weak reference beside a person's run is listed, and the reading is still not a measurement", async () => {
    const { registry } = await harness;
    const check = registry.checks.get("players.c0")!;
    const root = join(tmp, "c0-plant-root");
    const planted = await registry.plants.get("players.weak-reference")!.make(noir, await ctxOf(root));
    const v = settle(check, { value: await check.run(planted.game, planted.ctx) }, planted.ctx.stamp, planted.ctx.plan);
    expect(v.state).toBe("fail");
    expect(v.examined).toBe(1);
    expect(v.entries?.map((e) => e.path.split(":")[0])).toEqual(["r-plant-weak-reference"]);
    expect(v.entries?.[0]?.path).toContain("further than random");
    expect(v.evidence).toMatch(/^n = 1, not a measurement; no flag moved/);
    expect(readdirSync(join(root, "loops", ".cache", "plants", "players.weak-reference"))).toEqual(["r-plant-weak-reference.jsonl"]);
  });
});

// The referee of the stage texts (ask 12): `yard owner-runs` read the strategy file at games/<game>/strategy.json, a path
// no lane may write, so the getting-good stage that writes it could not end with it.
describe("the strategy file's default", () => {
  it("is in the game's players folder, which the gameplay lane writes", () => {
    const p = strategyPath("/x/yard", "toy");
    expect(p).toBe("/x/yard/games/toy/players/strategy.json");
    expect(matchesAny(`yard/${p.slice("/x/yard/".length)}`, lanePaths("gameplay", "toy"))).toBe(true);
  });
});
