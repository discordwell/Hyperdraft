// The Last Car Up the Hill (fights.md 6): the marked man wants you to have his hat, with the chalk on it, and pushes it
// into your hand as each of your turns starts. Whoever wears it is the one they came for: put it on one of them, and the
// others are on him that moment, those who have only just seen you too, and have no swing left for you this turn. What
// holding on to it costs is on the card (its `held`).

import type { CardId, EncSim, EnemyUid } from "@yard/core";
import { aboutToAttack, hesitate, lendToHand, runHeld, swingAt } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const hatOf = (es: EncSim): CardId => (roomOf(es).rule as unknown as { readonly hat: CardId }).hat;

/** Everybody but him swings at him now, and is done for this turn. */
function allOn(es: EncSim, him: EnemyUid): void {
  for (const e of [...es.enc.enemies]) {
    if (e.uid === him || es.enc.outcome !== null || !es.enc.enemies.some((x) => x.uid === him)) continue;
    const early = e.justIn;
    e.justIn = false;
    if (aboutToAttack(es, e)) {
      swingAt(es, e.uid, [him]);
      if (!early) hesitate(es, e.uid);
    }
    e.justIn = early;
  }
}

export const hatRule: RoomRule = {
  id: "hat",
  hooks: { afterDraw: (es) => lendToHand(es, hatOf(es)) },
  // The next turn's hat too, while it is on you: what each of them hits for in the turn after counts it, as this turn's does.
  turnAhead: (es) => {
    lendToHand(es, hatOf(es));
    runHeld(es);
  },
  hears: { hat: { apply: (es, _s, _n, on) => { if (on !== null) allOn(es, on); }, text: () => "the others swing at him, not at you" } },
};
