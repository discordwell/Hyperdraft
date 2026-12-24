// The command that plays builds (bin/play-build.ts), run whole on this tree with a fixture game: its rows are the runs the
// sim's own command plays; a run already in the file is not played again, one cut short is; a log gives its start back; a
// salt is another player's luck, the same each time; its players are who they are said to be; a commit is played as it was
// committed; and a command told how long it may take ends then, with what it has.

import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { CardId } from "@yard/core";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import { measuringRung } from "../../../harness/jobs/ladder.ts";
import { linkModules } from "../../../harness/run/on-build.ts";
import { readManifest } from "../../core/node/manifest.ts";
import { stateHash } from "../../protocol/src/index.ts";
import { loadShellClient } from "../../shell/node/load.ts";
import type { KitRow } from "../src/kit-row.ts";
import { readRows } from "../src/kit-row.ts";
import { testDir } from "../../tmp/src/test.ts";
import { ownLock } from "./own-lock.ts";
import { COMMITTED } from "./committed.ts";

ownLock();

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-play-build-");
const GAME = ["--game", "stub-map"];
/** A game whose page runs an engine of its own, with the run's state inside that engine's. */
const PAGED = "bench";

type Played = { readonly code: number | null; readonly said: string };
const playIn = (yard: string, out: string, flags: readonly string[]): Played => {
  const r = spawnSync(process.execPath, ["packages/sim/bin/play-build.ts", ...(flags.includes("--game") ? [] : GAME), "--workers", "2", "--out", join(dir, out), ...flags], { cwd: yard, encoding: "utf8", env: { ...process.env, YARD_BUILDS: join(dir, "builds") } });
  return { code: r.status, said: `${r.stdout}${r.stderr}` };
};
const play = (out: string, ...flags: string[]): Played => playIn(YARD, out, ["--tree", ...flags]);
const rowsOf = (out: string): KitRow[] => readRows(readFileSync(join(dir, out), "utf8"));
/** Rows by run, without what may differ between two plays of one run. */
const same = (rows: readonly KitRow[]) => rows.map(({ seconds: _s, ...r }) => r).sort((a, b) => a.seed - b.seed || a.salt - b.salt);

/** A repository of its own under this name, with what a run is played from, committed. */
function aBuild(name: string): { readonly yard: string; readonly git: (...args: string[]) => string } {
  const repo = join(dir, name);
  const yard = join(repo, "yard");
  for (const d of ["package.json", "packages", "harness", "games/stub-map"]) cpSync(join(YARD, d), join(yard, d), { recursive: true, filter: (f) => !["node_modules", "public", "test"].includes(basename(f)) });
  const git = (...args: string[]): string => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args], { cwd: repo, encoding: "utf8", env: { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" } });
  git("init", "-q");
  writeFileSync(join(repo, ".gitignore"), "node_modules\n");
  git("add", "-A");
  git("commit", "-qm", "a build");
  linkModules(yard, YARD);
  return { yard, git };
}

describe.skipIf(!COMMITTED)("play-build", () => {
  it("plays the runs the sim's own command plays, writes each once, and goes on where a killed command stopped", () => {
    const flags = ["--bot", "random", "--hard", "--seeds", "dev", "--from", "2", "--runs", "6"];
    execFileSync(process.execPath, ["packages/sim/bin/sim-runs.ts", ...GAME, ...flags, "--workers", "0", "--out", join(dir, "sim.json")], { cwd: YARD, stdio: "ignore" });
    const sim = (JSON.parse(readFileSync(join(dir, "sim.json"), "utf8")) as { rows: { seed: number; result: string; act: number; day: number; fightHp: number[] }[] }).rows;
    const mine = ["--player", "--bot random", "--from", "2", "--runs", "6"];
    expect(play("a.jsonl", ...mine)).toMatchObject({ code: 0 });
    const whole = rowsOf("a.jsonl");
    expect(same(whole).map((r) => [r.seed, r.result, r.act, r.day, r.fights.map((f) => f.hpOut)])).toEqual(sim.map((r) => [r.seed, r.result, r.act, r.day, r.fightHp]));
    // Killed as it wrote its fifth row: four whole rows and a piece of one.
    const lines = readFileSync(join(dir, "a.jsonl"), "utf8").split("\n");
    writeFileSync(join(dir, "b.jsonl"), `${lines.slice(0, 4).join("\n")}\n${lines[4]!.slice(0, 200)}`);
    const again = play("b.jsonl", ...mine);
    expect(again.said).toContain("4 of 6 runs are in");
    expect(same(rowsOf("b.jsonl"))).toEqual(same(whole));
    // Nothing left to play: nothing is written.
    const text = readFileSync(join(dir, "b.jsonl"), "utf8");
    expect(play("b.jsonl", ...mine)).toMatchObject({ code: 0 });
    expect(readFileSync(join(dir, "b.jsonl"), "utf8")).toBe(text);
    expect(existsSync(join(dir, "b.jsonl.lock"))).toBe(false);
  });

  it("starts a run where a log started it, and leaves out another game's logs and those too short", () => {
    execFileSync(process.execPath, ["packages/sim/bin/sim-runs.ts", ...GAME, "--bot", "greedy", "--runs", "3", "--workers", "0", "--out", join(dir, "logged.json"), "--runlog", join(dir, "logs")], { cwd: YARD, stdio: "ignore" });
    const head = { t: "head", format: 1, game: "another", runId: "r-1", setup: { seed: 5, difficulty: "hard" } };
    writeFileSync(join(dir, "logs/other.jsonl"), `${JSON.stringify(head)}\n`);
    writeFileSync(join(dir, "logs/short.jsonl"), `${JSON.stringify({ ...head, game: "stub-map", runId: "r-2" })}\n`);
    writeFileSync(join(dir, "logs/broken.jsonl"), "{");
    const r = play("s.jsonl", "--player", "--bot greedy", "--starts", join(dir, "logs"), "--min-actions", "5");
    expect(r.said).toContain("3 starts; left out: 1 of another game, 1 under 5 actions, 1 not a run log");
    const rows = rowsOf("s.jsonl");
    expect(rows.map((x) => [x.difficulty, x.sameStart, x.start?.startsWith("r-")])).toEqual([1, 2, 3].map(() => ["regular", true, true]));
    const sim = (JSON.parse(readFileSync(join(dir, "logged.json"), "utf8")) as { rows: { seed: number; act: number; day: number }[] }).rows;
    expect(same(rows).map((x) => [x.seed, x.act, x.day])).toEqual(sim.map((x) => [x.seed, x.act, x.day]));
  });

  it("knows a run that began where its log did, for a game whose page has an engine of its own", async () => {
    const { engine } = await loadShellClient(readManifest(PAGED));
    const setup = { seed: 5, difficulty: "hard", coldOpen: "", profile: engine.profiles.fresh };
    const began = stateHash(engine.newRun({ seed: 5, difficulty: "hard", variant: null }, engine.profiles.fresh));
    mkdirSync(join(dir, "paged"));
    for (const [runId, start] of [["r-1", began], ["r-2", "0123456789abcdef"]] as const) writeFileSync(join(dir, `paged/${runId}.jsonl`), `${JSON.stringify({ t: "head", format: 1, game: PAGED, runId, setup, start })}\n`);
    const r = play("p.jsonl", "--game", PAGED, "--player", "--bot random", "--starts", join(dir, "paged"));
    expect(rowsOf("p.jsonl").map((x) => [x.start, x.sameStart]).sort()).toEqual([["r-1", true], ["r-2", false]]);
    expect(r.said).toContain("1 of 2 began in the state their log did");
  });

  it("plays each start once a salt: 0 as the sim plays it, another with other luck of its own, the same every time", () => {
    const mine = ["--player", "--bot random", "--runs", "4", "--salts", "3", "--regular"];
    expect(play("c.jsonl", ...mine)).toMatchObject({ code: 0 });
    expect(play("d.jsonl", ...mine)).toMatchObject({ code: 0 });
    const rows = same(rowsOf("c.jsonl"));
    expect(rows).toEqual(same(rowsOf("d.jsonl")));
    expect(rows.map((r) => r.salt)).toEqual([0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]);
    const hp = (salt: number) => rows.filter((r) => r.salt === salt).map((r) => r.fights.map((f) => f.hpOut));
    expect(hp(1)).not.toEqual(hp(0));
    expect(hp(2)).not.toEqual(hp(1));
  });

  it("plays a route by the numbers read from its own rows, as the sim's own command does, and says which numbers", () => {
    const random = ["--player", "--bot random", "--runs", "150"];
    expect(play("own.jsonl", ...random).code).toBe(0);
    const numbers = join(dir, "numbers.json");
    const read = execFileSync(process.execPath, ["packages/sim/bin/route-numbers.ts", join(dir, "own.jsonl"), "--out", numbers], { cwd: YARD, encoding: "utf8" });
    expect(read).toMatch(/--bot random on stub-map .*150 runs\nact 1: a bad hard fight/);
    const route = ["--route", "priced-rests", "--route-numbers", numbers];
    expect(play("priced.jsonl", ...random, ...route).code).toBe(0);
    const rows = same(rowsOf("priced.jsonl"));
    expect(rows[0]).toMatchObject({ player: expect.stringMatching(/^--bot random --route priced-rests --route-numbers \w{8}$/) as string, plays: "--bot random --route priced-rests" });
    expect(rows.map((r) => r.fights)).not.toEqual(same(rowsOf("own.jsonl")).map((r) => r.fights));
    execFileSync(process.execPath, ["packages/sim/bin/sim-runs.ts", ...GAME, "--bot", "random", "--hard", "--runs", "150", "--workers", "0", "--out", join(dir, "sim-priced.json"), ...route], { cwd: YARD, stdio: "ignore" });
    const sim = (JSON.parse(readFileSync(join(dir, "sim-priced.json"), "utf8")) as { rows: { fightHp: number[] }[] }).rows;
    expect(rows.map((r) => r.fights.map((f) => f.hpOut))).toEqual(sim.map((r) => r.fightHp));
    expect(play("none.jsonl", ...random, "--route", "priced").said).toContain("--route-numbers FILE");
    writeFileSync(join(dir, "empty.jsonl"), "");
    for (const [file, why] of [["empty.jsonl", "no runs"], ["no-such.jsonl", "there is no file"]] as const) {
      const r = spawnSync(process.execPath, ["packages/sim/bin/route-numbers.ts", join(dir, file), "--out", join(dir, "nothing.json")], { cwd: YARD, encoding: "utf8" });
      expect([r.status, r.stderr.trim().split("\n")]).toEqual([1, [expect.stringContaining(why)]]);
      expect(existsSync(join(dir, "nothing.json"))).toBe(false);
    }
    const others = join(dir, "others.json");
    writeFileSync(others, readFileSync(numbers, "utf8").replace('"stub-map"', '"another"'));
    expect(play("none.jsonl", ...random, "--route", "priced", "--route-numbers", others).said).toContain("numbers are another's");
  }, 120_000);

  it("plays the bold road with no numbers, and says so in its rows", () => {
    const random = ["--player", "--bot random", "--runs", "30"];
    expect(play("not-bold.jsonl", ...random).code).toBe(0);
    expect(play("bold.jsonl", ...random, "--route", "bold:0.4,0.5").code).toBe(0);
    const rows = same(rowsOf("bold.jsonl"));
    expect(rows[0]).toMatchObject({ player: "--bot random --route bold:0.4,0.5" });
    expect(rows.map((r) => r.fights)).not.toEqual(same(rowsOf("not-bold.jsonl")).map((r) => r.fights));
    expect(play("none.jsonl", ...random, "--route", "bold", "--route-numbers", join(dir, "bold.jsonl")).said).toContain("goes with --route priced");
    expect(play("none.jsonl", ...random, "--route", "bolder").said).toContain("--route takes bold");
  }, 60_000);

  // What the rule does at a camp is camp.test.ts's: this game has none where both are open.
  it("lays the camp by a rule on a player, says so in its rows, and refuses a share that is none", () => {
    const random = ["--player", "--bot random", "--runs", "2"];
    expect(play("camp.jsonl", ...random, "--camp", "0").code).toBe(0);
    expect(rowsOf("camp.jsonl").map((r) => r.player)).toEqual(["--bot random --camp 0", "--bot random --camp 0"]);
    expect(play("none.jsonl", ...random, "--camp", "half").said).toContain("--camp takes a share");
  }, 60_000);

  it("writes what each turn came to and changes no run by it", () => {
    const random = ["--player", "--bot random", "--runs", "6"];
    expect(play("quiet.jsonl", ...random).code).toBe(0);
    expect(play("acts.jsonl", ...random, "--acts").code).toBe(0);
    const [quiet, acts] = [same(rowsOf("quiet.jsonl")), same(rowsOf("acts.jsonl"))];
    expect(acts.map(({ acts: _, ...r }) => r)).toEqual(quiet);
    for (const r of acts) expect(r.acts!.turns.filter((t) => t.turn === 1)).toHaveLength(r.fights.length);
  }, 60_000);

  it("turns a choice of a player round, says so in its rows, and refuses words that name none", () => {
    const random = ["--player", "--bot random", "--runs", "6", "--acts"];
    expect(play("turned.jsonl", ...random, "--turned", "always skipCard").code).toBe(0);
    const rows = rowsOf("turned.jsonl");
    const took = (rs: typeof rows): string[] => rs.flatMap((r) => r.acts!.chose.filter((c) => c.open.includes("skipCard")).map((c) => c.took));
    expect(rows[0]!.player).toBe("--bot random --turned always skipCard");
    expect(new Set(took(rows))).toEqual(new Set(["skipCard"]));
    expect(new Set(took(rowsOf("acts.jsonl"))).size).toBeGreaterThan(1);
    expect(play("none.jsonl", ...random, "--turned", "rather skipCard").said).toContain("--turned takes never");
  }, 60_000);

  // What it overlooks in a turn is overlooks.test.ts's.
  it("has a player overlook things in its fights, beside its habits and in a fight set up by hand, the same twice, and says so in its rows", () => {
    const who = ["--player", "--bot greedy", "--habits", "full", "--runs", "3"];
    expect(play("sees.jsonl", ...who).code).toBe(0);
    for (const out of ["overlooks.jsonl", "overlooks-again.jsonl"]) expect(play(out, ...who, "--overlooks", "2").code).toBe(0);
    const [sees, overlooks] = [rowsOf("sees.jsonl"), rowsOf("overlooks.jsonl")];
    expect(overlooks[0]!.player).toBe("--bot greedy --habits full --overlooks 2");
    expect(same(rowsOf("overlooks-again.jsonl"))).toEqual(same(overlooks));
    expect(same(overlooks).map((r) => r.fights)).not.toEqual(same(sees).map((r) => r.fights));
    const deck = Object.keys(stubMap.content.cards).filter((c) => stubMap.content.cards[c as CardId]!.rarity === "starter");
    writeFileSync(join(dir, "overlooks.json"), JSON.stringify([{ id: "one", case: Object.keys(stubMap.content.cases)[0], deck: [...deck, ...deck, ...deck] }]));
    expect(play("overlooks-at.jsonl", "--player", "--bot greedy", "--runs", "2", "--overlooks", "1", "--positions", join(dir, "overlooks.json")).code).toBe(0);
    expect(rowsOf("overlooks-at.jsonl").map((r) => [r.player, r.start])).toEqual([["--bot greedy --overlooks 1", "one"], ["--bot greedy --overlooks 1", "one"]]);
    expect(play("none.jsonl", ...who, "--overlooks", "some").said).toContain("--overlooks takes how many things");
  }, 60_000);

  it("goes through runs again by their own actions, whoever is named as the player", () => {
    const again = play("again.jsonl", "--player", "--bot greedy", "--acts", "--again", join(dir, "acts.jsonl"));
    expect(again.code).toBe(0);
    const [first, second] = [same(rowsOf("acts.jsonl")), same(rowsOf("again.jsonl"))];
    const ran = (rs: typeof first) => rs.map(({ plays: _, player: __, ...r }) => r);
    expect(ran(second)).toEqual(ran(first));
    expect(play("no.jsonl", "--player", "--bot greedy", "--again", join(dir, "quiet.jsonl")).said).toContain("holds no run with its actions");
  }, 60_000);

  it("begins a run's fight anew: as it came to be it is the run's own, and a thing given is there or, where the run had it, is not", () => {
    const player = ["--player", "--bot greedy"];
    expect(play("whole.jsonl", ...player, "--runs", "6", "--acts").code).toBe(0);
    const runs = rowsOf("whole.jsonl");
    const relics = Object.keys(stubMap.content.relics);
    const things = [...relics.map((r) => ({ id: r, relics: [r] })), { id: "a card", cards: [`${stubMap.content.starterDeck[0]}+`] }, { id: "never", relics: [relics[0]], acts: [9] }];
    writeFileSync(join(dir, "given.json"), JSON.stringify(things));
    const given = ["--again", join(dir, "whole.jsonl"), "--given", join(dir, "given.json"), "--tiers", "normal,elite", "--each", "3"];
    expect(play("given.jsonl", ...player, "--acts", ...given).code).toBe(0);
    const rows = rowsOf("given.jsonl");
    const came = rows.filter((r) => !r.start!.includes(" | "));
    expect(came.length).toBeGreaterThan(3);
    for (const r of came) expect(runs.find((x) => x.seed === r.seed)!.fights).toContainEqual(r.fights[0]);
    const its = rows.filter((r) => r.start!.includes(" | ")).map((r) => ({ thing: r.start!.split(" | ")[1]!, had: r.had === true, held: r.fights[0]!.held!.relics }));
    expect(its).toHaveLength(came.length * (relics.length + 1));
    for (const g of its.filter((x) => x.thing !== "a card")) expect(g.held.includes(g.thing)).toBe(!g.had);
    const deckOf = (r: KitRow): readonly string[] => r.fights[0]!.held!.deck;
    for (const r of rows.filter((x) => x.start!.endsWith("| a card"))) expect([...deckOf(r)].sort()).toEqual([...deckOf(came.find((c) => r.start!.startsWith(`${c.start} |`))!), `${stubMap.content.starterDeck[0]}+`].sort());
    expect(play("none.jsonl", ...player, "--given", join(dir, "given.json")).said).toContain("--given needs --again ROWS");
    const refused = (rows: string, things: string, ...more: string[]): Played => play("none.jsonl", ...player, "--again", join(dir, rows), "--given", join(dir, things), ...more);
    expect(refused("whole.jsonl", "given.json", "--tiers", "bos")).toMatchObject({ code: 1, said: expect.stringContaining("--tiers takes normal, elite, boss, with commas between, not bos") });
    writeFileSync(join(dir, "nothing.json"), "[]");
    expect(refused("whole.jsonl", "nothing.json")).toMatchObject({ code: 1, said: expect.stringContaining("names no thing to give") });
    writeFileSync(join(dir, "two.jsonl"), readFileSync(join(dir, "whole.jsonl"), "utf8").repeat(2));
    expect(refused("two.jsonl", "given.json")).toMatchObject({ code: 1, said: expect.stringContaining("more than one run of a seed") });
  }, 60_000);

  it("plays a fight set up by hand, by the player and by the line that goes with it", () => {
    const deck = Object.keys(stubMap.content.cards).filter((c) => stubMap.content.cards[c as CardId]!.rarity === "starter");
    const at = { id: "one", case: Object.keys(stubMap.content.cases)[0], deck: [...deck, ...deck, ...deck], hand: [deck[0], deck[1]], turns: 1, foes: [500], mech: { gathered: { n: 3 } } };
    writeFileSync(join(dir, "positions.json"), JSON.stringify([{ ...at, line: [[deck[1]]] }]));
    expect(play("positions.jsonl", "--player", "--bot greedy", "--runs", "2", "--acts", "--positions", join(dir, "positions.json")).code).toBe(0);
    const rows = rowsOf("positions.jsonl");
    expect(rows.map((r) => r.start).sort()).toEqual(["one", "one", "one by the line", "one by the line"]);
    for (const r of rows) expect(r.acts!.turns).toMatchObject([{ turn: 1, fresh: 2 }]);
    for (const r of rows) expect(r.mech).toMatchObject({ gathered: { n: 3 } });
    for (const r of rows.filter((x) => x.start === "one by the line")) expect(r.acts!.turns[0]!.did).toEqual([deck[1]]);
  }, 60_000);

  it("refuses a file whose runs under that name were another player's, and flags that are no player's", () => {
    expect(play("e.jsonl", "--player", "strongest", "--runs", "1")).toMatchObject({ code: 0 });
    const row = rowsOf("e.jsonl")[0]!;
    writeFileSync(join(dir, "e.jsonl"), `${JSON.stringify({ ...row, plays: "--bot greedy" })}\n`);
    const r = play("e.jsonl", "--player", "strongest", "--runs", "2");
    expect(r.code).toBe(1);
    expect(r.said).toContain("write to a new file");
    expect(rowsOf("e.jsonl").length).toBe(1);
    expect(play("f.jsonl", "--player", "--bot greedy --hard", "--runs", "1").said).toContain("--hard says which runs to play");
    expect(play("f.jsonl", "--player", "strongest", "--habits", "none", "--runs", "1").said).toContain("--habits takes");
  });

  it("plays the build's own measuring player as the strongest, and habits do otherwise than it at a rest or a hard fight", () => {
    expect(play("strongest.jsonl", "--player", "strongest", "--runs", "6")).toMatchObject({ code: 0 });
    expect(play("habits.jsonl", "--player", "habits", "--runs", "6")).toMatchObject({ code: 0 });
    const [strongest, habits] = [same(rowsOf("strongest.jsonl")), same(rowsOf("habits.jsonl"))];
    const flags = measuringRung(readManifest("stub-map"))!.flags.join(" ");
    expect(strongest.map((r) => r.plays)).toEqual(strongest.map(() => flags));
    expect(habits.every((r) => r.plays.startsWith(`${flags} --habits `))).toBe(true);
    const chose = (rows: typeof habits) => rows.map((r) => [r.rests.map((x) => x.chose), r.forks.map((f) => f.took)]);
    expect(chose(habits)).not.toEqual(chose(strongest));
  });

  it("has the strongest player take up what it was measured to win more by, and nobody else: flags where the build's sim takes them, a route on the build and the difficulty of its trial", () => {
    const { yard, git } = aBuild("routed");
    const commit = (what: string): string => (git("commit", "-qam", what), git("rev-parse", "HEAD").trim());
    // A build from before the sim had the flag, and one with it.
    const cli = join(yard, "packages/sim/src/cli.ts");
    const now = readFileSync(cli, "utf8");
    writeFileSync(cli, now.replace('case "--boss-c3":', 'case "--not-yet":'));
    const old = commit("before the flag");
    writeFileSync(cli, now);
    const build = commit("with the flag");
    const numbers = join(yard, "packages/sim/players/route/stub-map.json");
    mkdirSync(join(numbers, ".."), { recursive: true });
    const act = { hard: 30, plain: 6, boss: 20, from: { hard: 50, plain: 50, boss: 50 } };
    writeFileSync(numbers, JSON.stringify({ v: 1, game: "stub-map", commit: build, player: "strongest", difficulty: "hard", runs: 50, reserve: 0.25, acts: { 1: act, 2: act, 3: act } }));
    const flags = "--bot t2 --boss-c3 2,1,1";
    const trial = { laid: "--route priced-rests", on: `strongest ${flags}`, build, pairs: 40, own: 22, with: 32, points: 25, interval: [9.7, 40.3], p: 0.006, numbers: "route/stub-map.json" };
    writeFileSync(join(yard, "packages/sim/players/strongest.json"), JSON.stringify({ games: { "stub-map": { player: "strongest", flags, build, wins: { won: 1, of: 2 }, tried: [trial] } } }));
    const played = (name: string, ...more: string[]) => {
      const r = playIn(yard, `routed-${name}.jsonl`, ["--runs", "4", ...more]);
      expect(r, r.said).toMatchObject({ code: 0 });
      return { said: r.said, rows: same(rowsOf(`routed-${name}.jsonl`)) };
    };
    const its = played("its", "--commit", build, "--player", "strongest");
    expect(its.said).toContain("goes by the route priced-rests");
    expect(its.rows).toEqual(played("asked", "--commit", build, "--player", `strongest ${flags}`, "--route", "priced-rests", "--route-numbers", numbers).rows);
    const laid = (rows: readonly Pick<KitRow, "player" | "plays">[]) => [...new Set(rows.map((r) => `${r.player} | ${r.plays}`.match(/--route \S+|--boss-c3/g)?.join(" ") ?? "none"))];
    expect(laid(its.rows)).toEqual(["--boss-c3 --route priced-rests --boss-c3 --route priced-rests"]);
    const own = played("own", "--commit", build, "--player", "strongest --bot p4", "--route", "own");
    expect(own.rows.map((r) => r.fights)).not.toEqual(its.rows.map((r) => r.fights));
    expect([laid(own.rows), laid(played("habits", "--commit", build, "--player", "habits").rows)]).toEqual([["none"], ["none"]]);
    expect(laid(played("regular", "--commit", build, "--player", "strongest", "--regular").rows)).toEqual(["--boss-c3 --boss-c3"]);
    const before = played("old", "--commit", old, "--player", "strongest");
    expect(before.said).toContain(`its sim does not take ${flags}`);
    expect([laid(before.rows), before.rows.map((r) => r.player)]).toEqual([["none"], Array(4).fill("strongest")]);
  }, 180_000);

  it("has the strongest player draft by trials where it was measured to win more so, on any build; not by --draft own, on Regular, or beside cards it is told", () => {
    const { yard, git } = aBuild("drafted");
    const build = git("rev-parse", "HEAD").trim();
    const trial = { laid: "--draft trials", on: "strongest --bot t2", build: "another", pairs: 60, own: 21, with: 34, points: 21.7, interval: [8.4, 34.9], p: 0.004 };
    mkdirSync(join(yard, "packages/sim/players"), { recursive: true });
    writeFileSync(join(yard, "packages/sim/players/strongest.json"), JSON.stringify({ games: { "stub-map": { player: "strongest", build, wins: { won: 1, of: 2 }, tried: [trial] } } }));
    const cards = join(dir, "told.json");
    writeFileSync(cards, JSON.stringify({ v: 1, game: "scaffold", runs: 400, none: 0, worth: { scaffold_strike: 0.1 } }));
    const played = (name: string, ...more: string[]) => {
      const r = playIn(yard, `drafted-${name}.jsonl`, ["--commit", build, "--runs", "2", ...more]);
      expect(r, r.said).toMatchObject({ code: 0 });
      const rows = same(rowsOf(`drafted-${name}.jsonl`));
      return { said: r.said, rows, trials: rows.map((x) => x.player.includes("--draft trials")) };
    };
    const its = played("its", "--player", "strongest --bot t2");
    expect(its.said).toContain("drafts by trials");
    expect(its.rows).toEqual(played("asked", "--player", "strongest --bot t2", "--draft", "trials").rows);
    expect(its.trials).toEqual([true, true]);
    const others = [["own", "--player", "strongest --bot t2", "--draft", "own"], ["regular", "--player", "strongest --bot t2", "--regular"], ["told", "--player", "strongest --bot t2", "--cards", cards], ["other", "--player", "strongest --bot greedy"]] as const;
    for (const [name, ...more] of others) expect([name, played(name, ...more).trials]).toEqual([name, [false, false]]);
  }, 180_000);

  it("plays a commit as it was committed, whatever the tree holds now", () => {
    const { yard, git } = aBuild("repo");
    const map = join(yard, "games/stub-map/content/index.ts");
    writeFileSync(map, readFileSync(map, "utf8").replace("rows: 6,", "rows: 3,"));
    const mine = ["--player", "--bot random", "--runs", "3"];
    expect(play("here.jsonl", ...mine)).toMatchObject({ code: 0 });
    expect(playIn(yard, "commit.jsonl", ["--commit", "HEAD", ...mine])).toMatchObject({ code: 0 });
    expect(playIn(yard, "changed.jsonl", ["--tree", ...mine])).toMatchObject({ code: 0 });
    const runs = (out: string) => same(rowsOf(out)).map(({ commit: _c, ...r }) => r);
    expect(runs("commit.jsonl")).toEqual(runs("here.jsonl"));
    expect(runs("changed.jsonl")).not.toEqual(runs("here.jsonl"));
    const head = git("rev-parse", "HEAD").trim();
    expect(rowsOf("commit.jsonl").map((r) => r.commit)).toEqual([head, head, head]);
    expect(rowsOf("changed.jsonl")[0]!.commit).toMatch(new RegExp(`^${head}-dirty-`));
  });

  it("plays the build under a tuning it names, says so in its rows, goes through them again under it, and refuses a name it has not", () => {
    const { yard } = aBuild("tuned");
    const map = join(yard, "games/stub-map/content/index.ts");
    const list = `[{ name: "base", title: "Base", about: "", sets: {} }, { name: "poor", title: "Poor", about: "", measure: true, sets: { "economy.startGold": 1 } }]`;
    writeFileSync(map, readFileSync(map, "utf8").replace("{ ...scaffold, content };", `{ ...scaffold, content, tunings: { base: content, list: ${list} } } as unknown as Game;`));
    const mine = ["--tree", "--player", "--bot random", "--runs", "2"];
    const first = (out: string) => rowsOf(out).map((r) => [r.tuning, r.fights[0]!.held!.gold]);
    // One file holds a run once a tuning.
    expect(playIn(yard, "u.jsonl", mine)).toMatchObject({ code: 0 });
    const whole = first("u.jsonl");
    expect(playIn(yard, "u.jsonl", [...mine, "--tuning", "poor", "--acts"])).toMatchObject({ code: 0, said: expect.stringContaining("under poor") });
    expect(first("u.jsonl")).toEqual([...whole, ["poor", 1], ["poor", 1]]);
    expect(whole.every(([tuning, gold]) => tuning === undefined && Number(gold) > 1)).toBe(true);
    expect(playIn(yard, "v.jsonl", ["--tree", "--player", "--bot greedy", "--again", join(dir, "u.jsonl")])).toMatchObject({ code: 0 });
    const ends = (rows: readonly KitRow[]) => same(rows).map((r) => [r.seed, r.tuning, r.result, r.act, r.day, r.fights.map((f) => f.hpOut)]);
    expect(ends(rowsOf("v.jsonl"))).toEqual(ends(rowsOf("u.jsonl").slice(2)));
    const not = playIn(yard, "n.jsonl", [...mine, "--tuning", "rich"]);
    expect([not.code, not.said.trim()]).toEqual([1, 'this build of stub-map has no tuning "rich": it has base, poor']);
  });

  it("ends when its minutes are up, with the rows it has and how many of how many they are", () => {
    const r = play("t.jsonl", "--player", "--bot random", "--runs", "10000", "--minutes", "0.1");
    expect(r.code).toBe(0);
    const n = rowsOf("t.jsonl").length;
    expect(n).toBeLessThan(10_000);
    expect(r.said).toContain(`stopped by --minutes 0.1: ${n} of 10000 runs played`);
    expect(existsSync(join(dir, "t.jsonl.bad"))).toBe(false);
  });

  it("ends each run as its Nth fight ends, plays that far as the whole run does, and says so in its rows", () => {
    const mine = ["--player", "expert", "--runs", "4"];
    expect(play("first-whole.jsonl", ...mine).code).toBe(0);
    expect(play("first-two.jsonl", ...mine, "--fights", "2").code).toBe(0);
    const whole = same(rowsOf("first-whole.jsonl")), two = same(rowsOf("first-two.jsonl"));
    expect(whole.some((r) => r.fights.length > 2)).toBe(true);
    expect(two.map((r) => r.fights)).toEqual(whole.map((r) => r.fights.slice(0, 2)));
    expect(two.map((r) => r.result)).toEqual(whole.map((r) => (r.fights.length > 2 ? "capped" : r.result)));
    expect(new Set(two.map((r) => r.player))).toEqual(new Set(["expert --fights 2"]));
  });

  it("says in one line what is wrong with what it was asked for", () => {
    const said = (...flags: string[]) => {
      const r = play("w.jsonl", ...flags);
      return [r.code, r.said.trim().split("\n").length, r.said.trim()];
    };
    const numbers = join(dir, "numbers.json");
    writeFileSync(numbers, "{}");
    expect(said("--player", "")).toEqual([1, 1, expect.stringContaining("--player names nobody")]);
    expect(said("--player", "strongest", "--starts", join(dir, "no-such"))).toEqual([1, 1, expect.stringContaining("there is no folder")]);
    expect(said("--player", "strongest", "--from", "9999", "--runs", "5")).toEqual([1, 1, expect.stringContaining("goes past them")]);
    expect(said("--player", "strongest", "--route-numbers", numbers)).toEqual([1, 1, expect.stringContaining("goes with --route")]);
    expect(said("--player", "strongest", "--route", "priced", "--route-numbers", join(dir, "no-such.json"))).toEqual([1, 1, expect.stringContaining("there is no file")]);
    expect(said("--player", "strongest", "--minutes", "soon")).toEqual([1, 1, expect.stringContaining("--minutes needs a number")]);
    expect(existsSync(join(dir, "w.jsonl"))).toBe(false);
  });
});
