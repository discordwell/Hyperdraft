// The composed screens as a gate's record (HI-A, 2026-12-09). `art.screens` measures the screens a game composes from
// its client's build into its art run, and no record step made them: at the second game's slice the band read whatever
// the lane last composed, of whatever build. Here the fixture game (stub) is given a screens tool in its manifest; the
// tool and the loops' steps are stood in for, on a scratch yard/ root and a scratch art folder.

import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RecordKind } from "../checks/types.ts";
import { main as check } from "../cmd/check.ts";
import { type PlanRunner, SCREENS_TOOL, readRecords, recordAtGate } from "../run/records.ts";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { type GateInput, RECORDS_HOLD, Tx, afterGate, initState, parseResult, readVerdicts } from "../run/state.ts";
import { type VerdictFile, nothingExamined } from "../run/verdict.ts";
import { buildId } from "../../loops/facts.ts";
import { checkFiles, row, toyHarness } from "./toy.ts";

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

/** A screens tool stood in for: what it does to the folder, whether it passed, and what it printed. */
type Tool = () => { readonly ok: boolean; readonly out: string };

function steps(next: string, fails: Partial<Record<"build" | RecordKind, number>> = {}, tool?: Tool): { readonly ran: string[]; readonly cmds: string[]; readonly run: PlanRunner } {
  const ran: string[] = [];
  const cmds: string[] = [];
  const left = { ...fails };
  const run: PlanRunner = async (what, plan, said) => {
    ran.push(what);
    for (const s of plan.first) cmds.push(`${s.cmd} ${s.args.join(" ")}`);
    if (what === "screens" && tool !== undefined) {
      const t = tool();
      said?.(t.out);
      return t.ok;
    }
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
    expect([r.unread.size, r.failed.size]).toEqual([0, 0]);
    expect(r.lines.join("\n")).toContain("the composed screens: not this tree's (no gate has filed which build they are of");
    expect(r.lines.join("\n")).toMatch(/the composed screens: made again in [\d.]+ s$/);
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

  it("reads them as they stand for a game that states no screens tool, and builds nothing for them", async () => {
    tool = null;
    page("the slice");
    const s = steps("the slice");
    const r = await gate(s);
    expect([s.ran, r.lines, r.unread.size]).toEqual([[], [], 0]);
  });
});

// 2026-12-21, only-skating T7 r5: the game's tool composed every screen of the build the gate gated, printed its
// measures and exited 1 on fifteen screens it found wrong ("stage: the game's 3D stage did not draw ..."). No stamp was
// filed for a step that failed, so the screens read as another build's, `art.screens` examined nothing, and the stage
// was held as the machine's with no fix round. A tool that composed them made them: the look's finding, not the machine's.
describe("a screens tool that composed the screens and then failed a rule of its own", () => {
  const UNDRAWN = "stage: the game's 3D stage did not draw (no WebGL2 in the browser), so the screen shows the 2D fallback";
  const LN314 = "LN314: fell-1024x768.png: figure band 7.5% at 1024 wide, the accepted screens' busy line 12.1%: under";
  /** As the games' tools do: compose every screen, file each one's problems in the folder's record, print, exit 1. */
  const composedFailing: Tool = () => {
    compose();
    writeFileSync(join(art, screens, "screens.json"), JSON.stringify({ build: "t", at: "t", screens: [{ file: "fell-1024x768.png", frame: "fell", size: "1024x768", problems: [UNDRAWN] }] }));
    return { ok: false, out: `screens/fell-1024x768.png: frame fell, 0 figures; 1 problems\n  ${UNDRAWN}\n1 screens and 0 scenes of 1 frames\n  ${LN314}\n` };
  };
  /** The folder's files, as written an hour before the gate. */
  const aged = (): void => {
    const then = new Date(Date.now() - 3_600_000);
    for (const f of readdirSync(join(art, screens), { recursive: true, withFileTypes: true })) if (f.isFile()) utimesSync(join(f.parentPath, f.name), then, then);
  };

  it("stamps them as this build's, runs it once, and carries what it found to the checks that read them, at this gate and later ones", async () => {
    page("the slice");
    const s = steps("the slice", {}, composedFailing);
    const r = await gate(s);
    expect(s.ran).toEqual(["build", "screens"]);
    expect(r.unread.size).toBe(0);
    expect(r.lines.join("\n")).toMatch(/the composed screens: made again in [\d.]+ s; its tool composed them and failed rules of its own on them \(1 of the pictures: stage: the game's 3D stage did not draw/);
    const failed = r.failed.get("screens")!;
    expect(failed.faults.map((f) => [f.code, f.path, f.message])).toEqual([[SCREENS_TOOL, TOOL, `the screens tool on screens/fell-1024x768.png: ${UNDRAWN}`]]);
    expect(failed.said).toContain(LN314);
    // A later gate of the same build reads them as they stand, and what the tool found with them.
    const again = steps("the slice");
    const r2 = await gate(again);
    expect(again.ran).toEqual(["build"]);
    expect(r2.failed.get("screens")).toEqual(failed);
    expect((await readRecords(root, GAME, ["screens"])).failed.get("screens")).toEqual(failed);
    // Composed again by a tool that passes, they carry nothing.
    const passed = steps("the slice, mended");
    expect((await gate(passed)).failed.size).toBe(0);
  });

  // 2026-12-21, on Linux: a file's time is the kernel's last clock tick, so the first files a tool writes may be stamped
  // some ms before the clock the gate read as it started the tool. They read as older than its run, and the screens as not made.
  it("reads a picture stamped a clock tick before its run as the run's own", async () => {
    page("the slice");
    const tick: Tool = () => {
      const done = composedFailing();
      const then = new Date(Date.now() - 9);
      for (const f of readdirSync(join(art, screens), { recursive: true, withFileTypes: true })) if (f.isFile()) utimesSync(join(f.parentPath, f.name), then, then);
      return done;
    };
    const s = steps("the slice", {}, tick);
    const r = await gate(s);
    expect(s.ran).toEqual(["build", "screens"]);
    expect([r.unread.size, r.failed.size]).toEqual([0, 1]);
  });

  it("still cannot make them when the tool failed having written nothing, or only part of them", async () => {
    page("the slice");
    compose();
    aged();
    const nothing = await gate(steps("the slice", {}, () => ({ ok: false, out: "Error: the browser did not start\n" })));
    expect(nothing.unread.get("screens")).toBe("the gate could not make the composed screens for the tree it gates: no gate has filed which build they are of (loops/.cache/stub/screens.json); its tool failed and wrote nothing there");
    expect(nothing.failed.size).toBe(0);
    const partly: Tool = () => {
      writeFileSync(join(art, screens, "fell-1024x768.png"), "a photograph, and then the browser died");
      return { ok: false, out: "Error: Target closed\n" };
    };
    const part = await gate(steps("the slice", {}, partly));
    expect(part.unread.get("screens")).toMatch(/; its tool failed, and 1 of the folder's 2 files are older than its run \(masks\/fell-1024x768\.png\), so it did not compose them whole$/);
    expect(part.failed.size).toBe(0);
  });

  it("fails the check that reads them in the tool's words, so the stage's band round opens with them and no machine halt", async () => {
    page("the slice");
    await gate(steps("the slice", {}, composedFailing));
    // `yard check` reads them for this tree; its band, which passes on its own, fails with what the tool found.
    const toy = toyHarness([row("T1")], checkFiles({ id: "art.toy", cls: "band", target: "t.owner-band", stages: ["T7"], reads: ["screens"] }));
    const runs = join(root, "runs");
    const { log, error } = console;
    console.log = () => {};
    console.error = () => {};
    try {
      await check(["--check", "art.toy", "--game", GAME, "--harness", toy.dir, "--runs", runs, "--root", root]);
    } finally {
      console.log = log;
      console.error = error;
      toy.remove();
    }
    const file = JSON.parse(readFileSync(join(runs, GAME, "verdicts", "check.art.toy.json"), "utf8")) as VerdictFile;
    const v = file.verdicts[0]!;
    expect([v.state, v.examined, v.faults?.map((f) => f.message)]).toEqual(["fail", 5, [`the screens tool on screens/fell-1024x768.png: ${UNDRAWN}`]]);
    expect(v.evidence).toContain(LN314);
    const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-21T00:00:00.000Z" };
    const st = initState(run, run.created);
    st.stages["T7"]!.status = "running";
    const input: GateInput = { run, id: "T7", file, gateError: null, results: [parseResult({})], asks: [], filed: [], lineOf: () => null, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" };
    await afterGate(st, new Tx("2026-12-21T01:00:00.000Z"), input);
    const t7 = st.stages["T7"]!;
    expect([t7.round, t7.role, t7.hold, st.halt]).toEqual([2, "band", null, null]);
    expect(t7.why).toContain("art.toy");
  });
});
