// The King's pages, turn by turn, in place of the list of moves the kit prints of a foe: today's, and he in gold.

import type { ActionDef } from "../../../packages/core/src/index.ts";
import { actionText } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { moveDoes } from "../../../packages/wiki/src/said.ts";
import { HOUSE, HOUSE_MOVES, KING, act3FoeId } from "../content/act3/foes.ts";
import { game } from "../content/index.ts";
import { MENDS_SAID } from "../mechanics/course/foes/stowe.ts";

const KING_ID = act3FoeId("stowe"), HOUSE_ID = act3FoeId("kinghouse"), GOLD_ID = act3FoeId("kinggold");

/** What a move does in the words the fight has for it, which the wiki's check holds a page to. */
const does = (a: ActionDef): string => moveDoes(a.name, actionText({ game, combat: null }, a, "enemy"));

/** He in his walking house (2026-12-24): its steps grow with each turn of them, and it gets up only where a wall has held one, so no move of it goes round and round. */
function houseTurns(): OwnPart {
  const move = (name: string): ActionDef => game.content.enemies[HOUSE_ID]!.pattern.actions.find((a) => a.name === name)!;
  return {
    title: "Turn by turn",
    place: "moves",
    lines: [
      `Turn 1, ${HOUSE_MOVES.nears}: it comes up to your blocks and strikes nobody.`,
      `From turn 2 on, ${HOUSE_MOVES.step}: ${does(move(HOUSE_MOVES.step))}, once with each foot, or ${HOUSE.step[1]} on Hard. Each turn of steps after that strikes ${HOUSE.grows === 2 ? "twice" : `${HOUSE.grows} times`} as hard as the last.`,
      `${HOUSE_MOVES.rises}: ${does(move(HOUSE_MOVES.rises))}, or ${HOUSE.patch[1]} on Hard, and strikes nobody. It does this only in the turn after a wall has held its foot.`,
    ],
  };
}

/** The moves of a foe who makes them in order: those he opens with, then those that go round and round, each as `said` has it. */
function inOrder(enemy: typeof KING_ID, said: (a: ActionDef) => string): readonly string[] {
  const { opener, then, actions } = game.content.enemies[enemy]!.pattern;
  if (then.kind !== "cycle") throw new Error("The King's moves go round in order");
  const move = (id: string): string => said(actions.find((x) => x.id === id)!);
  return [...opener.map((id, i) => `Turn ${i + 1}, ${move(id)}`), `From turn ${opener.length + 1} on, these ${then.order.length} in order, round and round:`, ...then.order.map(move)];
}

/** He in gold (2026-12-24): how hard he strikes is his number and nothing his moves say, so each is told by how often it strikes and what stops it. */
function goldTurns(): OwnPart {
  const words = (a: ActionDef): string => does(a).replace(/^\d+ damage twice/, "two blows, each as hard as his number").replace(/^\d+ damage/, "a blow as hard as his number");
  return { title: "Turn by turn", place: "moves", lines: inOrder(GOLD_ID, (a) => `${a.name}: ${words(a)}.`) };
}

/**
 * The King's page, turn by turn (2026-12-22, as asked): the bucket that stops his mending once, at the top, where
 * every move said it and the page had it seventeen times; and no word of the move he keeps only for a fight saved
 * before that day. How his first hits come is the staff's (2026-12-23).
 */
export function turnsOf(enemy: string): OwnPart[] {
  if (enemy === HOUSE_ID) return [houseTurns()];
  if (enemy === GOLD_ID) return [goldTurns()];
  if (enemy !== KING_ID) return [];
  const said = (a: ActionDef): string => {
    const [regular, hard] = [does(a), does({ ...a, effect: a.hardEffect ?? a.effect })];
    return `${a.name}: ${regular}.${regular === hard ? "" : ` On Hard: ${hard}.`}`;
  };
  return [
    {
      title: "Turn by turn",
      place: "moves",
      lines: [
        MENDS_SAID,
        `From turn 2 on the first hit of each move comes up through the block his staff has broken open, past your walls and your Guard. What stands there holds off ${KING.held} of it, a wall as much as it has health if that is more.`,
        `That hit gains ${KING.deeper[0]} each turn after turn 2, and ${KING.deeper[1]} on Hard. The numbers below are without it.`,
        ...inOrder(KING_ID, said),
      ],
    },
  ];
}
