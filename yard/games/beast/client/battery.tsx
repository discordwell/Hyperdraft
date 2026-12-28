// His health as the battery of his camera, at the picture's top right on every page (asked for so, 2026-12-23: "the
// battery as his health has to be read as health by somebody who does not think of cameras (the number in it, and it
// drains where a blow lands)"). It is the shell's own plate, so its numbers, his Block and what the turn takes are the
// same; its bar is ten a cell. As a blow lands on him the cells go out one by one from the right, and what fills him up
// lights them from the left. Near death the last of them breathe slowly: no heart, no red edge, no alarm.

import type { CSSProperties } from "react";
import { useRef } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { PlateModel, Rect } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { FillAt } from "../../../packages/shell/src/ui/plate/Fill.tsx";
import { fillTo } from "../../../packages/shell/src/ui/plate/Fill.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { HpNumbers, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { PresenceContext } from "../../../packages/shell/src/ui/presence.ts";
import { useMoves } from "./door.tsx";
import { GLASS } from "./keys.ts";
import { isAfraid, lowPlate } from "./low-health.tsx";
import { HERO } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

/** The health in one cell. */
export const CELL = 10;
/** From one cell to the next, and how long one takes, in ms at Normal; all of them within `most`. */
const GOES = { next: 60, ms: 90, most: 420 } as const;

/** When each cell of the battery changes as his health goes from `was` to `now`, in ms: from the right as it falls, from the left as it rises. Pure. */
function cellsAt(was: number, now: number, cells: number): readonly number[] {
  const low = Math.floor(Math.min(was, now) / CELL), high = Math.ceil(Math.max(was, now) / CELL) - 1;
  const next = Math.min(GOES.next, GOES.most / Math.max(1, high - low));
  return Array.from({ length: cells }, (_, i) => (was === now || i < low || i > high ? 0 : (now < was ? high - i : i - low) * next));
}

/** How large a desk's battery is drawn, and how large his health stands on it, in px (the shell's `HpNumbers`). */
const U = 1.12;
export const healthPx = (u = U): number => 22 * u;

/** The end piece at the right of the cells, and its gap. */
const NUB_W = 6;

const BREATHES = "@keyframes beast-cells-breathe { 50% { opacity: .5; } } @media (prefers-reduced-motion: reduce) { [data-cells] * { animation: none !important; } }";

/** The cells: what he has is lit, and of it what an end of the turn takes is hollow (as asked, 2026-12-24). */
function Cells(props: { readonly hp: number; readonly max: number; readonly after: number | undefined; readonly u: number; readonly label: string }) {
  const max = Math.max(1, props.max), hp = Math.max(0, Math.min(props.hp, max)), sure = Math.max(0, Math.min(props.after ?? hp, hp));
  const moves = useMoves();
  const pace = speedFactor[useSnap().shell.settings.speed];
  const at = useRef<{ readonly fill: FillAt; readonly was: number } | null>(null);
  const fill = fillTo(at.current?.fill ?? null, hp, sure);
  if (fill !== at.current?.fill) at.current = { fill, was: fill.runs === null ? hp : (at.current?.fill.share ?? hp) };
  const count = Math.ceil(max / CELL), delays = cellsAt(fill.runs === null ? hp : at.current!.was, hp, count);
  const part = (i: number, of: number): number => Math.max(0, Math.min(1, (of - i * CELL) / Math.min(CELL, max - i * CELL)));
  const breathes = moves && isAfraid(hp, max);
  const lit = (i: number, of: number, look: CSSProperties): CSSProperties => ({ position: "absolute", left: 0, top: 0, bottom: 0, width: `${100 * part(i, of)}%`, transition: moves && fill.runs !== null ? `width ${GOES.ms * pace}ms linear ${delays[i]! * pace}ms` : "none", ...look });
  return (
    <span role="img" aria-label={props.label} data-hp-bar="hero" data-cells={count} {...(breathes ? { "data-breathes": "" } : {})} style={{ position: "relative", flex: 1, minWidth: 36, height: 20 * props.u, marginRight: NUB_W, display: "flex", gap: 2, padding: 2, boxSizing: "border-box", border: `2px solid ${PALETTE.paper}`, background: GLASS }}>
      <style>{BREATHES}</style>
      {sure < hp && <span data-hp-lost={hp - sure} hidden />}
      <span aria-hidden="true" style={{ position: "absolute", left: "100%", top: "24%", bottom: "24%", marginLeft: 2, width: NUB_W - 2, background: PALETTE.paper }} />
      {Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ position: "relative", flex: Math.min(CELL, max - i * CELL), overflow: "hidden", background: `${PALETTE.paper}2E` }}>
          <span style={{ position: "absolute", inset: 0, ...(breathes ? { animation: "beast-cells-breathe 3.2s ease-in-out infinite" } : {}) }}>
            <span style={lit(i, hp, { boxSizing: "border-box", border: "1.5px solid var(--hp-hero)" })} />
            <span style={lit(i, sure, { background: "var(--hp-hero)" })} />
          </span>
        </span>
      ))}
    </span>
  );
}

/** The same number with what an end of the turn leaves him of it, in the place of the most he can have: "58 → 4" (as asked, 2026-12-24). */
function HpThen(props: { readonly hp: number; readonly after: NonNullable<PlateModel["after"]>; readonly u: number }) {
  const { hp, after, u } = props;
  return (
    <span className="display" style={{ fontSize: healthPx(u), lineHeight: 1, whiteSpace: "nowrap", flex: "none", color: "var(--on-plate)", padding: `${u}px ${4 * u}px` }}>
      <span data-value-of={valueField.hp(HERO)}>{hp}</span><span style={{ margin: "0 -.2em" }}> → </span><span data-after-of={HERO} data-after={after.hp ?? "?"} style={{ color: "var(--hot)" }}>{`${after.mark ?? ""}${after.hp ?? "?"}`}</span>
    </span>
  );
}

/** The shell's plate with nothing of a plate: white on the picture's own dark, no paper and no line. */
const ON_GLASS = { "--on-plate": PALETTE.paper, "--hp-back": "transparent", "--hp-hero": PALETTE.greenLight, background: "transparent", borderColor: "transparent" } as CSSProperties;
/** The dark round his white numbers alone. Regression (2026-12-27): it was the whole plate's, and lay round the dark number on Block's white shield too, which nobody could read. */
const IN_THE_DARK: CSSProperties = { display: "contents", textShadow: `0 0 3px ${PALETTE.glass}, 0 0 3px ${PALETTE.glass}` };

/**
 * His health at `rect`: its sign and its number, and the battery drawn round the cells alone. It is read and never pressed,
 * so it has no frame of its own (keys.ts). It stands on every page, so in a fight it waits for nobody to walk in. Regression (filmed, 2026-12-23): his health went out for near half a second as each fight opened.
 */
export function Battery(props: { readonly plate: PlateModel; readonly rect: Rect; readonly u?: number }) {
  const { rect } = props;
  const { after, ...plate } = props.plate;
  const u = props.u ?? U, sign = Math.round(22 * (u / U));
  const health = `health ${plate.hp} of ${plate.maxHp}`;
  return (
    <PresenceContext.Provider value={null}>
      <Plate
        plate={{
          ...plate,
          statuses: [],
          tip: `Health ${plate.hp} of ${plate.maxHp}. At 0 the run is over.`,
          instead: {
            said: health,
            drawn: (
              <>
                <span style={IN_THE_DARK}>
                  {after === undefined ? <HpNumbers figure={plate.figure} hp={plate.hp} max={plate.maxHp} u={u} /> : <HpThen hp={plate.hp} after={after} u={u} />}
                </span>
                <Cells hp={plate.hp} max={plate.maxHp} after={after?.hp ?? undefined} u={u} label={`You: ${health}`} />
              </>
            ),
          },
        }}
        name="You"
        rect={rect}
        u={u}
        tall
        style={{ ...ON_GLASS, ...lowPlate(plate.hp, plate.maxHp), boxSizing: "border-box", alignItems: "center", padding: `2px 0 2px ${sign + 5}px` }}
      />
      <span aria-hidden="true" style={{ position: "absolute", left: rect.x + 2, top: rect.y + rect.h / 2 - sign / 2, color: PALETTE.greenLight, zIndex: "var(--z-live)", pointerEvents: "none", lineHeight: 0 }}>
        <Glyph name="health" size={sign} />
      </span>
    </PresenceContext.Provider>
  );
}
