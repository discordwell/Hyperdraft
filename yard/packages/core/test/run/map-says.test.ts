// What the map tells before one goes (KEPT.md): what a stop pays, who waits at the end, what is still hidden, and when the run stands on it.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, GameState, MapRules, MapStop, Profile, RowScene, RunState } from "../../src/index.ts";
import { LAST_STOP, legalActions, makeMap, mapView, newRun, seed } from "../../src/index.ts";
import { waitsAt } from "../../src/run/map.ts";
import { game as onMap } from "../../../../games/stub-map/content/index.ts";
import { changed, keys, press, start, withEconomy, withMap, withModule } from "../play.ts";

const MAP = onMap.content.map!;
const lastOf = (g: Game, run: RunState) => mapView(g, run)!.stops.find((x) => x.kind === LAST_STOP)!;

/** The fixture in two acts, with two bosses in each; Act 2's two are one man, who fights in two ways. */
const cases = Object.values(onMap.content.cases) as CaseDef[];
const mk = (tier: CaseDef["tier"], id: string, act: 1 | 2, name = id): CaseDef => ({ ...cases.find((c) => c.tier === tier)!, id: id as CaseId, name, act });
const [WALL, DOOR, KING_A, KING_B] = [mk("boss", "wall", 1), mk("boss", "door", 1), mk("boss", "king_a", 2, "King"), mk("boss", "king_b", 2, "King")] as const;
const act1 = onMap.content.acts[0];
const boss = (c: CaseDef) => ({ variants: [], fallback: c.id });
const twoActs = (map: Partial<MapRules>): Game => {
  const g = withMap(onMap, map), open = mk("normal", "open_2", 2), plain = mk("normal", "plain_2", 2);
  return { ...g, content: {
    ...g.content,
    cases: { ...g.content.cases, ...Object.fromEntries([WALL, DOOR, KING_A, KING_B, open, plain].map((c) => [c.id, c])) },
    acts: [
      { ...act1, boss: boss(WALL), others: { ...act1.others, bosses: [boss(DOOR)] } },
      { ...act1, act: 2, name: "Two", coldOpens: [open.id], boss: boss(KING_A), others: { bosses: [boss(KING_B)] } },
    ] as unknown as Game["content"]["acts"],
  } };
};

describe("what a stop pays is said before it is chosen", () => {
  // LN46, LN117, LN118: the harder way says what it pays.
  it("what a module pays for a hard fight, and nothing more at any other stop", () => {
    const g = withModule(onMap, { pays: (_g, c) => (onMap.content.cases[c as CaseId]!.tier === "elite" ? [{ what: "ore", n: 3, words: "3 ore" }] : []) });
    for (let n = 1; n <= 8; n++) {
      const { run } = start(g, n), was = mapView(onMap, run)!.stops;
      for (const [i, v] of mapView(g, run)!.stops.entries())
        if (v.kind === "elite") expect([v.says.endsWith("and 3 ore"), v.modules, v.pays]).toEqual([true, [{ what: "ore", n: 3, words: "3 ore" }], was[i]!.pays]);
        else expect(v).toEqual(was[i]);
    }
  });
  it("what a module pays for a hard fight that is dealt on going in, only where each that may be dealt pays it", () => {
    const pair = cases.find((c) => c.tier === "elite")!, twin = mk("elite", "twin", 1), said = new Set<boolean>();
    const kinds = { ...MAP.kinds, elite: { ...MAP.kinds["elite"]!, does: { does: "fight", tier: "elite", cases: [pair.id, twin.id] }, dealt: "entered" } } as MapRules["kinds"];
    const g = (pays: readonly CaseId[]): Game => withModule(withMap({ ...onMap, content: { ...onMap.content, cases: { ...onMap.content.cases, [twin.id]: twin } } }, { kinds }), { pays: (_g, c) => (pays.includes(c as CaseId) ? [{ what: "ore", n: 3, words: "3 ore" }] : []) });
    for (let n = 1; n <= 8; n++)
      for (const pays of [[pair.id, twin.id], [pair.id], [twin.id]])
        for (const v of mapView(g(pays), start(g(pays), n).run)!.stops.filter((x) => x.kind === "elite")) said.add(v.says.endsWith("3 ore") === (pays.length === 2) && (v.modules !== undefined) === (pays.length === 2));
    expect([...said]).toEqual([true]);
  });
  it("a prize of cards by their names, and those are what one chooses from there, or leaves", () => {
    const cards = Object.values(onMap.content.cards).filter((c) => c.type !== "junk").slice(0, 2);
    const g = withMap(onMap, { kinds: { ...MAP.kinds, bench: { does: { does: "prize", cards: cards.map((c) => c.id) }, word: "Bench", weight: 8 } } });
    const at = Array.from({ length: 8 }, (_, n) => start(g, n + 1)).flatMap((s) => {
      for (let i = 0; i < 400 && s.screen.screen !== "over"; i++) {
        const to = mapView(g, s.run)!.stops.find((v) => v.kind === "bench" && keys(g, s).includes(`travel:${v.id}`));
        if (to !== undefined) return [{ says: to.says, s: press(g, s, `travel:${to.id}`).s }];
        s = press(g, s, keys(g, s).find((k) => !k.startsWith("mech")) ?? "").s;
      }
      return [];
    });
    expect(at.length).toBeGreaterThan(0);
    for (const { says, s } of at) expect([says, keys(g, s).filter((k) => !k.startsWith("mech"))]).toEqual([cards.map((c) => `a ${c.name}`).join(" or "), [...cards.map((c) => `takeCard:${c.id}`), "skipCard"]]);
  });

  // LN541: the last boss was said to pay, and the run ended with him.
  it("an earlier act's boss pays, and the last one promises nothing", () => {
    const g = withEconomy(twoActs({}), { gold: { normal: 15, elite: 30, boss: { min: 95, max: 105 } } });
    const [first, last] = ([1, 2] as const).map((act) => {
      const run = { ...start(g, 3).run, act };
      return lastOf(g, { ...run, map: makeMap(g, run, act) });
    });
    expect([first!.says, first!.pays!.goldRange]).toEqual([expect.stringMatching(/^95 to 105 gold/), { min: 95, max: 105 }]);
    expect([last!.says, last!.pays]).toEqual(["", { gold: 0, relic: false, card: false, takes: [] }]);
  });
});

// 2026-12-24: one could not prepare for a boss one had not met.
describe("a map that tells who waits at its end", () => {
  const scene = (id: string, is: boolean): RowScene => ({ id, act: 1, row: 0, panels: [[{ when: [{ cond: "boss", case: WALL.id, is }], panel: id, says: null }]] });
  const map: Partial<MapRules> = { last: { ...MAP.last, told: { ahead: [2] } }, scenes: [scene("his", true), scene("another's", false)] };
  const g = twoActs(map);

  it("names whom this run was dealt, in this act and the next, and plays his scene and no other's", () => {
    const met = new Set<string>();
    for (let n = 1; n <= 40; n++) {
      const s = start(g, n), { places } = s.run.deal!, [here, ahead] = [places[1]!.boss!, places[2]!.boss!];
      expect([lastOf(g, s.run).case, mapView(g, s.run)!.bosses], `seed ${n}`).toEqual([here, [{ act: 2, case: ahead, name: "King" }]]);
      const on = changed(s, (x) => void (x.run.map!.scenes = ["his", "another's"]));
      expect(mapView(g, on.run)!.scenes?.map((x) => x.id), `seed ${n}`).toEqual([here === WALL.id ? "his" : "another's"]);
      met.add(here).add(ahead);
    }
    expect([...met].sort()).toEqual([WALL, DOOR, KING_A, KING_B].map((b) => b.id).sort());
  });

  it("reads a run saved before there were two as the act's first", () => {
    const { deal: _, ...old } = start(g, 3).run;
    expect([lastOf(g, old).case, mapView(g, old)!.bosses?.map((b) => b.case)]).toEqual([WALL.id, [KING_A.id]]);
  });

  it("is where every run but a player's first one opens, where its game waits there", () => {
    const row0 = Object.keys(MAP.kinds).find((k) => MAP.kinds[k]!.does.does === "fight")!;
    const waits = twoActs({ ...map, waits: ["start"], spacing: { through: { 0: row0 } } });
    const opens = (profile: Profile): GameState => newRun(waits, { seed: seed(5), difficulty: "regular", profile });
    const again = opens({ runsPlayed: 0, coldOpensSeen: [act1.coldOpens[0]!] });
    expect([again.screen.screen, legalActions(waits, again).map((l) => l.action.t), press(waits, again, "travel").s.screen.screen]).toEqual(["board", ["travel"], "encounter"]);
    expect(opens({ runsPlayed: 0, coldOpensSeen: [] }).screen.screen).toBe("encounter");
  });
});

// 2026-12-11: "6 stops are unknown until reached" on a way whose every stop was known: those of the ways left behind were counted.
it("a map counts the hidden stops still ahead, not those on ways left behind", () => {
  const g = withMap(onMap, { kinds: { ...MAP.kinds, shop: { ...MAP.kinds["shop"]!, hidden: true } } });
  let left = 0;
  for (let n = 1; n <= 10; n++) {
    const s = start(g, n), after = changed(s, (x) => void (x.run.map!.at ??= x.run.map!.stops[0]!.id)), { stops, at } = after.run.map!;
    const ahead = new Set(stops.find((x) => x.id === at)!.to);
    for (const id of ahead) for (const t of stops.find((x) => x.id === id)!.to) ahead.add(t);
    const hidden = stops.filter((x) => x.kind === "shop");
    expect(mapView(g, after.run)!.hidden, `seed ${n}`).toBe(hidden.filter((x) => ahead.has(x.id)).length);
    left += hidden.filter((x) => !ahead.has(x.id)).length;
  }
  expect(left).toBeGreaterThan(0);
});

// LN676: with one way on, a run walked into the next room and the map was not seen. 2026-12-19: so it did into the last fight, and into a rest
// that mended nothing. 2026-12-23: a run that opens in a later act, on a fight of its own, was held on its map with no fight on the page.
it.each<[string, NonNullable<MapRules["waits"]>, Partial<RunState>, string | null, Record<string, boolean>]>([
  ["at every room but the act's first", ["rooms"], {}, "1a", { [LAST_STOP]: true, rest: true, fight: true, shop: true }],
  ["not at the act's first", ["rooms"], {}, null, { [LAST_STOP]: false, fight: false }],
  ["at the last fight, and at a rest with nothing to mend", ["last", "idle"], { hp: 50 }, "1a", { [LAST_STOP]: true, rest: true, fight: false, shop: false }],
  ["at no rest that mends", ["last", "idle"], { hp: 20 }, "1a", { rest: false }],
  ["at the first stop of an act come to from another", ["acts"], { act: 2, closed: ["c" as CaseId] }, null, { fight: true }],
  ["not at a run's first, in whatever act it opens", ["acts"], { act: 2, closed: [] }, null, { fight: false }],
  ["nowhere where its game does not ask", [], { hp: 50 }, "1a", { [LAST_STOP]: false, rest: false, fight: false }],
])("a run waits on its map %s", (_where, waits, run, at, stands) => {
  const g = withMap(onMap, { waits }), s = start(g, 1).run;
  const on = { ...s, maxHp: 50, hp: 20, ...run, map: { ...s.map!, at } } as RunState;
  expect(Object.fromEntries(Object.keys(stands).map((kind) => [kind, waitsAt(g, on, { id: "2a", row: 1, col: 0, kind, case: null, to: [] } as MapStop)]))).toEqual(stands);
});
