// The Quiet House (fights.md 56): a ward with everybody asleep in it. So many cards a turn are quiet; each one after that
// wakes the next sleeper along the row, and so does a hit on one. Awake he makes his other move once, and lies down again.

import type { ActionId, EncSim, EnemyId, EnemyUid } from "@yard/core";
import { rouse } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Cards played this turn, and who is awake. */
type Ward = { readonly played: number; readonly awake: readonly EnemyUid[] };
/** The case's numbers: cards a turn that wake nobody, who sleeps, and his move awake. */
type Numbers = { readonly quiet: number; readonly who: EnemyId; readonly move: ActionId };

const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;
const ward = (s: unknown): Ward => (s as Ward | null) ?? { played: 0, awake: [] };
const sleepers = (es: EncSim): readonly EnemyUid[] => es.enc.enemies.filter((e) => e.enemy === numbers(es).who).map((e) => e.uid);

function wake(es: EncSim, w: Ward, foe: EnemyUid): void {
  keep(es, { ...w, awake: [...w.awake, foe] });
  rouse(es, foe, numbers(es).move);
}

export const sleepersRule: RoomRule = {
  id: "sleepers",
  hooks: {
    turnStart: (es, s) => keep(es, { ...ward(s), played: 0 }),
    cardPlayed: (es, s) => {
      const w = { ...ward(s), played: ward(s).played + 1 };
      keep(es, w);
      // With everybody up there is nobody left to wake.
      const foe = w.played > numbers(es).quiet ? sleepers(es).find((uid) => !w.awake.includes(uid)) : undefined;
      if (foe !== undefined) wake(es, w, foe);
    },
  },
  foes: {
    move: (es, s, foe, picked) => (ward(s).awake.includes(foe) ? numbers(es).move : picked),
    hurt: (es, s, foe) => {
      if (sleepers(es).includes(foe) && !ward(s).awake.includes(foe)) wake(es, ward(s), foe);
    },
    acted: (es, s, foe) => keep(es, { ...ward(s), awake: ward(s).awake.filter((uid) => uid !== foe) }),
  },
  // With nobody asleep in the ward there is nobody left to wake.
  observe: (es, s) => (sleepers(es).length === 0 ? { short: "", sign: { off: true } } : { left: { n: Math.max(0, numbers(es).quiet - ward(s).played), of: numbers(es).quiet } }),
  narrate: (now) => {
    const n = (now as { readonly left?: { readonly n: number } }).left?.n;
    if (n === undefined) return [];
    return [n === 0 ? "The next card you play wakes a sleeper." : `${n === 1 ? "One more card is" : `${n} more cards are`} quiet this turn.`];
  },
};
