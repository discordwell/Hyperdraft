// The first promise of the page: what it says an end of the turn will do is what the engine then does (the owner, 5.87, 18
// December: "the preview is exactly the fight"). Many turns of every fight are laid out at random, on decks and fittings drawn
// from the whole pool, with the lever at each of its notches, the sight moved and cards played, and every number of the
// reading is held to core's own step of the same end, whose draw pile and seed the reading never saw. After a change to the
// engine or the language, more of them:
//
//   DECKS=40 FROM=100 node_modules/.bin/vitest run games/last-train/test/ahead.test.ts

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { CARD_KEYS, CINDER, FIGHT_KEYS, FITTING_KEYS, STARTER, card, fight, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import { aimAhead, givenBy, playAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightStart, trainOf } from "../players/record.ts";
import { drag, onCar } from "../content/foes/rows.ts";
import { done, encOf, endsAsSaid, flat, hold, holdFire, holdNow, playsAsSaid } from "./helpers/ahead.ts";
import { foe, scene } from "./helpers/scene.ts";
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

const [DECKS, FROM] = [Number(process.env["DECKS"] ?? 3), Number(process.env["FROM"] ?? 0)];

// A promise, and the owner, 5.87: the preview is exactly the fight.
it("what the page says an end of the turn will do is what the engine then does, on many turns of every fight", () => {
  let [turns, sure, highballs, wide, felled, burned, aims, plays, pulls, told] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const key of FIGHT_KEYS)
    for (let n = FROM; n < FROM + DECKS; n++) {
      const roll = roller(7919 * (n + 1) + 104729 * (FIGHT_KEYS.indexOf(key) + 1));
      const pool = Array.from({ length: 6 + roll(10) }, () => ({ card: card(CARD_KEYS[roll(CARD_KEYS.length)]!), tier: roll(2) }));
      const deck = [...STARTER.slice(roll(8)).map((k) => ({ card: card(k), tier: 0 })), ...pool];
      const relics = FITTING_KEYS.filter((k) => !k.startsWith("berth") && roll(3) === 0).map(fitting);
      let s = fightStart(game, { caseId: fight(key), deck, relics, hp: 80, maxHp: 80, flatcars: 3 + roll(6), seed: 1 + roll(100000) });
      for (let turn = 0; turn < 4 && encOf(s) !== null; turn++) {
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
        if (n % 2 === 0 && promised === null) {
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
  const decks = FIGHT_KEYS.length * DECKS;
  for (const [what, n] of Object.entries({ turns: turns / 2, highballs, wide, burned, aims, plays, felled: 4 * felled, pulls })) expect(n, what).toBeGreaterThan(decks / 4);
  expect(sure / turns).toBeGreaterThan(0.9);
  expect(told / pulls).toBeGreaterThan(0.85);
}, 600_000);

// ---- what a player found that the page said wrong: each held by `endsAsSaid` too, and by what it asks here ----------------

// 24 December: with one carriage alight and one not, the fires' number stopped before the pass the plate's own number counts.
it("beside a carriage that does not burn, the fires' number is the one the foe's plate shows a turn later", () => {
  const next = scene({ cars: ["brace", "headbutt"], alight: { 1: 2 } }).end();
  const foe = String(encOf(next.s)!.enemies[0]!.uid);
  const plate = turnAhead(next.game, next.s, "")!.foes[foe]!;
  expect(next.said!.fire!.foes![foe]).toEqual({ n: plate.n, sure: true, falls: plate.falls !== null });
});

// 23 December, on Hard: the first Brand Hand's hit blew up the Powder Car he stood on, and the second, felled by it before his
// own move, was said to act first.
it("a foe felled in the foes' turn before its own move is said to fall before it can act", () => {
  const s = scene({ foes: "a1_irons", cars: ["powder_car", "powder_car"] }).end();
  const { said } = endsAsSaid(game, edit(s.s, (es) => void (es.enc.enemies[1]!.hp = 10), game));
  expect(encOf(s.s)!.enemies.map((e) => said.foes[String(e.uid)]!.falls)).toEqual([null, "before"]);
});

// 23 December, on Hard: the Union was about to fall in the pass its own Drag thinned, and its sign said the Drag held no carriage.
it("the carriage a foe's Drag holds is named in the pass that fells that foe too", () => {
  const { said } = scene({ cars: ["headbutt", "headbutt", "headbutt"], foes: [foe([[drag(1)]], 4)] }).end();
  expect([said!.won, said!.cars.map((c) => c.flatcar), said!.sitsOut]).toEqual([true, [1, 2], [3]]);
});

// 23 December: the Town's move said "a model with 11 health", what the next pass would leave of the 35 it came with.
it("a Model the Town builds is said to come with the health it has, and to be left what the next pass leaves of it", () => {
  const next = scene({ foes: "a2_town", cars: ["headbutt", "headbutt"] }).end({ lever: "highball" });
  const [model] = next.said!.arrives;
  const it = encOf(next.s)!.enemies.find((e) => (e.uid as number) === model!.foe)!;
  expect([model!.came, model!.hp, model!.hp < model!.came]).toEqual([it.maxHp, it.hp, true]);
});

// 22 December, the random trains: a Highball's one Cinder went into a big draw pile, few of the draws tried brought it up,
// and what burning it does was said as sure.
it("an end of the turn after which one Cinder of a big draw pile may come up is not said as sure", () => {
  let burned = 0;
  for (let n = 1; n <= 40; n++) {
    const s = fightStart(game, { caseId: fight("a1_gate"), deck: [card("ash_hopper"), CINDER, ...Array.from({ length: 22 }, () => card("brace"))].map((c) => ({ card: c, tier: 0 })), hp: 80, maxHp: 80, flatcars: 6, seed: n });
    const held = encOf(s)!.piles.hand.map((h) => h.uid).filter((uid) => s.run.deck[uid]!.card !== card("brace"));
    if (held.length !== 1 || s.run.deck[held[0]!]!.card === CINDER) continue;
    const payload = `${held[0]}@1`;
    const d = done(game, s, payload);
    const sure = hold(`seed ${n}`, turnAhead(game, s, payload)!, d);
    if (!flat(d.events).some((e) => e.e === "mech" && e.ev === "burned")) continue;
    expect([n, sure]).toEqual([n, false]);
    burned++;
  }
  expect(burned).toBeGreaterThan(0);
});

// 27 December, a player on Regular: with Clinker's Cap on, which draws a card for the first Cinder, HIGHBALL said "?" for what
// its one gun would deal and the foe's plate was no longer told, though a card more or less changes neither.
it("with Clinker's Cap on, a HIGHBALL says for sure what its carriages leave of the foe", () => {
  // Two hands on, the ten cards of the draw pile are gone, and the third draw shuffles the Cinders in.
  const next = scene({ cars: ["headbutt", "brace"], fittings: ["clinkers_cap"] }).end().end().end({ lever: "highball" });
  expect(Object.values(next.said!.foes).map((f) => [f.n, f.sure])).toEqual(next.foes.map((n) => [n, true]));
  expect(givenBy(next.said!).damage.sure).toBe(true);
});

// 26 December, a check of what the text tells: of the Drovers, whose move smoke hides, a win was said that one of their three
// moves undoes, by the carriage it takes.
it("a win over a foe whose move is hidden is said where it comes with each move he may make, and only there", () => {
  const { s, game: own } = scene({ cars: ["headbutt", "headbutt", "headbutt"], foes: [foe([[drag(0)], [onCar(20, "car:middle")]], 200, { smoke: true })] });
  const him = encOf(s)!.enemies[0]!, moves = own.content.enemies[him.enemy]!.pattern.actions.map((a) => a.id), wins = { any: 0, all: 0 };
  for (let hp = 1; hp <= 40; hp++) {
    const as = (action = moves[0]!) => edit(s, (es) => void Object.assign(es.enc.enemies[0]!, { hp, intent: { action, hesitate: false } }), own);
    const won = moves.map((action) => done(own, as(action), "").won), said = turnAhead(own, as(), "")!;
    expect([hp, said.won, said.foes[String(him.uid)]!.falls !== null]).toEqual([hp, won.every((x) => x), won.every((x) => x)]);
    wins.any += won.some((x) => x) ? 1 : 0;
    wins.all += said.won ? 1 : 0;
  }
  expect(wins.all).toBeGreaterThan(0);
  expect(wins.any).toBeGreaterThan(wins.all);
});

// 28 December, a player by hand on Regular: with the last of the others about to fall, the cows in nightcaps wore a skull and
// "0", as if they were to be felled. They are spared and ride along, and to fell them costs 15 health.
it("a herd still standing as the last of the others falls is said to be spared with the health it has, by an end of the turn and by a card", () => {
  const { s } = scene({ foes: "a3_herd", cars: ["headbutt", "headbutt"], hand: ["headbutt"] });
  // The riders have fallen, and the Rustler Hard brings has 1 health left.
  const last = edit(s, (es) => es.enc.enemies.forEach((e, i) => void (i !== 2 && (e.hp = i === 3 ? 1 : 0))), game);
  const by = (a: TurnAhead) => Object.values(a.foes).map((f) => [f.n, f.falls]);
  expect(by(endsAsSaid(game, last).said)).toEqual([[50, "spared"], [0, "after"]]);
  const key = `play:${encOf(last)!.piles.hand[0]!.uid}:e${encOf(last)!.enemies[3]!.uid}`;
  expect(by(playAhead(game, last, key, "")!)).toEqual([[50, "spared"], [0, "before"]]);
  playsAsSaid(game, last, key);
});

// 28 December, a player by hand on Regular: the Heat was to be spent and 188 damage dealt with no carriage that does either,
// for the Salvage Hook couples the discard pile's top card as the second turn starts, and nothing said so.
it("the card the Salvage Hook couples as the next turn starts is said, with its carriage", () => {
  const next = scene({ cars: ["brace"], hand: ["well_done"], fittings: ["salvage_hook"], flatcars: 4 }).end();
  expect([next.said!.joins.map((j) => j.flatcar), next.train.length]).toEqual([[2], 2]);
  expect(trainOf(next.s)!.cars["2"]).toBe(next.said!.joins[0]!.card);
  expect(next.end().said!.joins).toEqual([]);
});
