// How a card of the hand is played, a press or a drop at a time: which of its ways (whole, young, on a host), at which foe,
// and with which things named, held in `Local.hand` until it is one play. Pure: it reads what the engine says of the card
// (mechanics/fall/observe.ts `HandView`: what it asks, what may be named, whom it could go aboard) and answers what a drop
// does, in the engine's own words for a play (mechanics/how.ts `howText`).
//
// A stub until the hand's lane writes the asking: it knows a card that asks nothing past one foe, and holds any other.

import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { HandView } from "../mechanics/fall/observe.ts";
import { howText } from "../mechanics/how.ts";
import { DROP } from "./shape.tsx";
import type { HandHeld, TurnView } from "./shape.tsx";

/** What letting a card go over `drop` (a `data-drop`) does: a play, a card still held for its next answer, or back to the hand. */
export type Dropped = { readonly do: "act"; readonly key: ActionKey } | { readonly do: "hold"; readonly held: HandHeld } | { readonly do: "back" };

/** The foe a drop names, or null for one that names none. */
const foeAt = (view: HandView, drop: string): number | null => view.aims.foes.find((uid) => DROP.foe(uid) === drop) ?? null;

/** The play a card would make let go over `drop`, for what it is worth there; null where it makes none yet. */
export function keyOver(_t: TurnView, view: HandView, held: HandHeld, drop: string | null): ActionKey | null {
  if (drop === null) return null;
  const foe = foeAt(view, drop) ?? held.foe;
  const asksFoe = view.asks?.of === "foe";
  if ((view.asks !== null && !asksFoe) || (asksFoe && foe === null)) return null;
  const how = howText({ way: held.way, things: held.things });
  return `play:${view.card}${asksFoe ? `:e${foe}` : ""}${how === "" ? "" : `>${how}`}` as ActionKey;
}

export function dropOn(t: TurnView, view: HandView, held: HandHeld, drop: string | null): Dropped {
  if (drop === null) return { do: "back" };
  const key = keyOver(t, view, held, drop);
  return key === null ? { do: "hold", held: { ...held, foe: foeAt(view, drop) ?? held.foe } } : { do: "act", key };
}
