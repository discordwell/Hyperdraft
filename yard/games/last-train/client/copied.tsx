// The copies a foe has cast of her carriages (rail/copies.ts draws them), to a pointer and a held finger: whose each is
// and when it goes, and over it, on a turn the copies hit, what it adds to the hit as the lever stands. And a flatcar of
// hers with no copy on it: what goes there.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { asTextTo } from "./text.ts";
import { goesUnder } from "./layout.tsx";
import type { FoeSpot, TrainLayout } from "./shape.tsx";

/** Whoever goes under her train with one of its own, by the kinds of the foes there; or null. */
export const casterOf = (l: TrainLayout, kindOf: (uid: number) => string | undefined): FoeSpot | null => l.foes.find((f) => goesUnder(kindOf(f.uid) ?? "")) ?? null;

/** A copy stands under its carriage, on its caster's own line, as large as the carriage. */
export function copyRect(car: Rect, caster: Pick<FoeSpot, "feet">): Rect {
  const h = Math.min(car.h, 0.8 * car.w);
  return { x: car.x, y: caster.feet.y - h, w: car.w, h };
}

/**
 * What a copy says of itself. `gives`: what it adds to the hit this turn, null on a turn the copies don't hit; `dealt`: the
 * damage its carriage has dealt this turn already. Regression (a stranger's look, 2026-12-24): it said "half the damage
 * Wrecking Crane+ deals" while the crane, which had dealt 18 as the turn began, had nothing left to do in it.
 */
export function copyWords(name: string, gives: number | null, dealt: number): TipWords {
  const hits = gives === null ? `On the turns the copies hit, it hits you for half the damage ${name} deals that turn.`
    : gives === 0 && dealt === 0 ? `It does not hit you this turn: ${name} has dealt no damage since the turn began.`
    : Math.floor(dealt / 2) === gives ? `It hits you for ${gives} as you end the turn: half the ${dealt} damage ${name} has dealt since the turn began.`
    : `It hits you for ${gives} as you end the turn: half the damage ${name} will have dealt by then.`;
  return { title: `Copy of ${name}`, line: `${hits}\nIt goes when ${name} goes.` };
}

/**
 * A flatcar under hers with no copy on it. Regression (a stranger's look, 2026-12-24): a row of empty iron flatcars stood
 * there from the first turn on, and said nothing when pointed at.
 */
export function NoCopySaid(props: { readonly flatcar: number; readonly rect: Rect }) {
  const { rect } = props;
  const tip = useTip({ title: "Iron carriage: empty", line: "When the Copy Works casts, a copy of your carriage above goes here." }, { focusable: false, page: "e:copy_works" });
  return <span {...tip} data-no-copy={props.flatcar} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h }} />;
}

/** The share's own plate, over the copy: how high it is, and its gap to it. The hand's cards rise over what stands lower. */
const SHARE = { h: 26, gap: 4 } as const;

export function CopySaid(props: { readonly flatcar: number; readonly name: string; readonly rect: Rect; readonly gives: number | null; readonly dealt: number; readonly u?: number }) {
  const { rect, gives, u = 1 } = props;
  const tip = useTip(copyWords(props.name, gives, props.dealt), { focusable: false, page: "e:copy_works" });
  return (
    <span {...tip} data-copy-of={props.flatcar} role="img" aria-label={`A copy of ${props.name}`} style={{ position: "absolute", left: rect.x, top: rect.y - (SHARE.gap + SHARE.h) * u, width: rect.w, height: rect.h + (SHARE.gap + SHARE.h) * u }}>
      {gives !== null && gives > 0 && (
        <span data-copy-gives={gives} className="display plate" style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", gap: 4 * u, height: SHARE.h * u, boxSizing: "border-box", padding: `0 ${8 * u}px`, borderRadius: 6 * u, fontSize: asTextTo(17 * u, 21 * u), lineHeight: 1, whiteSpace: "nowrap" }}>
          <Glyph name="hit" size={16 * u} />
          <span>{gives}</span>
        </span>
      )}
    </span>
  );
}
