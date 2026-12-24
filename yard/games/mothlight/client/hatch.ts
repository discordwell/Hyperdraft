// An egg that hatches: who comes out of which, so that it stands where the egg stood.

import type { EnemyId, EnemyView } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { Trait } from "../mechanics/foes.ts";

/** What comes out of a foe of this kind, if it is an egg. */
export const outOf = (enemy: EnemyId): EnemyId | null => (game.content.enemies[enemy]?.mech?.["foes"] as unknown as readonly Trait[] | undefined)?.find((t) => t.is === "hatches")?.into ?? null;

/** The eggs of `before` that have hatched by `after`, each with who came out of it. Both come and go in the order the eggs stood in. */
export function hatched<T extends Pick<EnemyView, "uid" | "enemy">>(before: readonly T[], after: readonly T[]): readonly { readonly egg: T; readonly out: T }[] {
  const eggs = before.filter((e) => outOf(e.enemy) !== null && !after.some((x) => x.uid === e.uid));
  const came = after.filter((e) => eggs.some((x) => outOf(x.enemy) === e.enemy) && !before.some((x) => x.uid === e.uid));
  // One that broke in the same step, before the others hatched, is an egg of nobody's.
  return came.flatMap((out, i) => { const egg = eggs[eggs.length - came.length + i]; return egg === undefined ? [] : [{ egg, out }]; });
}

/** Two who came out of Old Blackback's eggs stand on either side of her, as the eggs did; the rules have them after her. */
export function seated<T extends Pick<EnemyView, "enemy">>(foes: readonly T[]): readonly T[] {
  const [old, one, other] = foes;
  return foes.length === 3 && old!.enemy === "moth_1_nest" && one!.enemy === "moth_1_gull" && other!.enemy === "moth_1_gull" ? [one!, old!, other!] : foes;
}
