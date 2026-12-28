// A card taken out of the deck, for any game's shop, stop or event (the owner, 2026-12-19: "card removal (should only
// show your deck when you click and should allow you to back out)"). The deck laid over the page as the shell's list of
// cards (CardsBeside.tsx), or as the game's own (`list`): a press on a card only picks it, the card then stands large
// beside what taking it out costs, and only the button under it takes it. Until one is picked its place stands empty over
// the same button, which says its price and takes nothing yet. Back, Escape or a press outside shuts the deck with nothing
// taken and nothing paid. A card that stays in is dim and says why.
// The page that opens it keeps it open or shut and puts itself out of reach (`inert`) under it; a game's gesture for the
// removal names the ways in: `TAKE_OUT.open`, then `TAKE_OUT.pick(uid)`.

import type { MouseEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import { useDesignBox, useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import type { ActionKey, CardFace, Size } from "../game.ts";
import { WAY_BACK } from "../page.ts";
import { PHONE } from "../theme/css.ts";
import { ActionButton, UiButton } from "./Button.tsx";
import type { ListSizes } from "./CardList.tsx";
import { CardList, listArrows, listLay, spanned, usePutBack } from "./CardList.tsx";
import type { ListedCard } from "./CardsBeside.tsx";
import { CardsBeside, LISTS } from "./CardsBeside.tsx";
import { Card, saidText } from "./card/Card.tsx";
import { titleOf } from "./card/name.ts";
import { swallowAgain, useOpenedByPress } from "./click.ts";
import { useEscape } from "./escape.ts";
import { ScrollBack, ScrollMore } from "./ScrollMore.tsx";
import { useTextPx } from "./text-px.ts";
import type { TipWords } from "./Tip.tsx";
import { TAP_WHOLE, useTip } from "./Tip.tsx";

/** The names of the controls (`data-control`): the page's own that opens the deck, a card of it picked, the one that takes it. */
export const TAKE_OUT = { open: "take-out-open", pick: LISTS.pick, take: "take-out", reads: LISTS.reads } as const;

export type TakeOutCard = {
  readonly uid: number;
  readonly face: CardFace;
  /** The removal's key, or null for a card that stays in. */
  readonly key: ActionKey | null;
  /** Why a card with no key stays in: "It's your last attack." */
  readonly why?: string | null;
  /** What its copies share, which stand once with their count, in the place of the first. Absent, in the shell's list: all that is seen of them; in a game's own, each stands by itself. */
  readonly copy?: string;
  /** How many places of its row it takes in a game's own list on a desk, for a game with cards wider than others; one where it is not given. */
  readonly spans?: number;
  /** The card it would be, where the deck is opened to change one and not to take it out: the two stand side by side. The shell's list alone. */
  readonly becomes?: CardFace;
  /** What is said of this one once it is picked, where the cards of a deck are given for different things: what comes of it, the button, and what it costs or pays. Else the page's own words say it. */
  readonly says?: { readonly gone: string; readonly take: string; readonly price: ReactNode };
};

export type TakeOutWords = {
  /** Over the deck, before a card is picked: "Which one goes?" */
  readonly ask: string;
  /** Under the card picked, what taking it out means: "It's gone for good.", or a sign and its number. */
  readonly gone: ReactNode;
  /** The button that takes it: "Take it out". */
  readonly take: string;
  /** Under the ask while some card stays in, for a game that says it at rest: "Greyed cards stay in." Each says why on its own. */
  readonly stays?: string;
  /** Under the ask at rest, whatever the cards: which of the deck's are not among them, and why. */
  readonly under?: string;
};

/** Where a card is drawn: its size, its zone, `large` for the one picked standing beside the deck, `selected` for it in the deck. */
export type TakeOutAt = Size & { readonly zone: string; readonly large: boolean; readonly selected: boolean; /** How many equal cards it stands for, in a list. */ readonly n?: number };

/**
 * The deck as a list (CardList.tsx), for a game whose cards are read in it (2026-12-23): each card with its words whole,
 * those of one `copy` once, and the one pointed at large in the picked card's place until the pointer leaves the list,
 * one that stays in too, with its why under it. `tab`: a card of it on a phone, as wide as its column, `tabLeast` px at
 * the least; what is said of it there stands in it in words, and a tap shows it large.
 */
export type TakeOutList = { readonly sizes: ListSizes; readonly tabLeast: number; readonly tab: (card: TakeOutCard, at: { readonly n: number; readonly selected: boolean }) => ReactNode };

/** The least the column of the picked card is wide, the gap over the deck, and the page's edge over and under it. */
const DESK = { side: 260, gap: 12, edge: 24 } as const;
const HAND = { side: 170, gap: 6, edge: PHONE.edge } as const;
/** A line of what is said under the picked card, and how many it has room for, whatever is said, so that the card keeps its place: fewer where a sign stands there and only a card that stays in says its why. */
const LINE = { hand: 18, desk: 21 } as const;
const LINES = { hand: 2, desk: 4, sign: 2 } as const;
/** What else stands under it: the button, the gaps, and on the desk the way back. */
const HAND_REST = PHONE.tap + 3 * 6;
const DESK_REST = 2 * 48 + 3 * 16;
/** What the desk's page takes of its box round the list: its edges, and over the list the ask with a line under it. */
const DESK_ROUND = { w: 2 * 32, h: 2 * 24, ask: 76 } as const;

/**
 * What a press inside lands on: the ask, the deck, the strip under a list (ScrollMore.tsx), the column of the picked card, a control. Anywhere
 * else is outside, and shuts the deck. Regression (a player by finger, 2026-12-28): the arrow under the list goes at its end, and one tap more
 * where it had stood was outside; with several cards to tune that took the last one's tuning back.
 */
const INSIDE = "[data-take-out-ask], [data-take-out-deck], [data-take-out-side], [data-beside-list], [data-beside-place], [data-beside-side], [data-scroll-end], [data-scroll-more], button";

/** A card's size, or as large as `h` px let it be. */
const fitted = (big: Size, h: number): Size => (big.h <= h ? big : { w: Math.round((h * big.w) / big.h), h });

/** A game's own list: each card with its copies. */
function pilesOf(cards: readonly TakeOutCard[]): readonly (readonly TakeOutCard[])[] {
  const piles: TakeOutCard[][] = [];
  for (const c of cards) {
    const its = c.copy === undefined ? undefined : piles.find((p) => (p[0]!.key === null) === (c.key === null) && p[0]!.copy === c.copy);
    if (its === undefined) piles.push([c]);
    else its.push(c);
  }
  return piles;
}

export type TakeOutProps = {
  readonly cards: readonly TakeOutCard[];
  readonly words: TakeOutWords;
  /** For a game whose pages keep their sentences under the pointer: what stands over the deck in the ask's place, which is then only read out; and under a card picked in `gone`'s, which the button then says. */
  readonly signs?: { readonly ask: ReactNode; readonly gone: (uid: number) => ReactNode };
  /** What it costs, drawn on the button that takes it. */
  readonly price: ReactNode;
  readonly zone: string;
  /** The card picked as the deck opens, where the way in named one (a card dropped on the page's removal). Absent, or one that stays in: none. */
  readonly first?: number | null;
  /** Where it starts, under the page's bar. */
  readonly top: number;
  readonly onBack: () => void;
  /** Told as the card is taken, for a page that says which one went. */
  readonly onTaken?: (uid: number) => void;
  /** A card as the game draws its own, where that is more than the shell's face: in the deck, and large once it is picked. */
  readonly draw?: (card: TakeOutCard, at: TakeOutAt) => ReactNode;
  /** The deck as the game lists it. Absent: as the shell does (CardsBeside.tsx). */
  readonly list?: TakeOutList;
  /**
   * Of a list: the card picked stays large when the pointer goes over others on its way to the button, and a second press on
   * it, Escape, the other button and a press beside it put it back before they shut the deck. As asked, 2026-12-24: no press
   * on the card takes it out, "not the first, not the second", but the button alone (CardList.tsx `useTaken`).
   */
  readonly holds?: boolean;
  /** The way back where it is a step of the game's own ("Go back", "That's everything"): its action's key, its word, and what it says. */
  readonly back?: { readonly key: ActionKey; readonly word: string; readonly tip: TipWords };
};

export const TakeOut = (props: TakeOutProps) => (props.list === undefined ? <ShellsDeck {...props} /> : <GamesDeck {...props} list={props.list} />);

/** The second of two quick presses that took a card, or shut the deck, presses nothing of what stood under it. */
const once = (e: MouseEvent) => {
  if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
};

/** Over the deck: what is asked, and one line under it. `narrow`: over a phone's lines beside two large cards. */
function Ask(props: { readonly words: TakeOutWords; readonly sign?: ReactNode; readonly line: ReactNode; readonly narrow?: boolean }) {
  const phone = useForm() === "phone";
  return (
    <div className="col" data-take-out-ask="" style={{ flex: phone ? "1 1 0" : "none", minWidth: 0, gap: phone ? 0 : 6, alignItems: phone ? "flex-start" : "center" }}>
      {props.sign ?? (
        <h2 className="display" style={{ margin: 0, fontSize: !phone ? "var(--fs-xl)" : props.narrow === true ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.1 }}>
          {props.words.ask}
        </h2>
      )}
      {props.line !== null && <span style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: 1.25, opacity: 0.8 }}>{props.line}</span>}
    </div>
  );
}

/** The way back out of the deck. */
function Back(props: { readonly back: TakeOutProps["back"] | undefined; readonly onBack: () => void }) {
  const phone = useForm() === "phone", small = phone ? { style: { minHeight: PHONE.tap, minWidth: 72 } } : {};
  const tip = useTip(props.back?.tip ?? { title: "Back", line: "Nothing is taken out and nothing is paid." });
  return (
    <span onClickCapture={once} style={{ display: "inline-flex", flex: "none" }}>
      {props.back === undefined ? (
        <UiButton control={WAY_BACK} tip={tip} onClick={props.onBack} {...small}>
          Back
        </UiButton>
      ) : (
        <ActionButton actionKey={props.back.key} tip={tip} {...small}>
          {props.back.word}
        </ActionButton>
      )}
    </span>
  );
}

/** The deck laid over the page under its bar. A press on nothing in it is outside. */
function Over(props: { readonly top: number; readonly ask: string; readonly outside: () => void; readonly children: ReactNode }) {
  const phone = useForm() === "phone";
  const click = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target instanceof Element && e.target.closest(INSIDE) === null) props.outside();
  };
  // The press that opened the deck may be the first of two quick ones: the second picks no card and shuts nothing.
  useOpenedByPress();
  return (
    <div data-region="take-out" role="dialog" aria-label={props.ask} className="row" onClick={click} style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: props.top, zIndex: 3, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap", gap: phone ? 10 : 32, padding: phone ? PHONE.edge : "24px 32px", boxSizing: "border-box", background: `color-mix(in srgb, var(--back) ${phone ? 96 : 84}%, transparent)`, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", color: "var(--on-back)" }}>
      {props.children}
    </div>
  );
}

/** The deck as the shell lists it. */
function ShellsDeck(props: TakeOutProps) {
  const { words, draw } = props;
  const word = (take: string, price: ReactNode) => <><span className="display" style={{ textTransform: "none" }}>{take}</span>{price}</>;
  const cards = props.cards.map((c): ListedCard => ({ face: c.face, takes: c.key, becomes: c.becomes, ...(c.key === null ? { why: c.why ?? "It stays in your deck." } : {}), ...(c.says === undefined ? {} : { says: c.says.gone, word: word(c.says.take, c.says.price) }) }));
  const of = new Map(props.cards.map((c) => [c.uid, c])), copies = props.cards.every((c) => c.copy !== undefined);
  const line = words.stays !== undefined && props.cards.some((c) => c.key === null) ? words.stays : (words.under ?? null);
  return (
    <Over top={props.top} ask={words.ask} outside={props.onBack}>
      <CardsBeside
        cards={cards}
        {...(copies ? { copy: (c: ListedCard) => `${c.takes == null}|${of.get(c.face.uid)!.copy}` } : {})}
        zone={props.zone}
        act={{ word: word(words.take, props.price), title: words.take, says: words.gone, control: TAKE_OUT.take, onPressed: (c) => props.onTaken?.(c.face.uid) }}
        over={<Ask words={words} sign={props.signs?.ask} line={line} narrow={cards.some((c) => c.becomes !== undefined)} />}
        under={<Back back={props.back} onBack={props.onBack} />}
        first={props.first ?? null}
        onBack={props.onBack}
        {...(draw === undefined ? {} : { draw: (face, at) => draw({ ...of.get(face.uid)!, face }, at) })}
      />
    </Over>
  );
}

/** The deck as a game lists it, the one picked large beside it. */
function GamesDeck(props: TakeOutProps & { readonly list: TakeOutList }) {
  const phone = useForm() === "phone";
  const box = useDesignBox();
  const { sizes } = props.list, at = phone ? HAND : DESK;
  const line = Math.ceil(useTextPx()(phone ? LINE.hand : LINE.desk)), says = line * (phone ? LINES.hand : props.signs === undefined ? LINES.desk : LINES.sign);
  const [picked, setPicked] = useState<number | null>(props.first ?? null);
  const [pointed, point] = useState<number | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const store = useStore(), holds = props.holds === true, putBack = () => setPicked(null);
  usePutBack(holds && picked !== null, putBack);
  useEscape(props.onBack);
  const going = props.cards.find((c) => c.uid === picked && c.key !== null) ?? null;
  const first = useTip({ title: props.words.take, line: "Pick a card first." });
  // A sign under the card is no line of words.
  const { gone } = props.words;
  const does = useTip({ title: props.words.take, line: typeof gone === "string" ? gone : "" });
  // The one pointed at stands large, and the one picked again once the pointer has left it, or all the while (`holds`).
  const [one, other] = holds ? [picked, pointed] : [pointed, picked];
  const large = props.cards.find((c) => c.uid === one) ?? props.cards.find((c) => c.uid === other) ?? null;
  const draw = props.draw ?? ((c: TakeOutCard, at: TakeOutAt) => <Card face={c.face} w={at.w} h={at.h} zone={at.zone} selected={at.selected} pick tips kindWord={false} />);
  // On a page a few hundred px tall the large card gives way to what stands under it.
  const room = box === null ? Infinity : box.size.h - props.top - 2 * at.edge - says - (phone ? HAND_REST : DESK_REST);
  const page = { w: (box?.size.w ?? 0) - DESK_ROUND.w, h: (box?.size.h ?? 0) - props.top - DESK_ROUND.h - DESK_ROUND.ask };
  const lay = phone ? null : listLay(page, sizes, 1);
  const big = fitted(lay?.large ?? { w: at.side, h: Math.round(at.side * sizes.tall) }, room);
  const listed = pilesOf(props.cards);
  const row = (pile: readonly TakeOutCard[]) => {
    const c = pile[0]!, n = pile.length, selected = pile.some((x) => x.uid === picked);
    const drawn = lay === null ? props.list.tab(c, { n, selected }) : draw(c, { h: lay.card.h, w: spanned(lay, sizes, c.spans), n, zone: props.zone, large: false, selected });
    // One that stays in is pressed to be read, and says why beside the list.
    return (
      <UiButton key={c.uid} control={c.key === null ? `${TAKE_OUT.reads}${c.uid}` : TAKE_OUT.pick(c.uid)} label={`${c.key === null ? "Read" : "Pick"} ${titleOf(c.face)}. ${[saidText(c.face.text, store.game.glyphs), c.key === null ? (c.why ?? "It stays in your deck.") : ""].join(" ").trim()}`} selected={selected} onClick={(e) => (selected ? holds && !(e.detail > 1) && putBack() : setPicked(c.uid))} attrs={{ [TAP_WHOLE]: "", ...(phone ? { "data-list-card": "" } : {}), ...(c.key === null ? { "data-stays-in": "" } : {}) }} style={{ ...BARE, ...(phone ? { display: "block", width: "100%", textAlign: "left" } : { display: "flex" }), ...(c.key === null ? { opacity: 0.6 } : {}) }}>
        {drawn}
      </UiButton>
    );
  };
  // On a phone what comes of the one picked stands in the ask's row, which is wide enough for a sentence.
  const comes = going?.says?.gone ?? "";
  const why = large !== null && large.key === null ? (large.why ?? "It stays in your deck.") : null;
  const under = phone && why !== null ? why : phone && comes !== "" ? comes : props.words.stays !== undefined && props.cards.some((c) => c.key === null) ? props.words.stays : (props.words.under ?? null);
  const ask = <Ask words={props.words} sign={props.signs?.ask} line={under} />, back = <Back back={props.back} onBack={props.onBack} />;
  return (
    <Over top={props.top} ask={props.words.ask} outside={holds && picked !== null ? putBack : props.onBack}>
      <div className="col" style={{ flex: phone ? "1 1 0" : "0 1 auto", minWidth: 0, minHeight: 0, gap: phone ? 0 : at.gap, alignItems: "center", justifyContent: phone ? "flex-start" : "center" }}>
        {phone ? (
          // Back stands on the ask's row, so the column beside the deck is the picked card's whole.
          <div className="row" style={{ alignSelf: "stretch", flex: "none", flexWrap: "nowrap", alignItems: "center", gap: 10 }}>
            {ask}
            {back}
          </div>
        ) : (
          ask
        )}
        {lay !== null ? (
          <div data-take-out-deck="" style={{ display: "flex", minHeight: 0 }}>
            <CardList items={listed} keyOf={(p) => String(p[0]!.uid)} draw={row} lay={lay} sizes={sizes} spans={(p) => p[0]!.spans ?? 1} tall={page.h} name="take-out-deck" point={(p) => point(p?.[0]!.uid ?? null)} rests attrs={{ "data-region": "take-out-deck" }} />
          </div>
        ) : (
          <div data-take-out-deck="" className="col" style={{ position: "relative", flex: "0 1 auto", minHeight: 0, alignSelf: "stretch" }}>
            <div ref={list} data-region="take-out-deck" onKeyDown={listArrows} style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${props.list.tabLeast}px, 1fr))`, gridAutoRows: "max-content", gap: 6, padding: "6px 2px 2px", overflowY: "auto", minHeight: 0 }}>
              {listed.map(row)}
            </div>
            <ScrollMore list={list} name="take-out-deck" bare pieces="button" wayUp />
            {/* The way up beside the way down, as in the shell's list (CardsBeside.tsx): somebody new on a phone found an arrow down and none up (2026-12-28). */}
            <ScrollBack list={list} pieces="button" style={{ position: "absolute", right: 8, bottom: 2, zIndex: 2 }} />
          </div>
        )}
      </div>
      <div className="col" data-take-out-side="" style={{ flex: `0 0 ${Math.max(at.side, big.w)}px`, alignItems: "center", justifyContent: "center", gap: phone ? 6 : 16, fontFamily: "var(--font-display)", letterSpacing: "var(--track-display)" }}>
        <span {...(large === null ? { "data-take-out-place": "", "aria-hidden": true } : { "data-take-out-large": "" })} style={{ display: "block", flex: "none", boxSizing: "border-box", width: big.w, height: big.h, ...(large === null ? PLACE : {}) }}>
          {large !== null && draw(large, { ...big, zone: `${props.zone}-picked`, large: true, selected: false })}
        </span>
        {(large?.says === undefined || (!phone && large.says.gone !== "")) && (
          <span style={{ textAlign: "center", lineHeight: `${line}px`, height: says, ...(large === null || (phone && why !== null) ? { visibility: "hidden" } : {}) }}>
            {why ?? (props.signs !== undefined ? large !== null && props.signs.gone(large.uid) : (large?.says?.gone ?? props.words.gone))}
          </span>
        )}
        <span onClickCapture={once} style={{ display: "inline-flex", maxWidth: "100%" }}>
          <ActionButton pays actionKey={going?.key ?? null} {...(going === null ? { tip: first } : props.signs !== undefined ? { tip: does } : { tip: null })} control={TAKE_OUT.take} onPressed={() => going !== null && props.onTaken?.(going.uid)} style={{ display: "inline-flex", alignItems: "center", gap: 10, textTransform: "none", whiteSpace: "nowrap", ...(phone ? { fontSize: "var(--fs-md)", padding: "0 14px", minHeight: PHONE.tap } : {}) }}>
            <span className="display">{going?.says?.take ?? props.words.take}</span>
            {going?.says === undefined ? props.price : going.says.price}
          </ActionButton>
        </span>
        {!phone && back}
      </div>
    </Over>
  );
}

/** Where the picked card will stand: its outline and nothing in it, so no part of the column moves as one is picked. */
const PLACE = { border: "2px dashed color-mix(in srgb, var(--on-back) 34%, transparent)", borderRadius: 12 } as const;

const BARE = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
