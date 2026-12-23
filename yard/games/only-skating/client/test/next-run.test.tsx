// A run does not open as the one before it did. Regression (2026-12-23, a stranger's first two runs): both opened with the
// same three fights. The second always stood in the first's own place (its opening is the newcomer's with one more man in
// it), and what the last run had met was forgotten as the page was read again, or as a run was left for a new one.

import { describe, expect, it } from "vitest";
import type { CaseId, Difficulty, GameState, MapStop, Profile } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, dealOnEntry, newRun, profileAfterRun, seed, withOpenStarted, withOpened } from "../../../../packages/core/src/index.ts";
import { engine } from "../engine.tsx";
import { game } from "../../content/index.ts";
import { UNDER_DOOR, fight } from "../../content/keys.ts";

const DAYS = 3;
const PAIRS = 400;

/** The profile as the next page reads it. */
const kept = (p: Profile): Profile => engine.profiles.parse(JSON.parse(JSON.stringify(p)));
const run = (n: number, profile: Profile, difficulty: Difficulty = "hard"): GameState => newRun(game, { seed: seed(n), difficulty, profile });
const stops = (s: GameState): readonly MapStop[] => s.run.map!.stops;
/** One way through the act, as `pick` chooses among the stops ahead: its fights in order. */
const road = (s: GameState, pick: (n: number) => number): CaseId[] => {
  const byId = new Map(stops(s).map((x) => [x.id, x]));
  const out: CaseId[] = [];
  for (let at = stops(s).find((x) => x.row === 0); at !== undefined; at = at.to.length === 0 ? undefined : byId.get(at.to[pick(at.to.length)]!)) if (at.case !== null) out.push(at.case);
  return out;
};
const foes = (c: CaseId): string => [...new Set(game.content.cases[c]!.enemies.map((e) => e.enemy as string))].sort().join();
/** The run as it stands once these fights are behind her. */
const after = (s: GameState, closed: readonly CaseId[]): GameState => ({ ...s, run: { ...s.run, closed: [...closed] } });

describe("two runs one after the other", () => {
  it.each(["won or lost", "left for a new one"])("bring other fights on their first three days, in another order (%s)", (how) => {
    let r = 7;
    const pick = (n: number): number => (r = (r * 48271) % 2147483647) % n;
    for (let i = 0; i < PAIRS; i++) {
      let profile: Profile = NEW_PROFILE;
      let last: readonly CaseId[] = [];
      for (let k = 0; k < 4; k++) {
        const s = run(1 + i * 4 + k, kept(profile));
        const here = stops(s).filter((x) => x.row < DAYS).flatMap((x) => x.case ?? (x.kind === "again" ? dealOnEntry(game, s.run, s.run.map!, x) : null) ?? []);
        expect(here.filter((c) => last.includes(c)), `pair ${i}, run ${k + 1}`).toEqual([]);
        if (k > 0) expect(foes(here[0]!), `pair ${i}, run ${k + 1} opens on others`).not.toBe(foes(last[0]!));
        // The undercity's door is on every run's way.
        expect(stops(s).filter((x) => x.case === fight(UNDER_DOOR)), `pair ${i}, run ${k + 1}`).toHaveLength(1);
        const way = road(s, pick);
        const end = after(s, way.slice(0, how === "won or lost" ? way.length : 1 + pick(5)));
        last = [...end.run.closed].slice(0, DAYS);
        profile = how === "won or lost" ? profileAfterRun(profile, end, game) : withOpened(withOpenStarted(profile, end.run.coldOpen), end);
      }
    }
  });

  it("opens the very first on the small fight, and never on the same opening twice running", () => {
    let profile: Profile = NEW_PROFILE;
    const opens: CaseId[] = [];
    for (let k = 0; k < 9; k++) {
      const s = run(k + 1, kept(profile));
      opens.push(s.run.coldOpen);
      profile = engine.profiles.started(profile, s);
    }
    expect(opens[0]).toBe(game.content.acts[0].firstRun);
    for (let k = 1; k < opens.length; k++) expect(foes(opens[k]!), opens.join()).not.toBe(foes(opens[k - 1]!));
    expect(new Set(opens.slice(1, 4)).size).toBe(3);
  });
});
