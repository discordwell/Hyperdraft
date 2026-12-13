// `pnpm yard art check <batch> --game <id>` reads a batch with the game's kept finals for the floor of strong colour, as
// the gate does (ask T7-batch-floor; builder C's line for the checker, harness unit HU): before, the command read a
// batch alone while the gate read it with the kept cast, so a batch the command passed could fail the gate.

import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { keptDir } from "../cmd/art.ts";

const root = mkdtempSync(join(tmpdir(), "yard-art-kept-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("the art command's kept finals", () => {
  it("reads a batch beside the game's kept finals, and never the finals with themselves", () => {
    const finals = join(root, "final", "voxel");
    const batch = join(root, "raw", "B");
    mkdirSync(finals, { recursive: true });
    mkdirSync(batch, { recursive: true });
    expect(keptDir(finals, batch)).toBe(finals);
    expect(keptDir(finals, `${finals}/`)).toBeNull();
    expect(keptDir(null, batch)).toBeNull();
    expect(keptDir(join(root, "final", "none"), batch)).toBeNull();
  });
});
