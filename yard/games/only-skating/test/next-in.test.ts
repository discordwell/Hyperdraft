// Who comes when the room is cleared, and what they hit for first (line/observe.ts `nextIn`): the sign over the stage
// says both from the fight's first turn. (A run of 85 health was over two turns after Lord Alabaster came in, 2026-12-23.)

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fight } from "../content/keys.ts";
import type { LineView } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, inHand, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";

const DECK = ["ollie", "ollie", "ollie", "kickflip", "ollie", "ollie"];
const line = (s: GameState): LineView => (observe(game, s).screen as unknown as { mech: { line: LineView } }).mech.line;
const foes = (s: GameState) => read(game, s).enc.enemies.filter((e) => e.hp > 0);
/** Her health held high, no Block, every foe on his last legs. */
const bare = (s: GameState, hp = 1): GameState => edit(game, s, (es) => { es.run.maxHp = es.run.hp = 900; es.enc.player.block = 0; for (const e of es.enc.enemies) if (e.hp > 0) e.hp = hp; });
const toCome = (s: GameState): number => read(game, s).enc.waves.filter((w) => w.came === 0).length;
/** One trick landed at a time until the room is cleared, whoever gets back up in it too, and the next are in. */
function clears(s: GameState): GameState {
  let x = s;
  for (let i = 0; i < 6 && toCome(x) === toCome(s); i++) {
    const h = plantHand(game, bare(x), ["ollie", "ollie"]);
    x = endTurn(game, play(game, h, inHand(game, h, "ollie")[0]!).state, `land:${foes(h)[0]!.uid}`).state;
  }
  return x;
}

describe("the sign of who is next in", () => {
  it.each(["a3-private"] as const)("says what they hit for on the first turn they do anything, all told (%s)", (key) => {
    expect(Object.keys(FIGHTS)).toContain(key);
    let s = fightOf(game, fight(key), DECK, { difficulty: "hard", act: key.startsWith("a3") ? 3 : 2 });
    let seen = 0;
    while (line(s).next.length > 0) {
      const { nextHits, next } = line(s);
      const met = clears(s);
      const came = (t: GameState): number => foes(t).filter((e) => next.some((x) => game.content.enemies[e.enemy]?.name === x.name)).length;
      if (came(met) !== next.reduce((n, x) => n + x.n, 0)) break;
      if (nextHits !== null) {
        const rode = endTurn(game, bare(met, 9000), "ride").state;
        // What closes in on a ride (2 the first time) is the ride's own, and no blow of theirs.
        expect(900 - rode.run.hp - line(met).closing.next, `${key}: ${next.map((x) => x.name).join(", ")}`).toBe(nextHits);
        seen++;
      }
      s = met;
    }
    expect(seen, "waves whose first blows are numbers").toBeGreaterThan(0);
    expect(line(s)).toMatchObject({ next: [], nextHits: null });
  });

  it("says who comes after them, lot by lot, and no lot twice", () => {
    let s = fightOf(game, fight("a2-road"), DECK, { difficulty: "hard", act: 2 });
    expect([line(s).next.map((x) => x.n), line(s).nextThen.map((lot) => lot.map((x) => x.n))]).toEqual([[4], [[1, 1]]]);
    const after = line(s).nextThen[0]!;
    s = clears(s);
    expect([line(s).next, line(s).nextThen]).toEqual([after, []]);
  });

  it("counts what an Oathless hits harder for the debts she owes", () => {
    const owing = (n: number) => fightOf(game, fight("a3-oath"), DECK, { difficulty: "hard", act: 3, debt: (r) => ({ ...r, owed: Array.from({ length: n }, (_, i) => ({ id: i + 1, god: "flip" as const, act: 3 as const })) as typeof r.owed }) });
    expect(line(owing(2)).nextHits).toBe(line(owing(0)).nextHits! + 6);
  });
});
