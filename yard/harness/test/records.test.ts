// The records a gate's checks read, made for the tree it gates (HH-A; the HG check's finding 1, 2026-12-09). The second
// game's slice gate merged the trunk into its lane after the round's `pnpm gfx` and read the frame facts that loop had
// written: HF, and then HG, changed the facts module, so every screen gate read "examined 0" and a fix round opened on
// nothing the stage did. Here on a scratch yard/ root for the fixture game (stub, which the shell draws), the loops'
// steps stood in for: a build writes the page, a facts step writes an index by this tree's walker, a sweep and a
// whole-game test write their records.

import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GRID_NAMES } from "../checks/screen/facts.ts";
import { SWEEP_VERSION } from "../checks/screen/sweep.ts";
import { WHOLE_VERSION } from "../checks/screen/whole.ts";
import type { RecordKind } from "../checks/types.ts";
import { main as check } from "../cmd/check.ts";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { type PlanRunner, recordAtGate } from "../run/records.ts";
import { type GateInput, RECORDS_HOLD, Tx, afterGate, initState, parseResult } from "../run/state.ts";
import { NOTHING_EXAMINED, type VerdictFile, nothingExamined, settle } from "../run/verdict.ts";
import { buildId, walkerOf } from "../../loops/facts.ts";
import { madeFile, makerOf, stampMade } from "../../loops/made.ts";
import { BUILD_FILE } from "../../packages/shell/src/app/build.ts";
import { checkFiles, row, toyHarness, type Toy } from "./toy.ts";

const GAME = "stub";
const OLD_WALKER = "57cd2312ceba";
let root: string;
let made: Toy[] = [];
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "yard-records-"));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  made.forEach((t) => t.remove());
  made = [];
});

const at = (...p: string[]): string => join(root, ...p);
const json = (path: string, v: unknown): void => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(v));
};
const dist = (): string => at("packages", "shell", "dist", GAME, "/");
/** The built page: its text decides the build's id. */
const page = (text: string): void => {
  mkdirSync(dist(), { recursive: true });
  writeFileSync(join(dist(), "index.html"), text);
};
const build = (): string => buildId(dist());
// Each step files what made its record as it writes it (loops/made.ts), as the loops' own steps do.
const facts = (walker: string, b: string): void => {
  json(at("loops", ".cache", GAME, "facts", "index.json"), { game: GAME, version: 2, build: b, walker, sizes: GRID_NAMES, filtered: false, frames: [] });
  stampMade(root, GAME, "facts", b);
};
const sweep = (b: string): void => {
  json(at("loops", ".cache", GAME, "resize", "record.json"), { game: GAME, version: SWEEP_VERSION, build: b, at: "t", sizes: GRID_NAMES, screens: [], plants: [] });
  stampMade(root, GAME, "resize", b);
};
const whole = (b: string): void => {
  json(at("loops", ".cache", GAME, "full", "record.json"), { game: GAME, version: WHOLE_VERSION, build: b, at: "t", player: "t", runs: [], plants: [] });
  stampMade(root, GAME, "whole", b);
};

/**
 * The loops' steps stood in for: the build writes `next` as the page; each record's step writes its record of the
 * current build, unless `fails` holds its kind (it fails that many times, writing nothing).
 */
function loops(next: string, fails: Partial<Record<"build" | RecordKind, number>> = {}): { readonly ran: string[]; readonly ports: string[]; readonly run: PlanRunner } {
  const ran: string[] = [];
  const ports: string[] = [];
  const left = { ...fails };
  const run: PlanRunner = async (what, plan) => {
    ran.push(what);
    for (const s of plan.first) if (s.env?.["YARD_GFX_PORT"] !== undefined) ports.push(s.env["YARD_GFX_PORT"]);
    const k = what as "build" | RecordKind;
    if ((left[k] ?? 0) > 0) {
      left[k]! -= 1;
      return false;
    }
    if (k === "build") page(next);
    else if (k === "facts") facts(walkerOf(2), build());
    else if (k === "resize") sweep(build());
    else whole(build());
    return true;
  };
  return { ran, ports, run };
}

const ALL: readonly RecordKind[] = ["facts", "resize", "whole"];

describe("a gate's records, made for the tree it gates", () => {
  it("makes again the facts an older walker read, and says so", async () => {
    page("the slice");
    facts(OLD_WALKER, build());
    const l = loops("the slice");
    const r = await recordAtGate({ root, gameId: GAME, kinds: ["facts"], stage: "T7", run: l.run });
    expect(l.ran).toEqual(["build", "facts"]);
    expect(r.unread.size).toBe(0);
    expect(r.unbuilt).toBeNull();
    expect(r.lines.join("\n")).toContain(`the frame facts: not this tree's (the facts were read by walker ${OLD_WALKER}, the facts module is now ${walkerOf(2)}`);
    expect(r.lines.join("\n")).toMatch(/the frame facts: made again in [\d.]+ s/);
  });

  // Gap 6 of harness unit HU (2026-12-11): a record was held to its client build and its walker alone, so a fix to the
  // code that makes it (the facts step, the sweep, the whole-game test) reached the trunk, a regate merged it, and the
  // gate read the record the old code had made as this tree's.
  it("makes again a record of this build that other code made, or that says nothing of what made it, and says so", async () => {
    page("the slice");
    facts(walkerOf(2), build());
    sweep(build());
    json(madeFile(root, GAME), { facts: { build: build(), maker: "0123456789ab", at: "t" } });
    const l = loops("the slice");
    const r = await recordAtGate({ root, gameId: GAME, kinds: ["facts", "resize"], stage: "T7", run: l.run });
    expect(l.ran).toEqual(["build", "facts", "resize"]);
    expect(r.unread.size).toBe(0);
    const said = r.lines.join("\n");
    expect(said).toContain(`the frame facts: not this tree's (it was made by other code (yard/loops/facts.ts and what it imports: 0123456789ab, now ${makerOf("facts")}): \`pnpm gfx --game stub\` makes it again)`);
    expect(said).toContain("the resize sweep: not this tree's (no stamp says what code made it (resize is not stamped for build");
    expect(JSON.parse(readFileSync(madeFile(root, GAME), "utf8"))).toMatchObject({ facts: { maker: makerOf("facts") }, resize: { maker: makerOf("resize") } });
  });

  it("builds the client from the tree, and makes again every record of the build before the merge", async () => {
    page("the slice before the merge");
    const before = build();
    facts(walkerOf(2), before);
    sweep(before);
    whole(before);
    const l = loops("the slice with the trunk merged");
    const r = await recordAtGate({ root, gameId: GAME, kinds: ALL, stage: "J1", run: l.run });
    expect(l.ran).toEqual(["build", "facts", "resize", "whole"]);
    expect(r.unread.size).toBe(0);
    expect(r.lines[0]).toBe(`records: built stub's client from the tree it gates: build ${build()}`);
    // The browser serves on a port the gate found free, not the loops' fixed one, which another lane's loop may hold.
    if (process.env["YARD_GFX_PORT"] === undefined) {
      expect(new Set(l.ports).size).toBe(1);
      expect(Number(l.ports[0])).not.toBe(4831);
    }
    expect(r.lines.join("\n")).toContain(`the resize sweep: not this tree's (the sweep resized client build ${before}, the client under the root is ${build()}`);
  });

  it("reads records of this tree as they stand", async () => {
    page("the slice");
    facts(walkerOf(2), build());
    sweep(build());
    const l = loops("the slice");
    const r = await recordAtGate({ root, gameId: GAME, kinds: ["facts", "resize"], stage: "T7", run: l.run });
    expect(l.ran).toEqual(["build"]);
    expect(r.lines.slice(1)).toEqual(["records: the frame facts: this tree's, read as they stand", "records: the resize sweep: this tree's, read as they stand"]);
  });

  it("runs a step that failed once again, as a test timed out under load is", async () => {
    page("the slice");
    facts(OLD_WALKER, build());
    const l = loops("the slice", { facts: 1 });
    const r = await recordAtGate({ root, gameId: GAME, kinds: ["facts"], stage: "T7", run: l.run });
    expect(l.ran).toEqual(["build", "facts", "facts"]);
    expect(r.unread.size).toBe(0);
    expect(r.lines.join("\n")).toContain("the frame facts: not made, run once more");
  });

  it("leaves a record it could not make twice unread, with why", async () => {
    page("the slice");
    facts(OLD_WALKER, build());
    const l = loops("the slice", { facts: 2 });
    const r = await recordAtGate({ root, gameId: GAME, kinds: ["facts"], stage: "T7", run: l.run });
    expect(l.ran).toEqual(["build", "facts", "facts"]);
    expect(r.unread.get("facts")).toMatch(/^the gate could not make the frame facts for the tree it gates: the facts were read by walker 57cd2312ceba/);
  });

  it("says the client did not build, and reads no record of another build", async () => {
    page("the slice before the merge");
    facts(walkerOf(2), build());
    const l = loops("", { build: 1 });
    const r = await recordAtGate({ root, gameId: GAME, kinds: ["facts", "resize"], stage: "T7", run: l.run });
    expect(l.ran).toEqual(["build"]);
    expect(r.unbuilt).toMatch(/^stub's client did not build at the gate, the trunk merged/);
    expect([...r.unread.keys()]).toEqual(["facts", "resize"]);
  });

  it("builds nothing for checks that read no record", async () => {
    const l = loops("the slice");
    const r = await recordAtGate({ root, gameId: GAME, kinds: [], stage: "T2", run: l.run });
    expect(l.ran).toEqual([]);
    expect(r.lines).toEqual([]);
  });
});

// HI-A (2026-12-09): the id was the page's index.html, whose script names hash the bundle, the commit the shell's build
// writes into it among the rest: every commit made a new id, and every gate after a merge made its records again
// (about 2.5 minutes at the second game's slice) though no source of the page had changed.
describe("a build's id, of what the page is built from", () => {
  /** A built page as the bundler writes it: its entry script named by a hash of what it holds, the commit inlined. */
  function built(commit: string, code = "draw()", picture = "card.lampstone-BaaGgNAW.png", status = "{}"): string {
    rmSync(dist(), { recursive: true, force: true });
    const name = `index-${createHash("sha256").update(code + commit).digest("base64url").slice(0, 8)}.js`;
    mkdirSync(join(dist(), "assets"), { recursive: true });
    mkdirSync(join(dist(), "art", "B"), { recursive: true });
    writeFileSync(join(dist(), "index.html"), `<script type="module" src="./assets/${name}"></script>`);
    // The shell's build writes its commit beside the page (packages/shell/src/app/build.ts); the first game's client
    // still inlines it in the bundle. A page carries either; this one carries both.
    writeFileSync(join(dist(), BUILD_FILE), `${JSON.stringify({ commit })}\n`);
    writeFileSync(join(dist(), "assets", name), `const env={BASE_URL:\`./\`,VITE_YARD_COMMIT:\`${commit}\`,VITE_YARD_GAME:\`stub\`};import"./chunk.js";${code}`);
    writeFileSync(join(dist(), "assets", `${name}.map`), `{"mappings":"${commit.length}"}`);
    writeFileSync(join(dist(), "assets", picture), "png bytes");
    writeFileSync(join(dist(), "art", "B", "status.json"), status);
    writeFileSync(join(dist(), "art", "B", "a.png"), commit);
    return build();
  }

  it("is the same for one page built at two commits", () => {
    expect(built("2e351b61-dirty")).toBe(built("8ebb1e85"));
  });

  it("changes with the page's code, a picture it draws, or its art's status", () => {
    const base = built("8ebb1e85");
    expect(built("8ebb1e85", "draw(); draw()")).not.toBe(base);
    expect(built("8ebb1e85", "draw()", "card.lampstone-Zz9Zz9Zz.png")).not.toBe(base);
    expect(built("8ebb1e85", "draw()", "card.lampstone-BaaGgNAW.png", '{"B":1}')).not.toBe(base);
  });
});

describe("yard check on records that are not the tree's", () => {
  const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };

  it("settles a check not run for its records as nothing examined, not as under its least", () => {
    const v = settle({ id: "screen.clipping", least: () => 5 } as never, { value: nothingExamined({ id: "screen.clipping" }, STAMP, "the facts were read by walker x") }, STAMP, { source: "t", counts: {} });
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual([NOTHING_EXAMINED]);
    expect(v.evidence).toBe("nothing examined: the facts were read by walker x");
  });

  /** `yard check --check screen.toy` on the scratch root, its toy check reading the facts: the verdict it wrote. */
  async function checked(): Promise<VerdictFile["verdicts"][number]> {
    const toy = toyHarness([row("T1")], checkFiles({ id: "screen.toy", stages: ["T7"], reads: ["facts"], least: 1 }));
    made.push(toy);
    const runs = at("runs");
    const { log, error } = console;
    console.log = () => {};
    console.error = () => {};
    try {
      await check(["--check", "screen.toy", "--game", GAME, "--harness", toy.dir, "--runs", runs, "--root", root]);
    } finally {
      console.log = log;
      console.error = error;
    }
    return (JSON.parse(readFileSync(join(runs, GAME, "verdicts", "check.screen.toy.json"), "utf8")) as VerdictFile).verdicts[0]!;
  }

  it("does not run a check whose facts an older walker read: it examined nothing, and says why", async () => {
    page("the slice");
    facts(OLD_WALKER, build());
    const v = await checked();
    expect([v.state, v.examined, v.faults?.[0]?.code]).toEqual(["fail", 0, NOTHING_EXAMINED]);
    expect(v.evidence).toContain(`nothing examined: the facts were read by walker ${OLD_WALKER}`);
  });

  it("runs it on the tree's own facts", async () => {
    page("the slice");
    facts(walkerOf(2), build());
    const v = await checked();
    expect([v.state, v.examined]).toEqual(["pass", 5]);
  });
});

describe("a gate whose checks examined nothing", () => {
  const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-09T00:00:00.000Z" };
  const ID = "T7";
  const unread = { check: "screen.clipping", state: "fail", examined: 0, evidence: "nothing examined: the gate could not make the frame facts", faults: [{ code: NOTHING_EXAMINED, path: "screen.clipping", message: "nothing examined: the gate could not make the frame facts for the tree it gates: a browser that did not start", row: null, fix: null }] };
  const fileOf = (verdicts: readonly unknown[]): VerdictFile =>
    ({ game: "x", ran: { stage: ID }, at: run.created, classes: { "screen.clipping": "gate", "screen.glyphs": "gate", "screen.truth": "gate" }, verdicts, refused: [], blocking: [] }) as unknown as VerdictFile;

  async function gate(file: VerdictFile) {
    const s = initState(run, run.created);
    s.stages[ID]!.status = "gating";
    const t = new Tx("2026-12-09T01:00:00.000Z");
    const input: GateInput = { run, id: ID, file, gateError: null, results: [parseResult({})], asks: [], filed: [], lineOf: () => null, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" };
    await afterGate(s, t, input);
    return { s, t };
  }

  it("holds the stage at its gate, opens no fix round, and names the command that reads the gate again", async () => {
    const { s } = await gate(fileOf([unread, { ...unread, check: "screen.truth" }, { check: "screen.glyphs", state: "pass", examined: 245, evidence: "ok" }]));
    const st = s.stages[ID]!;
    expect([st.status, st.round, st.loop.fix, st.loop.look, st.hold]).toEqual(["gating", 1, 0, 0, RECORDS_HOLD]);
    expect(s.halt).toMatchObject({ reason: "machine", stage: ID });
    expect(s.halt!.message).toContain("A record its gates read is not this tree's, and the gate could not make it again: the gate could not make the frame facts for the tree it gates: a browser that did not start. No fix round is opened, since the work was not at fault.");
    expect(s.halt!.message).not.toMatch(/screen\.(clipping|truth)/);
    expect(s.halt!.message).toContain('pnpm yard advance --game x --regate T7 --why "<what mended the records>"');
  });

  it("still opens a fix round for a gate that found a defect, and names it alone", async () => {
    const red = { check: "screen.glyphs", state: "fail", examined: 245, evidence: "the intent of e2 has no chip", faults: [{ code: "screen.glyph-missing", path: "fight @1024x768", message: "the intent of e2 has no chip", row: null, fix: null }] };
    const { s } = await gate(fileOf([unread, red]));
    const st = s.stages[ID]!;
    expect(s.halt).toBeNull();
    expect([st.round, st.loop.fix]).toEqual([2, 1]);
    expect(st.why).toBe("the gate failed: screen.glyphs (fail: the intent of e2 has no chip)");
  });
});
