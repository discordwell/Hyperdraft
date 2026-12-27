// Whom the foes will hit, while Look Over There holds: a ring on the water round that one, a foe or Pip, from the moment the
// card is over somebody until your next turn. It is read off the turn's end played out, and not off the Flame of now
// (mechanics/wick.ts `luredThen`): a turn ended on 1 energy gives you Flame before they strike.

import type { EncounterView } from "../../../packages/core/src/index.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { wickOf } from "../mechanics/wick.ts";
import type { After } from "./outcome.tsx";
import type { Placed } from "./table.tsx";
import { HERO, enemyId } from "./table.tsx";

type At = { readonly id: string; readonly name: string; readonly would: boolean };
/** Each they would hit as things stand, and as the one play held would leave them: more than one where one falls or gains Flame between two blows. */
export function luredBy(enc: EncounterView, then: After | null): readonly At[] {
  const now = wickOf(enc)?.lured ?? [], to = then === null ? now : wickOf(then.enc)?.lured ?? [];
  return [...new Set(to)].map((x) => ({ id: x === "you" ? HERO : enemyId(x), name: x === "you" ? "you" : enc.enemies.find((e) => e.uid === x)?.name ?? "a foe", would: !now.includes(x) }));
}

export function Lured({ lured, at }: { readonly lured: At; readonly at: Placed | undefined }) {
  const tip = useTip({ title: `The foes hit ${lured.name}`, line: "Until your next turn they hit whoever has the most Flame. If you have as much as any of them, it is you." }, { focusable: false });
  if (at === undefined) return null;
  const w = Math.max(at.plate.w * 0.62, Math.min(at.plate.w * 1.05, at.height * 0.92));
  return <div {...tip} className="lured" data-lured={lured.id} data-would={lured.would ? "" : undefined} role="img" aria-label={`The foes hit ${lured.name}`} style={{ left: at.feet.x - w / 2, top: at.feet.y - w * 0.15, width: w, height: w * 0.27 }} />;
}
