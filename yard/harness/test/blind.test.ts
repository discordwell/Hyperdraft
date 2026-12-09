// The blind paired test's builds (DESIGN 5.6; harness/run/blind.ts). The referee of the stage texts (ask 9, 2026-12-08):
// nothing planted the flattened and the inflated build under blind names before the players stage's players ran, and no
// seat of that stage can plant one blind, so that part of its gate could not be met. `advance` plants them now when it
// launches a round with breakers, from the game's own content; the session driver plays one by name; the triage
// unblinds them after, against the hash the run folder held from the start. For the first game and for a shell game.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { applyOverrides } from "../../packages/core/src/variant.ts";
import type { Game } from "../../packages/core/src/index.ts";
import { packUrl, readManifest } from "../../packages/core/node/manifest.ts";
import { plantBlindPair } from "../cmd/advance.ts";
import { flattened, inflated, plant, unblind } from "../run/blind.ts";

const YARD = resolve(import.meta.dirname, "../..");
const tmp = mkdtempSync(join(tmpdir(), "yard-blind-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const gameOf = async (id: string): Promise<Game> => {
  const m = readManifest(id);
  return ((await import(packUrl(m))) as Record<string, unknown>)[m.pack.export] as Game;
};
const overrides = (sets: Readonly<Record<string, unknown>>) => ({ tuning: [], content: Object.entries(sets).map(([p, value]) => ({ path: p.split("."), value })) });
/** A breaker's report, where its brief says to write it. */
const report = (run: string, seat: string) => {
  mkdirSync(join(run, "results/A7/r1/p0"), { recursive: true });
  writeFileSync(join(run, "results/A7/r1/p0", `${seat}.md`), "the second build went off on turn 3\n");
};
let n = 0;
const counter = () => Buffer.from([n++ & 255, (n * 7) & 255, (n * 13) & 255, (n * 29) & 255]);

describe("the planted builds, from the game's own content", () => {
  it.each(["four-dollars", "stub"])("%s: the inflated build wins alone with one starter card; the flattened one has no scaling left", async (id) => {
    const game = await gameOf(id);
    const inf = inflated(game)!;
    expect(game.content.starterDeck).toContain(inf.card);
    const big = applyOverrides(game, overrides(inf.content));
    const most = Math.max(...Object.values(game.content.enemies).map((e) => e.hp));
    const card = (big.content.cards as Readonly<Record<string, unknown>>)[inf.card] as { base: { cost: number; effect: { op: string; amount: unknown }[] } };
    expect(card.base.cost).toBe(0);
    expect(card.base.effect.find((op) => op.op === "damage")!.amount).toBeGreaterThan(most);
    const flat = flattened(game);
    if (flat !== null) {
      // Applied, the content holds no scaling amount: a second reading finds none.
      expect(flattened(applyOverrides(game, overrides(flat)))).toBeNull();
    }
  });

  it("plants a pair a breaker under blind names, seals the key outside the run folder, and unblinds it against its hash", async () => {
    const run = join(tmp, "runs", "four-dollars");
    const dir = join(tmp, "blind");
    mkdirSync(run, { recursive: true });
    const game = await gameOf("four-dollars");
    const lines = plant({ game: "four-dollars", gameDef: game, stage: "A7", round: 1, run, seats: ["player-breaker-a", "player-breaker-b"], now: "2026-12-08T00:00:00.000Z", dir, random: counter });
    expect(lines[0]).toMatch(/the blind paired test is planted for 2 breakers \(flattened and inflated\)/);
    const md = readFileSync(join(run, "blind/A7/r1/builds.md"), "utf8");
    expect(md).toContain("## player-breaker-a");
    // The breakers read names and commands, never what was planted.
    expect(md).not.toMatch(/flattened|inflated|base\b/);
    const names = [...md.matchAll(/`(b-[0-9a-f]{8})`:/g)].map((m) => m[1]!);
    expect(new Set(names).size).toBe(4);
    for (const b of names) expect(existsSync(join(dir, "four-dollars", `${b}.json`))).toBe(true);
    expect(readdirSync(join(run, "blind/A7/r1"))).toEqual(["builds.md"]);
    // Planted again for the same round: nothing changes, and the line is the same (an advance run twice prints the same).
    expect(plant({ game: "four-dollars", gameDef: game, stage: "A7", round: 1, run, seats: ["x"], now: "later", dir })).toEqual(lines);
    expect(readFileSync(join(run, "blind/A7/r1/builds.md"), "utf8")).toBe(md);

    // HC check (2026-12-08): the key went into the run folder whenever asked, so a seat could unblind the builds before
    // the breakers played them. It is refused until every breaker has written its report.
    expect(() => unblind({ game: "four-dollars", stage: "A7", round: 1, run, dir })).toThrow(/A7 round 1 is not unblinded before its breakers have reported: no report from player-breaker-a, player-breaker-b/);
    expect(existsSync(join(run, "blind/A7/r1/key.json"))).toBe(false);
    report(run, "player-breaker-a");
    expect(() => unblind({ game: "four-dollars", stage: "A7", round: 1, run, dir })).toThrow(/no report from player-breaker-b\b/);
    report(run, "player-breaker-b");
    const key = unblind({ game: "four-dollars", stage: "A7", round: 1, run, dir });
    expect(key.pairs.map((p) => p.builds.map((b) => b.kind).sort())).toEqual([["base", "flattened"], ["base", "inflated"]]);
    expect(JSON.parse(readFileSync(join(run, "blind/A7/r1/key.json"), "utf8"))).toEqual(key);
    // A key changed after the plant is refused.
    const kf = join(dir, "four-dollars", "A7-r1.key.json");
    writeFileSync(kf, readFileSync(kf, "utf8").replace("flattened", "inflated"));
    expect(() => unblind({ game: "four-dollars", stage: "A7", round: 1, run, dir })).toThrow(/not the one planted/);
  });

  it("is planted by advance for the players stage's breakers, and not for a round with none", async () => {
    const run = join(tmp, "runs2", "stub");
    mkdirSync(run, { recursive: true });
    const o = { game: "stub", runs: join(tmp, "runs2"), repo: tmp, harness: "", claude: "", now: "2026-12-08T00:00:00.000Z", workers: 1, launched: [], resume: null, blindDir: join(tmp, "blind2") };
    expect((await plantBlindPair(o, run, "A7", 1, "first"))[0]).toMatch(/the blind paired test is planted for 2 breakers/);
    expect(await plantBlindPair(o, run, "T5", 1, "first")).toEqual([]);
  });
});

describe("the session driver plays a blind build by name", () => {
  it("starts a run under the build, names it alone in the run's folder, and plays it on every later command", async () => {
    const dir = join(tmp, "blind3");
    const run = join(tmp, "runs3", "four-dollars");
    mkdirSync(run, { recursive: true });
    plant({ game: "four-dollars", gameDef: await gameOf("four-dollars"), stage: "A7", round: 1, run, seats: ["player-breaker-b"], now: "2026-12-08T00:00:00.000Z", dir, random: counter });
    report(run, "player-breaker-b");
    const key = unblind({ game: "four-dollars", stage: "A7", round: 1, run, dir });
    const planted = key.pairs[0]!.builds.find((b) => b.kind !== "base")!.name;
    const env = { ...process.env, YARD_BLIND_DIR: dir };
    const session = (args: readonly string[]) => spawnSync(process.execPath, ["packages/players/bin/session.ts", ...args], { cwd: YARD, encoding: "utf8", env });
    const a = join(tmp, "s-planted");
    const b = join(tmp, "s-plain");
    expect(session(["new", "--dir", a, "--seed", "1", "--hard", "--game", "four-dollars", "--build", planted]).status).toBe(0);
    expect(session(["new", "--dir", b, "--seed", "1", "--hard", "--game", "four-dollars"]).status).toBe(0);
    expect(JSON.parse(readFileSync(join(a, "build.json"), "utf8"))).toEqual({ name: planted });
    const hash = (d: string) => (JSON.parse(readFileSync(join(d, "session.json"), "utf8")) as { contentHash: string }).contentHash;
    expect(hash(a)).not.toBe(hash(b));
    expect(session(["show", "--dir", a]).status).toBe(0);
    expect(session(["new", "--dir", join(tmp, "s-x"), "--seed", "1", "--game", "four-dollars", "--build", "b-00000000"]).stderr).toMatch(/no blind build b-00000000 of four-dollars/);
  });
});
