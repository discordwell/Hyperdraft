// The registry finds checks and plants by file name and refuses what DESIGN 3.2 to 3.4 forbid (BUILD.md H1, item 4).

import { afterEach, describe, expect, it } from "vitest";
import { openHarness } from "../checks/registry.ts";
import type { CheckSpec, Toy } from "./toy.ts";
import { checkFiles, row, toyHarness } from "./toy.ts";

const ROWS = [row("T1"), row("T2", { mark: "guideline", binding: "loose" }), row("T9", { proposed: ["3 times†"] })];

let toy: Toy | null = null;
afterEach(() => {
  toy?.remove();
  toy = null;
});

/** A toy registry of these checks, each with its plant, and any other files. */
async function load(specs: readonly CheckSpec[], files: Readonly<Record<string, string>> = {}) {
  toy = toyHarness(ROWS, Object.assign({}, ...specs.map((s) => checkFiles(s)), files));
  return (await openHarness(toy.dir)).registry;
}

const reasons = (r: Awaited<ReturnType<typeof load>>, id: string) => r.refused.filter((x) => x.id === id).map((x) => x.reason);

describe("the registry", () => {
  it("finds a new check and its plant by file name, with no other file edited", async () => {
    const r = await load([{ id: "t.x" }]);
    expect([...r.checks.keys()]).toEqual(["t.x"]);
    expect([...r.plants.keys()]).toEqual(["t.x"]);
    expect(r.refused).toEqual([]);
  });

  it("refuses a screen check registered for a stage that holds no graphics lane", async () => {
    const r = await load([{ id: "screen.toy", stages: ["G4", "F5"], reads: ["facts"] }, { id: "t.words", stages: ["F5"] }]);
    expect(r.checks.has("screen.toy")).toBe(false);
    expect(reasons(r, "screen.toy")).toEqual([expect.stringContaining("registered for F5, which holds no graphics lane")]);
    expect(r.checks.has("t.words")).toBe(true);
  });

  // HH-A (2026-12-09): a gate makes again only the records its checks name, so a screen check that names none would read
  // records written before the gate's merge, as every screen gate of the second game's slice did.
  it("refuses a screen check that names no record it reads, and a record it does not know", async () => {
    const r = await load([{ id: "screen.bare", stages: ["G4"] }, { id: "screen.odd", stages: ["G4"], reads: ["frames"] }, { id: "screen.ok", stages: ["G4"], reads: ["facts", "resize"] }]);
    expect(reasons(r, "screen.bare")).toEqual([expect.stringContaining("names no record it reads")]);
    expect(reasons(r, "screen.odd")).toEqual([expect.stringContaining("reads is not a list of records (facts, resize, whole, screens)")]);
    expect(r.checks.get("screen.ok")?.reads).toEqual(["facts", "resize"]);
  });

  it("refuses a check with no plant", async () => {
    const r = await load([{ id: "t.bare", plants: [] }]);
    expect(r.checks.has("t.bare")).toBe(false);
    expect(reasons(r, "t.bare")).toEqual([expect.stringContaining("has no plant")]);
  });

  it("refuses a check whose plant file does not exist", async () => {
    toy = toyHarness(ROWS, checkFiles({ id: "t.orphan" }, false));
    const r = (await openHarness(toy.dir)).registry;
    expect(reasons(r, "t.orphan")).toEqual([expect.stringContaining("names plant t.orphan, which is not registered")]);
  });

  it("refuses a gate bound to a loose row, and lets a census hold it", async () => {
    const r = await load([{ id: "t.gate", rows: ["T2"] }, { id: "t.census", rows: ["T2"], cls: "advisory" }]);
    expect(reasons(r, "t.gate")).toEqual([expect.stringContaining("is a gate on loose row T2")]);
    expect(r.checks.has("t.census")).toBe(true);
  });

  it("refuses a † target registered as a band or a gate, and lets a census read it", async () => {
    const r = await load([
      { id: "t.band", cls: "band", target: "t.dagger" },
      { id: "t.gate", cls: "gate", target: "t.dagger" },
      { id: "t.list", cls: "advisory", target: "t.dagger" },
    ]);
    expect(reasons(r, "t.band")).toEqual([expect.stringContaining("a number a maintainer proposed (ledger† 3 times†)")]);
    expect(reasons(r, "t.gate")).toEqual([expect.stringContaining("ledger†")]);
    expect(r.checks.has("t.list")).toBe(true);
  });

  it("refuses a band on an invented or inferred target, and one with no target", async () => {
    const r = await load([{ id: "t.invented", cls: "band", target: "t.invented" }, { id: "t.inferred", cls: "band", target: "t.inferred" }, { id: "t.none", cls: "band" }]);
    expect(reasons(r, "t.invented")).toEqual([expect.stringContaining("invented")]);
    expect(reasons(r, "t.inferred")).toEqual([expect.stringContaining("inferred")]);
    expect(reasons(r, "t.none")).toEqual([expect.stringContaining("a band with no target")]);
  });

  it("reads a reference figure as a band only on the population it describes", async () => {
    const firstTimer = { player: "first-timer", difficulty: "regular", acts: [1, 3] } as const;
    const reference = { player: "reference", difficulty: "hard", acts: [1, 3] } as const;
    const r = await load([
      { id: "t.unmatched-ref", cls: "band", target: "t.unmatched", on: reference },
      { id: "t.unmatched-new", cls: "band", target: "t.unmatched", on: firstTimer },
      { id: "t.matched-ref", cls: "band", target: "t.matched", on: reference },
      { id: "t.matched-new", cls: "band", target: "t.matched", on: firstTimer },
      { id: "t.matched-gate", cls: "gate", target: "t.matched", on: reference },
    ]);
    expect(reasons(r, "t.unmatched-ref")).toEqual([expect.stringContaining("another population")]);
    expect(r.checks.has("t.unmatched-new")).toBe(true);
    expect(r.checks.has("t.matched-ref")).toBe(true);
    expect(reasons(r, "t.matched-new")).toEqual([expect.stringContaining("read on another population it is advisory")]);
    expect(reasons(r, "t.matched-gate")).toEqual([expect.stringContaining("a band at most")]);
  });

  it("refuses a gate on a control, a gate on a band target, a row or target that does not exist", async () => {
    const r = await load([
      { id: "t.control", cls: "gate", target: "t.control" },
      { id: "t.on-band", cls: "gate", target: "t.owner-band" },
      { id: "t.owner", cls: "gate", target: "t.owner-gate" },
      { id: "t.row", rows: ["T404"] },
      { id: "t.target", cls: "advisory", target: "t.nowhere" },
    ]);
    expect(reasons(r, "t.control")).toEqual([expect.stringContaining("a band at most")]);
    expect(reasons(r, "t.on-band")).toEqual([expect.stringContaining("classes a band")]);
    expect(r.checks.has("t.owner")).toBe(true);
    expect(reasons(r, "t.row")).toEqual([expect.stringContaining("names row T404")]);
    expect(reasons(r, "t.target")).toEqual([expect.stringContaining("names target t.nowhere")]);
  });

  it("refuses a record whose id is not the one its file name gives, and a file that does not import", async () => {
    const r = await load([], { "checks/t/named.check.ts": 'export default { id: "t.other", rows: [], level: "data", cls: "advisory", stages: [], plants: ["t.named"], async run() {} };\n', "plants/t/named.plant.ts": 'export default { id: "t.named", rows: [], what: "x", async make(g, c) { return { game: g, ctx: c }; } };\n', "checks/t/broken.check.ts": "export default {;\n" });
    expect(reasons(r, "t.named")).toEqual([expect.stringContaining("is not 't.named'")]);
    expect(reasons(r, "t.broken")).toEqual([expect.stringContaining("could not be imported")]);
  });
});
