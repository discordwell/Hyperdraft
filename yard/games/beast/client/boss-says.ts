// What the last fight of an act says of itself, one thing in the same words wherever a map shows it (2026-12-24, as asked:
// the Doorman's paper, his stop and his picture at the end of the run's line had three): how its boss plays, and in the
// run's last act how the Doorman comes this time (content/act3/ways.ts).

import type { CaseDef, EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { caseSlots } from "../../../packages/core/src/index.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { WAYS } from "../content/act3/ways.ts";
import { freeCards } from "../mechanics/cage/bag.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { saysOf } from "../mechanics/cage/foes/index.ts";
import type { GateWay } from "../mechanics/types.ts";
import { firstSentence } from "./plate-signs.ts";

/**
 * The boss of an act's last fight, `kase` (grid.tsx `planLast`), as his page names him: the thing of it that comes by no
 * flag (a thing let out of a hard room comes by its flag) and is a boss, else the first such thing, by its fixed cast name
 * or its enemy's, and its figure's art key. Null where the act has no last fight.
 */
export function bossOf(g: Game, kase: CaseDef | undefined): { readonly name: string; readonly figure: string } | null {
  if (kase === undefined) return null;
  const slots = caseSlots(kase).filter((slot) => slot.ifFlag === undefined);
  const slot = slots.find((x) => g.content.enemies[x.enemy]?.role === "boss") ?? slots[0];
  if (slot === undefined) return null;
  return { name: slot.cast?.cast === "fixed" ? slot.cast.name : (g.content.enemies[slot.enemy]?.name ?? ""), figure: `enemy/${slot.enemy}` };
}

/** How the Doorman comes in `kase`, or null in a fight that is not his. */
export const wayIn = (g: Game, kase: CaseDef | undefined): GateWay | null => ((of) => (of?.fight === "doorman" ? of.comes : null))(kase === undefined ? undefined : caseDataOf(g, kase.id).gate);

/** What he says of himself when pointed at. */
export function comesTip(g: Game, way: GateWay): TipWords & { readonly line: string } {
  const free = freeCards(g);
  return { title: "Your last fight: the Doorman", line: `${WAYS[way].says}${free === null ? "" : ` He lets ${free} cards in free, and each one over makes every hit of his 1 harder.`}` };
}

/** What an act's last fight, `kase`, says when pointed at: the Doorman as he comes, else its boss and how it plays. Null in an act with no last fight. */
export function bossSays(g: Game, kase: CaseDef | undefined): (TipWords & { readonly line: string }) | null {
  const way = wayIn(g, kase), boss = bossOf(g, kase);
  if (way !== null) return comesTip(g, way);
  if (boss === null) return null;
  const id = boss.figure.replace(/^enemy\//, "");
  const trait = (g.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[id]?.traits?.[0];
  return { title: `Boss: ${boss.name}`, line: saysOf(id, false) ?? (trait === undefined ? "" : firstSentence(trait.says)) };
}
