// What the foes' questions hold against her, at the player's leaf (mechanics/course/value.ts `foesHold`; 2026-12-22): one
// rule for each price. A position is worth less for what a foe has taken, and worth it again when the foe gives it back.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { courseValue } from "../mechanics/course/value.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, deckOf, edit, raise, read } from "./helpers/course-fixture.ts";
import type { Row } from "./helpers/foe-fight.ts";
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
    const frozen = worth(court(["chisel"], (_es, c) => void (c.rime = { n: 1, until: 9 })));
    expect(pick(3)).toBeCloseTo(frozen, 9);
  });

  it("a stone on a block costs the card spent on it, as a frozen block does, and nothing in a deck whose Picks break it", () => {
    const stones = (n: number, row: Row) => worth(court(row, (_es, c) => void (c.stones = Object.fromEntries(Array.from({ length: n }, (_, b) => [b, 1])))));
    const frozen = worth(court(["chisel"], (_es, c) => void (c.rime = { n: 1, until: 9 })));
    expect(stones(1, ["chisel"])).toBeCloseTo(frozen, 9);
    expect(stones(2, ["chisel"])).toBeLessThan(stones(1, ["chisel"]));
    const picks: Row = ["pick", "pick", "pick", "pick"];
    expect(stones(1, picks)).toBe(stones(0, picks));
  });
});
