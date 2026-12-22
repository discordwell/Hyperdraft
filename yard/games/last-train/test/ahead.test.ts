// What the page says an end of the turn will do, against what the engine then does (mechanics/train/forecast.ts
// `turnAhead`; the owner, 2026-12-18: the preview is exactly the fight). Many turns of every fight are laid out at
// random, on decks and fittings drawn from the whole pool, and every number of the reading is held to core's own step
// of the same end on the real fight, whose draw pile and seed the reading never saw.

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { FIGHT_KEYS, FITTING_KEYS, CARD_KEYS, STARTER, card, fight, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import type { AshState } from "../mechanics/types.ts";
import { ASH } from "../mechanics/types.ts";
import { fightStart, trainOf } from "../players/record.ts";

/** A small seeded roll: the test picks its decks, plays and ends by it. */
function roller(seed: number): (n: number) => number {
  let x = seed >>> 0 || 1;
  return (n) => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x % n;
  };
}

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const encOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
const billed = (s: GameState): number => {
  const a = encOf(s)?.mech?.[ASH] as unknown as AshState | undefined;
  return a === undefined ? 0 : a.thrown + a.owed;
};

/** What the engine did with the same end: the health of each foe that stood, Daisy's as the fight left it, and the counts. */
function done(before: GameState, payload: string) {
  const r = step(game, before, { t: "endTurn", payload });
  if (!r.ok) throw new Error(`the engine refuses endTurn:${payload}`);
  const all = flat(r.events);
  const end = all.findIndex((e) => e.e === "encounterEnded");
  const fightEvents = end < 0 ? all : all.slice(0, end);
  const hp = new Map(encOf(before)!.enemies.map((e) => [e.uid as number, e.hp]));
  let daisy = before.run.hp;
  let acts = false;
  const felled = new Map<number, "before" | "after">();
  const came = new Map<number, number>();
  const turn = r.events.findIndex((b) => b.block === "enemyTurn");
  const early = new Set(flat(turn < 0 ? r.events : r.events.slice(0, turn)));
  for (const e of fightEvents) {
    if (!early.has(e)) acts = true;
    if (e.e === "hp" && e.unit.unit === "player") daisy = Math.max(0, e.after);
    if (e.e === "hp" && e.unit.unit === "enemy" && hp.has(e.unit.uid as number)) hp.set(e.unit.uid as number, Math.max(0, e.after));
    if (e.e === "arrived") came.set(e.enemy as number, e.hp);
    if (e.e === "hp" && e.unit.unit === "enemy" && came.has(e.unit.uid as number)) came.set(e.unit.uid as number, Math.max(0, e.after));
    if (e.e === "defeated" && came.has(e.enemy as number)) came.set(e.enemy as number, 0);
    if (e.e === "defeated" && hp.has(e.enemy as number)) {
      hp.set(e.enemy as number, 0);
      felled.set(e.enemy as number, acts ? "after" : "before");
    }
  }
  const after = encOf(r.state);
  return { state: r.state, hp, felled, came, daisy, heat: trainOf(r.state)?.heat ?? null, drag: trainOf(r.state)?.drag ?? null, cinders: after === null ? null : billed(r.state) - billed(before), won: end >= 0 && r.state.screen.screen !== "over" };
}

/** Holds a reading to what was done; returns whether every number of it was sure. */
function hold(where: string, a: TurnAhead, d: ReturnType<typeof done>): boolean {
  let sure = a.daisy.sure && a.heat.sure;
  for (const [uid, f] of Object.entries(a.foes)) {
    const hp = d.hp.get(Number(uid))!;
    if (f.sure) expect(`${where}: foe ${uid} ${hp} ${d.felled.get(Number(uid)) ?? "stands"}`).toBe(`${where}: foe ${uid} ${f.n} ${f.falls ?? "stands"}`);
    else expect(hp, `${where}: foe ${uid} at most ${f.n}`).toBeLessThanOrEqual(f.n);
    sure &&= f.sure;
  }
  if (sure) expect(`${where}: came ${JSON.stringify([...d.came])}`).toBe(`${where}: came ${JSON.stringify(a.arrives.map((x) => [x.foe, x.hp]))}`);
  if (a.daisy.sure) expect(`${where}: Daisy ${d.daisy}`).toBe(`${where}: Daisy ${a.daisy.n}`);
  else expect(d.daisy, `${where}: Daisy at most ${a.daisy.n}`).toBeLessThanOrEqual(a.daisy.n);
  expect(`${where}: falls ${d.state.screen.screen === "over"}`).toBe(`${where}: falls ${a.daisy.sure ? a.daisy.falls : d.state.screen.screen === "over"}`);
  if (a.daisy.sure) expect(`${where}: won ${d.won}`).toBe(`${where}: won ${a.won || (d.won && !sure)}`);
  if (d.heat !== null && !d.won) {
    if (a.heat.sure) expect(`${where}: heat ${d.heat}`).toBe(`${where}: heat ${a.heat.n}`);
    if (sure) expect(`${where}: drag ${d.drag}`).toBe(`${where}: drag ${a.drag}`);
    expect(`${where}: cinders ${d.cinders}`).toBe(`${where}: cinders ${a.cinders}`);
  }
  return sure;
}

/** A random end the train takes now: a few cards laid on free flatcars, and at times a highball. */
function someEnd(s: GameState, roll: (n: number) => number): string {
  let payload = "";
  const train = trainOf(s)!;
  const hand = encOf(s)!.piles.hand.map((h) => h.uid as number);
  const takes = (p: string): boolean => turnAhead(game, s, p) !== null;
  for (let k = roll(5); k > 0; k--) {
    const uid = hand[roll(Math.max(1, hand.length))];
    const f = 1 + roll(train.flatcars);
    if (uid === undefined) continue;
    const w = parsePayload(payload)!;
    if (w.lays.some((l) => l.card === uid || l.flatcar === f)) continue;
    const next = [...w.lays, { card: uid, flatcar: f }].sort((x, y) => x.flatcar - y.flatcar).map((l) => `${l.card}@${l.flatcar}`).join(",");
    if (takes(next)) payload = next;
  }
  if (roll(2) === 0 && takes(`${payload}:hb`)) payload = `${payload}:hb`;
  return payload;
}

describe("what the page says an end of the turn will do", () => {
  it("is what the engine then does, on many turns of every fight", () => {
    let turns = 0;
    let sure = 0;
    let highballs = 0;
    let felled = 0;
    for (const key of FIGHT_KEYS)
      for (let n = 0; n < 40; n++) {
        const roll = roller(7919 * (n + 1) + 104729 * (FIGHT_KEYS.indexOf(key) + 1));
        const pool = Array.from({ length: 6 + roll(10) }, () => ({ card: card(CARD_KEYS[roll(CARD_KEYS.length)]!), tier: roll(2) }));
        const deck = [...STARTER.slice(roll(8)).map((k) => ({ card: card(k), tier: 0 })), ...pool];
        const relics = FITTING_KEYS.filter((k) => !k.startsWith("berth") && roll(3) === 0).map(fitting);
        let s = fightStart(game, { caseId: fight(key), deck, relics, hp: 80, maxHp: 80, flatcars: 3 + roll(6), seed: 1 + roll(100000) });
        for (let turn = 0; turn < 7 && encOf(s) !== null; turn++) {
          // A few plays first, as a player makes, so a turn is laid out on a hand part spent.
          for (let k = roll(3); k > 0 && encOf(s)?.pending === null; k--) {
            const plays = legalActions(game, s).filter((l) => l.action.t === "play");
            const p = plays[roll(Math.max(1, plays.length))];
            const r = p === undefined ? null : step(game, s, p.action);
            if (r?.ok === true) s = r.state;
            if (encOf(s) === null) break;
          }
          while (encOf(s)?.pending != null) {
            const l = legalActions(game, s)[0]!;
            const r = step(game, s, l.action);
            if (!r.ok) break;
            s = r.state;
          }
          if (encOf(s) === null) break;
          const payload = someEnd(s, roll);
          const kept = JSON.stringify(s);
          const a = turnAhead(game, s, payload)!;
          expect(a, `${key} ${n} turn ${turn} endTurn:${payload}`).not.toBeNull();
          expect(JSON.stringify(s)).toBe(kept);
          const d = done(s, payload);
          if (hold(`${key} ${n} turn ${turn} endTurn:${payload}`, a, d)) sure++;
          turns++;
          if (payload.endsWith(":hb")) highballs++;
          if (Object.values(a.foes).some((f) => f.falls !== null)) felled++;
          s = d.state;
        }
      }
    // Enough turns of each kind were met for the test to say something, and most of what is said is certain.
    expect(turns).toBeGreaterThan(2000);
    expect(highballs).toBeGreaterThan(200);
    expect(felled).toBeGreaterThan(80);
    expect(sure / turns).toBeGreaterThan(0.9);
  }, 120_000);
});
