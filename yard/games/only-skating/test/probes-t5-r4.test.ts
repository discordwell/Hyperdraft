// T5 r4 p0: the gate's fights.every-fight-ends (LN154). The first-time player's thin decks lost the Pay Wagon three times
// with a count coming back every round: the wagon called a Trooper each round, and a deck that felled each one lost the
// race with his health back each time (seeds 1000087 and 1000129; 1000108 the same race, read by her Ridden). The
// wagon now pays each Trooper it calls his health out of its own (line/foes.ts `wages`), so a call never adds health.

import { describe, expect, it } from "vitest";
import { addEnemy, arrivalOrigin } from "../../../packages/core/src/index.ts";
import { firstTimerTraps, makeBot, parseFlags, widerSpec } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { card, fight, foe } from "../content/keys.ts";
import { KINDS, lineDataOf } from "../mechanics/line/cards.ts";
import { censusRoutes } from "../players/census.ts";
import { edit, endTurn, fightOf, read } from "./helpers/fight.ts";

type S = ReturnType<typeof fightOf>;
const foesOf = (s: S) => read(game, s).enc.enemies;
const wagonOf = (s: S) => foesOf(s).find((e) => e.enemy === foe("pay_wagon"))!;
const troopers = (s: S) => foesOf(s).filter((e) => e.enemy === foe("trooper"));
const boardHealth = (s: S) => foesOf(s).reduce((n, e) => n + e.hp, 0);

/** The Pay Wagon's fight played to the start of turn 4, whose enemy act is its first call; every turn ended with nothing laid. */
function toTheCall(): S {
  let s = fightOf(game, fight("a1-boss"), Array(10).fill("brace"), { hp: 70 });
  for (let t = 1; t <= 3; t++) s = endTurn(game, s, "").state;
  return s;
}

describe("the Pay Wagon's call moves health onto the board and never adds it (fights.every-fight-ends, LN154)", () => {
  it("the Trooper it calls comes in at 13 and the wagon pays 13 of its own health, so the board's health stands", () => {
    const before = toTheCall();
    expect(troopers(before)).toHaveLength(0);
    const after = endTurn(game, before, "").state;
    expect(troopers(after).map((e) => e.hp)).toEqual([13]);
    expect(wagonOf(before).hp - wagonOf(after).hp).toBe(13);
    expect(boardHealth(after)).toBe(boardHealth(before));
  });

  it("a call that brings no one, the three Troopers standing, costs the wagon nothing", () => {
    const full = edit(game, toTheCall(), (es) => {
      for (let i = 0; i < 3; i++) addEnemy(es, foe("trooper"), { origin: arrivalOrigin(es, foe("trooper")), cast: null, ownStep: null, from: null });
    });
    const after = endTurn(game, full, "").state;
    expect(troopers(after)).toHaveLength(3);
    expect(wagonOf(after).hp).toBe(wagonOf(full).hp);
  });
});

describe("band content.dud-census: every reader is read in a route deck that feeds its count", () => {
  it("Mixtape is held by a census route whose deck holds a trick of each kind", () => {
    const mixed = censusRoutes.find((r) => r.cards.includes(card("mixtape")));
    expect(mixed).toBeDefined();
    const kinds = new Set(mixed!.cards.flatMap((c) => {
      const k = lineDataOf(c as CardKey)?.kind;
      return k === null || k === undefined ? [] : [k];
    }));
    expect([...kinds].sort()).toEqual(["flip", "grab", "grind", "spin"]);
  });

  it("each card that reads a count the starter never feeds is in some census route (bails: any riding line makes them)", () => {
    const readers = (Object.keys(KINDS) as CardKey[]).filter((k) => KINDS[k].reader !== undefined && KINDS[k].reader!.count !== "bails");
    const held = new Set(censusRoutes.flatMap((r) => r.cards));
    expect(readers.filter((k) => !held.has(card(k)))).toEqual([]);
  });
});

describe("the line's check: wages pay only for a call said before them in the same act", () => {
  const faults = (g: typeof game) => g.rules.mechanics.defining.check(g).filter((f) => f.code === "line.wages-no-call");

  it("the pack's wagon passes, and its call with the wages said first is named", () => {
    expect(faults(game)).toEqual([]);
    const wagon = game.content.enemies[foe("pay_wagon")]!;
    const turned = { ...wagon, pattern: { ...wagon.pattern, actions: wagon.pattern.actions.map((a) => (a.name === "Call a Trooper" ? { ...a, effect: [...a.effect].reverse() } : a)) } } as unknown as typeof wagon;
    const g = { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [wagon.id]: turned } } } as typeof game;
    expect(faults(g).map((f) => f.path)).toHaveLength(1);
  });
});

describe("the first-time player's Pay Wagon fights the gate read as soft locks", () => {
  // The gate's measuring player (fights.every-fight-ends: the ladder's search rung) and one five times as wide.
  const spec = parseFlags(["--game", "only-skating", "--bot", "p4", "--policy", "prior", "--la-kinds", "hub", "--la-beam", "4", "--la-samples", "2", "--la-horizon", "0", "--probes", "1", "--distinct", "1", "--hard"]).spec;

  it("seeds 1000087, 1000108 and 1000129: no fight it loses is one no play wins from", () => {
    const r = firstTimerTraps(game, makeBot(game, { bot: "first" }), makeBot(game, spec), makeBot(game, widerSpec(spec, 5)), [1000087, 1000108, 1000129], "hard", 100, 5);
    expect(r.traps.filter((t) => t.fault === "soft-lock").map((t) => t.says)).toEqual([]);
    // The two whose count came back are won from their second turn.
    for (const seed of [1000087, 1000108]) expect(r.traps.find((t) => t.seed === seed && t.case === "a1_boss")?.player.end).toBe("won");
  });
});
