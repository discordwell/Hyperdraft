// The Standing Stones' question (2026-12-22, the foes' round): a Stone struck goes to the back of the ring.

import { describe, expect, it } from "vitest";
import { foldEvents, projectView, statusTableOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { ruleOf, saysOf } from "../mechanics/course/foes/index.ts";
import { read, work } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const STONE: FoePut = { key: "ringstone", hp: 100 };
const RING = [STONE, STONE, STONE];
const WOLF: FoePut = { key: "wolf", hp: 100 };
const turn = (row: Row, foes: readonly FoePut[] = RING, opts: Parameters<typeof foeFight>[2] = {}) => {
  const f = foeFight(foes, row, { hard: true, meadow: true, ...opts });
  const t = asShown(f);
  return { ...t, f, struck: t.hits.map(([foe]) => f.foes.indexOf(foe)), line: read(t.next, game).enc.enemies.map((e) => f.foes.indexOf(e.uid as number)), rounds: t.signs.filter((s) => s.kind === "rounds").map((s) => f.foes.indexOf(s.foe)) };
};

describe("the Standing Stones", () => {
  it("send the one struck to the back, so the next hit in front meets the next, in the middle of a card too", () => {
    const one = turn(["pick"]);
    expect([one.struck, one.line, one.rounds]).toEqual([[0], [1, 2, 0], [0]]);
    expect(turn(["pick", "pick"]).struck).toEqual([0, 1]);
    const twice = turn(["pick", "hammer"]);
    expect([twice.struck, twice.line]).toEqual([[0, 1, 2], [0, 1, 2]]);
    expect(turn(["pick", "pick", "pick", "pick"], RING, { len: 5 }).struck).toEqual([0, 1, 2, 0]);
  });

  it("take a hit in front and then one at the back on the same Stone, which stays at the back", () => {
    const t = turn(["pick", "chisel"]);
    expect([t.struck, t.line, t.rounds]).toEqual([[0, 0], [1, 2, 0], [0]]);
    expect(turn(["chisel", "pick"]).struck).toEqual([2, 0]);
  });

  it("do not move for one hit on every foe, nor for one that fells", () => {
    const all = turn(["sledge"]);
    expect([all.struck, all.line, all.rounds]).toEqual([[0, 1, 2], [0, 1, 2], []]);
    expect(turn(["cast", "pick"]).line).toEqual([0, 1, 2]);
    const fells = turn(["pick"], [{ ...STONE, hp: 1 }, STONE, STONE]);
    expect([fells.struck, fells.line, fells.rounds]).toEqual([[0], [1, 2], []]);
  });

  it("move for a hit their Guard takes, and for one from a thing that stands", () => {
    const guarded = turn(["pick"], RING, { before: (es) => void es.enc.enemies.forEach((e) => void (e.block = 50)) });
    expect([guarded.line, guarded.rounds]).toEqual([[1, 2, 0], [0]]);
    // Two walls that hit for what the card between them gives them while the Fold stands.
    const walls = turn([{ stands: "wall" }, "brace", { stands: "fold" }]);
    expect([walls.struck[0], walls.rounds[0], walls.line]).toEqual([0, 0, [...walls.line]]);
    expect(walls.rounds.length).toBe(walls.struck.length);
  });

  it("leave any other foe in its place in the line", () => {
    // Lit: a Wolf in the dark keeps its number to itself, so there is none to hold the fight to.
    expect(turn(["pick"], [...RING, WOLF], { lit: true }).line).toEqual([1, 2, 0, 3]);
    expect(turn(["pick", "pick"], [WOLF, ...RING], { lit: true }).line).toEqual([0, 1, 2, 3]);
  });

  it("move in the log as in the fight: the step's events fold to its line", () => {
    const f = foeFight(RING, ["pick", "hammer"], { meadow: true });
    const { state, events } = work(f.s, f.payload, game);
    expect(foldEvents(projectView(f.s), events, statusTableOf(game))).toEqual(projectView(state));
  });

  it("say so", () => {
    expect(turn(["pick"]).said).toEqual(["Standing Stone goes to the back of the ring."]);
    expect(saysOf("delve_ringstone", false)).toBe("A stone you strike goes to the back of the ring. The next one faces you.");
    // His page says more than his sign does, in its own sentences.
    expect(ruleOf("delve_ringstone").length).toBeGreaterThan(1);
  });
});
