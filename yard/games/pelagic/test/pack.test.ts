// The pack as a whole: its tables point at one another, and whole runs go from the first fight to Carmine in the text
// game's own path (the screen as text, an action by its number as a person types it, what happened as text).

import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import { cardId, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { isScaffold, scaffoldIn } from "../../../harness/scaffold/mark.ts";
import { fightId } from "../content/fights.ts";
import { PELAGIC, game } from "../content/index.ts";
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
 *  anybody else. A rule that small strikes never get past has the same answer, and is left off. */
const SHUTS: ReadonlySet<string> = new Set(["wards", "lights", "tall"]);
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
    const bosses = FIGHTS.filter((f) => f.tier === "boss").map((f) => fightId(f.key) as string);
    expect(run.fights.filter((f) => bosses.includes(f))).toEqual(bosses);
    expect([...run.stops]).toEqual(expect.arrayContaining([STOP.fight, STOP.rest]));
  });
});
