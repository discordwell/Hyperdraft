// Five Chairs (fights.md 51): five men under hot towels, and one of them is the one you came for. A card pitched at a chair
// lifts its towel, whoever is under it; what is on the tray tells you which chair. The order is dealt with the fight.

import type { EncSim, EnemyId, EnemyUid, Json, StepKey } from "@yard/core";
import { addEnemy, arrivalOrigin, defeatEnemies, defeatEnemy, foundOutLater, rngKeys, rouse, shuffled } from "@yard/core";
import type { ActionId, Sym } from "@yard/core";
import { didDeed } from "../../deeds.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: a man under a towel and what he does there, who the five are, the one you came for, the step that finds him, and who takes a symbol off your cards while he is up. */
type Numbers = { readonly towel: EnemyId; readonly dozes: ActionId; readonly five: readonly EnemyId[]; readonly he: EnemyId; readonly find: StepKey; readonly judge: EnemyId; readonly silences: Sym };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** The chair each of them sits in, from the left. Kept once the first turn begins: what you bring can find him before it does. */
type Chairs = { readonly [uid: string]: number };
const chairs = (es: EncSim, s: Json): Chairs => (s as Chairs | null) ?? Object.fromEntries(towels(es).map((uid, i) => [uid, i]));

/**
 * Who sits in a chair: worked out when a towel comes off and kept nowhere, so a test player's guess at the seed is a
 * guess at the chair.
 */
const under = (es: EncSim, chair: number): EnemyId => shuffled(es.run.seed, rngKeys.calls(es.enc.key, 0), numbers(es).five)[chair]!;

/** The towel comes off, and he sits up where he sat. */
function lift(es: EncSim, foe: EnemyUid, who: EnemyId): void {
  const at = es.enc.enemies.findIndex((e) => e.uid === foe);
  addEnemy(es, who, { origin: arrivalOrigin(es, who), cast: null, ownStep: null, from: null, at: at + 1 });
  defeatEnemy(es, foe, "fled");
}

const towels = (es: EncSim): readonly EnemyUid[] => es.enc.enemies.filter((e) => e.enemy === numbers(es).towel).map((e) => e.uid);
const judged = (es: EncSim): boolean => es.enc.enemies.some((e) => e.enemy === numbers(es).judge);

export const chairsRule: RoomRule = {
  id: "chairs",
  hooks: {
    turnStart: (es) => {
      if (es.enc.turn !== 1) return;
      keep(es, chairs(es, null));
      // A towel can be lifted from the first turn on.
      for (const uid of towels(es)) rouse(es, uid, numbers(es).dozes);
    },
  },
  symbolsOf: (es, _s, _card, shows) => (judged(es) ? shows.filter((x) => x !== numbers(es).silences) : shows),
  foes: {
    answered: (es, s, foe) => {
      const who = under(es, chairs(es, s)[foe]!);
      lift(es, foe, who);
      if (who === numbers(es).he) didDeed(es, 1);
    },
  },
  stepFilled: (es, s, step) => {
    if (step !== numbers(es).find) return;
    // The screen's own look ahead does not know the chair.
    if (es.run.ahead === true) return foundOutLater(es, "case");
    const sat = chairs(es, s);
    const his = towels(es).find((uid) => under(es, sat[uid]!) === numbers(es).he);
    if (his !== undefined) lift(es, his, numbers(es).he);
    // The rest have heard enough, and go home in their sheets.
    defeatEnemies(es, towels(es), "fled");
  },
  observe: (es): Json => (judged(es) ? { dead: [numbers(es).silences] } : null),
};
