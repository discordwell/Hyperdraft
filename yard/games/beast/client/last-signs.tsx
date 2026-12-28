// The two signs of SCP-3125's second fight that belong to nobody who stands there (2026-12-25, as asked, BRIEF 5.168;
// mechanics/cage/field.ts, beast-mode.ts): its field, which fills the room, beside the gap it comes through, with the number
// of cards it takes; and Beast Mode, over his own head. Each a chip as every sign over a figure is, its words where one
// points. `data-sign` names them. As the fight opens the camera shows them for the first time (last-opens.ts): there the
// number beside the first turns from 1 to 2, and the second lights up.

import { useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { IntentChipView } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import type { IntentChip } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { BEAST_MODE_SAYS } from "../mechanics/cage/beast-mode.ts";
import { runInStep, useMoves } from "./door.tsx";
import { FIELD_LARGER, OPENS, type Opens, lastSignsAt, opensAt } from "./last-opens.ts";
import type { CageTurn, CageView, Model, PlayPreview } from "./shape.tsx";
import { ease, swell } from "./skin/foe-pose.ts";
import { fieldChips } from "./table.tsx";

/** What is said of Beast Mode, less its name, which its sign's title has. */
const SAYS = BEAST_MODE_SAYS.slice(BEAST_MODE_SAYS.indexOf(": ") + 2);
const BEAST: IntentChip = { glyph: "beastMode", n: null, times: 1, tip: SAYS };

/** Whether the fight has come so far that they stand there by themselves: before its first turn only the camera shows them (`LastOpens`), the number still a 1. */
export const signsStand = (m: Pick<Model, "view">): boolean => (m.view?.encounter?.turn ?? 1) > 0;

export function LastSigns(props: { readonly cage: CageView | null; readonly turn: Pick<CageTurn, "field"> | null; readonly preview: Pick<PlayPreview, "takes"> | null; readonly l: Parameters<typeof lastSignsAt>[0]; readonly u: number }) {
  const { cage, turn, l, u } = props, at = lastSignsAt(l, u);
  if (cage?.gate?.beastMode !== true || at === null) return null;
  const field = turn?.field?.by === null ? turn.field : null;
  // A finger opens them by themselves: a phone reads the signs of its room by the column of whoever they are over, and these are over nobody.
  const on = (r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }) => ({ position: "absolute", left: r.x + r.w / 2, top: r.y + r.h, transform: "translate(-50%, -100%)", display: "flex", gap: 6 * u, zIndex: "var(--z-live)", pointerEvents: "auto" }) as const;
  return (
    <>
      {field !== null && (
        <div data-sign="field" role="group" aria-label="In the room" style={on(at.field)}>
          {fieldChips(field, props.preview).map((c, k) => <IntentChipView key={k} chip={c} u={u * FIELD_LARGER} />)}
        </div>
      )}
      <div data-sign="beast-mode" style={on(at.beast)}>
        <IntentChipView chip={BEAST} u={1.15 * u} />
      </div>
    </>
  );
}

/** What lies over the stage goes while the camera is near, and comes again as it draws back: said by the page's room, for its parts have styles of their own. */
export const roomGoes = (which: Opens | undefined): { readonly "data-while-near"?: "away" | "back" } => (which === undefined ? {} : { "data-while-near": which === "back" ? "back" : "away" });
/** What of it goes: on a desk all that is in the page's room; on a phone, which has no such, what comes after its head and is no part of the hand or the turn's end. */
const PARTS = ['[data-room][data-while-near="NEAR"] > :not([data-region="last-opens"])', '[data-form-phone][data-while-near="NEAR"] > [data-head-shade] ~ :not([data-region]):not([data-zone]):not([data-at-once])'];
const parts = (near: "away" | "back"): string => PARTS.map((x) => x.replace("NEAR", near)).join(", ");
const GOES = `${parts("away")} { opacity: 0 !important; transition: opacity 260ms } ${parts("back")} { transition: opacity 200ms 300ms } [data-while-near] [data-sign] { opacity: 0 !important; transition: none !important }`;

/** Five sides, a unit from the middle. */
const FIVE = Array.from({ length: 5 }, (_, k) => `${Math.sin((k * 2 * Math.PI) / 5).toFixed(4)},${(-Math.cos((k * 2 * Math.PI) / 5)).toFixed(4)}`).join(" ");
const takes = (n: number): IntentChip => ({ glyph: "takes", n, times: 1, tip: "" });
/** The 1 is torn into so many strips before it is gone. */
const STRIPS = 5;

/** The two signs while the camera is on them, as near as it is. `which`: where it is on its way to, or stands. */
export function LastOpens(props: { readonly which: Opens; readonly l: Parameters<typeof lastSignsAt>[0]; readonly u: number }) {
  const store = useStore(), moves = useMoves(), pace = Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);
  const { which, l, u } = props, [ms, setMs] = useState(0), began = useRef<Opens | null>(null);
  useLayoutEffect(() => {
    began.current = which;
    setMs(0);
    return runInStep(store, pace, (now) => {
      setMs(now);
      return now < OPENS[which].ms;
    });
  }, [store, which, pace]);
  const at = lastSignsAt(l, u);
  if (at === null) return null;
  // A part begun with this very picture is not yet run. With nothing moving, both signs are there as they stay.
  const t = !moves ? OPENS[which].ms : began.current === which ? ms : 0, part = moves ? opensAt(which, t, l, u) : { x: 0, y: 0, w: l.stage.w, h: l.stage.h }, near = l.stage.w / part.w;
  const on = (r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }) => ({ x: l.stage.x + (r.x + r.w / 2 - l.stage.x - part.x) * near, y: l.stage.y + (r.y + r.h / 2 - l.stage.y - part.y) * near });
  const field = on(at.field), beast = on(at.beast), chip = u * near;
  const turns = which === "field" ? t - OPENS.field.turns : 1e4, turned = turns >= 0, lights = which === "field" ? -1 : which === "beast" ? t - OPENS.beast.lights : 1e4;
  // It shivers before it turns, and all of it is struck as it does.
  const shiver = which === "field" ? ease(t, OPENS.field.turns - 330, OPENS.field.turns) * (turned ? 0 : 1) : 0, struck = swell(turns, 0, 50, 420), out = ease(turns, 0, 620);
  const pops = lights < 0 ? 0 : 1 + 0.45 * swell(lights, 0, 90, 380) - (1 - ease(lights, 0, 90)), shines = lights < 0 ? 0 : 1 - ease(lights, 60, 900);
  return (
    <div data-region="last-opens" data-opens={which} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 0, visibility: "visible", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {moves && <style>{GOES}</style>}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible" }}>
        {turned && out < 1 && [0, 1, 2].map((k) => <polygon key={k} points={FIVE} fill="none" stroke="#ff4a3c" strokeWidth={(5 - 4 * out) / 60} opacity={(1 - out) * (1 - 0.25 * k)} transform={`translate(${field.x} ${field.y}) rotate(${k * 24 + 40 * out}) scale(${chip * (26 + (190 + 90 * k) * out)})`} />)}
        {shines > 0 && Array.from({ length: 10 }, (_, k) => {
          const a = (k * Math.PI) / 5 + 0.2, near_ = chip * (26 + 34 * ease(lights, 0, 420)), far = near_ + chip * (30 - (k % 2) * 12) * ease(lights, 0, 160);
          return <line key={k} x1={beast.x + Math.cos(a) * near_} y1={beast.y + Math.sin(a) * near_} x2={beast.x + Math.cos(a) * far} y2={beast.y + Math.sin(a) * far} stroke="var(--hot)" strokeWidth={chip * 3.2} strokeLinecap="round" opacity={shines} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: field.x, top: field.y, transform: `translate(-50%, -50%) translate(${(shiver * 2.2 * Math.sin(t / 9) * near).toFixed(1)}px, ${(shiver * 1.4 * Math.sin(t / 7) * near).toFixed(1)}px) scale(${(1 + 0.42 * struck).toFixed(3)})`, filter: struck > 0.05 ? `drop-shadow(0 0 ${(18 * struck).toFixed(0)}px #ff4a3c)` : undefined }}>
        <IntentChipView chip={takes(turned ? 2 : 1)} u={chip * FIELD_LARGER} />
        {/* The 1 goes in strips, each its own way. */}
        {turned && turns < 260 && Array.from({ length: STRIPS }, (_, k) => (
          <div key={k} style={{ position: "absolute", inset: 0, clipPath: `inset(${(100 * k) / STRIPS}% 0 ${100 - (100 * (k + 1)) / STRIPS}% 0)`, transform: `translateX(${((k % 2 ? 1 : -1) * (6 + 5 * k) * near * ease(turns, 0, 200)).toFixed(1)}px)`, opacity: 1 - ease(turns, 80, 260) }}>
            <IntentChipView chip={takes(1)} u={chip * FIELD_LARGER} />
          </div>
        ))}
      </div>
      {pops > 0 && (
        <div style={{ position: "absolute", left: beast.x, top: beast.y, transform: `translate(-50%, -50%) scale(${pops.toFixed(3)})`, filter: `drop-shadow(0 0 ${(4 + 22 * shines).toFixed(0)}px var(--hot))` }}>
          <IntentChipView chip={BEAST} u={1.15 * chip} />
        </div>
      )}
    </div>
  );
}
