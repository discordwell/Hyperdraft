// LN192 (2026-12-12): the owner said the third game's story, style and look stand, after its send-back had set them
// following with nothing kept. `yard back --keep <stages>` with no `--to` records his words: nothing is sent back, and
// each kept stage's end holds a change to its result until a checkpoint names the finding that made it false
// (run/guard.ts `keptFaults`, held in harness/test/stage/stage.test.ts).

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { appendLateNote } from "../brief/late-notes.ts";
import { keepParts } from "../cmd/back.ts";
import { keptBy } from "../run/guard.ts";
import { readJournal } from "../run/journal.ts";
import { initRun } from "../run/state.ts";

const root = mkdtempSync(join(tmpdir(), "yard-kept-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("the owner's words keep a stage's result", () => {
  it("with no send-back: the stages are kept from then on, run twice it writes nothing, and only his words keep one", () => {
    const dir = join(root, "runs", "probe");
    initRun(dir, { game: "probe", theme: "a dry run", stops: [1], created: "2026-12-12T00:00:00.000Z" });
    const row = (by: "owner" | "maintainer", rule: string) => appendLateNote(dir, "probe", { at: "2026-12-12T01:00:00.000Z", by, rule, quote: by === "owner" ? "The story is basically okay" : null, mark: by === "owner" ? "verdict" : null, binding: by === "owner" ? "kept" : null, placed: null }, null);
    const his = row("owner", "The story and the style stand as built and are not designed again.");
    const mine = row("maintainer", "The look is kept while the mechanic is drafted again.");
    expect(() => keepParts({ dir, keep: ["T2"], notes: [mine.id], now: "2026-12-12T02:00:00.000Z" })).toThrow(/only the owner's words keep a stage's result/);
    expect(keepParts({ dir, keep: ["T2", "T6"], notes: [his.id], now: "2026-12-12T02:00:00.000Z" })[0]).toMatch(/^T2, T6 kept on his words/);
    expect(keepParts({ dir, keep: ["T2", "T6"], notes: [his.id], now: "2026-12-12T03:00:00.000Z" })[0]).toMatch(/^Already kept/);
    expect(readJournal(dir).filter((r) => r.event === "kept")).toHaveLength(1);
    expect(keptBy(dir, "T2")).toEqual({ rows: [his.id], at: "2026-12-12T02:00:00.000Z" });
    expect(keptBy(dir, "T3")).toBeNull();
  });
});
