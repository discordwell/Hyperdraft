// Who can still come into a fight after the foes who stand in it: what a foe breaks into, falls into or comes back as
// (mechanics/foes.ts). The stage builds their bodies while you think, so nobody's coming holds the page still.

import type { EnemyId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { Rise, Trait } from "../../mechanics/foes.ts";
import { roomOn } from "../../mechanics/foes.ts";

const traitsOf = (id: EnemyId): readonly Trait[] => (game.content.enemies[id]?.mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? [];
const all = (r: Rise): readonly EnemyId[] => ("held" in r ? [...r.held, ...r.spent] : r);

/** Whom one foe leaves behind it, each as often as it can come at once, in the order they come. */
function heirsOf(id: EnemyId): readonly EnemyId[] {
  return traitsOf(id).flatMap((t): readonly EnemyId[] => {
    switch (t.is) {
      case "splits": return [t.into, t.into];
      case "rights": return [id];
      case "falls": return Array.from({ length: t.count }, () => t.into);
      case "joins": return [t.into];
      case "hatches": return [t.into];
      case "twin": return Object.values(game.content.enemies).filter((e) => e.id !== id && traitsOf(e.id).some((x) => x.is === "twin")).map((e) => e.id);
      case "returns": return t.then.flatMap(all);
      default: return [];
    }
  });
}

/** What is left of a keeper's way, where those standing are a shape it came back in. */
function rest(ids: readonly EnemyId[]): readonly EnemyId[] {
  for (const e of Object.values(game.content.enemies)) for (const t of traitsOf(e.id)) {
    const at = t.is === "returns" ? t.then.findIndex((r) => all(r).some((id) => ids.includes(id))) : -1;
    if (t.is === "returns" && at >= 0) return t.then.slice(at + 1).flatMap(all);
  }
  return [];
}

const DIFFICULTIES = ["regular", "hard"] as const;
/** The second wave of the rooms of this act that those standing could be the first of, or what the first left as it fell: of its
    last rooms at a `keeper`, and of the others elsewhere. */
const wave = (ids: readonly EnemyId[], act: number, keeper: boolean): readonly EnemyId[] =>
  Object.values(game.content.cases).filter((c) => c.act === act && (c.tier === "boss") === keeper && ids.every((id) => c.enemies.some((e) => e.enemy === id || heirsOf(e.enemy).includes(id)))).flatMap((c) => DIFFICULTIES.flatMap((hard) => roomOn(c, hard)?.then ?? []).flatMap(all));

/** `keeper`: the fight is an act's last. A chorister is met in others too, and brings no bell there. */
export const comingAfter = (ids: readonly EnemyId[], act: number, keeper: boolean): readonly EnemyId[] => [...ids.flatMap(heirsOf), ...(keeper ? rest(ids) : []), ...wave(ids, act, keeper)];
