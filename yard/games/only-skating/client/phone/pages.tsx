// The pages between fights on a phone held on its side (T7 r5, unit phone, 2026-12-20; LN4011 to LN4014; shape.tsx
// `PagesBetween`): the run's map, the reward (the opening stash among them), a Rest, the Shop, the fix, the ending, and the
// deck and map drawers. Each draws the desk page's controls (views.tsx), one for every legal action, laid out for a box
// 712 by 300 to 932 by 430 at scale 1: the kerb (kerb-bar.tsx) along the foot with the coin on it, the page's own
// part over it in a column that scrolls down where it holds more than the box shows (the shell's ScrollMore says so),
// nothing past the box and nothing that scrolls sideways, every pressed thing a tap's size or more, words at the phone's
// floors. Wherever the dark gods' offer stands (shape.tsx `offerOf`), it takes a column of its own at the page's right,
// which scrolls down by itself, so the offer is in sight beside what the page offers, never under its fold. An offered
// or chosen card shows its upgrades in its explanation held by a finger (the shell's, index.tsx `upgradesOf`; LN528).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { cardLabel, relicsOffered } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Size, ViewProps } from "../../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { useLargest } from "../../../../packages/shell/src/ui/largest.ts";
import { ScrollMore } from "../../../../packages/shell/src/ui/ScrollMore.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { TIP_AMONG, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import type { Reads } from "../grid.tsx";
import { ON_PHONE, ZineMap, lastDoor, layerOf, readsOf, stopsOpen, zineGeometry } from "../grid.tsx";
import { offTo } from "../ways.ts";
import { EndingPage } from "../end.tsx";
import { Offer, blessingCloser, deckTricks } from "../offer.tsx";
import { FixNotes, OfferNotes, offerNotes, PartNote } from "../pops.tsx";
import { PAGE_CARD, cardMost, pickSize } from "../page-card.ts";
import type { Even } from "../pick.tsx";
import { OverEdge, PageCard } from "../pick.tsx";
import type { PagesBetween, Shape, SkateObs } from "../shape.tsx";
import { ZONE, offerOf, pageObs, readHub } from "../shape.tsx";
import { faceOf } from "../table.tsx";
import { FightWon, OFFERED, PlaceBehind, WORD, WallBoard, WalkTail, WheelsAtTheCart, WorkAsked, atPump, fixCloser, fixList, isWork } from "../views.tsx";
import { DeckDrawer, DiscardDrawer, DrawDrawer } from "../card-drawers.tsx";
import { CardList, LISTED, ListFace } from "../card-list.tsx";
import { FixedSign } from "../cart.tsx";
import { Deed } from "../cost.tsx";
import { BARE, LookAt, WithCloser } from "../closer.tsx";
import type { ShelfCard } from "../shop.tsx";
import { CardFit, fitsOf } from "../fit.tsx";
import { QuitsHead } from "../quits.tsx";
import type { Raised } from "../raise.tsx";
import { OfferedInAir, Raise, TakeIt, useOfferedInAir, useRaised } from "../raise.tsx";
import { BOLTED, Bolted } from "../bolted.tsx";
import { FirstParts } from "../sellers.tsx";
import { ThingPicture } from "../placed.tsx";
import type { RestThing } from "../rest.tsx";
import { DropIn, RestPlace, restClose, restThings, useKept } from "../rest.tsx";
import { StashPlace } from "../stash.tsx";
import { TurnedUp } from "../trace.tsx";
import type { Owned } from "../her-board.tsx";
import { BOARD_HIGH } from "../her-board.tsx";
import { WHEELS_BROAD } from "../wheels-stands.tsx";
import { PartsForSale, Price, ShopWithDeck, Sold, TakeOutTile, shelfName, shopOf } from "../shop.tsx";
import { kerbH } from "../kerb.tsx";
import { KerbBar } from "../kerb-bar.tsx";
import { MapOver, mapRoom } from "../map-over.tsx";
import { cornerSizes, underCorner } from "../margins.ts";
import { CardBarred } from "../barred.tsx";
import { unit, unitOf } from "../unit.ts";
import { Wall } from "../wall.tsx";
import { OnPaper, OnTail, OverTail, Tail, tailH, tailW } from "../way-on.tsx";
import { WRITTEN } from "../paper-map.tsx";
import { SmallCard } from "./card.tsx";

type Props = ViewProps<Shape>;

/** A card offered on a phone at most (the desk's 152 by 212), and the least it is drawn: a deck laid out to scroll. */
const CARD = PAGE_CARD;
const SMALL = { w: 92, h: 128 } as const;
/** The share of the page's width the gods' offer takes where it stands, and the least it is drawn. */
const OFFER_SHARE = 0.4;
const OFFER_LEAST = 280;
/** Where a page's own part begins: under the signs at its top. */
const topOf = (props: Pick<Props, "box">): number => underCorner(props.box.size.w, true);
/** The room between the signs and the kerb, inside the page's edge. */
const roomOf = (props: Props): Size => ({ w: props.box.size.w - 2 * PHONE.edge, h: props.box.size.h - kerbH(props.box) - topOf(props) - PHONE.edge });

/** Whether a legal action is one of the gods' offer's acts, which the offer's column draws. */
const isOffer = (l: Legal<Shape>): boolean => readHub(l.key as string) !== null;

/** Whether the gods' offer stands on the page. */
const offerStands = (o: SkateObs | null): boolean => o !== null && offerOf(o).length > 0;

/** The width of the gods' offer's column on a page where it stands. */
const offerW = (props: Props): number => Math.round(Math.max(OFFER_LEAST, props.box.size.w * OFFER_SHARE));

/**
 * A page of the run on a phone: the bar, and under it the page's own part in a column that scrolls down where it holds
 * more than the box shows, with the gods' offer in a column of its own at its right while it stands.
 */
function Page(props: Props & { readonly region: string; /** Its part is the whole page, under the signs too. */ readonly whole?: true; /** It holds cards to read down to its foot: they end before the tail. */ readonly clear?: true; /** What finds its pieces, each in sight whole or not at all wherever it rests (`ScrollMore`). */ readonly pieces?: string; readonly children: ReactNode; readonly align?: CSSProperties["justifyContent"]; readonly behind?: ReactNode; /** Its way on, on the kerb. */ readonly way?: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const o = pageObs(props.model);
  const offer = offerStands(o);
  const side = offer ? offerW(props) : 0;
  // A list that rests at whole pieces leaves nothing of what is over them in sight: that it goes up is said there (2026-12-25, a shop by thumb).
  const [down, setDown] = useState(false);
  return (
    <>
      {props.behind}
      <div className="col" style={{ position: "absolute", left: 0, top: props.whole === true ? 0 : topOf(props), width: props.box.size.w - side, bottom: kerbH(props.box), gap: 0 }}>
        <div ref={list} data-region={props.region} onScroll={(e) => setDown(e.currentTarget.scrollTop > 4)} className="col" style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", alignItems: "center", justifyContent: props.align ?? "safe center", gap: PHONE.gap, padding: props.whole === true ? 0 : `0 ${props.clear === true ? tailW(props.box) : PHONE.edge}px ${PHONE.edge}px ${PHONE.edge}px`, boxSizing: "border-box" }}>
          {props.children}
        </div>
        <ScrollMore list={list} name={props.region} {...(props.pieces === undefined ? {} : { pieces: props.pieces })} />
        {props.pieces !== undefined && down && <PageGoesOn side="up" over />}
      </div>
      {props.way}
      {offer && o !== null && <OfferColumn {...props} o={o} w={side} />}
    </>
  );
}

/** The gods' offer in its column at the page's right (offer.tsx `Offer`): the blessings over one another, and the way past them on the tail under them. */
function OfferColumn(props: Props & { readonly o: SkateObs; readonly w: number }) {
  const list = useRef<HTMLDivElement>(null);
  useLargest(list, true);
  const o = props.o, k = unitOf(props.box);
  const offer = { offer: offerOf(o), gods: o.gods, act: o.run.act, deck: deckTricks(o), held: o.held };
  const column = (look: (key: string) => void) => (
    <div className="col" style={{ position: "absolute", right: 0, top: topOf(props), width: props.w, bottom: tailH(props.box), gap: 0 }}>
      <div ref={list} data-region="offer-column" style={{ position: "relative", flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", padding: `0 ${PHONE.edge}px 2px` }}>
        <Offer {...offer} k={k} w={(props.w - 2 * PHONE.edge) / k} onLook={look} />
      </div>
      <ScrollMore list={list} name="offer-column" />
    </div>
  );
  return <WithCloser room={props.box.size} zone="offer" find={(key) => blessingCloser(offer, key)} page={(look) => <>{column(look)}<WalkTail offer={offer.offer} /></>} />;
}

/** The same, on the tail or on a strip of paper over it. */
function ActionName(props: { readonly k: ActionKey; readonly t: string; readonly onTail: boolean }) {
  const name = useStore().nameOf(props.k), word = WORD[props.t] ?? name.charAt(0).toUpperCase() + name.slice(1);
  return props.onTail ? <OnTail word={word} attrs={{ "data-action-label": props.k }} /> : <OnPaper><span data-action-label={props.k}>{word}</span></OnPaper>;
}

/** Every legal action the page draws no other control for, each with its plain word, on the tail over the kerb's right end. */
function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  const shown = props.legal.filter((l) => !isOffer(l) && props.except?.(l) !== true);
  const [on, ...more] = shown, way = (l: Legal<Shape>, onTail: boolean) => <ActionButton key={l.key} actionKey={l.key} moveOn={props.moveOn?.(l)}><ActionName k={l.key} t={l.action.t} onTail={onTail} /></ActionButton>;
  if (on === undefined) return null;
  return (
    <>
      <Tail>{way(on, true)}</Tail>
      {more.length > 0 && <OverTail>{more.map((l) => way(l, false))}</OverTail>}
    </>
  );
}

/** A card offered or chosen, as it is drawn at `size`. */
function OfferedFace(props: { readonly face: ReturnType<typeof faceOf>; readonly size: { readonly w: number; readonly h: number }; readonly zone: string; readonly even?: Even | undefined }) {
  const { face, size, zone } = props;
  if (size === LISTED.phone) return <ListFace face={face} zone={zone} at={LISTED.phone} />;
  if (size.w < CARD.w) return <CardBarred face={face} w={size.w} small><SmallCard face={face} w={size.w} h={size.h} zone={zone} tips kindWord={false} /></CardBarred>;
  return <PageCard face={face} size={size} zone={zone} {...(props.even === undefined ? {} : { even: props.even })} />;
}

/** A card offered or chosen: the button that takes it, its face inside, its upgrades in its explanation held by a finger (LN528). */
function OfferedCard(props: { readonly face: CardFaceView; /** What she holds, where it is on offer. */ readonly held?: SkateObs["held"] | undefined; readonly k: ActionKey | null; readonly uid: number; readonly zone: string; readonly size: { readonly w: number; readonly h: number }; readonly take: string; readonly price?: number | undefined; readonly full?: number | undefined; readonly fixed?: boolean | undefined; readonly sold?: boolean | undefined; /** The name it is looked at closer by, where taking it costs something (closer.tsx). */ readonly at?: string | undefined; readonly onLook?: ((name: string) => void) | undefined; /** Taken for nothing: its first tap raises it (raise.tsx). */ readonly raised?: Raised | undefined; /** How it hangs among the others then. */ readonly even?: Even | undefined; readonly all?: boolean | undefined; /** Her board is on the page: it can be dragged there. */ readonly onto?: boolean | undefined; }) {
  const line = props.k === null && props.price !== undefined ? `You need ${props.price} coin.` : props.take;
  const tip = useTip({ title: cardLabel(props.face), line });
  const listed = props.size === LISTED.phone, count = props.held === undefined ? null : <CardFit phone corner={listed} face={props.face} held={props.held} />;
  const fits = listed && count !== null ? <OverEdge h={props.size.h} cost={props.face.cost}>{count}</OverEdge> : count;
  const face = <><OfferedFace face={faceOf(props.face, props.uid)} size={props.size} zone={props.zone} even={props.even} />{fits}</>;
  if (props.raised !== undefined)
    return (
      <Raise k={props.k} raised={props.raised} {...(props.all === true ? { all: true } : {})} {...(props.onto === true ? { onto: { uid: props.uid } } : {})} name={cardLabel(props.face)} line={line}>
        {face}
      </Raise>
    );
  // A card bought leaves its place empty (T7 r5 p1, first-timer 5), as on the desk.
  if (props.sold === true)
    return (
      <span className="col" style={{ alignItems: "center", gap: 2, flex: "none" }}>
        <Sold style={{ width: props.size.w, height: props.size.h }} />
      </span>
    );
  return (
    <span className="col" {...(props.price !== undefined && props.k === null ? { "data-dear": "" } : {})} style={{ position: "relative", alignItems: "center", gap: 2, flex: "none" }}>
      {props.at !== undefined && props.onLook !== undefined ? (
        <LookAt at={props.at} label={cardLabel(props.face)} tip={{ title: cardLabel(props.face), line }} onLook={props.onLook} style={BARE}>
          {face}
        </LookAt>
      ) : (
        <ActionButton actionKey={props.k} tip={tip} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
          {face}
        </ActionButton>
      )}
      {props.price !== undefined && (
        <Deed h={24} attrs={{ "data-price-tag": "" }} style={PRICE_TAG}>
          {props.fixed === true && <FixedSign px={16} />}
          <Price n={props.price} on={props.k} full={props.full} f={19} />
        </Deed>
      )}
    </span>
  );
}

/**
 * What a card for sale costs, on the corner of its picture: whoever sees the card sees it. A tap on it is the card's.
 * Regression (played by thumb at 844 by 390, 2026-12-24): it stood under a card as high as the screen's half, so the first
 * row's cards were read on one screen and their prices on the next.
 */
const PRICE_TAG: CSSProperties = { position: "absolute", left: -5, top: 6, pointerEvents: "none", zIndex: 1 };

/** How far askew each hangs, in degrees. */
const LEANS = [-0.5, 0.35, 0.6] as const;

/** The letters of the longest rule of some cards. */
const longest = (faces: readonly CardFaceView[]): number => Math.max(0, ...faces.map((f) => f.text.length));

/** A row of offered cards that wraps where the page scrolls. At a list's size each has its words whole (card-list.tsx). */
function Offered(props: { readonly held?: SkateObs["held"] | undefined; readonly onLook?: (name: string) => void; readonly raised?: Raised; /** One takes them all. */ readonly all?: boolean; /** Each can be dragged to her board. */ readonly onto?: boolean; readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number; readonly price?: number; readonly full?: number; readonly fixed?: boolean; readonly sold?: boolean; readonly at?: string }[]; readonly wide?: boolean; readonly gap?: number; readonly zone: string; readonly size: { readonly w: number; readonly h: number }; readonly take: string }) {
  // All that hang to be chosen from are of one height, and their pictures have what the longest of their rules leaves.
  const letters = longest(props.cards.map((c) => c.face)), even = (i: number): Even | undefined => (props.raised === undefined ? undefined : { lean: LEANS[i % LEANS.length]!, letters });
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: props.gap ?? PHONE.gap, flexShrink: 0, ...(props.raised === undefined ? {} : { paddingTop: LIFTED }), ...(props.wide === false ? {} : { width: "100%" }) }}>
      {props.cards.map((c, i) => (
        <OfferedCard key={c.uid} face={c.face} k={c.key} uid={c.uid} zone={props.zone} size={props.size} take={props.take} price={c.price} full={c.full} fixed={c.fixed} sold={c.sold} at={c.at} onLook={props.onLook} raised={props.raised} held={props.held} even={even(i)} all={props.all} onto={props.onto} />
      ))}
    </div>
  );
}

/** The wall after a won fight, as the desk has it (views.tsx `WALL`): a sticker at its widest and at its least height, the room between two, her board at its widest and its least, and how high parts hang with their words; and how far the one chosen is lifted (sheet.ts). */
const LIFTED = 7, WALLED = { card: 200, least: 184, between: 36, board: 500, smallest: 320, parts: 236, beside: 96 } as const;

/** How wide her board lies under what is offered, where that leaves it `high`; 0 where it would be too small to read. */
function boardIn(wide: number, high: number): number {
  const w = Math.min(WALLED.board, wide, Math.floor(high / BOARD_HIGH));
  return w < WALLED.smallest ? 0 : w;
}

/** The room a page's own column has: the box less the bar, its edges, and the offer's column where it stands. */
function columnRoom(props: Props): { readonly w: number; readonly h: number } {
  const r = roomOf(props);
  return offerStands(pageObs(props.model)) ? { w: r.w - offerW(props), h: r.h } : r;
}

// ---- the run on the zine's page ---------------------------------------------------------------------------------------------

/**
 * The size the act's page is drawn at on a phone: its room's, whole, where every stop has a tap to itself there and a ring
 * that shows who stands in it (grid.tsx `ON_PHONE`); else the least at which each has, first as tall as that asks, then as
 * wide, in a box that scrolls: the smaller the page, the more of the ways on are seen together. An act's page needs about
 * 290 px of height, and a phone's room over the kerb is 230 to 360. (Played by thumb at 844 by 390, 2026-12-24: the top row was cut there and the
 * undercity lay under the edge, on a page that was 80 px too tall.) It lies on its side wherever there is room for that, beside
 * the gods' offer as without it: one knows it so. Regression (played by thumb, 2026-12-24): beside an offer it stood upright, cut
 * above and below, and one had to look for the place one was at.
 */
export function zineSize(map: MapFacts, room: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  const w0 = Math.round(room.w);
  const h0 = Math.round(room.h);
  const ok = (w: number, h: number): boolean => {
    const g = zineGeometry(map, w, h, game, true);
    return g.stop >= ON_PHONE.least && g.press >= PHONE.tap;
  };
  /** As high as it may be drawn at `w` and still lie on its side. */
  const most = (w: number): number => Math.max(h0, Math.min(ZINE_MOST.h, h0 > w0 ? ZINE_MOST.h : w));
  for (let h = h0; h <= most(w0); h += 8) if (ok(w0, h)) return { w: w0, h };
  for (let w = w0 + 40; w <= Math.max(w0, ZINE_MOST.w); w += 40) for (let h = h0; h <= most(w); h += 20) if (ok(w, h)) return { w, h };
  return { w: Math.max(w0, ZINE_MOST.w), h: Math.max(h0, ZINE_MOST.h) };
}
/** The most the act's page is drawn at on a phone, in its box that scrolls. */
const ZINE_MOST = { w: 1400, h: 640 } as const;

/**
 * Where a page of `size` is scrolled to in a `box` smaller than it: the middle of the ways `open` and of where she stands,
 * so they're in sight together (T7 r6, looker-screen 1: brought to the first way open alone, three of four ways open and
 * her stop were out of the box at 750 by 340). She and every way on stand there whole, clear of an edge the page goes on
 * past (beside an offer the page opened with her head cut off; played by thumb, 2026-12-24). Where the box can't hold them
 * all the ways come before her: each whole with whoever stands there, or else their rings, or else the highest of them. Of
 * the places that do so it is the nearest at which the box's edges go through the fewest marks (the lead's look at 932 by
 * 430, 2026-12-24: the page opened with five of them cut through).
 */
function zineScroll(map: MapFacts, open: readonly string[], size: { readonly w: number; readonly h: number }, box: { readonly w: number; readonly h: number }): { readonly x: number; readonly y: number } {
  const g = zineGeometry(map, size.w, size.h, game, true);
  const spots = (ids: readonly string[]) => ids.map((id) => g.at(id));
  const span = (ps: readonly { readonly y: number }[]) => Math.max(...ps.map((p) => p.y)) - Math.min(...ps.map((p) => p.y)) + g.stop * 1.2;
  const all = [...open, ...(map.at == null ? [] : [map.at])];
  const ps = spots(open.length > 0 && span(spots(all)) > box.h ? open : all);
  if (ps.length === 0) return { x: 0, y: 0 };
  const mid = (of: "x" | "y"): number => (Math.min(...ps.map((p) => p[of])) + Math.max(...ps.map((p) => p[of]))) / 2;
  const r = g.stop / 2, most = Math.max(0, size.h - box.h);
  const within = (y: number): number => Math.max(0, Math.min(most, y));
  const marks = spots(map.stops.map((s) => s.id)), ringed = (of: (s: MapFacts["stops"][number]) => boolean) => map.stops.filter(of).map((s) => ({ y: g.at(s.id).y, half: g.sizeOf(s, true) / 2 }));
  const ways = ringed((s) => open.includes(s.id)), hers = ringed((s) => s.id === map.at || open.includes(s.id));
  /** From where to where the page may be scrolled for the rings of `rings` to be in the box, `clear` of its edges with whoever stands there too. */
  const holds = (rings: typeof ways, clear: boolean) => ({
    low: within(Math.max(0, ...rings.map((w) => w.y + w.half + (clear ? GOES_ON : 0) - box.h))),
    high: within(Math.min(most, ...rings.map((w) => w.y - (clear ? g.figure.tall + GOES_ON : w.half)))),
  });
  const { low, high } = [holds(hers, true), holds(ways, true)].find((x) => x.low <= x.high) ?? holds(ways, false);
  /** How many marks an edge of the box goes through, more than a hair of their rim, with the page scrolled to `y`: none at an end of the page. */
  const cuts = (y: number): number => marks.filter((p) => [...(y > 0 ? [y] : []), ...(y < most ? [y + box.h] : [])].some((edge) => Math.abs(p.y - edge) < r - 2)).length;
  const want = Math.max(Math.min(low, high), Math.min(high, mid("y") - box.h / 2));
  // The place nearest to that at which the fewest are cut.
  const least = Array.from({ length: Math.max(0, Math.floor(high) - Math.ceil(low) + 1) }, (_, i) => Math.ceil(low) + i).concat(want).reduce((a, b) => (cuts(b) - cuts(a) || Math.abs(b - want) - Math.abs(a - want)) < 0 ? b : a);
  return { x: Math.max(0, Math.min(size.w - box.w, mid("x") - box.w / 2)), y: least };
}

/**
 * The act's page in a box of `room` that scrolls both ways where the page is larger (zineSize), brought on its first
 * draw to the stops open now (else where she stands), so the ways on are in sight.
 */
function ZineBox(props: { readonly looked?: boolean; readonly fell?: boolean; readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly room: { readonly w: number; readonly h: number }; readonly reads: Reads; readonly act: number; readonly bound?: string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const { map, room } = props;
  const size = zineSize(map, room);
  const open = props.looked === true ? (map.next ?? []) : Object.keys(props.open);
  const focus = [...open, ...(map.at === null || map.at === undefined ? [] : [map.at])];
  const focusKey = focus.join(" ");
  const [more, setMore] = useState<readonly Side[]>([]);
  const read = (el: HTMLElement): void => {
    const now = sidesMore(el);
    setMore((was) => (was.join() === now.join() ? was : now));
  };
  // The box is brought to its focus only when the focus or the sizes change, never on a draw for anything else: the map
  // is a new object each draw, and with it in the effect's keys a finger's scroll was put back whenever the page drew.
  const placed = useRef("");
  const at = `${focusKey}|${size.w}|${size.h}|${room.w}|${room.h}`;
  useEffect(() => {
    const el = ref.current;
    if (el === null) return;
    if (placed.current !== at && focus.length > 0) {
      placed.current = at;
      const to = zineScroll(map, open, size, { w: room.w, h: el.clientHeight });
      el.scrollLeft = to.x;
      el.scrollTop = to.y;
    }
    read(el);
  });
  return (
    <div style={{ position: "relative", width: room.w, height: room.h, flex: "none" }}>
      <div ref={ref} data-region="map-scroll" onScroll={(e) => read(e.currentTarget)} style={{ width: room.w, height: room.h, overflow: "auto", overscrollBehavior: "contain" }}>
        {/* What stands at the road's end may be broader than the page has left there: it is cut at the page's edge, and the box holds no more than the page. */}
        <div style={{ width: size.w, height: size.h, overflow: "clip" }}>
          <ZineMap map={map} open={props.open} w={size.w} h={size.h} act={props.act} reads={props.reads} bound={props.bound ?? null} looked={props.looked === true} fell={props.fell === true} />
        </div>
      </div>
      {more.map((side) => (
        <PageGoesOn key={side} side={side} />
      ))}
    </div>
  );
}

type Side = "up" | "down" | "left" | "right";
/** The sides a box that scrolls holds more at. */
const sidesMore = (el: Pick<HTMLElement, "scrollLeft" | "scrollTop" | "scrollWidth" | "scrollHeight" | "clientWidth" | "clientHeight">): readonly Side[] => [
  ...(el.scrollTop > 4 ? (["up"] as const) : []),
  ...(el.scrollTop + el.clientHeight < el.scrollHeight - 4 ? (["down"] as const) : []),
  ...(el.scrollLeft > 4 ? (["left"] as const) : []),
  ...(el.scrollLeft + el.clientWidth < el.scrollWidth - 4 ? (["right"] as const) : []),
];

/** How deep the page goes into the dark at an edge it goes on past, and the way each chevron points. */
const GOES_ON = 30;
const POINTS: Readonly<Record<Side, number>> = { down: 0, left: 90, up: 180, right: 270 };

/**
 * An edge of the map's box that the page goes on past: it goes into the dark there, under a chevron. A picture, never
 * pressed: the page is swiped. Regression (played by thumb, 2026-12-24): the box said that it held more below and to the
 * right, by a strip that took 48 of its 330 px, and nothing of what was cut above it. `over`: in the free row over a list,
 * with no dark under it, since what stands at the list's top is whole.
 */
function PageGoesOn(props: { readonly side: Side; readonly over?: true }) {
  const { side, over } = props, flat = side === "up" || side === "down", at = { up: "top", down: "bottom", left: "left", right: "right" }[side];
  return (
    <div data-goes-on={side} aria-hidden="true" style={{ position: "absolute", ...(flat ? { left: 0, right: 0, height: GOES_ON } : { top: 0, bottom: 0, width: GOES_ON }), [at]: over ? -GOES_ON : 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", ...(over ? {} : { background: `linear-gradient(to ${at}, transparent, var(--ink) 85%)` }) }}>
      <svg width={26} height={16} viewBox="0 0 26 16" aria-hidden="true" style={{ rotate: `${POINTS[side]}deg`, flex: "none" }}>
        <path d="M3 3l10 9 10-9" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** The act's page, its stops open now the ways on, in the page's column. */
function PhoneRun(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const map = layerOf(m).map;
  const r = { w: props.box.size.w - (offerStands(o) ? offerW(props) : 0), h: mapRoom(props.box).h };
  return (
    <Page {...props} region="run" whole>
      {o !== null && map !== undefined && (
        <div style={{ position: "relative" }}>
          <ZineBox map={map} open={stopsOpen(m.legal)} room={r} act={o.run.act} reads={readsOf(o, m.came)} bound={offTo(m.shown, m.obs)} />
          <div style={{ position: "absolute", left: 14, top: 7, ...WRITTEN }}>
            <PartNote part="bolt_cutters" relics={o.run.relics} phone />
          </div>
        </div>
      )}
    </Page>
  );
}

/** The act's page over any page of the run (map-over.tsx). */
function PhoneMapDrawer(props: Props) {
  return <MapOver {...props}>{(map) => <ZineBox {...map} />}</MapOver>;
}

// ---- a Rest: rest, or fix a card --------------------------------------------------------------------------------------------

/** One of the pump room's things: its picture, its word and what it gives, side by side in a plate no taller than the floor. */
function OnTheFloor(props: { readonly thing: RestThing; readonly onLook: (key: string) => void }) {
  const { k, name, art, word, gives, tip: said, once } = props.thing;
  const tip = useTip(said);
  const style: CSSProperties = { height: FLOOR_H, padding: `0 ${PHONE.gap * 2}px 0 ${PHONE.gap}px`, gap: PHONE.gap, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", textTransform: "none", background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke) solid var(--game-iron-edge)" };
  const inner = (
    <>
      <ThingPicture art={art} px={FLOOR_H - 8} />
      <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
        {word} {gives}
      </span>
    </>
  );
  return once ? (
    <LookAt at={k} label={`${word}. ${said.line}`} tip={said} onLook={props.onLook} style={style}>
      {inner}
    </LookAt>
  ) : (
    <ActionButton actionKey={k} tip={tip} moveOn={name} control={`rest-${name}`} style={style}>
      {inner}
    </ActionButton>
  );
}

/** The pump room's floor on a phone, under everybody's feet: the choices there are this tall, so that nobody in the picture is behind them. */
const FLOOR_H = 56;

/** A Rest (rest.tsx), beside the gods' offer where it stands; at the pump room, whose picture has people in it, its things stand along the floor. */
function PhoneRest(props: Props) {
  const m = props.model;
  const o = pageObs(m), offered = offerStands(o), beside = useKept(offered ? offerW(props) : 0);
  if (o === null) return null;
  const { w, h } = props.box.size;
  const things = restThings(o, m.legal);
  const note = <PartNote part="all_nighter" relics={o.run.relics} phone />;
  if (atPump(o))
    return (
      <WithCloser
        room={props.box.size}
        zone="rest"
        find={(key) => restClose(things, key, 130)}
        page={(look) => (
          <Page {...props} region="rest" align="flex-end" behind={<PlaceBehind o={o} w={w} h={h - kerbH(props.box)} region="rest" />} way={<DropIn box={props.box} o={o} door={lastDoor(m)} />}>
            {note}
            <div className="row" style={{ gap: PHONE.gap * 2, justifyContent: "center", flexWrap: "nowrap", flexShrink: 0 }}>
              {things.map((t) => (
                <OnTheFloor key={t.k} thing={t} onLook={look} />
              ))}
            </div>
          </Page>
        )}
      />
    );
  return (
    <>
      <RestPlace things={things} pump={false} room={props.box.size} foot={kerbH(props.box)} health={{ hp: o.run.hp, max: o.run.maxHp }} column={{ x: 0, w: w - beside }}>
        <TurnedUp o={o} w={w} h={h - kerbH(props.box)} side="left" foot={0} />
        <div style={{ position: "absolute", left: PHONE.edge, top: 4 }}>{note}</div>
      </RestPlace>
      {offered && <OfferColumn {...props} o={o} w={beside} />}
    </>
  );
}

// ---- after a fight: the reward, and the opening stash -------------------------------------------------------------------------

/** How broad the slip of a part offered by itself is. */
const ALONE = 300;
function PhoneReward(props: Props) {
  const m = props.model, raised = useRaised(), air = useOfferedInAir();
  const o = pageObs(m);
  const legal = m.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice === null ? [] : relicsOffered(choice);
  const fit = o === null || relics.length === 0 ? null : fitsOf(o);
  if (o?.screen.view === "reward" && o.screen.opening === true && relics.length > 0)
    return <FirstParts o={o} parts={relics} legal={legal} room={props.box.size} foot={kerbH(props.box)} />;
  const r = columnRoom(props);
  // Every reward page a fight pays (a hard fight's part, then its card), with the cut a debt left unpaid took (T7 r5 p1).
  const won = m.won != null, n = choice?.choice === "card" ? choice.options.length : 0;
  const noted = o !== null && choice?.choice === "card" ? offerNotes(o.run, choice) : 0;
  const notes = noted === 0 ? 0 : 28 + PHONE.gap, least = (n > 0 ? WALLED.least + LIFTED : WALLED.parts) + PHONE.gap, clear = r.w - 2 * (tailW(props.box) - PHONE.edge);
  // The coin stands beside her board where there is room. Else it is said with who is down on the wall beside the page's signs,
  // where nothing is offered: all of that is then in sight at once. Regression (played by thumb at 844 by 390, 2026-12-24): in
  // a row over it, it pushed a boss's three parts and three cards out under the page's foot.
  const beside = won && m.beaten == null && m.place == null && r.w - boardIn(clear, r.h - notes - least) >= 2 * WALLED.beside && boardIn(clear, r.h - notes - least) > 0;
  const board = boardIn(clear, r.h - notes - least), high = r.h - notes - (n > 0 ? LIFTED : 0) - (board === 0 ? 0 : Math.round(board * BOARD_HIGH) + PHONE.gap);
  // With no room for her board what is offered hangs down to the kerb, so it ends before the tail.
  const low = board === 0, room = low ? r.w + PHONE.edge - tailW(props.box) : r.w;
  const across = n === 0 ? 0 : Math.min(WALLED.card, Math.floor((room - (n - 1) * PHONE.gap) / n)), tall = Math.min(high, Math.round((across * CARD.h) / CARD.w));
  const size = tall < SMALL.h || across < SMALL.w ? SMALL : { w: across, h: tall }, between = Math.min(WALLED.between, Math.floor((room - n * size.w) / Math.max(1, n - 1)));
  const coin = won && <FightWon coin={m.won!} boss={m.beaten ?? null} paid={m.place ?? null} phone {...(beside ? { at: { right: `calc(100% + ${2 * PHONE.gap}px)`, top: "50%", translate: "0 -50%" } } : {})} />;
  // All that hang there end before the tail. One alone has a broader slip, whose words take fewer lines.
  const k = unitOf(props.box), slip = relics.length === 1 ? ALONE : BOLTED.phone.slip, partW = Math.min((slip + PHONE.gap) * k, (low ? room : clear) / Math.max(1, relics.length));
  const all = choice?.choice === "card" && choice.all === true;
  const ways = <TakeIt raised={raised} all={all}><Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} /></TakeIt>;
  const laid = choice?.choice !== "card" ? null : air !== null ? (air.over ? (choice.options[air.uid - OFFERED] ?? null) : null) : (choice.options.find((f) => raised.up !== null && take(f.card) === raised.up) ?? null);
  if (choice?.choice === "thing")
    return <StashPlace things={choice.options} held={o!.held} legal={legal} room={props.box.size} foot={kerbH(props.box)} way={<Actions legal={legal} except={(l) => l.action.t === "takeThing"} moveOn={(l) => (l.action.t === "leaveRelic" ? "leave" : undefined)} />} />;
  return (
    <>
      <Page {...props} region="reward" {...(low ? { clear: true as const } : {})} way={ways} behind={<><Wall w={props.box.size.w} h={props.box.size.h - kerbH(props.box)} />{coin && !beside && <div style={{ position: "absolute", left: PHONE.edge, top: 0, width: cornerSizes(props.box.size.w, true).x - PHONE.edge, height: topOf(props), display: "flex", alignItems: "center", justifyContent: "center" }}>{coin}</div>}</>}>
        {choice?.choice === "card" && o !== null && <OfferNotes run={o.run} choice={choice} phone />}
        {choice?.choice === "card" && <Offered zone={ZONE.reward} held={o?.held} size={size} gap={between} raised={raised} all={all} onto={board > 0} take={choice.own === true ? "You keep one. The others go." : all ? "All of them go into your deck." : "One of them goes into your deck."} cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: OFFERED + i }))} />}
        {relics.length > 0 && (
          <div className="row" style={{ alignItems: "center", justifyContent: "center", gap: PHONE.gap, flexShrink: 0, maxWidth: "100%", ...unit(k) }}>
            {relics.length === 1 && <QuitsHead relic={relics[0]!.relic} tall={Math.round(r.h * 0.34)} phone />}
            <div style={{ position: "relative", flex: "none", width: relics.length * partW, height: BOLTED.phone.high * k, paddingTop: LIFTED }}>
              <Bolted parts={relics} keep={keep} fit={(relic) => fit?.(relic) ?? null} raised={raised} at={(i) => (i + 0.5) * partW} top={LIFTED} slip={Math.min(slip, partW / k - PHONE.gap)} />
            </div>
          </div>
        )}
        {o !== null && board > 0 && (
          <div style={{ position: "relative", flex: "none" }}>
            {beside && coin}
            <WallBoard deck={o.run.deck as unknown as readonly Owned[]} wide={board} next={n > 0} laid={laid} />
          </div>
        )}
      </Page>
      {n > 0 && board > 0 && <OfferedInAir own={size} faceOf={(uid) => { const f = choice?.choice === "card" ? choice.options[uid - OFFERED] : undefined; return f === undefined ? null : faceOf(f, uid); }} draw={(face) => <OfferedFace face={face} size={size} zone={ZONE.reward} even={{ lean: 0, letters: longest(choice?.choice === "card" ? choice.options : []) }} />} />}
    </>
  );
}

// ---- Wheels's cart: the Shop --------------------------------------------------------------------------------------------------

/** What a tap on a thing of the cart, or on a card to fix, does. */
const LOOK_TAP = "Tap to take a closer look.";

/**
 * What is for sale on the cart, a card, the barrel or a part, each with its price: in sight whole or not at all.
 * Regression (played by thumb, 2026-12-24): the prices of the second row stood cut in half at the foot of the first.
 */
export const WARES = `[data-zone="${ZONE.shop}"] > *, [data-region="parts-for-sale"] > *, [data-control="${TAKE_OUT.open}"]`;

/** The cart's shelves on a phone: she stands on the kerb at the left of the cards, as the tail lies at their right, in sight wherever they are scrolled to; on them the eight cards a fight could offer or she has fixed, the ones sold only here with the tile that takes a card out, then the parts. */
function PhoneShop(props: Props) {
  const m = props.model;
  const [dear, setDear] = useState(false);
  const shop = shopOf(m);
  const named = (cards: readonly ShelfCard[]) => cards.map((c) => ({ ...c, at: shelfName.card(c.face) }));
  // She is as broad as the tail at the other end, and what she sells has the room between. The cards are read first and whole; the parts, which cost most, come last.
  const kept = tailW(props.box), her = Math.round(kept / WHEELS_BROAD.all), room = props.box.size.w - 2 * kept - 2 * PHONE.edge;
  const page = (open: () => void, look: (name: string) => void) => (
    <>
      <Page {...props} region="fence" clear pieces={WARES} align="flex-start" way={<Actions legal={m.legal} except={(l) => l.action.t === "buyCard" || l.action.t === "buyRelic" || l.action.t === "removeCard"} moveOn={(l) => (l.action.t === "leaveFence" ? "leave" : undefined)} />} behind={<PlaceBehind o={pageObs(m)} w={props.box.size.w} h={props.box.size.h - kerbH(props.box)} region="fence" />}>
        {shop !== null && (
          <div className="col" style={{ width: "100%", boxSizing: "border-box", paddingLeft: kept - PHONE.edge, gap: PHONE.gap, flexShrink: 0, ...unit(unitOf(props.box)) }}>
            <Offered held={shop.held} zone={ZONE.shop} size={LISTED.phone} take={LOOK_TAP} onLook={look} cards={[...named(shop.offered), ...named(shop.fixed).map((c) => ({ ...c, fixed: true }))]} />
            <div className="row" style={{ gap: 2 * PHONE.gap, justifyContent: "center", alignItems: "flex-start", flexShrink: 0, width: "100%" }}>
              <TurnedUp o={pageObs(m)} w={props.box.size.w} h={props.box.size.h} side="row" />
              <Offered held={shop.held} zone={ZONE.shop} size={LISTED.phone} take={`${LOOK_TAP} No fight offers it.`} onLook={look} cards={named(shop.only)} wide={false} />
              {shop.takesOut && <TakeOutTile takeOut={shop.takeOut} onOpen={open} />}
            </div>
            <PartsForSale parts={shop.parts} onLook={look} room={room} />
          </div>
        )}
      </Page>
      <WheelsAtTheCart shop={shop} tall={her} dear={dear} turned style={{ position: "absolute", left: 0, bottom: kerbH(props.box) }} />
    </>
  );
  return shop === null ? page(() => undefined, () => undefined) : <ShopWithDeck shop={shop} room={props.box.size} foot={kerbH(props.box)} onDear={setDear} page={page} />;
}

// ---- the fix (the template's Study) -----------------------------------------------------------------------------------------

function PhoneFix(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const study = o?.screen.view === "study" ? o.screen : null;
  const back = study?.back === true;
  const finish = legal.find((l) => l.action.t === "finishStudy");
  const cards = study?.upgrades ?? [];
  const r = columnRoom(props);
  return (
    <WithCloser
      room={props.box.size}
      zone={ZONE.fix}
      find={(name) => fixCloser(m, name)}
      page={(look) => (
        <>
        <Page {...props} region="study" clear way={back && finish !== undefined ? <Tail><ActionButton actionKey={finish.key} moveOn="back"><OnTail word="Back" /></ActionButton></Tail> : <Actions legal={legal} except={isWork} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />} align={cards.length <= 3 ? "safe center" : "flex-start"} behind={<PlaceBehind o={pageObs(props.model)} w={props.box.size.w} h={props.box.size.h - kerbH(props.box)} region="study" />}>
          {study !== null && <CardList zone={ZONE.fix} room={{ ...r, w: r.w + PHONE.edge - tailW(props.box) }} onLook={look} cards={fixList(o!, study)} />}
        </Page>
        {/* Beside the signs at the page's top, and not over the cards: under them the first row stood cut. */}
        <div className="row" style={{ position: "absolute", left: PHONE.edge, top: 0, width: cornerSizes(props.box.size.w, true).x - PHONE.edge, height: topOf(props), alignItems: "center", justifyContent: "center", gap: 24, pointerEvents: "none" }}>
          {study !== null && <WorkAsked study={study} paid={props.model.place ?? null} phone />}
          {o !== null && <FixNotes o={o} phone />}
        </div>
        </>
      )}
    />
  );
}

// ---- the pages by their names --------------------------------------------------------------------------------

/** A page of the run and her kerb under it: beside the page and no part of it, since what a page brings up over itself puts its own parts out of reach, and UNDO is to be pressed there too. What a finger holds open lies on no other choice of the two. */
const onKerb = (Of: (props: Props) => ReactNode) =>
  function OnKerb(props: Props) {
    return (
      <div {...{ [TIP_AMONG]: "" }} style={{ display: "contents" }}>
        <Of {...props} />
        <KerbBar {...props} />
      </div>
    );
  };

/** The phone's pages, by the views' names (laid.tsx draws each on a phone box). */
export const PHONE_PAGES: PagesBetween = {
  run: onKerb(PhoneRun),
  reward: onKerb(PhoneReward),
  rest: onKerb(PhoneRest),
  fence: onKerb(PhoneShop),
  study: onKerb(PhoneFix),
  ending: EndingPage,
  deck: DeckDrawer,
  draw: DrawDrawer,
  discard: DiscardDrawer,
  map: PhoneMapDrawer,
};
