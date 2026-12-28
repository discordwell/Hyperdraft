// What the ship is drawn from fits what the game says is on her: every look has a kind, and every card, person and arm a drawing of its own.

import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { Bears, allRibs } from "../client/bears.ts";
import type { Told } from "../client/ship.ts";
import { FOLK } from "../ship/folk.ts";
import { blocks, plan } from "../ship/plan.ts";
import { THINGS } from "../ship/things.ts";
import { Yard } from "../ship/yard.ts";

describe("the ship", () => {
  it("draws each of them, as it comes and grown further, with no number that is not one", () => {
    const wrong: string[] = [], each = { ...THINGS, ...FOLK }, all = Object.keys(each);
    for (let i = 0; i < all.length; i += 10) for (const way of [{}, { way: "own", level: 1 } as const]) {
      const ten = all.slice(i, i + 10), p = plan(ten.map((what, n) => ({ id: what, kind: "gland", what, at: 0.1 + n * 0.08, ...way })), 1, new Map(), true);
      if (![...p.prims, ...p.sculpt.threads.pos, ...p.sculpt.sheets.pos].every(Number.isFinite)) wrong.push(`no number, in one of ${ten.join()}`);
      wrong.push(...ten.filter((what, n) => each[what]!.draw !== undefined && p.placed[n]!.cloud.length < 4));
    }
    expect(wrong).toEqual([]);
  });
  // the game is built by loading its modules where there is no page: one that asked for the window as it loaded stopped every build
  it("loads where there is no page", async () => {
    expect("document" in globalThis).toBe(false);
    expect((await import("../ship/watch.ts")).pace.step).toBe(0);
  });
  // a ship put away while her skin was being made left the next one waiting for it for ever, and nothing was said
  it("makes the next ship though the last was put away half made", async () => {
    let answers = false;
    class Hand { onmessage: ((e: { data: unknown }) => void) | null = null; onerror = null; terminate(): void {} postMessage(m: { t: string; job: number; key: number }): void { if (answers && m.t === "block") queueMicrotask(() => this.onmessage?.({ data: { job: m.job, key: m.key, patch: null } })); } }
    vi.stubGlobal("Worker", Hand);
    try {
      const yard = new Yard(), p = plan([], 1, new Map(), true), ask = [...blocks(p, 0.12).values()].slice(0, 9);
      yard.users = 1; const first = yard.run(p, ask, 0.12); await new Promise((r) => setTimeout(r)); yard.leave(); await first;
      answers = true; yard.users = 1; expect((await yard.run(p, ask, 0.12)).size).toBe(9);
    } finally { vi.unstubAllGlobals(); }
  }, 5000);
  // a uniform and a function of one name once kept every wound from being drawn
  it("has no shader in which one name is two things", () => {
    const text = readFileSync(new URL("../ship/look.ts", import.meta.url), "utf8");
    const uniforms = new Set([...text.matchAll(/uniform\s+(?:(?:low|medium|high)p\s+)?\w+\s+([^;]+);/g)].flatMap((m) => m[1]!.split(",").map((n) => n.trim().replace(/\[.*/, ""))));
    const functions = [...text.matchAll(/^\s*(?:float|void|vec[234]|mat[34])\s+(\w+)\s*\(/gm)].map((m) => m[1]!);
    expect(uniforms.size).toBeGreaterThan(10); expect(functions.length).toBeGreaterThan(10);
    expect(functions.filter((n) => uniforms.has(n))).toEqual([]);
  });
  // A run opened in a fight told her of her wounds before she was made, and nobody heard it; one page made her on the spot to be heard (2026-12-23)
  it("hears what was said of her before she was made, once she is, and not before", () => {
    const heard: Told[] = [], her = { tell: (what: Told) => { heard.push(what); return Promise.resolve(); } }, bears = new Bears();
    bears.say({ wounds: { 0: 0.4, 2: 0 } }); bears.say({ hang: false }); bears.say({ dead: "lies", wounds: { 2: 0.7 } });
    expect(heard).toEqual([]);
    bears.made(her);
    expect(heard).toEqual([{ wounds: { 0: 0.4, 2: 0.7 }, hang: false, dead: "lies" }]);
    bears.say({ hang: true });
    expect(heard.at(-1)).toEqual({ hang: true });
  });
  it("has no wound of the last run on a page that says she has none", () => {
    const open: Record<number, number> = {}, bears = new Bears(); bears.made({ tell: (what: Told) => { Object.assign(open, what.wounds); return Promise.resolve(); } });
    bears.say({ wounds: allRibs([0, 0.7, 0, 0.4]) }); expect(open).toEqual({ 0: 0, 1: 0.7, 2: 0, 3: 0.4, 4: 0 });
    bears.say({ wounds: allRibs([]) }); expect(open).toEqual({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 });
  });
});
