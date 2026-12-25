// What the page says an end of the turn will do, against what the engine then does (mechanics/train/forecast.ts
// `turnAhead`; the owner, 2026-12-18: the preview is exactly the fight). Many turns of every fight are laid out at
// random, on decks and fittings drawn from the whole pool, with the lever at each of its notches, the sight moved and
// cards played, and every number of the reading is held to core's own step of the same end on the real fight, whose draw
// pile and seed the reading never saw. Then each promise by itself, stated and played.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { CARD_KEYS, FIGHT_KEYS, FITTING_KEYS, STARTER, card, fight, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import { aimAhead, givenBy, playAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightStart, trainOf } from "../players/record.ts";
import { block, drag, move } from "../content/foes/rows.ts";
import { done, encOf, endsAsSaid, hold, holdFire, holdNow, keeps } from "./helpers/ahead.ts";
import { fightWith, gameWith } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { edit } from "./helpers/train-fixture.ts";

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
const handOf = (s: GameState): number[] => encOf(s)!.piles.hand.map((h) => h.uid as number);

function takes(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  const r = l === null ? null : step(game, s, l.action);
  if (r === null || !r.ok) throw new Error(`${key} is refused`);
  return r.state;
}

describe("what the page promises, played", () => {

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
});
