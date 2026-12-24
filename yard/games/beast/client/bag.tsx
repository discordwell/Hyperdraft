// The Doorman's look into the bag, on every page a card is taken or lost on (2026-12-22; the rule: mechanics/cage/bag.ts,
// its one number bag-words.ts `FREE_CARDS`). The first reward and the first map say it in a sentence; from then
// on it is a figure: the deck's count of the free ones, and what one card more or less makes of his hits.

import type { CSSProperties } from "react";
import type { Game, Observation } from "../../../packages/core/src/index.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { bagOver, freeCards } from "../mechanics/cage/bag.ts";
import { gameAt } from "./acts.ts";
import { doorsNote } from "./behind.ts";
import { CONTROL, VALUE } from "./shape.tsx";

type RunSeen = Pick<Observation, "run">;

/** The deck as he counts it: its cards, the ones he lets in free, and what the rest put on every hit of his. */
export type Bag = { readonly cards: number; readonly free: number; readonly over: number };

/** The run's bag, or null in a game where nobody looks into it. */
export function bagOf(o: RunSeen | null, g: Game = gameAt(o)): Bag | null {
  const free = freeCards(g);
  return o === null || free === null ? null : { cards: o.run.deck.length, free, over: bagOver(o.run.deck.length, free) };
}

/** What so many cards more (`by` 1, or a tray's 2) or one less (-1) do, or how it stands (0): the free ones it uses or gives back, and past them his hits. */
export function bagStep(b: Bag, by: number): string {
  const to = b.cards + by;
  if (by === 0) return b.over === 0 ? `${b.cards} of ${b.free} free` : `Doorman's hits +${b.over}`;
  return Math.max(b.cards, to) <= b.free ? `${b.cards} → ${to} of ${b.free} free` : `Doorman's hits +${b.over} → +${bagOver(to, b.free)}`;
}

/** The same where the page has the room for how many cards that is. */
export const bagStepLong = (b: Bag, by: number): string => (Math.max(b.cards, b.cards + by) <= b.free ? bagStep(b, by) : `${b.cards} cards, ${b.free} free. ${bagStep(b, by)}`);

/** The deck's own count: "22/25" while the free ones last, then "28 +3". */
export const bagCount = (b: Bag): string => (b.over === 0 ? `${b.cards}/${b.free}` : `${b.cards} +${b.over}`);

/** The rule in a sentence, with where the deck stands: every bag figure's hover. */
export function bagTip(b: Bag): { readonly title: string; readonly line: string } {
  const now = b.over === 0 ? `Each one over makes every hit of his 1 harder.` : `You are ${b.over} over, so every hit of his is ${b.over} harder.`;
  return { title: b.over === 0 ? `Your deck: ${b.cards} of ${b.free} free` : `Your deck: ${b.cards} cards, ${b.free} free`, line: `The Doorman, your last fight, lets ${b.free} cards in free. ${now}` };
}

/** Whether the run is at its first stop still: its first card and its first map, where the rule is written out. */
const firstStop = (o: RunSeen): boolean => o.run.act === 1 && o.run.map !== undefined && (o.run.map.stops.find((s) => s.id === o.run.map?.at)?.row ?? 0) === 0;

/** The rule written out, on the pages of the run's first stop; null after them. */
export function bagSaid(o: RunSeen | null, g: Game = gameAt(o)): string | null {
  const b = bagOf(o, g);
  return o === null || b === null || !firstStop(o) ? null : bagTip({ ...b, over: 0 }).line;
}

/** Whether the page of a won fight writes the bag's line beside its cards: at the first stop, and once one more makes his hits harder. The bar's count says the rest. */
export const bagMatters = (o: RunSeen | null): boolean => {
  const b = bagOf(o);
  return bagSaid(o) !== null || (b !== null && b.cards >= b.free);
};

/** What the plan's page writes beside the plan: the bag's rule on the first map, then what waits behind his doors. */
export function planNote(o: Observation | null, open: readonly string[]): string | null {
  const says = o === null ? [] : [bagSaid(o), doorsNote(gameAt(o), o, open)].filter((x) => x !== null);
  return says.length === 0 ? null : says.join(" ");
}

/** What the deck's bar item counts: his count of it between fights, the cards alone in one. */
export function deckCount(o: RunSeen, fight = false): string {
  const b = bagOf(o);
  return b === null || fight ? `${o.run.deck.length}` : bagCount(b);
}

/** What the deck's bar item says before anything else. */
const DECK_LINE = "Every card you own.";

/** What the deck's item says, wherever it stands: its count, its name for a reader, its tooltip. */
export function deckSays(o: RunSeen, fight = false): { readonly count: string; readonly label: string; readonly tip: { readonly title: string; readonly line: string } } {
  const n = o.run.deck.length;
  const b = bagOf(o);
  const tip = b === null ? { title: `Your deck, ${n} cards`, line: DECK_LINE } : { ...bagTip(b), line: `${DECK_LINE} ${bagTip(b).line}` };
  return { count: deckCount(o, fight), tip, label: b === null ? `Deck: ${n} cards` : `Deck: ${b.over === 0 ? `${n} of ${b.free} free` : `${n} cards, ${b.over} over`}` };
}

/** The deck on the bar, which opens its drawer. */
export function DeckItem(props: { readonly o: RunSeen; readonly open: () => void; readonly fight?: boolean }) {
  const { count, label, tip } = deckSays(props.o, props.fight);
  return <BarItem glyph="deck" n={count} valueOf={VALUE.deck} label={label} control={CONTROL.deck} onClick={props.open} tip={tip} />;
}

/** The words of a `BagLine`, for the phone's layouts too, which keep them their room: at the first stop, the rule before them. */
export function bagWords(o: RunSeen | null, by: number, said = false): string | null {
  const b = bagOf(o);
  const says = said ? bagSaid(o) : null;
  return b === null ? null : `${says === null ? "" : `${says} `}${bagStepLong(b, by)}`;
}

/** What a card taken, bought or taken out does to the bag, written once beside the cards; `said`: with the rule at the first stop. */
export function BagLine(props: { readonly o: RunSeen; readonly by: number; readonly said?: boolean; readonly style?: CSSProperties }) {
  const b = bagOf(props.o);
  const words = bagWords(props.o, props.by, props.said);
  const tip = useTip(b === null ? { title: "", line: "" } : bagTip(b), { focusable: false });
  if (words === null) return null;
  return (
    <span {...tip} data-bag-line="" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-md)", lineHeight: 1.25, ...props.style }}>
      <Glyph name="deck" size={18} />
      <span>{words}</span>
    </span>
  );
}

/** The same in the button that takes the card on a phone, whose sheet covers the page. */
export function BagInButton(props: { readonly o: RunSeen; readonly by?: number }) {
  const b = bagOf(props.o);
  return b === null ? null : <span data-bag-line="" style={{ fontSize: 12, lineHeight: 1.2, letterSpacing: 0, textTransform: "none", whiteSpace: "nowrap" }}>{bagStep(b, props.by ?? 1)}</span>;
}
