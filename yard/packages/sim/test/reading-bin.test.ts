// The reading command (bin/reading.ts) run whole on this tree with a fixture game, as the watch over hosted builds runs it:
// it plays for the time it is given, writes the page and its facts, and ends; read again, it plays no more.

import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import type { Facts } from "../src/reading.ts";
import { COMMITTED } from "./committed.ts";
import { row } from "./reading-world.ts";

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-reading-");
const { YARD_LOCK_COVER: _cover, YARD_LOCK_KIND: _kind, ...rest } = process.env;

const reading = (rows: string, minutes: number, ...more: string[]): Promise<{ readonly code: number | null; readonly said: string }> => {
  const flags = ["--game", "stub-map", "--tree", "--minutes", String(minutes), "--workers", "2", "--rows", join(dir, rows), "--to", join(dir, `${rows}-page`), ...more];
  const child = spawn(process.execPath, [join(YARD, "packages/sim/bin/reading.ts"), ...flags], { cwd: YARD, env: { ...rest, YARD_LOCK_DIR: join(dir, "lock") }, stdio: ["ignore", "ignore", "pipe", "ipc"] });
  let said = "";
  child.stderr!.on("data", (b: Buffer) => void (said += b.toString("utf8")));
  return new Promise((done) => child.on("close", (code) => done({ code, said })));
};

describe.skipIf(!COMMITTED)("reading", () => {
  it("plays a build for the time it is given, writes its page and facts, and ends", async () => {
    expect(await reading("a", 0.25)).toMatchObject({ code: 0 });
    const facts = JSON.parse(readFileSync(join(dir, "a-page/stub-map.json"), "utf8")) as Facts;
    expect(facts.players.map((p) => p.who)).toEqual(["strongest", "habits"]);
    const page = readFileSync(join(dir, "a-page/stub-map.md"), "utf8");
    expect(page).toContain(`- How: ${facts.runs} runs on Hard`);
    expect(page).toMatch(/\n- For this game's lead: .*`Game\.deckKinds`.*\n$/);
    // Given no more time, it reads the same runs again.
    const files = readdirSync(join(dir, "a"));
    expect(await reading("a", 0)).toMatchObject({ code: 0 });
    expect(readdirSync(join(dir, "a"))).toEqual(files);
    expect(readFileSync(join(dir, "a-page/stub-map.md"), "utf8")).toBe(page);

    // The build after it plays the same: a few runs tell that, its page stands with the words a person put there, and
    // neither build's plain runs are played on. It ends as soon as it knows; a full machine takes longer to get there.
    const before = execFileSync("git", ["rev-parse", "HEAD~1"], { cwd: YARD, encoding: "utf8" }).trim();
    writeFileSync(join(dir, "last.json"), JSON.stringify({ ...facts, commit: before }));
    writeFileSync(join(dir, "last.md"), page.replace("\n- How:", "\n- A person wrote this.\n- How:"));
    expect(await reading("c", 1, "--before", before, "--last", join(dir, "last.json"))).toMatchObject({ code: 0 });
    const [first, ...its] = readFileSync(join(dir, "c-page/stub-map.md"), "utf8").split("\n").filter((l) => l.startsWith("- "));
    expect(first).toMatch(new RegExp(`^- The same game as ${before.slice(0, 9)}, .*: \\d+ runs of both on the same seeds came out alike`));
    expect(its).toContain("- A person wrote this.");
    expect(its).toContain(page.split("\n").find((l) => l.startsWith("- How:")));
    const same = JSON.parse(readFileSync(join(dir, "c-page/stub-map.json"), "utf8")) as Facts;
    expect(same.same?.runs).toBeLessThan(facts.runs);
    expect(readdirSync(join(dir, "c")).filter((f) => f.startsWith("before-"))).toEqual([]);

    // A run or three of one that plays otherwise are too few to say anything: a page of many more stays, with a line that says so.
    writeFileSync(join(dir, "full.json"), JSON.stringify({ ...facts, commit: before, players: facts.players.map((p) => ({ ...p, runs: p.runs + 40 })) }));
    writeFileSync(join(dir, "full.md"), page);
    const [chunk] = readFileSync(join(dir, "a/given.jsonl"), "utf8").split("\n");
    const name = `${(JSON.parse(chunk!) as { file: string }).file}.jsonl`;
    const few = readFileSync(join(dir, "a", name), "utf8").trim().split("\n").slice(0, 3);
    mkdirSync(join(dir, "e"));
    writeFileSync(join(dir, "e/given.jsonl"), `${chunk}\n`);
    writeFileSync(join(dir, "e", name), few.map((r) => `${JSON.stringify({ ...(JSON.parse(r) as object), deck: ["else"] })}\n`).join(""));
    expect(await reading("e", 0, "--before", before, "--last", join(dir, "full.json"))).toMatchObject({ code: 0 });
    expect(JSON.parse(readFileSync(join(dir, "e-page/stub-map.json"), "utf8"))).toMatchObject({ commit: before, runs: facts.runs });
    const stays = readFileSync(join(dir, "e-page/stub-map.md"), "utf8").split("\n");
    expect(stays[2]).toMatch(new RegExp(`^- The build \\w{9}, hosted after this one, is not read: there was time for ${few.length} runs? only, too few to say anything of it\\. So this page stays\\.$`));
    expect(stays.toSpliced(2, 1).join("\n")).toBe(page);
    // Somebody put that page right meanwhile: written again, it is the page as it is by then that stays.
    writeFileSync(join(dir, "full.md"), page.replace("\n- How:", "\n- PUT RIGHT: a person wrote this.\n- How:"));
    expect(await reading("e", 0, "--before", before, "--last", join(dir, "full.json"))).toMatchObject({ code: 0 });
    expect(readFileSync(join(dir, "e-page/stub-map.md"), "utf8").split("\n").toSpliced(2, 1).join("\n")).toBe(readFileSync(join(dir, "full.md"), "utf8"));
  });

  it("a run that was given up is played once more with its search bounded, and counts", async () => {
    expect(await reading("d", 0.25)).toMatchObject({ code: 0 });
    // A chunk's first runs, two if it has them, as the runner leaves those it found no end to in time.
    const chunk = readdirSync(join(dir, "d")).find((f) => /^plain-.*\.jsonl$/.test(f) && readFileSync(join(dir, "d", f), "utf8").trim() !== "")!;
    const rows = readFileSync(join(dir, "d", chunk), "utf8").trim().split("\n");
    const gone = rows.slice(0, 2).map((r) => (JSON.parse(r) as { seed: number }).seed);
    writeFileSync(join(dir, "d", chunk), `${rows.slice(2).join("\n")}\n`);
    writeFileSync(join(dir, "d", `${chunk}.bad`), gone.map((seed) => `${JSON.stringify({ seed, why: "no end after 5 minutes" })}\n`).join(""));
    writeFileSync(join(dir, "d/spent.json"), JSON.stringify({ ms: 0 }));
    expect(await reading("d", 0.25)).toMatchObject({ code: 0 });
    const second = gone.map((seed) => JSON.parse(readFileSync(join(dir, "d", chunk.replace(".jsonl", `-bounded-${seed}.jsonl`)), "utf8")) as { seed: number; player: string });
    expect(second.map((r) => r.seed)).toEqual(gone);
    for (const r of second) expect(r.player).toMatch(/ --max-steps 5000$/);
    const facts = JSON.parse(readFileSync(join(dir, "d-page/stub-map.json"), "utf8")) as Facts;
    expect(facts.players.map((p) => p.unfinished)).toEqual(facts.players.map(() => 0));
    expect(facts.seeds!.flatMap((s) => s.runs.map((r) => r[0]))).toEqual(expect.arrayContaining(gone));
  });

  it("once the quick player is chosen, no slot goes to a run of the slow one that was left unfinished", async () => {
    mkdirSync(join(dir, "f"));
    writeFileSync(join(dir, "f/given.jsonl"), `${JSON.stringify({ file: "plain-strongest-0", arm: { arm: "plain", who: "strongest", quick: false }, seeds: "confirm", from: 0, runs: 1 })}\n`);
    writeFileSync(join(dir, "f/pilot.json"), JSON.stringify({ quick: true, runs: 3, strongestAlone: 0, quickAlone: 0, times: 12 }));
    expect(await reading("f", 0.25)).toMatchObject({ code: 0 });
    const its = readdirSync(join(dir, "f"));
    expect(its).not.toContain("plain-strongest-0.jsonl");
    expect(its.filter((f) => f.startsWith("plain-strongest-quick-"))).not.toEqual([]);
  });

  it("runs that an earlier version of the players left are owned up to where nothing is played, and else set aside and played again", async () => {
    // 2026-12-22: a page was written from forced runs whose player had been mended since, and what it was surest of did not hold.
    mkdirSync(join(dir, "h"));
    const file = "plain-strongest-0";
    const old = Array.from({ length: 30 }, (_, seed) => `${JSON.stringify(row({ seed, kit: "older" }))}\n`).join("");
    writeFileSync(join(dir, "h/given.jsonl"), `${JSON.stringify({ file, arm: { arm: "plain", who: "strongest", quick: false }, seeds: "confirm", from: 0, runs: 30 })}\n`);
    writeFileSync(join(dir, "h", `${file}.jsonl`), old);
    writeFileSync(join(dir, "h/spent.json"), JSON.stringify({ ms: 60_000 }));
    expect(await reading("h", 0)).toMatchObject({ code: 0 });
    expect(readFileSync(join(dir, "h-page/stub-map.md"), "utf8")).toContain("How: 30 runs on Hard in 1 minute. **They were played by an earlier version of the test players**");
    const r = await reading("h", 0.25);
    expect(r).toMatchObject({ code: 0 });
    expect(r.said).toContain("the 30 runs there were played by an earlier version of the test players: they are set aside in earlier-1");
    expect(readFileSync(join(dir, "h/earlier-1", `${file}.jsonl`), "utf8")).toBe(old);
    const facts = JSON.parse(readFileSync(join(dir, "h-page/stub-map.json"), "utf8")) as Facts;
    expect([facts.kit.includes("older"), facts.older]).toEqual([false, undefined]);
    // Its own runs it goes on from.
    expect(await reading("h", 0.25)).toMatchObject({ code: 0 });
    expect(readdirSync(join(dir, "h")).filter((f) => f.startsWith("earlier-"))).toEqual(["earlier-1"]);
  });

  it("a reading that ended before it had drawn enough to name a card draws on when it is given more time", async () => {
    mkdirSync(join(dir, "g"));
    writeFileSync(join(dir, "g/pilot.json"), JSON.stringify({ quick: false, runs: 3, strongestAlone: 0, quickAlone: 0, times: 1 }));
    writeFileSync(join(dir, "g/design.json"), JSON.stringify({ who: "strongest", cards: [], size: 1 }));
    expect(await reading("g", 0.25)).toMatchObject({ code: 0 });
    expect(readdirSync(join(dir, "g")).filter((f) => f.startsWith("drawn-"))).not.toEqual([]);
  });

  it("writes no page where no run was played, and says so", async () => {
    const r = await reading("b", 0);
    expect(r.code).toBe(1);
    expect(r.said).toContain("no run was played in the time");
    expect(existsSync(join(dir, "b-page/stub-map.md"))).toBe(false);
  });
});
