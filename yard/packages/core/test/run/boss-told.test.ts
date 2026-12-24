// An act with several bosses, one dealt to each run (run/deal.ts), whose map tells who waits from the run's first step
// (content `MapRules.last` told; only-skating, the owner, 2026-12-24): by name and by case, the act's own and those of the
// acts it tells ahead; a scene that shows a boss plays where he was dealt; and from a player's second run on, a run opens on
// its map (`waits` "start"). Held on the map's fixture given a second act and two bosses in each.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Condition, Game, GameState, MapRules, Profile } from "../../src/index.ts";
import { LAST_STOP, legalActions, mapView, newRun, seed, step } from "../../src/index.ts";
import { MAP, game as stubMap } from "../../../../games/stub-map/content/index.ts";

const cases = Object.values(stubMap.content.cases) as CaseDef[];
const like = (tier: CaseDef["tier"]): CaseDef => cases.find((c) => c.tier === tier)!;
const mk = (tier: CaseDef["tier"], key: string, act: 1 | 2, name = `Scaffold ${key}`): CaseDef => ({ ...like(tier), id: `scaffold_${key}` as CaseId, name, act });
// Act 2's two are one man, who fights in two ways.
const BOSSES = [mk("boss", "wall", 1), mk("boss", "door", 1), mk("boss", "king_a", 2, "Scaffold King"), mk("boss", "king_b", 2, "Scaffold King")] as const;
const OPEN_2 = mk("normal", "open_2", 2), PLAIN_2 = mk("normal", "plain_2", 2);
const [WALL, DOOR, KING_A, KING_B] = BOSSES.map((b) => b.id) as [CaseId, CaseId, CaseId, CaseId];

const act1 = stubMap.content.acts[0];
const bossOf = (id: CaseId) => ({ variants: [], fallback: id });
const shows = (panel: string, when: readonly Condition[]) => [{ when, panel, says: null }] as const;
const rules: MapRules = {
  ...MAP,
  last: { ...MAP.last, told: { ahead: [2] } },
  scenes: [
    { id: "his", act: 1, row: 0, panels: [shows("panel/his", [{ cond: "boss", case: WALL, dealt: true }])] },
    { id: "any", act: 1, row: 0, panels: [shows("panel/any", [{ cond: "boss", case: WALL, dealt: false }])] },
  ],
};
const withRules = (map: MapRules): Game => ({
  ...stubMap,
  content: {
    ...stubMap.content,
    cases: { ...stubMap.content.cases, ...Object.fromEntries([...BOSSES, OPEN_2, PLAIN_2].map((c) => [c.id, c])) },
    acts: [
      { ...act1, boss: bossOf(WALL), others: { ...act1.others, bosses: [bossOf(DOOR)] } },
      { ...act1, act: 2, name: "Scaffold Two", coldOpens: [OPEN_2.id], boss: bossOf(KING_A), others: { bosses: [bossOf(KING_B)] } },
    ] as unknown as Game["content"]["acts"],
    map,
  },
});
const game = withRules(rules);
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);
const start = (g: Game, n: number, profile?: Profile): GameState => newRun(g, { seed: seed(n), difficulty: "regular", ...(profile === undefined ? {} : { profile }) });
const lastOf = (g: Game, s: GameState) => mapView(g, s.run)!.stops.find((x) => x.kind === LAST_STOP)!;

describe("a map that tells who waits at its end", () => {
  it("names whoever this run was dealt from its first step, and the acts it tells ahead, each of them dealt to some", () => {
    const met = new Set<string>();
    for (const n of SEEDS) {
      const s = start(game, n), last = lastOf(game, s), dealt = s.run.deal!.places;
      const [here, ahead] = [dealt[1]!.boss!, dealt[2]!.boss!];
      expect([last.case, last.name], `seed ${n}`).toEqual([here, game.content.cases[here]!.name]);
      expect(mapView(game, s.run)!.bosses, `seed ${n}`).toEqual([{ act: 2, case: ahead, name: "Scaffold King" }]);
      met.add(here).add(ahead);
    }
    expect([...met].sort()).toEqual(BOSSES.map((b) => b.id).sort());
  });

  it("plays a boss's scene to the runs that were dealt him, and to the others the one without him", () => {
    for (const n of SEEDS) {
      const s = start(game, n), on = structuredClone(s);
      on.run.map!.scenes = ["his", "any"];
      expect(mapView(game, on.run)!.scenes?.map((x) => x.id), `seed ${n}`).toEqual([lastOf(game, s).case === WALL ? "his" : "any"]);
    }
  });

  it("reads a run saved before there were two as the act's first, and says nothing where the game doesn't tell", () => {
    const { deal: _, ...old } = start(game, 3).run;
    const view = mapView(game, old as GameState["run"])!;
    expect([view.stops.find((x) => x.kind === LAST_STOP)!.case, view.bosses?.map((b) => b.case)]).toEqual([WALL, [KING_A]]);
    const untold = withRules({ ...rules, last: { word: "Boss" } });
    const s = start(untold, 3);
    expect([lastOf(untold, s).case, lastOf(untold, s).name, mapView(untold, s.run)!.bosses]).toEqual([undefined, undefined, undefined]);
  });
});

describe("a run that opens on its map", () => {
  const waits = withRules({ ...rules, waits: ["start"], spacing: { ...rules.spacing, through: { ...rules.spacing?.through, 0: Object.keys(MAP.kinds).find((k) => MAP.kinds[k]!.does.does === "fight")! } } });
  const AGAIN: Profile = { runsPlayed: 0, coldOpensSeen: [act1.coldOpens[0]!] };

  it("does from a player's second run on, one given up counted: one press on the first stop goes into its fight", () => {
    const s = start(waits, 5, AGAIN);
    expect([s.screen.screen, s.run.map!.at]).toEqual(["board", null]);
    const go = legalActions(waits, s);
    expect(go.map((l) => l.action.t)).toEqual(["travel"]);
    const r = step(waits, s, go[0]!.action);
    expect(r.ok && r.state.screen.screen).toBe("encounter");
  });

  it("opens in its fight in the very first run, in one with no player, and in a game that doesn't wait", () => {
    expect(start(waits, 5, { runsPlayed: 0, coldOpensSeen: [] }).screen.screen).toBe("encounter");
    expect(start(waits, 5).screen.screen).toBe("encounter");
    expect(start(withRules({ ...waits.content.map!, waits: [] }), 5, AGAIN).screen.screen).toBe("encounter");
  });
});
