// The Deep End: one of the ways Lord Alabaster fights (docs/yard/only-skating/bosses.md, which has the why and the
// counts). He stands on the far side of the pool with his carts, alone, and what she is up against is how deep she has
// gone: one number counts both her landing and his blow. So it asks how much of it her Block and her Grip will hold.

import type { EnemyUid } from "../../../../packages/core/src/index.ts";
import { enemyDef, enemyMaxHp } from "../../../../packages/core/src/index.ts";
import { foe } from "../../content/keys.ts";
import { REGULAR } from "../../content/level.ts";
import { ask, askN } from "./asks-lasts.ts";
import type { SpotAt, SpotRow } from "./spot-verbs.ts";
import { acts, costs, figure, isHard, kindOf, moved, placeCostsHer, wordsOnly, waits, wakes } from "./spot-verbs.ts";

/**
 * His numbers on Hard; Regular's shares of them are the act's (content/level.ts). `blow` is what a cart hits her for on the
 * first step, and as much again for each step under it; `sand` the same of what runs in past her Block. A deck that has a
 * hundred Block a turn feels only the sand, one that has none the whole of it: turn `sand` for the first, `blow` for the second.
 * `bottom` is the step from which he stays down when he falls; above it he gets back up, every time, with `again` of his whole
 * health. So every deck goes down there once, whatever it deals: before, one that dealt eight thousand in a turn never saw step 3.
 */
export const DEEP = { hp: ask("steps") ? askN("steps.hp", 2_000) : 6_000, blow: askN("deep.blow", 12), sand: askN("deep.sand", 4), bottom: 3, again: 1 / 3 } as const;
/** ASK=steps: how often he has to be felled, each time from another step, and the steps he has filled in (`now.on` past the first). */
const LIVES = askN("steps.lives", 3);
const closed = ({ now }: Pick<SpotAt, "now">): readonly number[] => now.on.slice(1);
/** The same on Regular, as the act's level makes them: for the words alone. */
const blowOf = (hard: boolean): number => (hard ? DEEP.blow : Math.round(DEEP.blow / 2));
const sandOf = (hard: boolean): number => (hard ? DEEP.sand : Math.round(DEEP.sand / 2));

/** The step she is on, from 1 at the top. There is no last one. */
const stepOf = ({ now }: Pick<SpotAt, "now">, rides = now.n): number => {
  if (!ask("steps")) return rides + 1;
  // The steps still open, from the top: a ride goes on to the next of them.
  let step = 0;
  for (let left = rides + 1; left > 0; ) if (!closed({ now }).includes(++step)) left--;
  return step;
};
/** What he gets back up with when he falls above the bottom step: in the wiki's words, and in the fight. */
const upOf = (hard: boolean): number => Math.ceil(Math.round(DEEP.hp * (hard ? 1 : REGULAR.hp)) * DEEP.again);
const upWith = ({ es }: Pick<SpotAt, "es">): number => Math.ceil(enemyMaxHp(es.game, es.run, enemyDef(es.game.content, foe("lord_deep"))) * DEEP.again);
const himOf = ({ es }: Pick<SpotAt, "es">): EnemyUid | null => (kindOf(es, "lord_deep")[0] as EnemyUid | undefined) ?? null;
/** Whether he holds the first cart back because she landed (`on`): it is hers again if she rides after all. */
const HELD = 1;

/** How far down the pool's wall has her, for the stage: 0 at the top, nearer 1 with every step and never there; and the steps down it stands for (client/skin/spots/deep.ts). */
export const depthAt = (down: number): number => down / (down + 1);
export const downFrom = (at: number): number => at / (1 - at);

// The owner's pick of three rules, 2026-12-23; the sentence is his page's.
const DEEPER = "Each ride goes a step deeper: your landing and his blow count ×2, ×3, ×4.";

export const DEEP_POOL: SpotRow = {
  says: ask("steps") ? `Each ride is a step deeper: ×2, ×3, ×4. He fills in the step he falls from.` : DEEPER,
  ahead: `If he falls before step ${DEEP.bottom}, he gets back up. ${DEEPER}`,
  rule: (hard) => `You start at the top of the pool, on step 1. Each time you ride on you go a step deeper, and there is no last step. On step 2 your landing counts ×2, on step 3 ×3, and so on. Every turn Lord Alabaster tips a cart of sand over you: a hit of ${blowOf(hard)} on step 1, ${blowOf(hard) * 2} on step 2, ${blowOf(hard) * 3} on step 3. Some of the sand gets past your Block as well: ${sandOf(hard)} health on step 1, ${sandOf(hard) * 2} on step 2, ${sandOf(hard) * 3} on step 3. A landing takes you back up to step 1 before he tips it. On turn 1 he tips it only if you ride on. When he falls while you are on step ${DEEP.bottom} or deeper, he stays down. When he falls while you are higher up, he gets back up with ${upOf(hard)} health.`,
  more: (hard) => `Some of the sand gets past your Block: ${sandOf(hard)} health a step. Fell him from step ${DEEP.bottom} or deeper, or he gets back up.`,
  name: "Deeper",
  thing: "deep",
  // The price on it is a landing's, as in every place's sign: one step's sand, and none on turn 1.
  sign: (hard, at) => figure(at === null ? "×2 ×3 ×4" : `×${stepOf(at)}`, [wordsOnly({ does: "strikes" }), wordsOnly({ does: "harder" }), ...(at?.es.enc.turn === 1 ? [] : [costs(sandOf(hard))])]),
  pays: [],
  allFight: true,
  again: true,
  boss: "lord_deep",
  multiplies: (at) => ({ n: stepOf(at), words: `on step ${stepOf(at)}` }),
  does: (at, end) => (end.t === "ride" ? { n: at.now.n + 1, step: true, name: `×${stepOf(at, at.now.n + 1)}`, says: `Down to step ${stepOf(at, at.now.n + 1)}: your next landing counts ×${stepOf(at, at.now.n + 1)}.` } : null),
  did: (at) => {
    at.now.n += 1;
    const him = himOf(at);
    if (him !== null && at.now.on[0] === HELD) wakes(at.es, him);
    at.now.on = ask("steps") ? [0, ...closed(at)] : [];
  },
  ended: (at) => {
    const { es, now } = at, him = himOf(at);
    if (now.n > 0) {
      now.n = 0;
      moved(es, 0, 0, () => "Back up to the top.");
    }
    // Nothing falls on her on turn 1 that she didn't ride into.
    if (es.enc.turn === 1 && him !== null && waits(es, him)) now.on = [HELD, ...closed(at)];
  },
  turnStarts: ({ now }) => void (now.on = ask("steps") ? [0, ...now.on.slice(1)] : []),
  ...(ask("steps")
    ? {
        gone: (at: SpotAt, uid: number): void => void (uid !== (himOf(at) as number | null) || (at.now.on = [at.now.on[0] ?? 0, ...closed(at), stepOf(at)])),
      }
    : {}),
  turnEnds: (at) => {
    const him = himOf(at);
    if (him === null || at.es.enc.outcome !== null || !acts(at.es, him)) return;
    moved(at.es, stepOf(at), 1, () => `He tips a cart over you, for ${stepOf(at) === 1 ? "one step" : `${stepOf(at)} steps`}.`, him, "cart");
    placeCostsHer(at, stepOf(at) * sandOf(isHard(at.es)));
  },
  rises: (at, enemy) => {
    if (enemy !== foe("lord_deep")) return null;
    if (ask("steps")) return { yet: Array.from({ length: Math.max(0, LIVES - 1 - closed(at).length) }, () => DEEP.hp), whole: (LIVES - 1) * DEEP.hp, says: `He has to fall from ${LIVES} different steps.` };
    const back = upWith(at);
    return { yet: stepOf(at) >= DEEP.bottom ? [] : [back], whole: 0, says: `When he falls he gets back up with ${back} health, unless you are on step ${DEEP.bottom} or deeper.` };
  },
  attack: (at, uid, as) => (uid === himOf(at) ? { ...as, amount: as.amount * stepOf(at) } : null),
  at: ({ now }) => depthAt(now.n),
  things: () => ({ cart: 0 }),
  note: (at) => (ask("steps") ? `Step ${stepOf(at)}${closed(at).length === 0 ? "" : `; filled in: ${closed(at).join(", ")}`}` : at.now.n === 0 ? null : `Step ${stepOf(at)}`),
};
