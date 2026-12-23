// The pages between fights on a phone held on its side (T7 r5, unit phone, 2026-12-20; LN4011 to LN4014; shape.tsx
// `PhonePages`): the run's map, the reward (the opening stash among them), a Rest, the Shop, the fix, the ending, and the
// deck and map drawers. Each draws the desk page's controls (views.tsx), one for every legal action, laid out for a box
// 712 by 300 to 932 by 430 at scale 1: the phone's bar (phone/bar.tsx) along the top with the coin on it, the page's own
// part under it in a column that scrolls down where it holds more than the box shows (the shell's ScrollMore says so),
// nothing past the box and nothing that scrolls sideways, every pressed thing a tap's size or more, words at the phone's
// floors. Wherever the dark gods' offer stands (shape.tsx `offerOf`), it takes a column of its own at the page's right,
// which scrolls down by itself, so the offer is in sight beside what the page offers, never under its fold. An offered
// or chosen card shows its upgrades in its explanation held by a finger (the shell's, index.tsx `upgradesOf`; LN528).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardFaceView, Observation } from "../../../../packages/core/src/index.ts";
import { relicsOffered } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Legal, ViewProps } from "../../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { drawerWidth } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, phoneOfferWidth } from "../../../../packages/shell/src/ui/Offer.tsx";
import { ScrollMore } from "../../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import type { Reads } from "../grid.tsx";
import { MapKey, ZineMap, keyFaces, lastDoor, layerOf, readsOf, stopsOpen, zineGeometry } from "../grid.tsx";
import { EndingPage } from "../end.tsx";
import { GodsAnswer, Offer, WalkOn, blessingCloser, deckTricks, godsAnswer, godsLine, offerParts } from "../offer.tsx";
import { FixNotes, OfferNotes, offerNotes, PartNote } from "../pops.tsx";
import { PAGE_CARD, PageCard, cardMost, pickSize } from "../pick.tsx";
import type { PhonePages, Shape, SkateObs } from "../shape.tsx";
import { ART, FIG, PLATE, VALUE, ZONE, isUnder, offerOf, pageObs, readHub } from "../shape.tsx";
import { faceOf } from "../table.tsx";
import { FightWon, PlaceBehind, ToldLine, WorkAsked, atPump, fixCloser, fixKey, fixName, isWork, lossLine, lossWhere, overPictures, workOf } from "../views.tsx";
import { BARE, LookAt, WithCloser } from "../closer.tsx";
import type { ShelfCard } from "../shop.tsx";
import { FitStrip, fitsOf } from "../fit.tsx";
import { QuitsHead } from "../quits.tsx";
import { StashThings } from "../stash.tsx";
import { TurnedUp } from "../trace.tsx";
import { PartsForSale, Price, ShopWithDeck, TakeOutTile, shelfName, shopOf } from "../shop.tsx";
import { PhoneBar } from "./bar.tsx";
import { SmallCard } from "./card.tsx";

type Props = ViewProps<Shape>;

/** A card offered on a phone at most (the desk's 152 by 212), and the least it is drawn: a deck laid out to scroll. */
const CARD = PAGE_CARD;
const SMALL = { w: 92, h: 128 } as const;
/** The share of the page's width the gods' offer takes where it stands, and the least it is drawn. */
const OFFER_SHARE = 0.4;
const OFFER_LEAST = 280;
/** The ground under that column where the page's picture keeps its light (views.tsx `atPump`): the gods' words cross a face there. */
const OVER_PEOPLE = "color-mix(in srgb, var(--back) 72%, transparent)";

/** The room under the bar, inside the page's edge. */
const roomOf = (props: Props): { readonly w: number; readonly h: number } => ({ w: props.box.size.w - 2 * PHONE.edge, h: props.box.size.h - PHONE.bar - 2 * PHONE.edge });

/** Whether a legal action is one of the gods' offer's acts, which the offer's column draws. */
const isOffer = (l: Legal<Shape>): boolean => readHub(l.key as string) !== null;

/** Whether the gods' offer stands on the page, or their answer to the step just taken on it. */
function offerStands(o: SkateObs | null, m: Props["model"]): boolean {
  if (o === null) return false;
  const answer = m.answer ?? null;
  return offerOf(o).length > 0 || (answer !== null && godsAnswer(o.run.act, answer) !== null);
}

/** The width of the gods' offer's column on a page where it stands. */
const offerW = (props: Props): number => Math.round(Math.max(OFFER_LEAST, props.box.size.w * OFFER_SHARE));

/**
 * A page of the run on a phone: the bar, and under it the page's own part in a column that scrolls down where it holds
 * more than the box shows, with the gods' offer in a column of its own at its right while it stands.
 */
function Page(props: Props & { readonly region: string; readonly map?: boolean; readonly children: ReactNode; readonly align?: CSSProperties["justifyContent"]; readonly behind?: ReactNode; /** Its way on, held at the column's foot out of the list that scrolls, so it is in sight on every phone. */ readonly foot?: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const o = pageObs(props.model);
  const offer = offerStands(o, props.model);
  const side = offer ? offerW(props) : 0;
  return (
    <>
      {props.behind}
      <PhoneBar {...props} {...(props.map === undefined ? {} : { map: props.map })} {...(props.model.rest === null ? {} : { middle: <Rested heal={props.model.rest.heal} /> })} />
      <div className="col" style={{ position: "absolute", left: 0, top: PHONE.bar, width: props.box.size.w - side, bottom: 0, gap: 0 }}>
        <div ref={list} data-region={props.region} className="col" style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", alignItems: "center", justifyContent: props.align ?? "safe center", gap: PHONE.gap, padding: PHONE.edge, boxSizing: "border-box" }}>
          {props.children}
        </div>
        <ScrollMore list={list} name={props.region} />
        {props.foot !== undefined && <div style={{ flex: "none", padding: PHONE.edge, paddingTop: 0 }}>{props.foot}</div>}
      </div>
      {offer && o !== null && <OfferColumn {...props} o={o} w={side} />}
    </>
  );
}

/** A rest just taken: what it healed, in the bar's middle until the next step (bar.tsx's on the desk). */
function Rested(props: { readonly heal: number }) {
  const tip = useTip({ title: `Rested: ${props.heal} health back`, line: "Your rest healed you." }, { focusable: false });
  return (
    <span {...tip} data-region="rested" role="img" aria-label={`Rested, healed ${props.heal}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4, minWidth: PHONE.tap, minHeight: PHONE.tap }}>
      <Glyph name="rest" size={18} />
      <span>+{props.heal}</span>
    </span>
  );
}

/**
 * The gods' offer in its column at the page's right (offer.tsx `Offer`, laid in a column at this width): their line over
 * the blessings, each its own control, Walk on apart; once taken or walked past, their answer alone.
 */
function OfferColumn(props: Props & { readonly o: SkateObs; readonly w: number }) {
  const list = useRef<HTMLDivElement>(null);
  const o = props.o;
  const answer = props.model.answer ?? null;
  const said = answer === null ? null : godsAnswer(o.run.act, answer);
  const offer = offerOf(o);
  const w = props.w - 2 * PHONE.edge;
  const h = props.box.size.h - PHONE.bar - 2 * PHONE.edge;
  // Walk on stands at the column's foot, out of the list that scrolls, so it is in sight on every phone (T7 r6,
  // looker-screen 3: it stood below the fold on every page that offered it, under the gods' line and one gift).
  const walk = offer.length === 0 ? null : offerParts(offer).walk;
  const rect = { x: 0, y: 0, w, h: walk === null ? h : h - PHONE.tap - PHONE.edge };
  const gifts = { offer, gods: o.gods, act: o.run.act, deck: deckTricks(o), rect };
  const column = (look: (key: string) => void) => (
    <div className="col" style={{ position: "absolute", right: 0, top: PHONE.bar, width: props.w, bottom: 0, gap: 0, borderLeft: "var(--stroke-hair) solid var(--line)", ...(atPump(o) ? { background: OVER_PEOPLE } : {}) }}>
      <div ref={list} data-region="offer-column" style={{ position: "relative", flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", margin: PHONE.edge, ...(walk === null ? {} : { marginBottom: 0 }) }}>
        {offer.length === 0 ? said === null ? null : <GodsAnswer rect={rect} line={said} /> : <Offer {...gifts} say={said ?? godsLine(o.run.act)} walkApart onLook={look} />}
      </div>
      <ScrollMore list={list} name="offer-column" />
      {walk !== null && (
        <div data-region="walk-on" style={{ flex: "none", display: "flex", flexDirection: "column", padding: PHONE.edge, paddingTop: 0 }}>
          <WalkOn k={walk} row={false} />
        </div>
      )}
    </div>
  );
  return <WithCloser room={props.box.size} zone="offer" find={(key) => blessingCloser(gifts, key)} page={column} />;
}

/** A way on's plain word: Skip, Leave, Done; any other by the engine's name for it (views.tsx's words). */
const WORD: Readonly<Record<string, string>> = { skipCard: "Skip", leaveRelic: "Leave", leaveFence: "Leave", finishStudy: "Done" };

function ActionName(props: { readonly k: ActionKey; readonly t: string }) {
  const name = useStore().nameOf(props.k);
  return <span data-action-label={props.k}>{WORD[props.t] ?? name.charAt(0).toUpperCase() + name.slice(1)}</span>;
}

/** Every legal action the page draws no other control for, each a button with its plain word, in one row that wraps. */
function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  const shown = props.legal.filter((l) => !isOffer(l) && props.except?.(l) !== true);
  if (shown.length === 0) return null;
  return (
    <div className="row" style={{ justifyContent: "center", gap: PHONE.gap, flexShrink: 0 }}>
      {shown.map((l) => (
        <ActionButton key={l.key} actionKey={l.key} moveOn={props.moveOn?.(l)} style={{ textTransform: "none", minHeight: PHONE.tap }}>
          <ActionName k={l.key} t={l.action.t} />
        </ActionButton>
      ))}
    </div>
  );
}

/** A card offered or chosen: the button that takes it, its face inside, its upgrades in its explanation held by a finger (LN528). */
function OfferedCard(props: { readonly face: CardFaceView; readonly k: ActionKey | null; readonly uid: number; readonly zone: string; readonly size: { readonly w: number; readonly h: number }; readonly take: string; readonly price?: number | undefined; readonly full?: number | undefined; readonly sold?: boolean | undefined; /** The name it is looked at closer by, where taking it costs something (closer.tsx). */ readonly at?: string | undefined; readonly onLook?: ((name: string) => void) | undefined }) {
  const line = props.k === null && props.price !== undefined ? `You need ${props.price} coin.` : props.take;
  const tip = useTip({ title: props.face.name, line });
  const face = props.size.w < CARD.w ? <SmallCard face={faceOf(props.face, props.uid)} w={props.size.w} h={props.size.h} zone={props.zone} tips kindWord={false} /> : <PageCard face={faceOf(props.face, props.uid)} size={props.size} zone={props.zone} />;
  // A card bought leaves its place empty (T7 r5 p1, first-timer 5), as on the desk.
  if (props.sold === true)
    return (
      <span className="col" data-sold="" aria-hidden="true" style={{ alignItems: "center", gap: 2, flex: "none" }}>
        <span style={{ width: props.size.w, height: props.size.h, boxSizing: "border-box", border: "var(--stroke-base) dashed var(--line)", borderRadius: 8, opacity: 0.5 }} />
        {props.price !== undefined && <span style={{ height: 20 }} />}
      </span>
    );
  return (
    <span className="col" style={{ alignItems: "center", gap: 2, flex: "none" }}>
      {props.at !== undefined && props.onLook !== undefined ? (
        <LookAt at={props.at} label={props.face.name} tip={{ title: props.face.name, line }} onLook={props.onLook} style={BARE}>
          {face}
        </LookAt>
      ) : (
        <ActionButton actionKey={props.k} tip={tip} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
          {face}
        </ActionButton>
      )}
      {props.price !== undefined && <Price n={props.price} on={props.k} full={props.full} px={16} />}
    </span>
  );
}

/** A row of offered cards that wraps where the page scrolls. */
function Offered(props: { readonly onLook?: (name: string) => void; readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number; readonly price?: number; readonly full?: number; readonly sold?: boolean; readonly at?: string }[]; readonly wide?: boolean; readonly zone: string; readonly size: { readonly w: number; readonly h: number }; readonly take: string }) {
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: PHONE.gap, flexShrink: 0, ...(props.wide === false ? {} : { width: "100%" }) }}>
      {props.cards.map((c) => (
        <OfferedCard key={c.uid} face={c.face} k={c.key} uid={c.uid} zone={props.zone} size={props.size} take={props.take} price={c.price} full={c.full} sold={c.sold} at={c.at} onLook={props.onLook} />
      ))}
    </div>
  );
}

/** A few cards as large as the room leaves them over a row of buttons (pick.tsx `pickSize`), at least the small size. */
function fewCards(room: { readonly w: number; readonly h: number }, n: number, under = PHONE.tap + PHONE.gap): { readonly w: number; readonly h: number } {
  const size = pickSize(n, { w: room.w, h: room.h - under }, PHONE.gap, cardMost(room.h));
  return size.h < SMALL.h ? SMALL : size;
}

/** The room a page's own column has: the box less the bar, its edges, and the offer's column where it stands. */
function columnRoom(props: Props): { readonly w: number; readonly h: number } {
  const r = roomOf(props);
  return offerStands(pageObs(props.model), props.model) ? { w: r.w - offerW(props), h: r.h } : r;
}

// ---- the run on the zine's page ---------------------------------------------------------------------------------------------

/**
 * The least size the act's page is drawn at on a phone so that every stop on it is a tap across (grid.tsx `zineGeometry`),
 * and never smaller than its room: first as tall as that asks, then as wide. An act's page needs about 400 px of height
 * for its widest row, the sky over it and the key under it, and a phone's room under the bar is 230 to 360.
 */
export function zineSize(map: MapFacts, room: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  const w0 = Math.round(room.w);
  const h0 = Math.round(room.h);
  const ok = (w: number, h: number): boolean => zineGeometry(map, w, h, game, true).stop >= PHONE.tap;
  for (let h = h0; h <= Math.max(h0, ZINE_MOST.h); h += 20) if (ok(w0, h)) return { w: w0, h };
  for (let w = w0 + 40; w <= Math.max(w0, ZINE_MOST.w); w += 40) for (let h = h0; h <= Math.max(h0, ZINE_MOST.h); h += 20) if (ok(w, h)) return { w, h };
  return { w: Math.max(w0, ZINE_MOST.w), h: Math.max(h0, ZINE_MOST.h) };
}
/** The most the act's page is drawn at on a phone, in its box that scrolls. */
const ZINE_MOST = { w: 1400, h: 640 } as const;

/**
 * The act's page in a box of `room` that scrolls both ways where the page is larger (zineSize), brought on its first
 * draw to the stops open now (else where she stands), so the ways on are in sight.
 */
function ZineBox(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly room: { readonly w: number; readonly h: number }; readonly reads: Reads; readonly act: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { map } = props;
  // The key stands under the page's box, whole and in the window, never along the page's foot (grid.tsx `MapKey`).
  const room = { w: props.room.w, h: Math.max(PHONE.tap, props.room.h - KEY_APART_H) };
  const size = zineSize(map, room);
  // Brought to the middle of every stop open now and where she stands, so the ways on and her own stop are in sight
  // together (T7 r6, looker-screen 1: brought to the first way open alone, three of four ways open and her stop were out
  // of the box at 750 by 340).
  const focus = [...Object.keys(props.open), ...(map.at === null || map.at === undefined ? [] : [map.at])];
  const focusKey = focus.join(" ");
  const [right, setRight] = useState(false);
  // The box is brought to its focus only when the focus or the sizes change, never on a draw for anything else: the map
  // is a new object each draw, and with it in the effect's keys a finger's scroll was put back whenever the page drew.
  const placed = useRef("");
  // The box is as tall as the key under it leaves, known only once the key's rows are laid out.
  const [tall, setTall] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (el === null || typeof ResizeObserver === "undefined") return;
    const seen = new ResizeObserver(() => setTall(el.clientHeight));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const at = `${focusKey}|${size.w}|${size.h}|${room.w}|${tall}`;
  useEffect(() => {
    const el = ref.current;
    if (el === null) return;
    if (placed.current !== at && focus.length > 0) {
      placed.current = at;
      const g = zineGeometry(map, size.w, size.h, game, true);
      // Where the box cannot hold them all, the ways on come before where she stands: a way down the hole in the street is
      // at the page's foot, and one of the street's ways may be at its head.
      const spots = (ids: readonly string[]) => ids.map((id) => g.at(id));
      const span = (ps: readonly { readonly y: number }[]) => Math.max(...ps.map((p) => p.y)) - Math.min(...ps.map((p) => p.y)) + g.stop * 1.2;
      const ways = Object.keys(props.open);
      const ps = ways.length > 0 && span(spots(focus)) > el.clientHeight ? spots(ways) : spots(focus);
      const mid = { x: (Math.min(...ps.map((p) => p.x)) + Math.max(...ps.map((p) => p.x))) / 2, y: (Math.min(...ps.map((p) => p.y)) + Math.max(...ps.map((p) => p.y))) / 2 };
      el.scrollLeft = Math.max(0, Math.min(size.w - room.w, mid.x - room.w / 2));
      el.scrollTop = Math.max(0, mid.y - el.clientHeight / 2);
    }
    setRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  });
  // The key takes the room its rows need under the page's box, and the box the rest: a key of a fixed height whose rows
  // wrapped stood over the map's foot, Scuff's stop and two ways open now under it at 750 by 340 (T7 r5 p1,
  // looker-screen 13). The box says when it holds more below (the shell's ScrollMore).
  return (
    <div style={{ width: room.w, height: props.room.h, flex: "none", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", width: room.w, flex: "1 1 0", minHeight: PHONE.tap, display: "flex", flexDirection: "column" }}>
        <div ref={ref} data-region="map-scroll" onScroll={(e) => setRight(e.currentTarget.scrollLeft + e.currentTarget.clientWidth < e.currentTarget.scrollWidth - 2)} style={{ width: room.w, flex: "1 1 0", minHeight: 0, overflow: "auto", overscrollBehavior: "contain" }}>
          <ZineMap map={map} open={props.open} w={size.w} h={size.h} act={props.act} reads={props.reads} keyApart />
        </div>
        <ScrollMore list={ref} name="map-scroll" />
        {/* The page goes on to the right: a chevron at the box's right edge says so (looker-screen 1: only the down chevron
            said the box held more). A picture, never pressed: the page is swiped. */}
        {right && <MoreRight />}
      </div>
      {/* On a phone the key is the kinds of stop alone: each kind of trick says itself on a stop's tag and on the fight's
          bar, and its row took a tap's height off a map already too small (looker-screen 1). */}
      <MapKey map={map} faces={keyFaces(map, 1)} kinds={false} style={{ width: room.w, minHeight: KEY_APART_H, flex: "none", padding: "2px 0" }} />
    </div>
  );
}

/** The map's key under the page's box on a phone: the kinds of stop, each its glyph a tap across, on one row (grid.tsx `MapKey`). */
export const KEY_APART_H = PHONE.tap + 4;

/** A chevron at the map box's right edge while the page goes on past it: a picture, never pressed. */
function MoreRight() {
  return (
    <div data-more-right="" aria-hidden="true" style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 28, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", background: "linear-gradient(to right, transparent, var(--ink))" }}>
      <svg width={14} height={24} viewBox="0 0 14 24" aria-hidden="true">
        <path d="M3 3l8 9-8 9" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** The act's page, its stops open now the ways on, in the page's column. */
function PhoneRun(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const map = layerOf(m).map;
  const r = columnRoom(props);
  return (
    <Page {...props} region="run" map={false}>
      {o !== null && map !== undefined && (
        <div style={{ position: "relative" }}>
          <ZineBox map={map} open={stopsOpen(m.legal)} room={r} act={o.run.act} reads={readsOf(o.run)} />
          <div style={{ position: "absolute", left: 6, top: 4 }}>
            <PartNote part="bolt_cutters" relics={o.run.relics} phone />
          </div>
        </div>
      )}
    </Page>
  );
}

/** The act's page in the drawer's sheet (Drawer.tsx `drawerWidth(true)`): across the sheet, the box's height less the sheet's head. */
function PhoneMapDrawer(props: Props) {
  const o = pageObs(props.model);
  const map = layerOf(props.model).map;
  if (o === null || map === undefined) return null;
  const sheet = Math.max(360, Math.round(props.box.size.w * 0.64));
  return <ZineBox map={map} open={{}} room={{ w: sheet - 2 * PHONE.edge - 4, h: props.box.size.h - 72 }} act={o.run.act} reads={readsOf(o.run)} />;
}

// ---- a Rest: rest, or fix a card --------------------------------------------------------------------------------------------

/** What the stop she stands on offers, in the map's words ("heal 21 at most, or make 1 card better"), the part a choice says. */
function stopSaysOf(o: Observation, starts: string): string | null {
  const map = o.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  const part = here?.says.split(", or ").find((x) => x.startsWith(starts));
  return part === undefined ? null : `${part.charAt(0).toUpperCase()}${part.slice(1)}.`;
}

/** One of a Rest's two things: its glyph, its word and what it gives, the whole of it the control that takes it; `low`, side by side in a plate no taller than the pump room's floor. */
function Choice(props: { readonly k: ActionKey; readonly glyph: string; readonly word: string; readonly tip: { readonly title: string; readonly line: string }; readonly claim: Readonly<Record<string, string>>; readonly size: number; readonly low: boolean; readonly children?: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn={props.glyph} control={`rest-${props.glyph}`} style={{ ...(props.low ? { height: FLOOR_H, padding: `0 ${PHONE.gap * 2}px`, flexDirection: "row", gap: PHONE.gap } : { width: props.size, height: props.size, flexDirection: "column", gap: 4 }), flex: "none", display: "flex", alignItems: "center", justifyContent: "center", textTransform: "none", background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke) solid var(--game-iron-edge)" }}>
      <Glyph name={props.glyph} size={props.low ? 28 : Math.round(props.size * 0.36)} />
      <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
        {props.word}
      </span>
      <span {...props.claim} className="display" style={{ fontSize: "var(--fs-md)", ...(props.low ? {} : { minHeight: "1.2em" }) }}>
        {props.children}
      </span>
    </ActionButton>
  );
}

/** The pump room's floor on a phone, under everybody's feet: the choices there are this tall, so that nobody in the picture is behind them. */
const FLOOR_H = 56;

function PhoneRest(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  const rest = m.legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest");
  const fix = m.legal.find((l) => l.action.t === "offDuty" && l.action.what === "study");
  const names = game.words?.dayOffName;
  const door = lastDoor(m);
  const r = columnRoom(props);
  const size = Math.round(Math.max(PHONE.tap * 2, Math.min(160, r.h - PHONE.gap, (r.w - PHONE.gap * 3) / 2)));
  const low = atPump(o);
  return (
    <Page {...props} region="rest" {...(low ? { align: "flex-end" as const } : {})} behind={<PlaceBehind o={pageObs(props.model)} w={props.box.size.w} h={props.box.size.h} region="rest" />}>
      <PartNote part="all_nighter" relics={o.run.relics} phone />
      <div className="row" style={{ gap: PHONE.gap * 2, justifyContent: "center", flexWrap: "nowrap", flexShrink: 0 }}>
        {door !== null && (
          <Choice k={door.key} glyph="boss" word="Drop in" size={size} low={low} tip={{ title: door.name, line: "The last fight." }} claim={{}}>
            {door.name}
          </Choice>
        )}
        {rest !== undefined && (
          <Choice k={rest.key} glyph="rest" word={names?.rest ?? "Rest"} size={size} low={low} tip={{ title: heal > 0 ? `Rest: heal ${heal}` : "Rest", line: heal > 0 ? `Sleep here and get ${heal} health back.` : "You are at full health: a rest heals nothing." }} claim={heal > 0 ? saysAttrs({ what: "gains", of: valueField.hp(FIG.hero), n: heal, on: [rest.key] }) : {}}>
            <span data-value-of={VALUE.restHeal}>+{heal}</span>
          </Choice>
        )}
        {fix !== undefined && <Choice k={fix.key} glyph="upgrade" word={names?.study ?? "Fix"} size={size} low={low} tip={{ title: names?.study ?? "Fix", line: stopSaysOf(o, "make") ?? "Make a card of your deck better." }} claim={{}} />}
      </div>
      <Actions legal={m.legal} except={(l) => l.action.t === "offDuty" || l.key === door?.key} />
    </Page>
  );
}

// ---- after a fight: the reward, and the opening stash -------------------------------------------------------------------------

/** A Stash's word, the page key's (the bible's `page/key/stash`). */
const STASH_WORD = story.strings?.find((x) => x.path === "page/key/stash")?.text ?? "Stash";

/** The stash under the rail (Act 1's home, `ART.home`) behind the opening's page, darkened under its words. A picture, never a control. */
function HomeBehind(props: Props) {
  const { w, h } = props.box.size;
  return (
    <div data-region="home" aria-hidden="true" style={{ position: "absolute", left: 0, top: PHONE.bar, width: w, height: h - PHONE.bar, overflow: "hidden", pointerEvents: "none" }}>
      <Art artKey={ART.home} w={w} h={h - PHONE.bar} fit="cover" />
      <div style={{ position: "absolute", inset: 0, background: "var(--back)", opacity: 0.6 }} />
    </div>
  );
}

/** A part offered (the shell's ThingOffer) on a phone: its picture's share of the width it is given, what stands round the picture, and the least the picture is drawn. */
const PART_PICTURE = 0.32;
const PART_FRAME = 26;
const PART_LEAST = 44;

function PhoneReward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice === null ? [] : relicsOffered(choice);
  const fit = o === null || relics.length === 0 ? null : fitsOf(o);
  const home = o?.screen.view === "reward" && o.screen.opening === true && relics.length > 0;
  const r = columnRoom(props);
  // Every reward page a fight pays (a hard fight's part, then its card), with the cut a debt left unpaid took (T7 r5 p1).
  const won = !home && m.won != null;
  // Her closing line under it, where the fight has one (`ToldLine`; T7 r6, first-timer 2).
  const noted = o !== null && choice?.choice === "card" ? offerNotes(o.run, choice) : 0;
  const top = (won ? (m.beaten == null ? 32 : 42) + PHONE.gap + (m.told != null ? 30 + PHONE.gap : 0) : 0) + (noted === 0 ? 0 : 28 + PHONE.gap);
  // Two parts or fewer side by side where the column is wide; else one under another, the column scrolling.
  const across = relics.length > 0 && relics.length * Math.min(phoneOfferWidth(relics.length), 240) + (relics.length - 1) * PHONE.gap <= r.w;
  const relicW = across ? Math.floor((r.w - (relics.length - 1) * PHONE.gap) / relics.length) : r.w;
  // One under another, their pictures as small as lets every part and Leave stand in the page at once.
  const tile = Math.floor((r.h - top - PHONE.tap - relics.length * PHONE.gap) / Math.max(1, relics.length)) - PART_FRAME;
  const partW = across ? relicW : Math.min(relicW, Math.round(Math.max(PART_LEAST, tile) / PART_PICTURE));
  const ways = <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic" || l.action.t === "takeThing"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />;
  // Parts one under another run past the page's foot: Leave is not among what is scrolled to.
  const footed = relics.length > 1 && !across;
  return (
    <Page {...props} region="reward" {...(footed ? { foot: ways } : {})} behind={home ? <HomeBehind {...props} /> : <PlaceBehind o={o} w={props.box.size.w} h={props.box.size.h} region="reward" />}>
      {won && <FightWon coin={m.won!} boss={m.beaten ?? null} phone />}
      {won && m.told != null && <ToldLine text={m.told} />}
      {choice?.choice === "card" && o !== null && <OfferNotes run={o.run} choice={choice} phone />}
      {choice?.choice === "card" && <Offered zone={ZONE.reward} size={fewCards({ w: r.w, h: r.h - top }, choice.options.length)} take={choice.own === true ? "Tap to keep it. The others go." : "Tap to take it into your deck."} cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
      {choice?.choice === "thing" && (
        <h2 data-region="stash-title" className="display" style={{ margin: 0, fontSize: "var(--fs-lg)", flexShrink: 0 }}>
          {STASH_WORD}
        </h2>
      )}
      {choice?.choice === "thing" && <StashThings things={choice.options} legal={legal} size={fewCards({ w: r.w - PHONE.gap * 2, h: r.h - PHONE.tap }, choice.options.length)} gap={PHONE.gap * 2} />}
      {relics.length === 1 && <QuitsHead relic={relics[0]!.relic} tall={Math.round(r.h * 0.34)} phone />}
      {relics.length > 0 && (
        <div data-region="options" style={{ display: "flex", flexDirection: across ? "row" : "column", width: "100%", gap: PHONE.gap, alignItems: "stretch", justifyContent: "center", flexShrink: 0 }}>
          {relics.map((x) => (
            <ThingOffer key={x.relic} thing={{ picture: ART.part(x.relic), name: x.name, text: x.text }} actionKey={keep(x.relic)} width={partW} take={{ title: `Take ${x.name}`, line: "It works for the rest of the run." }} moveOn="relic" style={{ flex: across ? "1 1 0" : "none" }} under={<FitStrip fit={fit?.(x.relic) ?? null} phone left />} />
          ))}
        </div>
      )}
      {!footed && ways}
    </Page>
  );
}

// ---- Wheels's cart: the Shop --------------------------------------------------------------------------------------------------

/** What a tap on a thing of the cart, or on a card to fix, does. */
const LOOK_TAP = "Tap to take a closer look.";

/** The cart's shelves on a phone: the parts, the eight cards a fight could offer or she has fixed, then the ones sold only here, the tile that takes a card out and the way on. */
function PhoneShop(props: Props) {
  const m = props.model;
  const shop = shopOf(m);
  const named = (cards: readonly ShelfCard[]) => cards.map((c) => ({ ...c, at: shelfName.card(c.face) }));
  const page = (open: () => void, look: (name: string) => void) => (
    <Page {...props} region="fence" align="flex-start" behind={<PlaceBehind o={pageObs(m)} w={props.box.size.w} h={props.box.size.h} region="fence" />}>
      {shop !== null && (
        <>
          <PartsForSale parts={shop.parts} phone onLook={look} />
          <Offered zone={ZONE.shop} size={SMALL} take={LOOK_TAP} onLook={look} cards={named([...shop.offered, ...shop.fixed])} />
          <div className="row" style={{ gap: 2 * PHONE.gap, justifyContent: "center", alignItems: "flex-start", flexShrink: 0, width: "100%" }}>
            <TurnedUp o={pageObs(m)} w={props.box.size.w} h={props.box.size.h} side="row" />
            <Offered zone={ZONE.shop} size={SMALL} take={`${LOOK_TAP} No fight offers it.`} onLook={look} cards={named(shop.only)} wide={false} />
            {shop.takesOut && <TakeOutTile takeOut={shop.takeOut} size={SMALL} onOpen={open} />}
            <Actions legal={m.legal} except={(l) => l.action.t === "buyCard" || l.action.t === "buyRelic" || l.action.t === "removeCard"} moveOn={(l) => (l.action.t === "leaveFence" ? "leave" : undefined)} />
          </div>
        </>
      )}
    </Page>
  );
  return shop === null ? page(() => undefined, () => undefined) : <ShopWithDeck shop={shop} room={props.box.size} top={PHONE.bar} page={page} />;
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
  const size = cards.length <= 3 ? fewCards(r, cards.length) : SMALL;
  return (
    <WithCloser
      room={props.box.size}
      zone={ZONE.fix}
      find={(name) => fixCloser(m, name)}
      page={(look) => (
        <Page {...props} region="study" align={cards.length <= 3 ? "safe center" : "flex-start"} behind={<PlaceBehind o={pageObs(props.model)} w={props.box.size.w} h={props.box.size.h} region="study" />}>
          <div className="row" style={{ gap: PHONE.gap, justifyContent: "center", flexShrink: 0 }}>
            <Actions legal={legal} except={(l) => isWork(l) || (back && l.action.t === "finishStudy")} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />
            {back && finish !== undefined && (
              <ActionButton actionKey={finish.key} moveOn="back" style={{ textTransform: "none", minHeight: PHONE.tap }}>
                Back
              </ActionButton>
            )}
          </div>
          {study !== null && <WorkAsked study={study} phone />}
          {o !== null && <FixNotes o={o} phone />}
          <Offered zone={ZONE.fix} size={size} take={LOOK_TAP} onLook={look} cards={cards.map((c) => ({ face: c, key: fixKey(m, c.uid), uid: c.uid, at: fixName(c.uid, workOf(study!)) }))} />
        </Page>
      )}
    />
  );
}

// ---- the end of the run, and the deck's drawer --------------------------------------------------------------------------------

/**
 * The end of the run on a phone: the act's own place behind it, its word, on a loss the act's line as the desk says it
 * (views.tsx `lossLine`: the cut `loss/line` drew nothing here, LN555), on a Last Park win the ending's name, and the way
 * to the title.
 */
function PhoneEnding(props: Props) {
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const said = won ? null : lossLine(o?.run.act ?? 1);
  const ending = won ? (props.model.ending ?? null) : null;
  const named = ending === null ? null : (story.scenes.find((x) => x.key === ending)?.title ?? null);
  const { w, h } = props.box.size;
  // While the ending's pictures play over it, its words wait under the panel (as the desk's, views.tsx `Ending`).
  const playing = props.model.scene < overPictures(props.model).length;
  return (
    <div data-region="ending" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: PHONE.gap * 2, padding: PHONE.edge }}>
      <div data-region="ending-picture" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <Art artKey={isUnder(o) ? PLATE.undercity : ART.plate(o?.run.act ?? 1)} w={w} h={h} fit="cover" />
        <div style={{ position: "absolute", inset: 0, background: "var(--back)", opacity: 0.72 }} />
      </div>
      {!playing && <EndingPage model={props.model} send={props.send} box={props.box} said={said} named={named} where={won ? null : lossWhere(o)} plate={isUnder(o) ? PLATE.undercity : ART.plate(o?.run.act ?? 1)} />}
    </div>
  );
}

/** A card of the deck in the drawer: its words and upgrades in its explanation, held by a finger (the shell's; LN528). */
function DeckCard(props: { readonly face: CardFaceView & { readonly uid: number } }) {
  return (
    <span style={{ display: "inline-flex", flex: "none" }}>
      <SmallCard face={faceOf(props.face)} w={SMALL.w} h={SMALL.h} zone={ZONE.deck} kindWord={false} pick />
    </span>
  );
}

/** The deck in the drawer's sheet: every card she owns, small, in rows that wrap down the sheet. */
function PhoneDeck(props: Props) {
  const o = props.model.obs;
  return (
    <div className="row" data-zone={ZONE.deck} style={{ gap: PHONE.gap, marginTop: PHONE.gap, justifyContent: "flex-start", maxWidth: `calc(${drawerWidth(true)} - 24px)` }}>
      {(o?.run.deck ?? []).map((c) => (
        <DeckCard key={c.uid} face={c as CardFaceView & { readonly uid: number }} />
      ))}
    </div>
  );
}

/** The phone's pages, by the views' names (views.tsx draws each on a phone box). */
export const PHONE_PAGES: PhonePages = {
  run: PhoneRun,
  reward: PhoneReward,
  rest: PhoneRest,
  fence: PhoneShop,
  study: PhoneFix,
  ending: PhoneEnding,
  deck: PhoneDeck,
  map: PhoneMapDrawer,
};
