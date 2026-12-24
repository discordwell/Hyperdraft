// Those who come in as a turn ends and strike with the others (mechanics/beasts.ts `Comer`): the observation a turn is
// told from has them only as a sign at the picture's edge. No page in here: the sounds are read by the rules' tests too.

import type { EncounterView, EnemyView } from "../../../../packages/core/src/index.ts";
import { beastsIn } from "../../mechanics/beasts.ts";

/** They, as they will stand there. */
export function comersOf(enc: EncounterView): readonly EnemyView[] {
  const statuses = Object.fromEntries(Object.keys(enc.statuses).map((k) => [k, 0])) as unknown as EnemyView["statuses"];
  return (beastsIn(enc)?.more?.comers ?? []).map(({ uid, enemy, name, hp }) => ({ uid, enemy, name, cast: null, hp, maxHp: hp, block: 0, statuses, intent: null, justIn: false, exposedFresh: false }));
}
/** The move somebody makes in the turn that is told: the one it shows as the turn begins, or the one it comes in with. */
export const toldMove = (enc: EncounterView | null, uid: number): string | null => (enc?.enemies.find((e) => e.uid === uid)?.intent?.action as string | undefined) ?? (enc === null ? undefined : beastsIn(enc)?.more?.comers.find((x) => x.uid === uid)?.move) ?? null;
