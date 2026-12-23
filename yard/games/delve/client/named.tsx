// Cards named in a sentence that is no card's: what a keepsake does, what an event says, costs and gives, a wager's
// words. Each name shows its card when pointed at, and a click opens its page (the kit's GRAMMAR.md rules 1 to 6).
// Regression (a first-time player, 2026-12-22): the Bellows Chain said "Each edge a Temper lifts", and nothing said what
// a Temper is. No other sentence marks a card's name, since many are plain words too ("Pick a card").

import type { ReactNode } from "react";
import { useContext } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { NARROW_UNDER } from "../../../packages/shell/src/ui/card/Card.tsx";
import { ExplainContext } from "../../../packages/shell/src/ui/explain.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { InWord, Words, wordOnPage } from "../../../packages/shell/src/ui/Words.tsx";
import { findHits, nameMatchers } from "../../../packages/wiki/src/match.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { cardText } from "../mechanics/course/words.ts";
import { Card } from "./card.tsx";
import { cardPage, termOfName } from "./things.tsx";
import { cardFace } from "./wiki.tsx";

type NamedThing = { readonly card: string | null; readonly matchers: readonly RegExp[] };

const { cards, relics, enemies, cases } = game.content;
/** Each card's name, one of it or several ("Your Picks"), and the names of all else, whole ("Mossy Cairn" names no Cairn). */
const NAMES: readonly NamedThing[] = [
  ...Object.values(cards).map((c) => ({ card: c.id as string, matchers: [...nameMatchers(c.name), ...nameMatchers(`${c.name}s`)] })),
  ...[...Object.values(relics), ...Object.values(enemies), ...Object.values(cases), ...EVENTS].map((x) => ({ card: null, matchers: nameMatchers(x.name) })),
];

/** The cards `text` names, each where it does. */
export const cardsIn = (text: string): readonly { readonly card: string; readonly start: number; readonly end: number }[] =>
  findHits(NAMES, text).flatMap(({ term, start, end }) => (term.card === null ? [] : [{ card: term.card, start, end }]));

const nameOf = (card: string): string => cards[card as keyof typeof cards]!.name;

/** The card itself, as the wiki's pages draw one they name. */
function Drawn(props: { readonly card: string }) {
  const phone = useForm() === "phone";
  const face = cardFace(props.card);
  const w = phone ? NARROW_UNDER : 96;
  return face === null ? null : <Card face={face} w={w} h={Math.round(w * 1.4)} tips={false} kindWord={false} />;
}

/** What a card does in a sentence, as an offer of it at the starter's metal says it. */
const doesOf = (card: string): string => cardText(game, cards[card as keyof typeof cards]!, game.content.tuning.starterTier ?? 0, []) ?? "";

/** The card drawn, with its name and what it does beside it. */
function CardRow(props: { readonly card: string }) {
  return (
    <div data-shows-card={props.card} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginTop: 4, fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
      <span style={{ flex: "none" }}>
        <Drawn card={props.card} />
      </span>
      <span>
        <b>{nameOf(props.card)}</b> <Words text={doesOf(props.card)} />
      </span>
    </div>
  );
}

/** What a card's name says when pointed at: the card. A name that is a term too ("each Cairn standing") says the term, and the card under it. */
function wordsOf(card: string): TipWords {
  const term = termOfName(nameOf(card));
  return term === undefined
    ? { title: nameOf(card), line: doesOf(card), extra: { key: card, node: <Drawn card={card} /> } }
    : { title: term.name, line: term.short, extra: { key: card, node: <CardRow card={card} /> } };
}

const pageOf = (card: string): string | null => {
  const term = termOfName(nameOf(card));
  return term === undefined ? cardPage(card) : `t:${term.id}`;
};

type Word = { readonly text: string; readonly card: string };
const marks = (card: string) => ({ className: "kw", "data-names-card": card, "data-term": termOfName(nameOf(card))?.id });

/** The name on the page: a click opens its page, but where it stands in a control, whose press it is. */
function OnPage(props: Word) {
  const tip = wordOnPage(useTip(wordsOf(props.card), { focusable: false, page: pageOf(props.card) }));
  return (
    <span {...marks(props.card)} {...tip}>
      {props.text}
    </span>
  );
}

function Name(props: Word) {
  const at = useContext(ExplainContext);
  if (at === null) return <OnPage {...props} />;
  return at.held ? <InWord text={props.text} words={wordsOf(props.card)} page={pageOf(props.card)} depth={at.depth} /> : <span {...marks(props.card)}>{props.text}</span>;
}

/** `text` with each card it names a word that shows it. `story`: a line of the story, whose other words are no terms. */
export function Named(props: { readonly text: string; readonly story?: boolean }): ReactNode {
  const rest = (from: number, to: number) => (from >= to ? null : props.story === true ? props.text.slice(from, to) : <Words key={from} text={props.text.slice(from, to)} />);
  const hits = cardsIn(props.text);
  return (
    <>
      {hits.map((h, i) => [rest(hits[i - 1]?.end ?? 0, h.start), <Name key={h.start} text={props.text.slice(h.start, h.end)} card={h.card} />])}
      {rest(hits.at(-1)?.end ?? 0, props.text.length)}
    </>
  );
}

/** For a tooltip that says `text`: each card it names under its words, with what it does; nothing where it names none. */
export function namedIn(text: string): Pick<TipWords, "extra"> {
  const named = [...new Set(cardsIn(text).map((h) => h.card))];
  return named.length === 0 ? {} : { extra: { key: named.join(","), node: named.map((card) => <CardRow key={card} card={card} />) } };
}

/** What the control that takes a keepsake says: that it is kept, and the cards its own words name. */
export const takeWords = (r: { readonly name: string; readonly text: string }): TipWords => ({ title: `Take ${r.name}`, line: "You keep it for the rest of the run.", ...namedIn(r.text) });
