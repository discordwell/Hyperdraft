// The numbers over the carriages (mechanics/train/works-now.ts): what each does the next time it works, as it leaves the
// carriage, and what it does as the next turn starts where that is another number.
//   node_modules/.bin/vitest run games/last-train/test/works-now.test.ts

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { CARDS } from "../content/cards/index.ts";
import { CARD_KEYS } from "../content/keys.ts";
import { hit, move } from "../content/foes/rows.ts";
import type { FoeRows } from "../content/foes/rows.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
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
});

describe("over every carriage there is", () => {
  /** The first of a carriage's hits in one end of the turn, by the turn's own reading: those of one step of it, and of one pass. */
  const firstOf = (a: TurnAhead, uid: number) => {
    const mine = a.cars.filter((c) => c.card === uid && c.line === undefined && c.deals.length > 0);
    return { when: mine[0]?.when ?? null, n: sum(mine.filter((c) => c.when === mine[0]!.when).flatMap((c) => c.deals.map((d) => d.n))) };
  };
  const sum = (ns: readonly number[]): number => ns.reduce((x, y) => x + y, 0);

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
