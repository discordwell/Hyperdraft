// Her turn's start (rules 2), before the draw and after it. What was Dazzled no longer is, damage wears off, her followers
// untap and are no longer new; the Stung take their Sting; new kin arrive, the hunter's stage turns and every foe shows
// what it will do; then all that says "as your turn starts" happens, and her mana is there. The draw is core's, of the
// cards `sureDraw` put on top; each card of it is heard as drawn.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import type { FallState } from "../types.ts";
import { FALL_EV } from "../types.ts";
import { guardsStood } from "./block.ts";
import { arrive, drawHunt, huntRests, ruleCause, stageTurns } from "./foes.ts";
import { allMine } from "./floor.ts";
import { sureDraw } from "./hand.ts";
import { turnOver } from "./ledger.ts";
import { refillMana } from "./mana.ts";
import { ownHears } from "./own.ts";
import { happen, hurtFrom, oneThing, tell } from "./queue.ts";
import { askLooks } from "./verbs/card.ts";
import { FOOD_MANA } from "./verbs/ground.ts";

/** Everything that was for one turn ends, she may be asked again, and her side is ready. */
function rests(s: FallState): void {
  turnOver(s.ledger);
  for (const k of Object.keys(s.flags)) if (k.startsWith("turn.")) delete s.flags[k];
  s.orders = [];
  delete s.lit;
  s.floorPump = { power: 0, toughness: 0 };
  for (const f of allMine(s)) {
    f.damage = 0;
    f.pump = { power: 0, toughness: 0 };
    f.tapped = f.stunned === true;
    if (f.tapped) f.kept = true;
    else delete f.kept;
    delete f.stunned;
    f.isNew = false;
    f.stood += 1;
    f.more = f.coiled === true ? 1 : 0;
    delete f.coiled;
    f.clear = false;
    f.wake = false;
  }
}

/** Each of her Stung followers takes its Sting, which then falls by 1. */
function stings(es: EncSim, s: FallState): void {
  const cause = ruleCause("sting");
  oneThing(es, s, () => {
    for (const f of allMine(s)) {
      if (f.stung <= 0) continue;
      const n = f.stung;
      f.damage += n;
      hurtFrom(f, cause);
      f.stung -= 1;
      tell(es, s, FALL_EV.stung, n, { who: { f: f.id }, cause });
    }
  });
}

/** The module's `hooks.foesDone`. */
export const fallFoesDone = (es: EncSim, s: FallState): void => ownHears(es, s, "done");

export function fallTurnStart(es: EncSim, s: FallState): void {
  delete s.flags[FOOD_MANA];
  happen(es, s, { what: "dawns", who: null, n: 0, cause: ruleCause("starts") });
  guardsStood(es, s);
  huntRests(es, s);
  rests(s);
  stings(es, s);
  arrive(es, s);
  ownHears(es, s, "starts");
  stageTurns(es, s);
  drawHunt(es, s);
  happen(es, s, { what: "starts", who: null, n: 0, cause: ruleCause("starts") });
  if (es.enc.outcome !== null) return;
  refillMana(es, s);
  sureDraw(es, s);
  s.flags["turn.hand"] = es.enc.piles.hand.length;
}

/** The turn's own draw is heard, card by card; the first turn's six are her hand, and nobody hears them. Then a look that waited is asked. */
export function fallAfterDraw(es: EncSim, s: FallState): void {
  const held = s.flags["turn.hand"] ?? 0;
  delete s.flags["turn.hand"];
  ownHears(es, s, "drawn");
  if (es.enc.turn > 1) for (const h of es.enc.piles.hand.slice(held)) happen(es, s, { what: "draws", who: { c: h.uid }, n: 1, cause: ruleCause("draw") });
  askLooks(es, s);
}
