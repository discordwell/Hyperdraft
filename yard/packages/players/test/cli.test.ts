// The session driver as a model player meets it: separate processes for
// new, act, show, replay, summary and check on one run folder.

import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { parseRunLog, replayRunLog, stateHash } from "@yard/protocol";
import { load } from "../src/index.ts";
import { quietPlay } from "./helpers.ts";
import { testDir } from "../../tmp/src/test.ts";

const BIN = fileURLToPath(new URL("../bin/session.ts", import.meta.url));
const run = (...args: string[]) => spawnSync("node", [BIN, ...args], { encoding: "utf8" });
const ok = (...args: string[]) => execFileSync("node", [BIN, ...args], { encoding: "utf8" });

describe("session CLI", () => {
  const dir = join(testDir("yard-cli-"), "run");

  // Promise: a run played over many calls is one run, and its record gives it again (2026-12-03).
  it("starts a run, acts, refuses a bad command without touching the run, replays and summarizes", () => {
    expect(ok("new", "--dir", dir, "--seed", "3")).toContain("== Screen after log line 0 ==");
    expect(run("new", "--dir", dir, "--seed", "3").status).toBe(1);
    // Before any passage, when the game's story starts, in its words (the first game states none: the chassis's line).
    expect(ok("story", "--dir", dir)).toBe("No story yet: it starts when the first case closes.\n");

    const first = quietPlay(load(noir, dir).state).name;
    const acted = ok("act", "--dir", dir, `${first}; end turn`);
    expect(acted).toContain(`[1] ${first}\n`);
    expect(acted).toContain("[2] end turn\n");
    expect(acted).toContain("== Screen after log line 2 ==");

    const state = readFileSync(join(dir, "state.json"), "utf8");
    const rejected = ok("act", "--dir", dir, "play Jab #99 -> Nobody");
    expect(rejected).toContain('Rejected command 1 of 1, "play Jab #99 -> Nobody"');
    expect(rejected).toContain("Actions:");
    expect(readFileSync(join(dir, "state.json"), "utf8")).toBe(state);
    expect(readFileSync(join(dir, "log.jsonl"), "utf8").trim().split("\n")).toHaveLength(2);

    expect(ok("replay", "--dir", dir)).toContain("Replayed lines 1 to 2 of 2 from seed 3: every hash matches.");
    expect(ok("replay", "--dir", dir, "--to", "1")).toContain("== Screen after log line 1 ==");
    const summary = JSON.parse(ok("summary", "--dir", dir)) as { result: string; lines: number; rejected: number; encounters: { turns: number }[] };
    expect(summary).toMatchObject({ result: "in progress", lines: 2, rejected: 1 });
    expect(summary.encounters[0]?.turns).toBe(2);
    expect(ok("show", "--dir", dir, "--all")).toContain("Deck (");
    // The session as a run log (BRIEF 5.13): the two actions, a model's, replaying to the session's state.
    const log = parseRunLog(readFileSync(join(dir, "runlog.jsonl"), "utf8"));
    expect(log.header.who.kind).toBe("model");
    expect(log.actions.map((x) => x.key)).toEqual(readFileSync(join(dir, "log.jsonl"), "utf8").trim().split("\n").map((l) => (JSON.parse(l) as { key: string }).key));
    const r = replayRunLog(noir, log);
    expect(r.ok && stateHash(r.state)).toBe(stateHash(load(noir, dir).state));
  });

  it("replay fails loudly with a non-zero exit on a tampered log", () => {
    const log = readFileSync(join(dir, "log.jsonl"), "utf8");
    writeFileSync(join(dir, "log.jsonl"), log.replace(/"after":"[0-9a-f]{16}"/, '"after":"ffffffffffffffff"'));
    const r = run("replay", "--dir", dir);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("REPLAY FAILED: line 1");
    writeFileSync(join(dir, "log.jsonl"), log);
  });

  it("check validates report.json against the schema and the log", () => {
    writeFileSync(join(dir, "report.json"), JSON.stringify({ result: { outcome: "won", summary: "x" }, observations: [], hardest: [], picks: [] }));
    const bad = run("check", "--dir", dir);
    expect(bad.status).toBe(1);
    expect(bad.stdout).toContain("hardest must hold exactly 3 decisions");
    const decision = { line: 1, decision: "which card first", why: "the intent was coming" };
    writeFileSync(
      join(dir, "report.json"),
      JSON.stringify({
        result: { outcome: "unfinished", summary: "Stopped on turn 2." },
        observations: [{ kind: "wording", line: 2, expected: "a card to say when its Block goes", happened: "it does not say" }],
        hardest: [decision, decision, decision],
        picks: [],
      }),
    );
    expect(ok("check", "--dir", dir)).toContain("is valid: 1 observations");
  });

  // Trunk check B, defect 3: the join kept the trunk's verb list without the retune's `turns`, so the usage offered
  // it and the driver refused it as an unknown command.
  it("turns prints the run's turn record", () => {
    const r = run("turns", "--dir", dir);
    expect(r.stderr).toBe("");
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("Run 3, regular: 2 actions, replayed with every hash checked.");
    expect(r.stdout).toMatch(/^D1 .* HP \d+/m);
  });

  it("answers every verb its usage lists", () => {
    const usage = run().stderr;
    const verbs = [...new Set([...usage.matchAll(/^ {2}session (\w+)/gm)].map((m) => m[1]))];
    expect(verbs).toContain("turns");
    for (const verb of verbs) expect(run(verb!, "--dir", join(dir, "absent"), "--seed", "x").stderr, verb).not.toContain("unknown command");
  });
});
