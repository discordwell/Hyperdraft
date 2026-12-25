// The numbers over the carriages (mechanics/train/works-now.ts): what each does the next time it works, as it leaves the
// carriage, and what it does as the next turn starts where that is another number.
//   node_modules/.bin/vitest run games/last-train/test/works-now.test.ts

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { CARDS } from "../content/cards/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS } from "../content/keys.ts";
import { hit, move, onCar, word } from "../content/foes/rows.ts";
import type { FoeRows } from "../content/foes/rows.ts";
import { layAhead, playAhead, turnAhead } from "../mechanics/train/forecast.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import type { Stands } from "./helpers/own-cards.ts";
import { fightWith } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { edit } from "./helpers/train-fixture.ts";

/** A foe with health for every test, that hits her for 1 a turn. */
const POST: FoeRows = { post: { name: "Post", role: "regular", hp: 900, data: { at: "ahead" }, cycle: [move("Tap", "club", [hit(1)])] } };
const plain = gameOfFoes(POST);
const five = (s: GameState, game: Game): GameState => edit(s, (_es, t) => void (t.flatcars = Math.max(6, t.flatcars)), game);

/** A fight against these foes, on six carriages, and what a reading says over the carriage of a card: "2", and "2 then 3" where the next turn has it do another. */
function stood(o: Partial<Stands> & { readonly game?: Game }) {
  const game = o.game ?? plain;
  const f = fightWith(game, { hand: [], foes: "second", ...o });
  return { ...f, s: five(f.s, game), game };
}
const said = (a: TurnAhead | null, uid: number, kind: "hit" | "heat" | "block" | "draw" | "energy" = "hit"): string => {
  const w = a!.works[String(uid)];
  const now = w?.now[kind]?.join("+") ?? "-";
  const then = w?.then?.[kind]?.join("+");
  return then === undefined ? now : `${now} then ${then}`;
};

const sum = (ns: readonly number[]): number => ns.reduce((x, y) => x + y, 0);

describe("the number over a carriage", () => {
  // Regression (a stranger's run, 2026-12-24): "5 over a Headbutt that hits for 2, 2 over a Cowhand that hits for 10".
  it("is the hit as it leaves the carriage: no sum of two passes, and no less for Block or for a foe with 1 health left", () => {
    const f = stood({ cars: ["headbutt", "steam_hammer", "headbutt"], hand: ["headbutt"] });
    const low = edit(f.s, (es) => {
      es.enc.enemies[0]!.hp = 1;
      es.enc.enemies[0]!.block = 1;
    }, f.game);
    for (const s of [f.s, low]) for (const lever of ["", ":hb"]) {
      const a = turnAhead(f.game, s, `${f.hand[0]}@4${lever}`);
      expect([f.cars[0]!, f.cars[2]!, f.hand[0]!].map((uid) => said(a, uid))).toEqual(["2", "2", "2"]);
    }
  });

  it("is one carriage's own for every foe it hits, for each hit of several, and with its cows", () => {
    const three = gameOfFoes({ ...POST, other: { ...POST["post"]!, name: "Other" } });
    const f = stood({ game: three, cars: ["coal_shovel", "scalding_jet", "buckshot", "headbutt"] });
    const s = edit(f.s, (_es, t) => void (t.cows = { [String(f.cars[3])]: 3 }), three);
    const a = turnAhead(three, s, ":hb");
    expect(f.cars.map((uid) => said(a, uid))).toEqual(["-", "9", "1+1+1", "5"]);
    expect(said(a, f.cars[0]!, "heat")).toBe("3");
  });

  it("is what it does as it couples for a card laid, and hollow behind it what it does as the next turn starts, where that differs", () => {
    const f = stood({ cars: ["headbutt"], hand: ["cowhand"] });
    const laid = turnAhead(f.game, f.s, `${f.hand[0]}@2`);
    expect([said(laid, f.cars[0]!), said(laid, f.hand[0]!)]).toEqual(["2", "2 then 3"]);
    expect(layAhead(f.game, f.s, { card: f.hand[0]!, flatcar: 2 }, "")!.works).toEqual(laid!.works);
    // With the lever it is the first pass's, whatever a second one would be.
    expect(said(turnAhead(f.game, f.s, `${f.hand[0]}@2:hb`), f.hand[0]!)).toBe("2 then 4");
  });

  it("is hollow for what the foes' turn makes of it: a carriage breaks, and its cows climb on the next", () => {
    const wrecker = gameOfFoes({ wrecker: { name: "Wrecker", role: "regular", hp: 900, data: { at: "ahead" }, cycle: [move("Break", "club", [onCar(20, "car:front")])] } });
    const f = stood({ game: wrecker, cars: ["headbutt", "headbutt", "headbutt"] });
    const s = edit(f.s, (_es, t) => void (t.cows = { [String(f.cars[0])]: 4 }), wrecker);
    const a = turnAhead(wrecker, s, "");
    expect(f.cars.map((uid) => said(a, uid))).toEqual(["6", "2 then 6", "2"]);
  });

  it("is none hollow where the carriage sits the next pass out, and none at all where it sits out and nothing comes before", () => {
    const f = stood({ cars: ["headbutt", "headbutt"] });
    const held = edit(f.s, (_es, t) => void (t.drag = 1), f.game);
    expect(f.cars.map((uid) => said(turnAhead(f.game, held, ""), uid))).toEqual(["2", "-"]);
    expect(f.cars.map((uid) => said(turnAhead(f.game, held, ":hb"), uid))).toEqual(["2", "2"]);
    const drags = gameOfFoes({ dragger: { name: "Dragger", role: "regular", hp: 900, data: { at: "ahead" }, cycle: [move("Hang On", "club", [word("drag", 1)])] } });
    const g = stood({ game: drags, cars: ["headbutt", "cowhand"] });
    expect(g.cars.map((uid) => said(turnAhead(drags, g.s, ":hb"), uid))).toEqual(["2", "2"]);
  });

  it("counts what a carriage answers to, what others make of it, and a second time in the same pass", () => {
    const f = stood({ cars: ["headbutt", "double_shift", "ratchet"] });
    // The Headbutt goes twice in the pass, and the Ratchet answers the once.
    expect(f.cars.map((uid) => said(turnAhead(f.game, f.s, ""), uid))).toEqual(["2+2", "-", "5"]);
    const beefed = stood({ cars: ["beef_up", "brace"] });
    expect(said(turnAhead(beefed.game, beefed.s, ""), beefed.cars[1]!, "block")).toBe("4");
    const proud = stood({ cars: ["stoker_s_pride" as CardKey, "coal_shovel"].filter((k) => CARD_KEYS.includes(k as CardKey)) as CardKey[] });
    if (proud.cars.length === 2) expect(said(turnAhead(proud.game, proud.s, ""), proud.cars[1]!, "heat")).toBe("6");
  });

  it("is what an Overtime has the one ahead of it do as the turn ends, not that and the next turn's pass", () => {
    const f = stood({ cars: ["cowhand", "overtime"] });
    expect(said(turnAhead(f.game, f.s, ""), f.cars[0]!)).toBe("2 then 3");
  });

  it("goes by the lever: a Till the Cows Come Home makes two passes, and the number is the first", () => {
    const f = stood({ cars: ["till_the_cows_come_home", "cowhand"] });
    expect(said(turnAhead(f.game, f.s, ""), f.cars[1]!)).toBe("2");
    expect(said(turnAhead(f.game, f.s, ":hb"), f.cars[1]!)).toBe("2 then 4");
  });

  it("is none where the pass that comes first finds it nothing to do, and hollow for the next that does", () => {
    const f = stood({ cars: ["ash_hopper", "headbutt"] });
    expect(f.cars.map((uid) => said(turnAhead(f.game, f.s, ":hb"), uid))).toEqual(["- then 15+15", "2"]);
  });

  it("speaks the same of a card played first", () => {
    const f = stood({ cars: ["ticket_punch", "headbutt"], hand: ["brace", "headbutt"] });
    const s = edit(f.s, (es) => void (es.enc.enemies[0]!.block = 40), f.game);
    const a = playAhead(f.game, s, `play:${f.hand[0]}`, ":hb");
    // One card is left in the hand.
    expect(f.cars.map((uid) => said(a, uid))).toEqual(["3 then 15", "2"]);
  });

  // Regression (a stranger's look, 2026-12-25): "5 x2" over a carriage that the card held set off once, for 5: the pass after
  // it, by when the card had set it alight.
  it("is what the card played has it do, where that sets it off, and hollow what the next turn's pass does", () => {
    const f = stood({ cars: ["headbutt", "brace"], hand: ["twice_cooked", "double_shift"] });
    const lit = edit(f.s, (_es, t) => void (t.alight = { [String(f.cars[1])]: 2 }), f.game);
    const [cooked, shift] = f.hand.map((uid) => playAhead(f.game, lit, `play:${uid}`, "")!);
    expect(sum(cooked!.works[String(f.cars[0])]!.now.hit!)).toBe(Object.values(cooked!.now.foes)[0]!.took);
    expect(sum(cooked!.works[String(f.cars[1])]!.now.block!)).toBe(cooked!.now.block.gained);
    expect(sum(shift!.works[String(f.cars[1])]!.now.block!)).toBe(shift!.now.block.gained);
    // Alight, each works twice in the pass her next turn starts with.
    expect(cooked!.works[String(f.cars[0])]!.then!.hit).toHaveLength(2);
    expect(cooked!.works[String(f.cars[1])]!.then!.block).toHaveLength(2);
  });

  // Found as Look, No Hooves was joined with these numbers (2026-12-24): the next turn's passes stood there in one sum.
  it("is one pass's own for a turn that starts with several", () => {
    const f = stood({ cars: ["look_no_hooves", "headbutt", "cowhand"] });
    const a = turnAhead(f.game, f.s, "")!;
    expect(a.starts.passes).toBe(3);
    expect([said(a, f.cars[1]!), said(a, f.cars[2]!)]).toEqual(["2", "2"]);
  });

  it("says no number that hangs on a card nobody has seen", () => {
    const f = stood({ cars: ["clinker_s_rake" as CardKey, "headbutt"].map((k) => (k === "headbutt" ? k : CARD_KEYS.find((x) => x.startsWith("clinker"))!)) as CardKey[], draw: ["cinder", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt"] });
    const a = turnAhead(f.game, edit(f.s, (es) => {
      const { piles } = es.enc;
      piles.unseen = [...piles.window, ...piles.unseen];
      piles.window = [];
    }, f.game), "");
    expect(f.cars.map((uid) => said(a, uid))).toEqual(["-", "2"]);
  });
});

describe("over every carriage there is", () => {
  /** The first of a carriage's hits in one end of the turn, by the turn's own reading: those of one step of it, and of one pass. */
  const firstOf = (a: TurnAhead, uid: number) => {
    const mine = a.cars.filter((c) => c.card === uid && c.line === undefined && c.deals.length > 0);
    return { when: mine[0]?.when ?? null, n: sum(mine.filter((c) => c.when === mine[0]!.when).flatMap((c) => c.deals.map((d) => d.n))) };
  };

  it("is what then lands on a foe that takes it whole", () => {
    const roll = ((x: number) => (n: number) => (x = (x * 48271) % 2147483647) % n)(77);
    // Till the Cows makes two passes in one end of the turn, Look, No Hooves three as a turn starts, and a flagged foe takes more than leaves the carriage.
    const kinds = CARD_KEYS.filter((k) => k !== "till_the_cows_come_home" && k !== "look_no_hooves" && !JSON.stringify(CARDS[k]).includes('"flag"'));
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const cars = Array.from({ length: 4 }, () => kinds[roll(kinds.length)]!);
      const f = stood({ cars });
      for (const lever of ["", ":hb"]) {
        const a = turnAhead(f.game, f.s, lever);
        if (a === null || a.won || a.fromPile.length > 0) continue;
        f.cars.forEach((uid, at) => {
          const { now, then } = a.works[String(uid)] ?? { now: {}, then: null };
          if (now.hit === undefined) return;
          const { when, n } = firstOf(a, uid);
          // One that first hits as the next turn starts does so after the foes' turn, and is told for that by its hollow number.
          expect({ cars, lever, at, n: sum((when === "pass" ? then?.hit : undefined) ?? now.hit) }).toEqual({ cars, lever, at, n });
          seen.add(cars[at]!);
        });
      }
    }
    expect(seen.size).toBeGreaterThan(30);
  });
});
