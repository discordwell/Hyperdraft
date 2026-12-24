// How a card of the phone's own hand (hand.tsx) is played: a tap picks it up or a drag carries it, and what it is let go
// on takes it. The desk's hand is the shell's (packages/shell/src/ui/hand/plays.ts), which holds the same rule.

import type { CSSProperties } from "react";
import { useSyncExternalStore } from "react";
import type { ActionKey, Legal, Rect } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { lightOn } from "../skin/aim.ts";
import type { Shape } from "../engine.tsx";
import { enemyId } from "../table.tsx";

type Play = { readonly key: ActionKey; readonly target: number | null };

export function playsOf(legal: readonly Legal<Shape>[], uid: number): Play[] {
  return legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, target: l.action.target }] : []));
}

/** Whether a card's plays are each at a target: it is aimed there with the arrow, and never carried (the owner, 2026-12-24). */
export const aims = (plays: readonly Play[]): boolean => plays.length > 0 && plays.every((x) => x.target !== null);

/** The play a card let go on `target` (a `data-drop`) takes: a card with no target anywhere on the stage, a card for a foe on that foe alone. Null where it plays nothing. */
export function playAt(plays: readonly Play[], target: string | null): ActionKey | null {
  if (target === null) return null;
  return plays.find((x) => x.target === null || enemyId(x.target) === target)?.key ?? null;
}

/** An enemy's move while the card held would change it. */
export const AIMED_LOOK = { outline: "3px solid var(--focus)", outlineOffset: 2 } as const;

/** The hand card being dragged now, or null: read as its uid alone, so a move of the pointer draws nothing again. */
export function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === "hand" ? d.uid : null;
}

/** What the hand card being dragged is held over, by its drop name; null with no drag, or over nothing. */
export function useOver(): string | null {
  const read = () => drags.get()?.over ?? null;
  return useSyncExternalStore(drags.subscribe, read, read);
}

const RING: CSSProperties = { padding: 0, minWidth: 0, minHeight: 0, boxSizing: "border-box" };

/** The sea while a card with no target is picked up: a tap on it plays the card, as a drop there does. */
export function PlayHere(props: { readonly card: string; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: props.card, line: `Tap here to play ${props.card}.` });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} control="play-here" style={{ ...at(props.rect), ...RING, ...lightOn("stage", true) }}>
      {null}
    </ActionButton>
  );
}

/** The sea while a card with no target is dragged: the same ring, which takes no pointer. */
export const PlayRing = (props: { readonly rect: Rect; readonly lit: boolean }) => <div data-play-ring="" aria-hidden="true" style={{ ...at(props.rect), ...RING, ...lightOn("stage", props.lit), pointerEvents: "none" }} />;
