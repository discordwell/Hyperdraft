// What she carries in jars and rags, on the fight's page: three places at the hand's left, the empty ones too. A jar is a
// card of the hand to the shell (ui/hand/Hand.tsx), so it is picked up, dragged, thrown and put back by the hand's one
// rule; it only stands in its own place and has its own face.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { RackView } from "../../../../packages/core/src/index.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import type { HandCard, Way } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { jar } from "../art.tsx";
import { useMeanings } from "../pages/meaning.tsx";
import { faceOf } from "../table.tsx";

export const PLACES = 3;

/** The three places in a column `rack`, from the page's top left. */
export function rackPlaces(rack: Rect): readonly Rect[] {
  const gap = 5, h = (rack.h - gap * (PLACES + 1)) / PLACES;
  return Array.from({ length: PLACES }, (_, i) => ({ x: rack.x + gap, y: Math.round(rack.y + gap + i * (h + gap)), w: rack.w - gap * 2, h: Math.floor(h) }));
}

/** A place as a spot of the hand's row, which stands at `row`. */
export const spotIn = (place: Rect, row: Rect): HandSpot => ({ x: place.x - row.x, y: place.y - row.y, w: place.w, h: place.h, narrow: false, inSight: place.w });

/** The hand's row with the jars that stand past its right end: a card past the end makes the hand scroll and cuts it off. */
export const rowWith = (row: Rect, places: readonly Rect[]): Rect => ({ ...row, w: Math.max(row.w, ...places.map((p) => p.x + p.w - row.x)) });

/** A jar as a card of the hand: what it does, and under it where it came from. */
export function jarCard(r: RackView, ways: readonly Way[]): HandCard {
  const uid = r.card.uid as unknown as number;
  const why = ways.length > 0 ? undefined : (r.card.why ?? undefined);
  return { uid, face: faceOf(r.card, uid), ways, why, says: null, tip: { title: r.card.name, line: `${r.card.text} ${why ?? "Costs nothing. Used once."} ${r.says}` } };
}

/** The jar itself, as it stands in the shop and on the bar; where there is none, any. */
function Vessel(props: { readonly id: string; readonly size: number }) {
  if (props.id === "") return <Glyph name="potion" size={props.size} />;
  return <span aria-hidden="true" style={{ flex: "none", display: "block", width: props.size, height: props.size }} dangerouslySetInnerHTML={{ __html: jar(`jar/${props.id}`)({ w: props.size, h: props.size }) }} />;
}

/** What a card or a jar that is picked up says on itself: the words the lead asked for, 2026-12-23. */
export const AGAIN = "Press again to use it";
export const AT_A_FOE = "Press a foe";

/** Picked up it stands out of its place, and put back it is seen to go back. */
export function Lifts(props: { readonly up: boolean; readonly by: readonly [x: number, y: number]; readonly children: ReactNode }): ReactNode {
  const was = useRef(props.up);
  const [back, setBack] = useState(0);
  useEffect(() => {
    if (was.current && !props.up) setBack((n) => n + 1);
    was.current = props.up;
  }, [props.up]);
  const [x, y] = props.by, far = { "--lift-x": `${x}px`, "--lift-y": `${y}px` } as CSSProperties;
  return (
    <span data-lifts="" style={{ ...far, position: "absolute", inset: 0, display: "block", transform: props.up ? `translate(${x}px, ${y}px)` : "none", transition: props.up ? "transform .14s cubic-bezier(.3,1.5,.6,1)" : "none", animation: !props.up && back > 0 ? `put-back-${back % 2} .5s cubic-bezier(.35,0,.5,1)` : "none" }}>
      {props.children}
    </span>
  );
}
export const LIFTS_CSS = [0, 1].map((n) => `@keyframes put-back-${n} { 0% { transform: translate(var(--lift-x), var(--lift-y)); } 55% { transform: translate(calc(var(--lift-x) * -.22), calc(var(--lift-y) * -.5)); } 78% { transform: translate(calc(var(--lift-x) * .06), calc(var(--lift-y) * .1)); } 100% { transform: none; } }`).join(" ");

/** A jar in its place: what it is in, and its name; held, what it waits for. */
export function JarFace(props: { readonly card: HandCard; readonly id: string; readonly spot: HandSpot; readonly up: boolean; readonly can: boolean }): ReactNode {
  const { spot } = props;
  const wide = spot.w >= 96;
  return (
    <Lifts up={props.up} by={[wide ? 30 : 0, wide ? 0 : -16]}>
      <span
        data-jar={props.id}
        data-card-uid={props.card.uid}
        data-card-zone="hand"
        style={{ position: "absolute", inset: 0, right: props.up && wide ? -42 : 0, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: wide ? "flex-start" : "center", gap: 6, padding: wide ? "0 6px 0 7px" : 0, background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", outline: props.up ? "4px solid var(--focus)" : "none", opacity: props.can ? 1 : 0.6, boxShadow: props.up ? "0 10px 14px var(--ink)" : "none" }}
      >
        <Vessel id={props.id} size={Math.min(30, spot.h - 16)} />
        {wide && <span className="display" style={{ fontSize: 15, lineHeight: 1.02, textAlign: "left", overflowWrap: "anywhere" }}>{props.up ? (props.card.answer === undefined ? AT_A_FOE : AGAIN) : props.card.face.title}</span>}
      </span>
    </Lifts>
  );
}

/** The three places, as one plate: those with nothing in them are only marked on it. */
export function EmptyPlaces(props: { readonly rack: Rect; readonly places: readonly Rect[]; readonly full: number }) {
  const tip = useTip({ title: `Jars, ${props.full} of ${PLACES}`, line: "A jar is used once, on your turn, and costs nothing. Shops sell them, and beasts leave them." });
  return (
    <span {...tip} data-region="rack" role="img" aria-label={`Jars, ${props.full} of ${PLACES}`} className="plate" style={{ ...at(props.rack), boxSizing: "border-box", padding: 0 }}>
      {props.places.slice(props.full).map((p) => (
        <span key={`${p.x},${p.y}`} style={{ ...at({ x: p.x - props.rack.x, y: p.y - props.rack.y, w: p.w, h: p.h }), display: "grid", placeItems: "center", opacity: 0.16 }}>
          <Vessel id="" size={26} />
        </span>
      ))}
    </span>
  );
}

/** What a jar does, beside it, while it is pointed at: on its right, or on its left where the page (`wide`) ends there. */
export function JarSays(props: { readonly wide: number; /** The jar's own words, for the meanings of the rules in them. */ readonly says: string; readonly tip: { readonly title: string; readonly line: string }; readonly by: Rect; readonly foot: number }) {
  const { by, tip } = props;
  const means = useMeanings(props.says);
  return (
    <span className="tip" data-peek="" aria-hidden="true" style={{ position: "absolute", left: by.x + by.w + 12 + 300 <= props.wide ? by.x + by.w + 12 : by.x - 12 - 300, bottom: `calc(100% - ${props.foot}px)`, width: 300, boxSizing: "border-box", padding: "9px 12px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)", lineHeight: 1.3 }}>
      <span className="display" style={{ display: "block", fontSize: "var(--fs-lg)" }}>{tip.title}</span>
      {tip.line}
      {means?.node}
    </span>
  );
}
