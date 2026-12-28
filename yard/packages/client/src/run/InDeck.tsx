// The cards of his deck that a relic or a card on offer speaks of, on a line under its words: his deck as a row of small
// cards, those filled in with ink, and how many; their names are under the pointer. Which they are is read off the piece's
// own rule (content-noir speaks.ts), and a piece that speaks of none shows nothing.
//
// The owner, 2026-12-28 (BRIEF 5.237), of the same line in another game: "It shows you at a glance how many cards in your
// deck interact with it. [...] keep building the feature, but make sure that you're not relying on the feature."

import type { CardFaceView, Content, RelicId } from "@yard/core";
import { andList } from "@yard/core";
import type { Piece, Spoken } from "@yard/content-noir";
import { inDeckOf } from "@yard/content-noir";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { cardName } from "../shared/ui/card/words.ts";

/** What several kinds of card have in common is said once: "apply Exposed or Bleeding". */
const either = (said: readonly string[]): string => {
  const verb = `${said[0]!.split(" ")[0]} `;
  return [said[0], ...said.slice(1).map((s) => (s.startsWith(verb) ? s.slice(verb.length) : s))].join(" or ");
};

/** "3 of your 14 cards are Drink cards: Bourbon ×2 and Rotgut." */
export function inDeckSaid(spoken: readonly Spoken[], lit: readonly CardFaceView[], of: number): string {
  const n = lit.length, what = either(spoken.map((s) => (n === 1 ? s.one : s.many)));
  if (n === 0) return `None of your ${of} cards ${what}.`;
  const names = lit.map(cardName);
  return `${n} of your ${of} cards ${what}: ${andList([...new Set(names)].map((x) => ((k) => (k > 1 ? `${x} ×${k}` : x))(names.filter((y) => y === x).length)))}.`;
}

/** `more`: cards he has picked up on this page and not yet taken. */
export function InDeck(props: { readonly piece: Piece; readonly more?: readonly CardFaceView[] }) {
  const { content } = useStore().game;
  const deck: readonly CardFaceView[] = [...(useSnap().shown?.run.deck ?? []), ...(props.more ?? [])];
  const found = inDeckOf(content, props.piece, deck);
  if (found === null || deck.length === 0) return null;
  return <Row spoken={found.spoken} lit={deck.filter((_, i) => found.lit[i])} of={deck.length} />;
}

/** A deck larger than this stands in two rows on a card's foot. */
const MANY = 16;

function Row(props: { readonly spoken: readonly Spoken[]; readonly lit: readonly CardFaceView[]; readonly of: number }) {
  const { spoken, lit, of } = props;
  const line = inDeckSaid(spoken, lit, of);
  const tip = useTip({ title: "Your deck", line, page: "t:deck" }, { focusable: false });
  return (
    <span {...tip} className="in-deck" data-in-deck={`${lit.length}/${of}`} data-speaks-of={spoken.map((s) => s.id).join(" ")} role="img" aria-label={line}>
      <span className="in-deck-row" data-many={of > MANY ? "true" : undefined} aria-hidden="true">
        {Array.from({ length: of }, (_, i) => <i key={i} data-lit={i < lit.length ? "true" : undefined} />)}
      </span>
      {lit.length}/{of}
    </span>
  );
}

/** What somebody at the office hands him with an answer, where it is a relic or a card (content `Callers`). */
export function givenWith(content: Content, caller: string, answer: string): Piece | null {
  for (const g of content.callers?.list.find((c) => c.name === caller)?.ways.find((w) => w.label === answer)?.gets ?? []) if ("relic" in g) return { relic: g.relic as RelicId };
  return null;
}

/** The cards an answer puts into his deck, for its price or as a gift (content `Callers`): only named in its words, they are drawn beside them. */
export function cardsWith(content: Content, caller: string, answer: string): readonly string[] {
  const way = content.callers?.list.find((c) => c.name === caller)?.ways.find((w) => w.label === answer);
  return [...(way?.pays ?? []).flatMap((p) => ("holds" in p ? [p.holds] : [])), ...(way?.gets ?? []).flatMap((g) => ("card" in g ? [g.card] : []))];
}
