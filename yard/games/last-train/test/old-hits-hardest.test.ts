// "The carriage that hits hardest", and "the one you coupled last": which carriage a foe who goes by them goes for
// (mechanics/train/foe-words/cars.ts), and that a player can read it off the train: it has the largest damage number over it.
//   node_modules/.bin/vitest run games/last-train/test/hits-hardest.test.ts

import { describe, expect, it } from "vitest";
import { legalAction, step } from "../../../packages/core/src/index.ts";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { CARDS } from "../content/cards/index.ts";
import { CARD_KEYS } from "../content/keys.ts";
import { hit, move, onCar } from "../content/foes/rows.ts";
import type { FoeRows, Move } from "../content/foes/rows.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import { layPayload } from "../mechanics/train/lays.ts";
import type { Stands } from "./helpers-old/own-cards.ts";
import { fightWith } from "./helpers-old/own-cards.ts";
import { gameOfFoes } from "./helpers-old/own-foes.ts";
import { edit, trainIn } from "./helpers-old/train-fixture.ts";

const foe = (name: string, hp: number, ...cycle: [Move, ...Move[]]): FoeRows[string] => ({ name, role: "regular", hp, data: { at: "ahead" }, cycle });
const rider = foe("Rider", 900, move("Break the Best", "club", [onCar(20, "car:hardest")]));
const idle = foe("Idle", 900, move("Tap", "club", [hit(1)]));
const thin = foe("Thin", 1, move("Tap", "club", [hit(1)]));
const alone = gameOfFoes({ rider });
const three = gameOfFoes({ rider, idle, other: { ...idle, name: "Other" } });

/** The number over a carriage: its hits as they leave it, added up. */
const numberOf = (a: TurnAhead, uid: number): number => (a.works[String(uid)]?.now.hit ?? []).reduce((x, y) => x + y, 0);

type Set = Omit<Partial<Stands>, "cars"> & { readonly cars: NonNullable<Stands["cars"]>; readonly game?: Game; readonly cows?: Readonly<Record<number, number>>; readonly first?: (s: GameState) => GameState };
/** The carriage a foe goes for on a payload, by its place from 1 as the train was coupled, after those the cards of the hand: what the page says before the turn is ended, held to the carriage it then takes off the train. */
function goesFor(o: Set, payload: (hand: readonly number[]) => string = () => ""): number | null {
  const game = o.game ?? alone;
  const f = fightWith(game, { hand: [], foes: "second", ...o });
  let s = edit(f.s, (_es, t) => {
    t.flatcars = Math.max(6, t.flatcars);
    for (const [i, n] of Object.entries(o.cows ?? {})) t.cows[String(f.cars[Number(i) - 1])] = n;
  }, game);
  if (o.first !== undefined) s = o.first(s);
  const all = [...f.cars, ...f.hand];
  const text = payload(f.hand);
  const a = turnAhead(game, s, text)!;
  const said = a.acts.find((x) => x.foe === 1)!.hits[0]!.struck;
  const r = step(game, s, legalAction(game, s, `endTurn:${text}`)!.action);
  if (!r.ok) throw new Error(JSON.stringify(r.rejected));
  const left = Object.values(trainIn(r.state, game).cars);
  const laid = f.hand.filter((uid) => text.includes(`${uid}@`));
  expect([...f.cars, ...laid].filter((uid) => !left.includes(uid)), "what he takes is what the page says").toEqual(said === null ? [] : [said]);
  const most = Math.max(...[...f.cars, ...laid].map((uid) => numberOf(a, uid)));
  if (said !== null) expect(numberOf(a, said), "it has the largest number on the train").toBe(most);
  return said === null ? null : all.indexOf(said as never) + 1;
}

describe("the carriage that hits hardest", () => {
  // Regression (a stranger's run, 2026-12-24): the Bronc Rider's mark went to a Headbutt that hits for 2, with a Cowhand
  // behind a clown that had 1 health left: the health its hit had taken was counted, 1 of 4, and not the hit.
  it("is by the hit, not by what a foe with little health left has to lose, nor by what Block leaves of it", () => {
    const clown = gameOfFoes({ rider, thin });
    expect(goesFor({ game: clown, cars: ["cowhand", "headbutt"], cows: { 1: 2 } })).toBe(1);
    expect(goesFor({ cars: ["headbutt", "rivet_gun"], first: (s) => edit(s, (es) => void (es.enc.enemies[0]!.block = 50), alone) })).toBe(2);
  });

  it("counts the cows aboard, and each hit of a carriage that hits several times", () => {
    expect(goesFor({ cars: ["headbutt", "cowhand"], cows: { 2: 1 } })).toBe(2);
    expect(goesFor({ cars: ["headbutt", "cowhand"], cows: { 1: 3 } })).toBe(1);
    expect(goesFor({ cars: ["headbutt", "buckshot"] })).toBe(2);
  });

  it("counts a hit on every foe once", () => {
    expect(goesFor({ game: three, cars: ["coal_shovel", "scalding_jet", "ticket_punch"], hand: ["brace"] })).toBe(3);
  });

  it("is a carriage coupled this turn too, which hits before the foes act", () => {
    expect(goesFor({ cars: ["headbutt", "headbutt"], hand: ["cowhand", "rivet_gun"] }, ([, gun]) => `${gun}@3`)).toBe(4);
    expect(goesFor({ cars: ["headbutt", "headbutt"], hand: ["rivet_gun"] }, ([gun]) => `${gun}@3:hb`)).toBe(3);
  });

  it("is the one nearest the locomotive of those that hit alike, and with none that hits, the front one", () => {
    expect(goesFor({ cars: ["brace", "headbutt", "headbutt"] })).toBe(2);
    expect(goesFor({ cars: ["brace", "coal_shovel"] })).toBe(1);
    expect(goesFor({ cars: [] })).toBe(null);
  });

  it("has the largest number on the train over it, on any train and at every notch", () => {
    const roll = ((x: number) => (n: number) => (x = (x * 48271) % 2147483647) % n)(5);
    // Every name but a foe's own carriage means a decoy.
    const kinds = CARD_KEYS.filter((k) => !JSON.stringify(CARDS[k]).includes('"decoy"'));
    let hits = 0;
    for (let i = 0; i < 250; i++) {
      const cars = Array.from({ length: 4 }, () => kinds[roll(kinds.length)]!);
      const f = fightWith(alone, { hand: [], foes: "second", cars });
      for (const lever of ["", ":hb", ":wo"]) {
        const a = turnAhead(alone, f.s, lever);
        const end = legalAction(alone, f.s, `endTurn:${lever}`);
        const struck = a?.acts[0]?.hits[0]?.struck ?? null;
        if (a === null || end === null || a.won || struck === null) continue;
        const r = step(alone, f.s, end.action);
        if (!r.ok) throw new Error(JSON.stringify(r.rejected));
        if (r.state.screen.screen !== "encounter") continue;
        // One gone from the train by the time he moves is none he can go for.
        const stay = Object.values(trainIn(r.state, alone).cars).filter((uid) => f.cars.includes(uid as never));
        const top = Math.max(...[struck, ...stay].map((uid) => numberOf(a, uid)));
        expect({ cars, lever, n: numberOf(a, struck) }).toEqual({ cars, lever, n: top });
        if (top > 0) hits++;
      }
    }
    expect(hits).toBeGreaterThan(200);
  });
});

describe("the carriage coupled last", () => {
  const stalled = gameOfFoes({ rider: foe("Rider", 900, move("Break the New One", "club", [onCar(20, "car:newest")])) });
  /** The place of the carriage he goes for once these cards of the hand are laid one after the other on these places: what the page says, held to what he then takes. */
  const after = (cars: Set["cars"], ...lays: readonly (readonly [card: number, on: number])[]): number | null => {
    const f = fightWith(stalled, { foes: "second", cars, hand: ["brace", "brace", "brace"] });
    let s = edit(f.s, (_es, t) => void (t.flatcars = 6), stalled);
    const act = (key: string): void => {
      const r = step(stalled, s, legalAction(stalled, s, key)!.action);
      if (!r.ok) throw new Error(JSON.stringify(r.rejected));
      s = r.state;
    };
    for (const [i, on] of lays) act(`mech:train:${layPayload({ card: f.hand[i]!, flatcar: on })}`);
    const on = Object.fromEntries([...f.cars.map((uid, i) => [uid, i + 1]), ...lays.map(([i, at]) => [f.hand[i]!, at])]) as Record<string, number>;
    const said = turnAhead(stalled, s, "")!.acts[0]!.hits[0]!.struck;
    act("endTurn:");
    const left = Object.values(trainIn(s, stalled).cars).map(Number);
    expect(Object.keys(on).map(Number).filter((uid) => !left.includes(uid)), "what he takes is what the page says").toEqual(said === null ? [] : [said]);
    return said === null ? null : on[String(said)]!;
  };

  // Regression (found 2026-12-24): of two cards laid in a turn the one further back was "the carriage you coupled last",
  // whichever the player had laid first.
  it("is the last card the player laid, wherever it stands", () => {
    expect(after(["headbutt"], [0, 4], [1, 2])).toBe(2);
    expect(after(["headbutt"], [0, 2], [1, 4])).toBe(4);
    expect(after(["headbutt"], [0, 5], [1, 2], [2, 3])).toBe(3);
  });
  it("is the one coupled last in the turns before, with none laid in this one", () => {
    expect(after(["headbutt", "headbutt"])).toBe(2);
  });
});
