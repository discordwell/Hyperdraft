// Cards named in a sentence that is no card's: what a keepsake does, what an event says, costs and gives, a wager's
// words. Each name shows its card when pointed at, and a click opens its page (the kit's GRAMMAR.md rules 1 to 6).
// Regression (a first-time player, 2026-12-22): the Two-Headed Hammer said "Each edge a Temper lifts", and nothing said what
// a Temper is. No other sentence marks a card's name, since many are plain words too ("Pick a card"). A name with a metal
// before it ("a lake-iron Cairn") shows the card of that metal; by itself, the card at the starter's (2026-12-23: the bench
// showed a Drystone Wall of 10 and sold one of 48).

import type { MouseEvent, ReactNode } from "react";
import { useContext } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import { NARROW_UNDER } from "../../../packages/shell/src/ui/card/Card.tsx";
import { ExplainContext } from "../../../packages/shell/src/ui/explain.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { InWord, Words, wordOnPage } from "../../../packages/shell/src/ui/Words.tsx";
import { findHits, nameMatchers } from "../../../packages/wiki/src/match.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { cardText } from "../mechanics/course/words.ts";
import { Card } from "./card.tsx";
import type { DelveObs } from "./shape.tsx";
import { cardPage, termOfName } from "./things.tsx";
import { cardFaceAt } from "./wiki.tsx";

type NamedThing = { readonly card: string | null; readonly matchers: readonly RegExp[] };

const { cards, relics, enemies, cases } = game.content;
/** Each card's name, one of it or several ("Your Picks"), and the names of all else, whole ("Mossy Cairn" names no Cairn). */
const NAMES: readonly NamedThing[] = [
  ...Object.values(cards).map((c) => ({ card: c.id as string, matchers: [...nameMatchers(c.name), ...nameMatchers(`${c.name}s`)] })),
  ...[...Object.values(relics), ...Object.values(enemies), ...Object.values(cases), ...EVENTS].map((x) => ({ card: null, matchers: nameMatchers(x.name) })),
];

const STARTS = game.content.tuning.starterTier ?? 0;
/** The pluses right behind a name that ends at `end` ("Pick++"), a part of it. */
const plusesAt = (text: string, end: number): number => /^\+*/.exec(text.slice(end))![0].length;
/** The level a name says, by its pluses or right before it ("a level 3 Cairn"), the starter's where neither does. */
function levelAt(text: string, start: number, end: number): number {
  const said = /\blevel (\d+) $/.exec(text.slice(0, start));
  return said === null ? STARTS + plusesAt(text, end) : Number(said[1]);
}

/** A card named, at its tier, as the keepsakes `held` leave it. */
type Which = { readonly card: string; readonly tier: number; readonly held?: readonly string[] };

/** Of the cards the page knows, hers: a piece of the King's house stands in a fight as a card does and is none of them (core `CardInstance.foes`). */
export const hers = <C extends Pick<CardView, "foes">>(cards: readonly C[]): readonly C[] => cards.filter((c) => c.foes !== true);

/** The keepsakes a run holds, for the cards its page names. */
export const heldBy = (o: DelveObs): readonly string[] => o.inner.run.relics.map((r) => r.relic);

/** The cards `text` names, each where it does. */
const cardsIn = (text: string): readonly (Which & { readonly start: number; readonly end: number })[] =>
  findHits(NAMES, text).flatMap(({ term, start, end }) => (term.card === null ? [] : [{ card: term.card, tier: levelAt(text, start, end), start, end: end + plusesAt(text, end) }]));

const nameOf = (card: string): string => cards[card as keyof typeof cards]!.name;

/** The card itself, as the wiki's pages draw one they name. */
function Drawn(props: Which) {
  const phone = useForm() === "phone";
  const face = cardFaceAt(props.card, props.tier, props.held);
  const w = phone ? NARROW_UNDER : 96;
  return face === null ? null : <Card face={face} w={w} h={Math.round(w * 1.4)} tips={false} kindWord={false} />;
}

/** What a card does in a sentence, as an offer of it says it. */
const doesOf = ({ card, tier, held }: Which): string => cardText(game, cards[card as keyof typeof cards]!, tier, held ?? []) ?? "";

/** The card drawn, with its name and what it does beside it. */
function CardRow(props: Which) {
  return (
    <div data-shows-card={props.card} data-shows-tier={props.tier} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginTop: 4, fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
      <span style={{ flex: "none" }}>
        <Drawn {...props} />
      </span>
      <span>
        <b>{nameOf(props.card)}</b> <Words text={doesOf(props)} />
      </span>
    </div>
  );
}

/** What a card's name says when pointed at: the card. A name that is a term too ("each Cairn standing") says the term, and the card under it. */
function wordsOf(which: Which): TipWords {
  const { card } = which, term = termOfName(nameOf(card));
  return term === undefined
    ? { title: nameOf(card), line: doesOf(which), extra: { key: card, node: <Drawn {...which} /> } }
    : { title: term.name, line: term.short, extra: { key: card, node: <CardRow {...which} /> } };
}

const pageOf = (card: string): string | null => {
  const term = termOfName(nameOf(card));
  return term === undefined ? cardPage(card) : `t:${term.id}`;
};

type Word = Which & { readonly text: string };
const marks = (card: string) => ({ className: "kw", "data-names-card": card, "data-term": termOfName(nameOf(card))?.id });

/** The name on the page: a click opens its page, but where it stands in a control, whose press it is. */
function OnPage(props: Word) {
  const tip = wordOnPage(useTip(wordsOf(props), { focusable: false, page: pageOf(props.card) }));
  return (
    <span {...marks(props.card)} {...tip}>
      {props.text}
    </span>
  );
}

function Name(props: Word) {
  const at = useContext(ExplainContext);
  if (at === null) return <OnPage {...props} />;
  return at.held ? <InWord text={props.text} words={wordsOf(props)} page={pageOf(props.card)} depth={at.depth} /> : <span {...marks(props.card)}>{props.text}</span>;
}

/** `text` with each card it names a word that shows it, as the keepsakes `held` leave it. `story`: a line of the story, whose other words are no terms. */
export function Named(props: { readonly text: string; readonly story?: boolean; readonly held?: readonly string[] }): ReactNode {
  const rest = (from: number, to: number) => (from >= to ? null : props.story === true ? props.text.slice(from, to) : <Words key={from} text={props.text.slice(from, to)} />);
  const hits = cardsIn(props.text);
  return (
    <>
      {hits.map((h, i) => [rest(hits[i - 1]?.end ?? 0, h.start), <Name key={h.start} text={props.text.slice(h.start, h.end)} card={h.card} tier={h.tier} {...(props.held === undefined ? {} : { held: props.held })} />])}
      {rest(hits.at(-1)?.end ?? 0, props.text.length)}
    </>
  );
}

/** For a tooltip that says `text`: each card it names under its words, with what it does as the keepsakes `held` leave it; nothing where it names none. */
export function namedIn(text: string, held: readonly string[] = []): Pick<TipWords, "extra"> {
  const named = [...new Map(cardsIn(text).map(({ card, tier }) => [`${card}:${tier}`, { card, tier, held }])).values()];
  return named.length === 0 ? {} : { extra: { key: named.map((w) => (w.tier === STARTS ? w.card : `${w.card}:${w.tier}`)).join(","), node: named.map((w) => <CardRow key={`${w.card}:${w.tier}`} {...w} />) } };
}

/**
 * What a line of marked words inside the button that chooses carries: a finger's tap on one of them opens what a hold on
 * the button says (`words`), the card it names drawn in it, and chooses nothing. Regression (the first act by finger,
 * 2026-12-23): at the stonecutter's a tap on "Cairn", to read what one is, paid 45 gold for it. A click that does not say what
 * pressed it, one the page makes for a press (`clickFor`) or an older Safari's, is what the player last used (2026-12-24).
 */
export const readsFirst = (words: TipWords) => ({
  "data-reads-first": "",
  onClickCapture: (e: MouseEvent<HTMLElement>): void => {
    const button = e.currentTarget.closest("button"), by = (e.nativeEvent as Partial<globalThis.PointerEvent>).pointerType || inputKind();
    if (button === null || by !== "touch" || (e.target as Element).closest(".kw") === null) return;
    e.preventDefault();
    e.stopPropagation();
    tips.hold({ id: tips.id(), words, el: button, from: button, page: null }, "touch");
  },
});

/** What the control that takes a keepsake says: that it is kept, and the cards its own words name. */
export const takeWords = (r: { readonly name: string; readonly text: string }): TipWords => ({ title: `Take ${r.name}`, line: "You keep it for the rest of the run.", ...namedIn(r.text) });
