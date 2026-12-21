// A stage whose work the game's client follows (ask A1-client-follows, 2026-12-12). The second game's rules stage made
// the run a map with an opening choice, passed its gate, and failed its end on 115 client tests its gameplay lane could
// not write; the session placed a note that widened the lane by hand. Now the graph says which stages the client
// follows (T4, T5, A1, A4): such a stage holds the client's folder beside its lane's paths, its gate runs the client's
// suite as a gate of its own, and its brief says so from its first round. On a scratch repository with a bare remote.

import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { stageOf } from "../../graph.ts";
import { readAsks } from "../../run/asks.ts";
import { CLIENT_CHECK } from "../../run/client-suite.ts";
import { checkpoint, clientAtGate, endStage, stagePaths, startStage } from "../../run/stage.ts";
import { readVerdicts } from "../../run/state.ts";
import { type VerdictFile, verdictDir } from "../../run/verdict.ts";
import { CONFIG_DIR, type Scratch, run as git, scratch, write } from "./scratch.ts";
import { readFileSync } from "node:fs";

const YARD = join(import.meta.dirname, "../..", "..");
const made: Scratch[] = [];
afterAll(() => {
  made.forEach((s) => s.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const OPS = (ops: readonly string[]) => `export type Op = ${ops.map((o) => JSON.stringify(o)).join(" | ")};\n`;
const CLIENT = (known: readonly string[]) => `import type { Op } from "../content/rules.ts";
export function opLine(op: Op): string {
  switch (op) {
${known.map((k) => `    case ${JSON.stringify(k)}:\n      return ${JSON.stringify(k)};`).join("\n")}
    default: {
      const none: never = op;
      return none;
    }
  }
}
`;
const TSCONFIG = JSON.stringify({ compilerOptions: { strict: true, noEmit: true, module: "esnext", moduleResolution: "bundler", allowImportingTsExtensions: true, jsx: "preserve", lib: ["es2023"], types: [] }, include: ["**/*.tsx"] });

/** The demo game with a client the shell draws, on the trunk. */
function withClient(): Scratch {
  const s = scratch();
  made.push(s);
  // vitest keeps its cache in the client's own node_modules, which a game's checkout ignores.
  write(s.repo, ".gitignore", "yard/runs/\nyard/node_modules\nnode_modules/\n");
  write(s.repo, "yard/games/demo/game.json", JSON.stringify({ id: "demo", client: "yard/games/demo/client/index.tsx" }));
  write(s.repo, "yard/games/demo/content/rules.ts", OPS(["hit", "guard"]));
  write(s.repo, "yard/games/demo/client/tsconfig.json", TSCONFIG);
  write(s.repo, "yard/games/demo/client/index.tsx", CLIENT(["hit", "guard"]));
  git(s.repo, ["add", "-A"]);
  git(s.repo, ["commit", "-qm", "the demo game's client"]);
  git(s.repo, ["push", "-q", "origin", "main"]);
  return s;
}

/** The stage started, its lane able to run the client's typecheck (its packages, ignored as a lane's are). */
function started(s: Scratch, stage: string): string {
  expect(startStage(a(s, stage)).ok).toBe(true);
  const lane = s.lanes["gameplay"]!;
  symlinkSync(join(YARD, "node_modules"), join(lane, "yard", "node_modules"));
  return lane;
}

const a = (s: Scratch, stage: string) => ({ repo: s.repo, game: s.game, stage });

/** What `yard check --stage` leaves before the runner adds to it: one gate, passed. */
function gateFile(runs: string, stage: string): string {
  const file = join(verdictDir(runs, "demo"), `${stage}.json`);
  const machine = { commit: "0", host: "test", load: 0, workers: 1, at: "2026-12-12T00:00:00.000Z" };
  const v: VerdictFile = { game: "demo", ran: { stage }, at: machine.at, machine: machine as never, plan: { source: "test", counts: {} } as never, classes: { "dry.gate": "gate" }, verdicts: [{ check: "dry.gate", state: "pass", examined: 1, stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", ...machine } as never, faults: [], evidence: "passed" }], sides: {}, refused: [] };
  write(join(file, ".."), `${stage}.json`, JSON.stringify(v));
  return file;
}

describe("a stage the client follows", () => {
  // T5 no longer: its probes tune the content the slice draws while the slice runs beside it, and a probe that changes
  // the core mechanic is a step back to T3, which sends the slice round (LN381, 2026-12-14).
  it("is A1, A4 and T4, and no screen stage, nor the probes, nor any other gameplay stage", () => {
    expect(["T4", "T5", "A1", "A4", "A2", "A3", "G2"].map((id) => stageOf(id).clientFollows === true)).toEqual([true, false, true, true, false, false, false]);
  });

  it("holds the client's folder, and its gate fails on the client its rules turned red until the client follows", async () => {
    const s = withClient();
    const runs = mkdtempSync(join(tmpdir(), "yard-client-follows-runs-"));
    try {
      const lane = started(s, "A1");
      expect(stagePaths(a(s, "A1"))).toContain("yard/games/demo/client");
      // The stage's rules gain an operation the client has no line for.
      write(lane, "yard/games/demo/content/rules.ts", OPS(["hit", "guard", "hitStanding"]));
      expect(checkpoint({ ...a(s, "A1"), unit: "rules", paths: ["yard/games/demo/content"] }).faults).toEqual([]);
      const vfile = gateFile(runs, "A1");
      const lines = await clientAtGate({ ...a(s, "A1"), runs }, lane, git(s.repo, ["rev-parse", "main"]).trim());
      expect(lines[0]).toBe(`${CLIENT_CHECK}: fail`);
      const red = JSON.parse(readFileSync(vfile, "utf8")) as VerdictFile;
      expect(red.sides).toEqual({ [CLIENT_CHECK]: "unplayable" });
      expect(red.verdicts.find((v) => v.check === CLIENT_CHECK)!.faults![0]!.message).toMatch(/"hitStanding"/);
      expect(readVerdicts(red, null, [], () => ({ kind: "none" }) as never).blocking.map((b) => b.check)).toEqual([CLIENT_CHECK]);
      // A unit brings the client along, in the stage's own lane: the checkpoint takes it, and the gate passes.
      write(lane, "yard/games/demo/client/index.tsx", CLIENT(["hit", "guard", "hitStanding"]));
      expect(checkpoint({ ...a(s, "A1"), unit: "client follows", paths: ["yard/games/demo/client"] }).faults).toEqual([]);
      gateFile(runs, "A1");
      expect(await clientAtGate({ ...a(s, "A1"), runs }, lane, git(s.repo, ["rev-parse", "main"]).trim())).toContain(`${CLIENT_CHECK}: pass`);
      const green = JSON.parse(readFileSync(vfile, "utf8")) as VerdictFile;
      expect([green.sides, green.verdicts.find((v) => v.check === CLIENT_CHECK)!.state]).toEqual([{}, "pass"]);
      expect((await endStage({ ...a(s, "A1"), runs: null })).state).toBe("merged");
    } finally {
      rmSync(runs, { recursive: true, force: true });
    }
  }, 240_000);

  // The pilot, not the pool: the pool holds a client that draws its members by hand (pool-draws.test.ts).
  it("a stage the client does not follow still may not write it", () => {
    const s = withClient();
    const lane = started(s, "A2");
    expect(stagePaths(a(s, "A2"))).not.toContain("yard/games/demo/client");
    write(lane, "yard/games/demo/client/index.tsx", CLIENT(["hit"]));
    expect(checkpoint({ ...a(s, "A2"), unit: "client", paths: ["yard/games/demo/client"] }).faults.map((f) => f.code)).toContain("path.outside");
  });
});

// 2026-12-17 (BRIEF 5.47, the owner, 2026-12-15): a green loop past its budget is carried, not a failed end. The client's
// suite at a stage's end is timed as a loop is; what ended slow is asked of the harness once the trunk holds the stage.
describe("a stage's end with a slow loop or a slow client suite", () => {
  const NOW = "2026-12-17T12:00:00.000Z";

  it("merges a client suite that ends green past its limit, says so, and asks the harness once, at the end's time", async () => {
    const s = withClient();
    s.config({ clientBudget: 2 });
    const runs = mkdtempSync(join(tmpdir(), "yard-client-slow-runs-"));
    try {
      const lane = started(s, "A1");
      write(lane, "yard/games/demo/content/rules.ts", OPS(["hit", "guard", "hitStanding"]));
      write(lane, "yard/games/demo/client/index.tsx", CLIENT(["hit", "guard", "hitStanding"]));
      write(lane, "yard/games/demo/client/vitest.config.ts", `import { fileURLToPath } from "node:url";\nimport { defineConfig } from "vitest/config";\nexport default defineConfig({ test: { root: fileURLToPath(new URL(".", import.meta.url)), include: ["*.test.ts"] } });\n`);
      write(lane, "yard/games/demo/client/slow.test.ts", `import { expect, it } from "vitest";\nit("takes its time", async () => {\n  await new Promise((r) => setTimeout(r, 2100));\n  expect(2).toBe(2);\n});\n`);
      expect(checkpoint({ ...a(s, "A1"), unit: "rules and client", paths: ["yard/games/demo/content", "yard/games/demo/client"] }).faults).toEqual([]);
      const r = await endStage({ ...a(s, "A1"), now: NOW, runs });
      expect(r.state, JSON.stringify(r.faults)).toBe("merged");
      expect(r.lines.filter((l) => /^the demo client's typecheck and suite: green in [\d.]+ s at the merged head, which changes 1 of the game's rules files, past their limit of 2 s: carried as slow, not a fault of the stage's$/.test(l))).toHaveLength(1);
      expect(readAsks(join(runs, "demo")).map((x) => [x.id, x.from, x.to, x.status, x.at])).toEqual([["A1-client-slow", "stage end", "harness", "open", NOW]]);
      expect(readAsks(join(runs, "demo"))[0]!.what).toMatch(/^demo's A1 end carried as slow, not a fault of the stage's: the demo client's typecheck and suite ran [\d.]+ s at the merged head, past their limit of 2 s\./);
    } finally {
      rmSync(runs, { recursive: true, force: true });
    }
  }, 240_000);

  it("asks nothing for a loop that ended green past its budget when the end then fails on the client", async () => {
    const s = withClient();
    s.config({ loops: { gameplay: { cmd: ["node", "loop.mjs"], budget: 1, what: "the slow loop" } } });
    s.loop("wait 2500");
    const runs = mkdtempSync(join(tmpdir(), "yard-client-slow-runs-"));
    try {
      const lane = started(s, "A1");
      // The stage's rules gain an operation its client has no line for.
      write(lane, "yard/games/demo/content/rules.ts", OPS(["hit", "guard", "hitStanding"]));
      expect(checkpoint({ ...a(s, "A1"), unit: "rules", paths: ["yard/games/demo/content"] }).faults).toEqual([]);
      const r = await endStage({ ...a(s, "A1"), now: NOW, runs });
      expect(r.state).toBe("failed");
      expect(r.faults.map((f) => f.code)).toEqual(["client.red"]);
      expect(r.lines.join("\n")).toMatch(/the slow loop: green in [\d.]+ s at \w+, past its budget of 1 s: carried as slow, not a fault of the stage's/);
      expect(readAsks(join(runs, "demo"))).toEqual([]);
    } finally {
      rmSync(runs, { recursive: true, force: true });
    }
  }, 240_000);
});
