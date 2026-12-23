// She comes, whoever does not answer. Regression (2026-12-23): twice a saved run was opened while she was being made on the title, and the fight stood for minutes without her:
// a wait on the way to her was never answered, or failed without a word, and everything after it stood in line behind it.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Arrival } from "../client/arrive.ts";
import { blocks, plan } from "../ship/plan.ts";

/** Says nothing, ever. */
class Silent { static made = 0; static ended = 0; onmessage: unknown = null; onerror: unknown = null; constructor() { Silent.made++; } postMessage(): void {} terminate(): void { Silent.ended++; } }
const nobody = (): number => 0;
const plain = plan([], 1, new Map(), true), few = [...blocks(plain, 0.12).values()].slice(0, 9);
/** Whether it has settled when so much time has passed. */
async function settles(what: Promise<unknown>, ms: number): Promise<boolean> {
  let done = false;
  void what.then(() => { done = true; }, () => { done = true; });
  await vi.advanceTimersByTimeAsync(ms);
  return done;
}

beforeEach(() => {
  vi.useFakeTimers(); vi.resetModules(); Silent.made = Silent.ended = 0;
  vi.stubGlobal("Worker", Silent); vi.stubGlobal("requestAnimationFrame", nobody); vi.stubGlobal("requestIdleCallback", nobody);
  vi.stubGlobal("fetch", (_: unknown, { signal }: { signal: AbortSignal }) => new Promise((_done, no) => signal.addEventListener("abort", () => no(new Error("given up")))));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("the way to her", () => {
  it("ends every wait though nobody answers: no frame, no idle moment, no worker, no file", async () => {
    const [{ breath }, { nextFrame, file, answered }, { cardFree }, { Yard }] = await Promise.all([import("../ship/slices.ts"), import("../ship/waits.ts"), import("../ship/card.ts"), import("../ship/yard.ts")]);
    expect(await settles(breath(), 1000)).toBe(true);
    expect(await settles(nextFrame(), 1000)).toBe(true);
    expect(await settles(cardFree(), 16_000)).toBe(true);
    expect(await settles(answered(() => undefined), 13_000)).toBe(true);
    expect(await settles(file("a"), 25_000)).toBe(true);
    const yard = new Yard(); yard.users = 1;
    let got = 0; void yard.run(plain, few, 0.12).then((m) => { got = m.size; });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(got).toBe(9);
  });
  it("sends for workers anew that say nothing, and at once when the page is pressed after a while", async () => {
    const { Yard } = await import("../ship/yard.ts"), { seenAgain } = await import("../ship/waits.ts");
    const yard = new Yard(); yard.users = 1; void yard.run(plain, few, 0.12);
    await vi.advanceTimersByTimeAsync(1000); const first = Silent.made; expect(first).toBeGreaterThan(0);
    seenAgain(); await vi.advanceTimersByTimeAsync(1); expect(Silent.made).toBe(first);
    await vi.advanceTimersByTimeAsync(3000); seenAgain(); await vi.advanceTimersByTimeAsync(1);
    expect([Silent.made, Silent.ended]).toEqual([first * 2, first]);
  });
  // One of eight had lost four blocks of 1321, and for them she was kept away for good.
  it("has what one worker never answers made by those that do", async () => {
    let no = 0;
    class OneDead extends Silent { mine = no++; override postMessage(m?: { t: string; job: number; key: number }): void { if (this.mine > 0 && m?.t === "block") setTimeout(() => (this.onmessage as (e: unknown) => void)({ data: { job: m.job, key: m.key, patch: null } }), 10); } }
    vi.stubGlobal("Worker", OneDead); vi.stubGlobal("navigator", { hardwareConcurrency: 4 });
    const { Yard } = await import("../ship/yard.ts"), yard = new Yard(); yard.users = 1;
    let got = 0; void yard.run(plain, few, 0.12).then((m) => { got = m.size; });
    await vi.advanceTimersByTimeAsync(4000); expect(got).toBe(0);
    await vi.advanceTimersByTimeAsync(2000); expect([got, Silent.made, Silent.ended]).toEqual([9, 3, 1]);
  });
  it("waits for workers that are slow and still answer", async () => {
    class Slow extends Silent { override postMessage(m?: { t: string; job: number; key: number }): void { if (m?.t === "block") setTimeout(() => (this.onmessage as (e: unknown) => void)({ data: { job: m.job, key: m.key, patch: null } }), 4000 * m.job); } }
    vi.stubGlobal("Worker", Slow);
    const { Yard } = await import("../ship/yard.ts"), yard = new Yard(); yard.users = 1;
    let got: unknown[] = []; void yard.run(plain, few, 0.12).then((m) => { got = [...m.values()]; });
    await vi.advanceTimersByTimeAsync(50_000);
    expect(got).toEqual(Array(9).fill(null)); expect(Silent.ended).toBe(0);
  });
  it("asks a second time for a file that did not come", async () => {
    let asked = 0;
    vi.stubGlobal("fetch", async () => { if (++asked === 1) throw new Error("the line is dead"); return new Response("here"); });
    const { file } = await import("../ship/waits.ts");
    expect([await (await file("a")).text(), asked]).toEqual(["here", 2]);
  });
  it("goes the way once, past what fails, however often the page changes on it", async () => {
    const went: string[] = [], done: string[] = [];
    const arrival = new Arrival([() => { went.push("one"); throw new Error("no"); }, async () => { went.push("two"); await new Promise((r) => setTimeout(r, 500)); }], async () => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    let drop = arrival.want([() => done.push("title")]);
    for (let i = 0; i < 20; i++) { await vi.advanceTimersByTimeAsync(100); drop(); drop = arrival.want([() => done.push(`page ${i}`)]); }
    await vi.advanceTimersByTimeAsync(100);
    expect(went).toEqual(["one", "two"]); expect(done).not.toContain("title"); expect(done.at(-1)).toBe("page 19");
  });
});
