// The Croupier (fights.md 57): his wheel goes on turning. Looked into, it comes up black where red was due, and once it has
// spun so it has to be looked into again, for the next red. So a lens or a key is worth something until he is down. On Hard
// he offers to play higher: let him, and every red after it costs you more.

import { enemyByUid } from "@yard/core";
import type { ActionId, EncSim } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule, RuleSign } from "../rule.ts";

/** `turned`, the black he makes of a red, his wheel looked into; `onHigher`, the red that comes for his own once you play higher; and what the rule's sign says while he shows a black, this or his own, instead of what a red costs. */
type Wheel = {
  readonly turned: ActionId;
  readonly onHigher: { readonly from: ActionId; readonly to: ActionId; readonly line: string; readonly short: string };
  readonly onBlack: { readonly moves: readonly ActionId[]; readonly short: string; readonly sign: RuleSign };
};
const wheelOf = (es: EncSim): Wheel => roomOf(es).rule as unknown as Wheel;

/** You play for the higher stake. */
type Stake = { readonly higher: true };

export const spinsOnRule: RoomRule<Stake | null> = {
  id: "spins_on",
  foes: {
    move: (es, s, _foe, picked) => (s !== null && picked === wheelOf(es).onHigher.from ? wheelOf(es).onHigher.to : picked),
    acted: (es, _s, foe) => {
      const wheel = es.enc.progress.optional;
      const spun = enemyByUid(es, foe)?.intent;
      if (wheel?.filled !== true || spun?.action !== wheelOf(es).turned || spun.hesitate) return;
      wheel.filled = false;
      wheel.placed = 0;
    },
  },
  hears: { stake: { apply: (es) => keep(es, { higher: true } satisfies Stake), text: (n) => `every red costs you ${n} more` } },
  observe: (es, s) => {
    const { onBlack, onHigher } = wheelOf(es);
    const line = s === null ? {} : { line: onHigher.line };
    if (es.enc.enemies.some((e) => e.intent !== null && onBlack.moves.includes(e.intent.action))) return { ...line, short: onBlack.short, sign: onBlack.sign };
    return s === null ? null : { ...line, short: onHigher.short };
  },
};
