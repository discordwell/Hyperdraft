// Only Skating's pages between two fights, on a desk (laid.tsx asks for them once the first fight stands): the map on the
// zine's page (grid.tsx), the reward, a Rest's choice of rest or fix, Wheels's cart (the Shop) and the fix (the template's
// Study), the ending, and the deck and map drawers. Wherever the observation lists the dark gods' offer (shape.tsx `offerOf`: the reward after the first fight, the
// opening stash, the page after it, a Rest) it is drawn there with offer.tsx. Every page of a run carries the run bar
// (bar.tsx). Every legal action has one control on its page, and a page with one way on draws it as the way on.
//
// T7 r5 (unit pages, 2026-12-20): the pages wear the kept look, `vigil` (packet-vigil.md section 7): the home under the
// oldest rail with Velvet on it, her shadow bigger than she is, and Wheels with her cart; every card offered or chosen
// shows its upgrades when its explanation is held, by a right click or a finger (the shell's; LN528); the Shop lays out every card the pack puts
// there (LN538); a lost run says its act's line where the story keeps one (`loss/act-<n>`, LN555). A phone
// draws its own (phone/pages.tsx; LN4011 to LN4014).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, DeckWork, Observation, StudyView } from "../../../packages/core/src/index.ts";
import { cardLabel, relicsOffered } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { looksLike } from "../content/keys.ts";
import { placeNow } from "./bar.tsx";
import { kerbH } from "./kerb.tsx";
import { KerbBar } from "./kerb-bar.tsx";
import { MapOver, mapRoom } from "./map-over.tsx";
import { FixNotes, OfferNotes, PartNote, offerNotes } from "./pops.tsx";
import { PAGE_CARD, cardMost } from "./page-card.ts";
import { PageCard } from "./pick.tsx";
import { EndingPage } from "./end.tsx";
import type { CloseUp } from "./closer.tsx";
import type { Listed } from "./card-list.tsx";
import { DeckDrawer, DiscardDrawer, DrawDrawer } from "./card-drawers.tsx";
import { CardList, LISTED, Large } from "./card-list.tsx";
import { BARE, LookAt, WithCloser } from "./closer.tsx";
import { ZineMap, lastDoor, layerOf, mapGlyphs, readsOf, stopsOpen } from "./grid.tsx";
import { Offer, blessingCloser, deckTricks, WalkOn, offerParts } from "./offer.tsx";
import type { Beaten, Kind, Model, PagesBetween, PlacePaid, Shape, SkateObs } from "./shape.tsx";
import { ART, PLATE, TERM, ZONE, isUnder, offerOf, pageObs, plateNow, readHub } from "./shape.tsx";
import type { ShelfCard, ShopRead, Size } from "./shop.tsx";
import type { Owned } from "./her-board.tsx";
import { BOARD_HIGH, HerBoard } from "./her-board.tsx";
import { Costs, OnTailCosts, PartsForSale, Price, ShopWithDeck, Sold, TakeOutTile, shelfName, shopOf } from "./shop.tsx";
import { scenePictureKey } from "./slice.tsx";
import { useThing } from "./cost.tsx";
import { fitsOf } from "./fit.tsx";
import { QuitsHead } from "./quits.tsx";
import type { Raised } from "./raise.tsx";
import { Raise, TakeIt, useRaised } from "./raise.tsx";
import { RestPlace, restThings } from "./rest.tsx";
import { PERSON_CANVAS, FirstParts, PrizeTray } from "./sellers.tsx";
import { fixedFrom } from "./signs.tsx";
import { PlacePays } from "./spot-board.tsx";
import { StashPlace, WORK } from "./stash.tsx";
import { TurnedUp } from "./trace.tsx";
import { faceOf } from "./table.tsx";
import { PAD, overPictures, under } from "./over.tsx";
import { unit, unitOf } from "./unit.ts";
import { offTo } from "./ways.ts";
import { OnPaper, OnTail, OverTail, Tail, tailW } from "./way-on.tsx";
import { WheelsStands, useWheelsMood } from "./wheels-stands.tsx";
import { marginOf } from "./margins.ts";

type Props = ViewProps<Shape>;

/** The band the offer stands in at a page's foot (the map, a Rest, a reward): the gods' line over a row of gifts and Walk on. */
const OFFER_BAND = 212;

const CARD = PAGE_CARD;
/** The gap between offered cards. */
const CARD_GAP = 12;
/** Whether a legal action is one of the gods' offer's acts, which offer.tsx draws. */
const isOffer = (l: Legal<Shape>): boolean => readHub(l.key as string) !== null;

/** A page's body over the kerb, a column centred in `rect`. */
function Body(props: { readonly region: string; readonly rect: Rect; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const r = props.rect;
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, alignItems: "center", justifyContent: "center", gap: 18, ...props.style }}>
      {props.children}
    </div>
  );
}

/** The band at the page's foot the gods' offer takes while it stands. */
const bandOf = (o: SkateObs | null): number | undefined => (offerOf(o).length > 0 ? OFFER_BAND : undefined);

/** The gods' offer in its band at the page's foot; nothing with none. */
function BandOffer(props: Props & { readonly o: SkateObs | null; /** The page has no way on of its own: this one's is the tail. */ readonly tail?: boolean }) {
  const o = props.o;
  if (o === null || bandOf(o) === undefined) return null;
  const { w, h } = props.box.size;
  const x = marginOf(w, false) + PAD, rect = { x, y: h - kerbH(props.box) - PAD - OFFER_BAND, w: w - 2 * x - tailW(props.box), h: OFFER_BAND };
  const offer = { offer: offerOf(o), gods: o.gods, act: o.run.act, deck: deckTricks(o), rect };
  return <WithCloser room={props.box.size} zone="offer" find={(key) => blessingCloser(offer, key)} page={(look) => (props.tail === true ? <><Offer {...offer} walkApart onLook={look} /><WalkTail offer={offer.offer} /></> : <Offer {...offer} onLook={look} />)} />;
}

/** The way past the gods' offer, on the tail. */
export function WalkTail(props: { readonly offer: Parameters<typeof offerParts>[0] }) {
  const { walk } = offerParts(props.offer);
  return walk === null ? null : (
    <Tail>
      <WalkOn k={walk} tail />
    </Tail>
  );
}

/** Every legal action a page draws no other control for, each with its plain word, on the tail over the kerb's right end: a page's way on. */
function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  const ways = props.legal.filter((l) => !isOffer(l) && props.except?.(l) !== true);
  const [on, ...more] = ways, way = (l: Legal<Shape>, onTail: boolean) => <ActionWay key={l.key} l={l} onTail={onTail} moveOn={props.moveOn?.(l)} offerOpen={props.legal.some(isOffer)} />;
  if (on === undefined) return null;
  return (
    <>
      <Tail>{way(on, true)}</Tail>
      {more.length > 0 && <OverTail>{more.map((l) => way(l, false))}</OverTail>}
    </>
  );
}

/**
 * A way on, with what it does and what it leaves open (T7 r5 p1, first-timer 9: Leave, tipped "LEAVE THEM", and Walk on
 * stood on the stash's first page, and neither said whether the other choice stayed).
 */
function ActionWay(props: { readonly l: Legal<Shape>; /** It lies on the tail; else on a strip over it. */ readonly onTail: boolean; readonly moveOn: string | undefined; readonly offerOpen: boolean }) {
  const name = useStore().nameOf(props.l.key);
  const said = WAY_LINE[props.l.action.t];
  const word = WORD[props.l.action.t] ?? name.charAt(0).toUpperCase() + name.slice(1);
  const tip = useTip({ title: word, line: said === undefined ? `${name.charAt(0).toUpperCase()}${name.slice(1)}.` : `${said}${props.offerOpen ? ` ${OFFER_STAYS}` : ""}` });
  return (
    <ActionButton actionKey={props.l.key} moveOn={props.moveOn} tip={tip}>
      {props.onTail ? <OnTail word={word} attrs={{ "data-action-label": props.l.key }} /> : <OnPaper><span data-action-label={props.l.key}>{word}</span></OnPaper>}
    </ActionButton>
  );
}

/** What each way on does, said on its tooltip. */
const WAY_LINE: Readonly<Record<string, string>> = { skipCard: "Take none of these cards.", leaveRelic: "Take none of them.", leaveFence: "Leave the shop and go on.", finishStudy: "You're done here." };
/** Said on a way on beside the gods' offer: it stays open (core: moving on turns it down). */
export const OFFER_STAYS = "The dark gods' offer stays open until you move on.";

/** A way on's plain word: Skip, Leave, Done; any other by the engine's name for it. */
const WORD: Readonly<Record<string, string>> = { skipCard: "Skip", leaveRelic: "Leave", leaveFence: "Leave", finishStudy: "Done" };

/**
 * Offered cards, each the button that takes it, drawn as the hand draws them, with what it costs where it costs; a right
 * click on one, or a finger's hold, holds its explanation with its upgrades (the shell's, index.tsx `upgradesOf`; LN528).
 */
function Offered(props: { readonly cards: readonly OfferedCard[]; readonly zone: string; readonly onLook?: (name: string) => void; /** Told which one the pointer or the keys come onto; its words then keep a list's size. */ readonly onPoint?: (uid: number) => void; /** That one stands large beside them: nothing opens over the others. */ readonly beside?: boolean; readonly size?: { readonly w: number; readonly h: number } | undefined; readonly gap?: number; readonly width?: number | undefined; readonly style?: CSSProperties | undefined }) {
  const size = props.size ?? CARD;
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: props.gap ?? CARD_GAP, flexWrap: "wrap", width: props.width, ...props.style }}>
      {props.cards.map((c) => (
        <OfferedOne key={c.uid} card={c} zone={props.zone} size={size} {...(props.onLook === undefined ? {} : { onLook: props.onLook })} {...(props.onPoint === undefined ? {} : { onPoint: props.onPoint })} beside={props.beside === true} />
      ))}
    </div>
  );
}

type OfferedCard = { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number; readonly price?: number; readonly full?: number; readonly sold?: boolean; readonly tip?: { readonly title: string; readonly line: string }; /** The name it is looked at closer by, where taking it costs something (closer.tsx): a press brings it up and takes nothing. */ readonly at?: string };

/** One card offered: the control that takes it, its price under it, its upgrades in its held explanation. */
function OfferedOne(props: { readonly card: OfferedCard; readonly zone: string; readonly size: Size; readonly onLook?: (name: string) => void; readonly onPoint?: (uid: number) => void; readonly beside: boolean }) {
  const c = props.card, point = () => props.onPoint?.(c.uid);
  // A card bought is gone from the shelf, its place kept empty so the row does not move (T7 r5 p1, first-timer 5: it
  // stood in the row with its price greyed and an empty tooltip, and read as still for sale).
  if (c.sold === true) return <SoldPlace size={props.size} />;
  if (c.at !== undefined && props.onLook !== undefined)
    return (
      <span className="col" onPointerEnter={(e) => e.pointerType === "mouse" && point()} onFocus={point} style={{ alignItems: "center", gap: 4 }}>
        <LookAt at={c.at} label={cardLabel(c.face)} tip={c.tip ?? { title: cardLabel(c.face), line: c.key === null ? `You need ${c.price ?? 0} coin.` : "Take a closer look. Looking is free." }} hovers={!props.beside} onLook={props.onLook} style={BARE}>
          <PageCard face={faceOf(c.face, c.uid)} size={props.size} zone={props.zone} {...(props.onPoint === undefined ? {} : { words: LISTED.desk.words })} />
        </LookAt>
        {c.price !== undefined && <Price n={c.price} on={c.key} full={c.full} />}
      </span>
    );
  return (
    <ActionButton actionKey={c.key} style={{ ...BARE, minHeight: 0, minWidth: 0, textTransform: "none" }}>
      {/* No kind word: a trick said ATTACK on the reward and nothing in the hand (the rules looker's found 2). */}
      <PageCard face={faceOf(c.face, c.uid)} size={props.size} zone={props.zone} />
    </ActionButton>
  );
}

/** The empty place a card bought leaves on the shelf: a dashed outline the card's size, and its price's room under it. */
function SoldPlace(props: { readonly size: { readonly w: number; readonly h: number } }) {
  return (
    <span className="col" style={{ alignItems: "center", gap: 4 }}>
      <Sold style={{ width: props.size.w, height: props.size.h }} />
      <span style={{ height: 22 }} />
    </span>
  );
}

// ---- the run on the zine's page ---------------------------------------------------------------------------------------------

/** The run between fights: the act's page, its stops open now the ways on, the gods' offer beside it while it stands. */
function Run(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const map = layerOf(m).map;
  const band = bandOf(o);
  const whole = mapRoom(props.box), r = { w: whole.w, h: whole.h - (band === undefined ? 0 : band + PAD) };
  return (
    <>
      <KerbBar {...props} />
      <div data-region="run" style={{ position: "absolute", left: 0, top: 0, width: r.w, height: r.h }}>
        {o !== null && map !== undefined && <ZineMap map={map} open={stopsOpen(m.legal)} w={r.w} h={r.h} act={o.run.act} reads={readsOf(o.run, m.came)} bound={offTo(m.shown, m.obs)} />}
        {o !== null && (
          <div style={{ position: "absolute", left: 16, top: 12 }}>
            <PartNote part="bolt_cutters" relics={o.run.relics} />
          </div>
        )}
      </div>
      <BandOffer {...props} o={o} tail />
    </>
  );
}

/** The act's page over any page of the run (map-over.tsx). */
function MapDrawer(props: Props) {
  return <MapOver {...props}>{({ room, ...map }) => <ZineMap {...map} w={room.w} h={room.h} />}</MapOver>;
}

// ---- a Rest: rest, or fix a card --------------------------------------------------------------------------------------------

/** A Rest (map kind `rest`, core `choosingAt`): the place with what it offers in it (rest.tsx), and the gods' offer at its foot, as it stands at every Rest. */
function RestStop(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const band = bandOf(o);
  const { w, h } = props.box.size;
  return (
    <>
      <RestPlace things={restThings(o, m.legal, lastDoor(m))} pump={atPump(o)} room={{ w, h }} foot={kerbH(props.box)} health={{ hp: o.run.hp, max: o.run.maxHp }} {...(band === undefined ? {} : { band: band + PAD })}>
        <TurnedUp o={o} w={w} h={h - kerbH(props.box)} side="left" foot={band ?? 0} />
        <div style={{ position: "absolute", left: marginOf(w, false), top: 12 }}>
          <PartNote part="all_nighter" relics={o.run.relics} />
        </div>
      </RestPlace>
      <KerbBar {...props} />
      <BandOffer {...props} o={o} tail />
    </>
  );
}

/**
 * Where she is, behind a page between fights, darkened under its words as the ending's is: the Rest, a reward, the
 * Shop and the fix stood as pale tiles on a bare page while the fights and scenes were the look's (T7 r5 p1,
 * looker-screen 4, first-timer 11; LN518). Act 4's is the pump room: its one stop comes before the Last Park is seen. A
 * picture, never a control.
 */
export function PlaceBehind(props: { readonly o: Observation | null; readonly w: number; readonly h: number; readonly region: string; readonly foot?: number | undefined }) {
  const phone = useForm() === "phone";
  const pump = props.region === "rest" && atPump(props.o);
  return (
    <div data-region={`${props.region}-picture`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: props.w, height: props.h, overflow: "hidden", pointerEvents: "none" }}>
      <Art artKey={pump ? scenePictureKey("a4-rest", 1) : plateNow(props.o)} w={props.w} h={props.h} fit="cover" />
      <div style={{ position: "absolute", inset: 0, background: pump ? PUMP_DIM : PLACE_DIM }} />
      {/* A phone's Shop is cards from edge to edge: there they stand in its last row (phone/pages.tsx). */}
      {props.region !== "study" && !(phone && props.region === "fence") && <TurnedUp o={props.o} w={props.w} h={props.h} side="left" foot={props.foot ?? 0} />}
    </div>
  );
}
/** The page's ground over the place behind it: one pool of light in the middle, where the page's things are, and the dark all round it. */
const PLACE_DIM = "radial-gradient(62% 74% at 50% 48%, color-mix(in srgb, var(--back) 30%, transparent), color-mix(in srgb, var(--back) 64%, transparent) 55%, color-mix(in srgb, var(--back) 94%, transparent))";
/** The pump room's: its people are seen, and the choices stand clear of her. */
const PUMP_DIM = "color-mix(in srgb, var(--back) 25%, transparent)";
/** Whether she is at the run's last Rest, before the one fight of its last act. */
export const atPump = (o: Observation | null): boolean => (o?.run.act ?? 0) >= 4;

// ---- after a fight: the reward, and the offer beside it ----------------------------------------------------------------------

/** A part a fight pays has this much of the page across, and what is between a page's own things over each other, in px. */
const PRIZE_W = 320, APART = 18;
/** Her board under parts that hang there: how much of the page across, how high they hang with their words, and the smallest it is drawn, in px. */
const UNDER_PARTS = { board: 0.77, parts: 450, smallest: 520 } as const;
/**
 * The cards a fight pays, and her board under them, in px of the page as drawn (unit.ts; the owner's sheet, 2026-12-24): a
 * card's size, from the middle of one to the next, the least between two, where their feet stand, how far askew each hangs,
 * and what of one is its words and its strip (in px of a card 152 wide); her board, whose tail has the place for the next.
 * All of it 12 px lower than on the sheet, under the signs that stand at the page's corner now.
 */
const HANGS = { w: 301, h: 428, step: 466, least: 24, feet: 498, edge: 40, lean: [-0.5, 0.35, 0.6], line: { words: 79, strip: 38 }, board: { w: 1263, top: 542 } } as const;
/** Between two cards this far apart stands the coin the fight paid; closer, over them. */
const COIN_ROOM = 130;

/** The wall of the place she has just cleared, across the whole page over the kerb (docs/yard/only-skating/frame.md 4). */
export function Wall(props: { readonly w: number; readonly h: number }) {
  const { w, h } = props, box = useDesignBox(), k = Math.max(w / WALL_AT.of, box === null || box.form === "phone" ? 0 : unitOf(box));
  return <div data-region="reward-wall" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, pointerEvents: "none", background: `${WALL_LIT}, ${useThing("wall")} 50% ${WALL_AT.top * k}px / ${WALL_AT.w * k}px auto` }} />;
}
/** The light on it lies in the middle, where the page's things are; and how wide its picture is on a page `of` px, and how far over the page's top it begins (the owner's sheet, section 10). */
const WALL_LIT = "radial-gradient(120% 90% at 50% 40%, transparent 40%, rgba(9, 11, 16, .55))", WALL_AT = { w: 1800, of: 1728, top: -14 } as const;

function Reward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice === null ? [] : relicsOffered(choice);
  const fit = o === null || relics.length === 0 ? null : fitsOf(o);
  const raised = useRaised();
  // The run's first parts are given under the rail (sellers.tsx).
  if (o?.screen.view === "reward" && o.screen.opening === true && relics.length > 0)
    return (
      <>
        <FirstParts o={o} parts={relics} legal={legal} room={props.box.size} foot={kerbH(props.box)} />
        <KerbBar {...props} />
      </>
    );
  const { w, h } = props.box.size;
  if (choice?.choice === "thing")
    return (
      <>
        <StashPlace things={choice.options} legal={legal} room={{ w, h }} foot={kerbH(props.box)} behind={<TurnedUp o={o} w={w} h={h - kerbH(props.box)} side="left" foot={0} />} way={<Actions legal={legal} except={(l) => l.action.t === "takeThing"} moveOn={(l) => (l.action.t === "leaveRelic" ? "leave" : undefined)} />} />
        <KerbBar {...props} />
      </>
    );
  const k = unitOf(props.box), body = under(props), run = o?.run;
  // Her board ends where the tail begins, on a narrow page too.
  const boardW = Math.round(Math.min(HANGS.board.w * k, w - tailW(props.box) - HANGS.edge * k)), boardX = Math.min((w - boardW) / 2, w - tailW(props.box) - boardW);
  const skip = <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />;
  const page = (region: ReactNode): ReactNode => (
    <>
      <Wall w={w} h={h - kerbH(props.box)} />
      <KerbBar {...props} />
      {region}
      <TakeIt raised={raised} all={choice?.choice === "card" && choice.all === true}>{skip}</TakeIt>
    </>
  );
  // The fight just won, and the coin it paid, on each reward page it pays (T7 r2, first-timer 12; T7 r5 p1, first-timer 11,
  // looker-screen 10: a hard fight's part page had no heading).
  const plain = m.beaten == null && m.place == null, won = (at?: CSSProperties) => m.won != null && <FightWon coin={m.won} boss={m.beaten ?? null} paid={m.place ?? null} {...(at === undefined ? {} : { at })} />;
  if (choice?.choice === "card" && run !== undefined) {
    const n = choice.options.length, widest = Math.min(HANGS.w * k, (w - 2 * HANGS.edge * k - (n - 1) * HANGS.least * k) / n);
    const step = Math.min(HANGS.step * k, (w - 2 * HANGS.edge * k - widest) / Math.max(1, n - 1)), first = (w - (n - 1) * step) / 2;
    const beside = plain && n > 1 && step - widest >= COIN_ROOM * k, over = (m.won != null && !beside) || offerNotes(run, choice) > 0;
    const up = choice.options.findIndex((f) => take(f.card) === raised.up && raised.up !== null);
    return page(
      <div data-region="reward" style={{ position: "absolute", left: 0, top: 0, width: w, height: h - kerbH(props.box), ...unit(k) }}>
        {over && (
          <div className="col" style={{ position: "absolute", left: body.x, width: body.w, top: body.y, alignItems: "center", gap: APART }}>
            {!beside && won()}
            <OfferNotes run={run} choice={choice} />
          </div>
        )}
        <Hung cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} raised={raised} all={choice.all === true} says={choice.own === true ? "You keep one. The others go." : choice.all === true ? "All of them go into your deck." : "One of them goes into your deck."} at={(i) => first + i * step} size={{ w: widest, h: Math.min(HANGS.h * k, (widest * HANGS.h) / HANGS.w) }} feet={HANGS.feet * k} over={over ? body.y : null} />
        {beside && won({ left: first + step / 2, top: 150 * k, translate: "-50% 0" })}
        <div style={{ position: "absolute", left: boardX, top: HANGS.board.top * k + ((HANGS.board.w * k - boardW) * BOARD_HIGH) / 2, filter: `drop-shadow(0 ${10 * k}px ${12 * k}px #000a)` }}>
          <WallBoard deck={run.deck as unknown as readonly Owned[]} wide={boardW} next laid={up < 0 ? null : choice.options[up]!} />
        </div>
      </div>,
    );
  }
  // Parts hang with their words, and she has the rest under them.
  const head = m.won == null ? 0 : (plain ? 42 : 106) + APART, partsW = Math.min(body.w, relics.length * PRIZE_W);
  const left = Math.floor((body.h - head - UNDER_PARTS.parts - APART) / BOARD_HIGH), widest = Math.round(w * UNDER_PARTS.board), low = left >= widest ? widest : left < UNDER_PARTS.smallest ? 0 : left;
  return page(
    <Body region="reward" rect={body} style={{ gap: APART, ...unit(k) }}>
      {won()}
      {/* A part offered (a hard fight's, a boss's): its picture, name and what it does; beside it whoever it is of, who quits. */}
      {relics.length > 0 && (
        <div className="row" style={{ alignItems: "center", justifyContent: "center", gap: 40 }}>
          {relics.length === 1 && <QuitsHead relic={relics[0]!.relic} tall={Math.min(300, Math.round(body.h * 0.4))} />}
          <PrizeTray parts={relics} keep={keep} fit={(relic) => fit?.(relic) ?? null} wide={partsW} phone={false} raised={raised} />
        </div>
      )}
      {run !== undefined && low > 0 && <WallBoard deck={run.deck as unknown as readonly Owned[]} wide={low} next={false} />}
    </Body>,
  );
}

/** The cards themselves, each hung by its middle over one line of feet: under what stands `over` them they are as large as there is room for. */
function Hung(props: { readonly cards: readonly OfferedCard[]; readonly raised: Raised; readonly all: boolean; readonly says: string; readonly at: (i: number) => number; readonly size: Size; readonly feet: number; readonly over: number | null }) {
  const { size, feet, raised } = props, row = useRef<HTMLDivElement>(null), [top, setTop] = useState(feet - size.h);
  // What stands over them has the height its words ask, which only the page knows.
  useLayoutEffect(() => {
    const over = row.current?.previousElementSibling as HTMLElement | null;
    setTop(props.over === null || over === null ? feet - size.h : Math.max(feet - size.h, props.over + over.offsetHeight + APART));
  }, [feet, props.over, size.h]);
  const high = feet - top, wide = (size.w * high) / size.h;
  return (
    <div ref={row} data-zone={ZONE.reward} data-glide="">
      {props.cards.map((c, i) => (
        <Raise key={c.uid} k={c.key} raised={raised} all={props.all} name={cardLabel(c.face)} line={props.says} at={{ position: "absolute", left: props.at(i) - wide / 2, top, width: wide, height: high }}>
          <PageCard face={faceOf(c.face, c.uid)} size={{ w: wide, h: high }} zone={ZONE.reward} even={{ lean: HANGS.lean[i % HANGS.lean.length]!, line: HANGS.line }} />
        </Raise>
      ))}
    </div>
  );
}

/** Her board under what is offered. While a sticker over it is pointed at, the dashed place on its tail has that sticker's cut, and the one she has chosen lies there (`laid`). */
export function WallBoard(props: { readonly deck: readonly Owned[]; readonly wide: number; readonly next: boolean; readonly laid?: CardFaceView | null }) {
  const [cut, setCut] = useState<readonly Kind[]>([]), here = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = here.current?.closest<HTMLElement>('[data-region="reward"]');
    if (page == null || !props.next) return;
    const point = (e: Event): void => {
      const on = (e.target as Element).closest(`[data-zone="${ZONE.reward}"] button`)?.querySelector("[data-cut]")?.getAttribute("data-cut") ?? "plain";
      setCut(on === "plain" ? NO_CUT : (on.split("-") as Kind[]));
    };
    page.addEventListener("pointerover", point);
    page.addEventListener("focusin", point);
    return () => (page.removeEventListener("pointerover", point), page.removeEventListener("focusin", point));
  }, [props.next]);
  return (
    <div ref={here} style={{ flex: "none" }}>
      <HerBoard deck={props.deck} wide={props.wide} next={props.next ? (props.laid == null ? cut : { ...props.laid, uid: 0 }) : null} />
    </div>
  );
}
const NO_CUT: readonly Kind[] = [];

/** How large a beaten boss lies beside its name. */
const FELLED = { desk: 240, phone: 84 } as const;
/** One painted as he lies (`felled.<foe>`, fetched with the rest of a run's pictures): how high, as a share of that, over the edges of his room. */
const PAINTED = 0.62;
/** One painted with all that is round it hangs on the wall as a print: larger, so high as a share of that, and so much of itself up from the row its name is in, clear of what is offered under it. A phone's page begins under its four signs and cuts off what is higher. */
const PRINTS: ReadonlySet<string> = new Set(["town_clock"]);
const PRINT = { desk: { tall: 0.84, up: 0.13 }, phone: { tall: 0.86, up: 0 } } as const;

/**
 * A beaten boss as he lies. A picture, never a control. One with no painting of it is the figure's standing pose, tipped
 * over, which the fight has already brought: the pose for a blow is a second large file that a slow line may still be
 * fetching here.
 */
function Felled(props: { readonly enemy: string; readonly phone: boolean }) {
  // By the figure he is, whichever way he fought.
  const who = looksLike(props.enemy), px = props.phone ? FELLED.phone : FELLED.desk, painted = useStore().game.art.picture(`felled/${who}`);
  if (painted !== null && PRINTS.has(who)) {
    const print = props.phone ? PRINT.phone : PRINT.desk, tall = Math.round(px * print.tall), over = (tall - px * 0.44) / 2, up = tall * print.up;
    return (
      <span aria-hidden="true" data-felled={props.enemy} style={{ flex: "none", height: px * 0.44, marginRight: px * 0.05 }}>
        <img src={painted} alt="" draggable={false} style={{ display: "block", height: tall, width: "auto", maxWidth: "none", margin: `${-over - up}px 0 ${up - over}px`, border: `${Math.max(2, Math.round(px * 0.022))}px solid var(--paper)`, rotate: "-2deg", boxShadow: "0 6px 16px rgba(0,0,0,.55)" }} />
      </span>
    );
  }
  if (painted !== null)
    return (
      <span aria-hidden="true" data-felled={props.enemy} style={{ flex: "none", height: px * 0.44, display: "flex", alignItems: "center" }}>
        <img src={painted} alt="" draggable={false} style={{ height: px * PAINTED, width: "auto", maxWidth: "none", margin: `${-px * (PAINTED - 0.44) / 2}px 0` }} />
      </span>
    );
  return (
    <span aria-hidden="true" data-felled={props.enemy} style={{ display: "block", position: "relative", flex: "none", width: px * 0.62, height: px * 0.44, overflow: "visible" }}>
      <span style={{ position: "absolute", left: "50%", top: "50%", width: px * PERSON_CANVAS.aspect, height: px, transform: "translate(-50%, -50%) rotate(82deg)" }}>
        <Art artKey={`char/${who}/idle`} w={Math.round(px * PERSON_CANVAS.aspect)} h={px} fit="contain" />
      </span>
    </span>
  );
}

/**
 * The coin a fight paid, and which boss is down with the boss lying beside it. A fight that was no boss's says no more: its
 * words are there for who hears the page. `at`: where between two stickers it stands on the wall, in px from the page's body.
 */
export function FightWon(props: { readonly coin: number; /** Where on the wall it stands by itself, and not in a row over what is offered. */ readonly at?: CSSProperties; readonly boss?: Beaten | null; /** What its place paid for the trick, in the stamp every pay of a trick wears; alone, where this page is there for it. */ readonly paid?: PlacePaid | null; readonly phone?: boolean }) {
  const boss = props.boss ?? null, paid = props.paid ?? null, large = props.at !== undefined;
  const glyph = props.phone === true ? (large ? 24 : 20) : large ? 34 : 24;
  if (paid !== null && paid.here !== null)
    return (
      <h2 data-region="won" style={{ display: "inline-flex", margin: 0, flexShrink: 0 }}>
        <PlacePays paid={paid} large phone={props.phone === true} />
      </h2>
    );
  return (
    <h2 data-region="won" className="display" style={{ display: "inline-flex", alignItems: "center", gap: props.phone === true ? 8 : 10, fontSize: props.phone === true ? "var(--fs-lg)" : boss === null ? "var(--fs-xl)" : 44, ...(props.phone === true ? { margin: 0, flexShrink: 0 } : {}), textShadow: "0 2px 0 var(--game-ink)", ...(large ? { position: "absolute", margin: 0, fontSize: props.phone === true ? 30 : 44, lineHeight: 1, color: "var(--game-brass)", rotate: "-5deg", ...props.at } : {}) }}>
      {boss !== null && <Felled enemy={boss.enemy} phone={props.phone === true} />}
      {boss === null ? <span className="sr-only">Fight won</span> : `${boss.name.charAt(0).toUpperCase()}${boss.name.slice(1)} is down`}
      {props.coin > 0 && (
        <span role="img" aria-label={`${props.coin} coin`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <Glyph name="gold" size={glyph} />+{props.coin}
        </span>
      )}
      {paid !== null && <PlacePays paid={paid} phone={props.phone === true} />}
    </h2>
  );
}

// ---- Wheels's cart: the Shop ------------------------------------------------------------------------------------------------

/** The room between the Shop's shelves and between the groups on one, the height of the parts' shelf, of a group's word and a card's price. */
const SHELF = { gap: 14, between: 40, parts: 162, label: 24, price: 26 } as const;
/** The Shop's cards: the narrowest one that has a place beside the shelves for the one pointed at, how wide that place is, and one with no such place at the least. */
const SHOP_CARD = { reads: 140, beside: [230, 300], least: 120, tall: 1.5 } as const;
/**
 * The Shop's cards as large as two shelves of them, their words and prices, and the parts' shelf fit in the page's room;
 * how wide the place beside the shelves is where the one pointed at stands large, 0 in a room too narrow for it; and how high
 * the parts' shelf is, which gives where the cards are at their least, so that the first shelf begins under the page's signs.
 */
export function shopCard(r: Size): Size & { readonly beside: number; readonly parts: number } {
  const h = Math.floor(Math.min(cardMost(r.h), (r.h - SHELF.parts - 2 * SHELF.gap) / 2 - SHELF.label - SHELF.price));
  const across = (room: number) => Math.min(Math.floor((h * CARD.w) / CARD.h), Math.floor((room - SHELF.between - 6 * CARD_GAP) / 7));
  const beside = Math.round(Math.max(SHOP_CARD.beside[0], Math.min(SHOP_CARD.beside[1], r.w * 0.18))), w = across(r.w - beside - SHELF.between);
  if (w >= SHOP_CARD.reads) return { w, h: Math.min(h, Math.round(w * SHOP_CARD.tall)), beside, parts: SHELF.parts };
  const alone = Math.max(SHOP_CARD.least, across(r.w)), high = Math.round((alone * CARD.h) / CARD.w);
  return { w: alone, h: high, beside: 0, parts: Math.min(SHELF.parts, Math.floor(r.h) - 2 * (SHELF.gap + SHELF.label + high + SHELF.price)) };
}

/**
 * Wheels's cart, on three shelves: the parts; the cards a fight could offer with the ones sold only here; then the ones she
 * has fixed and the tile that takes a card out of the deck. More, and other things, than after a fight (the owner, 2026-12-19:
 * "the card selection is just the same 3 cards you'd get after a fight but you're also paying money"). The cart stays open
 * until she leaves it.
 */
function Shop(props: Props) {
  const m = props.model;
  const shop = shopOf(m);
  const r = under(props);
  const size = shopCard(r), shelves = size.beside === 0 ? r : { ...r, w: r.w - size.beside - SHELF.between };
  const [on, setOn] = useState<number | null>(null);
  const [dear, setDear] = useState(false);
  const seen = shop === null ? undefined : [...shop.offered, ...shop.only, ...shop.fixed].find((c) => c.uid === on && !c.sold);
  // She stands as high as the lowest shelf and the room over it (higher, her head was before a price at 1728 and at 1366),
  // between that shelf and the tail: her cart is not to lie under the tail.
  const lowest = shelves.x + (shelves.w + 4 * size.w + 2 * CARD_GAP + SHELF.between) / 2, tail = tailW(props.box);
  const wheels = Math.min(props.box.size.h * 0.36, SHELF.label + size.h + SHELF.price + SHELF.gap, (props.box.size.w - tail - lowest) / 1.3);
  /** A group of a shelf; nothing at all, its sign included, where a run is sold none of them (deals/the-same-ten.ts). */
  const cards = (of: readonly ShelfCard[], look: (name: string) => void, shelf: "offered" | "only" | "fixed") =>
    of.length > 0 && (
      <ShelfGroup shelf={shelf}>
        <Offered zone={ZONE.shop} size={size} onLook={look} onPoint={setOn} beside={size.beside > 0} cards={of.map((c) => ({ ...c, at: shelfName.card(c.face) }))} />
      </ShelfGroup>
    );
  return (
    <>
      <PlaceBehind o={pageObs(m)} w={props.box.size.w} h={props.box.size.h - kerbH(props.box)} region="fence" />
      <WheelsAtTheCart shop={shop} tall={wheels} dear={dear} style={{ position: "absolute", right: tail, bottom: kerbH(props.box) }} />
      <KerbBar {...props} />
      {shop !== null && (
        <ShopWithDeck
          shop={shop}
          room={props.box.size}
          foot={kerbH(props.box)}
          onDear={setDear}
          page={(open, look) => (
            <>
            {/* Over her, beside the shelves and on none of them. */}
            {seen !== undefined && size.beside > 0 && (
              <div style={{ position: "absolute", left: shelves.x + shelves.w + SHELF.between, top: r.y, width: size.beside, height: r.h - wheels, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Large card={{ face: faceOf(seen.face, seen.uid) }} room={{ w: size.beside, h: r.h - wheels - SHELF.gap }} zone={ZONE.shop} />
              </div>
            )}
            <Body region="fence" rect={shelves} style={{ gap: SHELF.gap }}>
              <PartsForSale parts={shop.parts} h={size.parts} onLook={look} />
              {shop.offered.length + shop.only.length > 0 && (
                <Shelf>
                  {cards(shop.offered, look, "offered")}
                  {cards(shop.only, look, "only")}
                </Shelf>
              )}
              {(shop.fixed.length > 0 || shop.takesOut) && (
                <Shelf>
                  {cards(shop.fixed, look, "fixed")}
                  {shop.takesOut && (
                    <ShelfGroup shelf="out">
                      <TakeOutTile takeOut={shop.takeOut} size={size} onOpen={open} />
                    </ShelfGroup>
                  )}
                </Shelf>
              )}
            </Body>
            <Actions legal={m.legal} except={(l) => l.action.t === "buyCard" || l.action.t === "buyRelic" || l.action.t === "removeCard"} moveOn={(l) => (l.action.t === "leaveFence" ? "leave" : undefined)} />
            </>
          )}
        />
      )}
    </>
  );
}

/** Wheels, whose cart the Shop is, by it and turned to what she sells: glad as something is bought, worried while a thing too dear is looked at (`dear`) and as it is put down. Nowhere on a page with no room for her. */
export function WheelsAtTheCart(props: { readonly shop: ShopRead | null; readonly tall: number; readonly dear: boolean; /** To her right is what she sells. */ readonly turned?: boolean; readonly style?: CSSProperties }) {
  const { shop, dear, turned = false } = props, [mood, says] = useWheelsMood();
  const bought = shop === null ? 0 : [...shop.offered, ...shop.only, ...shop.fixed, ...shop.parts].filter((x) => x.sold).length + (shop.takesOut && shop.takeOut === null ? 1 : 0);
  const had = useRef({ bought, dear });
  useEffect(() => {
    const was = had.current;
    had.current = { bought, dear };
    if (bought > was.bought) says("glad");
    else if (dear !== was.dear) says("worried", dear ? null : undefined);
  }, [bought, dear, says]);
  return props.tall < 80 ? null : <WheelsStands page="shop" tall={props.tall} mood={mood} turned={turned} {...(props.style === undefined ? {} : { style: props.style })} />;
}

/** A shelf of the cart: its groups side by side, each under its word. */
function Shelf(props: { readonly children: ReactNode }) {
  return (
    <div className="row" style={{ gap: SHELF.between, alignItems: "flex-start", justifyContent: "center", flexWrap: "nowrap" }}>
      {props.children}
    </div>
  );
}
function ShelfGroup(props: { readonly shelf: "offered" | "only" | "fixed" | "out"; readonly children: ReactNode }) {
  const tip = useTip({ title: "Fixed", line: "These cards are Fixed already: you buy them as they are after a Fix." }, { focusable: false });
  return (
    <div className="col" data-shelf={props.shelf} style={{ gap: 4, alignItems: "center" }}>
      {/* The wrench over those that come Fixed. */}
      <span {...(props.shelf === "fixed" ? tip : {})} style={{ height: SHELF.label - 4, display: "inline-flex", alignItems: "center" }}>
        {props.shelf === "fixed" && <Glyph name="upgrade" size={SHELF.label - 4} />}
      </span>
      {props.children}
    </div>
  );
}

// ---- the fix (the template's Study) -----------------------------------------------------------------------------------------

function Fix(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const study = o?.screen.view === "study" ? o.screen : null;
  const back = study?.back === true;
  const finish = legal.find((l) => l.action.t === "finishStudy");
  const r = under(props);
  return (
    <>
      <PlaceBehind o={o} w={props.box.size.w} h={props.box.size.h - kerbH(props.box)} region="study" />
      <KerbBar {...props} />
      <WithCloser
        room={props.box.size}
        zone={ZONE.fix}
        find={(name) => fixCloser(m, name)}
        page={(look) => (
          <>
          <Body region="study" rect={r}>
            {study !== null && <WorkAsked study={study} paid={m.place ?? null} />}
            {study !== null && <FixNotes o={o!} />}
            {study !== null && <CardList zone={ZONE.fix} room={{ w: r.w, h: r.h }} onLook={look} cards={fixList(o!, study)} />}
          </Body>
          {/* While no card is fixed at a stop of one thing or another, finishing goes back to its choices (StudyView.back). */}
          <Actions legal={legal} except={(l) => isWork(l) || (back && l.action.t === "finishStudy")} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />
          {back && finish !== undefined && (
            <Tail>
              <ActionButton actionKey={finish.key} moveOn="back">
                <OnTail word="Back" />
              </ActionButton>
            </Tail>
          )}
          </>
        )}
      />
    </>
  );
}

/** What this page does to a card: fixes it, takes it out or makes another of it. */
export const workOf = (s: StudyView): DeckWork => (s.does === undefined || s.does === "letGo" || s.does === "leavePiece" ? "upgrade" : s.does);
export const isWork = (l: Legal<Shape>): boolean => l.action.t === "upgrade" || l.action.t === "removeCard" || l.action.t === "copyCard";

/** What a Stash, a boss or a part of hers asks of her deck, over it: the glyph and how many are left to do. A Rest's fix asks nothing: she chose it there. */
export function WorkAsked(props: { readonly study: StudyView; /** Whose pay it is, where a fight's place asks. */ readonly paid: PlacePaid | null; readonly phone?: boolean }) {
  const { study } = props;
  if (study.paid !== true || study.left <= 0) return null;
  const work = WORK[workOf(study)];
  return (
    <h2 data-region="work-asked" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 10, margin: 0, fontSize: props.phone === true ? "var(--fs-lg)" : "var(--fs-xl)", flexShrink: 0 }}>
      <Glyph name={work.glyph} size={props.phone === true ? 20 : 28} />
      {work.ask(study.left)}
      {study.costs !== undefined && <Costs n={study.costs} />}
      {props.paid !== null && <PlacePays paid={props.paid} phone={props.phone === true} />}
    </h2>
  );
}

/** The key that does the page's work to a card of the deck, or null where it cannot be done; and the name the card is looked at by. */
export const fixKey = (m: Model, uid: number): ActionKey | null => m.legal.find((l) => isWork(l) && "card" in l.action && l.action.card === uid)?.key ?? null;
export const fixName = (uid: number, does: DeckWork): string => `${WORK[does].act}:${uid}`;

/** The deck as a page works on it: at a fix each card as it becomes, its new words marked, and as it is. */
export function fixList(o: Observation, study: StudyView): readonly Listed[] {
  const does = workOf(study);
  return study.upgrades.map((c) => {
    const was = does === "upgrade" ? o.run.deck.find((d) => d.uid === c.uid) : undefined, face = faceOf(c, c.uid), at = fixName(c.uid, does);
    return was === undefined ? { uid: c.uid, face, at } : { uid: c.uid, face: fixedFrom(faceOf(was), face), now: faceOf(was), at, tip: fixWords(was, c) };
  });
}

/** A card looked at before it is worked on: as it is, then, where it is fixed, as it becomes, its new words marked. */
export function fixCloser(m: Model, name: string): CloseUp | null {
  const o = pageObs(m);
  if (o?.screen.view !== "study") return null;
  const does = workOf(o.screen);
  const now = o.screen.upgrades.find((c) => fixName(c.uid, does) === name);
  if (now === undefined) return null;
  const it = fixList(o, o.screen).find((c) => c.uid === now.uid)!, was = it.now;
  return {
    key: fixKey(m, now.uid),
    show: { cards: was === undefined ? [it.face] : [was, it.face] },
    stays: was === undefined ? "stands" : "turns",
    free: does !== "remove" && o.screen.costs === undefined,
    take: { word: WORK[does].take, ...(o.screen.costs === undefined ? {} : { costs: <OnTailCosts n={o.screen.costs} /> }) },
  };
}

/**
 * A fix's words: what the upgrade changes, its cost and its words as they are now and as they become. T7 r5 p1
 * (first-timer 12): the Fix page drew the upgraded faces alone, and its tip said only "UPGRADE KICK TURN", so Long Rail+
 * read as Long Rail but for its cost, with nothing to say what changed.
 */
export function fixWords(was: Pick<CardFaceView, "name" | "tierMark" | "cost" | "text"> | null, now: Pick<CardFaceView, "name" | "tierMark" | "cost" | "text">): { readonly title: string; readonly line: string } {
  const title = `Fix ${cardLabel(was ?? now)}`;
  if (was === null) return { title, line: `It becomes ${cardLabel(now)}: ${now.text}` };
  const cost = was.cost !== now.cost && was.cost !== null && now.cost !== null ? `It costs ${now.cost} energy, not ${was.cost}.` : "";
  const words = was.text !== now.text ? `Now: ${now.text} Before: ${was.text}` : "";
  return { title, line: [cost, words].filter((x) => x !== "").join(" ") || `It becomes ${cardLabel(now)}.` };
}

// ---- the end of the run -----------------------------------------------------------------------------------------------------


/**
 * What is said over a run lost in an act (the bible's `loss/act-<n>`; story 8.6), by the dark gods; null for an act whose
 * loss is told with no words: every act but the last, where what they have done to her cannot be seen.
 */
export function lossLine(act: number): { readonly by: string; readonly text: string } | null {
  const text = story.strings?.find((x) => x.path === `loss/act-${act}`)?.text;
  return text === undefined ? null : { by: GODS_SAY, text };
}

/**
 * Where a lost run fell, in a line: the act by its number and name, and which of the act's fights she fell in, counted by
 * the fights she stood on there (the map's stops taken whose kind is a fight). Null with no map. T7 r6 (looker-screen 7,
 * first-timer 6): a run lost in Act 1 or 2 ended on "You lost" and TITLE alone, no word of how far she got.
 */
export function lossWhere(o: Pick<Observation, "run"> | null): string | null {
  const map = o?.run.map;
  if (o === null || map === undefined) return null;
  const glyphs = mapGlyphs(game);
  const fights = map.stops.filter((x) => x.been === "taken" && ["fight", "hard", "boss"].includes(glyphs[x.kind] ?? "")).length;
  const act = o.run.act;
  const name = placeNow(o);
  const where = name === null ? `Act ${act}` : `Act ${act}, ${name}`;
  return fights > 0 ? `${where}. She fell in fight ${fights}.` : `${where}.`;
}

/** The dark gods as a line's speaker. */
const GODS_SAY = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");

/**
 * The end of the run: the act's own place behind it, darkened under the words, and on a loss the line the story keeps
 * for that act (T7 r1 p1 fixer, 2026-12-15; the lookers' found 8 and 16: a bare "You lost" on slate). A won run's
 * pictures, the ending its last act chose, play over it first (`overPictures`).
 */
function Ending(props: Props) {
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const act = o?.run.act ?? 1;
  const said = won ? null : lossLine(act);
  // A Last Park win names the ending it played (the bible's title: "Free and Clear", "Down at Last").
  const ending = won ? (props.model.ending ?? null) : null;
  const named = ending === null ? null : (story.scenes.find((x) => x.key === ending)?.title ?? null);
  const { w, h } = props.box.size;
  // While the ending's pictures play over it, the page under the panel draws its place alone: its words are said once
  // the last picture is gone on from (T7 r5 p1: the secret ending's first picture counted "You won Free and Clear TITLE"
  // under the panel, 21 words over the ending's 20).
  const playing = props.model.scene < overPictures(props.model).length;
  return (
    <Body region="ending" rect={{ x: 0, y: 0, w, h }}>
      {won && (
        <div data-region="ending-picture" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
          <Art artKey={isUnder(o) ? PLATE.undercity : ART.plate(act)} w={w} h={h} fit="cover" />
          {/* The page's own ground laid over it, so its words read as they did on the bare page. A lost run's page has its own picture (end.tsx). */}
          <div style={{ position: "absolute", inset: 0, background: "var(--back)", opacity: 0.72 }} />
        </div>
      )}
      {!playing && <EndingPage model={props.model} send={props.send} box={props.box} said={said} named={named} where={won ? null : lossWhere(o)} plate={isUnder(o) ? PLATE.undercity : ART.plate(act)} />}
    </Body>
  );
}

/** The desk's pages between two fights, by the views' names (laid.tsx, which asks for this file once the first fight stands). */
export const DESK_PAGES: PagesBetween = { run: Run, reward: Reward, rest: RestStop, fence: Shop, study: Fix, ending: Ending, deck: DeckDrawer, draw: DrawDrawer, discard: DiscardDrawer, map: MapDrawer };
