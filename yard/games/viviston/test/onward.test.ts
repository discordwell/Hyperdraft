// A stranger pressed End the turn six times in 41 turns only to get on (2026-12-24): a turn in which she can only wait is run through by the press before it.

import { describe, expect, it } from "vitest";
import { Onward } from "../client/fight/onward.ts";
import type { Fought } from "../client/engine.ts";
import type { Fight } from "../client/fight/seam.ts";
import { asks } from "../fight/holds.ts";
import type { State } from "../fight/types.ts";
import { board, type Board, K } from "./board.ts";

const held: Board = { hand: ["palm:9", "palm:9"], foes: [{ hull: 60, pull: 6 }], crates: 4, on: { a0: "f1", a1: "f1" } };
const why = (more: Partial<Board>): ReturnType<typeof asks> => asks(K, board({ ...held, ...more }));

describe("a turn is run through only if she can do nothing but wait", () => {
  it("every ship is held fast and nothing is on its way", () => expect(why({})).toBeNull());
  it("a hand of hers is free", () => expect(why({ on: { a0: "f1" } })).toBe("hand"));
  it("a ship is not caught", () => {
    expect(why({ foes: [{ hull: 60, pull: 6 }, { hull: 60, pull: 6 }] })).toBe("open");
    expect(why({ foes: [{ hull: 60, pull: 19 }] })).toBe("open");
  });
  it("a wound bleeds", () => expect(why({ wounds: { 2: 4 } })).toBe("costs"));
  it("a hand is about to slip, or the ship with it", () => {
    expect(why({ hand: ["palm:9", "palm:1"] })).toBe("slips");
    expect(why({ foes: [{ hull: 60, pull: 18 }] })).toBe("slips");
  });
  it("the held ship thrown at the next would break it", () => expect(why({ foes: [{ hull: 60, pull: 6 }, { hull: 2, pull: 6, caught: true }] })).toBe("breaks"));
});

describe("the press runs on", () => {
  const picket: Board = { ...held, foes: [{ kind: "picket", hull: 60, pull: 6 }] }, fight = board(picket) as unknown as Fight, end = (): Fought => ({ e: "fought", key: "end", kind: "end", events: [], over: false, near: null });
  it("after End, from turn to turn", () => {
    const on = new Onward();
    for (let i = 0; i < 3; i++) { on.touch(); on.plays(end()); expect(on.goes(fight)).toBe(true); }
  });
  it("not after any other act, nor as a saved fight opens", () => {
    const on = new Onward(); expect(on.goes(fight)).toBe(false);
    on.plays({ ...end(), key: "drop:a0" }); expect(on.goes(fight)).toBe(false);
  });
  it("a press or a key meanwhile stops it", () => {
    const on = new Onward(); on.plays(end()); on.touch(); expect(on.goes(fight)).toBe(false);
  });
  it("a turn she comes back to with Undo stands", () => {
    const on = new Onward(), was = end(); on.plays(was); on.goes(fight); on.touch(); on.plays({ ...end(), key: "drop:a0" }); on.touch(); on.plays(was); expect(on.goes(fight)).toBe(false);
  });
  it("not where the turn asks something of her", () => {
    const on = new Onward(); on.plays(end()); expect(on.goes(board({ ...picket, wounds: { 1: 3 } }) as unknown as Fight)).toBe(false);
  });
});
