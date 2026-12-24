// No keepsake is offered that can do nothing from here on (mechanics/course/offers.ts). Regression (from play,
// 2026-12-22): the Foreman, Act 2's hard fight, offered one keepsake, the Hard Hat, and what it did was on the meadow,
// which the run had left. Each offer is read where core rolls it: `relicPool`, at a real map's stops.

import { describe, expect, it } from "vitest";
import type { GameState, MapStop, RelicRarity, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, cloneState, makeMap, newRun, relicPool, rngKeys, rollRelics, seed, step } from "../../../packages/core/src/index.ts";
import { DIGS } from "../content/digs.ts";
import type { DigKey } from "../content/digs.ts";
import { game } from "../content/index.ts";
import { digAt, swingWorths } from "../mechanics/course/digsite.ts";
import { keepsakesLeft } from "../mechanics/course/changes.ts";
import { KEEPSAKE_WORDS, PRICED, keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { CourseKeepsake } from "../mechanics/course/keepsakes.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { canAct, keepsakeSuits } from "../mechanics/course/offers.ts";
import { COURSE } from "../mechanics/types.ts";

type Act = 1 | 2 | 3;
const ANY: readonly RelicRarity[] = ["common", "uncommon", "rare"];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const start: GameState = newRun(game, { seed: seed(1), difficulty: "regular" });

/** A run on a stop of an act's map, `n` its map's seed. */
function runAt(act: Act, stop: (s: MapStop) => boolean, n: number, change: (run: RunState) => void = () => undefined): RunState | null {
  const run = cloneState(start).run;
  Object.assign(run, { seed: seed(n), act });
  run.mech = { ...run.mech, [COURSE]: { ore: {} } };
  const map = makeMap(game, run, act);
  const at = map.stops.find(stop);
  if (at === undefined) return null;
  map.at = at.id;
  run.map = map;
  change(run);
  return run;
}
/** The runs at such a stop, over the seeds that have one. */
function runsAt(act: Act, stop: (s: MapStop) => boolean, change?: (run: RunState) => void): readonly RunState[] {
  const runs = SEEDS.flatMap((n) => runAt(act, stop, n, change) ?? []);
  expect(runs.length, `act ${act}: a stop to read`).toBeGreaterThan(0);
  return runs;
}
const offered = (run: RunState, keepsake: string, rarities: readonly RelicRarity[] = ANY): boolean => (relicPool(game, run, rarities) as readonly string[]).includes(keepsake);
const atBoss = (s: MapStop): boolean => s.kind === LAST_STOP;
const hard = (s: MapStop): boolean => s.kind === "vein";
/** The row before the bunk: from there only the act's boss is left to fight. */
const lastRow = (s: MapStop): boolean => s.row === 4;

describe("a keepsake is offered while what it does can still come", () => {
  it("at the Foreman's stop, Act 2's hard fight: one that acts on the meadow is not, and the Hard Hat as it works now is", () => {
    for (const run of runsAt(2, hard)) {
      expect(canAct(game, run, "On the meadow, hits from foes in the dark meet your Guard.")).toBe(false);
      expect(canAct(game, run, "In the Old Country, every foe's move shows.")).toBe(true);
      expect(offered(run, keepsakeId("hardhat"))).toBe(true);
    }
    for (const run of runsAt(1, hard)) expect(canAct(game, run, "On the meadow, hits from foes in the dark meet your Guard.")).toBe(true);
  });

  it("with only the run's last boss left to fight, which pays nothing: none that pays for a fight won, and none for later fights", () => {
    const dead = ["crock", "oresack", "ropebell", "toll", "cloth"] as const;
    for (const key of dead) {
      for (const run of runsAt(3, lastRow)) expect([key, offered(run, keepsakeId(key))]).toEqual([key, false]);
      for (const act of [1, 2] as const) for (const run of runsAt(act, lastRow)) expect([key, act, offered(run, keepsakeId(key))]).toEqual([key, act, true]);
    }
    for (const run of runsAt(3, lastRow)) expect(offered(run, keepsakeId("coin"), ["fence"])).toBe(false);
  });

  it("Keld's Stamp while the deck holds a Pick, which nothing offers", () => {
    const burned = (run: RunState): void => {
      for (const c of Object.values(run.deck)) if (c.card === kindId("pick")) delete (run.deck as Record<string, unknown>)[String(c.uid)];
    };
    for (const act of [1, 2, 3] as const) {
      for (const run of runsAt(act, hard)) expect(offered(run, keepsakeId("stamp"))).toBe(true);
      for (const run of runsAt(act, hard, burned)) expect(offered(run, keepsakeId("stamp"))).toBe(false);
    }
  });

  it("Keld's Old Apron at a boss while an act to come pays a metal below the forge's highest", () => {
    for (const run of runsAt(1, atBoss)) expect(offered(run, keepsakeId("oldapron"), ["boss"])).toBe(true);
    for (const run of runsAt(2, atBoss)) expect(offered(run, keepsakeId("oldapron"), ["boss"])).toBe(false);
  });

  it("one that brings its own card or status needs none of the deck's", () => {
    const bare = (run: RunState): void => void Object.assign(run, { deck: {} });
    for (const run of runsAt(3, atBoss, bare)) {
      const acts = (key: keyof typeof KEEPSAKE_WORDS): boolean => canAct(game, run, KEEPSAKE_WORDS[key]);
      expect([acts("mallet"), acts("crook"), acts("everlit"), acts("wedgebag"), acts("coldchisel"), acts("splitting"), acts("masongloves")]).toEqual([true, true, true, true, true, true, true]);
      expect([acts("dovetail"), acts("masonplumb"), acts("heavyhammer"), acts("bellows")]).toEqual([false, false, false, false]);
    }
  });

  it("leaves enough to choose from at every stop: three for a trader and for a boss's choice", () => {
    for (const act of [1, 2, 3] as const) {
      for (const run of runsAt(act, () => true)) for (const s of run.map!.stops.filter((x) => !atBoss(x))) {
        run.map!.at = s.id;
        expect(relicPool(game, run, ANY).length, `act ${act}, stop ${s.id}`).toBeGreaterThanOrEqual(20);
      }
      if (act < 3) for (const run of runsAt(act, atBoss)) expect(relicPool(game, run, ["boss"]).length).toBeGreaterThanOrEqual(6);
    }
  });
});

// Regression (a first-time player, 2026-12-22): the second boss offered the Mason's Plumb he had passed over at the first.
describe("a boss's keepsake passed over", () => {
  /** What the second boss shows of the first's three, the first of them taken. */
  function again(g: typeof game, n: number): readonly string[] {
    const s = cloneState(start);
    Object.assign(s.run, { seed: seed(n) });
    const three = rollRelics(g, s.run, rngKeys.bossRelics(1), relicPool(g, s.run, ["boss"]), 3, 0);
    const r = step(g, { ...s, screen: { screen: "reward", queue: [{ choice: "bossRelic", options: three }], later: [{ choice: "bossRelic", key: rngKeys.bossRelics(2) }], followUps: [], bossClosed: false } }, { t: "takeRelic", relic: three[0]! });
    const open = r.ok && r.state.screen.screen === "reward" ? r.state.screen.queue[0] : undefined;
    if (open?.choice !== "bossRelic") throw new Error("no second boss's choice");
    expect(open.options, `seed ${n}`).toHaveLength(3);
    return open.options.filter((x) => three.includes(x));
  }

  it("is not among the next boss's three", () => {
    expect(SEEDS.flatMap((n) => again(game, n))).toEqual([]);
    const { leftLast: _, ...economy } = game.content.economy;
    expect(SEEDS.flatMap((n) => again({ ...game, content: { ...game.content, economy } }, n)).length, "drawn as any other, some come again").toBeGreaterThan(0);
  });
});

// 2026-12-23: of the two keepsakes a hard fight lays out, one does something for the deck at hand while one is left.
describe("a keepsake that does nothing for the deck at hand", () => {
  const suits = (run: RunState, k: string): boolean => keepsakeSuits(game, run)(keepsakeId(k as CourseKeepsake) as never);
  const FOR_WALLS = ["dovetail", "masonplumb"], FOR_PICKS = ["stamp"], FOR_EDGES = ["file", "bellows", "heavyhammer"], FOR_DIGS = ["strap", "mossy"];
  const ALL = [...FOR_WALLS, ...FOR_PICKS, ...FOR_EDGES, ...FOR_DIGS];

  it("is one that names a card or a kind the deck has none of; the deck she starts with has a use for every one", () => {
    const run = newRun(game, { seed: seed(1), difficulty: "regular" }).run;
    // What the plan of a run says (wiki/plan.ts `taken`). Regression (2026-12-23): Frost Wedge, which brings its own Cracks, asked for a card that gives them.
    const suitsStart = keepsakeSuits(game, run);
    expect(Object.values(game.content.relics).filter((r) => !suitsStart(r.id)).map((r) => r.id)).toEqual([]);
    for (const c of Object.values(run.deck)) (c as { card: string }).card = kindId("brace");
    expect(ALL.filter((k) => suits(run, k))).toEqual([]);
    const one = Object.values(run.deck)[0] as { card: string };
    for (const [card, its] of [["wall", FOR_WALLS], ["pick", [...FOR_PICKS, ...FOR_EDGES, ...FOR_DIGS]], ["chisel", FOR_EDGES]] as const) {
      one.card = kindId(card);
      expect([card, ALL.filter((k) => suits(run, k))]).toEqual([card, its]);
    }
    expect(suits(run, "hobnails")).toBe(true);
  });

  it("is never both of a hard fight's two", () => {
    // Every keepsake but one asks for a wall, and the deck has none: the one it can use is always there.
    const relics = Object.fromEntries(Object.entries(game.content.relics).map(([id, r]) => [id, r.id === keepsakeId("hobnails") ? r : { ...r, says: "Your walls do more." }]));
    const g = { ...game, content: { ...game.content, relics } } as typeof game;
    for (const n of SEEDS) {
      const s = newRun(game, { seed: seed(n), difficulty: "regular" });
      for (const c of Object.values(s.run.deck)) if ((["wall", "lamp"] as const).some((k) => c.card === kindId(k))) (c as { card: string }).card = kindId("brace");
      const r = step(g, { ...s, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options: [keepsakeId("vest") as never] }], later: [{ choice: "eliteRelic", key: rngKeys.relic(rngKeys.bossRelics(2) as never) }], followUps: [], bossClosed: false } } as GameState, { t: "takeRelic", relic: keepsakeId("vest") as never });
      const open = r.ok && r.state.screen.screen === "reward" ? r.state.screen.queue[0] : undefined;
      if (open?.choice !== "eliteRelic") throw new Error("no hard fight's choice");
      expect([n, open.options.length, open.options.includes(keepsakeId("hobnails") as never)]).toEqual([n, 2, true]);
    }
  });
});

// Regression (2026-12-22): each offer read every keepsake's words against every card's name, and a dug event read the
// whole pool of keepsakes again for every way of digging it weighed, so dealing a run took twelve times as long. Counted
// in work, never by a clock: how often anything lists the game's cards, and its keepsakes.
describe("what a keepsake asks of a run is worked out once", () => {
  type Lists = { cards: number; relics: number };
  /** The game, counting each time something goes through all its cards or all its keepsakes. */
  function counted(): { readonly game: typeof game; readonly lists: Lists } {
    const lists: Lists = { cards: 0, relics: 0 };
    const listed = <T extends object>(all: T, what: keyof Lists): T => new Proxy(all, { ownKeys: (t) => (lists[what]++, Reflect.ownKeys(t)) });
    return { game: { ...game, content: { ...game.content, cards: listed(game.content.cards, "cards"), relics: listed(game.content.relics, "relics") } }, lists };
  }

  it("offers after the first go through the game's cards no more", () => {
    const { game: g, lists } = counted();
    const runs = ([1, 2, 3] as const).flatMap((act) => runsAt(act, hard));
    // Every keepsake is read by then: one is offered from Act 2 on.
    for (const act of [1, 2, 3]) expect(relicPool(g, runs.find((r) => r.act === act)!, ANY)).toEqual(relicPool(game, runs.find((r) => r.act === act)!, ANY));
    expect(lists.cards, "the first offer reads them").toBeGreaterThan(0);
    Object.assign(lists, { cards: 0, relics: 0 });
    for (const run of runs) relicPool(g, run, ANY);
    expect(lists).toEqual({ cards: 0, relics: runs.length });
  });

  it("a dug event looks for a keepsake once for each block that holds one, however many ways of digging it weighs", () => {
    const run = runsAt(1, hard)[0]!;
    for (const [key, def] of Object.entries(DIGS)) {
      const d = digAt(run, seed(3), "stop", key as DigKey, []);
      const chests = [...d.site.finds.values()].filter((f) => f.gives.k === "keepsake").length;
      const { game: g, lists } = counted();
      swingWorths(g, run, d);
      expect(lists.relics, `${key}, ${def.faces.length} faces`).toBeLessThanOrEqual(chests);
    }
  });
});

// The owner, 2026-12-22 (BRIEF 5.104), of gifts with drawbacks: "it would be nice to be able to avoid taking them if we desire".
describe("an event and a dug hole, which give a keepsake before it is read", () => {
  /** What a keepsake's words say where it costs something. */
  const COSTS = /makes \d+ noise|for \d+ noise|sizes? bigger|one more thing wakes|no longer|join(s)? your deck|Every foe gains Rise|prices are .* as high/;

  it("never give one with a price of its own; a hard fight, where it is read and may be left, still offers each", () => {
    const below = (Object.keys(KEEPSAKE_WORDS) as CourseKeepsake[]).filter((k) => game.content.relics[keepsakeId(k) as never] !== undefined && (game.content.relics[keepsakeId(k) as never] as { readonly rarity: string }).rarity !== "boss");
    expect(below.filter((k) => COSTS.test(KEEPSAKE_WORDS[k])).sort()).toEqual([...PRICED].sort());
    for (const act of [1, 2, 3] as const) {
      for (const run of runsAt(act, (x) => x.kind === "bench")) {
        const gives = keepsakesLeft(game, run, { k: "keepsake" }) as readonly string[];
        expect(gives.length, `act ${act}`).toBeGreaterThan(10);
        expect(PRICED.filter((k) => gives.includes(keepsakeId(k))), `act ${act}`).toEqual([]);
      }
      const fights = runsAt(act, hard);
      for (const k of PRICED) expect([act, k, fights.some((run) => offered(run, keepsakeId(k)))]).toEqual([act, k, true]);
    }
  });
});
