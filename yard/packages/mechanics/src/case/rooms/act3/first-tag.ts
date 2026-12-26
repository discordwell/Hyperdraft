// The Bailiff Calls (fights.md 59): he does not wait to be asked in. As your first turn ends the first tag goes on, and
// nothing else; from the second his own move ties the next and hits for them all (core ops/tag.ts).

import type { EncSim, EnemyId, RelicId, StepKey } from "@yard/core";
import { nextToTag, progressSteps, relicDef, takeCard, tieTag } from "@yard/core";
import { halfBlock, halfBlockTrait } from "../half-block.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who has the tags, how many, and the step that takes them all off and leaves him none. */
type Data = { readonly who: EnemyId; readonly of: number; readonly writ: StepKey };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const writRead = (es: EncSim): boolean => progressSteps(es.enc.progress).some((x) => x.key === dataOf(es).writ && x.filled);

/** What the first one goes on, on your first turn with him there; none with the writ read by then. */
const first = (es: EncSim): RelicId | null => (es.enc.turn === 1 && !writRead(es) && es.enc.enemies.some((e) => e.enemy === dataOf(es).who) ? nextToTag(es) : null);

export const firstTagRule: RoomRule = {
  id: "first_tag",
  hooks: { turnEnd: (es) => { if (first(es) !== null) tieTag(es, dataOf(es).of); } },
  beforeBlock: (es, _s, hit) => halfBlock(es, hit),
  foes: { traits: (es, _s, foe) => halfBlockTrait(es, foe) },
  // The Habit in play you took up last, held where you can see it: it comes back to your hand when he goes down or leaves.
  hears: {
    habit: {
      apply: (es, _s, _n, by) => {
        const newest = es.enc.piles.habits.at(-1);
        if (newest !== undefined && by !== null) takeCard(es, newest, by);
      },
      text: () => "your newest Habit is his until he's down",
    },
  },
  observe: (es) => {
    const { of } = dataOf(es);
    if (writRead(es)) return { short: "He has nothing in writing", sign: { off: true } };
    const relic = first(es);
    const n = of - (es.enc.tagged?.length ?? 0);
    return { left: { n, of, says: `${n} more ${n === 1 ? "tag" : "tags"}, and he leaves` }, ...(relic === null ? {} : { short: `First tag: ${relicDef(es.game.content, relic).name}` }) };
  },
};
