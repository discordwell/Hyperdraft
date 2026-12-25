// What the page says an end of the turn will do, against what the engine then does (mechanics/train/forecast.ts
// `turnAhead`; the owner, 2026-12-18: the preview is exactly the fight). Many turns of every fight are laid out at
// random, on decks and fittings drawn from the whole pool, with the lever at each of its notches, the sight moved and
// cards played, and every number of the reading is held to core's own step of the same end on the real fight, whose draw
// pile and seed the reading never saw. Then each promise by itself, stated and played.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, legalAction, legalActions, step, toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { CARD_KEYS, CINDER, FIGHT_KEYS, FITTING_KEYS, STARTER, card, fight, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { startState } from "../content/starts.ts";
import { panOf, takeCinder } from "../mechanics/ash/pan.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import { aimAhead, givenBy, playAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightStart, trainOf } from "../players/record.ts";
import { block, drag, hit, move, onCar } from "../content/foes/rows.ts";
import { done, encOf, endsAsSaid, flat, hold, holdFire, holdNow, keeps, playsAsSaid } from "./helpers-old/ahead.ts";
import { fightWith, gameWith, seen } from "./helpers-old/own-cards.ts";
import { gameOfFoes } from "./helpers-old/own-foes.ts";
import { act, edit } from "./helpers-old/train-fixture.ts";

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

/** The fight with every Cinder of the ash pan in the hand. */
const fromPan = (s: GameState): GameState => edit(s, (es) => {
  while (panOf(es) > 0) toHandOrDiscard(es, takeCinder(es));
}, game);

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
    let pulls = 0;
    let told = 0;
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
          const d = done(game, s, payload);
          if (hold(where, a, d)) sure++;
          // What a pull gives in all, on a few of them.
          if (n < 4 && promised === null) {
            for (const lever of [":hb", ":wo"]) {
              const pull = turnAhead(game, s, lever);
              if (pull === null) continue;
              const gives = givenBy(pull);
              const p = done(game, s, lever);
              for (const [k, by] of [["damage", p.damage], ["block", Math.max(0, p.by.block + p.met - encOf(s)!.player.block)]] as const) {
                if (gives[k].sure) expect(`${where}: ${lever} gives ${by} ${k}`).toBe(`${where}: ${lever} gives ${gives[k].n} ${k}`);
                else expect(by, `${where}: ${lever} gives ${k}, at least`).toBeGreaterThanOrEqual(gives[k].n);
              }
              pulls++;
              if (gives.damage.sure) told++;
            }
          }
          burned += holdFire(game, where, a, d);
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
    expect(pulls).toBeGreaterThan(100);
    expect(told / pulls).toBeGreaterThan(0.85);
  });
});

// ---- each promise by itself, stated and played ---------------------------------------------------------------------

const uids = (s: GameState): number[] => encOf(s)!.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number);
const healthOf = (s: GameState, foe: number): number => encOf(s)!.enemies.find((e) => (e.uid as number) === foe)?.hp ?? 0;
const handOf = (s: GameState): number[] => encOf(s)!.piles.hand.map((h) => h.uid as number);
const keyOf = (s: GameState, uid: number): string => (Object.values(s.run.deck).find((c) => (c.uid as number) === uid)!.card as string);
const carsOf = (s: GameState): number[] => Object.values(trainOf(s)!.cars);

/** The fight with its draw pile in an order nobody has seen, turned by so many cards. */
const unseen = (g: Game, s: GameState, turn: number): GameState =>
  edit(s, ({ enc: { piles } }) => {
    const n = turn % piles.window.length;
    piles.unseen = [...piles.window.slice(n), ...piles.window.slice(0, n)];
    piles.window = [];
  }, g);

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
    const next = keeps(game, said, s, ":wo");
    expect(healthOf(next, first)).toBe(said.foes[String(first)]!.n);
    expect(carsOf(next)).toEqual(cars);
    const after = done(game, next, "").state;
    expect(carsOf(after)).toEqual([]);
    expect(said.fire!.foes![String(first)]).toEqual({ n: 0, sure: true, falls: true });
    expect(uids(after)).toEqual([second]);
    expect(healthOf(after, second)).toBe(said.fire!.foes![String(second)]!.n);
  });

  it("a burn-up: the carriages that go, the foe one of them fells before it can act, and what is left of the other", () => {
    // The first with health enough that the burns ahead of the Powder Car's do not fell it.
    const s = edit(fromPan(done(game, slag(), ":wo").state), (es) => void (es.enc.enemies[0]!.hp = 20), game);
    const [first, second] = uids(s) as [number, number];
    const said = turnAhead(game, s, "")!;
    expect(said.fire!.gone.map((g) => [g.at, g.card])).toEqual(carsOf(s).map((c) => ["this", c]));
    expect(said.fire!.gone.filter((g) => g.fells.includes(first)).map((g) => keyOf(s, g.card))).toEqual(["powder_car"]);
    expect(said.fire!.foes).toBeNull();
    // Every one of their cards is in the next hand, and the page is told of them all.
    expect([said.next.back, said.fire!.gone.map((g) => g.back)]).toEqual([4, [true, true, true, true]]);
    // Each deals every foe its own burn, and the Powder Car its blast besides.
    expect(said.cars.filter((w) => w.when === "burnUp").map((w) => w.deals.filter((d) => d.foe === second).length)).toEqual([1, 1, 2, 1]);
    expect(said.foes[String(first)]).toEqual({ n: 0, sure: true, falls: "before" });
    expect(said.acts.map((x) => x.foe)).toEqual([second]);
    // Four Cinders in the hand burn after them, one for each carriage of the Wide open.
    expect(said.burned).toBe(4);
    const after = keeps(game, said, s, "");
    expect(handOf(after).slice(0, 4)).toEqual(carsOf(s));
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
    const next = keeps(game, said, s, "");
    expect(Object.keys(trainOf(next)!.alight).length).toBe(3);
    expect(carsOf(done(game, next, "").state).map((c) => keyOf(s, c))).toEqual(["kerosene"]);
  });

  // Regression (a player's look at the two ladles, 2026-12-24): with one carriage alight and one not, the fires' number
  // stopped before the pass the plate's own number counts, said 2, and the foe was marked to fall a turn later.
  it("beside a carriage that does not burn: the number the foe's plate shows a turn later", () => {
    const own = gameWith({});
    const { s, cars } = fightWith(own, { hand: [], cars: ["brace", "headbutt"] });
    const lit = edit(s, (_es, t) => void (t.alight = { [String(cars[0])]: 2 }), own);
    const foe = String(uids(lit)[0]);
    const { said, state } = endsAsSaid(own, lit);
    const plate = turnAhead(own, state, "")!.foes[foe]!;
    expect(plate.sure).toBe(true);
    expect(plate.n).toBeLessThan(said.foes[foe]!.n);
    expect(said.fire!.foes![foe]).toEqual({ n: plate.n, sure: true, falls: plate.falls !== null });
  });

  it("cows: aboard which carriage, and into the cab with none left, for the next one laid", () => {
    const s = done(game, slag(), ":wo").state;
    const cars = carsOf(s);
    const [aboard, more] = cars.map((c) => trainOf(s)!.cows[String(c)] ?? 0) as [number, number];
    const said = turnAhead(game, s, "")!;
    expect(said.cows.map((c) => [c.when, c.card, c.n])).toEqual([...cars.slice(1), null].map((c, i) => ["burnUp", c, aboard + (i === 0 ? 0 : more)]));
    const burnt = keeps(game, said, s, "");
    expect(trainOf(burnt)!.cab).toBe(aboard + more);
    // A foe the next card does not fell, so the fight goes on.
    const next = edit(burnt, (es) => void es.enc.enemies.forEach((e) => (e.hp = 60)), game);
    const laid = handOf(next).find((u) => keyOf(next, u) !== "cinder")!;
    const lay = turnAhead(game, next, `${laid}@1`)!;
    expect(lay.cows[0]).toEqual({ when: "laid", card: laid, flatcar: 1, n: aboard + more });
    expect(trainOf(keeps(game, lay, next, `${laid}@1`))!.cows[String(laid)]).toBeGreaterThanOrEqual(aboard + more);
  });

  it("a moved sight: the pass's hits on the foe in it, and the other foe not hit", () => {
    const s = slag();
    const [first, second] = uids(s) as [number, number];
    const as = turnAhead(game, s, "")!;
    const moved = aimAhead(game, s, second, "")!;
    expect(as.foes[String(second)]!.n).toBe(healthOf(s, second));
    expect(moved.foes[String(first)]!.n).toBe(healthOf(s, first));
    expect(healthOf(s, second) - moved.foes[String(second)]!.n).toBe(healthOf(s, first) - as.foes[String(first)]!.n);
    keeps(game, moved, takes(s, `mech:train:aim:${second}`), "");
  });

  // Regression (a player's run on Hard, 2026-12-23): the first Brand Hand's hit blew up the Powder Car he stood on, and the
  // second, felled by it before his own move, was said to act first.
  it("a foe felled in the foes' turn before its own move is said to fall before it can act", () => {
    let s = fightStart(game, { caseId: fight("a1_irons"), difficulty: "hard", deck: Array.from({ length: 10 }, () => ({ card: card("powder_car"), tier: 0 })), hp: 80, maxHp: 80, flatcars: 3, seed: 5 });
    const [first, second] = handOf(s);
    const lay = `${first}@1,${second}@2`;
    s = cloneState(keeps(game, turnAhead(game, s, lay)!, s, lay));
    const [front, rear] = uids(s) as [number, number];
    encOf(s)!.enemies[1]!.hp = 10;
    const said = turnAhead(game, s, "")!;
    expect([said.foes[String(front)]!.falls, said.foes[String(rear)]!.falls]).toEqual([null, "before"]);
    keeps(game, said, s, "");
  });

  // Regression (a player's run on Hard, 2026-12-23): the Union was about to fall in the pass its own Drag thinned, and its
  // sign said that the Drag had no carriage to hold, with three of them coupled.
  it("the carriage a foe's Drag holds, in the pass that fells that foe too", () => {
    const own = gameOfFoes({ picket: { name: "Picket", role: "regular", hp: 4, data: { at: "ahead" }, cycle: [move("Line", null, [drag(1)])] } });
    const { said } = endsAsSaid(own, fightWith(own, { foes: "second", hand: [], cars: ["headbutt", "headbutt", "headbutt"] }).s);
    expect([said.won, said.cars.map((c) => c.flatcar), said.sitsOut]).toEqual([true, [1, 2], [3]]);
  });

  // Regression (a player's run, 2026-12-23): the Town's move said "a model with 11 health", what the next pass would leave of the 35 it came with.
  it("a Model the Town builds: the health it comes with, and what the next pass leaves of it", () => {
    const s = fightStart(game, { caseId: fight("a2_town"), deck: Array(8).fill({ card: card("headbutt"), tier: 0 }), hp: 80, maxHp: 80, flatcars: 3, seed: 5 });
    // The one behind is the Town's to hit.
    const [butt, behind] = handOf(s) as [number, number];
    const end = `${butt}@1,${behind}@2:hb`;
    const [model] = turnAhead(game, s, end)!.arrives;
    const after = uids(takes(s, `endTurn:${end}`));
    const came = (takes(s, `endTurn:${end}`).screen as { enc: { enemies: readonly { uid: number; hp: number; maxHp: number }[] } }).enc.enemies.find((e) => e.uid === model!.foe)!;
    expect(after).toContain(model!.foe);
    expect([came.maxHp, came.hp]).toEqual([model!.came, model!.hp]);
    expect(model!.hp).toBeLessThan(model!.came);
  });

  it("a Model in the way: the train's hits land on it and the sight can't reach past it, but a card can", () => {
    let s = fightStart(game, { caseId: fight("a2_town"), deck: [...Array(6).fill("headbutt"), ...Array(4).fill("brace")].map((k: "headbutt" | "brace") => ({ card: card(k), tier: 0 })), hp: 80, maxHp: 80, flatcars: 3, seed: 5 });
    const [town] = uids(s) as [number];
    for (let n = 0; n < 4 && uids(s).length < 2; n++) s = keeps(game, turnAhead(game, s, "")!, s, "");
    const model = uids(s).find((u) => u !== town)!;
    const butt = handOf(s).find((u) => keyOf(s, u) === "headbutt")!;
    const brace = handOf(s).find((u) => keyOf(s, u) === "brace")!;
    const said = turnAhead(game, s, `${butt}@1,${brace}@2:hb`)!;
    expect(said.cars.filter((w) => w.deals.length > 0).length).toBeGreaterThanOrEqual(3);
    expect(said.cars.flatMap((w) => w.deals.map((d) => d.foe)).includes(town)).toBe(false);
    // The Town pays for the model it builds as the turn ends, and to mend the one that was hit, and its plate says what that leaves it.
    expect(said.arrives).toHaveLength(1);
    expect(said.foes[String(town)]!.n).toBeLessThan(healthOf(s, town) - said.arrives[0]!.hp);
    expect(said.foes[String(model)]!.n).toBeLessThan(healthOf(s, model));
    expect(aimAhead(game, s, town, "")).toBeNull();
    const held = playAhead(game, s, `play:${butt}:e${town}`, "")!;
    expect(held.now.foes[String(town)]!.n).toBe(healthOf(s, town) - held.now.foes[String(town)]!.took);
    keeps(game, said, s, `${butt}@1,${brace}@2:hb`);
    const played = takes(s, `play:${butt}:e${town}`);
    expect(healthOf(played, town)).toBe(held.now.foes[String(town)]!.n);
    expect(healthOf(played, model)).toBe(healthOf(s, model));
    keeps(game, held, played, "");
  });

  it("a card held over a foe, or over a carriage: what it takes now, and the end of the turn after it", () => {
    const s = slag();
    const [first] = uids(s) as [number];
    const hammer = handOf(s).find((u) => keyOf(s, u) === "trip_hammer")!;
    const said = playAhead(game, s, `play:${hammer}:e${first}`, "")!;
    const after = takes(s, `play:${hammer}:e${first}`);
    expect(said.now.foes[String(first)]).toEqual({ took: healthOf(s, first) - healthOf(after, first), n: healthOf(after, first), sure: true });
    expect(said.foes[String(first)]!.n).toBe(turnAhead(game, s, "")!.foes[String(first)]!.n - said.now.foes[String(first)]!.took);
    keeps(game, said, after, "");
    const brace = handOf(s).find((u) => keyOf(s, u) === "brace")!;
    expect(playAhead(game, s, `play:${brace}`, "")!.now).toEqual({ foes: {}, block: { n: encOf(takes(s, `play:${brace}`))!.player.block, gained: encOf(takes(s, `play:${brace}`))!.player.block, sure: true } });
  });

  it("cards and energy a carriage gives as the turn ends: kept for the next turn, and there as it starts", () => {
    const s = fightStart(game, { caseId: fight("a2_gang"), deck: ["mail_car", "pressure_valve", ...Array(12).fill("brace")].map((k) => ({ card: card(k as "brace"), tier: 0 })), hp: 80, maxHp: 80, flatcars: 4, seed: 3 });
    // The two on top of the draw pile, so the first hand holds them.
    const mail = Object.values(s.run.deck).find((c) => (c.card as string) === "mail_car")!.uid as number;
    if (!handOf(s).includes(mail)) encOf(s)!.piles.hand[0] = { ...encOf(s)!.piles.hand[0]!, uid: mail as never };
    const said = turnAhead(game, s, `${mail}@1`)!;
    expect(said.next).toEqual({ draw: 1, energy: 0, block: 0, back: 0, drawn: null });
    expect(said.cars[0]).toMatchObject({ when: "laid", card: mail, draws: 1 });
    const next = keeps(game, said, s, `${mail}@1`);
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
      s = fromPan(done(game, s, `${first}@4:hb`).state);
      const [cinder, mail, hopper] = ["cinder", "mail_car", "ash_hopper"].map((k) => handOf(s).find((u) => keyOf(s, u) === k));
      if (cinder === undefined || mail === undefined || hopper === undefined) continue;
      // The Chair strikes the third carriage on the second turn.
      const payload = `${mail}@1,${hopper}@2,${cinder}@3`;
      const d = done(game, s, payload);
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
      const d = done(game, s, payload);
      const sure = hold(`seed ${n}`, turnAhead(game, s, payload)!, d);
      if (flat(d.events).some((e) => e.e === "mech" && e.ev === "burned")) {
        expect(sure).toBe(false);
        burned++;
      }
    }
    expect(burned).toBeGreaterThan(0);
  });

  // Regression (random trains, 2026-12-24): where every draw played brought up a Cinder, what a carriage hits for the Cinders
  // that burned was said as sure, and the card that came up was none.
  it("a card played that draws says nothing as sure of what turns on the Cinders it may bring up", () => {
    const own = gameWith({ headbutt: { cost: 0, played: [{ do: "draw", n: 1 }] }, bellows: { coupled: [{ do: "hit", n: 7, per: "burnedFight" }] } });
    for (let n = 1; n <= 20; n++) {
      const { s: dealt, hand } = fightWith(own, { hand: ["headbutt"], cars: ["bellows"], draw: [...Array.from({ length: 9 }, () => "cinder" as const), "brace"], seed: n });
      const s = unseen(own, dealt, n);
      const said = playAhead(own, s, `play:${hand[0]}`, "")!;
      expect(Object.values(said.foes).map((f) => f.sure), `seed ${n}`).toContain(false);
      playsAsSaid(own, s, `play:${hand[0]}`);
    }
  });

  // Regression (random trains, 2026-12-22): the card a carriage couples from the next hand was read on five draws, and where
  // none of them brought the one card that costs her health, a number that card then changed was said as sure.
  it("a pass that couples a card of a hand nobody has seen says what it does of no foe and nobody as sure", () => {
    const own = gameWith({ bellows: { coupled: [{ do: "couple", from: "hand", n: 1 }] }, powder_car: { coupled: [{ do: "loseHealth", n: 2 }] } });
    for (let n = 1; n <= 30; n++) {
      const s = unseen(own, fightWith(own, { hand: [], cars: ["bellows"], draw: ["powder_car", "brace", "brace", "brace"], seed: n }).s, n);
      const { said } = endsAsSaid(own, s);
      expect([said.daisy.sure, said.fromPile]).toEqual([false, [2]]);
    }
  });

  // Regression (the turns above, 2026-12-24): a carriage's hit lifted the smoke, and an Armour Plate behind it counted the move
  // nobody had seen: the page had said 2 Block as sure, and it was 5.
  it("a carriage that counts what a foe goes for, once a hit has lifted the smoke, gives at least what is said", () => {
    const own = gameWith({ headbutt: { coupled: [{ do: "hit", n: 4 }] }, armour_plate: { coupled: [{ do: "block", n: 3, per: "named", plus: 2 }] } }, {}, gameOfFoes({ rider: { name: "Rider", role: "regular", hp: 40, data: { at: "alongside", smoke: true }, cycle: [move("Reach", null, [onCar(1, "car:rear")])] } }));
    const { s } = fightWith(own, { foes: "second", hand: [], cars: ["headbutt", "armour_plate"] });
    const { said } = endsAsSaid(own, s, ":hb");
    expect([givenBy(said).block, done(own, s, ":hb").by.block]).toEqual([{ n: 0, sure: false }, 5]);
  });

  // Regression (the turns above, 2026-12-22): with Fourth Stomach on and a card nobody knows coupling, she was said to have
  // 7 at most, fell to 0 and stood up again with 25.
  it("a pass that may take her last health and stand her up again leaves her no more than is said", () => {
    const own = gameWith({}, {}, gameOfFoes({ rider: { name: "Rider", role: "regular", hp: 40, data: { at: "alongside", smoke: true }, cycle: [move("Shoot", null, [hit(9)])] } }));
    const { s } = fightWith(own, { foes: "second", hand: [], fittings: ["fourth_stomach"] });
    const hurt = edit(s, (es) => void (es.run.hp = 3), own);
    const { said, state } = endsAsSaid(own, hurt);
    expect([said.daisy.sure, state.run.hp]).toEqual([false, 25]);
    expect(said.daisy.n).toBeGreaterThanOrEqual(25);
  });

  // Regression (random trains, 2026-12-22): a carriage that burned a Cinder as it was destroyed was taken for the hand's own
  // burning, which comes after the fires, so the carriages that burned up after it were not told.
  it("a carriage that burns a Cinder as it burns up leaves the others still to burn", () => {
    const own = gameWith({ bellows: { coupled: [{ do: "on", hears: "lost", then: [{ do: "burn", n: 1, each: [{ do: "block", n: 1 }] }] }] } });
    const { s, cars } = fightWith(own, { hand: ["cinder", "cinder"], cars: ["bellows", "brace"] });
    const lit = edit(s, (_es, t) => void (t.alight = { [String(cars[0])]: 2, [String(cars[1])]: 2 }), own);
    const { said, state } = endsAsSaid(own, lit);
    expect(said.fire!.gone.map((g) => [g.at, g.card])).toEqual(cars.map((c) => ["next", c]));
    // Each deals the foe its burn, the second one's too.
    expect(said.fire!.foes![String(uids(state)[0])]!.n).toBe(healthOf(done(own, state, "").state, uids(state)[0]!));
  });

  // Regression (random trains, 2026-12-23): what couples the hand as the next turn ends couples cards nobody knows yet, and one
  // that puts every fire out left the carriages the page had called sure to burn up.
  it("a card nobody knows, coupled as the next turn ends, leaves no fire of that end sure", () => {
    const own = gameWith({ bellows: { coupled: [{ do: "putOut" }] } }, { cab_lantern: [{ do: "on", hears: "turnEnd", then: [{ do: "couple", from: "hand", n: "all" }] }] });
    const { s, cars } = fightWith(own, { hand: [], cars: ["brace"], draw: ["bellows"], fittings: ["cab_lantern"] });
    const lit = edit(s, (_es, t) => void (t.alight = { [String(cars[0])]: 2 }), own);
    const foe = String(uids(lit)[0]);
    const said = turnAhead(own, lit, "")!;
    expect(said.fire!.gone.map((g) => [g.at, g.card, g.sure])).toEqual([["next", cars[0], false]]);
    expect(said.fire!.foes![foe]).toMatchObject({ sure: false, falls: false });
    const next = keeps(own, said, lit, "");
    const after = done(own, next, "").state;
    expect(carsOf(after)).toContain(cars[0]);
    expect(healthOf(after, Number(foe))).toBeLessThanOrEqual(said.fire!.foes![foe]!.n);
  });

  // Regression (random trains, 2026-12-22): a copy of the fight read ahead kept Daisy standing at a million health and more,
  // and a carriage that hits for a share of her health felled every foe on it: in the fires' reading, and over the foes' heads.
  it("a carriage that hits for half her health hits for half of what she has, on every copy read ahead", () => {
    const own = gameWith({ headbutt: { coupled: [{ do: "hit", n: 0, equal: { of: "health", bps: 5000 } }, { do: "on", hears: "lost", who: "self", then: [{ do: "hit", n: 0, equal: { of: "health", bps: 5000 } }] }] } });
    const { s: dealt, hand, cars } = fightWith(own, { hand: ["headbutt"], cars: ["headbutt"], energy: 3 });
    const s = edit(dealt, (es, t) => {
      es.run.hp = 20;
      es.enc.enemies[0]!.hp = es.enc.enemies[0]!.maxHp = 300;
      t.alight = { [String(cars[0])]: 2 };
    }, own);
    expect(seen(own, s).enemies[0]!.intent!.nothing).toBeNull();
    const laid = act(s, `mech:train:lay:${hand[0]!}@2`, own).state;
    expect(seen(own, laid).enemies[0]!.intent!.nothing).toBeNull();
    const { said } = endsAsSaid(own, laid);
    expect(said.fire!.gone).toMatchObject([{ at: "next", card: cars[0], fells: [] }]);
    expect(said.fire!.foes![String(uids(s)[0])]!.falls).toBe(false);
  });

  // Regression (random trains, 2026-12-22): a card nobody knows, coupled in the pass a card asked for, destroyed the carriages
  // that the card's own hit then counted, and the page had promised the hit for all of them.
  it("a card that counts carriages after a card nobody knows has coupled promises none of the hit", () => {
    const own = gameWith({ headbutt: { cost: 0, played: [{ do: "highball" }, { do: "hit", n: 8, per: "cars", to: "all" }] }, bellows: { coupled: [{ do: "couple", from: "draw", n: 1 }] }, powder_car: { coupled: [{ do: "destroy", who: "others" }] } });
    const { s: dealt, hand } = fightWith(own, { hand: ["headbutt"], cars: ["bellows", "brace"], draw: ["powder_car"] });
    const key = `play:${hand[0]!}`;
    for (let n = 1; n <= 20; n++) {
      const s = unseen(own, dealt, n);
      expect(playAhead(own, s, key, "")!.now.foes[String(uids(s)[0]!)]).toMatchObject({ took: 0, sure: false });
      playsAsSaid(own, s, key);
    }
  });

  // Regression (the turns above, 2026-12-24): which cards came off the draw pile was read from the train, and a play that wins
  // leaves none, so what a card nobody knows had not done by then, and the win, were said as sure.
  it("a card that couples one nobody knows and then wins says neither the Block nor the win as sure", () => {
    const own = gameWith({ chuck_wagon: { cost: 0, played: [{ do: "couple", from: "draw", n: 1 }, { do: "hit", n: 999, to: "all" }] } });
    const { s: dealt, hand } = fightWith(own, { hand: ["chuck_wagon"], draw: ["brace"] });
    const s = unseen(own, dealt, 0);
    const key = `play:${hand[0]!}`;
    const said = playAhead(own, s, key, "")!;
    expect([said.now.block, said.won]).toEqual([{ n: 0, gained: 0, sure: false }, false]);
    expect(encOf(playsAsSaid(own, s, key))).toBeNull();
  });

  // Regression (random trains, 2026-12-24): in the reading the pass won the fight, for the card nobody knows did nothing in it,
  // and what had come back to the hand by then was not read. That card destroyed the carriage that would have won.
  it("a carriage that burns up is said to come back to the hand, though the pass after it may win", () => {
    const own = gameWith({ bellows: { coupled: [{ do: "couple", from: "draw", n: 1 }] }, powder_car: { coupled: [{ do: "destroy", who: "others" }] }, headbutt: { coupled: [{ do: "hit", n: 999 }] } });
    const { s, cars } = fightWith(own, { hand: [], cars: ["bellows", "brace", "headbutt"], draw: Array.from({ length: 6 }, () => "powder_car" as const) });
    const { said, state } = endsAsSaid(own, edit(s, (_es, t) => void (t.alight = { [String(cars[1])]: 1 }), own));
    expect([said.won, said.fire!.gone.map((g) => [g.at, g.card, g.back, g.sure])]).toEqual([false, [["this", cars[1], true, true]]]);
    expect(handOf(state)).toContain(cars[1]);
  });

  // Regression (random trains, 2026-12-24): the same of a card played that may draw the Cinder that wins the fight as it burns.
  it("a carriage that burns up is said to come back to the hand, though the card played may draw what wins first", () => {
    const own = gameWith({ milk_run: { cost: 0, played: [{ do: "draw", n: 1 }] }, bellows: { coupled: [{ do: "on", hears: "burned", then: [{ do: "hit", n: 999, to: "all" }] }] } });
    const won = new Set<boolean>();
    for (let n = 1; n <= 20; n++) {
      const { s: dealt, hand, cars } = fightWith(own, { hand: ["milk_run"], cars: ["bellows", "brace"], draw: Array.from({ length: 20 }, () => "cinder" as const), seed: n });
      const s = unseen(own, edit(dealt, (_es, t) => void (t.alight = { [String(cars[1])]: 1 }), own), n);
      const key = `play:${hand[0]!}`;
      expect(playAhead(own, s, key, "")!.fire!.gone.map((g) => [g.at, g.card, g.back, g.sure]), `seed ${n}`).toEqual([["this", cars[1], true, true]]);
      won.add(done(own, playsAsSaid(own, s, key), "").won);
    }
    expect([...won].sort()).toEqual([false, true]);
  });

  // Regression (random trains, 2026-12-24): a Cinder drawn destroyed a carriage before it threw two, and the two were told as
  // though they were sure.
  it("Cinders thrown in a pass that the draw decides are not said as sure", () => {
    const own = gameWith({ bellows: { coupled: [{ do: "throw", n: 2 }] }, headbutt: { coupled: [{ do: "on", hears: "cinderDrawn", then: [{ do: "destroy", who: "others" }] }] } });
    const thrown = new Set<number | null>();
    for (let n = 1; n <= 20; n++) {
      const { s: dealt } = fightWith(own, { hand: [], cars: ["headbutt", "bellows"], draw: ["cinder", "brace", "brace", "brace", "brace", "brace"], seed: n });
      const s = unseen(own, dealt, n);
      expect(turnAhead(own, s, "")!.cinders.sure).toBe(false);
      const d = done(own, s, "");
      hold(`seed ${n}`, turnAhead(own, s, "")!, d);
      thrown.add(d.cinders);
    }
    expect([...thrown].sort()).toEqual([0, 2]);
  });

  // Regression (random trains, 2026-12-22): a card that drew was read on more than one draw only while the fight went on, so
  // one that won it on the page's own draw was said to win.
  it("a card that wins on what it draws is not said to", () => {
    const own = gameWith({ headbutt: { cost: 0, played: [{ do: "draw", n: 2 }, { do: "hit", n: 99, per: "cinders" }] } });
    const said = new Set<string>();
    for (let n = 1; n <= 30; n++) {
      const { s: seen, hand } = fightWith(own, { hand: ["headbutt"], draw: ["cinder", "cinder", "brace", "brace"], seed: n });
      const s = unseen(own, seen, n);
      const key = `play:${hand[0]!}:e${uids(s)[0]!}`;
      const held = playAhead(own, s, key, "")!;
      said.add(`${held.won} ${held.now.foes[String(uids(s)[0]!)]?.sure ?? false}`);
      playsAsSaid(own, s, key);
    }
    expect([...said]).toEqual(["false false"]);
  });

  // Regression (random trains, 2026-12-23): where the page's own draw won the fight and another did not, nothing was said of
  // the carriages that burn up as the next turn ends.
  it("carriages that burn up as the next turn ends are told, unsure, where only some draws win the fight first", () => {
    const own = gameWith({ headbutt: { coupled: [{ do: "on", hears: "cinderDrawn", then: [{ do: "hit", n: 999 }] }] } });
    const won = new Set<boolean>();
    for (let n = 1; n <= 20; n++) {
      const cinders = Array.from({ length: 1 + (n % 5) }, () => "cinder" as const);
      const { s: dealt, cars } = fightWith(own, { hand: [], cars: ["headbutt", "brace"], draw: cinders, seed: n });
      const s = unseen(own, edit(dealt, (_es, t) => void (t.alight = { [String(cars[1])]: 2 }), own), n);
      const { said, state } = endsAsSaid(own, s);
      won.add(encOf(state) === null);
      expect([said.won, said.fire?.gone.map((g) => [g.at, g.card, g.sure])], `seed ${n}`).toEqual([false, [["next", cars[1], false]]]);
    }
    expect(won.size, "some won it").toBe(2);
  });

  // Regression (random trains, 2026-12-24): a card shuffled the discard pile in, and every draw the page read brought a Cinder
  // that burned the last of her health. The train never went on in any of them, so the foe's health was said as sure; then no
  // Cinder came up, and the train hit it.
  it("a card that may draw the Cinder that fells her says nothing of what comes after it as sure", () => {
    const own = gameWith({ milk_run: { played: [{ do: "draw", n: 1 }] }, headbutt: { coupled: [{ do: "hit", n: 5 }] } }, {}, gameOfFoes({ rider: { name: "Rider", role: "regular", hp: 40, data: { at: "alongside" }, cycle: [move("Wait", null, [])] } }));
    const falls = new Set<boolean>();
    for (let seed = 1; seed <= 20; seed++) {
      const { s: dealt, hand } = fightWith(own, { foes: "second", hand: ["milk_run"], cars: ["headbutt"], draw: Array.from({ length: 30 }, () => "cinder" as const), seed });
      const s = edit(dealt, (es) => {
        es.run.hp = 2;
        es.enc.piles.discard = es.enc.piles.window;
        es.enc.piles.window = [];
      }, own);
      falls.add(done(own, playsAsSaid(own, s, `play:${hand[0]}`), "").falls);
    }
    expect([...falls].sort()).toEqual([false, true]);
  });

  // Regression (random trains, 2026-12-23): Cinders were looked for where they lay before the pass, and one thrown to a full
  // hand goes to the discard pile, which a long draw then shuffled in: the Heat it made was not in the number said as sure.
  it("a pass that may draw a Cinder thrown past a full hand is not said as sure", () => {
    const own = gameWith({ bellows: { coupled: [{ do: "drawTo", n: 9 }, { do: "throw", n: 2, to: "hand" }] }, headbutt: { coupled: [{ do: "on", hears: "cinderDrawn", then: [{ do: "heat", n: 3 }] }] } });
    const heat = new Set<number | null>();
    for (let n = 1; n <= 20; n++) {
      const { s: dealt } = fightWith(own, { hand: Array.from({ length: 9 }, () => "brace" as const), cars: ["bellows", "headbutt"], seed: n });
      const s = edit(dealt, (es) => void es.enc.piles.exhausted.push(...es.enc.piles.window.splice(5)), own);
      const said = turnAhead(own, s, ":hb")!;
      expect(said.heat.sure).toBe(false);
      const d = done(own, s, ":hb");
      hold(`seed ${n}`, said, d);
      heat.add(d.heat);
    }
    expect(heat.size).toBeGreaterThan(1);
  });
});
