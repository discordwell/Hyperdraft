// What the page says an end of the turn will do, against what the engine then does (mechanics/train/forecast.ts
// `turnAhead`; the owner, 2026-12-18: the preview is exactly the fight). Many turns of every fight are laid out at
// random, on decks and fittings drawn from the whole pool, with the lever at each of its notches, the sight moved and
// cards played, and every number of the reading is held to core's own step of the same end on the real fight, whose draw
// pile and seed the reading never saw. Then each promise by itself, stated and played.

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { CARD_KEYS, CINDER, FIGHT_KEYS, FITTING_KEYS, STARTER, card, fight, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { startState } from "../content/starts.ts";
import type { PlayNow, TurnAhead } from "../mechanics/train/forecast.ts";
import { aimAhead, playAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import type { AshState } from "../mechanics/types.ts";
import { ASH, TRAIN } from "../mechanics/types.ts";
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

/** The carriages an end of the turn burned up, in order, with the foes that fell as each went, and each foe's health once the last had. */
function burnsOf(before: GameState, events: readonly LogEntry[]) {
  const hp = new Map(encOf(before)!.enemies.filter((e) => e.hp > 0).map((e) => [e.uid as number, e.hp]));
  const gone: { card: number; flatcar: number; fells: number[] }[] = [];
  let burning: (typeof gone)[number] | null = null;
  let depth = 0;
  for (const x of events.filter((b) => "block" in b && b.block === "endTurn").flatMap((b) => flat([b]))) {
    if (x.e === "mech" && x.by === TRAIN) {
      depth += x.ev === "firing" ? 1 : x.ev === "fire" ? -1 : 0;
      if (x.ev === "burnUp") gone.push((burning = { card: x.about!.card as number, flatcar: x.about!.block! + 1, fells: [] }));
      else if (depth === 0 && x.ev === "burned") break;
    }
    if (x.e === "hp" && x.unit.unit === "enemy") hp.set(x.unit.uid as number, Math.max(0, x.after));
    if (x.e === "defeated") {
      hp.set(x.enemy as number, 0);
      burning?.fells.push(x.enemy as number);
    }
  }
  return { gone, hp };
}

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
  return { events: r.events, state: r.state, hp, felled, came, daisy, heat: trainOf(r.state)?.heat ?? null, drag: trainOf(r.state)?.drag ?? null, cinders: after === null ? null : billed(r.state) - billed(before), won: end >= 0 && r.state.screen.screen !== "over" };
}

/** Holds a reading to what was done; returns whether every number of it was sure. */
function hold(where: string, a: TurnAhead, d: ReturnType<typeof done>): boolean {
  let sure = a.daisy.sure && a.heat.sure;
  for (const [uid, f] of Object.entries(a.foes)) {
    const hp = d.hp.get(Number(uid));
    if (hp === undefined) {
      // The card played first felled it.
      expect(f, `${where}: foe ${uid}`).toEqual({ n: 0, sure: true, falls: "before" });
      continue;
    }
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

/** Holds what a reading says of the fires to this end and, the fight still on, to the next one with nothing done in it. Returns how many carriages it saw burn up as the next turn ended. */
function holdFire(where: string, a: TurnAhead, before: GameState, d: ReturnType<typeof done>): number {
  const at = (when: "this" | "next") => (a.fire?.gone ?? []).filter((g) => g.at === when);
  expect(burnsOf(before, d.events).gone, `${where}: burns up`).toEqual(at("this").map(({ card: c, flatcar, fells }) => ({ card: c, flatcar, fells })));
  if (encOf(d.state) === null || encOf(d.state)!.pending !== null) return 0;
  const r = step(game, d.state, { t: "endTurn", payload: "" });
  if (!r.ok) throw new Error(`${where}: the engine refuses the plain end after it`);
  // The Boiler can fell Daisy before the fires count.
  if (r.state.screen.screen === "over" && !r.events.some((b) => b.block === "enemyTurn")) return 0;
  const { gone, hp } = burnsOf(d.state, r.events);
  if (!a.daisy.unseen) expect(gone.map((g) => [g.card, g.flatcar]), `${where}: burns up a turn later`).toEqual(at("next").map((g) => [g.card, g.flatcar]));
  if (at("next").every((g) => g.sure)) for (const g of at("next")) expect(gone.find((o) => o.card === g.card)?.fells.filter((uid) => a.fire!.foes![String(uid)]?.sure), `${where}: fells`).toEqual(g.fells);
  for (const [uid, f] of Object.entries(a.fire?.foes ?? {})) {
    const n = hp.get(Number(uid)) ?? 0;
    if (f.sure) expect(`${where}: foe ${uid} once they burn ${n}`).toBe(`${where}: foe ${uid} once they burn ${f.n}`);
    else expect(n, `${where}: foe ${uid} at most ${f.n} once they burn`).toBeLessThanOrEqual(f.n);
  }
  return gone.length;
}

/** Holds what a reading says a card does now to what playing it did. */
function holdNow(where: string, now: PlayNow, before: GameState, events: readonly LogEntry[]): void {
  const hp = new Map(encOf(before)!.enemies.map((e) => [String(e.uid), e.hp]));
  const left = new Map(hp);
  let block = encOf(before)!.player.block;
  for (const e of flat(events)) {
    if (e.e === "hp" && e.unit.unit === "enemy") left.set(String(e.unit.uid), Math.max(0, e.after));
    if (e.e === "block" && e.unit.unit === "player") block = e.after;
  }
  for (const [uid, n] of left) {
    const f = now.foes[uid];
    if (f === undefined) expect(n, `${where}: foe ${uid} is not hit`).toBe(hp.get(uid));
    else if (f.sure) expect([n, f.took], `${where}: foe ${uid}`).toEqual([f.n, hp.get(uid)! - n]);
  }
  if (now.block.sure) expect(block, `${where}: Block`).toBe(now.block.n);
}

/** A random end the train takes now: a few cards laid on free flatcars, and the lever at one of its notches. */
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
  const lever = ["", ":hb", ":wo", ":wo"][roll(4)]!;
  if (takes(`${payload}${lever}`)) payload = `${payload}${lever}`;
  return payload;
}

describe("what the page says an end of the turn will do", () => {
  it("is what the engine then does, on many turns of every fight", () => {
    let turns = 0;
    let sure = 0;
    let highballs = 0;
    let wide = 0;
    let felled = 0;
    let burned = 0;
    let aims = 0;
    let plays = 0;
    for (const key of FIGHT_KEYS)
      for (let n = 0; n < 40; n++) {
        const roll = roller(7919 * (n + 1) + 104729 * (FIGHT_KEYS.indexOf(key) + 1));
        const pool = Array.from({ length: 6 + roll(10) }, () => ({ card: card(CARD_KEYS[roll(CARD_KEYS.length)]!), tier: roll(2) }));
        const deck = [...STARTER.slice(roll(8)).map((k) => ({ card: card(k), tier: 0 })), ...pool];
        const relics = FITTING_KEYS.filter((k) => !k.startsWith("berth") && roll(3) === 0).map(fitting);
        let s = fightStart(game, { caseId: fight(key), deck, relics, hp: 80, maxHp: 80, flatcars: 3 + roll(6), seed: 1 + roll(100000) });
        for (let turn = 0; turn < 7 && encOf(s) !== null; turn++) {
          // A few plays first, as a player makes, so a turn is laid out on a hand part spent.
          let promised: { readonly said: TurnAhead; readonly by: string } | null = null;
          let payload: string | null = null;
          for (let k = roll(3); k > 0 && encOf(s)?.pending === null; k--) {
            const all = legalActions(game, s).filter((l) => l.action.t === "play");
            const p = all[roll(Math.max(1, all.length))];
            if (p === undefined) break;
            // What the card held there says of the play and of the end after it.
            const said = playAhead(game, s, p.key, "");
            const r = step(game, s, p.action);
            if (!r.ok) break;
            if (said !== null) {
              holdNow(`${key} ${n} turn ${turn} ${p.key}`, said.now, s, r.events);
              plays++;
            }
            s = r.state;
            if (encOf(s) === null) break;
            if (said !== null && k === 1 && roll(3) === 0) {
              promised = { said, by: p.key };
              payload = "";
            }
          }
          while (encOf(s)?.pending != null) {
            const l = legalActions(game, s)[0]!;
            const r = step(game, s, l.action);
            if (!r.ok) break;
            s = r.state;
          }
          if (encOf(s) === null) break;
          payload ??= someEnd(s, roll);
          if (promised === null && roll(3) === 0) {
            const foes = encOf(s)!.enemies.filter((e) => e.hp > 0);
            const foe = foes[roll(foes.length)]!.uid as number;
            const said = aimAhead(game, s, foe, payload);
            const r = step(game, s, { t: "mech", id: TRAIN, payload: `aim:${foe}` });
            expect(said === null).toBe(!r.ok);
            if (r.ok) {
              promised = { said: said!, by: `aim:${foe}` };
              s = r.state;
              aims++;
            }
          }
          const kept = JSON.stringify(s);
          const a = promised?.said ?? turnAhead(game, s, payload)!;
          const where = `${key} ${n} turn ${turn} ${promised === null ? "" : `${promised.by} `}endTurn:${payload}`;
          expect(a, where).not.toBeNull();
          expect(JSON.stringify(s)).toBe(kept);
          const d = done(s, payload);
          if (hold(where, a, d)) sure++;
          burned += holdFire(where, a, s, d);
          turns++;
          if (payload.endsWith(":hb")) highballs++;
          if (payload.endsWith(":wo")) wide++;
          if (Object.values(a.foes).some((f) => f.falls !== null)) felled++;
          s = d.state;
        }
      }
    // Enough turns of each kind were met for the test to say something, and most of what is said is certain.
    expect(turns).toBeGreaterThan(2000);
    expect(highballs).toBeGreaterThan(200);
    expect(wide).toBeGreaterThan(200);
    expect(burned).toBeGreaterThan(500);
    expect(aims).toBeGreaterThan(200);
    expect(plays).toBeGreaterThan(500);
    expect(felled).toBeGreaterThan(50);
    expect(sure / turns).toBeGreaterThan(0.9);
  }, 120_000);
});

// ---- each promise by itself, stated and played ---------------------------------------------------------------------

const uids = (s: GameState): number[] => encOf(s)!.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number);
const healthOf = (s: GameState, foe: number): number => encOf(s)!.enemies.find((e) => (e.uid as number) === foe)?.hp ?? 0;
const handOf = (s: GameState): number[] => encOf(s)!.piles.hand.map((h) => h.uid as number);
const keyOf = (s: GameState, uid: number): string => (Object.values(s.run.deck).find((c) => (c.uid as number) === uid)!.card as string);
const carsOf = (s: GameState): number[] => Object.values(trainOf(s)!.cars);

/** Plays an end of the turn, and holds what was said of it to what it did, and of the turn after to a plain end after it. */
function keeps(said: TurnAhead, s: GameState, payload: string): GameState {
  const d = done(s, payload);
  hold(`endTurn:${payload}`, said, d);
  holdFire(`endTurn:${payload}`, said, s, d);
  return d.state;
}

function takes(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  const r = l === null ? null : step(game, s, l.action);
  if (r === null || !r.ok) throw new Error(`${key} is refused`);
  return r.state;
}

describe("what the page promises, played", () => {
  // The Slag Run: a Cowhand, a Buckshot, a Powder Car already alight and a Kerosene, against two foes that set carriages alight.
  const slag = () => startState(game, "slag", 1);

  it("Wide open: every carriage activates twice, and all of them are gone as your next turn ends, with what that leaves each foe", () => {
    const s = slag();
    const [first, second] = uids(s) as [number, number];
    const said = turnAhead(game, s, ":wo")!;
    const cars = carsOf(s);
    expect(said.cars.filter((w) => w.when === "highball" && w.alight).map((w) => w.card)).toEqual(cars);
    expect(said.fire!.gone.map((g) => [g.at, g.card, g.sure])).toEqual(cars.map((c) => ["next", c, true]));
    // Not one of them is gone by the player's next choice, so the turn's own numbers hold no burn.
    expect(said.cars.some((w) => w.when === "burnUp")).toBe(false);
    const next = keeps(said, s, ":wo");
    expect(healthOf(next, first)).toBe(said.foes[String(first)]!.n);
    expect(carsOf(next)).toEqual(cars);
    const after = done(next, "").state;
    expect(carsOf(after)).toEqual([]);
    expect(said.fire!.foes![String(first)]).toEqual({ n: 0, sure: true, falls: true });
    expect(uids(after)).toEqual([second]);
    expect(healthOf(after, second)).toBe(said.fire!.foes![String(second)]!.n);
  });

  it("a burn-up: the carriages that go, the foe one of them fells before it can act, and what is left of the other", () => {
    const s = done(slag(), ":wo").state;
    const [first, second] = uids(s) as [number, number];
    const said = turnAhead(game, s, "")!;
    expect(said.fire!.gone.map((g) => [g.at, g.card])).toEqual(carsOf(s).map((c) => ["this", c]));
    expect(said.fire!.gone.filter((g) => g.fells.includes(first)).map((g) => keyOf(s, g.card))).toEqual(["powder_car"]);
    expect(said.fire!.foes).toBeNull();
    // Each deals every foe its own burn, and the Powder Car its blast besides.
    expect(said.cars.filter((w) => w.when === "burnUp").map((w) => w.deals.filter((d) => d.foe === second).length)).toEqual([1, 1, 2, 1]);
    expect(said.foes[String(first)]).toEqual({ n: 0, sure: true, falls: "before" });
    expect(said.acts.map((x) => x.foe)).toEqual([second]);
    // The two Cinders the highball threw burn in the hand after them.
    expect(said.burned).toBe(2);
    const after = keeps(said, s, "");
    expect(healthOf(after, second)).toBe(said.foes[String(second)]!.n);
    expect(after.run.hp).toBe(s.run.hp - said.daisy.hits - said.daisy.cinders);
    expect(said.daisy.cinders).toBeGreaterThan(0);
  });

  it("a carriage a foe sets alight: which one, and that it is gone as your next turn ends", () => {
    const s = slag();
    const said = turnAhead(game, s, "")!;
    const lit = said.acts.flatMap((x) => (x.lights === null ? [] : [x.lights]));
    expect(lit.map((f) => keyOf(s, trainOf(s)!.cars[String(f)]!)).sort()).toEqual(["buckshot", "cowhand"]);
    // The Powder Car was alight before.
    expect(said.fire!.gone.map((g) => [g.at, keyOf(s, g.card)])).toEqual([["next", "cowhand"], ["next", "buckshot"], ["next", "powder_car"]]);
    const next = keeps(said, s, "");
    expect(Object.keys(trainOf(next)!.alight).length).toBe(3);
    expect(carsOf(done(next, "").state).map((c) => keyOf(s, c))).toEqual(["kerosene"]);
  });

  it("cows: aboard which carriage, and into the cab with none left, for the next one laid", () => {
    const s = done(slag(), ":wo").state;
    const cars = carsOf(s);
    const aboard = trainOf(s)!.cows[String(cars[0]!)]!;
    const said = turnAhead(game, s, "")!;
    expect(said.cows.map((c) => [c.when, c.card, c.n])).toEqual([...cars.slice(1), null].map((c) => ["burnUp", c, aboard]));
    const next = keeps(said, s, "");
    expect(trainOf(next)!.cab).toBe(aboard);
    const laid = handOf(next).find((u) => keyOf(next, u) !== "cinder")!;
    const lay = turnAhead(game, next, `${laid}@1`)!;
    expect(lay.cows[0]).toEqual({ when: "laid", card: laid, flatcar: 1, n: aboard });
    expect(trainOf(keeps(lay, next, `${laid}@1`))!.cows[String(laid)]).toBeGreaterThanOrEqual(aboard);
  });

  it("a moved sight: the pass's hits on the foe in it, and the other foe not hit", () => {
    const s = slag();
    const [first, second] = uids(s) as [number, number];
    const as = turnAhead(game, s, "")!;
    const moved = aimAhead(game, s, second, "")!;
    expect(as.foes[String(second)]!.n).toBe(healthOf(s, second));
    expect(moved.foes[String(first)]!.n).toBe(healthOf(s, first));
    expect(healthOf(s, second) - moved.foes[String(second)]!.n).toBe(healthOf(s, first) - as.foes[String(first)]!.n);
    keeps(moved, takes(s, `mech:train:aim:${second}`), "");
  });

  it("a Model in the way: the train's hits land on it and the sight can't reach past it, but a card can", () => {
    let s = fightStart(game, { caseId: fight("a2_town"), deck: [...Array(6).fill("headbutt"), ...Array(4).fill("brace")].map((k: "headbutt" | "brace") => ({ card: card(k), tier: 0 })), hp: 80, maxHp: 80, flatcars: 3, seed: 5 });
    const [town] = uids(s) as [number];
    for (let n = 0; n < 4 && uids(s).length < 2; n++) s = keeps(turnAhead(game, s, "")!, s, "");
    const model = uids(s).find((u) => u !== town)!;
    const butt = handOf(s).find((u) => keyOf(s, u) === "headbutt")!;
    const said = turnAhead(game, s, `${butt}@1:hb`)!;
    expect(said.cars.length).toBeGreaterThanOrEqual(3);
    expect(said.cars.flatMap((w) => w.deals.map((d) => d.foe)).includes(town)).toBe(false);
    // The Town pays for the model it builds as the turn ends, and its plate says what that leaves it.
    expect(said.arrives).toHaveLength(1);
    expect(said.foes[String(town)]!.n).toBe(healthOf(s, town) - said.arrives[0]!.hp);
    expect(said.foes[String(model)]!.n).toBeLessThan(healthOf(s, model));
    expect(aimAhead(game, s, town, "")).toBeNull();
    const held = playAhead(game, s, `play:${butt}:e${town}`, "")!;
    expect(held.now.foes[String(town)]!.n).toBe(healthOf(s, town) - held.now.foes[String(town)]!.took);
    keeps(said, s, `${butt}@1:hb`);
    const played = takes(s, `play:${butt}:e${town}`);
    expect(healthOf(played, town)).toBe(held.now.foes[String(town)]!.n);
    expect(healthOf(played, model)).toBe(healthOf(s, model));
    keeps(held, played, "");
  });

  it("a card held over a foe, or over a carriage: what it takes now, and the end of the turn after it", () => {
    const s = slag();
    const [first] = uids(s) as [number];
    const hammer = handOf(s).find((u) => keyOf(s, u) === "trip_hammer")!;
    const said = playAhead(game, s, `play:${hammer}:e${first}`, "")!;
    const after = takes(s, `play:${hammer}:e${first}`);
    expect(said.now.foes[String(first)]).toEqual({ took: healthOf(s, first) - healthOf(after, first), n: healthOf(after, first), sure: true });
    expect(said.foes[String(first)]!.n).toBe(turnAhead(game, s, "")!.foes[String(first)]!.n - said.now.foes[String(first)]!.took);
    keeps(said, after, "");
    const brace = handOf(s).find((u) => keyOf(s, u) === "brace")!;
    expect(playAhead(game, s, `play:${brace}`, "")!.now).toEqual({ foes: {}, block: { n: encOf(takes(s, `play:${brace}`))!.player.block, gained: encOf(takes(s, `play:${brace}`))!.player.block, sure: true } });
  });

  it("cards and energy a carriage gives as the turn ends: kept for the next turn, and there as it starts", () => {
    const s = fightStart(game, { caseId: fight("a2_gang"), deck: ["mail_car", "pressure_valve", ...Array(12).fill("brace")].map((k) => ({ card: card(k as "brace"), tier: 0 })), hp: 80, maxHp: 80, flatcars: 4, seed: 3 });
    // The two on top of the draw pile, so the first hand holds them.
    const mail = Object.values(s.run.deck).find((c) => (c.card as string) === "mail_car")!.uid as number;
    if (!handOf(s).includes(mail)) encOf(s)!.piles.hand[0] = { ...encOf(s)!.piles.hand[0]!, uid: mail as never };
    const said = turnAhead(game, s, `${mail}@1`)!;
    expect(said.next).toEqual({ draw: 1, energy: 0 });
    expect(said.cars[0]).toMatchObject({ when: "laid", card: mail, draws: 1 });
    const next = keeps(said, s, `${mail}@1`);
    const inPass = said.cars.filter((w) => w.when === "pass").reduce((n, w) => n + w.draws, 0);
    expect(handOf(next).length).toBe(5 + said.next.draw + inPass);
  });

  // Regression (2026-12-22): only the piles were looked in for a Cinder that may come up, so one laid on a carriage, sent to
  // the discard pile by a foe's hit and shuffled in by a long draw burned for 19 the page had said would not come.
  it("a pass that may draw a Cinder a foe has just knocked off the train is not said as sure", () => {
    let burned = 0;
    for (let n = 1; n <= 200; n++) {
      let s = fightStart(game, { caseId: fight("a2_committee"), deck: [{ card: card("ash_hopper"), tier: 1 }, { card: card("mail_car"), tier: 1 }, ...Array.from({ length: 10 }, () => ({ card: card("brace"), tier: 0 }))], hp: 80, maxHp: 80, flatcars: 6, seed: n });
      const first = handOf(s).find((u) => keyOf(s, u) === "brace")!;
      s = done(s, `${first}@4:hb`).state;
      const [cinder, mail, hopper] = ["cinder", "mail_car", "ash_hopper"].map((k) => handOf(s).find((u) => keyOf(s, u) === k));
      if (cinder === undefined || mail === undefined || hopper === undefined) continue;
      const payload = `${cinder}@1,${mail}@2,${hopper}@3`;
      const d = done(s, payload);
      if (hold(`seed ${n}`, turnAhead(game, s, payload)!, d) === false && flat(d.events).some((e) => e.e === "mech" && e.ev === "burned" && (e.about?.card as number) === cinder)) burned++;
    }
    expect(burned).toBeGreaterThan(0);
  });

  // Regression (2026-12-22): the pass was read on four draws, and in a draw pile of twenty all four often missed the one
  // Cinder that then came up, so 13 the Ash Hopper dealt was not in a number the page had said as sure.
  it("a pass that may draw the one Cinder of a big draw pile is not said as sure", () => {
    let burned = 0;
    for (let n = 1; n <= 120; n++) {
      const s = fightStart(game, { caseId: fight("a1_gate"), deck: [{ card: card("ash_hopper"), tier: 0 }, { card: CINDER, tier: 0 }, ...Array.from({ length: 22 }, () => ({ card: card("brace"), tier: 0 }))], hp: 80, maxHp: 80, flatcars: 6, seed: n });
      const hopper = handOf(s).find((u) => keyOf(s, u) === "ash_hopper");
      if (hopper === undefined || handOf(s).some((u) => keyOf(s, u) === CINDER)) continue;
      const payload = `${hopper}@1`;
      const d = done(s, payload);
      const sure = hold(`seed ${n}`, turnAhead(game, s, payload)!, d);
      if (flat(d.events).some((e) => e.e === "mech" && e.ev === "burned")) {
        expect(sure).toBe(false);
        burned++;
      }
    }
    expect(burned).toBeGreaterThan(0);
  });
});
