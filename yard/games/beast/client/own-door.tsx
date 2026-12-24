// What the end of the turn does to the Doorman, drawn on him before the press (2026-12-22; mechanics/cage/gate.ts
// `DoorsDo`): his own door coming back at him with the Fright it brings, the door shut on him, and in his first form his
// second behind it, since he unlocks the cell and comes back changed. Only a card held brings it: drawn fainter.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { actThreeThingId } from "../content/act3/things.ts";
import type { DoorsDo } from "../mechanics/cage/gate.ts";
import { look } from "./art.tsx";
import { doorsTip } from "./cage.tsx";
import { ThingPicture } from "./history.tsx";
import type { CageTurn, PlayPreview } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

/** What the turn's end does to him with a card held: what every play of it makes alike; with none held, as the turn stands. */
export function doorsHeld(plays: readonly (PlayPreview | null)[], now: CageTurn["doors"]): DoorsDo | null {
  const [first, ...rest] = plays.map((p) => p?.doors ?? null);
  if (first === undefined) return now;
  return rest.every((d) => JSON.stringify(d) === JSON.stringify(first)) ? first : null;
}

/** His door on its way back at him, in its gold frame, seen from its edge and hinged at his far side. */
function Leaf(props: { readonly w: number; readonly h: number; readonly faint: boolean }) {
  const line = props.faint ? { stroke: PALETTE.pink, strokeWidth: 3, strokeDasharray: "7 5" } : { stroke: PALETTE.ink, strokeWidth: 4 };
  return (
    <svg width={props.w} height={props.h} viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d="M96 4L34 22V194L96 176Z" fill={PALETTE.lemon} strokeLinejoin="round" {...line} />
      <path d="M88 20L44 33V179L88 166Z" fill={PALETTE.deep} stroke={PALETTE.ink} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M80 34L52 42V88L80 80ZM80 94L52 102V166L80 158Z" fill={PALETTE.doorDark} stroke={PALETTE.lemon} strokeWidth="2" strokeLinejoin="round" />
      <path d="M26 40Q6 44 2 66M24 104Q4 106 0 124M26 168Q8 168 4 184" fill="none" stroke={PALETTE.chalkLight} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function OwnDoor(props: { readonly doors: DoorsDo; readonly faint: boolean; /** His figure's box. */ readonly him: Rect; readonly u?: number; /** Its own hover: none on a phone, whose column lists it, nor while a card is held, which goes to the thing under it. */ readonly tips: boolean }) {
  const { doors: d, faint, him } = props;
  const u = props.u ?? 1;
  const words = useTip(doorsTip(d));
  const tip = props.tips ? words : {};
  const takes: CSSProperties = { pointerEvents: props.tips ? "auto" : "none" };
  const door: CSSProperties = d.shuts ? { left: him.x, top: him.y, width: him.w, height: him.h } : { left: him.x + him.w * 0.62, top: him.y + him.h * 0.2, width: him.w * 0.5, height: him.h * 0.8 };
  const face = 112 * u;
  return (
    <span data-own-door={d.shuts ? "shuts" : d.swings > 0 ? "swings" : "none"} data-gives={String(d.gives)} {...(d.back ? { "data-comes-back": "" } : {})} data-preview="" role="img" aria-label={`${doorsTip(d).title}. ${doorsTip(d).line}`} style={{ position: "absolute", zIndex: "var(--z-live)", pointerEvents: "none", opacity: faint ? 0.75 : 1, ...door }}>
      {d.shuts ? <span aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: 0.8, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: look.cell({ w: him.w, h: him.h }) }} /> : d.swings > 0 && <Leaf w={him.w * 0.5} h={him.h * 0.8} faint={faint} />}
      {!d.shuts && d.gives > 0 && (
        <span {...tip} className="display" style={{ ...takes, position: "absolute", left: "50%", top: "58%", transform: "translate(-50%, -50%)", display: "inline-flex", alignItems: "center", gap: 3 * u, height: 30 * u, padding: `0 ${8 * u}px`, borderRadius: 4, background: "var(--chip)", color: "var(--on-chip)", border: `2px solid ${PALETTE.ink}`, fontSize: 18 * u, lineHeight: 1, whiteSpace: "nowrap" }}>
          <Glyph name="scare" size={17 * u} />+{d.gives}
        </span>
      )}
      {d.back && (
        <span {...tip} style={{ ...takes, position: "absolute", right: -face * 0.6, top: -face * 0.12, width: face, height: face, borderRadius: "50%", overflow: "visible" }}>
          <span style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: PALETTE.deep, border: `3px dashed ${PALETTE.pink}`, boxSizing: "border-box" }}>
            <span style={{ position: "absolute", left: -face * 0.68, top: -face * 0.3 }}><ThingPicture enemy={actThreeThingId("gate_two")} size={face * 2.36} /></span>
          </span>
          <span style={{ position: "absolute", left: -10 * u, bottom: -8 * u }}><Glyph name="key" size={38 * u} /></span>
        </span>
      )}
    </span>
  );
}
