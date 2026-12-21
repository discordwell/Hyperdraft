// T5 r4 p0: the gate's fights.every-fight-ends (LN154) and band content.dud-census. The first-time player's thin decks
// lost the Pay Wagon three times with a count coming back every round: the wagon called a Trooper each round, and a deck
// that felled each one lost the race with his health back each time (seeds 1000087 and 1000129; 1000108 the same race).
// The wagon pays each Trooper it calls his health out of its own (line/foes.ts `wages`), so a call never adds health.
// T4 round 4 (unit forks) carries every class on the pack as it stands, an empty turn ended by staying on (payload
// `ride`); the census's routes are the new pool's (players/census.ts); the soft-lock reading keeps its finding and drops
// round 2's claim that two of the seeds are won from their second turn, which read that build's foes.

import { describe, expect, it } from "vitest";
import { addEnemy, arrivalOrigin } from "../../../packages/core/src/index.ts";
import { firstTimerTraps, makeBot, parseFlags, widerSpec } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, card, fight, foe } from "../content/keys.ts";
import { lineDataOf } from "../mechanics/line/cards.ts";
import type { Kind, ReaderCount } from "../mechanics/types.ts";
import { censusRoutes } from "../players/census.ts";
import { edit, endTurn, fightOf, read } from "./helpers/fight.ts";

type S = ReturnType<typeof fightOf>;
const foesOf = (s: S) => read(game, s).enc.enemies;
const wagonOf = (s: S) => foesOf(s).find((e) => e.enemy === foe("pay_wagon"))!;
const troopers = (s: S) => foesOf(s).filter((e) => e.enemy === foe("trooper"));
const boardHealth = (s: S) => foesOf(s).reduce((n, e) => n + e.hp, 0);

/** The Pay Wagon's fight played to its first call: each turn ended by staying on with nothing laid. */
function toTheCall(): S {
  let s = fightOf(game, fight("a1-boss"), Array(10).fill("brace"), { hp: 999 });
  for (let t = 1; t <= 6 && troopers(endTurn(game, s, "ride").state).length === 0; t++) s = endTurn(game, s, "ride").state;
  return s;
}

describe("the Pay Wagon's call moves health onto the board and never adds it (fights.every-fight-ends, LN154)", () => {
  it("the Trooper it calls comes in at his health and the wagon pays that health of its own, so the board's health stands", () => {
    const before = toTheCall();
    expect(troopers(before)).toHaveLength(0);
    const after = endTurn(game, before, "ride").state;
    expect(troopers(after)).toHaveLength(1);
    expect(wagonOf(before).hp - wagonOf(after).hp).toBe(troopers(after)[0]!.hp);
    expect(boardHealth(after)).toBe(boardHealth(before));
  });

  it("a call that brings no one, the three Troopers standing, costs the wagon nothing", () => {
    const full = edit(game, toTheCall(), (es) => {
      for (let i = 0; i < 3; i++) addEnemy(es, foe("trooper"), { origin: arrivalOrigin(es, foe("trooper")), cast: null, ownStep: null, from: null });
    });
    const after = endTurn(game, full, "ride").state;
    expect(troopers(after)).toHaveLength(3);
    expect(wagonOf(after).hp).toBe(wagonOf(full).hp);
  });
});

describe("band content.dud-census: every reader is read in a route deck that feeds its count", () => {
  /** The kind a count of the bar is fed by, or null for a count the run feeds (blessings, debts, rides paid). Lean On It's Block is the grind tricks' (T4 r4 fixer). */
  const FED_BY: Readonly<Record<ReaderCount, Kind | null>> = { otherSpins: "spin", otherGrinds: "grind", otherFlips: "flip", handsWithGrip: "hands", kinds: null, paidRides: null, grindBlock: "grind", blessings: null, debtsLetGo: null };

  it("each card with a reader is held by some census route", () => {
    const readers = CARD_KEYS.filter((k) => lineDataOf(k)?.reader !== undefined);
    expect(readers.length).toBeGreaterThan(0);
    const held = new Set(censusRoutes.flatMap((r) => r.cards));
    expect(readers.filter((k) => !held.has(card(k)))).toEqual([]);
  });

  it("a reader of a kind on the bar is read in a route whose other cards print that kind, two of them at least", () => {
    for (const k of CARD_KEYS) {
      const reader = lineDataOf(k)?.reader;
      const kind = reader === undefined ? null : FED_BY[reader.count];
      if (kind === null) continue;
      const fed = censusRoutes.some((r) => r.cards.includes(card(k)) && r.cards.filter((c) => c !== card(k) && (lineDataOf(c as CardKey)?.symbols[0][kind] ?? 0) > 0).length >= 2);
      expect(fed, k).toBe(true);
    }
  });
});

describe("the line's check: wages pay only for a call said before them in the same act", () => {
  const faults = (g: typeof game) => g.rules.mechanics.defining.check(g).filter((f) => f.code === "line.wages-no-call");

  it("the pack's wagon passes, and its call with the wages said first is named", () => {
    expect(faults(game)).toEqual([]);
    const wagon = game.content.enemies[foe("pay_wagon")]!;
    const turned = { ...wagon, pattern: { ...wagon.pattern, actions: wagon.pattern.actions.map((a) => (a.effect.some((o) => o.op === "mech" && (o as { ev?: string }).ev === "wages") ? { ...a, effect: [...a.effect].reverse() } : a)) } } as unknown as typeof wagon;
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
  });
});
