// A bot's choice is looked up with core `legalAction`, never in the observation's listed actions (the join, 2026-12-07).
// The one-panel scry (rules 86-87) lists only a few of its many legal answers, so a lookup in `obs.legal` fails on the
// first unlisted answer a bot picks. The mistake was made three times as the gameplay branch joined the trunk: the
// discovery tool (merge 1), the damage census (merge 4) and two of teeth's tests (merge 5; trunk.notes.md).

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const YARD = fileURLToPath(new URL("../../..", import.meta.url));
const DIRS = ["packages/sim", "packages/discover", "packages/players", "packages/protocol", "packages/wiki", "packages/content-noir", "loops"];
/** `obs.legal.find((l) => l.key === d.key)`: a decision's key looked up among the listed actions. */
const LOOKUP = /\.legal\.find\(\(\w+\) => \w+\.key === (?:d|decision)\.key\)/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (name === "node_modules" || name === "out" || name === "dist") return [];
    return statSync(p).isDirectory() ? files(p) : /\.ts$/.test(name) ? [p] : [];
  });
}

export function lookupFaults(text: string): number[] {
  return text.split("\n").flatMap((line, i) => (LOOKUP.test(line) ? [i + 1] : []));
}

describe("a bot's choice is looked up with legalAction", () => {
  it("no source, bin or test looks a decision's key up in the listed actions", () => {
    const self = fileURLToPath(import.meta.url);
    const faults = DIRS.flatMap((d) => files(join(YARD, d))).filter((f) => f !== self).flatMap((f) => lookupFaults(readFileSync(f, "utf8")).map((n) => `${relative(YARD, f)}:${n}: look it up with core legalAction(game, state, key); the one-panel scry lists only a few answers`));
    expect(faults).toEqual([]);
  });

  it("catches the shape it guards", () => {
    expect(lookupFaults("const legal = obs.legal.find((l) => l.key === d.key)!;")).toEqual([1]);
    expect(lookupFaults("step(game, state, legalAction(game, state, d.key)!.action);")).toEqual([]);
  });
});
