// BUILD.md N3: each of the nine shapes starts with the standard prefix and calls step(label, ...), and passes
// `node --check` as the workflow runtime reads it. Each shape is also run with stub agents: the order it runs its
// seats in, the two-line prompt, stable labels, and the object `advance` reads back.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { type Shape, stageOf } from "../../graph.ts";
import { parseResult } from "../../run/state.ts";
import { agentsOf, castOf, STRONGEST } from "../cast.ts";
import { commonText, partsOf, prefixText, SHAPES, shapeFaults, shapeFile, skillPrefix } from "../shapes.ts";
import { type Call, StubClaude } from "./runtime.ts";

const scratch = mkdtempSync(join(tmpdir(), "yard-n3-shapes-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const text = (s: Shape) => readFileSync(shapeFile(s), "utf8");
const labelOf = (c: Call | string) => (typeof c === "string" ? c : c.label);
const nameOf = (c: Call | string) => labelOf(c).split(":").at(-1)!;
const roleOf = (c: Call | string) => labelOf(c).split(":")[1]!;

type Out = Record<string, unknown>;
/** A stub agent: the bare result every seat returns, plus what `extra` adds for this call. */
const stub = (extra: (c: Call) => Out | null = () => ({})) => (c: Call): unknown => {
  if (c.label.startsWith("probe:")) return "ok";
  const more = extra(c);
  if (more === null) return null;
  return { report: `results/${nameOf(c)}.md`, late_notes: [], found: [], open: [], left: [], ...more };
};

let claude: StubClaude;
const runShape = async (shape: Shape, stage: string, answer: (c: Call) => unknown, role = "first", part = 0) => {
  claude ??= new StubClaude(join(scratch, "home"));
  const args = { game: "probe", run: "/runs/probe", stage, round: 1, part, role, briefs: `/runs/probe/briefs/${stage}/r1/p${part}`, worker: "/w/poteto-mode", agents: agentsOf(shape, castOf(stage, shape, role)) };
  return { args, ran: await claude.run(shapeFile(shape), args, answer) };
};

describe("the nine shapes", () => {
  it("are DESIGN 2.1's nine, one file each in harness/shapes", () => {
    expect([...SHAPES].sort()).toEqual(["art-batch", "author", "build", "look-fix", "play", "review", "several", "solo", "tune-round"]);
  });

  it.each(SHAPES)("%s starts with the standard prefix, calls step(label, ...) and passes node --check on its body", (s) => {
    expect(shapeFaults(text(s), s)).toEqual([]);
    const parts = partsOf(text(s));
    if (typeof parts === "string") throw new Error(parts);
    expect(parts.prefix).toBe(prefixText());
    expect(parts.common).toBe(commonText());
  });

  // The runner reads an open item's `ask` and `band` and never its words (harness/run/state.ts placeOpen; the HH check's
  // finding 2, 2026-12-09). A schema that lets a fixer leave them out leaves the item to be read as the lane's own.
  it("require every open item to say what it waits on, `ask` and `band`", () => {
    // `worst` names its top value, a defect that blocks play (harness unit HT, 2026-12-11; run/state.ts BLOCKS_PLAY).
    // `fault`, which an item that waits on the harness fills: the band's faults it covers (harness unit HX, HW-NH3).
    expect(commonText()).toMatch(/^const ITEM = \{ what: STR, worst: WORST, ask: STRS, band: STR, fault: STRS, of: \{ type: 'string', enum: \['gate', 'tuning', 'owner'\] \}, stage: STR \}$/m);
    expect(commonText()).toMatch(/^const OPEN = \{ type: 'array', items: \{ type: 'object', required: \['what', 'worst', 'ask', 'band'\], properties: ITEM \} \}$/m);
    expect(commonText()).toMatch(/^ {4}open: OPEN,$/m);
  });

  it.skipIf(skillPrefix() === null)("prefix.js is the revive skill's prefix, byte for byte, where the skill is installed", () => {
    expect(prefixText()).toBe(skillPrefix());
  });
});

describe("the shape check fails a planted shape", () => {
  const body = (s: string) => {
    const p = partsOf(text("solo"));
    if (typeof p === "string") throw new Error(p);
    return { p, with: (b: string) => `export const meta = ${p.meta}\n${p.prefix}${p.common}${b}` };
  };

  it("a backtick inside a template-literal prompt, the first game's broken script, which plain `node --check` passes", () => {
    const { p, with: make } = body("solo");
    const planted = make(p.body.replace("await side(", "const why = `run `pnpm game` first`\nawait side("));
    const faults = shapeFaults(planted, "solo");
    expect(faults.some((f) => /node --check on its body fails/.test(f))).toBe(true);
    // The same file checked as it stands: Node reads `export` as ambiguous and, in this version, exits 0 on it.
    const file = join(scratch, "planted-solo.js");
    writeFileSync(file, planted);
    const plain = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    console.log(`plain node --check on the planted shape: exit ${plain.status}`);
  });

  it.each([
    ["an agent() call outside the prefix", (b: string) => b.replace("await side(", "await agent('do it', { label: 'x' })\nawait side("), /calls agent\(\) outside the prefix/],
    ["Date.now() in its body", (b: string) => b.replace("await side(", "const t = Date.now()\nawait side("), /uses Date\.now/],
    ["no result for advance", (b: string) => b.replace("return result()", "return finish({})"), /never returns result/],
    ["a phase its meta does not list", (b: string) => b.replace("'Solo')", "'Alone')"), /phase 'Alone' is not in meta\.phases/],
  ] as const)("%s", (_, plant, why) => {
    const { p, with: make } = body("solo");
    expect(shapeFaults(make(plant(p.body)), "solo").some((f) => why.test(f))).toBe(true);
  });

  it("a prefix that lost its DONE mark, and a meta that is not a pure literal", () => {
    const t = text("solo");
    expect(shapeFaults(t.replace(" // wf-revive:done", ""), "solo").some((f) => /prefix is not the standard prefix/.test(f) && true)).toBe(true);
    expect(shapeFaults(t.replace("name: 'yard-solo'", "name: NAME"), "solo").some((f) => /meta is not a pure literal/.test(f))).toBe(true);
  });
});

describe("each shape with stub agents", () => {
  it("solo: one agent, whose prompt is two lines: worker.md, then its brief", async () => {
    const { ran } = await runShape("solo", "A2", stub(), "first", 1);
    expect(ran.error).toBeUndefined();
    expect(ran.labels).toEqual(["A2.r1.p1:solo:solo"]);
    expect(ran.calls[0]!.prompt).toBe("Read /w/poteto-mode/worker.md before anything else.\nThen read and do the brief at /runs/probe/briefs/A2/r1/p1/solo.md.");
    expect(ran.result!["stopped"]).toEqual([]);
  });

  it("a premise attack is one agent on the strongest model", async () => {
    const { ran } = await runShape("solo", "A1", stub(), "premise");
    expect(ran.labels).toEqual(["A1.r1.p0:solo:premise"]);
    expect(ran.calls[0]!.opts["model"]).toBe(STRONGEST);
  });

  it("several: blind drafts side by side (one by another model family), then judges, one synthesis, one referee", async () => {
    const { ran } = await runShape("several", "T2", stub());
    expect(ran.labels.map(nameOf)).toEqual(["draft-1", "draft-2", "draft-3", "draft-4", "draft-codex", "judge-rows", "judge-buildable", "judge-bold", "synthesis", "referee"]);
    const at = (r: string) => ran.calls.filter((c) => roleOf(c) === r).map((c) => c.at);
    expect(new Set(at("draft")).size).toBe(1);
    expect(Math.min(...at("judge"))).toBeGreaterThan(Math.max(...at("draft")));
    expect(at("referee")[0]).toBeGreaterThan(at("synthesis")[0]!);
  });

  // Harness unit HW, gap 3 (the fourth game's story, 2026-12-13): the referee's findings of the gate's own words went
  // nowhere once the registered checks passed. They are mended in the round: a fixer, then a second reader whose open
  // items are the round's; findings of tuning and readings for the owner are the runner's, and run no seat.
  it("several: a referee's findings of the gate's words go to a fixer, then a second reader whose open items are the round's", async () => {
    const left = { what: "Buck still speaks in one piece", worst: 2, ask: [], band: "" };
    const answer = stub((c) =>
      roleOf(c) === "referee"
        ? { found: [{ what: "Buck speaks after he is taken", worst: 2, of: "gate" }, { what: "Act 3's marks", worst: 1, of: "tuning", stage: "T3" }, { what: "puns read as names", worst: 1, of: "owner" }] }
        : roleOf(c) === "confirm"
          ? { open: [left] }
          : {},
    );
    const { ran } = await runShape("several", "T2", answer);
    expect(ran.labels.map(nameOf).slice(-3)).toEqual(["referee", "fixer", "confirm"]);
    expect(ran.result!["open"]).toEqual([left]);
    expect(ran.result!["gateTaken"]).toBe(true);
    expect(parseResult(ran.result).open).toEqual([{ what: left.what, worst: 2, asks: [], band: null }]);
    // Only tuning and the owner's readings: no fixer runs, and the round leaves nothing open.
    const quiet = await runShape("several", "T2", stub((c) => (roleOf(c) === "referee" ? { found: [{ what: "Act 3's marks", worst: 1, of: "tuning", stage: "T3" }, { what: "puns", worst: 1, of: "owner" }] } : {})));
    expect(quiet.ran.labels.map(nameOf).at(-1)).toBe("referee");
    expect([quiet.ran.result!["open"], quiet.ran.result!["gateTaken"]]).toEqual([[], true]);
    // A revise round's referee is answered the same way.
    const revise = await runShape("several", "T2", answer, "revise");
    expect(revise.ran.labels.map(nameOf)).toEqual(["revise", "referee", "fixer", "confirm"]);
  });

  // The HW check (2026-12-13): a referee that left a finding in its own `open`, not in `found`, lost it; the round's open
  // was empty and the stage closed with the finding nowhere. What a referee leaves open is the round's open as it gave it.
  it("several: a finding the referee left in its own open is the round's open, with or without findings of the gate", async () => {
    const kept = { what: "the hero's board breaks in scene 3 and is never replaced", worst: 2, ask: [], band: "" };
    const alone = await runShape("several", "T2", stub((c) => (roleOf(c) === "referee" ? { open: [kept] } : {})));
    expect(alone.ran.result!["open"]).toEqual([kept]);
    const mended = await runShape("several", "T2", stub((c) => (roleOf(c) === "referee" ? { found: [{ what: "Buck speaks after he is taken", worst: 3, of: "gate" }], open: [kept] } : {})));
    expect(mended.ran.labels.map(nameOf).slice(-2)).toEqual(["fixer", "confirm"]);
    expect(mended.ran.result!["open"]).toEqual([kept]);
  });

  it("several, a revise round: the synthesis revises and the referee reads it; no new drafts", async () => {
    const { ran } = await runShape("several", "T2", stub(), "revise");
    expect(ran.labels.map(nameOf)).toEqual(["revise", "referee"]);
  });

  // Regression (L139; ask T6-strongest, both of T6's referees): the judgment stages' judges, synthesis and referee ran
  // on the session's model, and the record did not say which model ran a seat.
  it("the story, style and mechanic run their judges, synthesis, revise and referee on the strongest model, and say so", async () => {
    for (const stage of ["T2", "T6", "T3"]) {
      const { ran } = await runShape("several", stage, stub());
      const model = (r: string) => [...new Set(ran.calls.filter((c) => roleOf(c) === r).map((c) => c.opts["model"] ?? "session"))];
      expect([model("draft"), model("judge"), model("synthesis"), model("referee")]).toEqual([["session"], [STRONGEST], [STRONGEST], [STRONGEST]]);
      const agents = ran.result!["agents"] as { name: string; model: string }[];
      expect(agents.find((a) => a.name === "referee")?.model).toBe(STRONGEST);
      expect(agents.find((a) => a.name === "draft-1")?.model).toBe("session");
      // A fix round's revise (T6's fix role is amend-packet), in a run of its own.
      const revise = await runShape("several", stage, stub(), stageOf(stage).fix[0]!, 1);
      expect(revise.ran.calls.filter((c) => ["revise", "referee"].includes(nameOf(c))).map((c) => [nameOf(c), c.opts["model"]])).toEqual([["revise", STRONGEST], ["referee", STRONGEST]]);
    }
    // A stage that is not a judgment stage keeps the session's model at its judges.
    const { ran } = await runShape("several", "A3", stub());
    expect(ran.calls.filter((c) => roleOf(c) === "judge").every((c) => c.opts["model"] === undefined)).toBe(true);
    // The pool's fix round: its critics, a revision and the referee; no draft (the referee of the stage texts, ask 10).
    const fix = await runShape("several", "A3", stub(), "critics-revision");
    expect(fix.ran.labels.map(nameOf)).toEqual(["judge-sameness", "judge-bold", "judge-buildable", "judge-true-text", "revise", "referee"]);
  });

  it("build: the architect's split fans out one unit an agent; a clean verifier sends nothing to the fixer", async () => {
    const answer = stub((c) => (roleOf(c) === "architect" ? { units: [{ name: "Engine", paths: ["a"] }, { name: "content text", paths: ["b"] }, { name: "retry2", paths: ["c"] }] } : {}));
    const { ran } = await runShape("build", "T4", answer);
    expect(ran.labels.map(nameOf)).toEqual(["architect", "unit-1-engine", "unit-2-content-text", "unit-3-retry-2", "integrator", "verifier"]);
    expect(ran.calls.find((c) => nameOf(c) === "unit-2-content-text")!.prompt).toMatch(/\/unit\.md, as unit-2-content-text, the unit "content text" of the architect's plan\.$/);
  });

  it("build: a break the verifier finds goes to the fixer, whose tests come back", async () => {
    const answer = stub((c) => (roleOf(c) === "verifier" ? { found: [{ what: "a break that passes every test", worst: 3 }] } : roleOf(c) === "fixer" ? { tests: ["engine.test.ts: the break"] } : {}));
    const { ran } = await runShape("build", "T4", answer);
    expect(ran.labels.map(nameOf).slice(-2)).toEqual(["verifier", "fixer"]);
    expect(ran.result!["tests"]).toEqual(["engine.test.ts: the break"]);
  });

  it("author: a designer an act side by side, then one integrator; a lint fault goes to the fixer", async () => {
    const answer = stub((c) => (roleOf(c) === "integrator" ? { found: [{ what: "an encounter names a missing enemy", worst: 2 }] } : {}));
    const { ran } = await runShape("author", "A4", answer);
    expect(ran.labels.map(nameOf)).toEqual(["author-act-one", "author-act-two", "author-act-three", "integrator", "fixer"]);
    const contract = await runShape("author", "A3", stub((c) => (roleOf(c) === "contract" ? { units: [{ name: "cards", paths: ["x"] }, { name: "relics", paths: ["y"] }] } : {})), "first", 1);
    expect(contract.ran.labels.map(nameOf)).toEqual(["contract", "author-1-cards", "author-2-relics", "integrator"]);
  });

  it("look-fix: lookers who fix nothing, then one fixer without asking; what it leaves open comes back worst first", async () => {
    const answer = stub((c) =>
      nameOf(c) === "looker-screen" ? { found: [{ what: "a clipped control", worst: 2 }, { what: "a blank resize", worst: 5 }] } : nameOf(c) === "fixer" ? { open: [{ what: "a tooltip covers the hand", worst: 1 }, { what: "a blank resize", worst: 5 }] } : {},
    );
    const { ran } = await runShape("look-fix", "G4", answer);
    expect(ran.labels.map(nameOf)).toEqual(["looker-rules", "looker-screen", "looker-first-timer", "fixer"]);
    expect(parseResult(ran.result).open.map((o) => o.worst)).toEqual([5, 1]);
    const clean = await runShape("look-fix", "G4", stub());
    expect(clean.ran.labels).not.toContain("G4.r1.p0:fixer:fixer");
    expect(parseResult(clean.ran.result).open).toEqual([]);
  });

  it("review: area reviewers and the root-cause investigator side by side, then the fixer", async () => {
    const answer = stub((c) => (roleOf(c) === "investigator" ? { found: [{ what: "the turn reset never runs", worst: 4 }], tests: ["turn.test.ts: resets"] } : {}));
    const { ran } = await runShape("review", "A1", answer);
    const finders = ran.calls.filter((c) => roleOf(c) !== "fixer");
    expect(finders.map(nameOf)).toEqual(["reviewer-engine", "reviewer-content", "reviewer-client", "reviewer-tests", "investigator"]);
    expect(new Set(finders.map((c) => c.at)).size).toBe(1);
    expect(ran.labels.map(nameOf).at(-1)).toBe("fixer");
  });

  it("tune-round: two blind diagnoses, a refuter, the builder, the mid-check, in that order", async () => {
    const { ran } = await runShape("tune-round", "A6", stub());
    expect(ran.labels.map(nameOf)).toEqual(["diagnosis-a", "diagnosis-b", "refuter", "builder", "mid-check"]);
    expect(ran.calls[2]!.at).toBeGreaterThan(ran.calls[1]!.at);
  });

  it("play: the seats play side by side, triage reads them, the fixer takes its findings; a step back and model runs come back", async () => {
    const answer = stub((c) =>
      roleOf(c) === "player" ? { model_runs: 2 } : roleOf(c) === "triage" ? { found: [{ what: "a solved line", worst: 4 }], step_back: { to: "A3", why: "solved" } } : {},
    );
    const { ran } = await runShape("play", "T5", answer, "first", 1);
    expect(ran.labels.map(nameOf)).toEqual(["player-model-a", "player-model-b", "player-model-c", "player-model-d", "player-first-timer-a", "player-first-timer-b", "triage", "fixer"]);
    const r = parseResult(ran.result);
    expect(r.modelRuns).toBe(12);
    expect(r.stepBack).toEqual({ to: "A3", why: "solved" });
  });

  it("art-batch: pilot, batch, lookers, finals; the rejected keys come back as a redo of the batch", async () => {
    const answer = stub((c) =>
      roleOf(c) === "batch" ? { redo: { batch: 40 } } : nameOf(c) === "looker-faces" ? { redo: { keys: ["enemy.d", "person.f"] } } : nameOf(c) === "looker-size" ? { redo: { keys: ["person.f"] } } : {},
    );
    const { ran } = await runShape("art-batch", "G3", answer);
    expect(ran.labels.map(nameOf)).toEqual(["pilot", "batch", "looker-faces", "looker-packet", "looker-staging", "looker-size", "looker-own", "finals"]);
    expect(parseResult(ran.result).redo).toEqual({ keys: ["enemy.d", "person.f"], batch: 40, drawn: [], missing: [] });
    const failed = await runShape("art-batch", "G3", stub((c) => (roleOf(c) === "pilot" ? { found: [{ what: "chroma under the floor", worst: 3 }] } : {})));
    expect(failed.ran.labels.map(nameOf)).toEqual(["pilot"]);
    const redo = await runShape("art-batch", "G3", stub(), "redo");
    expect(redo.ran.labels.map(nameOf)[0]).toBe("redo");
  });

  it("labels are the same on every run with the same args, and no two agents of a run share one", async () => {
    for (const [shape, stage] of [["several", "T3"], ["play", "A7"], ["art-batch", "G1"]] as const) {
      const a = await runShape(shape, stage, stub());
      const b = await runShape(shape, stage, stub());
      expect(a.ran.labels).toEqual(b.ran.labels);
      expect(new Set(a.ran.labels).size).toBe(a.ran.labels.length);
    }
  });

  it("the late-note rows each agent lists are merged: taken by any seat is taken", async () => {
    const answer = stub((c) => ({ late_notes: [{ id: "LN1", status: nameOf(c) === "looker-rules" ? "taken" : "not mine", how: nameOf(c) }, { id: "LN2", status: "not mine", how: "not this lane" }] }));
    const { ran } = await runShape("look-fix", "G4", answer);
    const notes = ran.result!["late_notes"] as { id: string; status: string; by: string[] }[];
    expect(notes.map((n) => [n.id, n.status])).toEqual([["LN1", "taken"], ["LN2", "not mine"]]);
    expect(notes[0]!.by).toHaveLength(3);
  });

  it("an agent with no result stops the shape after its role: no later seat runs, and `stopped` names it", async () => {
    const answer = stub((c) => (nameOf(c) === "judge-bold" ? null : {}));
    const { ran } = await runShape("several", "T2", answer);
    expect(ran.labels.filter((l) => !l.startsWith("probe:")).map(nameOf)).toEqual(["draft-1", "draft-2", "draft-3", "draft-4", "draft-codex", "judge-rows", "judge-buildable", "judge-bold"]);
    expect(ran.labels).toContain("probe:try1");
    expect(parseResult(ran.result).stopped).toEqual([{ label: "T2.r1.p0:judge:judge-bold", why: "no result (an API error, an outage, or a skip)" }]);
  });

  it("a shape launched without the launch line's args fails loudly", async () => {
    claude ??= new StubClaude(join(scratch, "home"));
    const ran = await claude.run(shapeFile("solo"), { stage: "A2" }, stub());
    expect(ran.error?.message).toMatch(/needs the launch line's args/);
  });
});
