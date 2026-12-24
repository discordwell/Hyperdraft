// A card taken out of the deck, for any game's shop, stop or event (the owner, 2026-12-19: "card removal (should only
// show your deck when you click and should allow you to back out)"). The deck laid over the page: a press on a card only
// picks it, the card then stands large beside what taking it out costs, and only the button under it takes it. Until one
// is picked its place stands empty over the same button, which says its price and takes nothing yet. Back, Escape or a
// press outside shuts the deck with nothing taken and nothing paid. A card that stays in is dim and says why.
// The page that opens it keeps it open or shut and puts itself out of reach (`inert`) under it; a game's gesture for the
// removal names the ways in: `TAKE_OUT.open`, then `TAKE_OUT.pick(uid)`.

import type { MouseEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDesignBox, useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import type { ActionKey, CardFace, Size } from "../game.ts";
import { WAY_BACK } from "../page.ts";
import { PHONE } from "../theme/css.ts";
import { cardPage } from "../wiki/pages.ts";
import { ActionButton, UiButton } from "./Button.tsx";
import type { ListSizes } from "./CardList.tsx";
import { CardList, listLay, usePutBack } from "./CardList.tsx";
import { Card } from "./card/Card.tsx";
import { swallowAgain, useOpenedByPress } from "./click.ts";
import { ScrollMore } from "./ScrollMore.tsx";
import type { TipWords } from "./Tip.tsx";
import { TAP_WHOLE, useTip } from "./Tip.tsx";

/** The names of the controls (`data-control`): the page's own that opens the deck, a card of it picked, the one that takes it. */
export const TAKE_OUT = { open: "take-out-open", pick: (uid: number): string => `pick-out:${uid}`, take: "take-out", reads: "read-out:" } as const;

export type TakeOutCard = {
  readonly uid: number;
  readonly face: CardFace;
  /** The removal's key, or null for a card that stays in. */
  readonly key: ActionKey | null;
  /** Why a card with no key stays in: "It's your last attack." */
  readonly why?: string | null;
  /**
   * What its copies share, for a game whose decks hold many alike: the cards that can go and have the same one stand as
   * one pile, in the place of its first, each copy under the top a strip that picks it.
   */
  readonly copy?: string;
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

/**
 * Where a card is drawn: its size, its zone, `large` for the one picked standing beside the deck, `selected` for it in the
 * deck; `inSight`, how much of its width shows from its left edge: all of it, or a strip where the next copy of its pile
 * lies over it (the shell's Card draws that as its `spine`), which the page marks itself once it is picked.
 */
export type TakeOutAt = Size & { readonly zone: string; readonly large: boolean; readonly selected: boolean; readonly inSight: number; /** How many equal cards it stands for, in a list. */ readonly n?: number };

/**
 * The deck as a list (CardList.tsx), for a game whose cards are read in it (2026-12-23): each card with its words whole,
 * those of one `copy` once, and the one pointed at large in the picked card's place until the pointer leaves the list,
 * one that stays in too, with its why under it. `tab`: a card of it on a phone, as wide as its column, `tabLeast` px at
 * the least; what is said of it there stands in it in words, and a tap shows it large.
 */
export type TakeOutList = { readonly sizes: ListSizes; readonly tabLeast: number; readonly tab: (card: TakeOutCard, at: { readonly n: number; readonly selected: boolean }) => ReactNode };

/** `grown`: how many times its own size the picked card may stand, words and all: as wide as its column. `strip`: what shows of a copy under the next of its pile. */
const DESK = { side: 260, small: { w: 124, h: 173 }, strip: 40, big: { w: 200, h: 279 }, grown: 1.3, gap: 12, edge: 24 } as const;
const HAND = { side: 170, small: { w: 92, h: 128 }, strip: PHONE.tap, big: { w: 116, h: 162 }, grown: 1.3, gap: 6, edge: PHONE.edge } as const;
/** The sizes a card is drawn at on each form, for a game's own check that its words stand whole. */
export const TAKE_OUT_FACES = { desk: { small: DESK.small, big: DESK.big }, phone: { small: HAND.small, big: HAND.big } } as const;
/** A rarity's tag stands over its card's top edge: its room over the first row, which the deck's scroll would cut. */
const TAG_OVER = 15;
/** What stands under the picked card: what it means in two lines, the button, the gaps, and on the desk the way back. */
const HAND_REST = 2 * 18 + PHONE.tap + 3 * 6;
/** The same under a `wide` card, where what it means takes one line. */
const WIDE_REST = 18 + PHONE.tap + 2 * 6;
const DESK_REST = 2 * 21 + 2 * 48 + 3 * 16;
/** The room under a list's large card on the desk for what is said of it, whatever it is, so the card keeps its place: four lines. */
const LIST_SAYS = 4 * 21;
/** The same where a sign stands there and only a card that stays in says its why. */
const LIST_SIGN = 2 * 21;
/** What the desk's page takes of its box round the list: its edges, and over the list the ask with a line under it. */
const DESK_ROUND = { w: 2 * 32, h: 2 * 24, ask: 76 } as const;

/** What a press inside lands on: the ask, the deck, the column of the picked card, a control. Anywhere else is outside, and shuts the deck. */
const INSIDE = "[data-take-out-ask], [data-take-out-deck], [data-take-out-side], button";

/** A picked card on a phone whose page is `h` tall under its bar, for a game whose cards say much: its column's whole width, and its height as far as the page lets it. */
export const wideCard = (h: number): Size => ({ w: HAND.side, h: Math.min(Math.round((HAND.side * HAND.big.h) / HAND.big.w), h - 2 * HAND.edge - WIDE_REST) });

/** A card's size, or as large as `h` px let it be. */
const fitted = (big: Size, h: number): Size => (big.h <= h ? big : { w: Math.round((h * big.w) / big.h), h });

/** The deck in its places: each card alone, or with its copies as one pile (`stay`: those that stay in as well). */
function pilesOf(cards: readonly TakeOutCard[], stay = false): readonly (readonly TakeOutCard[])[] {
  const piles: TakeOutCard[][] = [];
  for (const c of cards) {
    const its = (c.key === null && !stay) || c.copy === undefined ? undefined : piles.find((p) => (p[0]!.key === null) === (c.key === null) && p[0]!.copy === c.copy);
    if (its === undefined) piles.push([c]);
    else its.push(c);
  }
  return piles;
}

export function TakeOut(props: {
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
  /**
   * For a game whose cards say much: on a phone the picked card takes its column's whole width (`wideCard`), so a short
   * page takes from its picture and not from its words. `words.gone` then stands on one line.
   */
  readonly wide?: boolean;
  /** The deck stands as a list whose cards are read in it. Absent: small faces, a pile of copies in strips. */
  readonly list?: TakeOutList;
  /**
   * Of a list: the card picked stays large when the pointer goes over others on its way to the button, a second press on it
   * takes it out as the button does, and Escape, the other button and a press beside it put it back before they shut the deck (CardList.tsx `useTaken`).
   */
  readonly twice?: boolean;
  /** The way back where it is a step of the game's own ("Go back", "That's everything"): its action's key, its word, and what it says. */
  readonly back?: { readonly key: ActionKey; readonly word: string; readonly tip: TipWords };
}) {
  const phone = useForm() === "phone";
  const box = useDesignBox();
  const at = phone ? HAND : DESK, says = props.signs === undefined ? LIST_SAYS : LIST_SIGN;
  const [picked, setPicked] = useState<number | null>(props.first ?? null);
  const [pointed, point] = useState<number | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const { onBack } = props;
  const shutBy = useRef(onBack);
  const store = useStore(), twice = props.twice === true, putBack = () => setPicked(null);
  usePutBack(twice && picked !== null, putBack);
  useLayoutEffect(() => void (shutBy.current = onBack));
  // One listener for as long as the deck is open. Regression (a shop's deck, chromium 1440x900, 2026-12-22): added
  // anew at each draw of a page that gives a new `onBack`, it was taken off in the middle of an Escape, by the draw the
  // page's own keys make (app/keys.ts), and the deck stayed open (gfx/input/take-out.spec.ts).
  useEffect(() => {
    const shut = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      shutBy.current();
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, []);
  // The press that opened the deck may be the first of two quick ones: the second picks no card and shuts nothing.
  useOpenedByPress();
  const outside = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target instanceof Element && e.target.closest(INSIDE) === null) (twice && picked !== null ? putBack : onBack)();
  };
  // Nor does the second of two that took a card, or shut the deck, press what of the page stood under it.
  const once = (e: MouseEvent) => {
    if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
  };
  const going = props.cards.find((c) => c.uid === picked && c.key !== null) ?? null;
  const take = (e: MouseEvent) => {
    once(e);
    props.onTaken?.(going!.uid);
    store.send({ kind: "act", key: going!.key! });
  };
  const tip = useTip(props.back?.tip ?? { title: "Back", line: "Nothing is taken out and nothing is paid." });
  const first = useTip({ title: props.words.take, line: "Pick a card first." });
  // A sign under the card is no line of words.
  const { gone } = props.words;
  const does = useTip({ title: props.words.take, line: typeof gone === "string" ? gone : "" });
  // In a list the one pointed at stands large, and the one picked again once the pointer has left it, or all the while (`twice`).
  const [one, other] = twice ? [picked, pointed] : [pointed, picked];
  const large = props.list === undefined ? going : (props.cards.find((c) => c.uid === one) ?? props.cards.find((c) => c.uid === other) ?? null);
  const draw = props.draw ?? ((c: TakeOutCard, at: TakeOutAt) => <Card face={c.face} w={at.w} h={at.h} zone={at.zone} selected={at.selected} pick tips={at.inSight === at.w} spine={at.inSight < at.w} inSight={at.inSight} kindWord={false} />);
  const inDeck = (c: TakeOutCard, inSight: number) => {
    const strip = inSight < at.small.w;
    const card = draw(c, { ...at.small, zone: props.zone, large: false, selected: picked === c.uid && !strip, inSight });
    if (c.key === null)
      return (
        <Stays key={c.uid} card={c}>
          {card}
        </Stays>
      );
    // A copy under the next is pressed on what shows of it, and picked, its mark goes round that and no further.
    return (
      <UiButton key={c.uid} control={TAKE_OUT.pick(c.uid)} label={`Pick ${c.face.title}`} selected={picked === c.uid} onClick={() => setPicked(c.uid)} attrs={{ [TAP_WHOLE]: "" }} style={strip ? { ...BARE, display: "block", flex: "none", width: inSight, textAlign: "left", ...(picked === c.uid ? { position: "relative", zIndex: 1, overflow: "hidden" } : {}) } : BARE}>
        {card}
      </UiButton>
    );
  };
  // The picked card is drawn at its size and then grown whole, its words with it, as far as its column and the page's
  // height let it. On a page a few hundred px tall it gives way to what stands under it instead.
  const room = box === null ? at.big.h : box.size.h - props.top - 2 * at.edge - (phone ? HAND_REST : DESK_REST) - (phone || props.list === undefined ? 0 : says - 2 * 21);
  const page = { w: (box?.size.w ?? 0) - DESK_ROUND.w, h: (box?.size.h ?? 0) - props.top - DESK_ROUND.h - DESK_ROUND.ask };
  const lay = props.list === undefined || phone ? null : listLay(page, props.list.sizes, 1);
  const tall = Math.min(at.big.h, room);
  const wide = phone && props.wide === true && box !== null;
  const big = lay !== null ? fitted(lay.large, room) : wide ? wideCard(box.size.h - props.top) : props.list !== undefined ? fitted({ w: at.side, h: Math.round(at.side * props.list.sizes.tall) }, room) : { w: Math.round((tall * at.big.w) / at.big.h), h: tall };
  const grown = wide || props.list !== undefined ? 1 : Math.max(1, Math.min(at.grown, room / (tall + TAG_OVER)));
  const listed = props.list === undefined ? null : pilesOf(props.cards, true);
  const row = (pile: readonly TakeOutCard[], tab: boolean) => {
    const c = pile[0]!, n = pile.length, selected = pile.some((x) => x.uid === picked);
    const drawn = tab ? props.list!.tab(c, { n, selected }) : draw(c, { ...lay!.card, n, zone: props.zone, large: false, selected, inSight: lay!.card.w });
    // One that stays in is pressed to be read, and says why beside the list.
    return (
      <UiButton key={c.uid} control={c.key === null ? `${TAKE_OUT.reads}${c.uid}` : TAKE_OUT.pick(c.uid)} label={`${c.key === null ? "Read" : "Pick"} ${c.face.title}. ${[c.face.text, c.key === null ? (c.why ?? "It stays in your deck.") : ""].join(" ").trim()}`} selected={selected} onClick={(e) => (twice && selected && going !== null ? take(e) : setPicked(c.uid))} attrs={{ [TAP_WHOLE]: "", ...(tab ? { "data-list-card": "" } : {}), ...(c.key === null ? { "data-stays-in": "" } : {}) }} style={{ ...BARE, ...(tab ? { display: "block", width: "100%", textAlign: "left" } : { display: "flex" }), ...(c.key === null ? { opacity: 0.6 } : {}) }}>
        {drawn}
      </UiButton>
    );
  };
  // On a phone what comes of the one picked stands in the ask's row, which is wide enough for a sentence.
  const comes = going?.says?.gone ?? "";
  const why = large !== null && large.key === null ? (large.why ?? "It stays in your deck.") : null;
  const stays = phone && why !== null ? why : phone && comes !== "" ? comes : props.words.stays !== undefined && props.cards.some((c) => c.key === null) ? props.words.stays : (props.words.under ?? null);
  const ask = (
    <div className="col" data-take-out-ask="" style={{ flex: phone ? "1 1 0" : "none", minWidth: 0, gap: phone ? 0 : 6, alignItems: phone ? "flex-start" : "center" }}>
      {props.signs?.ask ?? (
        <h2 className="display" style={{ margin: 0, fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1 }}>
          {props.words.ask}
        </h2>
      )}
      {stays !== null && <span style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: 1.25, opacity: 0.8 }}>{stays}</span>}
    </div>
  );
  const back = (
    <span onClickCapture={once} style={{ display: "inline-flex", flex: "none" }}>
      {props.back === undefined ? (
        <UiButton control={WAY_BACK} tip={tip} onClick={onBack} {...(phone ? { style: { minHeight: PHONE.tap, minWidth: 72 } } : {})}>
          Back
        </UiButton>
      ) : (
        <ActionButton actionKey={props.back.key} tip={tip} {...(phone ? { style: { minHeight: PHONE.tap, minWidth: 72 } } : {})}>
          {props.back.word}
        </ActionButton>
      )}
    </span>
  );
  return (
    <div data-region="take-out" role="dialog" aria-label={props.words.ask} className="row" onClick={outside} style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: props.top, zIndex: 3, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap", gap: phone ? 10 : 32, padding: phone ? PHONE.edge : "24px 32px", boxSizing: "border-box", background: `color-mix(in srgb, var(--back) ${phone ? 96 : 84}%, transparent)`, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", color: "var(--on-back)" }}>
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
        {listed !== null && lay !== null ? (
          <div data-take-out-deck="" style={{ display: "flex", minHeight: 0 }}>
            <CardList items={listed} keyOf={(p) => String(p[0]!.uid)} draw={(p) => row(p, false)} lay={lay} sizes={props.list!.sizes} tall={page.h} name="take-out-deck" point={(p) => point(p?.[0]!.uid ?? null)} rests attrs={{ "data-region": "take-out-deck" }} />
          </div>
        ) : listed !== null ? (
          <div data-take-out-deck="" className="col" style={{ flex: "0 1 auto", minHeight: 0, alignSelf: "stretch" }}>
            <div ref={list} data-region="take-out-deck" style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${props.list!.tabLeast}px, 1fr))`, gridAutoRows: "max-content", gap: 6, padding: "6px 2px 2px", overflowY: "auto", minHeight: 0 }}>
              {listed.map((p) => row(p, true))}
            </div>
            <ScrollMore list={list} name="take-out-deck" bare />
          </div>
        ) : (
        <div data-take-out-deck="" className="col" style={{ flex: "0 1 auto", minHeight: 0, alignItems: "center" }}>
          <div ref={list} data-region="take-out-deck" className="row" style={{ gap: at.gap, flexWrap: "wrap", justifyContent: "center", maxWidth: 8 * (at.small.w + at.gap), padding: `${TAG_OVER}px 4px 4px`, overflowY: "auto", overflowX: "hidden", minHeight: 0 }}>
            {pilesOf(props.cards).map((pile) => {
              const drawn = pile.map((c, i) => inDeck(c, i < pile.length - 1 ? at.strip : at.small.w));
              if (drawn.length === 1) return drawn;
              return (
                <span key={pile[0]!.uid} data-take-out-pile={pile.length} style={{ display: "flex", flex: "none" }}>
                  {drawn}
                </span>
              );
            })}
          </div>
          <ScrollMore list={list} name="take-out-deck" bare />
        </div>
        )}
      </div>
      <div className="col" data-take-out-side="" style={{ flex: `0 0 ${Math.max(at.side, big.w)}px`, alignItems: "center", justifyContent: "center", gap: phone ? 6 : 16, fontFamily: "var(--font-display)", letterSpacing: "var(--track-display)" }}>
        <span {...(large === null ? { "data-take-out-place": "", "aria-hidden": true } : { "data-take-out-large": "" })} style={{ display: "block", flex: "none", boxSizing: "border-box", width: big.w * grown, height: big.h * grown, ...(large === null ? PLACE : {}) }}>
          {large !== null && <span style={{ display: "block", width: big.w, height: big.h, transformOrigin: "0 0", transform: `scale(${grown})` }}>{draw(large, { ...big, zone: `${props.zone}-picked`, large: true, selected: false, inSight: big.w })}</span>}
        </span>
        {(large?.says === undefined || (!phone && large.says.gone !== "")) && (
          <span style={{ textAlign: "center", lineHeight: phone ? "18px" : 1.3, ...(props.list === undefined ? {} : { height: phone ? 2 * 18 : says }), ...(wide ? { whiteSpace: "nowrap" } : {}), ...(large === null || (phone && why !== null) ? { visibility: "hidden" } : {}) }}>
            {why ?? (props.signs !== undefined ? large !== null && props.signs.gone(large.uid) : (large?.says?.gone ?? props.words.gone))}
          </span>
        )}
        <span onClickCapture={once} style={{ display: "inline-flex", maxWidth: "100%" }}>
          <ActionButton actionKey={going?.key ?? null} {...(going === null ? { tip: first } : props.signs !== undefined ? { tip: does } : props.list !== undefined ? { tip: null } : {})} control={TAKE_OUT.take} onPressed={() => going !== null && props.onTaken?.(going.uid)} style={{ display: "inline-flex", alignItems: "center", gap: 10, textTransform: "none", whiteSpace: "nowrap", ...(phone ? { fontSize: "var(--fs-md)", padding: "0 14px", minHeight: PHONE.tap } : {}) }}>
            <span className="display">{going?.says?.take ?? props.words.take}</span>
            {going?.says === undefined ? props.price : going.says.price}
          </ActionButton>
        </span>
        {!phone && back}
      </div>
    </div>
  );
}

/** Where the picked card will stand: its outline and nothing in it, so no part of the column moves as one is picked. */
const PLACE = { border: "2px dashed color-mix(in srgb, var(--on-back) 34%, transparent)", borderRadius: 12 } as const;

const BARE = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;

/** A card that stays in the deck: dim, no control, and why when it is pointed at or tapped. */
function Stays(props: { readonly card: TakeOutCard; readonly children: ReactNode }) {
  const { face, why } = props.card;
  const tip = useTip({ title: face.title, line: why ?? "It stays in your deck." }, { page: cardPage(face), acts: false });
  return (
    <span {...tip} data-stays-in="" style={{ display: "inline-flex", opacity: 0.4 }}>
      {props.children}
    </span>
  );
}
