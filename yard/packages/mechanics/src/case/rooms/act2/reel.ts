// The Roxy (fights.md 49): nobody can see you while the picture runs, and the reel is your draw pile. A man you hit has
// found you, for that turn. Once the pile has run out the lights stay up, and everybody has.

import type { ActionId, EncSim, EnemyUid } from "@yard/core";
import { enemyByUid, rouse } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What each of them does once he can see you, by enemy. */
type Data = { readonly finds: Readonly<Record<string, ActionId>> };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** The lights are up. */
type Up = { readonly up: true };

const reel = (es: EncSim): number => es.enc.piles.window.length + es.enc.piles.unseen.length;

/** What he does once he can see you; nothing for somebody who came in by another door. */
const findsOf = (es: EncSim, foe: EnemyUid): ActionId | undefined => dataOf(es).finds[enemyByUid(es, foe)?.enemy ?? ""];

/** Read after each card drawn, since the next one shuffles the pile full again. */
function runsOut(es: EncSim, s: Up | null): void {
  if (s !== null || reel(es) > 0) return;
  keep(es, { up: true });
  for (const e of [...es.enc.enemies]) {
    const finds = findsOf(es, e.uid);
    if (finds !== undefined) rouse(es, e.uid, finds);
  }
}

/** What the lights are worth to a test player, in health, and a card of the reel up to so many of them. */
const LIGHTS = 14;
const A_CARD = 0.6;
const COUNTED = 15;

export const reelRule: RoomRule<Up | null> = {
  id: "reel",
  hooks: { afterDraw: (es, s) => runsOut(es, s), cardDrawn: (es, s) => runsOut(es, s), cardPlayed: (es, s) => runsOut(es, s) },
  foes: {
    move: (es, s, foe, picked) => (s === null ? picked : findsOf(es, foe) ?? picked),
    // Off him while he is about to swing, so the one you hit stands out of the dark.
    traits: (es, _s, foe) => {
      const finds = findsOf(es, foe);
      return finds === undefined || enemyByUid(es, foe)!.intent?.action === finds ? [] : [{ id: "cant_see_you", name: "Can't see you", says: "He swings only if you hit him this turn, or once the lights are up." }];
    },
  },
  value: (es, s) => (s === null ? A_CARD * Math.min(COUNTED, reel(es)) : -LIGHTS),
  observe: (es, s) => (s === null ? { short: `Dark for ${reel(es) === 1 ? "1 more card" : `${reel(es)} more cards`}` } : { short: "The lights are up", up: true }),
};
