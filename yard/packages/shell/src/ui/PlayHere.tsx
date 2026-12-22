// A card of the hand picked up by a press, on a game's fight page (LN4015: a press on a card never spends it). Where it
// goes is pressed next, never the card again: a target the game rings, or, for a card that takes none, the play area
// (`PlayHere`), which is drawn only while such a card is held. The card says so in a line (`WhereItGoes`).

import type { CSSProperties } from "react";
import type { InputKind } from "../app/input.ts";
import { useInputKind } from "../app/input.ts";
import type { ActionKey, Rect } from "../game.ts";
import { ActionButton } from "./Button.tsx";
import { useTip } from "./Tip.tsx";
import { at } from "./place.ts";

/** What a picked card says to do next (the kit's brief of 2026-12-22: "Tap where it goes."), by the hand that plays. */
export const WHERE_IT_GOES: Readonly<Record<InputKind, string>> = { mouse: "Click where it goes.", touch: "Tap where it goes.", keys: "Pick where it goes." };

const RING: CSSProperties = { padding: 0, minWidth: 0, minHeight: 0, boxSizing: "border-box", background: "transparent", border: "2px dashed var(--focus)", borderRadius: "var(--radius)" };

/** The play area while a card with no target is picked up: a press on it plays the card, as a drop there does. */
export function PlayHere(props: { readonly card: string; readonly actionKey: ActionKey; readonly rect: Rect; readonly style?: CSSProperties | undefined }) {
  const tip = useTip({ title: props.card, line: `${useInputKind() === "touch" ? "Tap" : "Press"} here to play ${props.card}.` });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} control="play-here" style={{ ...at(props.rect), ...RING, ...props.style }}>
      {null}
    </ActionButton>
  );
}

/** The play area while a card with no target is dragged: the same ring, which takes no pointer. */
export function PlayRing(props: { readonly rect: Rect; readonly style?: CSSProperties | undefined }) {
  return <div data-play-ring="" aria-hidden="true" style={{ ...at(props.rect), ...RING, ...props.style, pointerEvents: "none" }} />;
}

/** The line's box, in design px. */
const LINE = { w: 160, h: 20 } as const;

/**
 * A picked card's line, on its top edge: `card` is where it stands in the hand's zone, `room` that zone's width. In the
 * hand's own stacking context, over its cards.
 */
export function WhereItGoes(props: { readonly card: { readonly x: number; readonly y: number; readonly w: number }; readonly room: number; readonly style?: CSSProperties | undefined }) {
  const left = Math.max(0, Math.min(props.room - LINE.w, props.card.x + props.card.w / 2 - LINE.w / 2));
  return (
    <div data-where-it-goes="" data-words="prompt" style={{ position: "absolute", left, top: props.card.y - LINE.h - 4, width: LINE.w, height: LINE.h, zIndex: 101, display: "grid", placeItems: "center", pointerEvents: "none", ...props.style }}>
      <span style={{ padding: "0 8px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--focus)", borderRadius: "var(--radius)", fontSize: "var(--fs-sm)", lineHeight: "18px", whiteSpace: "nowrap" }}>{WHERE_IT_GOES[useInputKind()]}</span>
    </div>
  );
}
