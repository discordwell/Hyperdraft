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
//
// A look may take one card instead (core Choice `take`; the owner, 2026-12-21: "show them the next 3 cards and then let
// them pick one"): the same panel shows the cards, a press on one takes it into the hand, and its key is that card's.
// Where a card she does not keep goes is the game's word (`SortParts.letGo`): the discard pile, or the bottom of her deck.

import type { CardFace, GameClient, GameShape, Gesture, LetGo, ObsOf, Rarity, SortMarks, SortParts } from "../game.ts";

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

/** A look the engine waits on: the cards it shows, in the order they will be drawn, the card whose words look, if any, and whether she takes one of them. */
export type SortChoice = { readonly cards: readonly SortCardView[]; readonly by: SortCardView | null; readonly takes: boolean };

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
  const p = screen.pending as { readonly choice?: unknown; readonly window?: unknown; readonly revealed?: unknown; readonly by?: unknown; readonly take?: unknown } | null | undefined;
  if (p?.choice !== "scryPlace" || !Array.isArray(p.window) || !Array.isArray(p.revealed)) return null;
  const cards = [...p.window, ...p.revealed];
  if (!cards.every(isCard)) return null;
  return { cards, by: isCard(p.by) ? p.by : null, takes: p.take === 1 };
}

/** What a game says of the shared look; nothing where its page draws its looks itself. */
const partsOf = <G extends GameShape>(game: Pick<GameClient<G>, "sort">): SortParts<G> | undefined => (game.sort === "own" ? undefined : game.sort);

/** The chassis's observation, out of the game's own where it wraps it (`SortParts.observation`). */
export const chassisOf = <G extends GameShape>(game: Pick<GameClient<G>, "sort">, obs: ObsOf<G>): unknown => {
  const read = partsOf(game)?.observation;
  return read === undefined ? obs : read(obs);
};

/** The look the shell draws, read off the chassis's observation: null while the engine waits on none, and in a game that draws its looks itself. */
export const lookIn = <G extends GameShape>(game: Pick<GameClient<G>, "sort">, obs: ObsOf<G> | null): SortChoice | null => (obs === null || game.sort === "own" ? null : sortChoiceOf(chassisOf(game, obs)));

/** The look's one line: the shell's (`SORT_WORDS.line`), or the game's own (`GameClient.sort.line`). `two`: its cards stand in two rows. */
export function sortLine<G extends GameShape>(game: Pick<GameClient<G>, "sort">, choice: SortChoice, obs: ObsOf<G> | null, two = false): string {
  const own = partsOf(game)?.line?.(choice, obs);
  if (own !== undefined) return own;
  const words = wordsOf(game, obs);
  return choice.takes ? words.take(choice.cards.length) : two ? words.lineOfTwo : words.line(choice.cards.length);
}

/** What the line says under the pointer, where the game's own keeps its sentence there (`SortParts.lineTip`); null for none. */
export const sortLineTip = <G extends GameShape>(game: Pick<GameClient<G>, "sort">, choice: SortChoice, obs: ObsOf<G> | null): string | null => partsOf(game)?.lineTip?.(choice, obs) ?? null;

/** A card of the look as the game draws it, or as the shell does (`plainFace`). */
export const lookFace = <G extends GameShape>(game: Pick<GameClient<G>, "sort">, card: SortCardView, obs: ObsOf<G> | null): CardFace => partsOf(game)?.face?.(card, obs) ?? plainFace(card);

/** What is to be seen on it besides (`SortParts.marks`). */
export const lookMarks = <G extends GameShape>(game: Pick<GameClient<G>, "sort">, card: SortCardView, obs: ObsOf<G> | null): SortMarks | null => partsOf(game)?.marks?.(card, obs) ?? null;

/** A card's face as the shell draws it when the game gives none (`GameClient.sort.face`): its name, words, kind and cost. */
export function plainFace(c: SortCardView): CardFace {
  const mark = c.tierMark ?? { word: null, plus: 0 };
  return {
    uid: c.uid,
    title: mark.word !== null ? `${c.name} (${mark.word})` : c.name,
    text: c.text,
    kind: c.type,
    rarity: c.rarity,
    art: null,
    glyph: null,
    cost: c.cost,
    upgraded: mark.plus > 0,
    plus: mark.plus,
  };
}

/** The order with `uid` taken out and put at `index` (clamped): the card takes that place and the rest close up round it. */
export function moveTo(order: readonly number[], uid: number, index: number): number[] {
  const rest = order.filter((u) => u !== uid);
  if (rest.length === order.length) return [...order];
  const at = Math.max(0, Math.min(rest.length, index));
  return [...rest.slice(0, at), uid, ...rest.slice(at)];
}

/** The places of a look of `n`: `across` of them in a row, from left to right and then the row under it, `pitch` from one to the next and `down` from a row to the next; a card's size. */
export type Places = { readonly n: number; readonly across: number; readonly pitch: number; readonly down: number; readonly w: number; readonly h: number };

/** How far from the first place another is. */
export const placeAt = (p: Pick<Places, "across" | "pitch" | "down">, i: number): { readonly x: number; readonly y: number } => ({ x: (i % p.across) * p.pitch, y: Math.floor(i / p.across) * p.down });

/**
 * The place a card lifted from place `at` is over, `dx` and `dy` from it: the nearest to the card's own middle. Null clear
 * of them all, where it goes home from: further over or under them, or past their ends, than half a card's width. Pure.
 */
export function placeOver(p: Places, at: number, dx: number, dy: number): number | null {
  const from = placeAt(p, at), x = from.x + dx, y = from.y + dy, near = p.w / 2;
  const past = (v: number, last: number, half: number): boolean => v < -half - near || v > last + half + near;
  const [cols, rows] = [Math.min(p.n, p.across), Math.ceil(p.n / p.across)];
  if (past(x, (cols - 1) * p.pitch, p.w / 2) || past(y, (rows - 1) * p.down, p.h / 2)) return null;
  const nearest = (v: number, step: number, count: number): number => (count === 1 ? 0 : Math.max(0, Math.min(count - 1, Math.round(v / step))));
  return Math.min(p.n - 1, nearest(y, p.down, rows) * p.across + nearest(x, p.pitch, cols));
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

/** The page's names for the look's parts: the panel, each card, each place, each card's discard switch and the control that answers. */
export const SORT = {
  region: "sort",
  cardAttr: "data-sort-card",
  discardAttr: "data-sort-discard",
  outAttr: "data-sort-out",
  /** A place in the row, by its number from 0, while a card is lifted; and the one it goes to now. */
  placeAttr: "data-sort-place",
  overAttr: "data-sort-over",
  takeAttr: "data-sort-take",
  done: "sort-done",
  peek: "sort-peek",
} as const;

export const sortSel = {
  card: (uid: number): string => `[${SORT.cardAttr}="${uid}"]`,
  place: (at: number): string => `[${SORT.placeAttr}="${at}"]`,
  discard: (uid: number): string => `[${SORT.discardAttr}="${uid}"]`,
  take: (uid: number): string => `[${SORT.takeAttr}="${uid}"]`,
  done: `[data-control="${SORT.done}"]`,
  peek: `[data-control="${SORT.peek}"]`,
} as const;

/**
 * How a player makes a look's answer on the panel as it opens (the cards in the order shown, none discarded), for the
 * drivers that make every action by its gesture (gfx/drive.ts): each card brought to its place by a click on it and a
 * click on that place, which lies over the card standing there, each card left out lifted and discarded by its switch (which
 * a phone's two rows show on the lifted card alone), then DONE. An answer the panel opens on is DONE alone. A look that takes one card is answered by a press on it. Null when the key is no answer to this look.
 */
export function sortGesture(choice: SortChoice, key: string): Gesture | null {
  const kept = keptOf(key);
  const shown = choice.cards.map((c) => c.uid);
  if (kept === null || new Set(kept).size !== kept.length || !kept.every((u) => shown.includes(u))) return null;
  if (choice.takes) return kept.length === 1 ? { kind: "click", at: sortSel.take(kept[0]!) } : null;
  const out = shown.filter((u) => !kept.includes(u));
  if (out.length === 0 && kept.every((u, i) => shown[i] === u)) return { kind: "click", at: `${sortSel.done}[data-action-key="${key}"]` };
  const target = [...kept, ...out];
  let now = [...shown];
  const steps: Gesture[] = [];
  target.forEach((u, i) => {
    if (now[i] === u) return;
    steps.push({ kind: "click", at: sortSel.card(u) }, { kind: "click", at: sortSel.place(i) });
    now = moveTo(now, u, i);
  });
  for (const u of out) steps.push({ kind: "click", at: sortSel.card(u) }, { kind: "click", at: sortSel.discard(u) });
  steps.push({ kind: "click", at: sortSel.done });
  return { kind: "steps", steps };
}

/** Where a card she does not keep goes when the game says nothing (`SortParts.letGo`): the chassis's scry discards it. */
export const LET_GO: LetGo = { word: "DISCARD", marked: "DISCARDED", place: "your discard pile" };

/** The panel's words (the owner, 2026-12-20: "show the next X cards and let you sort them"), with the game's word for a card let go. */
export const sortWords = ({ word, marked, place }: LetGo) =>
  ({
    /**
     * The one line, as the chassis draws: the kept cards come off the pile first, the left one first. With one card there
     * is no left.
     */
    line: (n: number): string => (n === 1 ? `Keep it on top, or send it to ${place}.` : "The card on the left is drawn first."),
    /** The same where the cards stand in two rows. */
    lineOfTwo: "The top row is drawn first, from the left.",
    title: "Sort the cards",
    done: "DONE",
    /** A look that takes one card: its line, its title, and the word on each card's press. */
    take: (n: number): string => (n === 1 ? "Take this card." : `Take one card. The ${n === 2 ? "other goes" : "others go"} to ${place}.`),
    takeTitle: "Take a card",
    taken: "TAKE",
    takeTip: "It goes into your hand.",
    /** A card's switch: DISCARD marks it, and marked it reads DISCARDED, lit, until a press keeps it again. */
    discard: word,
    discarded: marked,
    doneTip: { title: "Done", line: `The cards go back in this order. The ones you marked go to ${place}.` },
    /** What a card of the panel says to a screen reader: how it moves. */
    cardHow: "Drag it to a new place, or press it and then the card whose place it takes; the arrow keys move it too.",
    /** A card's tooltip, under its name. */
    cardLine: "Drag it to a new place, or press it and then the card whose place it takes.",
    discardTip: { title: said(word), line: `It goes to ${place} when you press Done.` },
    discardedTip: { title: said(marked), line: `It goes to ${place} when you press Done. Press again to keep it.` },
    /** The control that hides the panel to show what it covers, and brings it back. */
    peek: "PEEK",
    back: "BACK",
    peekTip: { title: "Peek", line: "Hide these cards to see what is under them." },
    backTip: { title: "Back", line: "Show the cards again." },
  }) as const;

/** A face's word as a tooltip's title says it: "Discard". */
const said = (face: string): string => `${face.charAt(0)}${face.slice(1).toLowerCase()}`;

/** The shell's own words, for a game that says nothing of a card let go. */
export const SORT_WORDS = sortWords(LET_GO);

/** The panel's words in this game, for the look its observation shows. */
export function wordsOf<G extends GameShape>(game: Pick<GameClient<G>, "sort">, obs: ObsOf<G> | null) {
  const to = partsOf(game)?.letGo;
  return to === undefined ? SORT_WORDS : sortWords(typeof to === "function" ? to(obs) : to);
}
