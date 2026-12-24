// The Deep Pool: one of the ways Lord Alabaster fights (docs/yard/only-skating/bosses.md, which has the why and the
// counts). He stands on the far side of the pool with his carts, alone, and what she is up against is how deep she has
// gone: one number counts both her landing and his blow. So it asks how much of it her Block and her Grip will hold.

import type { EnemyUid } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import type { SpotAt, SpotRow } from "./spot-verbs.ts";
import { acts, figure, isHard, kindOf, moved, waits, wakes } from "./spot-verbs.ts";

/** His numbers on Hard; Regular's shares of them are the act's (content/level.ts). `blow` is what a cart hits her for on the first step, and as much again for each step under it: the one to turn for a harder or a kinder fight. */
export const DEEP = { hp: 10_000, blow: 26 } as const;
/** The same on Regular, as the act's level makes them: for the words alone. */
const blowOf = (hard: boolean): number => (hard ? DEEP.blow : Math.round(DEEP.blow / 2));

/** The step she is on, from 1 at the top. There is no last one. */
const stepOf = ({ now }: Pick<SpotAt, "now">): number => now.n + 1;
const himOf = ({ es }: Pick<SpotAt, "es">): EnemyUid | null => (kindOf(es, "lord_deep")[0] as EnemyUid | undefined) ?? null;
/** Whether he holds the first cart back because she landed (`on`): it is hers again if she rides after all. */
const HELD = 1;

/** How far down the pool's wall has her, for the stage: 0 at the top, nearer 1 with every step and never there; and the steps down it stands for (client/skin/spots/deep.ts). */
export const depthAt = (down: number): number => down / (down + 1);
export const downFrom = (at: number): number => at / (1 - at);

export const DEEP_POOL: SpotRow = {
  // The owner's pick of three rules, 2026-12-23; the sentence is his page's.
  says: "Each ride goes a step deeper: your landing and his blow count ×2, ×3, ×4.",
  rule: (hard) => `You start at the top of the pool, on step 1. Each time you ride on you go a step deeper, and there is no last step. On step 2 your landing counts ×2, on step 3 ×3, and so on. Lord Alabaster tips a cart over you every turn, for ${blowOf(hard)} on step 1, ${blowOf(hard) * 2} on step 2, ${blowOf(hard) * 3} on step 3. A landing takes you back up to step 1 before he tips it. On turn 1 he tips it only if you ride on.`,
  more: "A landing takes you back up to the top before he tips his cart. On turn 1 he tips it only if you ride on.",
  name: "Deeper",
  thing: "deep",
  sign: (_, at) => figure(at === null ? "×2 ×3 ×4" : `×${stepOf(at)}`, [{ does: "strikes" }, { does: "harder" }]),
  pays: [],
  allFight: true,
  again: true,
  boss: "lord_deep",
  multiplies: (at) => ({ n: stepOf(at), words: `on step ${stepOf(at)}` }),
  does: (at, end) => (end.t === "ride" ? { n: at.now.n + 1, step: true, name: `×${stepOf(at) + 1}`, says: `Down to step ${stepOf(at) + 1}: your next landing counts ×${stepOf(at) + 1}.` } : null),
  did: (at) => {
    at.now.n += 1;
    const him = himOf(at);
    if (him !== null && at.now.on[0] === HELD) wakes(at.es, him);
    at.now.on = [];
  },
  ended: (at) => {
    const { es, now } = at, him = himOf(at);
    if (now.n > 0) {
      now.n = 0;
      moved(es, 0, 0, () => "Back up to the top.");
    }
    // Nothing falls on her on turn 1 that she didn't ride into.
    if (es.enc.turn === 1 && him !== null && waits(es, him)) now.on = [HELD];
  },
  turnStarts: ({ now }) => void (now.on = []),
  turnEnds: (at) => {
    const him = himOf(at);
    if (him !== null && at.es.enc.outcome === null && acts(at.es, him)) moved(at.es, stepOf(at), 1, () => `He tips a cart over you, for ${stepOf(at) === 1 ? "one step" : `${stepOf(at)} steps`}.`, him, "cart");
  },
  attack: (at, uid, as) => (uid === himOf(at) ? { ...as, amount: as.amount * stepOf(at) } : null),
  at: ({ now }) => depthAt(now.n),
  things: () => ({ cart: 0 }),
  note: (at) => (at.now.n === 0 ? null : `Step ${stepOf(at)}`),
};
