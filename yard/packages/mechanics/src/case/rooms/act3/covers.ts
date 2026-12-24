// Your Block covers somebody else, and not you. Walk Tuesday Home (fights.md 72): the old man who stands beside you; when he
// goes down they have what they came for, the case is over and nobody pays. The Other Mr. Sloane (58): nobody in the room can
// tell which of you is which, until the step that says who signed has filled.

import type { EncSim, EnemyId, FlagId, StepKey, UnitRef } from "@yard/core";
import { addBlock, loseBlock, progressSteps, setFlag } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/**
 * Whom it covers. `falls`: he is with you, and this flag is set as he goes down. `until`: he is not, and once this step has
 * filled your Block is your own; what he still has of it then comes back to you.
 */
type Numbers = { readonly who: EnemyId; readonly falls?: FlagId; readonly until?: StepKey };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;
const withYou = (es: EncSim): boolean => numbers(es).falls !== undefined;
const YOU: UnitRef = { unit: "player" };

const him = (es: EncSim) => es.enc.enemies.find((e) => e.enemy === numbers(es).who);
/** Whoever your Block covers as things stand; undefined where that is you. */
const covered = (es: EncSim) => {
  const { until } = numbers(es);
  return until !== undefined && progressSteps(es.enc.progress).some((x) => x.key === until && x.filled) ? undefined : him(es);
};

/** What of his Block you put up this turn, where it can come back to you. */
type Yours = { readonly yours: number } | null;

/** What a point of his health is worth to a test player, in points of yours: what is left of him walks home. */
const HIS = 0.5;

export const coversRule: RoomRule<Yours> = {
  id: "covers",
  hooks: {
    // What covered the man beside you last turn is gone, as yours is. The other one's goes as he acts, as anybody's does,
    // and what he still has of last turn's is his own by now, as yours would be gone.
    turnStart: (es, s) => {
      const e = him(es);
      if (es.enc.turn === 1) return;
      if (e !== undefined && withYou(es)) loseBlock(es, { unit: "enemy", uid: e.uid }, e.block);
      else if (s !== null) keep(es, null);
    },
    blockComing: (es, s, n) => {
      const e = covered(es);
      if (e === undefined) return n;
      if (!withYou(es)) keep(es, { yours: Math.min(s?.yours ?? 0, e.block) + n } satisfies Yours);
      addBlock(es, { unit: "enemy", uid: e.uid }, n, undefined, YOU);
      return 0;
    },
  },
  foesKeepBlock: withYou,
  // A step says it by `ev` settled, with nothing to count.
  hears: {
    settled: {
      apply: (es, s) => {
        const e = him(es);
        if (e === undefined || s === null) return;
        const at = { unit: "enemy", uid: e.uid } as const;
        addBlock(es, YOU, loseBlock(es, at, Math.min(s.yours, e.block), YOU), undefined, at);
        keep(es, null);
      },
      text: () => "your Block covers you again",
    },
  },
  value: (es) => (withYou(es) ? HIS * (him(es)?.hp ?? 0) : 0),
  observe: (es) => {
    if (withYou(es)) return null;
    const e = covered(es);
    return e === undefined ? { short: "He plays your next cards", sign: { who: "you" } } : { sign: { who: e.uid } };
  },
  foes: {
    gone: (es, _s, _foe, was) => {
      const { who, falls } = numbers(es);
      if (falls === undefined || was.was.enemy !== who || es.enc.outcome !== null) return;
      setFlag(es, falls);
      es.enc.unpaid = true;
      es.enc.outcome = "victory";
    },
  },
};
