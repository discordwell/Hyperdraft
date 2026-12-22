// What the ship is drawn from fits what the game says is on her: every look has a kind, and every card, person and arm a drawing of its own.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARMS } from "../content/arms.ts";
import { CARDS } from "../content/cards.ts";
import { PEOPLE } from "../content/people.ts";
import { FOLK } from "../ship/folk.ts";
import { MODELS } from "../ship/kinds.ts";
import { plan } from "../ship/plan.ts";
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
  // a uniform and a function of one name once kept every wound from being drawn
  it("has no shader in which one name is two things", () => {
    const text = readFileSync(new URL("../ship/look.ts", import.meta.url), "utf8");
    const uniforms = new Set([...text.matchAll(/uniform\s+(?:(?:low|medium|high)p\s+)?\w+\s+([^;]+);/g)].flatMap((m) => m[1]!.split(",").map((n) => n.trim().replace(/\[.*/, ""))));
    const functions = [...text.matchAll(/^\s*(?:float|void|vec[234]|mat[34])\s+(\w+)\s*\(/gm)].map((m) => m[1]!);
    expect(uniforms.size).toBeGreaterThan(10); expect(functions.length).toBeGreaterThan(10);
    expect(functions.filter((n) => uniforms.has(n))).toEqual([]);
  });
});
