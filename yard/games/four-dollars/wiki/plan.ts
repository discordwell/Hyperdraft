// What a run of Harrow, 1931 is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`). The board of
// cases, the days off and what each case pays are read from the pack.

import type { RelicDef } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanLook } from "../../../packages/wiki/src/plan/look.ts";
import { ON_PAPER } from "../../../packages/wiki/src/plan/look.ts";

/** His wiki is a case's file, paper with ink on it, where his table is dark: the light words of the one can't be read on the other. */
export const look: PlanLook = ON_PAPER;
/** In the wiki's frame too, on the frame's own ground: the frame's bar would be his marker's yellow, and a cell's light number can't be read on that. */
export const css = `:root.pl-in { ${Object.entries(ON_PAPER).filter(([of]) => of !== "paper").map(([of, ink]) => `--pl-${of}: ${ink};`).join(" ")} }`;

const { economy, relics } = noir.content;
const onRoad = (r: RelicDef): boolean => r.rarity !== "boss" && r.rarity !== "fence" && (r.place === undefined || (r.place.at === "case" && r.place.too === true));

export const own: OwnPlan = {
  taken: "No case has gone sour, a case that pays by how it ends is ended for its cards, and none of these is counted: what you find by an extra step, what a morning's visitor asks or gives, what you ask for on the telephone, and the one boss relic in each act that can come sooner, on a hard case's table or among a visitor's relics.",
  // Without the road's finds (content `RelicDef.found`), which `taken` names: with them the reader's browser works a minute at
  // one relic's chance, where it works seconds, and hardly any draw is one.
  pools: { found: { leaves: "left", holds: Object.values(relics).filter(onRoad).map((r) => ({ id: `r:${r.id}`, weight: economy.relicOdds![r.rarity as "common" | "uncommon" | "rare"] })) } },
  // A case he has closed is not dealt again, and most of Act 2's hard ones have a relic of their own on the table (relics/tables.ts).
  stops: { hard: { once: true } },
};
