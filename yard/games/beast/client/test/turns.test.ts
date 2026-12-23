// How lit the window is while one page becomes the next (turns.ts, skin/turns.ts), worked out from the sheet the page wears.
// Regression (filmed, 2026-12-23): the turn into the page after a won fight was dark, on for 40 ms, dim and on again, and
// in two takes of three its one bright frame was read as a page that flickers.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/turns.test.ts

import { describe, expect, it } from "vitest";
import type { End } from "../turns.ts";
import { ENDS, moveOf, turn } from "../turns.ts";
import { turnsCss } from "../skin/turns.ts";

/** The shortest a light may be on between two darks, in ms at Normal (as asked, 2026-12-23). */
const STAYS = 120;

type Step = { readonly at: number; readonly seen: number };
const css = turnsCss();

/** How much of a page is seen in one step of its keyframes: by its opacity, what it is cut to, and how far it is off the window. */
function seen(style: string): number {
  const all = (is: RegExp): number[] => [...style.matchAll(is)].map((m) => Number(m[1]));
  const opacity = all(/opacity: ([\d.]+)/g)[0] ?? 1;
  const [top = 0] = all(/inset\(([\d.]+)/g), foot = all(/inset\([\d.]+%? 0 ([\d.]+)/g)[0] ?? top;
  const circle = all(/circle\(([\d.]+)/g)[0] ?? 76;
  const off = [...all(/translate[XY]\((-?[\d.]+)%/g), ...all(/translate: (-?[\d.]+)vw/g), ...all(/translate: \S+ (-?[\d.]+)vh/g)];
  return opacity * Math.max(0, 1 - (top + foot) / 100) * Math.min(1, circle / 76) * off.reduce((of, x) => of * Math.max(0, 1 - Math.abs(x) / 100), 1);
}

/** The steps of one of the sheet's keyframes, in order. */
function stepsOf(name: string, sheet = css): readonly Step[] {
  const body = new RegExp(`@keyframes ${name} \\{((?:[^{}]*\\{[^{}]*\\})*)`).exec(sheet)?.[1];
  if (body === undefined) throw new Error(`no keyframes ${name}`);
  return [...body.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .flatMap(([, when, style]) => when!.split(",").map((w) => ({ at: w.trim() === "from" ? 0 : w.trim() === "to" ? 1 : parseFloat(w) / 100, seen: seen(style!) })))
    .sort((a, b) => a.at - b.at);
}

function at(steps: readonly Step[], t: number): number {
  const next = steps.findIndex((s) => s.at >= t);
  if (next <= 0) return steps[next === 0 ? 0 : steps.length - 1]!.seen;
  const [a, b] = [steps[next - 1]!, steps[next]!];
  return a.seen + ((b.seen - a.seen) * (t - a.at)) / (b.at - a.at);
}

/** How lit the window is, ms by ms: the page that goes over the page that comes, with the dark behind both; lit before and after. */
function litOver(old: readonly Step[], next: readonly Step[], ms: number): readonly number[] {
  const during = Array.from({ length: ms + 1 }, (_, i) => { const o = at(old, i / ms); return o + (1 - o) * at(next, i / ms); });
  return [1, ...during, 1];
}

/** How long each light that is on between two darks stays on, in ms. A change of under a tenth is no light. */
function lightsBetween(lit: readonly number[]): readonly number[] {
  const turns: { readonly i: number; readonly v: number }[] = [];
  let way = -1, far = { i: 0, v: lit[0]! };
  lit.forEach((v, i) => {
    if (way < 0 ? v < far.v : v > far.v) far = { i, v };
    else if (Math.abs(v - far.v) > 0.1) { turns.push(far); way = -way; far = { i, v }; }
  });
  // It was lit before, so they go dark, light, dark: every second one is a light, and the last has no dark after it.
  return turns.flatMap((x, n) => {
    if (n % 2 === 0 || turns[n + 1] === undefined) return [];
    const half = (x.v + Math.max(turns[n - 1]!.v, turns[n + 1]!.v)) / 2;
    return [lit.slice(turns[n - 1]!.i, turns[n + 1]!.i + 1).filter((v) => v > half).length];
  });
}

const steps = (...xs: readonly (readonly [number, number])[]): readonly Step[] => xs.map(([p, v]) => ({ at: p / 100, seen: v }));
const nameOf = (e: End): string => /"(.*)"/.exec(ENDS[e][0]!)![1]!;

describe("the window's light as one page becomes the next", () => {
  it("knows the light that was filmed as a fault", () => {
    const filmed = "@keyframes was-old { 0%, 100% { opacity: 0; } } @keyframes was-new { 0%, 22% { opacity: .1; } 24% { opacity: 1; } 40%, 50% { opacity: .45; } 54%, 100% { opacity: 1; } }";
    const [short, ...more] = lightsBetween(litOver(stepsOf("was-old", filmed), stepsOf("was-new", filmed), 260));
    expect(more).toEqual([]);
    expect(short).toBeGreaterThan(10);
    expect(short).toBeLessThan(STAYS);
    // Down once and up once is no light between two darks, and one that stays on is let be.
    expect(lightsBetween(litOver(steps([0, 1], [40, 0], [100, 0]), steps([0, 0], [40, 0], [100, 1]), 260))).toEqual([]);
    expect(lightsBetween(litOver(steps([0, 0], [100, 0]), steps([0, 0], [10, 1], [60, 1], [70, 0], [100, 1]), 300))[0]).toBeGreaterThanOrEqual(STAYS);
  });

  it("comes on for 120 ms or not at all between two darks, in every turn there is", () => {
    const ends = Object.keys(ENDS) as End[];
    const moves = new Set<string>();
    for (const from of ends)
      for (const to of ends)
        for (const lost of to === "ending" ? [false, true] : [false]) {
          const move = moveOf(from, to, lost), ms = turn(nameOf(from), nameOf(to))?.ms;
          if (move === null || ms === undefined) continue;
          moves.add(move);
          for (const on of lightsBetween(litOver(stepsOf(`beast-${move}-old`), stepsOf(`beast-${move}-new`), ms))) expect(on, `${from} to ${to}: ${move}`).toBeGreaterThanOrEqual(STAYS);
        }
    expect([...moves].sort()).toEqual(["back", "falls", "freezes", "leaf", "lights", "opens", "shuts", "shutter", "swing"]);
  });

  // As asked, 2026-12-23.
  it("goes down once and comes up once into the first fight and into the end of a won run", () => {
    for (const [from, to] of [["story", "fight"], ["fight", "ending"]] as const) expect(moveOf(from, to)).toBe("lights");
    const lit = litOver(stepsOf("beast-lights-old"), stepsOf("beast-lights-new"), 260);
    expect(Math.min(...lit)).toBeLessThan(0.1);
    const low = lit.indexOf(Math.min(...lit));
    expect(lit.every((v, i) => i === 0 || (i <= low ? v <= lit[i - 1]! : v >= lit[i - 1]! - 1e-9))).toBe(true);
  });
});
