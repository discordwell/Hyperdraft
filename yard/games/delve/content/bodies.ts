// The bodies of You Broke It, You Keep It (deals/you-broke-it.ts): each foe of the pack as the wall it becomes once he
// fells it, with the health it has on Hard, where deals are played. Only a run under the deal holds these cards. A foe
// the noise sends comes in heavier at each noise level, so it has a body for each: since 2026-12-24 none it sent joins the
// deck, and a run saved before holds those that did.

import type { ActionCardDef, CardFace, EnemyDef } from "../../../packages/core/src/index.ts";
import { cardId, enemyMaxHp } from "../../../packages/core/src/index.ts";
import type { CourseCardData } from "../mechanics/types.ts";
import { heavier } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { CASES } from "./fights.ts";
import { ENEMIES } from "./foes.ts";
import { HARD } from "./hard.ts";

/** The noise levels a foe has a body for; one louder still leaves the last. */
const LEVELS = 8;

const FACE: CardFace = { cost: 1, keywords: [], effect: [] };
const SENT = new Set(CASES.map((c) => (c.mech?.["noise"] as { readonly sends?: string } | undefined)?.sends));

const healthOf = (e: EnemyDef): number => enemyMaxHp({ content: { economy: { hard: HARD } } }, { difficulty: "hard" }, e);

function bodyDef(e: EnemyDef, level: number): ActionCardDef {
  const wall = { health: { m: 0, plus: heavier(NOISE_TUNING, healthOf(e), level) }, mend: { m: 0, plus: 0 }, fall: "leaves" } as const;
  const course = { kind: "stands", arch: "mason", feeds: "wall", body: e.id, ops: [], wall } satisfies CourseCardData;
  // Rarity "starter": no found card, so it earns no draw, and no offer shows it. No one takes it out of the deck.
  return { id: cardId(`${e.id}_body${level === 1 ? "" : `_${level}`}`), name: e.name, rarity: "starter", archetype: "neutral", type: "skill", symbols: [], base: FACE, upgraded: FACE, mech: { course }, kept: "every" };
}

export const BODIES: readonly ActionCardDef[] = ENEMIES.flatMap((e) => Array.from({ length: SENT.has(e.id) ? LEVELS : 1 }, (_, i) => bodyDef(e, i + 1)));
