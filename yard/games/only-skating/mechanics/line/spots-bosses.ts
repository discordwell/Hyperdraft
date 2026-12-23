// The bosses' own places (spots.ts, spot-verbs.ts): one idea each, on the stage before her first card, that grows and
// answers a huge landing with something to see (docs/yard/only-skating/bosses.md, which has the why and the counts). The
// foes, their health and their moves are content/act1.ts's; numbers here are Hard's with Regular's beside them.

import type { EnemyUid } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import { LINE_EV } from "../types.ts";
import { numberWord } from "./say.ts";
import type { SpotAt, SpotHeard, SpotRow } from "./spot-verbs.ts";
import { goes, holdsMark, isHard, kindOf, mark, moved, placeHits } from "./spot-verbs.ts";

/** What a man she stops tears off the Pay Wagon. A new player has little Block, so on Regular a man is worth more. */
export const PLATE = { hard: 40, regular: 70 } as const;
const plateOf = (hard: boolean): number => (hard ? PLATE.hard : PLATE.regular);
/** What stands on each man for it (content/act1.ts). */
export const backPay = (hard: boolean): string => `He hits once and goes home. If your Block stops him, he tears a plate off the Pay Wagon instead: ${plateOf(hard)}.`;

/** The plate one of them tears off, by its name on the stage. */
const TORN = "plate";
const wagonOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "pay_wagon")[0] ?? null;
const plates = (heard: readonly SpotHeard[]): readonly SpotHeard[] => heard.filter((h) => h.ev === LINE_EV.spotMoved && h.thing === TORN && h.at === "foes");

/** He takes what he is owed out of the Wagon, and goes. */
function tears({ es }: SpotAt, uid: number): void {
  const [wagon, n] = [wagonOf({ es }), plateOf(isHard(es))];
  if (wagon !== null) {
    moved(es, n, 1, () => `He tears a plate off the Pay Wagon: ${n}.`, uid, TORN);
    placeHits(es, wagon, n);
  }
  goes(es, uid);
}

export const BOSS_SPOTS: Readonly<Record<string, SpotRow>> = {
  // She carries their back pay, says the Colonel at the gate. A man who can't get it out of her takes it out of the box it
  // was promised from, and whoever has been paid goes home, because pay is all he stayed for.
  "a1-boss": {
    says: "Each man takes his pay: from you, or from the Wagon.",
    rule: (hard) => `Each man hits you once and goes home. If your Block stops him, he tears a plate off the Wagon instead: ${plateOf(hard)}. You can't land on the Wagon while a man stands before it, but a landing on the men goes on through them into it. When the Wagon is down it's over.`,
    name: "Plates off",
    thing: "doors",
    pays: [],
    place: true,
    allFight: true,
    boss: "pay_wagon",
    behind: (at, uid) => uid === wagonOf(at) && kindOf(at.es, "unpaid").length > 0,
    keepsBlock: (at, uid) => uid === wagonOf(at),
    acted: (at, uid, took) => {
      const { es, s, now } = at;
      if (uid !== wagonOf(at)) {
        if (!kindOf(es, "unpaid").includes(uid)) return;
        if (took > 0) goes(es, uid);
        else tears(at, uid);
        return;
      }
      if (es.enc.turn === 1) {
        now.n = enemyByUid(es, uid as EnemyUid)!.block;
        moved(es, now.n, 1, () => "The doors of the Pay Wagon slam shut.", uid);
      }
      // For each man she sent home at Pressed Men, one of those it has just called doesn't wait for her.
      for (const man of kindOf(es, "unpaid")) {
        if (holdsMark(s, "home") <= 0) return;
        mark(s, "home", -1);
        tears(at, man);
      }
    },
    hears: (at, heard) => {
      const off = plates(heard);
      const n = off.reduce((sum, h) => sum + h.n, 0);
      return off.length === 0 ? null : { n, later: true, name: off.length === 1 ? "A plate off" : `${off.length} plates off`, says: `${off.length === 1 ? "A plate comes" : `${numberWord(off.length).replace(/^./, (c) => c.toUpperCase())} plates come`} off the Pay Wagon: ${n}.` };
    },
    signs: (_, heard) => plates(heard).flatMap((h) => (h.foe === undefined ? [] : [{ foe: h.foe, does: "plate" as const, n: h.n, says: `Your Block stops him, so he tears a plate off the Pay Wagon: ${h.n}.` }])),
    at: ({ es }) => (es.enc.turn > 1 ? 1 : 0),
    // How much is left of what the shut doors put up (`n`).
    things: (at) => ({ plates: platesLeft(at) }),
  },
};

function platesLeft(at: SpotAt): number {
  const uid = wagonOf(at);
  const e = uid === null ? null : enemyByUid(at.es, uid as EnemyUid);
  return e === null || at.now.n === 0 ? 0 : Math.min(1, e.block / at.now.n);
}
