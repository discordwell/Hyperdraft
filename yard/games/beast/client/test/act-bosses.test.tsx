// The boss an act ends on, one of several where it has them (2026-12-24): each run is dealt one, the one its player has not met first.

import { describe, expect, it } from "vitest";
import type { GameState, Profile } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossesOf, dealtAct, newRun, profileAfterRun, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { engine, goesOn } from "../engine.tsx";

const run = (n: number, profile: Profile = NEW_PROFILE): GameState => newRun(game, { seed: seed(n), difficulty: "regular", profile });
/** A profile as a page opened again reads it: written and read back. */
const reopened = (p: Partial<Profile>): Profile => engine.profiles.parse(JSON.parse(JSON.stringify(p)));
const several = game.content.acts.filter((a) => bossesOf(a).length > 1);

describe("an act with several bosses", () => {
  it("is Act 1, on the Grey Man, on SCP-939 or on SCP-2006, and Act 2, on O-5, on SCP-1471 or on SCP-3199", () => {
    const names = game.content.acts.slice(0, 2).map((a) => bossesOf(a).map((b) => game.content.cases[b.fallback]!.enemies.map((e) => game.content.enemies[e.enemy]!.name)));
    expect(names).toEqual([[["The Grey Man"], ["SCP-939"], ["SCP-2006"]], [["O-5"], ["SCP-1471"], ["SCP-3199"]]]);
  });

  it.each(several.map((a) => [a.name, a] as const))("ends %s on each in turn for one player", (_, act) => {
    const all = bossesOf(act).map((b) => b.fallback);
    const ends = (s: GameState) => dealtAct(act, s.run).boss.fallback;
    for (let n = 1; n <= 12; n++) {
      let profile: Profile = NEW_PROFILE;
      const met = all.map((_b, k) => {
        const s = run(100 * n + k, profile), boss = ends(s);
        s.run.closed.push(boss);
        profile = reopened(profileAfterRun(profile, s, game));
        return boss;
      });
      expect(new Set(met), `player ${n}`).toEqual(new Set(all));
      // One who played while there was the first alone has met him, and a run saved then goes on to him.
      expect(ends(run(n, reopened({ runsPlayed: 9, coldOpensSeen: [] })))).not.toBe(all[0]);
      const old = { ...run(n), contentHash: "a build before" };
      delete (old.run.deal?.places[act.act] as { boss?: unknown } | undefined)?.boss;
      expect(ends(goesOn(old)!)).toBe(all[0]);
    }
  });
});
