// The King's page, turn by turn, in place of the list of moves the kit prints of a foe.

import type { ActionDef, Op } from "../../../packages/core/src/index.ts";
import { actionText } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { KING, act3FoeId } from "../content/act3/foes.ts";
import { game } from "../content/index.ts";
import { KIT, KIT_FLAGS } from "../content/kit.ts";

const KING_ID = act3FoeId("stowe");
type Unless = Extract<Op, { readonly op: "if" }>;
/** A part of a move that a thing from his keepers takes off (act3/foes.ts `unless`), and the thing's flag. */
const takenOff = (op: Op): { readonly part: Unless; readonly flag: string } | null => (op.op === "if" && op.then.length === 0 && op.cond.cond === "flag" ? { part: op, flag: op.cond.flag } : null);
/** "you have the bucket the King's menders patch him with." */
const having = (flag: string): string => KIT_FLAGS.find((f) => f.id === flag)!.meaning.replace(/^You/, "you");

/**
 * The King's page, turn by turn (2026-12-22, as asked): the bucket's sentence once, at the top, where every move said it
 * and the page had it seventeen times; and no word of the move he keeps only for a fight saved before that day.
 */
export function turnsOf(enemy: string): OwnPart[] {
  if (enemy !== KING_ID) return [];
  const { opener, then, actions } = game.content.enemies[KING_ID]!.pattern;
  if (then.kind !== "cycle") throw new Error("The King's moves go round in order");
  const does = (a: ActionDef, effect: readonly Op[]): string => {
    const own = effect.flatMap((op) => ((off) => (off === null ? [op] : off.flag === KIT.dew ? [] : off.part.else))(takenOff(op)));
    const text = own.length === 0 ? "no blow" : actionText({ game, combat: null }, { ...a, effect: own }, "enemy");
    // A move of one hit is a chip's words, "Blow 13x2": said here as the others are.
    return text.replace(`${a.name}: `, "").replace(`${a.name} `, "").replace(/^(\d+)x2\b/, "$1 damage twice");
  };
  const said = (id: string): string => {
    const a = actions.find((x) => x.id === id)!;
    const [regular, hard] = [does(a, a.effect), does(a, a.hardEffect ?? a.effect)];
    const off = a.effect.flatMap((op) => takenOff(op) ?? []).filter((x) => x.flag !== KIT.dew);
    return `${a.name}: ${regular}.${regular === hard ? "" : ` On Hard: ${hard}.`}${off.map((x) => ` No damage if ${having(x.flag)}`).join("")}`;
  };
  return [
    {
      title: "Turn by turn",
      place: "moves",
      lines: [
        `He mends ${KING.mends} at each of his moves, unless ${having(KIT.dew)}`,
        ...opener.map((id, i) => `Turn ${i + 1}, ${said(id)}`),
        `From turn ${opener.length + 1} on, these ${then.order.length} in order, round and round:`,
        ...then.order.map(said),
      ],
    },
  ];
}
