// Words as data (BUILD.md X3): the text game and core's text name the hero, a fight, the days off, the actions between
// fights and every status by the game's words, which ride on the observation. The first game states its own (content-
// noir words.ts); a game that states none reads the chassis's, and its text says so.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game, Observation } from "@yard/core";
import { CHASSIS_WORDS, CLASSIC_STATUSES, newRun, observe, seed } from "@yard/core";
import { noir, noirStatuses, noirWords } from "@yard/content-noir";
import { renderObservation, vocabularyOf } from "../src/index.ts";

/** The first game with its words and statuses taken off: what a pack that states none plays. */
const unstated: Game = (({ words: _w, statuses: _s, ...rest }) => rest)(noir);

describe("the observation carries the game's words", () => {
  it("observe gives the first game's words and statuses, and a hand-built observation reads the chassis's", () => {
    const obs = observe(noir, newRun(noir, { seed: seed(1), difficulty: "regular" }));
    // The words it leaves unstated are the chassis's (core words.ts `eliteLead`, its red pencil).
    expect(obs.words).toEqual({ ...CHASSIS_WORDS, ...noirWords });
    expect(obs.statuses).toBe(noirStatuses);
    const { words: _w, statuses: _s, ...rest } = obs;
    const bare: Observation = rest;
    expect(vocabularyOf(bare)).toEqual({ words: CHASSIS_WORDS, statuses: CLASSIC_STATUSES });
  });

  it("a game that states no words speaks the chassis's: its fight is a fight, its hero the hero", () => {
    const s = newRun(unstated, { seed: seed(1), difficulty: "regular" });
    const text = renderObservation(observe(unstated, s)).split("\n");
    expect(text).toContain("Fight:");
    expect(text).not.toContain("Case:");
    expect(renderObservation(observe(noir, newRun(noir, { seed: seed(1), difficulty: "regular" }))).split("\n")).toContain("Case:");
  });
});

/** Every `.ts` file under `dir`. */
function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(join(dir, d.name)) : d.name.endsWith(".ts") ? [join(dir, d.name)] : []));
}

/** The string literals of a source file a player could read: comments and an error's message left out. */
function literals(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  return [...code.matchAll(/"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g)].filter((m) => !/Error\($/.test(code.slice(0, m.index))).map((m) => m[0]);
}

describe("the first game's words live in its pack, not in core or the text game", () => {
  // The words this unit moved into content-noir's words.ts. A literal that brings one back into core or the text game
  // makes every other game speak it.
  const moved = [/\bAugie\b/, /off-duty action/, /walk the beat/, /finish studying/, /leave the fence/, /close a case/, /boss case/, /Case closed/, /case begins/i, /Case passed/, /\bHabits? in play\b/, /\(Habit\)/, /The Fence/, /^"Case:"$/];
  // The classic table's names are the four a game that states none plays (core statuses.ts CLASSIC_STATUSES).
  const statusNames = /\b(Grit|Exposed|Shaken|Bleeding)\b/;

  for (const pkg of ["core", "protocol"]) {
    it(`${pkg}'s source writes none of them as a literal`, () => {
      const root = new URL(`../../${pkg}/src/`, import.meta.url).pathname;
      const found: string[] = [];
      for (const f of files(root)) {
        const lits = literals(readFileSync(f, "utf8"));
        for (const lit of lits) {
          for (const w of moved) if (w.test(lit)) found.push(`${f.slice(root.length)}: ${lit}`);
          if (statusNames.test(lit) && !f.endsWith("statuses.ts")) found.push(`${f.slice(root.length)}: ${lit}`);
        }
      }
      expect(found).toEqual([]);
    });
  }
});
