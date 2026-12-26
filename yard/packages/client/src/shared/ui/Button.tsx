// The only element that sends an action (SPEC §6.13, §14.1): a real <button>
// carrying the LegalAction's key and its name, enabled exactly when the key is
// legal now. A press re-reads the key against the current legal actions.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import type { Needs } from "../app/hold.ts";
import { inputKind } from "../app/input.ts";
import type { TipProps } from "./Tip.tsx";

/**
 * Where a look's controls send (a day off looked at before it is taken; the owner, 2026-12-06): the keys legal in the
 * look, their names, and the press that takes the day off and then does the thing. A control under one carries its
 * key as `data-look-key`, never `data-action-key`, since nothing it names is legal until the day off is taken.
 */
export type LookRoute = {
  readonly isLegal: (key: string) => boolean;
  readonly nameOf: (key: string) => string;
  readonly press: (key: string) => void;
  /** Why nothing in the look can be done today (a closed day off's look), or null when its first press takes the day. */
  readonly closed: string | null;
};

export const LookRouteContext = createContext<LookRoute | null>(null);

export function ActionButton(props: {
  /** The legal key this control sends, or null for a control with nothing legal to send now. */
  readonly actionKey: string | null;
  /**
   * A mouse's click does not press it (a card is played by a drag that means it, or by its key); a key's does, and a
   * finger's tap does, since a play needs no drag by touch (DESIGN 1.1 rule 3: a tap-then-tap play).
   */
  readonly keyboardOnly?: boolean;
  readonly children: ReactNode;
  /** The id of words drawn at rest that say why the control is disabled (aria-describedby), while it is. */
  readonly whyId?: string | undefined;
  readonly danger?: boolean | undefined;
  readonly suggested?: boolean | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  readonly onPressed?: () => void | undefined;
  /** What the page it leads to needs, where his way there begins with the press itself: it does once that is here (app/hold.ts). */
  readonly first?: (() => Needs) | undefined;
  readonly onFocus?: (() => void) | undefined;
  /** A tooltip's handlers (shared/ui/Tip.tsx), for a control drawn as a glyph whose words are its tooltip. */
  readonly tip?: TipProps | undefined;
  /** The control is a card offered or to choose, whose right click and hold are its explanation's (the owner, 2026-12-19: "right clicking on a card selection should show upgrades"). */
  readonly pick?: boolean | undefined;
  /** A control that moves the game on (END TURN, SKIP, LEAVE, DONE ...): the frame checks hold it whole on screen (MOVE_ON). */
  readonly moveOn?: string | undefined;
}) {
  const store = useStore();
  const snap = useSnap();
  const look = useContext(LookRouteContext);
  const key = props.actionKey;
  const legal = key !== null && (look === null ? store.isLegal(key) : look.isLegal(key));
  const name = key !== null && legal ? (look === null ? store.nameOf(key) : look.nameOf(key)) : undefined;
  return (
    <button
      type="button"
      {...props.tip}
      className={props.className}
      style={props.style}
      data-action-key={legal && look === null ? key : undefined}
      data-look-key={legal && look !== null ? key : undefined}
      data-action-name={name}
      data-danger={props.danger === true ? "true" : undefined}
      data-move-on={props.moveOn}
      data-pick={props.pick === true ? "" : undefined}
      data-suggested={props.suggested === true || (legal && snap.suggested === key) ? "true" : undefined}
      aria-label={name}
      disabled={!legal}
      title={!legal ? (look?.closed ?? undefined) : undefined}
      aria-describedby={!legal ? props.whyId : undefined}
      onFocus={(e) => {
        props.tip?.onFocus(e);
        props.onFocus?.();
      }}
      onClick={(event) => {
        if (key === null || (props.keyboardOnly === true && event.detail !== 0 && inputKind() !== "touch")) return;
        const does = () => {
          props.onPressed?.();
          if (look === null) store.press(key);
          else look.press(key);
        };
        if (props.first === undefined) does();
        else store.drawn.first(props.first(), does);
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
