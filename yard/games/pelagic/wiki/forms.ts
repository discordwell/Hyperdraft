// Each card's plain and practised form side by side, with what practice changes marked: data for the wiki's page of
// upgrades (the owner, 2026-12-22). Read from the cards themselves.

import type { CardDef, Game } from "../../../packages/core/src/index.ts";
import { cardOf, faceAt } from "../mechanics/fall/data.ts";
import type { Face } from "../mechanics/types.ts";
import { costWords, fallCardText } from "../mechanics/fall/words.ts";

/** Some words of a face, spaces and all, so that a text is its pieces one after another. `changed`: the other form does not say them. */
export type Piece = { readonly say: string; readonly changed: boolean };
/** A face as its card prints it; `body` is null on a trick. */
export type CardFace = { readonly name: string; readonly cost: Piece; readonly body: Piece | null; readonly text: readonly Piece[] };
export type CardForms = { readonly id: string; readonly kind: "follower" | "trick"; readonly rarity: string; readonly plain: CardFace; readonly practised: CardFace };

/** Which of `a` and of `b` stand in their longest common run, in order. */
function common(a: readonly string[], b: readonly string[]): { readonly a: boolean[]; readonly b: boolean[] } {
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i]![j] = a[i] === b[j] ? best[i + 1]![j + 1]! + 1 : Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
  const out = { a: a.map(() => false), b: b.map(() => false) };
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) out.a[i++] = out.b[j++] = true;
    else if (best[i + 1]![j]! >= best[i]![j + 1]!) i++;
    else j++;
  }
  return out;
}

/** Neighbours alike in `changed` as one piece. */
const joined = (words: readonly string[], same: readonly boolean[]): Piece[] =>
  words.reduce<Piece[]>((out, say, i) => {
    const last = out.at(-1);
    if (last !== undefined && last.changed === !same[i]) out[out.length - 1] = { say: last.say + say, changed: last.changed };
    else out.push({ say, changed: !same[i] });
    return out;
  }, []);

/** A sentence's words and its marks, each with the space before it. */
const tokens = (sentence: string): string[] => sentence.match(/\s*(?:[\p{L}\p{N}+/'-]+|[^\s\p{L}\p{N}])/gu) ?? [];

/** Two texts with what differs marked: whole sentences first, so that a sentence both say stays whole, and then the words of the rest. */
export function marked(plain: string, practised: string): { readonly plain: readonly Piece[]; readonly practised: readonly Piece[] } {
  const said = [plain, practised].map((t) => t.split(/(?<=[.!?])(?=\s)/).filter((s) => s !== "")) as [string[], string[]];
  const whole = common(said[0], said[1]);
  const wordsOf = (sentences: readonly string[], same: readonly boolean[]) => sentences.flatMap((s, i) => tokens(s).map((word) => ({ word, same: same[i]! })));
  const a = wordsOf(said[0], whole.a);
  const b = wordsOf(said[1], whole.b);
  const rest = common(a.filter((w) => !w.same).map((w) => w.word), b.filter((w) => !w.same).map((w) => w.word));
  const pieces = (ws: typeof a, found: readonly boolean[]): Piece[] => {
    let n = 0;
    return joined(ws.map((w) => w.word), ws.map((w) => w.same || found[n++]!));
  };
  return { plain: pieces(a, rest.a), practised: pieces(b, rest.b) };
}

function formsOf(game: Game, def: CardDef): CardForms | null {
  const card = cardOf(game, def.id);
  // A source has one form, and no Rest practises it.
  if (card === null || card.kind === "source") return null;
  const faces = [faceAt(card, 0), faceAt(card, 1)] as const;
  const text = marked(fallCardText(game, def, 0) ?? "", fallCardText(game, def, 1) ?? "");
  const costs = faces.map((f) => costWords(f.cost));
  const bodies = faces.map((f: Face) => (f.body === undefined ? null : `${f.body.power}/${f.body.toughness}`));
  const face = (tier: 0 | 1): CardFace => ({
    name: tier === 0 ? def.name : `${def.name} (practised)`,
    cost: { say: costs[tier]!, changed: costs[0] !== costs[1] },
    body: bodies[tier] == null ? null : { say: bodies[tier]!, changed: bodies[0] !== bodies[1] },
    text: tier === 0 ? text.plain : text.practised,
  });
  return { id: def.id, kind: card.kind, rarity: def.rarity, plain: face(0), practised: face(1) };
}

/** Every card a player can own and practise, in the content's order. Those nobody is offered are left out. */
export const cardForms = (game: Game): readonly CardForms[] =>
  Object.values(game.content.cards).flatMap((def) => (def.type === "junk" || def.rarity === "special" ? [] : (formsOf(game, def) ?? [])));
