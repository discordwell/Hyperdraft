// The only element that sends an action (SPEC §6.13, §14.1): a real <button>
// carrying the LegalAction's key and its name, enabled exactly when the key is
// legal now. A press re-reads the key against the current legal actions.

import type { CSSProperties, ReactNode } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import type { TipProps } from "./Tip.tsx";

export function ActionButton(props: {
  /** The legal key this control sends, or null for a control with nothing legal to send now. */
  readonly actionKey: string | null;
  readonly children: ReactNode;
  /** Shown under a disabled control. */
  readonly reason?: string | undefined;
  readonly danger?: boolean | undefined;
  readonly suggested?: boolean | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  readonly onPressed?: () => void | undefined;
  readonly onFocus?: (() => void) | undefined;
  /** A tooltip's handlers (shared/ui/Tip.tsx), for a control drawn as a glyph whose words are its tooltip. */
  readonly tip?: TipProps | undefined;
}) {
  const store = useStore();
  const snap = useSnap();
  const key = props.actionKey;
  const legal = key !== null && store.isLegal(key);
  const name = key !== null && legal ? store.nameOf(key) : undefined;
  return (
    <button
      type="button"
      {...props.tip}
      className={props.className}
      style={props.style}
      data-action-key={legal ? key : undefined}
      data-action-name={name}
      data-danger={props.danger === true ? "true" : undefined}
      data-suggested={props.suggested === true || (legal && snap.suggested === key) ? "true" : undefined}
      aria-label={name}
      disabled={!legal}
      title={!legal ? props.reason : undefined}
      onFocus={(e) => {
        props.tip?.onFocus(e);
        props.onFocus?.();
      }}
      onClick={() => {
        if (key === null) return;
        props.onPressed?.();
        store.press(key);
      }}
    >
      {props.children}
    </button>
  );
}

/** A client control that sends nothing to the core (stage a card, open a drawer). */
export function UiButton(props: { readonly children: ReactNode; readonly onClick: () => void; readonly disabled?: boolean; readonly selected?: boolean; readonly label?: string; readonly data?: Record<string, string> }) {
  const data = Object.fromEntries(Object.entries(props.data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  return (
    <button type="button" onClick={props.onClick} disabled={props.disabled} data-selected={props.selected === true ? "true" : undefined} aria-label={props.label} {...data}>
      {props.children}
    </button>
  );
}
