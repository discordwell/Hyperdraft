// Wren's deck opened to take a card out of it (the shell's `TakeOut`): over the trader's page for the crusher, and over
// the bunk's for a card on the fire. A card is picked first and stands large, and one button takes it; a card the engine
// never takes (core run/fence.ts `removableAt`) stands dim and says why.

import type { CSSProperties, ReactNode } from "react";
import type { CardView, Game } from "../../../packages/core/src/index.ts";
import type { ActionKey, Size } from "../../../packages/shell/src/game.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { ListSizes } from "../../../packages/shell/src/ui/CardList.tsx";
import type { TakeOutAt, TakeOutWords } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { type TipWords, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { changes } from "./found.tsx";
import { ALONE, Card } from "./card.tsx";
import { OverPage } from "./frame/over.tsx";
import { LISTED, STRIP, Strip, eachOnce, useListed } from "./listed.tsx";
import { ALIKE_H } from "./phone/pages.tsx";
import type { OnFace } from "./reckon.ts";
import type { DelveObs } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { cardFrame } from "./skin.tsx";
import { across, laidAs } from "./wide.ts";
import { widthOf } from "./plays.ts";
import { faceOf, playedGame } from "./table.tsx";
import { SmallCard } from "./views.tsx";
import { enamel } from "./enamel.ts";
import { PlankSign } from "./plank.tsx";

/** What each of the two says: read out over the deck, explained on the button that takes a card, and on that button. */
export const TAKE_OUT_WORDS = {
  // The button stands with a price of three figures in a phone's column, or the deck beside it moves as a card is picked.
  trader: { ask: "Pick the card the crusher takes.", gone: "It's out of your deck for good.", take: "Take out" },
  burn: { ask: "Pick the card you burn.", gone: "Every copy of it leaves your deck for good.", take: "Burn it" },
} as const satisfies Readonly<Record<string, TakeOutWords>>;

/**
 * The button of a card whose copies go with it, with their number on it. Regression (a player, 2026-12-27): under Brace, of
 * which there were three, it read "Burn it", all three went, and the "×3" over the card had looked like how many there are.
 */
export const takesAll = (by: keyof typeof TAKE_OUT_WORDS, n: number, price: ReactNode): { readonly says?: { readonly gone: string; readonly take: string; readonly price: ReactNode } } => (by === "burn" && n > 1 ? { says: { gone: TAKE_OUT_WORDS.burn.gone, take: `Burn all ${n}`, price } } : {});

/** What the sign over the deck says of each. */
const TAKES = {
  trader: { title: "The crusher", line: "Pick the card it takes. That card is out of your deck for good." },
  burn: { title: "The fire", line: "Pick the card you burn. Every copy of it leaves your deck for good." },
} as const satisfies Readonly<Record<keyof typeof TAKE_OUT_WORDS, TipWords>>;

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
  return [...out, ...eachOnce(o.inner.run.deck.filter((c) => !listed.has(kind(c))), o.inner).map(({ card, uids }) => ({ card, key: null, alike: uids.length }))];
}

/** How the opened deck lies on a desk (the shell's `listLay`): no card smaller than a list's (listed.tsx `LISTED`), the count of a kind hung over its top, and the one pointed at as large as there is room for beside them. */
const DECK_LIST: ListSizes = { listed: { least: LISTED.w, most: 200 }, large: { least: 200, most: 264 }, tall: LISTED.h / LISTED.w, apart: { x: 16, y: ALIKE_H + 4 }, ends: 14, between: 0, aside: 32 };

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

/** How many cards the deck holds now, and once these are out of it. */
function DeckAfter(props: { readonly name: string; readonly n: number; readonly deck: number }) {
  const { name, n, deck } = props, left = deck - n;
  const says = { title: n === 1 ? `${name} leaves your deck` : `${n} copies leave your deck`, line: `It goes from ${deck} cards to ${left}, for good.` };
  const tip = useTip(says, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${says.title}. ${says.line}`} data-deck-after={String(left)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)", lineHeight: 1.1, whiteSpace: "nowrap" }}>
      <Glyph name="deck" size={24} />
      {deck}
      <span aria-hidden="true">→</span>
      {left}
    </span>
  );
}

export function DeckOut(props: { readonly o: DelveObs; readonly cards: readonly Going[]; readonly by: keyof typeof TAKE_OUT_WORDS; readonly price: ReactNode; readonly zone: string; readonly first?: number | null; readonly onBack: () => void }) {
  const g = playedGame(props.o.inner);
  const goings = new Map(props.cards.map((c) => [uidOf(c.card), c] as const));
  // Every card of the list as it is laid out there, `h` tall (the shell's `listLay`, `spanned`).
  const faces = props.cards.map(({ card }) => ({ face: faceOf(card, uidOf(card), props.o.inner).face, n: widthOf(card.card) }));
  const inList = (h: number): readonly OnFace[] => faces.map(({ face, n }) => ({ face, ...outAt({ w: across(Math.round(h / DECK_LIST.tall), n, DECK_LIST.apart.x), h }) }));
  return (
    <div style={ON_DECK}>
      <OverPage>
        <TakeOut
          cards={props.cards.map(({ card, key, goes }) => ({ uid: uidOf(card), face: faceOf(card, uidOf(card), props.o.inner).face, spans: widthOf(card.card), key, why: key === null ? staysWhy(card, g) : null, ...takesAll(props.by, goes?.length ?? 1, props.price) }))}
          words={TAKE_OUT_WORDS[props.by]}
          signs={{
            ask: <PlankSign name="out" says={TAKES[props.by]} />,
            gone: (uid) => ((g) => <DeckAfter name={g.card.name} n={g.goes?.length ?? 1} deck={props.o.inner.run.deck.length} />)(goings.get(uid)!),
          }}
          price={props.price}
          zone={props.zone}
          top={0}
          first={props.first ?? null}
          onBack={props.onBack}
          list={{ sizes: DECK_LIST, tabLeast: STRIP.wide, tab: ({ uid }, at) => <OutStrip going={goings.get(uid)!} selected={at.selected} o={props.o} /> }}
          draw={({ uid }, at) => <OutCard going={goings.get(uid)!} at={at} o={props.o} among={at.large ? ALONE : inList(at.h)} />}
        />
      </OverPage>
    </div>
  );
}

/** What a card of the opened deck answers with: which cards go with it, and that its button takes it. */
const goes = ({ card, key, goes }: Going, large: boolean) => (key === null ? {} : { ...changes({ drops: goes ?? [uidOf(card)] }, large), ...(large ? {} : saysAttrs({ what: "leaves", of: `card:${uidOf(card)}`, n: null, on: [key as unknown as string] })) });

/** What one drawn so large is laid out at. */
const outAt = (at: Size): Size => (at.h < LISTED.h ? { w: at.w, h: at.h } : laidAs(at, LISTED));

/** A card of the opened deck on a desk, in the list or large beside it; `among`: those it is read with. */
function OutCard(props: { readonly going: Going; readonly at: TakeOutAt; readonly o: DelveObs; readonly among: readonly OnFace[] }) {
  const { at, going } = props, { card, key, alike = 1 } = going, phone = useForm() === "phone";
  const f = faceOf(card, uidOf(card), props.o.inner), layout = outAt(at);
  const tip = useListed(f.said, cardPage(f.face));
  return (
    // A button's letters stand wider than a card's, and its rules would take a line more from the picture.
    <span {...tip} {...goes(going, at.large)} style={{ position: "relative", display: "block", letterSpacing: "normal", ...cardFrame(card.tier) }}>
      <SmallCard layout={layout} size={at}>
        <Card face={f.face} w={layout.w} h={layout.h} zone={at.zone} selected={at.selected} pick={key !== null} tips kindWord={false} among={props.among} />
      </SmallCard>
      {/* On a phone the large card's column has no room over it for the tag: it was cut by the page's top. */}
      <Alike n={alike} {...(phone ? {} : { hangs: "over" })} />
    </span>
  );
}

/** The same on a phone, a strip; one that stays in says why. A tap picks it, and a hold opens its words. */
function OutStrip(props: { readonly going: Going; readonly selected: boolean; readonly o: DelveObs }) {
  const { going, o } = props, { card, key, alike = 1 } = going;
  // Regression (every sign held by a finger, 2026-12-23): held, a card of this deck said nothing and was not picked either, on
  // a phone, where its marked words are read by a hold on the card.
  const f = faceOf(card, uidOf(card), o.inner), tip = useListed(f.said, cardPage(f.face));
  return (
    <span {...tip} {...goes(going, false)} style={{ display: "block", height: "100%", borderRadius: 8, ...(props.selected ? { outline: "3px solid var(--focus)" } : {}) }}>
      <Strip card={card} o={o.inner} alike={alike}>
        {key === null && <span data-words="rules" style={{ fontSize: asText(15), lineHeight: 1.2 }}>{staysWhy(card, playedGame(o.inner))}</span>}
      </Strip>
    </span>
  );
}

/**
 * How many just like it the deck holds, at a card's edge over its picture, clear of every number under it (2026-12-23: on a
 * phone it lay over the last of Brace); a card there is one of says nothing. `hangs`: on a tag hung from its frame, over none
 * of its numbers, where the list keeps `ALIKE_H` under each card (bunk.tsx `NightList`) or over it (`DECK_LIST`); there it
 * answers the pointer itself (2026-12-23, as asked), and over a card the card does.
 * `says`: what the count is of, where not of the deck.
 */
export function Alike(props: { readonly n: number; readonly hangs?: "under" | "over"; readonly says?: string }) {
  const tip = useTip({ title: `${props.n} copies in your deck`, line: "" }, { focusable: false });
  if (props.n < 2) return null;
  const tag: CSSProperties = { left: "50%", transform: "translateX(-50%)", boxSizing: "border-box", height: ALIKE_H - 1 };
  const at: CSSProperties = props.hangs === "under" ? { ...tag, top: "calc(100% - 1px)", padding: "3px 9px 1px", borderRadius: "0 0 9px 9px" } : props.hangs === "over" ? { ...tag, bottom: "calc(100% - 1px)", padding: "1px 9px 3px", borderRadius: "9px 9px 0 0" } : { right: -5, bottom: "44%", padding: "1px 7px", borderRadius: 999 };
  return (
    <span {...(props.hangs === undefined ? {} : tip)} className="display" data-alike={String(props.n)} aria-label={props.says ?? `${props.n} in your deck`} style={{ position: "absolute", ...at, ...enamel("iron"), fontSize: "var(--fs-sm)", lineHeight: 1.2, ...(props.hangs === undefined ? { pointerEvents: "none" } : {}) }}>
      ×{props.n}
    </span>
  );
}
