// The King in gold (2026-12-24), one of the three ways he fights at the end. One number is his skin and his blow at once,
// and it stands on his breastplate (`FoeState.n`). Whatever would take less health from him than that does nothing, but it
// knocks a plate off, and the number is one less. What does as much or more gets in whole. He hangs more plates on
// after each of his moves, and his menders some at each notch of his health, in her Work too: so small hits make his blow
// weaker and open the way for a big one, and a Work that comes past a notch meets a harder man.
//
// There is one way in (`gold`), and everything of hers that hurts him takes it: a hit laid, from a thing that stands, from a
// wall as he strikes it or from her Guard (`lets`), and what is no hit, his Cracks and a man who falls on him (`loses`).

import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { changeStacks, enemyByUid } from "../../../../../packages/core/src/index.ts";
import { GOLD } from "../../../content/act3/foes.ts";
import { KIT } from "../../../content/kit.ts";
import { CRACKS, RISE } from "../../../content/statuses.ts";
import type { FoeSign } from "../../types.ts";
import type { Foe, FoeCtx } from "./foe.ts";

const on = (hard: boolean): 0 | 1 => (hard ? 1 : 0);
const goldOn = ({ me }: FoeCtx): number => me.n ?? 0;

/** Whether what would take `n` health gets in, whole; where not, it knocks a plate off him, said of `what`. */
function gold(x: FoeCtx, n: number, what: FoeSign["on"]): boolean {
  if (n >= goldOn(x)) return true;
  x.me.n = goldOn(x) - 1;
  x.sign("chips", what, x.me.n);
  return false;
}

function hangs(x: FoeCtx, more: number, as: "gilds" | "patched"): void {
  x.me.n = goldOn(x) + more;
  x.sign(as, { foe: x.foe }, x.me.n);
}

/** How many notches of his bar his health is at or under. */
function behind({ es, foe }: FoeCtx): number {
  const { hp, maxHp } = enemyByUid(es, foe as EnemyUid)!;
  return Array.from({ length: GOLD.parts - 1 }, (_, i) => i + 1).filter((i) => hp * GOLD.parts <= maxHp * i).length;
}

/** At each notch he has come past since this was last asked his menders hang gold on him, unless she has their bucket. */
function patched(x: FoeCtx): void {
  const now = behind(x), was = Number(x.me.own?.["past"] ?? 0);
  if (now <= was) return;
  x.me.own = { ...x.me.own, past: now };
  if (!x.es.run.flags.includes(KIT.dew)) hangs(x, GOLD.patch[on(x.hard)] * (now - was), "patched");
}

const cracksOn = (x: FoeCtx): number => enemyByUid(x.es, x.foe as EnemyUid)?.statuses[CRACKS] ?? 0;

/** Whether his Cracks, which bite as his turn starts, have still to knock a plate off him before he strikes. */
const cracksToCome = (x: FoeCtx): boolean => x.me.own?.["bitten"] !== x.es.enc.turn && cracksOn(x) > 0 && cracksOn(x) < goldOn(x);

export const kinggold: Foe = {
  says: () => "A hit for less than the number on him does nothing but knock a plate off, and the number falls by 1. He hits as hard as the number.",
  more: [
    `The number on his breastplate is ${GOLD.starts[0]} as he comes in, ${GOLD.starts[1]} on Hard. After each of his moves he hangs more plates on: ${GOLD.each[0]} more, ${GOLD.each[1]} on Hard.`,
    "What does as much as the number or more gets in whole, and the number stays as it is.",
    "Each hit counts by itself, with everything that makes it bigger in it, as Undermined does. So a card that hits three times for less knocks three plates off.",
    "Cracks count as one hit, all of them together, as his turn starts. So does what a wall strikes back, and a Hall Miner who falls on him.",
    `His health bar has ${GOLD.parts - 1} notches. As he comes past one, in the middle of your Work too, his menders hang ${GOLD.patch[0]} more on him, ${GOLD.patch[1]} on Hard, unless you have their bucket.`,
    "He has no Rise: whatever would give him some puts as much on the number.",
  ],
  // His blow is on his breastplate, in the dark as well.
  seen: true,
  enters: (x) => {
    x.me.n = GOLD.starts[on(x.hard)];
    x.me.own = { past: 0 };
  },
  // Rise would be a second number beside his: a keepsake of hers gives it as he comes in, and the dark as it draws in.
  readies: (x) => {
    if (x.rise <= 0) return;
    x.me.n = goldOn(x) + x.rise;
    changeStacks(x.es, { unit: "enemy", uid: x.foe as EnemyUid }, RISE, -x.rise);
  },
  lets: (x, hit) => (gold(x, x.meets(hit.amount), { card: hit.card }) ? hit.amount : 0),
  loses: (x, n) => {
    if (x.es.enc.phase === "enemy" && n === cracksOn(x)) x.me.own = { ...x.me.own, bitten: x.es.enc.turn };
    return gold(x, n, { foe: x.foe }) ? n : 0;
  },
  landed: patched,
  blow: (x, as) => ({ amount: goldOn(x) - (cracksToCome(x) ? 1 : 0), times: as.times }),
  after: (x) => {
    // What was no hit of hers, the Cracks above all, may have brought him past a notch.
    patched(x);
    hangs(x, GOLD.each[on(x.hard)], "gilds");
  },
  // What his moves strike for in the content is his number as he comes in.
  blows: (x) => goldOn(x) - GOLD.starts[on(x.hard)],
};
