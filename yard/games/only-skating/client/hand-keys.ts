// Her hand by the keys (packages/shell/src/ui/hand/keys.ts has the rule): a number picks a card up or puts it back, the
// arrows go over the foes it is for, and Enter plays it where it goes one way, or goes to the first of them. The foe the
// keys stand on is looked at as one under the pointer is, and Enter there is its plate's own press.

import { useLayoutEffect, useRef } from "react";
import { ATTR } from "../../../packages/shell/src/page.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { focusQuietly } from "../../../packages/shell/src/ui/Tip.tsx";
import { keyDoes } from "../../../packages/shell/src/ui/hand/keys.ts";
import type { HandKey } from "../../../packages/shell/src/ui/hand/now.ts";
import { takeHandKeys } from "../../../packages/shell/src/ui/hand/now.ts";

export type HandRowNow = {
  /** The hand as it lies, by its cards. */
  readonly cards: readonly number[];
  readonly aim: number | null;
  readonly playsOf: (uid: number) => readonly { readonly key: ActionKey; readonly target: number | null }[];
  /** A question is asked of the hand: a number goes to its card, and Enter answers with it. */
  readonly choosing: boolean;
  /** Nothing is hers to do: the foes' turn plays. */
  readonly blocked: boolean;
  /** Picks the card up, or puts it back. */
  readonly pick: (uid: number) => void;
  readonly play: (key: ActionKey) => void;
};

/** Hands the page's keys to her hand while the fight is drawn; the fight says how the hand lies now by the function it gets back. */
export function useHandKeys(): (now: HandRowNow) => void {
  const row = useRef<HandRowNow | null>(null);
  row.current = null;
  useLayoutEffect(() => takeHandKeys((e) => row.current !== null && handKeyed(e, row.current)), []);
  return (now) => void (row.current = now);
}

/** A card of the hand as it is drawn. */
export const handCard = (uid: number): HTMLElement | null => document.querySelector<HTMLElement>(`[${ATTR.cardZone}="hand"][data-card-uid="${uid}"]`);
const cardButton = (uid: number): HTMLElement | null => handCard(uid)?.closest("button") ?? null;
/** The plate of the foe this play is on; the box over his figure is the pointer's. */
const plateOf = (key: ActionKey): HTMLElement | null => document.querySelector(`[${ATTR.actionKey}="${key}"]:not([tabindex="-1"])`);

function handKeyed(e: HandKey, row: HandRowNow): boolean {
  if (row.blocked) return false;
  const on = e.target instanceof Element ? e.target.closest("button, a[href], [role=button]") : null;
  const held = row.aim === null ? null : cardButton(row.aim);
  // Enter on a control is that control's; on the card she holds it plays the card.
  if (e.key === "Enter" && on !== null && on !== held) return false;
  const does = keyDoes(e.key, { at: row.cards, aim: row.aim, playsOf: row.playsOf, choosing: row.choosing });
  if (does === null) return false;
  if (does.t === "play") row.play(does.key);
  else if (does.t === "place") {
    const plates = row.playsOf(row.aim!).flatMap((p) => plateOf(p.key) ?? []);
    const at = plates.indexOf(document.activeElement as HTMLElement);
    plates.at(at < 0 ? (does.step < 0 ? -1 : 0) : (at + does.step) % plates.length)?.focus();
  } else {
    if (does.t !== "read") row.pick(does.uid);
    // The card has the keys, so no button pressed before it is pressed again.
    if (does.t === "drop") (document.activeElement as HTMLElement | null)?.blur();
    else if (does.t === "read") cardButton(does.uid)?.focus();
    else focusQuietly(cardButton(does.uid));
  }
  return true;
}
