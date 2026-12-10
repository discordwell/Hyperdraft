// The composed screens as a gate's record (HI-A, 2026-12-09). `art.screens` measures the screens a game composes from
// its client's build into its art run, and no record step made them: at the second game's slice the band read whatever
// the lane last composed, of whatever build. Here the fixture game (stub) is given a screens tool in its manifest; the
// tool and the loops' steps are stood in for, on a scratch yard/ root and a scratch art folder.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RecordKind } from "../checks/types.ts";
import { type PlanRunner, recordAtGate } from "../run/records.ts";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { type GateInput, RECORDS_HOLD, Tx, afterGate, initState, parseResult, readVerdicts } from "../run/state.ts";
import { type VerdictFile, nothingExamined } from "../run/verdict.ts";
import { buildId } from "../../loops/facts.ts";

const GAME = "stub";
const TOOL = "yard/games/stub/art/screens.ts";
let tool: string | null = TOOL;

vi.mock("../../packages/core/node/manifest.ts", async (actual) => {
  const real = (await actual()) as typeof import("../../packages/core/node/manifest.ts");
  return {
    ...real,
    readManifest: (id: string) => {
      const m = real.readManifest(id);
      return id === GAME && tool !== null ? { ...m, art: { run: "art-runs/yard-stub", style: "print", references: null, table: "content", screens: tool } } : m;
    },
  };
});

let root: string;
let art: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "yard-screens-root-"));
  art = mkdtempSync(join(tmpdir(), "yard-screens-art-"));
  process.env["YARD_ART_RUNS"] = art;
  tool = TOOL;
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  rmSync(art, { recursive: true, force: true });
  delete process.env["YARD_ART_RUNS"];
});

const dist = (): string => join(root, "packages", "shell", "dist", GAME, "/");
const page = (text: string): void => {
  mkdirSync(dist(), { recursive: true });
  writeFileSync(join(dist(), "index.html"), text);
};
const screens = join("final", "print", "screens");
/** The game's tool stood in for: it photographs the build into the art run's screens folder. */
const compose = (): void => {
  mkdirSync(join(art, screens, "masks"), { recursive: true });
  writeFileSync(join(art, screens, "fell-1024x768.png"), `a photograph of ${buildId(dist())}`);
  writeFileSync(join(art, screens, "masks", "fell-1024x768.png"), "its mask");
};

function steps(next: string, fails: Partial<Record<"build" | RecordKind, number>> = {}): { readonly ran: string[]; readonly cmds: string[]; readonly run: PlanRunner } {
  const ran: string[] = [];
  const cmds: string[] = [];
  const left = { ...fails };
  const run: PlanRunner = async (what, plan) => {
    ran.push(what);
    for (const s of plan.first) cmds.push(`${s.cmd} ${s.args.join(" ")}`);
    if ((left[what as "build"] ?? 0) > 0) {
      left[what as "build"]! -= 1;
      return false;
    }
    if (what === "build") page(next);
    if (what === "screens") compose();
    return true;
  };
  return { ran, cmds, run };
}

const gate = (s: ReturnType<typeof steps>) => recordAtGate({ root, gameId: GAME, kinds: ["screens"], stage: "T7", run: s.run });

describe("the composed screens, made at a gate by the game's own tool", () => {
  it("makes them with the game's tool when no gate has filed which build they are of, and files it", async () => {
    page("the slice");
    compose();
    const s = steps("the slice");
    const r = await gate(s);
    expect(s.ran).toEqual(["build", "screens"]);
    expect(s.cmds[1]).toBe("node games/stub/art/screens.ts");
    expect(r.unread.size).toBe(0);
    expect(r.lines.join("\n")).toContain("the composed screens: not this tree's (no gate has filed which build they are of");
    expect(r.lines.join("\n")).toMatch(/the composed screens: made again in [\d.]+ s/);
  });

  it("reads them as they stand at a later gate of the same build", async () => {
    page("the slice");
    await gate(steps("the slice"));
    const again = steps("the slice");
    const r = await gate(again);
    expect(again.ran).toEqual(["build"]);
    expect(r.lines.slice(1)).toEqual(["records: the composed screens: this tree's, read as they stand"]);
  });

  it("makes them again when the client's build changed, or the folder was composed again by hand", async () => {
    page("the slice");
    await gate(steps("the slice"));
    const before = buildId(dist());
    const moved = steps("the slice, changed");
    const r = await gate(moved);
    expect(moved.ran).toEqual(["build", "screens"]);
    expect(r.lines.join("\n")).toContain(`they were composed from client build ${before}, the client under the root is ${buildId(dist())}`);
    writeFileSync(join(art, screens, "hall-6-1024x768.png"), "composed by hand");
    const byHand = steps("the slice, changed");
    const r2 = await gate(byHand);
    expect(byHand.ran).toEqual(["build", "screens"]);
    expect(r2.lines.join("\n")).toContain("the folder changed since the gate filed them");
  });

  it("leaves them unread when the tool fails twice; the band then holds the stage and opens no round", async () => {
    page("the slice");
    const s = steps("the slice", { screens: 2 });
    const r = await gate(s);
    expect(s.ran).toEqual(["build", "screens", "screens"]);
    const why = r.unread.get("screens")!;
    expect(why).toMatch(/^the gate could not make the composed screens for the tree it gates: no gate has filed/);
    // What `yard check` writes for art.screens then, read after the gate.
    const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
    const file = { game: GAME, ran: { stage: "T7" }, at: "t", classes: { "art.screens": "band", "screen.glyphs": "gate" }, verdicts: [nothingExamined({ id: "art.screens" }, STAMP as never, why), { check: "screen.glyphs", state: "pass", examined: 5, evidence: "ok" }], refused: [] } as unknown as VerdictFile;
    const reading = readVerdicts(file, null, [], () => null);
    expect([reading.bands, reading.unexamined.map((u) => u.check)]).toEqual([[], ["art.screens"]]);
    const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-09T00:00:00.000Z" };
    const st = initState(run, run.created);
    st.stages["T7"]!.status = "running";
    const input: GateInput = { run, id: "T7", file, gateError: null, results: [parseResult({})], asks: [], filed: [], lineOf: () => null, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" };
    await afterGate(st, new Tx("2026-12-09T01:00:00.000Z"), input);
    expect([st.stages["T7"]!.round, st.stages["T7"]!.hold, st.halt?.reason]).toEqual([1, RECORDS_HOLD, "machine"]);
  });

  it("reads them as they stand for a game that states no screens tool, and runs nothing for them", async () => {
    tool = null;
    page("the slice");
    const s = steps("the slice");
    const r = await gate(s);
    expect(s.ran).toEqual(["build"]);
    expect(r.lines.slice(1)).toEqual(["records: the composed screens: this tree's, read as they stand"]);
  });
});
