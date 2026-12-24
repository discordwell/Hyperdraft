// Down Number Nine (fights.md 6): the men who never came up. One more comes out of the dark as each of your turns ends,
// and swings with the rest. Everybody of them on his feet when the cage goes up, and whoever was talked up the ladder
// before it, comes home, and is worth health to you for good. Whoever you put down stays there.

import type { EncSim, EnemyId, Json, Mark, StepKey } from "@yard/core";
import { addEnemy, arrivalOrigin, progressSteps, stepSize, trial } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { resolveAtOnce } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who can come home, who comes out of the dark, how many of him, with how many here at most and from where in the picture; the step that sends the cage up, and the most health each is worth. */
type Data = { readonly men: readonly EnemyId[]; readonly dark: EnemyId; readonly n: number; readonly room: number; readonly from: Mark; readonly cage: StepKey; readonly each: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How many have come out of the dark, and how many went up the ladder. */
type Shift = { readonly out: number; readonly up: number; /** Trial "cage": the turn a step last brought one. */ readonly came?: number };
const shiftOf = (s: Json): Shift => (s as Shift | null) ?? { out: 0, up: 0 };

/** How many come home if the cage goes up now. */
/** The cage takes 1 for each of them on his feet (trial "cage"), and 1 at the least. */
function lifts(es: EncSim): void {
  const { cage, men } = dataOf(es);
  const now = progressSteps(es.enc.progress).find((x) => x.key === cage);
  const asks = Math.max(1, es.enc.enemies.filter((e) => men.includes(e.enemy)).length);
  if (now !== undefined && !now.filled && (stepSize(now.def) ?? 0) !== asks) rewriteStep(es, { step: "key", key: cage }, { grow: asks - (stepSize(now.def) ?? 0) }, null);
}

/** One more comes out of the dark. */
function oneMore(es: EncSim, s: Json, came?: number): void {
  const { dark, n, room, from } = dataOf(es);
  const now = shiftOf(s);
  if (now.out >= n || es.enc.enemies.length >= room) return;
  keep(es, { ...now, out: now.out + 1, ...(came === undefined ? {} : { came }) });
  addEnemy(es, dark, { origin: arrivalOrigin(es, dark), cast: null, ownStep: null, from });
  if (trial("cage")) lifts(es);
}

const home = (es: EncSim, s: Json): number => shiftOf(s).up + es.enc.enemies.filter((e) => dataOf(es).men.includes(e.enemy)).length;

/** What a point of your most health is worth to a test player, in health. */
const POINT = 1;

export const cageRule: RoomRule = {
  id: "cage",
  hooks: {
    turnEnd: (es, s) => { if (!trial("cage") || shiftOf(s).came !== es.enc.turn) oneMore(es, s); },
  },
  stepFilled: (es, s, step) => {
    const { cage, each } = dataOf(es);
    const n = home(es, s);
    if (trial("cage") && step !== cage && es.enc.progress.optional?.def.key !== step) oneMore(es, s, es.enc.turn);
    if (step === cage && n > 0) resolveAtOnce(es, [{ op: "reward", grant: { grant: "maxHp", amount: each * n } }], { src: "case" });
  },
  foes: {
    gone: (es, s, _foe, { was }) => {
      if (was.hp > 0 && dataOf(es).men.includes(was.enemy)) keep(es, { ...shiftOf(s), up: shiftOf(s).up + 1 });
      if (trial("cage") && dataOf(es).men.includes(was.enemy)) lifts(es);
    },
    traits: (es, _s, foe) => {
      const { men, each } = dataOf(es);
      return es.enc.enemies.some((e) => e.uid === foe && men.includes(e.enemy)) ? [{ id: "nells_man", name: "One of Nell's", says: `On his feet when the cage goes up, he comes home: ${each} more max health. Put him down, and he stays.` }] : [];
    },
  },
  value: (es, s) => POINT * dataOf(es).each * home(es, s),
  observe: (es, s) => {
    const n = home(es, s);
    return { short: n === 0 ? "Nobody to bring up" : `${n} ${n === 1 ? "man" : "men"} to bring up`, sign: { n } };
  },
};
