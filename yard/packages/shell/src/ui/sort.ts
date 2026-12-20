// The shared look at the draw pile, pure (Sort.tsx draws it): the cards a pending look shows, in the order they will be
// drawn, the order the player sorts them into, which of them she discards, and the one answer that sends it.
//
// The look is core's `scry` operation and its one pending choice, `scryPlace` (packages/core/src/engine/scry.ts): it
// shows the cards on top of the draw pile at once and takes one answer, the cards to keep, front first; each card left
// out is discarded. Every game on the chassis raises it with no code of its own, and this file reads it off the
// chassis's observation by its shape alone, so the shell draws it for any such game: a game whose observation wraps the
// chassis's names where it is (`GameClient.sort.observation`, `lookIn`). The answer is core's key, `scryPlace:` and the
// kept cards' uids in order, which the engine's step takes for any arrangement of the cards shown (core step.ts
// `legalAction`), listed or not.

import type { CardFace, GameClient, GameShape, Gesture, ObsOf, Rarity } from "../game.ts";

/** A card a look shows, as the chassis's observation gives it (core observe.ts `CardView`): the fields read here. */
export type SortCardView = {
  readonly uid: number;
  readonly card: string;
  readonly name: string;
  readonly type: string;
  readonly rarity: Rarity;
  readonly cost: number | null;
  readonly text: string;
  readonly tierMark?: { readonly word: string | null; readonly plus: number };
};

/** A look the engine waits on: the cards it shows, in the order they will be drawn, and the card whose words look, if any. */
export type SortChoice = { readonly cards: readonly SortCardView[]; readonly by: SortCardView | null };

/** The answer's prefix: core's key for the look's one answer. */
const ANSWER = "scryPlace:";

const isCard = (x: unknown): x is SortCardView => typeof x === "object" && x !== null && typeof (x as { uid?: unknown }).uid === "number" && typeof (x as { name?: unknown }).name === "string";

/**
 * The look the engine waits on in an observation, or null: a chassis encounter whose pending choice is a look, its
 * cards shown as the draw pile holds them (the window first, then the cards the look turned up).
 */
export function sortChoiceOf(obs: unknown): SortChoice | null {
  const screen = (obs as { readonly screen?: { readonly view?: unknown; readonly pending?: unknown } } | null)?.screen;
  if (screen?.view !== "encounter") return null;
  const p = screen.pending as { readonly choice?: unknown; readonly window?: unknown; readonly revealed?: unknown; readonly by?: unknown } | null | undefined;
  if (p?.choice !== "scryPlace" || !Array.isArray(p.window) || !Array.isArray(p.revealed)) return null;
  const cards = [...p.window, ...p.revealed];
  if (!cards.every(isCard)) return null;
  return { cards, by: isCard(p.by) ? p.by : null };
}

/** The look the engine waits on in a game's observation, read off the chassis's observation inside it, or null. */
export function lookIn<G extends GameShape>(game: Pick<GameClient<G>, "sort">, obs: ObsOf<G> | null): SortChoice | null {
  if (obs === null) return null;
  const read = game.sort?.observation;
  return sortChoiceOf(read === undefined ? obs : read(obs));
}

/** The look's one line: the shell's (`SORT_WORDS.line`), or the game's own (`GameClient.sort.line`). */
export function sortLine<G extends GameShape>(game: Pick<GameClient<G>, "sort">, choice: SortChoice, obs: ObsOf<G> | null): string {
  return game.sort?.line?.(choice, obs) ?? SORT_WORDS.line(choice.cards.length);
}

/** A card's face as the shell draws it when the game gives none (`GameClient.sort.face`): its name, words, kind and cost. */
export function plainFace(c: SortCardView): CardFace {
  const mark = c.tierMark ?? { word: null, plus: 0 };
  return {
    uid: c.uid,
    title: mark.word !== null ? `${c.name} (${mark.word})` : `${c.name}${"+".repeat(Math.max(0, mark.plus - 1))}`,
    text: c.text,
    kind: c.type,
    rarity: c.rarity,
    art: null,
    glyph: null,
    cost: c.cost,
    upgraded: mark.plus > 0,
  };
}

/** The order with `uid` taken out and put at `index` (clamped): the card takes that place and the rest close up round it. */
export function moveTo(order: readonly number[], uid: number, index: number): number[] {
  const rest = order.filter((u) => u !== uid);
  if (rest.length === order.length) return [...order];
  const at = Math.max(0, Math.min(rest.length, index));
  return [...rest.slice(0, at), uid, ...rest.slice(at)];
}

/** The answer that keeps the cards of `order` not in `out`, in that order: the first one is drawn first. */
export const sortKey = (order: readonly number[], out: ReadonlySet<number>): string => `${ANSWER}${order.filter((u) => !out.has(u)).join(",")}`;

/** The cards an answer keeps, front first, or null when the key is not a look's answer. */
export function keptOf(key: string): number[] | null {
  if (!key.startsWith(ANSWER)) return null;
  const body = key.slice(ANSWER.length);
  if (body === "") return [];
  const uids = body.split(",").map(Number);
  return uids.every((u) => Number.isInteger(u)) ? uids : null;
}

/** The page's names for the look's parts: the panel, each card, each card's discard switch and the control that answers. */
export const SORT = {
  region: "sort",
  cardAttr: "data-sort-card",
  discardAttr: "data-sort-discard",
  outAttr: "data-sort-out",
  done: "sort-done",
  peek: "sort-peek",
} as const;

export const sortSel = {
  card: (uid: number): string => `[${SORT.cardAttr}="${uid}"]`,
  discard: (uid: number): string => `[${SORT.discardAttr}="${uid}"]`,
  done: `[data-control="${SORT.done}"]`,
  peek: `[data-control="${SORT.peek}"]`,
} as const;

/**
 * How a player makes a look's answer on the panel as it opens (the cards in the order shown, none discarded), for the
 * drivers that make every action by its gesture (gfx/drive.ts): each card brought to its place by a click on it and a
 * click on the card standing there, each card left out discarded by its switch, then DONE. An answer the panel opens on
 * is DONE alone. Null when the key is no answer to this look.
 */
export function sortGesture(choice: SortChoice, key: string): Gesture | null {
  const kept = keptOf(key);
  const shown = choice.cards.map((c) => c.uid);
  if (kept === null || new Set(kept).size !== kept.length || !kept.every((u) => shown.includes(u))) return null;
  const out = shown.filter((u) => !kept.includes(u));
  if (out.length === 0 && kept.every((u, i) => shown[i] === u)) return { kind: "click", at: `${sortSel.done}[data-action-key="${key}"]` };
  const target = [...kept, ...out];
  let now = [...shown];
  const steps: Gesture[] = [];
  target.forEach((u, i) => {
    if (now[i] === u) return;
    steps.push({ kind: "click", at: sortSel.card(u) }, { kind: "click", at: sortSel.card(now[i]!) });
    now = moveTo(now, u, i);
  });
  for (const u of out) steps.push({ kind: "click", at: sortSel.discard(u) });
  steps.push({ kind: "click", at: sortSel.done });
  return { kind: "steps", steps };
}

/** The panel's words (the owner, 2026-12-20: "show the next X cards and let you sort them"). */
export const SORT_WORDS = {
  /**
   * The one line, as the chassis draws: the kept cards come off the pile first, the left one first. With one card there
   * is no left.
   */
  line: (n: number): string => (n === 1 ? "Keep it on top, or discard it." : "The card on the left is drawn first."),
  title: "Sort the cards",
  done: "DONE",
  /** A card's switch: DISCARD marks it, and marked it reads DISCARDED, lit, until a press keeps it again. */
  discard: "DISCARD",
  discarded: "DISCARDED",
  doneTip: { title: "Done", line: "The cards go back in this order. Any marked to discard go to your discard pile." },
  /** What a card of the panel says to a screen reader: how it moves. */
  cardHow: "Drag it to a new place, or press it and then the card whose place it takes; the arrow keys move it too.",
  /** A card's tooltip, under its name. */
  cardLine: "Drag it to a new place, or tap it and then the card whose place it takes.",
  discardTip: { title: "Discard", line: "It goes to your discard pile when you press Done." },
  discardedTip: { title: "Discarded", line: "It goes to your discard pile when you press Done. Press again to keep it." },
  /** The control that hides the panel to show what it covers, and brings it back. */
  peek: "PEEK",
  back: "BACK",
  peekTip: { title: "Peek", line: "Hide these cards to see what is under them." },
  backTip: { title: "Back", line: "Show the cards again." },
} as const;
