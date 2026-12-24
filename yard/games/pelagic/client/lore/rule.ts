// A hunter's own rule as the fight draws it (board/signs.ts), with nothing happening yet: of what is counted, one, or as many
// as the hunt opens with. The fight's own table draws it, so RULES has no second picture of any rule.

import { game } from "../../content/index.ts";
import { FALL_TUNING } from "../../mechanics/fall/tuning.ts";
import { foeOf } from "../../mechanics/fall/data.ts";
import type { OwnRule } from "../../mechanics/types.ts";
import type { HuntPart } from "../../wiki/foes.ts";
import { owedBy } from "../../wiki/foes.ts";
import type { Board, Hunter } from "../board/board.ts";
import type { Sign } from "../board/signs.ts";
import { beadsOf, signOf } from "../board/signs.ts";
import type { GlyphName } from "../shape.tsx";

/** What its rule counts as the hunt opens, or one of it where that is none. */
function counted(rule: OwnRule, hunt: readonly HuntPart[]): number {
  switch (rule.word) {
    case "fewer": return hunt[0]!.turns[0]!.times;
    case "wards": return rule.each;
    case "ribbons": case "lights": return rule.from;
    case "breath": return rule.at;
    case "ring": return FALL_TUNING.floor;
    case "crowds": case "smells": case "lamps": case "cannibal": return 1;
    default: return 0;
  }
}

/** The hunter as that table reads it, before anything has come of its rule. */
function still(id: string, rule: OwnRule, hunt: readonly HuntPart[], hard: boolean): Hunter {
  const n = counted(rule, hunt);
  return {
    uid: 0, foe: { enemy: id }, tail: null, eats: null, leaves: false, grown: { now: 0, then: 0 },
    own: { word: rule.word, says: rule.says, count: { n, of: n }, then: null, now: null, until: rule.word === "sleeps" ? rule.until : null, wakes: null, grown: 0, inside: { now: 0, then: 0 }, owes: owedBy(id, hard), ahead: null, wears: rule.word === "arms" ? 1 : 0, will: 0 },
  } as unknown as Hunter;
}

const ownOf = (id: string): OwnRule | null => foeOf(game, id as never)?.own ?? null;

/** Null for a boss, whose rule stands in words, and for a rule that is told in the turns alone. */
export function ruleSign(id: string, hunt: readonly HuntPart[], hard: boolean): Sign | null {
  const rule = ownOf(id);
  if (rule === null) return null;
  const sign = signOf({ hunter: still(id, rule, hunt, hard), turn: 1, fish: [], kin: [], lanes: [] } as unknown as Board);
  // Where nothing is counted yet, no number stands.
  const parts = (side: Sign["left"]): Sign["left"] => side.map((p) => (p.n === "0" && p.most === undefined ? { ...p, n: undefined } : p));
  if (sign === null) return null;
  const rest = { left: parts(sign.left), right: parts(sign.right), lit: false, now: null };
  // One mark alone says nothing of a rule: the Blackfish's are the numbers of its turns.
  return rest.left.length === 0 && rest.right.every((p) => p.n === undefined) ? null : rest;
}

/** The marks its rule sets among the turns of its hunt. */
export const turnMarks = (id: string, hunt: readonly HuntPart[]): ReadonlyMap<number, GlyphName> => ((rule) => (rule === null ? new Map<number, GlyphName>() : beadsOf(still(id, rule, hunt, false), 1)))(ownOf(id));
