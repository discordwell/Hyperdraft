// The only element that sends an action (SPEC §6.13, §14.1): a real <button> carrying the legal action's key and its
// name, enabled exactly when the key is legal now. A press sends the key through the one input path (game.ts `Input`
// act), which reads it again against the state.

import type { CSSProperties, ReactNode } from "react";
import type { ActionKey } from "../game.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { TipProps } from "./Tip.tsx";

export function ActionButton(props: {
  /** The legal key this control sends, or null for a control with nothing legal to send now. */
  readonly actionKey: string | null;
  readonly children: ReactNode;
  /** Shown under a disabled control. */
  readonly reason?: string | undefined;
  readonly danger?: boolean | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  readonly onPressed?: (() => void) | undefined;
  /** A tooltip's handlers (Tip.tsx), for a control drawn as a glyph whose words are its tooltip. */
  readonly tip?: TipProps | undefined;
  /** A control that moves the game on (END TURN, SKIP, LEAVE ...): the screen checks hold it whole on screen. */
  readonly moveOn?: string | undefined;
  /** The control's name for a gesture or a test (page.ts `data-control`). */
  readonly control?: string | undefined;
  /** Further attributes of the page contract the control carries (page.ts ATTR: a map's stop and its kind). */
  readonly attrs?: Readonly<Record<string, string>> | undefined;
}) {
  const store = useStore();
  // Read through the snapshot, so the button draws again when the legal actions change.
  const legalNow = useSnap().legal;
  const key = props.actionKey;
  const legal = key !== null && legalNow.some((l) => l.key === key);
  const name = key !== null && legal ? store.nameOf(key) : undefined;
  return (
    <button
      type="button"
      {...props.tip}
      {...props.attrs}
      className={props.className}
      style={props.style}
      data-action-key={legal ? (key ?? undefined) : undefined}
      data-action-name={name}
      data-control={props.control}
      data-danger={props.danger === true ? "true" : undefined}
      data-move-on={props.moveOn}
      aria-label={name}
      disabled={!legal}
      title={!legal ? props.reason : undefined}
      onClick={() => {
        if (key === null) return;
        props.onPressed?.();
        store.send({ kind: "act", key: key as ActionKey });
      }}
    >
      {props.children}
    </button>
  );
}

/** A control that sends nothing to the engine (open a drawer, pick a card up). */
export function UiButton(props: { readonly children: ReactNode; readonly onClick: () => void; readonly disabled?: boolean; readonly selected?: boolean; readonly label?: string; readonly control?: string; readonly tip?: TipProps | undefined; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>> | undefined }) {
  return (
    <button type="button" {...props.tip} {...props.attrs} onClick={props.onClick} disabled={props.disabled} data-selected={props.selected === true ? "true" : undefined} data-control={props.control} aria-label={props.label} style={props.style}>
      {props.children}
    </button>
  );
}
