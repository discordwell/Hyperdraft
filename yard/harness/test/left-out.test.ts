// A tracked file a sparse checkout leaves out (run/left-out.ts). Regression (2026-12-21): the Beast's words stage could
// not end, because its sparse lane's loop loaded block world's client, which reads its own art run's voxel manifest.

import { describe, expect, it } from "vitest";
import { type Checkout, checkoutAt, leftOutBySparse, missingFileOf } from "../run/left-out.ts";

const TOP = "/lanes/beast/words";
const ERROR = `Failed to load url ../../../../art-runs/yard-delve/final/voxel/manifest.json (resolved id: ../../../../art-runs/yard-delve/final/voxel/manifest.json) in ${TOP}/yard/games/delve/client/table.tsx. Does the file exist?`;
const PATH = "art-runs/yard-delve/final/voxel/manifest.json";

const checkout = (o: Partial<Checkout> = {}): Checkout => ({ top: TOP, sparse: true, exists: () => false, tracked: (p) => p === PATH, ...o });

describe("a tracked file a sparse checkout leaves out", () => {
  it("reads the missing file from the loader's error, against the module that asked for it", () => {
    expect(missingFileOf(ERROR)).toBe(`${TOP}/${PATH}`);
    expect(missingFileOf("Cannot read properties of undefined (reading 'cards')")).toBeNull();
  });

  it("is named when the checkout is sparse, the file is not on disk and the commit holds it", () => {
    expect(leftOutBySparse(ERROR, checkout())).toBe(PATH);
  });

  it("is a fault, not left out, in a whole checkout, for a file the commit does not hold, and for any other error", () => {
    expect(leftOutBySparse(ERROR, checkout({ sparse: false }))).toBeNull();
    expect(leftOutBySparse(ERROR, checkout({ tracked: () => false }))).toBeNull();
    expect(leftOutBySparse(ERROR, checkout({ exists: () => true }))).toBeNull();
    expect(leftOutBySparse("the pack names no card", checkout())).toBeNull();
    // A file outside the checkout is not the checkout's to leave out.
    expect(leftOutBySparse(ERROR.replace("../../../../art-runs", "../../../../../../art-runs"), checkout({ tracked: () => true }))).toBeNull();
  });

  it("asks this checkout through git", () => {
    const c = checkoutAt(import.meta.dirname)!;
    expect(c.tracked("yard/harness/run/left-out.ts") || c.exists(`${c.top}/yard/harness/run/left-out.ts`)).toBe(true);
    expect(c.tracked("yard/harness/run/no-such-file.ts")).toBe(false);
  });
});
