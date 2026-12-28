// The only element that sends an action (SPEC §6.13, §14.1): a real <button> carrying the legal action's key and its
// name, enabled exactly while the page it stands on offers the key (store.ts `Snapshot.offered`). A press sends the key
// through the one input path (game.ts `Input` act), which reads it again against the state.

import type { ButtonHTMLAttributes, CSSProperties, MouseEvent, ReactNode, Ref } from "react";
import type { ActionKey } from "../game.ts";
import { offeredAs } from "../game.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { TipProps, TipWords } from "./Tip.tsx";
import { whyNot } from "./refused.ts";
import { byPointer, useTip } from "./Tip.tsx";
import { hostedPage } from "../wiki/ask-site.ts";
import { openWhy } from "../wiki/store.ts";

export function ActionButton(props: {
  /** The legal key this control sends, or null for a control with nothing legal to send now. It may say more than the one that is offered: the end of a turn that names the hand as the player has laid it (engine.ts `offeredAs`). */
  readonly actionKey: string | null;
  readonly keyboardOnly?: boolean;
  readonly children: ReactNode;
  /** Shown under a disabled control. */
  readonly reason?: string | undefined;
  /** The reason in a word or two ("9 short"): said where it is pressed while it takes no press (ui/refused.ts), and the press opens nothing. */
  readonly short?: string | null | undefined;
  readonly danger?: boolean | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  readonly onPressed?: (() => void) | undefined;
  /**
   * A tooltip's handlers (Tip.tsx): what the control does, in the game's words. Absent, its tooltip is the engine's own
   * name for the action (a disabled control's, the reason it gives), so no control the shell draws for an action stands
   * with none (ask T7-tip-every-control). Null: the game says it its own way, beside the pointer or in the control, and
   * the control has no tooltip at all.
   */
  readonly tip?: TipProps | null | undefined;
  /** A control that moves the game on (END TURN, SKIP, LEAVE ...): the screen checks hold it whole on screen. */
  readonly moveOn?: string | undefined;
  /**
   * A thing that costs something. As asked, 2026-12-24: "one press on the goods shows the thing large with its price and a
   * button that says what it does ("BUY 90"); only that button ... pays. A press on the goods never does, not the first, not
   * the second". So it sends nothing: what stands round it takes it up (CardList.tsx `useTaken`).
   */
  readonly goods?: boolean | undefined;
  /** The button that pays, or gives something up: it is named so for the player's hand and for the tests (page.ts `ATTR.pays`). */
  readonly pays?: boolean | undefined;
  /** What a screen reader calls it, where the game says it better than the engine's name for the action; absent, that name. */
  readonly label?: string | undefined;
  /** The control's name for a gesture or a test (page.ts `data-control`). */
  readonly control?: string | undefined;
  /** Further attributes of the page contract the control carries (page.ts ATTR: a map's stop and its kind). */
  readonly attrs?: Readonly<Record<string, string>> | undefined;
}) {
  const store = useStore();
  // Read through the snapshot, so the button draws again when what the page offers changes.
  const { offered } = useSnap();
  const key = props.actionKey;
  const by = key === null ? null : offeredAs(key), legal = by !== null && offered.some((l) => l.key === by);
  const name = key !== null && legal ? store.nameOf(key) : undefined;
  const said = useTip({ title: name ?? props.reason ?? "", line: "" });
  const own = props.tip === null ? undefined : (props.tip ?? (name !== undefined || props.reason !== undefined ? said : undefined));
  // A disabled control's reason, read by a finger (touch rule 4): a hover never reaches one. A tap
  // on it opens the control's words with the reason under them (a disabled control acts on no tap, Tip.tsx `actsOf`).
  const whyTitle = own?.["data-tip"] || (props.reason ?? "");
  // For a game that gives its terms, the reason's popout offers Why? on the hosted page, whose model answers it
  // (wiki/Panel.tsx; the YARD kit's design 2.5). Anywhere else it led to a page that said the reason again (a player by
  // hand, 2026-12-27).
  const asks = store.game.words.terms !== undefined && hostedPage();
  const reason = props.reason;
  const why = useTip({ title: whyTitle, line: whyLine(whyTitle, own?.["data-tip-line"] ?? "", reason), ...(asks && reason !== undefined ? { more: { label: "Why?", go: () => openWhy(reason, whyTitle === reason ? null : whyTitle) } } : {}) });
  const tip = !legal && props.reason !== undefined && own !== undefined ? byPointer(own, why) : own;
  return (
    <button
      type="button"
      {...tip}
      {...(legal ? {} : whyNot(props.short))}
      {...props.attrs}
      className={props.className}
      style={props.style}
      data-action-key={legal && props.goods !== true ? by : undefined}
      data-goods={legal && props.goods === true ? (key ?? undefined) : undefined}
      data-pays={props.pays === true ? "" : undefined}
      data-action-name={name}
      data-control={props.control}
      data-danger={props.danger === true ? "true" : undefined}
      data-move-on={props.moveOn}
      aria-label={props.label ?? name}
      disabled={!legal}
      aria-description={!legal ? props.reason : undefined}
      onClick={(event) => {
        if (key === null || props.goods === true || (props.keyboardOnly && event.detail !== 0)) return;
        props.onPressed?.();
        store.send({ kind: "act", key: key as ActionKey });
      }}
    >
      {props.children}
    </button>
  );
}

/**
 * What a finger reads under the `title` of a control that takes no press now: the `reason`; or the control's `own` line,
 * where that gives the reason itself and says what the control does besides. Regression (by finger, 2026-12-24): a train's
 * HIGHBALL held before it could be called said why not, and nowhere what it does, which a mouse reads with it. Nothing
 * where there is no reason. Pure.
 */
export const whyLine = (title: string, own: string, reason: string | undefined): string => (reason === undefined || title === reason ? "" : own.includes(reason) ? own : reason);

/** A control that sends nothing to the engine (open a drawer, pick a card up). */
export function UiButton(props: { readonly children: ReactNode; readonly onClick: (e: MouseEvent) => void; readonly disabled?: boolean; readonly selected?: boolean; readonly label?: string; readonly control?: string; readonly tip?: TipProps | undefined; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>> | undefined }) {
  return (
    <button type="button" {...props.tip} {...props.attrs} onClick={props.onClick} disabled={props.disabled} data-selected={props.selected === true ? "true" : undefined} data-control={props.control} aria-label={props.label} style={props.style}>
      {props.children}
    </button>
  );
}

/**
 * A control the shell draws, with the tooltip that says what it does (ask T7-tip-every-control: the title's NEW RUN and
 * SETTINGS, the new-run page's BACK and START, the intro's SKIP and CONTINUE, a drawer's close and every choice of the
 * settings drawer had none). `focusOpens` false: a control the shell hands the focus to as its page is drawn (an intro's
 * or a scene's CONTINUE) opens its tooltip on a hover alone, so none stands over the lines it goes on from.
 */
export function TipButton(props: ButtonHTMLAttributes<HTMLButtonElement> & { readonly words: TipWords; readonly focusOpens?: boolean; readonly buttonRef?: Ref<HTMLButtonElement> }) {
  const { words, focusOpens, buttonRef, ...rest } = props;
  const tip = useTip(words, { focusOpens: focusOpens !== false });
  return <button type="button" {...tip} {...rest} ref={buttonRef} />;
}
