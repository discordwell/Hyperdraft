// The four dark gods' Bailiffs (T4 unit acts, round 4, 2026-12-20; mechanic synthesis 2.8 and 3, story 3.2 and 3.3).
// Each kind of trick is a god's (LN624: spin the Carver's, grind the Scab's, flip the Kick's, Hands the Catch's), every
// blessing is a debt to its god, and the god's Bailiff collects it in the coin the blessing was given (LN577):
//
// - the Carver's hits half again as hard (he takes back the cut);
// - the Scab's first rots half the Block she holds (the crust);
// - the Kick's, if it gets through, stops her flips saving anything at this turn's decay (the thrill);
// - the Catch's, if it gets through, takes 1 Grip (the hold).
//
// No manner takes a symbol or a point off her line (L62; promise 26). Each is a hit word on his hook, `due-<kind>`
// (types.ts `dueFlag`): the debt reads the Scab's before Block, the line reads the Kick's and the Catch's after the hit
// (types.ts `HitFlag`). The Carver's is in his face: his hook is half again a plain Bailiff's.
//
// These are the Bailiffs at their face. One who stands in a room of his own (Act 3's *The Bailiffs*) is the act's, by the
// debt's numbers: its health, and its first hit doubling each turn he stands. A debt's own Bailiff comes in through the debt (mechanics/debt/bailiff.ts): it sets his health at his arrival (core `addEnemy`'s `hp`) and puts the
// rest of his hit, by act, by the blessings she held and doubling each turn he stands, on him as `dues` (types.ts
// `STATUS`), over this face. The pack adds `bailiffDefs()` to its enemies.

import type { EnemyDef } from "../../../packages/core/src/index.ts";
import { gods } from "../bible/story.ts";
import { MANNER } from "../mechanics/debt/manner.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { Kind } from "../mechanics/types.ts";
import { KINDS, dueFlag } from "../mechanics/types.ts";
import { foeDefOf, hit, move } from "./act1.ts";
import type { FoeKey } from "./keys.ts";

/** Each god's Bailiff, by the god's kind (content/keys.ts). */
export const BAILIFF_OF: Readonly<Record<Kind, FoeKey>> = { spin: "bailiff_spin", grind: "bailiff_grind", hands: "bailiff_hands", flip: "bailiff_flip" };

/** What a Bailiff's hit does while he stands (`debt/bailiff.ts` `sizeHits`), as his trait says it from his first turn; null: the rails', who are no god's and stand in the Last Park alone. */
export const doubles = (k: Kind | null): string => {
  const [, early, late] = DEBT_TUNING.bailiff.most.map((n) => Math.round(n * (k === "spin" ? DEBT_TUNING.manners.cut : 1)));
  return k === null ? `His hook doubles each turn he stands, up to ${late}.` : `His hook doubles each turn he stands, up to ${early}, and ${late} from Act 3 on.`;
};

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** A god's Bailiff's name, by the god's (story `gods`): "The Carver's Bailiff". */
export const bailiffName = (k: Kind): string => `${cap(gods[k].name)}'s Bailiff`;

/** His hook at his face: Act 1's first hit (synthesis 3), the Carver's half again (2.8's cut). */
export const faceHit = (k: Kind): number => Math.round(DEBT_TUNING.bailiff.hit[0] * (k === "spin" ? DEBT_TUNING.manners.cut : 1));

/** The four Bailiffs at their face: Act 1's health, one hook in his god's coin, and his god under the debt. */
export function bailiffDefs(): readonly EnemyDef[] {
  return KINDS.map((k) =>
    foeDefOf(
      BAILIFF_OF[k],
      {
        name: bailiffName(k),
        hp: DEBT_TUNING.bailiff.hp[0],
        cycle: [move("Hook", "hook", hit(faceHit(k), dueFlag(k)))],
        traits: [{ id: `collects_${k}`, name: cap(gods[k].name), says: `${MANNER[k]} ${doubles(k)}` }],
      },
      { debt: { god: k } },
    ),
  );
}
