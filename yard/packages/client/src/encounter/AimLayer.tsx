// The aim (ui-v2-additions section 1, mock a1-aim-next; screen look 1, defect
// 6): while a card that names a target is dragged, aimed or selected, every
// enemy it can reach wears a dashed ring at its feet and the one it will hit a
// solid ring, and a dashed line runs from the card to that one's chest (to the
// pointer while a dragged card is over no target yet). The card stands lifted
// in its place, never over the target's plate, bar or chips. With the tag at
// the end of the target's bar (EnemyPlate's ClearTag), a killing blow on the
// last one standing reads as this blow's, not as one more tell. It stands
// under the plates and chips, so the line never hides a number it crosses.

import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import type { DragState } from "./drag.ts";
import { AIM_LIFT, designPoint, stopsHim } from "./drag.ts";
import { handPlaces } from "./hand-places.ts";
import type { EncounterModel, PlayOption } from "./model.ts";
import type { Aim } from "./targeting.ts";
import { playsThere } from "./targeting.ts";

/** The point on a target the line ends at: its chest (the mock's 45% down from the head). */
function chest(m: EncounterModel, i: number): { readonly x: number; readonly y: number } {
  const feet = m.layout.enemyFeet[i]!;
  return { x: feet.x, y: feet.y - (m.layout.enemyDrawn[i] ?? m.layout.figureH) * 0.55 };
}

/** Where the line ends over an answer slot (AnswerSlot.tsx), this turn's or (`later`) the next one's: the slot's middle, in design pixels. */
function slotOf(uid: number, later: boolean): { readonly x: number; readonly y: number } | null {
  const r = document.querySelector(`[data-answer-of="${uid}"]${later ? "[data-answer-later]" : ":not([data-answer-later])"}`)?.getBoundingClientRect();
  return r === undefined ? null : designPoint(r.left + r.width / 2, r.top + r.height / 2);
}

/** The enemy the card will hit: the hot one under a dragged card, the one in focus while aiming, or a card's only target. */
export function aimedAt(options: readonly PlayOption[], drag: DragState | null, aiming: boolean, aim: Aim): number | null {
  if (drag !== null) return stopsHim(drag.zone) ? null : drag.target;
  if (aiming) return aim.focus;
  const targets = options.flatMap((o) => (o.target === null ? [] : [o.target]));
  return targets.length === 1 ? targets[0]! : null;
}

export function AimLayer(props: { readonly m: EncounterModel; readonly options: readonly PlayOption[]; readonly aim: Aim; readonly drag: DragState | null; readonly parked: Rect | null }) {
  const store = useStore();
  const snap = useSnap();
  const { m, options, drag } = props;
  const l = m.layout;
  const u = l.u;
  const reach = new Set(options.flatMap((o) => (o.target === null ? [] : [o.target])));
  if (reach.size === 0) return null;
  // The card's top: lifted in its place while dragged over the stage, or lifted in the hand while selected or aimed.
  const uid = drag?.uid ?? snap.selected;
  const at = aimedAt(options, drag, snap.aiming !== null, props.aim);
  // A blow at a man who keeps somebody in front of him lands on them, and the line says so.
  const front = uid !== null && m.faceOf(uid)?.type === "attack" ? m.enc.enemies.find((e) => e.uid === at)?.coveredBy : undefined;
  const solid = front ?? at;
  const slot = uid === null || drag !== null ? null : handPlaces(store).of(m).get(uid as CardUid);
  const card = drag !== null ? props.parked : slot === undefined || slot === null ? null : { ...slot, y: slot.y - AIM_LIFT * u };
  const i = solid === null ? -1 : m.pv.enemies.findIndex((e) => e.uid === solid);
  // Over a slot, a step or the clip no blow comes, so nobody wears its ring.
  const rings = playsThere(drag);
  const answers = drag !== null && stopsHim(drag.zone) && drag.target !== null ? slotOf(drag.target, drag.zone === "ahead") : null;
  const to = answers !== null ? answers : i >= 0 ? chest(m, i) : drag !== null && props.parked !== null ? { x: drag.x, y: drag.y } : null;
  const from = card === null ? null : { x: card.x + card.w / 2, y: card.y };
  const W = l.backdrop.w;
  const H = l.backdrop.h;
  return (
    <>
      <svg data-region="aim-rings" aria-hidden="true" width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
        {m.pv.enemies.map((e, k) => {
          if (!rings || !reach.has(e.uid)) return null;
          const feet = l.enemyFeet[k]!;
          const plate = l.enemyPlates[k]!;
          const rx = Math.min(plate.w, l.enemySlots[k]!.w) * 0.46;
          const ry = 15 * u;
          const on = e.uid === solid;
          // Each ring on a halo of its own, so it reads on a red floor (the cellar) as on a dark one.
          const dash = on ? undefined : `${9 * u} ${7 * u}`;
          return (
            <g key={e.uid} data-aim-ring={e.uid} data-aim-solid={on ? "true" : undefined}>
              <ellipse cx={feet.x} cy={feet.y} rx={rx} ry={ry} style={{ fill: "none", stroke: "var(--aim-halo)", strokeWidth: (on ? 8 : 6) * u, strokeDasharray: dash, strokeLinecap: "round" }} />
              <ellipse cx={feet.x} cy={feet.y} rx={rx} ry={ry} style={{ fill: "none", stroke: "var(--aim-ring)", strokeWidth: (on ? 4 : 3) * u, strokeDasharray: dash, strokeLinecap: "round" }} />
            </g>
          );
        })}
      </svg>
      {from !== null && to !== null && (
        <svg data-region="aim-line" data-aim-from={`${Math.round(from.x)},${Math.round(from.y)}`} data-aim-to={`${Math.round(to.x)},${Math.round(to.y)}`} aria-hidden="true" width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
          <path d={`M${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 120 * u} ${to.x} ${to.y}`} style={{ fill: "none", stroke: "var(--aim-halo)", strokeWidth: 7 * u, strokeLinecap: "round", strokeDasharray: `${10 * u} ${7 * u}`, opacity: 0.55 }} />
          <path d={`M${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 120 * u} ${to.x} ${to.y}`} style={{ fill: "none", stroke: "var(--aim-line)", strokeWidth: 4 * u, strokeLinecap: "round", strokeDasharray: `${10 * u} ${7 * u}` }} />
          <circle cx={to.x} cy={to.y} r={6 * u} style={{ fill: "var(--aim-line)", stroke: "var(--aim-halo)", strokeWidth: 2 * u }} />
        </svg>
      )}
    </>
  );
}
