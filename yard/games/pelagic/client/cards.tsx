// A card's face as Pelagic's client draws it (the T7 fight unit, round 1, 2026-12-20; asks T4-card-head, T7-face-head;
// LN2052, LN2064a). Core's face carries no cost (Pelagic has no energy: `CardFaceView.cost` is null) and a head in words
// ("1 mana + 1 Drift, 2/3 follower"). The head the skin draws (its cost as the colours' marks, LN2052) is read here from
// the pack's own card data at the face's tier (the fall's `faceAt`), never parsed from the words, and rides on
// the shell's face as `PgFace` until the shell's face has a field for it (ask T7-face-head).

import type { CardDef, CardFaceView, CardId } from "../../../packages/core/src/index.ts";
import { mechCardHead, mechCardText, tierMark } from "../../../packages/core/src/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { wordDiff } from "../../../packages/shell/src/ui/card/diff.ts";
import { game } from "../content/index.ts";
import type { HandView } from "../mechanics/fall/observe.ts";
import { plateOf } from "../mechanics/fall/observe.ts";
import { cardOf, faceAt, wholeCost } from "../mechanics/fall/data.ts";
import { grownIn } from "../mechanics/fall/words.ts";
import type { CardHead, CardKind, Colour, ManaCost, PgFace } from "./shape.tsx";
import { ART } from "./shape.tsx";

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
const marksOf = (card: string, body: CardHead["body"]): NonNullable<CardFace["marks"]> => (body !== null ? [[{ text: `${body.power}/${body.toughness}` }]] : cardOf(game, card as CardId)?.kind === "source" ? [coloursOf(card).map((glyph) => ({ glyph }))] : []);

/**
 * A face as the shell's frame draws it, with its head (ask T4-card-head): its picture is the card's art key (a drawing
 * made in code, LN2038), its title its name alone: a practised card is told by the frame's plus and second line.
 * `cost` is null: the head's marks are the cost (the skin's `card.cost` slot reads them through `headOfFace`).
 */
export function faceOf(c: CardFaceView, uid: number): PgFace {
  const head = headOf(c.card, c.tier);
  const words = c.head ?? head?.words ?? null;
  // Regression (the player of 2026-12-22): a Greenland Shark was 5/7 in the hand and 3/5 among the deck's top cards.
  const grown = words === null ? 0 : grownIn(words);
  const body = head?.body == null || grown === 0 ? (head?.body ?? null) : plateOf(head.body, { power: head.body.power + grown, toughness: head.body.toughness + grown }, 0);
  return {
    uid,
    title: c.name,
    text: c.text,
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
export const faceInHand = (c: CardFaceView, uid: number, view: Pick<HandView, "body" | "cost"> | null): PgFace => asInHand(faceOf(c, uid), view);
/** Any face of a card, as it is, or would be, in her hand. */
export function asInHand(f: PgFace, view: Pick<HandView, "body" | "cost"> | null): PgFace {
  if (view === null || f.head === null) return f;
  const { body, cost } = view;
  const head: CardHead = { ...f.head, body: body === null ? null : plateOf(body.printed, body.now, 0), cost: cost === null ? null : cost.now, ...(cost !== null && !samePips(cost.now, cost.printed) ? { free: wholeCost(cost.now) === 0, less: wholeCost(cost.now) < wholeCost(cost.printed) } : {}) };
  return { ...f, head, marks: marksOf(f.card, head.body) };
}

/** The head a face carries: the one place the shell's face is read as Pelagic's (ask T7-face-head). */
export function headOfFace(f: CardFace): CardHead | null {
  return (f as Partial<PgFace>).head ?? null;
}

/** A word without the stops and commas after it. */
const bare = (word: string): string => word.replace(/[.,:;]+$/, "") || word;
/**
 * What a card said, with the stops and commas of what it says now wherever a word is the same but for those, so that none of
 * them marks a word as new. Regression (2026-12-23): "1" was marked in "deals 1 and is Stung", for "deals 1." before.
 */
export function saidAs(was: string, now: string): string {
  const [a, b] = [was.split(/\s+/), now.split(/\s+/)];
  const parts = wordDiff(a.map(bare).join(" "), b.map(bare).join(" "));
  let [i, j] = [0, 0];
  const out: string[] = [];
  for (const p of parts) for (const _ of p.text.split(" ")) out.push(p.kind === "same" ? (i++, b[j++]!) : p.kind === "old" ? a[i++]! : (j++, ""));
  return out.filter((w) => w !== "").join(" ");
}

/** A face beside the card it is made of by practice: what is new in its words is marked (`CardFace.was`). */
export const betterThan = (up: PgFace, was: Pick<CardFaceView, "text">): PgFace => ({ ...up, was: { text: saidAs(was.text, up.text), cost: null } });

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
  // Each read against the one before it, so what a practice changes is marked wherever the shell shows them.
  const tiers = Array.from({ length: Math.max(1, top - from + 1) }, (_, i) => printedFace(def, from + i));
  return tiers.slice(1).map((up, i) => betterThan(up, tiers[i]!));
}
