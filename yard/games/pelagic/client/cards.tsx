// A card's face as Pelagic's client draws it (the T7 fight unit, round 1, 2026-12-20; asks T4-card-head, T7-face-head;
// LN2052, LN2064a). Core's face carries no cost (Pelagic has no energy: `CardFaceView.cost` is null) and a head in words
// ("1 mana + 1 Drift, 2/3 follower"). The head the skin draws (its cost as the colours' marks, LN2052) is read here from
// the pack's own card data at the face's tier (the fall's `faceAt`), never parsed from the words, and rides on
// the shell's face as `PgFace` until the shell's face has a field for it (ask T7-face-head).

import type { CardDef, CardFaceView, CardId } from "../../../packages/core/src/index.ts";
import { mechCardHead, mechCardText, tierMark } from "../../../packages/core/src/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { setCardFace } from "../../../packages/shell/src/ui/card/faces.ts";
import { wordDiff } from "../../../packages/shell/src/ui/card/diff.ts";
import { game } from "../content/index.ts";
import type { HandView } from "../mechanics/fall/observe.ts";
import { plateOf } from "../mechanics/fall/observe.ts";
import { cardOf, faceAt, wholeCost } from "../mechanics/fall/data.ts";
import { grownIn } from "../mechanics/fall/words.ts";
import { eitherOf } from "../skin/marks.ts";
import type { CardHead, CardKind, Colour, ManaCost, PgFace } from "./shape.tsx";
import { ART, THING } from "./shape.tsx";

/** The colours in the order every cost and every source draws them. */
const ORDER: readonly Colour[] = ["glow", "drift", "heat"];

/**
 * A card's head at a tier, from the pack's data: its kind, a follower's body, and its cost, a source's
 * none. `words` is the module's own head (core `mechCardHead`), its tooltip. Null for a card the
 * fall does not play (a junk card).
 */
export function headOf(card: string, tier: number): CardHead | null {
  const def = game.content.cards[card as CardId] as CardDef | undefined;
  const fc = cardOf(game, card as CardId);
  if (def === undefined || fc === null) return null;
  const words = mechCardHead(game, def, tier) ?? def.name;
  const face = faceAt(fc, tier);
  const body = fc.kind === "follower" ? (face.body ?? null) : null;
  return { words, cost: fc.kind === "source" ? null : face.cost, kind: fc.kind, body: body === null ? null : { power: body.power, toughness: body.toughness } };
}

/** The colours of a cost, one entry a pip, in the game's order: what the skin draws one mark each for (LN2088). */
export function pipsOf(cost: ManaCost): readonly Colour[] {
  return ORDER.flatMap((c) => Array.from({ length: cost.pips[c] ?? 0 }, () => c));
}

/** The colours a card is of: its cost's, or a source's own. Empty for a card of generic mana alone. */
export function coloursOf(card: string): readonly Colour[] {
  const fc = cardOf(game, card as CardId);
  if (fc === null) return [];
  if (fc.kind === "source") return ORDER.filter((c) => fc.colours.includes(c));
  const pips = fc.faces[0].cost.pips;
  return ORDER.filter((c) => (pips[c] ?? 0) > 0);
}

/** A face's glyph: the mark of its first colour (one mark for one thing, LN2088), or the mark of generic mana. */
export const glyphOfCard = (card: string): string => coloursOf(card)[0] ?? "generic";

/** The word for each kind the frame shapes itself by and the words table explains (`GameWords.kinds`). */
export const KIND_WORD: Readonly<Record<CardKind, string>> = { follower: "follower", trick: "trick", source: "source" };

/** What a face too narrow for its words says under its name: a body's numbers, a source's colours. */
const marksOf = (card: string, body: CardHead["body"]): NonNullable<CardFace["marks"]> => (body !== null ? [[{ text: `${body.power}/${body.toughness}` }]] : cardOf(game, card as CardId)?.kind === "source" ? [[{ glyph: eitherOf(coloursOf(card)) }]] : []);

/** A body with what its card has grown in this run on it. */
const grownBody = (body: CardHead["body"], by: number): CardHead["body"] => (body === null || by === 0 ? body : plateOf(body, { power: body.power + by, toughness: body.toughness + by }, 0));

/**
 * A face as the shell's frame draws it, with its head (ask T4-card-head): its picture is the card's art key (a drawing
 * made in code, LN2038), its title its name alone: a practised card is told by the frame's plus and second line.
 * `cost` is null: the head's marks are the cost (the skin's `card.cost` slot reads them through `headOfFace`).
 */
export function faceOf(c: CardFaceView, uid: number): PgFace {
  const head = headOf(c.card, c.tier);
  const words = c.head ?? head?.words ?? null;
  // Regression (the player of 2026-12-22): a Greenland Shark was 5/7 in the hand and 3/5 among the deck's top cards.
  const body = grownBody(head?.body ?? null, words === null ? 0 : grownIn(words));
  return {
    uid,
    title: c.name,
    // Its count is one word to a line's end: "(0 / now)".
    text: c.text.replace(/(\(\d+) now\)/, "$1\u00a0now)"),
    kind: head === null ? c.type : KIND_WORD[head.kind],
    rarity: c.rarity,
    art: ART.card(c.card),
    glyph: glyphOfCard(c.card),
    cost: null,
    upgraded: c.tier > 0,
    // Its pack id and tier, for the wiki's card page (`c:<id>`) and the upgrades a held card shows (LN2094).
    id: c.card,
    tier: c.tier,
    head: head === null ? null : { ...head, body, words: words ?? head.words },
    card: c.card,
    marks: marksOf(c.card, body),
  };
}

const samePips = (a: ManaCost, b: ManaCost): boolean => a.generic === b.generic && ORDER.every((c) => (a.pips[c] ?? 0) === (b.pips[c] ?? 0));

/**
 * The face of a card in her hand as it is there now: the body it would join with, grown and all, and what it costs now.
 * What it counts is in its words where that decides a play (words.ts `COUNTED`). Regression (the player of
 * 2026-12-22): a Lanternfish back in the hand a second time was 3/3 by the engine and 1/1 on its card.
 */
export const faceInHand = (c: CardFaceView, uid: number, view: Pick<HandView, "body" | "cost" | "young"> | null): PgFace => asInHand(faceOf(c, uid), view);
/** Any face of a card, as it is, or would be, in her hand. */
export function asInHand(f: PgFace, view: Pick<HandView, "body" | "cost" | "young"> | null): PgFace {
  if (view === null || f.head === null) return f;
  const { body, cost, young } = view;
  const head: CardHead = { ...f.head, body: body === null ? null : plateOf(body.printed, body.now, 0), cost: cost === null ? null : cost.now, ...(cost !== null && !samePips(cost.now, cost.printed) ? { free: wholeCost(cost.now) === 0, less: wholeCost(cost.now) < wholeCost(cost.printed) } : {}), ...(young === null ? {} : { young: young.cost }) };
  return { ...f, head, marks: marksOf(f.card, head.body) };
}

/** The head a face carries: the one place the shell's face is read as Pelagic's (ask T7-face-head). */
export function headOfFace(f: CardFace): CardHead | null {
  return (f as Partial<PgFace>).head ?? null;
}

/** A word without the stops and commas after it. */
const bare = (word: string): string => word.replace(/[.,:;]+$/, "") || word;
/** As many words between two changes, or fewer, are the same by chance: "1 more" in "drop 1 more food" and "1 more for each trick". */
const CHANCE = 2;
/**
 * What a card said, to be read against what it says now (`CardFace.was`): with the stops and commas of what it says now
 * wherever a word is the same but for those, so that none of them marks a word as new, and without the words that are the
 * same by chance. Regression (2026-12-23): "1" was marked in "deals 1 and is Stung", for "deals 1." before.
 */
export function saidAs(was: string, now: string): string {
  const [a, b] = [was.split(/\s+/), now.split(/\s+/)];
  const parts = wordDiff(a.map(bare).join(" "), b.map(bare).join(" ")).map((p) => ({ ...p, n: p.text === "" ? 0 : p.text.split(" ").length }));
  /** How many words changed at one side of the `i`-th part. */
  const beside = (i: number, step: 1 | -1): number => {
    let most = 0;
    for (let k = i + step; parts[k] !== undefined && parts[k]!.kind !== "same"; k += step) most = Math.max(most, parts[k]!.n);
    return most;
  };
  let [i, j] = [0, 0];
  const out: string[] = [];
  parts.forEach((p, at) => {
    const same = p.kind === "same" && !(p.n <= CHANCE && Math.min(beside(at, -1), beside(at, 1)) >= p.n && beside(at, -1) + beside(at, 1) > 2 * p.n);
    if (same) out.push(...b.slice(j, j + p.n));
    if (p.kind === "old") out.push(...a.slice(i, i + p.n));
    if (p.kind !== "new") i += p.n;
    if (p.kind !== "old") j += p.n;
  });
  return out.join(" ");
}

/** A face beside the card it is made of by practice, or that card beside it: what the other does not say is marked in its words (`CardFace.was`). */
export const besideThe = (face: PgFace, other: Pick<CardFaceView, "text">): PgFace => ({ ...face, was: { text: saidAs(other.text, face.text), cost: null } });

/** The card id a face is of, or null for a face that is not Pelagic's. */
export function cardOfFace(f: CardFace): string | null {
  return (f as Partial<PgFace>).card ?? null;
}

/** A card's face at a tier as printed, read from the pack alone: what an upgrade shows (no run, no fight). */
function printedFace(def: CardDef, tier: number): PgFace {
  const mark = tierMark(game, def, tier);
  const text = mechCardText(game, def, tier) ?? "";
  const head = mechCardHead(game, def, tier);
  const view: CardFaceView = { card: def.id, name: def.name, type: def.type, rarity: def.rarity, cost: null, ...(head === null ? {} : { head }), symbols: [], upgraded: tier > 0, tier, tierMark: mark, text, upgrade: null };
  return faceOf(view, -1);
}

/** A card's printed face at a tier by its id, or null for an id the pack lacks: a follower's card lifted off the floor. */
export function printedFaceOf(cardId: string, tier: number): PgFace | null {
  const def = game.content.cards[cardId as CardId] as CardDef | undefined;
  return def === undefined ? null : printedFace(def, tier);
}

/**
 * What the frame round one of her cards wears that is drawn without its face: a follower in the water, a slip of the deck's
 * page. The wiki opened over the page reads there which card it is, practised and all (the shell's wiki/lit-read.ts); it
 * showed the plain Bosun for Bosun+ (a stranger, 2026-12-24). On the frame, not on what explains itself in it, or a held
 * explanation there would draw the card's words and its upgrades too.
 */
export function wearsCard(el: Element | null, card: string, tier: number): void {
  const face = el === null ? null : printedFaceOf(card, tier);
  if (face !== null) setCardFace(el!, face);
}
export const asItIs = (c: { readonly card: string; readonly tier: number }): { readonly "data-thing": string; readonly ref: (el: Element | null) => void } => ({ "data-thing": THING.card(c.card), ref: (el) => wearsCard(el, c.card, c.tier) });

/**
 * The faces a card becomes when it is practised (LN528, LN2094: a right click or a hold on a card offered or chosen shows
 * its upgrades; the shell's `GameClient.upgradesOf`): each tier above the face's up to the pack's top (Pelagic's is 1),
 * as printed; [] for a card at its top or one the fall does not play; null for a face that names no card of the pack.
 */
export function upgradesOf(face: CardFace): readonly PgFace[] | null {
  const id = face.id ?? cardOfFace(face);
  const def = id === null ? undefined : (game.content.cards[id as CardId] as CardDef | undefined);
  if (def === undefined) return null;
  if (cardOf(game, def.id) === null) return [];
  const top = game.content.tuning.topTier ?? 1;
  const from = face.tier ?? (face.upgraded ? 1 : 0);
  // What it has grown stays with it. Regression (by finger, 2026-12-27): a Greenland Shark of 5/7 was shown to be 3/5 once practised.
  const words = (face as Partial<PgFace>).head?.words ?? null, by = words === null ? 0 : grownIn(words);
  const grown = (up: PgFace): PgFace => {
    const body = grownBody(up.head?.body ?? null, by);
    return up.head == null || by === 0 ? up : { ...up, head: { ...up.head, body }, marks: marksOf(up.card, body) };
  };
  // Each read against the one before it, so what a practice changes is marked wherever the shell shows them.
  const tiers = Array.from({ length: Math.max(1, top - from + 1) }, (_, i) => grown(printedFace(def, from + i)));
  return tiers.slice(1).map((up, i) => besideThe(up, tiers[i]!));
}
