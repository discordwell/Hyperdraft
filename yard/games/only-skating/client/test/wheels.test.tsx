// What Wheels says of a won run and which board she means by it (wheels.ts), and what she remembers of one won on. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/wheels.test.tsx

import { describe, expect, it } from "vitest";
import { dealsOf } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { SkateObs } from "../shape.tsx";
import { droppedSound, offeredSound } from "../sounds.ts";
import type { WonRun } from "../wheels.ts";
import { keptRead, spelled, wheelsSays, wonWords } from "../wheels.ts";

const wall = (won: readonly string[] = []) => dealsOf(game).map((deal) => ({ deal, won: won.includes(deal.id) ? 1 : 0, tried: false, seen: true }));
const all = dealsOf(game).map((d) => d.id);
const tally = (did: Partial<Record<"spin" | "grind" | "hands" | "flip", number>>, turn = 3, first = 0) => ({ did: { spin: 0, grind: 0, hands: 0, flip: 0, ...did }, turn, first });
const run = (r: Partial<WonRun> = {}): WonRun => ({ board: null, wall: wall(), tally: tally({ spin: 20, grind: 20 }), best: { deals: 900, on: "The Receiver", of: 5000 }, cards: 18, hp: 20, maxHp: 70, ...r });

describe("what Wheels says over the three", () => {
  it.each([
    [{ tally: tally({ spin: 20, grind: 20 }, 20) }, "Twenty tricks in one turn. Try one.", "one-trick-pony"],
    [{ best: { deals: 1_023_000, on: "The Receiver", of: 5000 } }, "The Receiver had 5,000. You landed 1,023,000. Let's see that twice.", "encore"],
    [{ tally: tally({ grind: 31, flip: 9 }) }, "31 of your 40 tricks were grinds. He noticed.", "no"],
    [{ tally: tally({ spin: 9 }, 3, 6) }, "Six of them never got a turn. Hold it.", "hold-it"],
    [{ cards: 9 }, "You won that with nine cards. Here's sixty.", "everything-must-go"],
    [{ cards: 30 }, "Thirty cards you lugged round out there. Here's ten.", "the-same-ten"],
    [{ hp: 64 }, "64 health left over. Here's six hundred. Use it.", "all-the-skin"],
    [{}, null, null],
  ] as const)("is of the run: %j", (r, line, meant) => {
    expect(wheelsSays(run(r))).toEqual({ line, meant });
  });

  it("is never of a board he has won on, and is of the wall as he wins on the last of them, once", () => {
    expect(wheelsSays(run({ hp: 64, wall: wall(["all-the-skin"]) })).meant).toBeNull();
    expect(wheelsSays(run({ board: "no", wall: wall(all) })).line).toBe("That's the lot.");
    expect(wheelsSays(run({ board: "no", wall: wall(all).map((m) => ({ ...m, won: 2 })) })).line).toBeNull();
    expect(wheelsSays(run({ wall: wall(all) })).line).toBeNull();
  });

  it("says a count aloud", () => expect([9, 14, 20, 34, 120].map(spelled)).toEqual(["nine", "fourteen", "twenty", "thirty-four", "120"]));
});

describe("what she remembers of a board won on", () => {
  it("is how often, the biggest landing and on whom, and the deck", () => {
    expect(wonWords(1, { deals: 1_023_000, on: "The Receiver", cards: 24, kind: "grind" })).toBe("Won once: 1,023,000 on the Receiver, with 24 cards, mostly grinds.");
    expect(wonWords(2, undefined)).toBe("Won twice.");
    expect(wonWords(0, undefined)).toBeNull();
  });
  it("is read back part by part, whatever the browser holds", () => {
    expect(keptRead({ no: { deals: 5, on: "x", cards: 9, kind: "x" }, encore: 7, "hold-it": { deals: "5" } })).toEqual({ no: { deals: 5, on: "x", cards: 9, kind: null } });
    expect(keptRead(null)).toEqual({});
  });
});

describe("her boards are heard", () => {
  const seen = (x: object) => x as SkateObs;
  const over = (difficulty: string, result = "won") => seen({ run: { difficulty }, screen: { view: "over", result } });
  it("coming off the cart as a win on Hard has shown its last picture, and at no other end", () => {
    expect(offeredSound("scene:4", null, over("hard"))).toEqual({ sound: "boards.off" });
    expect(offeredSound("scene:3", "scene:4", over("hard"))).toBeNull();
    expect(offeredSound("scene:4", null, over("regular"))).toBeNull();
    expect(offeredSound("scene:1", null, over("hard", "lost"))).toBeNull();
    expect(offeredSound("scene:1", null, seen({ run: { difficulty: "hard" }, screen: { view: "encounter" } }))).toBeNull();
  });
  it("hitting the ground as a run starts on one, and not as a saved one is taken up", () => {
    const on = seen({ run: { tuning: { deal: "One rule." } } });
    expect(droppedSound("ending", "fight", on)).toEqual({ sound: "boards.dropped" });
    expect(droppedSound("newRun", "fight", on)).toEqual({ sound: "boards.dropped" });
    expect(droppedSound("title", "fight", on)).toBeNull();
    expect(droppedSound("run", "fight", on)).toBeNull();
    expect(droppedSound("ending", "fight", seen({ run: { tuning: null } }))).toBeNull();
  });
});
