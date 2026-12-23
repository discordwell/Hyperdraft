// Wren's deck opened to take a card out of it (the shell's `TakeOut`): over the trader's page for the crusher, and over
// the bunk's for a card on the fire. A card is picked first and stands large, and one button takes it; a card the engine
// never takes (core run/fence.ts `removableAt`) stands dim and says why.

import type { CSSProperties, ReactNode } from "react";
import type { CardView, Game } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TakeOutAt, TakeOutWords } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { changes } from "./found.tsx";
import { Card } from "./card.tsx";
import { OverPage } from "./frame/over.tsx";
import { ALIKE_H } from "./phone/pages.tsx";
import { useSaid } from "./phone/words.tsx";
import type { DelveObs } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { cardFrame } from "./skin.tsx";
import { HAND_WIDEST, faceFor, faceOf, playedGame } from "./table.tsx";
import { SmallCard, SMALL_LAYOUT } from "./views.tsx";

/** What each of the two says: over the deck, under the card picked, and on the button that takes it. */
export const TAKE_OUT_WORDS = {
  // The button stands with a price of three figures in a phone's column, or the deck beside it moves as a card is picked.
  trader: { ask: "Pick the card the crusher takes.", gone: "It's out of your deck for good.", take: "Take out" },
  burn: { ask: "Pick the card you burn.", gone: "Every copy of it leaves your deck for good.", take: "Burn it" },
} as const satisfies Readonly<Record<string, TakeOutWords>>;

/** Why a card stays in the deck while others can come out. */
export function staysWhy(c: Pick<CardView, "card" | "name">, g: Game): string {
  const type = g.content.cards[c.card]?.type;
  if (type === "junk") return `${c.name} never leaves your deck.`;
  if (type === "attack") return "It's your last attack, and every deck needs one.";
  return "Every deck needs it.";
}

/** A card of the opened deck: its key, or null where it stays in; and how many just like it the deck holds, where the list shows one of each; `goes`: the cards that go with it, itself among them, where more than one does. */
export type Going = { readonly card: CardView; readonly key: ActionKey | null; readonly alike?: number; readonly goes?: readonly number[] };

const uidOf = (c: CardView): number => c.uid as unknown as number;

/** One of each card for the fire, as the bunk lists them, then one of each it does not take. */
export function eachForFire(o: DelveObs, out: readonly (Going & { readonly key: ActionKey })[]): readonly Going[] {
  const kind = (c: CardView) => `${c.card}:${c.tier}`;
  const listed = new Set(out.map((g) => kind(g.card)));
  return [...out, ...o.inner.run.deck.flatMap((card) => (listed.has(kind(card)) ? [] : (listed.add(kind(card)), [{ card, key: null }])))];
}

/** The gold a removal costs, as the wares' prices are drawn. */
export const GoldPrice = (props: { readonly n: number }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap" }}>
    <Glyph name="gold" size={18} />
    <span>{props.n}</span>
  </span>
);

/** What the price on the crusher's offer claims (page.ts `Says`): each card's removal behind it costs that much gold. */
export const removalCosts = (keys: readonly ActionKey[], price: number): Readonly<Record<string, string>> => (keys.length === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: price, on: keys as unknown as readonly string[] }));

/** The opened deck's words: the skin's ink for them is a card back's, too close to the night scene seen through the ground. */
const ON_DECK = { display: "contents", "--on-back": "var(--paper)" } as CSSProperties;

export function DeckOut(props: { readonly o: DelveObs; readonly cards: readonly Going[]; readonly words: TakeOutWords; readonly price: ReactNode; readonly zone: string; readonly first?: number | null; readonly onBack: () => void }) {
  const g = playedGame(props.o.inner);
  const goings = new Map(props.cards.map((c) => [uidOf(c.card), c] as const));
  return (
    <div style={ON_DECK}>
      <OverPage>
        <TakeOut
          cards={props.cards.map(({ card, key }) => ({ uid: uidOf(card), face: faceOf(card, uidOf(card), props.o.inner).face, key, why: key === null ? staysWhy(card, g) : null }))}
          words={props.words}
          price={props.price}
          zone={props.zone}
          top={0}
          first={props.first ?? null}
          onBack={props.onBack}
          draw={({ uid }, at) => <OutCard going={goings.get(uid)!} at={at} o={props.o} />}
        />
      </OverPage>
    </div>
  );
}

/** A card of the opened deck: its words when pointed at, as in the deck's drawer, where its own way out is not in question. */
function OutCard(props: { readonly going: Going; readonly at: TakeOutAt; readonly o: DelveObs }) {
  const { at } = props;
  const { card, key, alike = 1 } = props.going;
  const names = useSnap().shell.settings.labels;
  const f = faceOf(card, uidOf(card), props.o.inner);
  const tip = useSaid(f.said);
  // With Names on, a face is laid out no narrower than the hand's widest and drawn smaller, as every small card is.
  const layout = names && at.w < HAND_WIDEST ? SMALL_LAYOUT : at;
  const leaves = key === null || at.large ? {} : saysAttrs({ what: "leaves", of: `card:${uidOf(card)}`, n: null, on: [key as unknown as string] });
  return (
    // A button's letters stand wider than a card's, and its rules would take a line more from the picture.
    <span {...(key === null ? {} : { ...tip, ...changes({ drops: props.going.goes ?? [uidOf(card)] }, at.large) })} style={{ position: "relative", display: "block", letterSpacing: "normal", ...cardFrame(card.tier) }} {...leaves}>
      <SmallCard layout={layout} size={at}>
        <Card face={faceFor(f.face, names)} w={layout.w} h={layout.h} zone={at.zone} selected={at.selected} pick tips kindWord={false} />
      </SmallCard>
      <Alike n={alike} />
    </span>
  );
}

/**
 * How many just like it the deck holds, at a listed card's edge over its picture, clear of every number under it (2026-12-23: on a
 * phone it lay over the last of Brace); a card there is one of says nothing. `hangs`: on a tag
 * hung from its frame, over none of its numbers, where the list keeps `ALIKE_H` under each card (bunk.tsx `NightList`).
 * `says`: what the count is of, where not of the deck.
 */
export function Alike(props: { readonly n: number; readonly hangs?: boolean; readonly says?: string }) {
  if (props.n < 2) return null;
  const at: CSSProperties = props.hangs === true ? { left: "50%", top: "calc(100% - 1px)", transform: "translateX(-50%)", padding: "3px 9px 1px", boxSizing: "border-box", height: ALIKE_H - 1, borderRadius: "0 0 9px 9px" } : { right: -5, bottom: "44%", padding: "1px 7px", borderRadius: 999 };
  return (
    <span className="display" data-alike={String(props.n)} aria-label={props.says ?? `${props.n} in your deck`} style={{ position: "absolute", ...at, background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--ink)", fontSize: "var(--fs-sm)", lineHeight: 1.2, pointerEvents: "none" }}>
      ×{props.n}
    </span>
  );
}
