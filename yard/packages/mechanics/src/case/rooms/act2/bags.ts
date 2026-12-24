// The Bag Man (fights.md 6): three men with a bag each, and one of them has the money. Put one of the others down and he
// makes for the corner, with it; a step of the case finds out which he is before that.

import type { ActionId, EncSim, EnemyId, EnemyUid, StepKey } from "@yard/core";
import { emitMech, enemyByUid, foundOutLater, rngKeys, shuffled } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who carries a bag, his way out, the step that says which, and the step that takes it off him. */
type Data = { readonly who: EnemyId; readonly out: ActionId; readonly tells: StepKey; readonly takes: StepKey };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** The three as they stood; whether you know which; whether he is on his way; whether you have it. */
type Bags = { readonly men: readonly EnemyUid[]; readonly known: boolean; readonly off: boolean; readonly got: boolean };

/** Which of them. It is worked out when it is needed and kept nowhere, so a test player's guess at the seed is a guess at the man. */
const his = (es: EncSim, s: Bags): EnemyUid => shuffled(es.run.seed, rngKeys.calls(es.enc.key, 0), s.men)[0]!;

export const bagsRule: RoomRule<Bags | null> = {
  id: "bags",
  hooks: {
    turnStart: (es, s) => {
      if (s === null) keep(es, { men: es.enc.enemies.filter((e) => e.enemy === dataOf(es).who).map((e) => e.uid), known: false, off: false, got: false });
    },
  },
  stepFilled: (es, s, step) => {
    if (s === null) return;
    const { tells, takes } = dataOf(es);
    if (step === tells && !s.known) {
      if (es.run.ahead === true) return foundOutLater(es, "case");
      keep(es, { ...s, known: true });
    }
    if (step === takes && enemyByUid(es, his(es, s)) !== null) keep(es, { ...s, got: true });
  },
  foes: {
    gone: (es, s, foe) => {
      if (s === null || !s.men.includes(foe) || s.got) return;
      if (!s.known && es.run.ahead === true) return foundOutLater(es, "case");
      const him = his(es, s);
      // Walking off is a way to be gone too: he shows it before he does it.
      if (foe === him) {
        if (es.enc.phase !== "player") return;
        keep(es, { ...s, known: true, got: true });
        emitMech(es, "case", "bag", 1, () => "This one has the money.");
      } else if (!s.off && enemyByUid(es, him) !== null) {
        keep(es, { ...s, known: true, off: true });
        emitMech(es, "case", "bag", 0, () => "Newspaper. The one with the money makes for the corner.");
      }
    },
    move: (es, s, foe, picked) => (s?.off === true && foe === his(es, s) ? dataOf(es).out : picked),
    traits: (es, s, foe) => (s?.known === true && foe === his(es, s) ? [{ id: "has_the_money", name: "Has the money", says: "It's in his bag. Put him down, or take the bag off him." }] : []),
  },
  counter: (_es, s, of) => (of === "bag" && s?.got === true ? 1 : 0),
  observe: (es, s) => {
    if (s?.got === true) return { short: "You have the money", sign: { done: true } };
    // Whoever has it, while he is here.
    const who = s?.known === true ? enemyByUid(es, his(es, s))?.uid : undefined;
    const sign = who === undefined ? { off: true } : { who };
    return s?.off === true ? { short: "He's leaving with the money", sign } : s?.known === true ? { short: "Take the bag, or beat him", sign } : null;
  },
};
