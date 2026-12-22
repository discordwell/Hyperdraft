// What the foes' questions hold against her, at the player's leaf (mechanics/course/value.ts `foesHold`; 2026-12-22): one
// rule for each price. A position is worth less for what a foe has taken, and worth it again when the foe gives it back.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EnemyState, GameState } from "../../../packages/core/src/index.ts";
import { THIEF } from "../content/act3/foes.ts";
import { game } from "../content/index.ts";
import { dataFn } from "../mechanics/course/data.ts";
import { takeLight } from "../mechanics/course/ops/lights.ts";
import { courseValue } from "../mechanics/course/value.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, deckOf, edit, read } from "./helpers/course-fixture.ts";
import type { Row, Thing } from "./helpers/foe-fight.ts";
import { foeFight } from "./helpers/foe-fight.ts";

const worth = (s: GameState): number => courseValue(read(s, game), courseIn(s, game));

/** The King behind his Hall Miners in the caves, with the row's cards in the deck, changed by `change`. */
function court(row: Row, change: (es: EncSim, c: CourseState, s: GameState) => void = () => undefined): GameState {
  const { s } = foeFight([{ key: "hallminer" }, { key: "stowe" }], row, { hard: true });
  return edit(s, (es, c) => change(es, c, s), game);
}

describe("what a foe holds, at the leaf", () => {
  /** The carrier, the first foe, with the deck's first card of a kind in his arms. */
  const carries = (kind: "drive" | "chisel") => (es: EncSim, c: CourseState, s: GameState) => {
    c.foes = { ...c.foes, [es.enc.enemies[0]!.uid]: { ask: "hallminer", holds: [deckOf(s, kind)[0]!] } };
  };

  it("a card he carries costs what it would do in the turn to come: Drive Home by the Cairns that stand, a stone Chisel next to nothing", () => {
    const row: Row = [{ stands: "cairn" }, { stands: "cairn" }, "drive", "chisel"];
    const free = worth(court(row));
    expect(free - worth(court(row, carries("chisel")))).toBeLessThan(1);
    const alone = worth(court(["drive", "chisel"])) - worth(court(["drive", "chisel"], carries("drive")));
    expect(free - worth(court(row, carries("drive")))).toBeGreaterThan(alone);
  });

  it("a block carried off costs what a block gained is worth, whatever stands on the rest", () => {
    const long = (len: number) => worth(court(["chisel"], (_es, c) => void (c.len = len)));
    expect(long(5) - long(4)).toBeCloseTo(long(6) - long(5), 9);
    expect(long(5) - long(4)).toBeGreaterThan(0);
    const walled = (len: number) => worth(court([{ stands: { kind: "wall", health: 20 } }, { stands: { kind: "wall", health: 20 } }], (_es, c) => void (c.len = len)));
    expect(walled(5) - walled(4)).toBeCloseTo(long(5) - long(4), 9);
  });

  it("a block a pick lies on costs a card's hit while he stands, as a frozen block does", () => {
    const pick = (at: number | undefined) => worth(court(["chisel"], (es, c) => void (c.foes = { [es.enc.enemies[0]!.uid]: { ask: "household", ...(at === undefined ? {} : { at }) } })));
    expect(pick(3)).toBeLessThan(pick(undefined));
    // Two costs, each against its own board: a Hall Miner is worth his fall onto the King, and a King's Miner is not.
    const frozen = worth(court(["chisel"], (_es, c) => void (c.rime = { n: 1, until: 9 })));
    expect(pick(undefined) - pick(3)).toBeCloseTo(worth(court(["chisel"])) - frozen, 9);
  });

  it("a stone on a block costs the card spent on it, as a frozen block does, and nothing in a deck whose Picks break it", () => {
    const stones = (n: number, row: Row) => worth(court(row, (_es, c) => void (c.stones = Object.fromEntries(Array.from({ length: n }, (_, b) => [b, 1])))));
    const frozen = worth(court(["chisel"], (_es, c) => void (c.rime = { n: 1, until: 9 })));
    expect(stones(1, ["chisel"])).toBeCloseTo(frozen, 9);
    expect(stones(2, ["chisel"])).toBeLessThan(stones(1, ["chisel"]));
    const picks: Row = ["pick", "pick", "pick", "pick"];
    expect(stones(1, picks)).toBe(stones(0, picks));
  });

  // In the Old Country, where a light shows every move.
  it("a light in a foe costs the light that does not stand and nothing besides, and a wall whose light he has is still hers", () => {
    const lights = (thing: Thing, took: boolean, holds: boolean) => {
      const { s } = foeFight([{ key: "hungry" }], [{ stands: thing }, "ineyes", "chisel"], { hard: true });
      return worth(
        edit(
          s,
          (es, c) => {
            Object.assign(c, { place: "hall" });
            const it = c.built[0]!;
            Object.assign(it, thing === "lamp" ? { at: -1, width: 0 } : { lamp: true });
            if (took) takeLight(c, dataFn(game), it);
            c.foes = { [es.enc.enemies[0]!.uid]: { ask: "hungry", holds: holds ? [it.uid] : [] } };
          },
          game,
        ),
      );
    };
    for (const thing of ["lamp", { kind: "wall", tier: 3, health: 20 }] as const) {
      expect(lights(thing, true, true)).toBeLessThan(lights(thing, false, false));
      expect(lights(thing, true, true)).toBe(lights(thing, true, false));
    }
  });

  it("each light in the Lamp-thief's sack costs the blow it is, for the turns left, and one past the most he strikes costs nothing", () => {
    const sack = (n: number) => worth(edit(foeFight([{ key: "thief" }], ["chisel"], { hard: true }).s, (es, c) => void (c.foes = { [es.enc.enemies[0]!.uid]: { ask: "thief", n, holds: [] } }), game));
    expect(sack(2) - sack(3)).toBeGreaterThan(THIEF.snatch[1] / 3);
    expect(sack(2) - sack(3)).toBeCloseTo(sack(1) - sack(2), 9);
    expect(sack(THIEF.most[1] + 1)).toBe(sack(THIEF.most[1]));
  });

  it("a card he carries costs the same however long the fight is, so that her best card does not wait in the hand", () => {
    const row: Row = [{ stands: "cairn" }, { stands: "cairn" }, "drive"];
    const costs = (hp: number) => {
      const long = (es: EncSim) => void (es.enc.enemies[1]!.hp = hp);
      return worth(court(row, long)) - worth(court(row, (es, c, s) => (long(es), carries("drive")(es, c, s))));
    };
    expect(costs(400)).toBeGreaterThan(0);
    expect(costs(400)).toBeCloseTo(costs(10), 9);
  });

  it("a foe a Mender can get up costs its health again until he has got it up once, the same whether it stands at 1 health or lies", () => {
    const yard = (miner: number | "fallen", spent: boolean) => {
      const f = foeFight([{ key: "household" }, { key: "tender" }], ["chisel"], { hard: true });
      return worth(
        edit(
          f.s,
          (es, c) => {
            const [m, mender] = es.enc.enemies as [EnemyState, EnemyState];
            const was = { ...m, hp: 0 };
            if (miner === "fallen") es.enc.enemies.shift();
            else m.hp = miner;
            const own = { lying: miner === "fallen" && !spent ? [{ was, behind: [mender.uid] }] : [], raised: spent ? [m.uid] : [] };
            c.foes = { [mender.uid]: { ask: "tender", own: own as never } };
          },
          game,
        ),
      );
    };
    expect(yard("fallen", false)).toBeCloseTo(yard(1, false), 9);
    expect(yard(1, true)).toBeGreaterThan(yard(1, false));
  });

  it("what stands under the Mason is worth the Works it has before the end: more on block 1 than on the last, where no other foe makes a difference between them", () => {
    const stands = (foe: string, at: number, thing: "cairn" | "wall") => {
      const row: Row = [...Array.from({ length: at }, () => null), { stands: { kind: thing, tier: 3, ...(thing === "wall" ? { health: 30 } : {}) } }];
      return worth(foeFight([{ key: foe }], row, { hard: true, len: 6 }).s);
    };
    const lost = (foe: string, thing: "cairn" | "wall", at: number) => stands(foe, 0, thing) - stands(foe, at, thing);
    expect(lost("bearer", "wall", 5)).toBe(0);
    expect(lost("maren", "wall", 3)).toBeGreaterThan(0);
    expect(lost("maren", "wall", 5)).toBeGreaterThan(lost("maren", "wall", 3));
    // A Cairn raises the card after it besides, wherever the foe is.
    expect(lost("maren", "cairn", 4)).toBeGreaterThan(lost("bearer", "cairn", 4));
  });

  it("a thing where the Great Digger comes up next, and the one a Root Gnawer brings down first, is worth the Works it has", () => {
    const stand = (foe: string, ...at: number[]) => {
      const row: Row = Array.from({ length: 5 }, (_, i) => (at.includes(i) ? { stands: { kind: "guide" as const, tier: 3 } } : null));
      return worth(foeFight([{ key: foe, hp: 200, full: 200 }], row, { hard: true }).s);
    };
    expect(stand("delver", 0)).toBeGreaterThan(stand("delver", 1));
    expect(stand("delver", 0)).toBeCloseTo(stand("delver", 2), 9);
    expect(stand("noonman", 0)).toBeCloseTo(stand("noonman", 1), 9);
    // Of two, the one it brings down second has a Work more than the first.
    const second = (foe: string) => stand(foe, 0, 1) - stand(foe, 0) - (stand(foe, 0) - stand(foe));
    expect(second("gnawer")).toBeGreaterThan(0);
    expect(second("noonman")).toBeCloseTo(0, 9);
  });
});
