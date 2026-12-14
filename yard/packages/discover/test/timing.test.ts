// What the last finished run of a measure took, read back without playing anything (harness unit HY-b, gap 1b). Before,
// every gate job priced each tool at one flat 1,800 thread-seconds: block world's gate said "about 0.9 h of wall time"
// and its first chunk alone ran 85 minutes. A tool's pool now writes `<base>.timing.json` as it ends done, the runner
// reads it with `lastTiming`, and a run that played nothing whole (a warm cache) or did not finish leaves the last one.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import type { Progress, Timing } from "@yard/sim";
import { ProgressFile, parseFlags } from "@yard/sim";
import type { CensusJob } from "../src/index.ts";
import { DiskCache, Pool, lastTiming, playerHash } from "../src/index.ts";

const dir = mkdtempSync(join(tmpdir(), "yard-timing-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
afterEach(() => void delete process.env["YARD_MACHINE"]);

const ref = { module: fileURLToPath(new URL("./fixtures/stuck.ts", import.meta.url)), export: "stuck" };
const spec = parseFlags(["--bot", "p4", "--policy", "prior", "--la-kinds", "card,board", "--la-samples", "1", "--la-horizon", "0"]).spec;
const job = (seed: number): CensusJob => ({ game: ref, bot: spec, difficulty: "hard", arm: { id: "plain", player: "strongest", added: [], draft: "none" as const, dealAny: [] }, seeds: [seed], engine: [] });
const jobs = Array.from({ length: 4 }, (_, i) => job(2_000_001 + i));
const read = (f: string): Timing => JSON.parse(readFileSync(f, "utf8")) as Timing;

describe("a measure's timing", () => {
  it("a tool's pool that ends done writes what its chunks took, and lastTiming reads it back", async () => {
    const lab = join(dir, "a");
    const cache = new DiskCache(join(lab, "census-cache"));
    const pool = new Pool(1, cache, "timing", { file: join(lab, "census.progress.json"), tool: "discover:census", game: "stuck" });
    await pool.all("census", jobs);
    await pool.close();
    const file = join(lab, "census.timing.json");
    expect(existsSync(file)).toBe(true);
    const t = read(file);
    expect(t).toMatchObject({ version: 1, tool: "discover:census", game: "stuck", machine: "here", workers: 1, chunks: { total: 4, played: 4, partial: 0, cached: 0 } });
    expect(t.threadSeconds).toBeGreaterThan(0);
    expect(t.perChunk.mean).toBeCloseTo(t.threadSeconds / 4, 9);
    expect(t.perChunk.q1).toBeLessThanOrEqual(t.perChunk.q3);
    expect(t.wallSeconds).toBeGreaterThan(0);

    const last = lastTiming(lab, "census")!;
    expect(last.from).toBe("timing");
    expect(last.timing).toEqual(t);
    expect(last.source).toMatch(/^the census of \d{4}-\d\d-\d\d \(here, 1 workers\): 4 chunks, 4 played whole, [\d.]+ s a chunk \(mean\), [\d.]+ s at Q3, [\d.]+ s of wall time$/);

    // The same chunks again, answered whole from the cache: they price nothing, and the last timing stays.
    const warm = new Pool(1, cache, "timing", { file: join(lab, "census.progress.json"), tool: "discover:census", game: "stuck" });
    await warm.all("census", jobs);
    await warm.close();
    expect(read(file)).toEqual(t);

    // A run that failed leaves it too.
    const failed = new Pool(1, null, "timing", { file: join(lab, "census.progress.json"), tool: "discover:census", game: "stuck" });
    await failed.all("census", jobs.slice(0, 1));
    await failed.close(new Error("planted"));
    expect(read(file)).toEqual(t);
  }, 300_000);

  it("names the machine the chunks ran on", () => {
    process.env["YARD_MACHINE"] = "box";
    const lab = join(dir, "b");
    let now = 1_000_000;
    const p = new ProgressFile({ file: join(lab, "growth.progress.json"), tool: "discover:growth", game: "stub", workers: 2, heartbeatMs: 0, now: () => now });
    p.plan(3);
    for (const s of [10, 20, 30]) p.end(p.start({ key: `k${s}`, arm: "a", seeds: [1, 1], replay: "x" }), s);
    now += 60_000;
    p.close();
    const last = lastTiming(lab, "growth")!;
    expect(last.timing).toMatchObject({ machine: "box", workers: 2, wallSeconds: 60, threadSeconds: 60, chunks: { total: 3, played: 3 }, perChunk: { mean: 20, median: 20, max: 30 } });
    expect(last.source).toContain("(box, 2 workers)");
  });

  it("with no timing file, a done progress file is read from its quartiles, said as such; a running one is not", () => {
    const lab = join(dir, "c");
    let now = Date.parse("2026-12-14T07:37:45.713Z");
    const p = new ProgressFile({ file: null, tool: "discover:growth", game: "beast", heartbeatMs: 0, now: () => now });
    p.plan(200);
    for (let i = 0; i < 200; i++) p.end(p.start({ key: `k${i}`, arm: "a", seeds: [i, i], replay: "x" }), 5 + (i % 20));
    now += 795_000;
    p.close();
    const done: Progress = p.read();
    const progress = join(lab, "growth.progress.json");
    rmSync(lab, { recursive: true, force: true });
    mkdirSync(lab, { recursive: true });
    writeFileSync(progress, JSON.stringify(done));
    const last = lastTiming(lab, "growth")!;
    expect(last.from).toBe("progress");
    expect(last.timing.chunks).toEqual({ total: 200, played: 200, partial: 0, cached: 0 });
    expect(last.timing.perChunk.mean).toBeCloseTo((done.fence!.q1 + done.fence!.q3) / 2, 9);
    expect(last.timing.wallSeconds).toBe(795);
    expect(last.source).toMatch(/^the growth of 2026-12-14 \(here\): 200 chunks, 200 played whole, about [\d.]+ s a chunk \(the midhinge of its progress file's quartiles\), 795 s of wall time$/);

    writeFileSync(progress, JSON.stringify({ ...done, state: "running" }));
    expect(lastTiming(lab, "growth")).toBeNull();
    expect(lastTiming(join(dir, "none"), "census")).toBeNull();
  });

  it("a change to the progress and timing file's code leaves every result standing: the players' hash does not read it", () => {
    const root = join(dir, "root");
    const src = join(root, "packages", "sim", "src");
    mkdirSync(src, { recursive: true });
    writeFileSync(join(src, "bot.ts"), "export const a = 1;\n");
    writeFileSync(join(src, "progress.ts"), "export const b = 1;\n");
    const before = playerHash(root, null);
    writeFileSync(join(src, "progress.ts"), "export const b = 2;\n");
    expect(playerHash(root, null)).toBe(before);
    writeFileSync(join(src, "bot.ts"), "export const a = 2;\n");
    expect(playerHash(root, null)).not.toBe(before);
  });
});
