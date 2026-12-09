// The disk plan read again when an art stage launches (HC, 2026-12-08). The second game's disk plan was sized at its
// start at a guessed picture count, and only the art tool's catalog, run by an agent inside the batch, sized it again:
// a batch the volume could not hold would have started its agents first. Now `advance` reads the disk at the art plan's
// own count before it prints the batch's launch line, and halts with the figure when the volume does not hold it.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { artDiskAtLaunch } from "../cmd/advance.ts";
import { artDiskNow } from "../run/art-disk.ts";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { GiB, testVolume } from "../run/disk.ts";
import { Tx, initState, type RunConfig } from "../run/state.ts";

const root = mkdtempSync(join(tmpdir(), "yard-art-disk-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const disk = { total: 4 * GiB, floor: 5 * GiB, items: [] };
const run: RunConfig = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-08T00:00:00.000Z", disk };
const at = "2026-12-08T01:00:00.000Z";

function withArtReady() {
  const s = initState(run, run.created);
  s.stages["G1"]!.status = "ready";
  s.stages["A1"]!.status = "ready";
  return s;
}

describe("an art batch's launch", () => {
  it("halts the run with the figure when the volume does not hold the plan, and nothing launches", async () => {
    const s = withArtReady();
    const t = new Tx(at);
    const read = await artDiskAtLaunch(s, t, run, async () => ({ ok: false, lines: ["disk: the plan at 412 pictures (the art plan's budget)", "x's disk plan: refused, 3.1 GiB short"] }));
    expect(read).toEqual(["G1"]);
    expect(s.halt).toMatchObject({ reason: "disk-floor", stage: "G1" });
    expect(s.halt!.message).toMatch(/the plan at 412 pictures .* refused, 3\.1 GiB short No picture was generated\./);
    expect(s.halt!.message).toContain("pnpm yard reap disk --game x");
    // The batch is still ready: it launches once the halt is answered and the disk holds the plan.
    expect(s.stages["G1"]!.status).toBe("ready");
    expect(t.rows.find((r) => r.event === "load")).toMatchObject({ stage: "G1", disk: "short" });
  });

  it("lets the batch launch when the volume holds it, and reads nothing for a stage that paints nothing or a run with no plan", async () => {
    const s = withArtReady();
    let reads = 0;
    const ok = async () => (reads++, { ok: true, lines: ["fits"] });
    expect(await artDiskAtLaunch(s, new Tx(at), run, ok)).toEqual(["G1"]);
    expect(s.halt).toBeNull();
    const { disk: _none, ...planless } = run;
    expect(await artDiskAtLaunch(withArtReady(), new Tx(at), planless, ok)).toEqual([]);
    expect(reads).toBe(1);
  });

  it("reads the first game's art plan against a volume, by the catalog's own rule", async () => {
    const small = await artDiskNow("four-dollars", disk, testVolume(root, 6 * GiB));
    expect(small.ok).toBe(false);
    expect(small.lines[0]).toMatch(/^disk: the plan at \d+ pictures \(the art plan's budget: /);
    expect(small.lines.at(-1)).toMatch(/refused, .* short$/);
    const big = await artDiskNow("four-dollars", disk, testVolume(root, 4096 * GiB));
    expect(big.ok).toBe(true);
  });
});
