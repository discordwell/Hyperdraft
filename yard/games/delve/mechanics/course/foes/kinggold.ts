// The King in gold (2026-12-24), one of the three ways he fights at the end. One number is his skin and his blow at once,
// and it stands on his breastplate (`FoeState.n`). What would take less health from him than that does him no harm, but it
// comes off the number; what would take as much or more gets in whole. He strikes as hard as what is left. So a small hit
// makes his blow weaker and opens the way for the next one, whatever the number is, and nobody who hits him at all is ever
// shut out: with one off for each hit, as he had it for a day, a deck of hits of 72 stood before a 75 and got in no more.
//
// After each of his moves he hangs more on, three times as much each time on Hard and twice as much on Regular. His health bar has notches: no hit takes him past the
// next one, and there his number is whole again (`FoeState.whole`), in her Work too. So he opens and closes, however hard
// she hits: at 4000 health the strongest test player's packs had him down in 3 to 6 turns with hits of up to 1600.
//
// Struck three times in one Work he hangs nothing on after his move (2026-12-24). It is the way of a deck of many hits: with
// three to five of them a turn and none over 51 it had taken 700 of his 2000 health when his number was 173, and got in no more.
// So it holds the number where it can still come through, and gives up walls for that; one great hit needs none of it.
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
const him = (x: FoeCtx) => enemyByUid(x.es, x.foe as EnemyUid)!;
const cracksOn = (x: FoeCtx): number => him(x).statuses[CRACKS] ?? 0;

/** What the page draws with his number: how much came `off`, and what it is with everything on him. */
const says = (x: FoeCtx, kind: "chips" | "patched" | "gilds", what: FoeSign["on"], off?: number): void =>
  x.sign(kind, what, goldOn(x), undefined, { whole: x.me.whole!, ...(off === undefined ? {} : { off }) });

/** Whether what would take `n` health gets in, whole; where not, it comes off his number, said of `what`. */
function gold(x: FoeCtx, n: number, what: FoeSign["on"]): boolean {
  if (n <= 0 || n >= goldOn(x)) return true;
  x.me.n = goldOn(x) - n;
  says(x, "chips", what, n);
  return false;
}

/** More on him, on the number as it is and as it is whole. */
function more(x: FoeCtx, n: number): void {
  x.me.n = goldOn(x) + n;
  x.me.whole = (x.me.whole ?? 0) + n;
}

/** The health he has left until his next notch, or until he falls. */
function toNotch(x: FoeCtx): number {
  const { hp, maxHp } = him(x);
  const left = Array.from({ length: GOLD.parts }, (_, i) => Math.floor((maxHp * i) / GOLD.parts)).filter((at) => at < hp);
  return hp - left.at(-1)!;
}

/** At each notch he has come to since this was last asked his number is whole again, unless she has his menders' bucket. */
function closes(x: FoeCtx): void {
  const { hp, maxHp } = him(x);
  const now = Array.from({ length: GOLD.parts - 1 }, (_, i) => Math.floor((maxHp * (i + 1)) / GOLD.parts)).filter((at) => hp <= at).length;
  if (now <= Number(x.me.own?.["past"] ?? 0)) return;
  x.me.own = { ...x.me.own, past: now };
  if (x.es.run.flags.includes(KIT.dew) || goldOn(x) === x.me.whole) return;
  x.me.n = x.me.whole!;
  says(x, "patched", { foe: x.foe });
}

/** How often she has struck him in this Work, up to the `GOLD.strikes` after which he hangs nothing on. */
const strikes = (x: FoeCtx): number => Number(x.me.own?.["struck"] ?? 0);

/** What his Cracks, which bite as his turn starts, have still to take off his number before he strikes. */
const cracksToCome = (x: FoeCtx): number => (x.me.own?.["bitten"] !== x.es.enc.turn && cracksOn(x) < goldOn(x) ? cracksOn(x) : 0);

/** The way of many small hits, in a sentence. */
const HOLDS = "Hit him three times in one Work, and he hangs no more plates on after it.";

export const kinggold: Foe = {
  says: () => `A hit for less than the number on him comes off the number and does him no harm. He hits as hard as the number that is left. At each notch of his health he closes: his number is full again, and the rest of that hit is lost. ${HOLDS}`,
  brief: () => `A hit for less than the number on him comes off the number and does him no harm, and he hits as hard as what is left. ${HOLDS}`,
  more: [
    `The number on his breastplate is ${GOLD.starts[0]} as he comes in, ${GOLD.starts[1]} on Hard. After each of his moves he hangs more plates on: ${GOLD.each[0]} the first time and twice as many each time after, on Hard ${GOLD.each[1]} and ${GOLD.grows[1]} times as many.`,
    "The three strokes under the number fill as your hits land. Hits that come off the number count, and so does each hit of a card that hits more than once. Cracks don't, nor does what your walls strike back in his turn.",
    "A hit for as much as the number or more gets in whole, and the number stays as it is.",
    "Each hit counts by itself, with everything that makes it bigger in it, as Undermined does. So a card that hits three times may open him with the first two and get in with the third.",
    "Cracks count as one hit, all of them together, as his turn starts. So does what a wall strikes back, and a Hall Miner who falls on him.",
    `His health bar has ${GOLD.parts - 1} notches. He closes at each in the middle of your Work too, so your next hit meets the full number. If you have his menders' bucket, the rest of a hit is lost there all the same, but the number stays as low as it is.`,
    "He has no Rise: whatever would give him some puts as much on the number.",
  ],
  // His blow is on his breastplate, in the dark as well.
  seen: true,
  enters: (x) => {
    x.me.n = x.me.whole = GOLD.starts[on(x.hard)];
    x.me.own = { past: 0, hung: 0 };
  },
  // Rise would be a second number beside his: a keepsake of hers gives it as he comes in, and the dark as it draws in.
  readies: (x) => {
    x.me.own = { ...x.me.own, struck: 0 };
    if (x.rise <= 0) return;
    more(x, x.rise);
    changeStacks(x.es, { unit: "enemy", uid: x.foe as EnemyUid }, RISE, -x.rise);
  },
  lets: (x, hit) => {
    // Cracks that bit in her Work may have brought him to a notch.
    closes(x);
    if (x.es.enc.phase === "player" && strikes(x) < GOLD.strikes) {
      x.me.own = { ...x.me.own, struck: strikes(x) + 1 };
      x.sign("struck", { foe: x.foe }, strikes(x));
    }
    return gold(x, x.meets(hit.amount), { card: hit.card }) ? hit.amount : 0;
  },
  most: toNotch,
  loses: (x, n) => {
    if (x.es.enc.phase === "enemy" && n === cracksOn(x)) x.me.own = { ...x.me.own, bitten: x.es.enc.turn };
    if (!gold(x, n, { foe: x.foe })) return 0;
    const most = toNotch(x);
    if (n > most && most < him(x).hp) x.sign("closes", { foe: x.foe }, n - most);
    return Math.min(n, most);
  },
  landed: (x, hit, dealt) => {
    if (dealt.amount > dealt.lost) x.sign("closes", { card: hit.card }, dealt.amount - dealt.lost);
    closes(x);
  },
  blow: (x, as) => ({ amount: goldOn(x) - cracksToCome(x), times: as.times }),
  after: (x) => {
    // What was no hit of hers, the Cracks above all, may have brought him to a notch.
    closes(x);
    if (strikes(x) >= GOLD.strikes) return;
    const hung = Number(x.me.own?.["hung"] ?? 0);
    x.me.own = { ...x.me.own, hung: hung + 1 };
    more(x, GOLD.each[on(x.hard)] * GOLD.grows[on(x.hard)] ** hung);
    says(x, "gilds", { foe: x.foe });
  },
  // What his moves strike for in the content is his number as he comes in, once and twice by turns.
  blows: (x) => (goldOn(x) - GOLD.starts[on(x.hard)]) * 1.5,
};
