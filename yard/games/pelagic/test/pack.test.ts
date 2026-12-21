// Pelagic's pack (T4 unit pack, round 1, 2026-12-19), replacing the scaffold pack's own test: the pack holds nothing of
// the scaffold's, its tables point at one another, its acts open on their plain fights and end on their bosses, and
// whole runs play in the text game's own path (the screen as text, the actions by number as a person types them, what
// happened) to their end on both difficulties.

import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import { cardId, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { isScaffold, scaffoldIn } from "../../../harness/scaffold/mark.ts";
import { fightId } from "../content/fights.ts";
import { PELAGIC, game } from "../content/index.ts";
import { FIGHTS, KIT, STARTER } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { KIT_FINDS } from "../mechanics/fall/run.ts";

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

/**
 * One run in the text game, typed by a seeded player who plays a card when the screen lists one and otherwise picks
 * among the listed actions, by number.
 */
export function playInText(g: Game, runSeed: number, difficulty: "regular" | "hard"): { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string>; readonly act: number } {
  let state = newRun(g, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  let commands = 0;
  const screens = new Set<string>();
  while (state.screen.screen !== "over") {
    if (commands > 20_000) throw new Error(`seed ${runSeed}: no end after ${commands} commands`);
    const obs = observe(g, state);
    expect(renderObservation(obs).length).toBeGreaterThan(0);
    screens.add(state.screen.screen);
    const named = actionNames(obs);
    expect(named.length).toBeGreaterThan(0);
    const numbers = named.map((_, i) => i + 1);
    const plays = numbers.filter((n) => named[n - 1]!.legal.action.t !== "endTurn");
    const from = plays.length > 0 ? plays : numbers;
    const parsed = parseCommand(String(from[Math.floor(pick() * from.length)]), named, obs);
    if (!parsed.ok) throw new Error(`seed ${runSeed}: ${parsed.error}`);
    const r = step(g, state, parsed.legal.action);
    if (!r.ok) throw new Error(`seed ${runSeed}: rejected ${parsed.legal.key}: ${r.rejected.reason}`);
    narrate(r.events, obs, observe(g, r.state));
    state = r.state;
    commands++;
  }
  return { result: state.screen.result, commands, screens, act: state.run.act };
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

  // Regression (T4 unit pack, round 1): the fall's run (mechanics/fall/run.ts `KIT_FINDS`) found the late squid in
  // `a3-flashes`, the story's "The Pack, Freezing", which content/keys.ts `FIGHTS` does not hold, so no run of the pack
  // could find that piece. The integrator keyed it on the pack's frozen pack, `a3-first-frozen`.
  it("every fight the kit is found in is a fight of the pack", () => {
    expect(Object.keys(KIT_FINDS).filter((k) => game.content.cases[fightId(k)] === undefined)).toEqual([]);
  });

  // Regression (T4 fixer, the verifier's finding 6): a card in the text game's hand read "Whisk (plain) #8: When it
  // joins, ...", and its cost showed only once it could not be paid ("[cannot play: 1 Glow short]"). The game has no
  // energy for core's cost to say; the fall's `cardHead` says the cost, the kind and a follower's body by its name.
  it("the text game's hand names each card's cost and kind, and a follower's body, by its name", () => {
    // The first fight's hand on the first dev-style seed whose turn one holds the four kinds of card read here (the
    // pack's draw deals a turn one of six, F15).
    const handOf = (n: number): string[] => {
      const start = newRun(game, { seed: seed(n), difficulty: "regular" });
      const obs = observe(game, start);
      const go = parseCommand("1", actionNames(obs), obs);
      if (!go.ok) throw new Error(go.error);
      const r = step(game, start, go.legal.action);
      if (!r.ok) throw new Error(r.rejected.reason);
      return renderObservation(observe(game, r.state)).split("\n").filter((l) => /^ {2}\S.* #\d+ /.test(l));
    };
    const names = ["Whisk", "Bosun", "Nip", "Drift Source"];
    const holds = (h: readonly string[]) => names.every((name) => h.some((l) => l.startsWith(`  ${name} (plain) #`)));
    const hand = Array.from({ length: 40 }, (_, i) => handOf(i + 3)).find(holds) ?? [];
    expect(hand.length).toBeGreaterThan(0);
    const said = (name: string) => hand.find((l) => l.startsWith(`  ${name} (plain) #`));
    expect(said("Whisk")).toMatch(/ #\d+ \(1 Glow, 1\/2 follower\): When it joins/);
    expect(said("Bosun")).toMatch(/ #\d+ \(1 mana \+ 1 Drift, 2\/3 follower\): /);
    expect(said("Nip")).toMatch(/ #\d+ \(1 mana, trick\): 2 damage to a foe\./);
    expect(said("Drift Source")).toMatch(/ #\d+ \(source\): Gives Drift mana\./);
  });

  it("plays whole runs in the text game to their end, on both difficulties", () => {
    const results = new Set<string>();
    const screens = new Set<string>();
    for (const s of seedsOf("dev", 4)) {
      for (const difficulty of ["regular", "hard"] as const) {
        const run = playInText(game, s, difficulty);
        results.add(run.result);
        for (const x of run.screens) screens.add(x);
      }
    }
    expect([...results].every((r) => r === "won" || r === "lost")).toBe(true);
    // Past the first fight: its reward, and the slope's map between fights.
    expect([...screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
});
