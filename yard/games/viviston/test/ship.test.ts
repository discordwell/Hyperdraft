// What the ship is drawn from fits what the game says is on her: every look has a kind, and every card, person and arm a drawing of its own.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARMS } from "../content/arms.ts";
import { CARDS } from "../content/cards.ts";
import { PEOPLE } from "../content/people.ts";
import { FOLK } from "../ship/folk.ts";
import { MODELS } from "../ship/kinds.ts";
import { lifted, paintOf, plan } from "../ship/plan.ts";
import { THINGS } from "../ship/things.ts";

type Looks = Readonly<Record<string, { readonly looks: string }>>;
const all = Object.entries({ ...(CARDS as Looks), ...(PEOPLE as Looks), ...(ARMS as Looks) });

describe("the ship", () => {
  it("has a kind for every look", () => {
    expect(all.filter(([, c]) => !(c.looks in MODELS)).map(([id, c]) => `${id}: ${c.looks}`)).toEqual([]);
  });
  it("has a drawing for every card, person and arm that is seen", () => {
    const drawn = { ...THINGS, ...FOLK }, plain = new Set(["plain", "itStuck"]);
    expect(all.filter(([id, c]) => !(id in drawn) && !plain.has(id) && c.looks !== "container").map(([id]) => id)).toEqual([]);
  });
  it("draws each of them, as it comes and grown further, with no number that is not one", () => {
    const wrong: string[] = [];
    for (const what of [...Object.keys(THINGS), ...Object.keys(FOLK)]) for (const way of [undefined, "own", "metal"] as const) {
      const p = plan([{ id: "one", kind: "gland", what, at: 0.47, ...(way === undefined ? {} : { way, level: 1 }) }], 1, new Map(), true);
      if (![...p.prims, ...p.sculpt.threads.pos, ...p.sculpt.sheets.pos].every(Number.isFinite) || p.placed[0]!.cloud.length < 4) wrong.push(`${what} ${way ?? ""}`);
    }
    expect(wrong).toEqual([]);
  });
  it("has no container in the hold that was taken out of it, and says what colour each is", () => {
    const box = (i: number, hurt?: number) => ({ id: `box:${i}`, kind: "container", at: 0.8 - i * 0.041, ...(hurt === undefined ? {} : { hurt }) });
    expect([box(0), box(1, 0.5), box(2, 0.97)].map(lifted)).toEqual([false, false, true]);
    expect(lifted({ id: "one", kind: "gland", what: "palm", hurt: 0.97 })).toBe(false);
    const p = plan([box(0), box(1), box(2, 0.97)], 1, new Map(), true);
    expect(p.crates.map((c) => paintOf(c)).every((c) => /^#[0-9a-f]{6}$/.test(c))).toBe(true);
    expect(p.placed.every((q) => p.crates.some((c) => c.part === q.index))).toBe(true);
  });
  // the game is built by loading its modules where there is no page: one that asked for the window as it loaded stopped every build
  it("loads where there is no page", async () => {
    expect("document" in globalThis).toBe(false);
    expect((await import("../ship/watch.ts")).pace.step).toBe(0);
  });
  // when a part joined, every part after it in the list was once built again
  it("keeps the number of every part when one joins before it", () => {
    const seen = new Map<string, readonly [number, number]>(), arm = { id: "arm:0", kind: "arm", at: 0.4, around: 1.45 }, a = { id: "a", kind: "gland", what: "palm", at: 0.47 }, b = { id: "b", kind: "gland", what: "nip", at: 0.6 };
    const before = plan([a, arm], 1, seen, true).placed.find((q) => q.part.id === "arm:0")!.index;
    expect(plan([a, b, arm], 1, seen, true).placed.find((q) => q.part.id === "arm:0")!.index).toBe(before);
  });
  // a uniform and a function of one name once kept every wound from being drawn
  it("has no shader in which one name is two things", () => {
    const text = readFileSync(new URL("../ship/look.ts", import.meta.url), "utf8");
    const uniforms = new Set([...text.matchAll(/uniform\s+(?:(?:low|medium|high)p\s+)?\w+\s+([^;]+);/g)].flatMap((m) => m[1]!.split(",").map((n) => n.trim().replace(/\[.*/, ""))));
    const functions = [...text.matchAll(/^\s*(?:float|void|vec[234]|mat[34])\s+(\w+)\s*\(/gm)].map((m) => m[1]!);
    expect(uniforms.size).toBeGreaterThan(10); expect(functions.length).toBeGreaterThan(10);
    expect(functions.filter((n) => uniforms.has(n))).toEqual([]);
  });
});
