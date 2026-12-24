// The King's page, turn by turn, in place of the list of moves the kit prints of a foe.

import type { ActionDef } from "../../../packages/core/src/index.ts";
import { actionText } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { moveDoes } from "../../../packages/wiki/src/said.ts";
import { HOUSE, HOUSE_MOVES, KING, act3FoeId } from "../content/act3/foes.ts";
import { game } from "../content/index.ts";
import { MENDS_SAID } from "../mechanics/course/foes/stowe.ts";

const KING_ID = act3FoeId("stowe"), HOUSE_ID = act3FoeId("kinghouse");

/** He in his walking house (2026-12-24): its steps grow with each turn of them, and it gets up only where a wall has held one, so no move of it goes round and round. */
function houseTurns(): OwnPart {
  const both = (n: readonly [number, number]): string => `${n[0]}, ${n[1]} on Hard`;
  return {
    title: "Turn by turn",
    place: "moves",
    lines: [
      `Turn 1, ${HOUSE_MOVES.nears}: it comes up to your blocks and strikes nobody.`,
      `From turn 2 on, ${HOUSE_MOVES.step}: each foot strikes for ${HOUSE.step[0]} the first time, ${HOUSE.step[1]} on Hard. Each turn of steps after that strikes ${HOUSE.grows === 2 ? "twice" : `${HOUSE.grows} times`} as hard as the last.`,
      `${HOUSE_MOVES.rises}: only in the turn after a wall has held its foot. It strikes nobody, and his menders patch up to ${both(HOUSE.patch)}.`,
    ],
  };
}

/**
 * The King's page, turn by turn (2026-12-22, as asked): the bucket that stops his mending once, at the top, where
 * every move said it and the page had it seventeen times; and no word of the move he keeps only for a fight saved
 * before that day. How his first hits come is the staff's (2026-12-23).
 */
export function turnsOf(enemy: string): OwnPart[] {
  if (enemy === HOUSE_ID) return [houseTurns()];
  if (enemy !== KING_ID) return [];
  const { opener, then, actions } = game.content.enemies[KING_ID]!.pattern;
  if (then.kind !== "cycle") throw new Error("The King's moves go round in order");
  // Each move in the words the fight has for it, which the wiki's check holds the page to.
  const does = (a: ActionDef): string => moveDoes(a.name, actionText({ game, combat: null }, a, "enemy"));
  const said = (id: string): string => {
    const a = actions.find((x) => x.id === id)!;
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
        ...opener.map((id, i) => `Turn ${i + 1}, ${said(id)}`),
        `From turn ${opener.length + 1} on, these ${then.order.length} in order, round and round:`,
        ...then.order.map(said),
      ],
    },
  ];
}
