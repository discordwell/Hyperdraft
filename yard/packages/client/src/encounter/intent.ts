// Reading an intent's parts (core's IntentView.parts) for the screen until the
// redraw draws them as glyphs (ui-v2 D1 to D5). The client never computes a
// number: each one here is the engine's, as it lands if you end your turn now.

import type { IntentView, StatusId } from "@yard/core";

/** Its first hit on you, as the screen drew an attack before parts: per hit and how many; null when it has none or lands none. */
export function hitOf(i: IntentView): { readonly perHit: number; readonly hits: number } | null {
  for (const p of i.parts) if (p.part === "hit" && p.hits > 0) return { perHit: p.perHit, hits: p.hits };
  return null;
}

const NAMES: Readonly<Record<StatusId, string>> = { grit: "Grit", exposed: "Exposed", shaken: "Shaken", bleeding: "Bleeding" };

/** Rule 47: the statuses its hits count that differ from the screen's, in words ("its Grit 2", "your Exposed 0"). */
export function byThenWords(i: IntentView): string[] {
  return i.parts.flatMap((p) => (p.part === "hit" ? p.byThen.map((b) => `${b.on === "you" ? "your" : "its"} ${NAMES[b.status]} ${b.stacks}`) : []));
}
