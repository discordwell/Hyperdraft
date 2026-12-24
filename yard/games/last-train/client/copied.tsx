// The copies a foe has cast of her carriages (rail/copies.ts draws them), to a pointer and a held finger: whose each is
// and when it goes, and over it, on a turn the copies hit, what it adds to the hit as the lever stands.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { goesUnder } from "./layout.tsx";
import type { FoeSpot, TrainLayout } from "./shape.tsx";

/** Whoever goes under her train with one of its own, by the kinds of the foes there; or null. */
export const casterOf = (l: TrainLayout, kindOf: (uid: number) => string | undefined): FoeSpot | null => l.foes.find((f) => goesUnder(kindOf(f.uid) ?? "")) ?? null;

/** A copy stands under its carriage, on its caster's own line, as large as the carriage. */
export function copyRect(car: Rect, caster: Pick<FoeSpot, "feet">): Rect {
  const h = Math.min(car.h, 0.8 * car.w);
  return { x: car.x, y: caster.feet.y - h, w: car.w, h };
}

/** What a copy says of itself; `gives`: what it adds to the hit this turn, null on a turn the copies don't hit. */
export const copyWords = (name: string, gives: number | null): TipWords => ({
  title: `Copy of ${name}`,
  line: `${gives === null ? `On the turns the copies hit, it hits you for half the damage ${name} deals.` : `It hits you for ${gives} this turn: half the damage ${name} deals.`}\nIt goes when ${name} goes.`,
});

/** The share's own plate, over the copy: how high it is, and its gap to it. The hand's cards rise over what stands lower. */
const SHARE = { h: 26, gap: 4 } as const;

export function CopySaid(props: { readonly flatcar: number; readonly name: string; readonly rect: Rect; readonly gives: number | null; readonly u?: number }) {
  const { rect, gives, u = 1 } = props;
  const tip = useTip(copyWords(props.name, gives), { focusable: false, page: "e:copy_works" });
  return (
    <span {...tip} data-copy-of={props.flatcar} role="img" aria-label={`A copy of ${props.name}`} style={{ position: "absolute", left: rect.x, top: rect.y - (SHARE.gap + SHARE.h) * u, width: rect.w, height: rect.h + (SHARE.gap + SHARE.h) * u }}>
      {gives !== null && gives > 0 && (
        <span data-copy-gives={gives} className="display plate" style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", gap: 4 * u, height: SHARE.h * u, boxSizing: "border-box", padding: `0 ${8 * u}px`, borderRadius: 6 * u, fontSize: 17 * u, lineHeight: 1, whiteSpace: "nowrap" }}>
          <Glyph name="hit" size={16 * u} />
          <span>{gives}</span>
        </span>
      )}
    </span>
  );
}
