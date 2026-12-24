// What the ship is drawn from fits what the game says is on her: every look has a kind, and every card, person and arm a drawing of its own.

import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { Bears, allRibs } from "../client/bears.ts";
import { KINDS } from "../client/her.ts";
import type { Told } from "../client/ship.ts";
import { ARMS } from "../content/arms.ts";
import { CARDS } from "../content/cards.ts";
import { PEOPLE } from "../content/people.ts";
import { Field, STRIDE } from "../ship/field.ts";
import { FOLK } from "../ship/folk.ts";
import { MODELS } from "../ship/kinds.ts";
import { another, blocks, lifted, paintOf, plan, stepOf, toneOf } from "../ship/plan.ts";
import { Sculpt, cross, dot, sub } from "../ship/sculpt.ts";
import type { V3 } from "../ship/sculpt.ts";
import { THINGS } from "../ship/things.ts";
import { Yard } from "../ship/yard.ts";

type Looks = Readonly<Record<string, { readonly looks: string }>>;
const all = Object.entries({ ...(CARDS as Looks), ...(PEOPLE as Looks), ...(ARMS as Looks) });

describe("the ship", () => {
  it("is told of every kind by its name in the first script, which is sent without the drawings", () => { expect([...KINDS].toSorted()).toEqual(Object.keys(MODELS).toSorted()); });
  it("has a kind for every look", () => {
    expect(all.filter(([, c]) => !(c.looks in MODELS)).map(([id, c]) => `${id}: ${c.looks}`)).toEqual([]);
  });
  it("has a drawing for every card, person and arm that is seen", () => {
    const drawn = { ...THINGS, ...FOLK }, plain = new Set(["plain", "itStuck"]);
    expect(all.filter(([id, c]) => !(id in drawn) && !plain.has(id) && c.looks !== "container").map(([id]) => id)).toEqual([]);
  });
  it("has a place on her for everybody aboard, seen or not, where a hand can hold them", () => {
    const parts = Object.keys(PEOPLE).map((id) => ({ id: `person:${id}`, kind: "gland", what: id, size: 0.8 })), placed = plan(parts, 1, new Map(), true).placed;
    expect(placed.map((q) => q.part.id)).toEqual(parts.map((q) => q.id));
    expect(placed.filter((q) => !q.mid.every(Number.isFinite) || !(q.reach > 0) || Math.hypot(...q.mid) > 12).map((q) => q.part.id)).toEqual([]);
  });
  it("draws each of them, as it comes and grown further, with no number that is not one", () => {
    const wrong: string[] = [], drawn = (what: string) => ({ ...THINGS, ...FOLK })[what]!.draw !== undefined;
    for (const what of [...Object.keys(THINGS), ...Object.keys(FOLK)]) for (const way of [undefined, "own", "metal"] as const) {
      const p = plan([{ id: "one", kind: "gland", what, at: 0.47, ...(way === undefined ? {} : { way, level: 1 }) }], 1, new Map(), true);
      if (![...p.prims, ...p.sculpt.threads.pos, ...p.sculpt.sheets.pos].every(Number.isFinite) || p.placed[0]!.cloud.length < (drawn(what) ? 4 : 0)) wrong.push(`${what} ${way ?? ""}`);
    }
    expect(wrong).toEqual([]);
  });
  it("shows the outside of what is hard and round, not its inside", () => {
    // A ring was wound the other way about: only its far side was drawn, lit as if it were the near one.
    const forms: Record<string, (S: Sculpt) => void> = {
      ring: (S) => S.loop([0, 0, 0], [0, 0, 1], [0, 1, 0], 1, 0.2, 0.7),
      turned: (S) => S.turn([0, 0, 0], [0, 0, 1], [[0, 0.3], [1, 0.3], [1, 0]]),
      ball: (S) => S.ball([0, 0, 0], [0, 0, 1], [0, 1, 0], 0.4, 0.3, 0.3),
      block: (S) => S.block([0, 0, 0], [0, 0, 1], [0, 1, 0], 0.5, 0.4, 0.3, 0.05),
      plate: (S) => S.cut([0, 0, 0], [1, 0, 0], [0, 1, 0], [[-1, -1], [0, -0.2], [1, -1], [1, 1], [-1, 1]], 0.1, 0.03),
      thread: (S) => S.thread([[0, 0, 0], [1, 0, 0], [2, 0, 0]], [0.2, 0.2, 0.2]),
    };
    const inside = Object.entries(forms).map(([name, draw]) => {
      const S = new Sculpt(); draw(S);
      const { pos, nor, idx } = S.threads, at = (l: readonly number[], i: number): V3 => [l[i * 3]!, l[i * 3 + 1]!, l[i * 3 + 2]!];
      let wrong = 0;
      for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i]!, idx[i + 1]!, idx[i + 2]!], p = at(pos, a); if (dot(cross(sub(at(pos, b), p), sub(at(pos, c), p)), at(nor, a)) < -1e-9) wrong++; }
      return [name, idx.length > 0, wrong];
    });
    expect(inside).toEqual(Object.keys(forms).map((name) => [name, true, 0]));
  });
  it("has no container in the hold that was taken out of it, and says what colour each is", () => {
    const box = (i: number, hurt?: number) => ({ id: `box:${i}`, kind: "container", at: 0.8 - i * 0.041, ...(hurt === undefined ? {} : { hurt }) });
    expect([box(0), box(1, 0.5), box(2, 0.97)].map(lifted)).toEqual([false, false, true]);
    expect(lifted({ id: "one", kind: "gland", what: "palm", hurt: 0.97 })).toBe(false);
    const p = plan([box(0), box(1), box(2, 0.97)], 1, new Map(), true);
    expect(p.crates.map((c) => paintOf(c)).every((c) => /^#[0-9a-f]{6}$/.test(c))).toBe(true);
    expect(p.placed.every((q) => p.crates.some((c) => c.part === q.index))).toBe(true);
  });
  // on the title's Continue she once stood as she set out, till the body of the run was built
  it("knows another run's body from her own with a part or two more", () => {
    const of = (from: number, n: number) => Array.from({ length: n }, (_, i) => ({ id: `card:${from + i}`, kind: "gland", what: "palm" })), box = { id: "box:0", kind: "container" };
    expect(another(of(0, 9), of(0, 12))).toBe(false);
    expect(another([...of(0, 9), box], [...of(0, 8), { id: "way", kind: "way", size: 0.5 }])).toBe(false);
    expect(another(of(0, 9), of(0, 24))).toBe(true);
    expect(another(of(0, 9), of(20, 9))).toBe(true);
  });
  it("darkens with how far she has come, and the way itself is no part of her", () => {
    const a = { id: "a", kind: "gland", what: "palm", at: 0.47 }, way = (size: number) => ({ id: "way", kind: "way", size });
    expect(toneOf([a, way(0.1)])).toBeLessThan(toneOf([a, way(0.6)]));
    expect(toneOf([a, way(0.6)])).toBeLessThan(toneOf([a, way(1)]));
    expect(plan([way(0.5), a], 1, new Map(), true).placed.map((q) => q.part.id)).toEqual(["a"]);
    // eleven things joined her, as in the middle one of many runs that were won: she arrives in her last shape, and not before the last fight
    const run = Array.from({ length: 11 }, (_, i) => ({ id: `c${i}`, kind: "gland", size: 1.2, level: i % 2 }));
    expect(stepOf(toneOf([...run, way(1)]))).toBe(1);
    expect(stepOf(toneOf([...run, way(0.85)]))).toBeLessThan(0.9);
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
  // when a part joined, every part after it in the list was once built again
  it("keeps the number of every part when one joins before it", () => {
    const seen = new Map<string, readonly [number, number]>(), arm = { id: "arm:0", kind: "arm", at: 0.4, around: 1.45 }, a = { id: "a", kind: "gland", what: "palm", at: 0.47 }, b = { id: "b", kind: "gland", what: "nip", at: 0.6 };
    const before = plan([a, arm], 1, seen, true).placed.find((q) => q.part.id === "arm:0")!.index;
    expect(plan([a, b, arm], 1, seen, true).placed.find((q) => q.part.id === "arm:0")!.index).toBe(before);
  });
  // where the Great Arm's fist lay against a small arm the skin belonged to neither, and stayed hanging under her when both had folded away
  it("leaves no skin between two limbs that touch that belongs to neither", () => {
    const S = new Sculpt(); S.part = 1; S.tube([[-1, 0, 0], [1, 0, 0]], [0.2, 0.2], { k: 0.15 }); S.part = 2; S.tube([[0, 0.3, -1], [0, 0.3, 1]], [0.2, 0.2], { k: 0.15 });
    const count = S.forms.length, prims = new Float32Array(count * STRIDE), n = 41, field = new Field(n), at = (f: (i: number) => number) => Float32Array.from({ length: n }, (_, i) => f(i));
    S.forms.forEach((f, i) => prims.set(f, i * STRIDE)); field.prims = prims; field.tables = new Float32Array(S.tables);
    // a line from the middle of the one to the middle of the other
    field.run(Uint16Array.from({ length: count }, (_, i) => i), count, n, at(() => 0), at((i) => (i / (n - 1)) * 0.3), at(() => 0), new Float32Array(n), true, false);
    expect(new Set(field.flesh.part)).toEqual(new Set([1, 2]));
    expect(Math.min(...field.flesh.own)).toBeGreaterThan(0.9);
  });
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
