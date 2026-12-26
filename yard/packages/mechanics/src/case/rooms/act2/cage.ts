// Down Number Nine (fights.md 6): the men who never came up. Each step you fill brings one of them out of the dark, there
// and then, and a turn in which you fill none brings one as it ends. The cage asks 1 for each of them on his feet. Everybody
// of them on his feet when it goes up, and whoever was talked up the ladder before it, comes home, and is worth health to
// you for good. Whoever you put down stays there.

import type { EncSim, EnemyId, Json, Mark, StepKey } from "@yard/core";
import { addEnemy, arrivalOrigin, progressSteps, stepSize } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { resolveAtOnce } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who can come home, who comes out of the dark, how many of him, with how many here at most and from where in the picture; the step that sends the cage up, and the most health each is worth. */
type Data = { readonly men: readonly EnemyId[]; readonly dark: EnemyId; readonly n: number; readonly room: number; readonly from: Mark; readonly cage: StepKey; readonly each: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How many have come out of the dark, how many went up the ladder, and the turn a step last brought one (absent: none has). */
type Shift = { readonly out: number; readonly up: number; readonly came?: number };
const shiftOf = (s: Json): Shift => (s as Shift | null) ?? { out: 0, up: 0 };

const onTheirFeet = (es: EncSim): number => es.enc.enemies.filter((e) => dataOf(es).men.includes(e.enemy)).length;

/** How many come home if the cage goes up now. */
const home = (es: EncSim, s: Json): number => shiftOf(s).up + onTheirFeet(es);

/** One more comes out of the dark, if there is one, and room for him in the light; brought by a step, the turn has had its man. */
function oneMore(es: EncSim, s: Json, byStep: boolean): void {
  const { dark, n, room, from } = dataOf(es);
  const now = shiftOf(s);
  if (now.out >= n || es.enc.enemies.length >= room) return;
  keep(es, { ...now, out: now.out + 1, ...(byStep ? { came: es.enc.turn } : {}) });
  addEnemy(es, dark, { origin: arrivalOrigin(es, dark), cast: null, ownStep: null, from });
}

/** The cage asks 1 for each of them on his feet, and never less than 1. */
function lifts(es: EncSim): void {
  const { cage } = dataOf(es);
  const step = progressSteps(es.enc.progress).find((x) => x.key === cage);
  const size = step === undefined || step.filled ? null : stepSize(step.def);
  const grow = size === null ? 0 : Math.max(1, onTheirFeet(es)) - size;
  if (grow !== 0) rewriteStep(es, { step: "key", key: cage }, { grow }, null);
}

/** What a point of your most health is worth to a test player, in health. */
const POINT = 1;

export const cageRule: RoomRule = {
  id: "cage",
  hooks: {
    // The last wave comes in after their turn, and so does whoever stands up again.
    turnStart: lifts,
    turnEnd: (es, s) => {
      if (shiftOf(s).came !== es.enc.turn) oneMore(es, s, false);
    },
  },
  stepFilled: (es, s, step) => {
    const { cage, each } = dataOf(es);
    if (step !== cage) return step === es.enc.progress.optional?.def.key ? undefined : oneMore(es, s, true);
    const n = home(es, s);
    if (n > 0) resolveAtOnce(es, [{ op: "reward", grant: { grant: "maxHp", amount: each * n } }], { src: "case" });
  },
  foes: {
    came: lifts,
    gone: (es, s, _foe, { was }) => {
      if (was.hp > 0 && dataOf(es).men.includes(was.enemy)) keep(es, { ...shiftOf(s), up: shiftOf(s).up + 1 });
      lifts(es);
    },
    traits: (es, _s, foe) => {
      const { men, each } = dataOf(es);
      return es.enc.enemies.some((e) => e.uid === foe && men.includes(e.enemy)) ? [{ id: "nells_man", name: "One of Nell's", says: `On his feet when the cage goes up, he comes home: ${each} more max health. Put him down, and he stays.` }] : [];
    },
  },
  value: (es, s) => POINT * dataOf(es).each * home(es, s),
  comesTo: home,
  observe: (es, s) => {
    const n = home(es, s);
    return { short: n === 0 ? "Nobody to bring up" : `${n} ${n === 1 ? "man" : "men"} to bring up`, sign: { n } };
  },
};
