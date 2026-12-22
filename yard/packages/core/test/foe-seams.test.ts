// What a module may say of a foe (mechanic.ts foeHit, afterFoeHit, foeFell, foeDeals, aimed, hooks.cardPlayed), on the
// contract's fixture with cards played by hand: what the screen shows is what lands, and a game that states none plays
// as before.

import { describe, expect, it } from "vitest";
import type { EnemyUid, Game, GameState, Mechanic } from "../src/index.ts";
import { addEnemy, arrivalOrigin, bossCase, caseId, cloneState, createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../src/index.ts";
import { DUMMY, cairn, fixture } from "../../sim/test/contract/fixture.ts";

const withRisk = (risk: Partial<Mechanic>): Game => {
  const { canPlay: _never, cardText: _stacked, ...defining } = cairn;
  const seams: Mechanic = { id: "seams", role: "risk", secondWay: false, writes: ["seams"], tuning: {}, rules: [], check: () => [], hooks: {}, ...risk };
  return { ...fixture, content: { ...fixture.content, economy: { ...fixture.content.economy, energy: 9 } }, rules: { ...fixture.rules, mechanics: { defining: { ...defining, intentHidden: () => false }, risk: seams } } };
};

/** The Toppler and the Lobber, a strike and a guard in hand among the five. */
function opened(game: Game): GameState {
  const s: GameState = { ...cloneState(newRun(game, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: caseId("scaffold_flags"), soured: false, street: null });
  return s;
}
const fight = (game: Game, s: GameState) => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("not a fight");
  return o.screen;
};
function strike(game: Game, s: GameState, foe: EnemyUid): GameState {
  const card = fight(game, s).hand.find((c) => c.type === "attack")!;
  const r = step(game, s, legalAction(game, s, `play:${card.uid}:e${foe}`)!.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}
const hp = (game: Game, s: GameState) => fight(game, s).enemies.map((e) => e.hp);

describe("a module's say about a foe", () => {
  const plain = withRisk({});
  const [first, second] = fight(plain, opened(plain)).enemies.map((e) => e.uid);
  const whole = hp(plain, opened(plain))[0]! - hp(plain, strike(plain, opened(plain), first!))[0]!;

  it("lands on the foe what foeHit leaves of the hit, and the card in hand says that number", () => {
    const game = withRisk({ foeHit: (_es, _s, hit) => hit.amount - 2 });
    const s = opened(game);
    const text = fight(game, s).hand.find((c) => c.type === "attack")!.text;
    expect(hp(game, s)[0]! - hp(game, strike(game, s, first!))[0]!).toBe(whole - 2);
    expect(text).toContain(String(whole - 2));
  });

  it("tells afterFoeHit what the hit took, and cardPlayed the foe the card went to", () => {
    const seen: unknown[] = [];
    const game = withRisk({ afterFoeHit: (_es, _s, hit) => void seen.push(hit.lost), hooks: { cardPlayed: (_es, _s, _card, target) => void seen.push(target) } });
    const s = opened(game);
    strike(game, s, second!);
    // The screen's copies of a play run them too; the play itself comes last.
    expect(seen.slice(-2)).toEqual([whole, second]);
  });

  it("sends the whole card to the foe that aimed names", () => {
    const game = withRisk({ aimed: () => first! });
    const s = opened(game);
    const [a, b] = hp(game, s);
    expect(hp(game, strike(game, s, second!))).toEqual([a! - whole, b]);
  });

  it("shows in a foe's intent the number foeDeals gives, and lands it", () => {
    const game = withRisk({ foeDeals: (_es, _s, _foe, amount) => amount + 5 });
    const s = opened(game);
    const shown = fight(game, s).enemies.flatMap((e) => e.intent!.parts).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0);
    const base = fight(plain, opened(plain)).enemies.flatMap((e) => e.intent!.parts).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0);
    expect(shown).toBe(base + 10);
    const r = step(game, s, legalAction(game, s, "endTurn:")!.action);
    expect(r.ok && s.run.hp - r.state.run.hp).toBe(shown);
  });

  it("holds the room open for who comes as the last foe falls", () => {
    const game = withRisk({ foeFell: (es) => void addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null }) });
    const start = opened(game);
    if (start.screen.screen !== "encounter") throw new Error("no fight");
    start.screen.enc.enemies.splice(1);
    start.screen.enc.enemies[0]!.hp = 1;
    const s = strike(game, start, first!);
    expect(fight(game, s).enemies.map((e) => e.enemy)).toEqual([DUMMY]);
  });
});

it("ends an act on one of its bosses by the run's seed, the same one whenever it is asked", () => {
  const act = fixture.content.acts[0];
  const other = caseId("scaffold_flags");
  const game: Game = { ...fixture, content: { ...fixture.content, acts: [{ ...act, boss: { ...act.boss, others: [other] } }] } };
  const picks = Array.from({ length: 40 }, (_, i) => bossCase(game, newRun(game, { seed: seed(i + 1), difficulty: "regular" }).run));
  expect(new Set(picks)).toEqual(new Set([act.boss.fallback, other]));
  expect(picks).toEqual(Array.from({ length: 40 }, (_, i) => bossCase(game, newRun(game, { seed: seed(i + 1), difficulty: "regular" }).run)));
  // For a player, no two runs in a row end on the same one, whatever their seeds.
  const played = Array.from({ length: 6 }, (_, i) => bossCase(game, newRun(game, { seed: seed(i + 1), difficulty: "regular", profile: { runsPlayed: i, coldOpensSeen: [] } }).run));
  expect(played.every((c, i) => i === 0 || c !== played[i - 1])).toBe(true);
});
