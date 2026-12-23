// What she carries in jars and rags, on the fight's page: three places at the hand's left, the empty ones too. A jar is a
// card of the hand to the shell (ui/hand/Hand.tsx), so it is picked up, dragged, thrown and put back by the hand's one
// rule; it only stands in its own place and has its own face.

import type { ReactNode } from "react";
import type { RackView } from "../../../../packages/core/src/index.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import type { HandCard, Way } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { faceOf } from "../table.tsx";

export const PLACES = 3;

/** The three places in a column `rack`, from the page's top left. */
export function rackPlaces(rack: Rect): readonly Rect[] {
  const gap = 5, h = (rack.h - gap * (PLACES + 1)) / PLACES;
  return Array.from({ length: PLACES }, (_, i) => ({ x: rack.x + gap, y: Math.round(rack.y + gap + i * (h + gap)), w: rack.w - gap * 2, h: Math.floor(h) }));
}

/** A place as a spot of the hand's row, which stands at `row`. */
export const spotIn = (place: Rect, row: Rect): HandSpot => ({ x: place.x - row.x, y: place.y - row.y, w: place.w, h: place.h, narrow: false, inSight: place.w });

/** A jar as a card of the hand: what it does, and under it where it came from. */
export function jarCard(r: RackView, ways: readonly Way[]): HandCard {
  const uid = r.card.uid as unknown as number;
  const why = ways.length > 0 ? undefined : (r.card.why ?? undefined);
  return { uid, face: faceOf(r.card, uid), ways, why, says: null, tip: { title: r.card.name, line: `${r.card.text} ${why ?? "Costs nothing. Used once."} ${r.says}` } };
}

/** What each is sold in, by the first word of its id: a rag, a horn of powder, a bone, or else a jar. */
const RAG = new Set(["ammonia", "guts", "meat"]);
const SKIN = new Set(["spirit", "broth", "glue"]);
function Vessel(props: { readonly id: string; readonly size: number }) {
  const body = RAG.has(props.id)
    ? "M12 2.4L15 7.4L20.6 10.6C22 15.6 19 21.6 12 21.6S2 15.6 3.4 10.6L9 7.4ZM8.4 9.4L12 11L15.6 9.4L12 8Z"
    : SKIN.has(props.id)
      ? "M9.8 1.8H14.2V4H13.6V7.4C18 9 20 12.4 20 16C20 20 17.4 22.2 12 22.2S4 20 4 16C4 12.4 6 9 10.4 7.4V4H9.8ZM6.4 15.4H17.6C17.4 13 16 11 13 9.8H11C8 11 6.6 13 6.4 15.4Z"
      : "M6 2H18L19.2 6.2H4.8ZM5.6 7.8H18.4L20 12V20C20 21.4 19.2 22.2 17.8 22.2H6.2C4.8 22.2 4 21.4 4 20V12ZM6.6 12.6V17.4H17.4V12.6Z";
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", display: "block" }}>
      <path d={body} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/** A jar in its place: what it is in, and its name. */
export function JarFace(props: { readonly card: HandCard; readonly id: string; readonly spot: HandSpot; readonly up: boolean; readonly can: boolean }): ReactNode {
  const { spot } = props;
  const wide = spot.w >= 96;
  return (
    <span
      data-jar={props.id}
      style={{ position: "absolute", inset: 0, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: wide ? "flex-start" : "center", gap: 6, padding: wide ? "0 6px 0 7px" : 0, background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", outline: props.up ? "3px solid var(--focus)" : "none", opacity: props.can ? 1 : 0.6, transform: props.up ? "translate(5px, 0)" : "none" }}
    >
      <Vessel id={props.id} size={Math.min(30, spot.h - 16)} />
      {wide && <span className="display" style={{ fontSize: 15, lineHeight: 1.02, textAlign: "left", overflowWrap: "anywhere" }}>{props.card.face.title}</span>}
    </span>
  );
}

/** The three places, as one plate: those with nothing in them are only marked on it. */
export function EmptyPlaces(props: { readonly rack: Rect; readonly places: readonly Rect[]; readonly full: number }) {
  const tip = useTip({ title: `Jars, ${props.full} of ${PLACES}`, line: "Bought on the road or found after a fight. One is used on your turn, for nothing, and is gone." });
  return (
    <span {...tip} data-region="rack" role="img" aria-label={`Jars, ${props.full} of ${PLACES}`} className="plate" style={{ ...at(props.rack), boxSizing: "border-box", padding: 0 }}>
      {props.places.slice(props.full).map((p) => (
        <span key={p.y} style={{ ...at({ x: p.x - props.rack.x, y: p.y - props.rack.y, w: p.w, h: p.h }), display: "grid", placeItems: "center", opacity: 0.16 }}>
          <Vessel id="" size={26} />
        </span>
      ))}
    </span>
  );
}

/** What a jar does, beside it, while it is pointed at. */
export function JarSays(props: { readonly tip: { readonly title: string; readonly line: string }; readonly by: Rect; readonly foot: number }) {
  const { by, tip } = props;
  return (
    <span className="tip" data-peek="" aria-hidden="true" style={{ position: "absolute", left: by.x + by.w + 12, top: Math.min(by.y, props.foot - 112), width: 290, boxSizing: "border-box", padding: "9px 12px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)", lineHeight: 1.3 }}>
      <span className="display" style={{ display: "block", fontSize: "var(--fs-lg)" }}>{tip.title}</span>
      {tip.line}
    </span>
  );
}
