// The pack as a whole: its tables point at one another, and whole runs go from the first fight to Carmine in the text
// game's own path (the screen as text, an action by its number as a person types it, what happened as text).

import { describe, expect, it } from "vitest";
import type { Game, RunState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, applyOverrides, bossCase, bossesOf, cardId, newRun, observe, parseOverride, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { isScaffold, scaffoldIn } from "../../../harness/scaffold/mark.ts";
import { fightId } from "../content/fights.ts";
import { PELAGIC, dealing, game } from "../content/index.ts";
import { FIGHTS, KIT, STARTER, STOP } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { KIT_FINDS } from "../mechanics/fall/run.ts";
import type { FallFoe } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { collecting } from "./helpers/run.ts";

/** A small seeded generator: the same seed types the same commands. */
function typist(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The pack with health enough that no fight is lost, and hunters a player who picks at random can sink, the body that rises
 *  too, so that he still sees every act: a frenzied hunter takes every body he has each turn, which would end the fight for
 *  anybody else. A rule that small strikes never get past has the same answer, and is left off, and so is the Sea Lion's: he takes
 *  a card a turn, and from one who cannot lose he has them all before he is hurt enough to drop them. The hunter that is healed by
 *  each of hers it sinks is healed faster than he strikes it, once No Vacancy has left him one place. */
const SHUTS: ReadonlySet<string> = new Set(["wards", "lights", "tall", "steals", "feeds"]);
const sturdy = (g: Game): Game => {
  const enemies = Object.fromEntries(
    Object.entries(g.content.enemies).map(([k, e]) => {
      const foe = e.mech?.[FALL] as FallFoe | undefined;
      const { own, ...rest } = foe ?? {};
      const open = own !== undefined && SHUTS.has(own.word) ? rest : foe;
      const mech = open === undefined ? e.mech : { ...e.mech, [FALL]: foe?.second === undefined ? open : { ...open, second: { health: 10, each: 0 } } };
      return [k, { ...e, hp: Math.min(e.hp, 40), hardBaseHp: Math.min(e.hardBaseHp ?? e.hp, 40), ...(mech === undefined ? {} : { mech }) }];
    }),
  );
  return { ...g, content: { ...g.content, enemies, economy: { ...g.content.economy, maxHp: 1_000_000 } } };
};

/** Turns past which a fight is taken for one that never ends. */
const ENDLESS = 150;

type Walk = { readonly result: string; readonly fights: readonly string[]; readonly stops: ReadonlySet<string> };

/** One run in the text game, typed by a seeded player who plays what the screen lists before it ends a turn. */
function walk(g: Game, runSeed: number, difficulty: "regular" | "hard"): Walk {
  let state = newRun(g, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  const fights: string[] = [];
  const stops = new Set<string>();
  for (let typed = 0; state.screen.screen !== "over"; typed++) {
    const at = state.screen.screen === "encounter" ? `${state.screen.enc.caseId} turn ${state.screen.enc.turn}` : state.screen.screen;
    const where = `seed ${runSeed} ${difficulty}, act ${state.run.act}, ${at}`;
    if (typed > 40_000) throw new Error(`${where}: the run has no end`);
    if (state.screen.screen === "encounter") {
      if (state.screen.enc.turn > ENDLESS) throw new Error(`${where}: the fight has no end`);
      if (fights.at(-1) !== state.screen.enc.caseId) fights.push(state.screen.enc.caseId);
    }
    for (const s of state.run.map?.stops ?? []) if (s.id === state.run.map!.at) stops.add(s.kind);
    const obs = observe(g, state);
    if (renderObservation(obs).length === 0) throw new Error(`${where}: an empty screen`);
    const named = actionNames(obs);
    if (named.length === 0) throw new Error(`${where}: nothing can be done`);
    const plays = named.flatMap((n, i) => (n.legal.action.t === "endTurn" ? [] : [i + 1]));
    const first = named.findIndex((n) => n.legal.action.t === "endTurn") + 1;
    // Her followers strike as the screen proposes; now and then she ends the turn with cards still in hand.
    const typedNumber = plays.length > 0 && (first === 0 || pick() < 0.9) ? plays[Math.floor(pick() * plays.length)]! : first;
    const parsed = parseCommand(String(typedNumber), named, obs);
    if (!parsed.ok) throw new Error(`${where}: ${parsed.error}`);
    const r = step(g, state, parsed.legal.action);
    if (!r.ok) throw new Error(`${where}: ${parsed.legal.key} is listed and refused: ${r.rejected.reason}`);
    narrate(r.events, obs, observe(g, r.state));
    state = r.state;
  }
  return { result: state.screen.result, fights, stops };
}

describe("Pelagic's pack", () => {
  it("holds nothing of the scaffold's: its name and every key are the game's own", () => {
    expect(scaffoldIn(game)).toEqual({ named: false, keys: [] });
    expect(isScaffold(game)).toBe(false);
    expect(game.content.name).toBe(PELAGIC);
  });

  it("its tables point at one another: the starter, the junk, the fights' foes, the acts' fights and leads", () => {
    const c = game.content;
    expect(c.starterDeck).toEqual(STARTER.map((k) => cardId(idOf(k))));
    for (const card of c.starterDeck) expect(c.cards[card], card).toBeDefined();
    expect(c.hardJunk === undefined ? undefined : c.cards[c.hardJunk]?.type).toBe("junk");
    for (const k of KIT) expect(cardOf(game, cardId(idOf(k)))?.kind, k).toBe("follower");
    for (const kase of Object.values(c.cases)) for (const slot of kase.enemies) expect(c.enemies[slot.enemy], `${kase.id}: ${slot.enemy}`).toBeDefined();
    expect(Object.keys(c.cases).sort()).toEqual(FIGHTS.map((f) => fightId(f.key) as string).sort());
    for (const act of c.acts) {
      const of = (tier: string) => FIGHTS.filter((f) => f.act === act.act && f.tier === tier).map((f) => fightId(f.key));
      expect(act.coldOpens, `act ${act.act}`).toEqual(of("normal"));
      expect(act.boss.fallback, `act ${act.act}`).toBe(of("boss")[0]);
      for (const lead of [act.midpoint, ...act.elites, ...act.street]) expect(c.leads[lead], lead).toBeDefined();
    }
  });

  it("every fight the kit is found in is a fight of the pack", () => {
    expect(Object.keys(KIT_FINDS).filter((k) => game.content.cases[fightId(k)] === undefined)).toEqual([]);
  });

  it("the text game's hand names each card's cost and kind, and a follower's body, by its name", () => {
    // The first hand that holds a card of each kind read here.
    const handOf = (n: number): string[] => {
      const start = newRun(game, { seed: seed(n), difficulty: "regular" });
      const obs = observe(game, start);
      const go = parseCommand("1", actionNames(obs), obs);
      if (!go.ok) throw new Error(go.error);
      const r = step(game, start, go.legal.action);
      if (!r.ok) throw new Error(r.rejected.reason);
      return renderObservation(observe(game, r.state)).split("\n").filter((l) => /^ {2}\S.* #\d+ /.test(l));
    };
    const names = ["Whisk", "Wreckfish", "Nip", "Drift Source"];
    const holds = (h: readonly string[]) => names.every((name) => h.some((l) => l.startsWith(`  ${name} #`)));
    const hand = Array.from({ length: 40 }, (_, i) => handOf(i + 3)).find(holds) ?? [];
    expect(hand.length).toBeGreaterThan(0);
    const said = (name: string) => hand.find((l) => l.startsWith(`  ${name} #`));
    expect(said("Whisk")).toMatch(/ #\d+ \(1 Glow, 1\/2 follower\): When he joins, look at /);
    expect(said("Wreckfish")).toMatch(/ #\d+ \(4 mana, or 1 young; 4\/4 follower\): /);
    expect(said("Nip")).toMatch(/ #\d+ \(1 mana, trick\): 2 damage to a foe\./);
    expect(said("Drift Source")).toMatch(/ #\d+ \(source\): Gives 1 Drift mana each turn\./);
  });

  it.each([
    ["regular", false],
    ["regular", true],
    ["hard", false],
    ["hard", true],
  ] as const)("a run on %s goes from the first fight to Carmine without a dead end (cards kept at home: %s)", (difficulty, collection) => {
    const g = sturdy(collecting(collection));
    const run = walk(g, seedsOf("dev", 1, (collection ? 2 : 0) + (difficulty === "hard" ? 1 : 0))[0]!, difficulty);
    expect(run.result).toBe("won");
    const bosses = FIGHTS.filter((f) => f.tier === "boss");
    expect(run.fights.flatMap((id) => bosses.filter((f) => fightId(f.key) === id).map((f) => f.act))).toEqual([1, 2, 3]);
    expect([...run.stops]).toEqual(expect.arrayContaining([STOP.fight, STOP.rest]));
  });

  it("so does a run dealt each act's other boss", () => {
    const g = sturdy(game);
    const run = walk({ ...g, content: { ...g.content, acts: dealing(["boss-1b", "boss-2b"]).content.acts } }, seedsOf("dev", 1, 4)[0]!, "hard");
    expect([run.result, run.fights.filter((f) => f.startsWith("boss"))]).toEqual(["won", ["boss_1b", "boss_2b", "boss_3"]]);
  });
});

describe("an act's two bosses", () => {
  const both = dealing(["boss-1", "boss-1b", "boss-2", "boss-2b", "boss-3"]);
  const waits = (g: Game, run: RunState): readonly string[] => [1, 2, 3].map((act) => bossCase(g, { ...run, act: act as 1 | 2 | 3 }));
  const start = (g: Game, n: number, met: Readonly<Record<string, number>> = {}) => newRun(g, { seed: seed(n), difficulty: "hard", profile: { ...NEW_PROFILE, runsPlayed: Math.max(0, ...Object.values(met)), met } }).run;

  it("one that is not drawn is in no deal, and every run meets the one that is", () => {
    const drawn = FIGHTS.filter((f) => f.tier === "boss" && f.undrawn !== true).map((f) => fightId(f.key) as string);
    expect(game.content.acts.flatMap((a) => bossesOf(a).map((b) => b.fallback as string))).toEqual(drawn);
  });

  it("with both in the deal each comes, the one met longest ago first, and a seed deals the same again", () => {
    const seeds = Array.from({ length: 20 }, (_, i) => i + 1);
    const met = seeds.map((n) => waits(both, start(both, n)).join());
    expect([new Set(met).size, seeds.map((n) => waits(both, start(both, n)).join())]).toEqual([4, met]);
    for (const n of seeds) {
      expect(waits(both, start(both, n, { boss_1: 1 }))[0]).toBe("boss_1b");
      expect(waits(both, start(both, n, { boss_1: 2, boss_1b: 1, boss_2b: 2, boss_2: 1 }))).toEqual(["boss_1b", "boss_2", "boss_3"]);
    }
  });

  it("Carmine comes in each of his ways, and first in one she has not met", () => {
    const ways = bossesOf(game.content.acts[2]!).map((b) => b.fallback as string);
    const comes = (n: number, met = {}): string => waits(game, start(game, n, met))[2]!;
    expect([ways.length, new Set(Array.from({ length: 30 }, (_, i) => comes(i + 1)))]).toEqual([3, new Set(ways)]);
    for (let n = 1; n <= 10; n++) {
      expect(comes(n, { boss_3: 1 })).not.toBe("boss_3");
      expect(comes(n, { boss_3: 2, boss_3b: 1 })).toBe("boss_3c");
    }
  });

  it("the sims can force either of two, by the flag that sets one of the content's paths", () => {
    const forced = (g: Game, path: string) => applyOverrides(g, { tuning: [], content: [parseOverride(path)] });
    for (const [g, path, who] of [[both, "acts.1.boss.fallback=boss_2b", "boss_2b"], [both, "acts.1.others.bosses.0.fallback=boss_2", "boss_2"]] as const)
      for (const n of [1, 2, 3, 4, 5]) expect([path, waits(forced(g, path), start(forced(g, path), n))[1]]).toEqual([path, who]);
  });

  it("a run begun before there were two goes on to the one its act listed", () => {
    const { deal: _none, ...before } = start(game, 5);
    expect(waits(both, before)).toEqual(["boss_1", "boss_2", "boss_3"]);
  });

  it("each leaves its own two keepsakes", () => {
    const left = (key: string): readonly string[] => Object.values(game.content.relics).flatMap((r) => (r.place?.at === "case" && r.place.cases.includes(fightId(key)) ? [r.name] : []));
    expect(["boss-1", "boss-1b", "boss-1c", "boss-1d", "boss-2", "boss-2b", "boss-2c", "boss-2d"].map(left)).toEqual([["Sword Tip", "Torn Sail"], ["Silky's Tooth", "White Glove"], ["Long Whisker", "Stolen Catch"], ["Blue String", "Pink Sail"], ["Scrap of Glim's Light", "Glim's Rod"], ["Rolled-Up Arm", "Yellow Bell"], ["Black Eyelid", "Lemon Lamp"], ["Torn Ring", "Stray Spark"]]);
  });
});
