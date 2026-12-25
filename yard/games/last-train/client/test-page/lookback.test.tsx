// "Why did I lose?" on this game's own fights. How a blunder is planted: packages/lookback/test/lost-on-purpose.ts.

import { expect, it } from "vitest";
import type { Rules } from "../../../../packages/lookback/src/fight.ts";
import { markOf, startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { lostBeforeAnUpdate, lostOnPurpose } from "../../../../packages/lookback/test/lost-on-purpose.ts";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import { statesOf } from "../../../../packages/shell/src/lookback/kept.ts";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS, STARTER } from "../../content/keys.ts";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { begun } from "./play.ts";

const { engine } = client;
const r: Rules<Shape> = { engine, game };
const { step, isLost, planted, told } = lostOnPurpose(r);

/** Act 1's fights with the first deck, by the health he comes with; the first is quick to plant in. */
function* fights(): Generator<LtState> {
  yield begun("a1_rustlers", STARTER.slice(0, 7), { hp: 9, difficulty: "regular", seed: 3 });
  for (const f of FIGHT_KEYS.filter((k) => k.startsWith("a1_"))) for (let hp = 8; hp <= 44; hp += 6) yield begun(f, STARTER, { hp, difficulty: "regular", seed: 77 });
}

// The owner, 24 December: "a fight with one planted blunder; the button has to name that turn and that blunder".
it("names the turn and the card of a planted blunder, counts both ways and shows them", async () => {
  const p = planted(fights(), "kept"), t = (await told(p.fight)).at(-1)!;
  expect(t.end).toBe("found");
  expect(t.lines[0]).toBe(`Turn ${p.turn.n}. You kept ${p.card} in your hand.`);
  expect(t.lines[1]).toMatch(/^(Had you|It would have been better to) (played?|coupled?) it\b/);
  const [, was, other] = /Your way it won (none|\d+), the other way (\d+)\.$/.exec(t.lines[2]!)!;
  expect(Number(other)).toBeGreaterThan(was === "none" ? 0 : Number(was));
  // "Show me": his own turn, and the other, each to the turn's end from the state it began in.
  const { state, ways } = t.show!;
  expect(state).toEqual(startOf(turnsOf(r, p.fight)!.find((x) => x.n === p.turn.n)!));
  for (const w of ways) expect(markOf(r, w.keys.reduce((s, key) => step(s, key as ActionKey), state as LtState)).turn).not.toBe(p.turn.n);
  expect(ways[1]!.keys.length).toBe(ways[0]!.keys.length + 1);
});

// The owner, 5.141: asked for with RECORD RUNS off too. The run here has no log at all.
it("has the whole of the fight a run was lost in, with RECORD RUNS off", () => {
  const lost = lostBeforeAnUpdate(client, (keys) => keys.find((k) => k.startsWith("endTurn:")))!;
  expect(lost.whole).toBe(true);
  expect(isLost(statesOf(engine, lost)!.at(-1)!)).toBe(true);
});
