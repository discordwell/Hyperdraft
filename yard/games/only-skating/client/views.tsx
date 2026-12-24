// Only Skating's pages (packages/shell/src/game.ts `Views`): the run between fights on the zine's page (grid.tsx), the
// fight (fight.tsx, over the stage table.tsx stands), the reward, a Rest's choice of rest or fix, Wheels's cart (the
// Shop) and the fix (the template's Study), the ending, the deck and map drawers, and a scene the run plays over any of
// them. Wherever the observation lists the dark gods' offer (shape.tsx `offerOf`: the reward after the first fight, the
// opening stash, the page after it, a Rest) it is drawn there with offer.tsx. Every page of a run carries the run bar
// (bar.tsx). Every legal action has one control on its page, and a page with one way on draws it as the way on.
//
// T7 r5 (unit pages, 2026-12-20): the pages wear the kept look, `vigil` (packet-vigil.md section 7): the home under the
// oldest rail with Velvet on it, her shadow bigger than she is, and Wheels with her cart; every card offered or chosen
// shows its upgrades when its explanation is held, by a right click or a finger (the shell's; LN528); the Shop lays out every card the pack puts
// there (LN538); a lost run says its act's line where the story keeps one (`loss/act-<n>`, LN555). On a phone box each
// view draws the phone's page where phone/pages.tsx gives one, and the fight phone/fight.tsx's (shape.tsx
// `PhonePages`; LN4011 to LN4014).

import type { ComponentType, CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardFaceView, DeckWork, Observation, StudyView } from "../../../packages/core/src/index.ts";
import { relicsOffered } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, Route, View, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { placeNow } from "./bar.tsx";
import { KERB_H, Tail } from "./kerb.tsx";
import { KerbBar } from "./kerb-bar.tsx";
import { FixNotes, OfferNotes, PartNote, offerNotes } from "./pops.tsx";
import { PAGE_CARD, cardMost, pickSize } from "./page-card.ts";
import { PageCard } from "./pick.tsx";
import { Cover } from "./cover.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { BOARDS_DRESS } from "./skin/boards.tsx";
import { EndingPage } from "./end.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { PhoneFight } from "./phone/fight.tsx";
import { PHONE_PAGES } from "./phone/pages.tsx";
import type { CloseUp } from "./closer.tsx";
import type { Listed } from "./card-list.tsx";
import { CardList, DrawerList, LISTED, Large } from "./card-list.tsx";
import { BARE, LETTER, LookAt, WithCloser } from "./closer.tsx";
import { ZineMap, lastDoor, layerOf, mapGlyphs, readsOf, stopsOpen } from "./grid.tsx";
import { Offer, blessingCloser, deckTricks, WalkOn, offerParts } from "./offer.tsx";
import type { Beaten, EndingKey, Kind, Model, PhonePages, PlacePaid, Shape, SkateObs } from "./shape.tsx";
import { ART, PLATE, TERM, ZONE, isUnder, offerOf, pageObs, plateNow, readHub } from "./shape.tsx";
import type { ShelfCard, Size } from "./shop.tsx";
import type { Owned } from "./her-board.tsx";
import { BOARD_HIGH, HerBoard } from "./her-board.tsx";
import { Costs, PartsForSale, Price, ShopWithDeck, TakeOutTile, shelfName, shopOf } from "./shop.tsx";
import { bibleScene, pictureOf, scenePictureKey } from "./slice.tsx";
import { Barred } from "./barred.tsx";
import { fitsOf } from "./fit.tsx";
import type { Figure } from "./quits.tsx";
import { QuitsHead, Standing } from "./quits.tsx";
import { RestPlace, restThings } from "./rest.tsx";
import { HOME_PEOPLE, PERSON_CANVAS, FirstParts, PrizeTray } from "./sellers.tsx";
import { fixedFrom } from "./signs.tsx";
import { PlacePays } from "./spot-board.tsx";
import { StashPlace, WORK } from "./stash.tsx";
import { TurnedUp } from "./trace.tsx";
import { faceOf, sceneOf } from "./table.tsx";
import { offTo } from "./ways.ts";
import { marginOf } from "./margins.ts";

type Props = ViewProps<Shape>;

/** What a page keeps over and under what stands on it, and between two of them; its sides are the margin's (margins.ts). */
const PAD = 16;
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

/** The region over the kerb, less a band of `bottom` px at its foot. */
const under = (props: Props, opts: { readonly bottom?: number } = {}): Rect => {
  const { w, h } = props.box.size, x = marginOf(w, false);
  return { x, y: PAD, w: w - 2 * x, h: h - KERB_H - 2 * PAD - (opts.bottom === undefined ? 0 : opts.bottom + PAD) };
};

/** The band at the page's foot the gods' offer takes while it stands. */
const bandOf = (o: SkateObs | null): number | undefined => (offerOf(o).length > 0 ? OFFER_BAND : undefined);

/** The gods' offer in its band at the page's foot; nothing with none. */
function BandOffer(props: Props & { readonly o: SkateObs | null; /** The page has no way on of its own: this one's is the tail. */ readonly tail?: boolean }) {
  const o = props.o;
  if (o === null || bandOf(o) === undefined) return null;
  const { w, h } = props.box.size;
  const x = marginOf(w, false) + PAD, rect = { x, y: h - KERB_H - PAD - OFFER_BAND, w: w - 2 * x, h: OFFER_BAND };
  const offer = { offer: offerOf(o), gods: o.gods, act: o.run.act, deck: deckTricks(o), rect };
  return <WithCloser room={props.box.size} zone="offer" find={(key) => blessingCloser(offer, key)} page={(look) => (props.tail === true ? <><Offer {...offer} walkApart onLook={look} /><WalkTail offer={offer.offer} /></> : <Offer {...offer} onLook={look} />)} />;
}

/** The way past the gods' offer, on the tail. */
export function WalkTail(props: { readonly offer: Parameters<typeof offerParts>[0] }) {
  const { walk } = offerParts(props.offer);
  return walk === null ? null : (
    <Tail small>
      <WalkOn k={walk} row={false} />
    </Tail>
  );
}

/** Every legal action a page draws no other control for, each with its plain word, on the tail over the kerb's right end: a page's way on. */
function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  const ways = props.legal.filter((l) => !isOffer(l) && props.except?.(l) !== true);
  if (ways.length === 0) return null;
  return (
    <Tail>
      {ways.map((l) => (
        <ActionWay key={l.key} l={l} moveOn={props.moveOn?.(l)} offerOpen={props.legal.some(isOffer)} />
      ))}
    </Tail>
  );
}

/**
 * A way on, with what it does and what it leaves open (T7 r5 p1, first-timer 9: Leave, tipped "LEAVE THEM", and Walk on
 * stood on the stash's first page, and neither said whether the other choice stayed).
 */
function ActionWay(props: { readonly l: Legal<Shape>; readonly moveOn: string | undefined; readonly offerOpen: boolean }) {
  const name = useStore().nameOf(props.l.key);
  const said = WAY_LINE[props.l.action.t];
  const word = WORD[props.l.action.t] ?? name.charAt(0).toUpperCase() + name.slice(1);
  const tip = useTip({ title: word, line: said === undefined ? `${name.charAt(0).toUpperCase()}${name.slice(1)}.` : `${said}${props.offerOpen ? ` ${OFFER_STAYS}` : ""}` });
  return (
    <ActionButton actionKey={props.l.key} moveOn={props.moveOn} tip={tip} style={{ textTransform: "none" }}>
      <ActionName k={props.l.key} t={props.l.action.t} />
    </ActionButton>
  );
}

/** What each way on does, said on its tooltip. */
const WAY_LINE: Readonly<Record<string, string>> = { skipCard: "Take none of these cards.", leaveRelic: "Take none of them.", leaveFence: "Leave the shop and go on.", finishStudy: "You're done here." };
/** Said on a way on beside the gods' offer: it stays open (core: moving on turns it down). */
export const OFFER_STAYS = "The dark gods' offer stays open until you move on.";

/** A way on's plain word: Skip, Leave, Done; any other by the engine's name for it. */
function ActionName(props: { readonly k: ActionKey; readonly t: string }) {
  const name = useStore().nameOf(props.k);
  const word = WORD[props.t] ?? name.charAt(0).toUpperCase() + name.slice(1);
  return <span data-action-label={props.k}>{word}</span>;
}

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
        <LookAt at={c.at} label={c.face.name} tip={c.tip ?? { title: c.face.name, line: c.key === null ? `You need ${c.price ?? 0} coin.` : "Take a closer look. Looking is free." }} hovers={!props.beside} onLook={props.onLook} style={BARE}>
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
    <span className="col" data-sold="" aria-hidden="true" style={{ alignItems: "center", gap: 4 }}>
      <span style={{ width: props.size.w, height: props.size.h, boxSizing: "border-box", border: "var(--stroke) dashed var(--line)", borderRadius: 8, opacity: 0.5 }} />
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
  const r = under(props, band === undefined ? {} : { bottom: band });
  return (
    <>
      <KerbBar {...props} map={false} />
      <div data-region="run" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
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

/** The act's page, opened over any page (the map drawer): looked at, nothing taken from it. */
function MapDrawer(props: Props) {
  const o = pageObs(props.model);
  const map = layerOf(props.model).map;
  if (o === null || map === undefined) return null;
  // The drawer is a column at the page's side (the shell's Drawer, at most 384 wide): the act runs down it.
  return <ZineMap map={map} open={{}} w={320} h={Math.max(480, props.box.size.h - 140)} act={o.run.act} reads={readsOf(o.run, props.model.came)} />;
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
      <RestPlace things={restThings(o, m.legal, lastDoor(m))} pump={atPump(o)} room={{ w, h }} foot={KERB_H} health={{ hp: o.run.hp, max: o.run.maxHp }} {...(band === undefined ? {} : { band: band + PAD })}>
        <TurnedUp o={o} w={w} h={h - KERB_H} side="left" foot={band ?? 0} />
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

/** The heights round a page's offered cards: the coin a fight paid, a boss lying down beside his name, what her parts say, parts that hang with their words; and the column's gap. */
const ROUND_CARDS = { won: 42, down: 106, note: 46, parts: 450, gap: 18 } as const;
/** On the wall, in shares of the page's width: her board, the most and the least room between two stickers, and the smallest her board is drawn, in px. */
const WALL = { board: 0.77, between: 150, least: 24, smallest: 520 } as const;
/** Between two stickers this far apart stands the coin the fight paid; closer, over them. */
const COIN_ROOM = 110;
/** A part a fight pays has this much of the page across. */
const PRIZE_W = 320;

/** The wall of the place she has just cleared, across the whole page over the kerb (docs/yard/only-skating/frame.md 4). */
export function Wall(props: { readonly w: number; readonly h: number }) {
  const { w, h } = props;
  return (
    <div data-region="reward-wall" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "none" }}>
      <Art artKey="thing/wall" w={w} h={h} fit="cover" style={{ width: "100%", height: "100%", scale: "1.03" }} />
      <div style={{ position: "absolute", inset: 0, background: WALL_LIT }} />
    </div>
  );
}
/** The light on it lies in the middle, where the page's things are. */
const WALL_LIT = "radial-gradient(70% 90% at 50% 46%, transparent 55%, color-mix(in srgb, var(--back) 62%, transparent))";

function Reward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice === null ? [] : relicsOffered(choice);
  const fit = o === null || relics.length === 0 ? null : fitsOf(o);
  const band = bandOf(o);
  const body = under(props, band === undefined ? {} : { bottom: band });
  // The run's first parts are given under the rail (sellers.tsx).
  if (o?.screen.view === "reward" && o.screen.opening === true && relics.length > 0)
    return (
      <>
        <FirstParts o={o} parts={relics} legal={legal} room={props.box.size} foot={KERB_H} />
        <KerbBar {...props} />
      </>
    );
  const { w, h } = props.box.size;
  // What stands over the cards, and her board under them, each with the column's gap: they have the rest of the page.
  const { won: wonH, down, note, parts, gap } = ROUND_CARDS;
  const widest = Math.round(w * WALL.board), partsW = Math.min(body.w, relics.length * PRIZE_W), n = choice?.choice === "card" ? choice.options.length : 0;
  const plain = m.beaten == null && m.place == null;
  const over = (coinOver: boolean): number => [...(m.won != null && (!plain || coinOver) ? [m.beaten == null ? wonH : down] : []), ...(o !== null && choice?.choice === "card" && offerNotes(o.run, choice) > 0 ? [note] : [])].reduce((sum, x) => sum + x + gap, 0);
  // Stickers take what her board leaves them; parts are as tall as their words, and she has the rest.
  const left = Math.floor((body.h - over(true) - parts - gap) / BOARD_HIGH), boardW = n > 0 || left >= widest ? widest : left < WALL.smallest ? 0 : left;
  const sized = (coinOver: boolean): { readonly size: Size; readonly between: number } => {
    const picked = pickSize(n, { w: body.w, h: body.h - over(coinOver) - Math.round(boardW * BOARD_HIGH) - gap }, WALL.least, cardMost(h)), size = picked.w < CARD.w ? CARD : picked;
    return { size, between: Math.max(WALL.least, Math.min(WALL.between, Math.floor((widest - n * size.w) / Math.max(1, n - 1)))) };
  };
  const roomy = sized(false), coinOver = n < 2 || roomy.between < COIN_ROOM, { size, between } = coinOver ? sized(true) : roomy;
  if (choice?.choice === "thing")
    return (
      <>
        <StashPlace things={choice.options} legal={legal} room={{ w, h }} foot={KERB_H} behind={<TurnedUp o={o} w={w} h={h - KERB_H} side="left" foot={0} />} way={<Actions legal={legal} except={(l) => l.action.t === "takeThing"} moveOn={(l) => (l.action.t === "leaveRelic" ? "leave" : undefined)} />} />
        <KerbBar {...props} />
      </>
    );
  return (
    <>
      <Wall w={w} h={h - KERB_H} />
      <KerbBar {...props} />
      <Body region="reward" rect={body}>
        {/* The fight just won, and the coin it paid, on each reward page it pays (T7 r2, first-timer 12; T7 r5 p1, first-timer 11,
            looker-screen 10: a hard fight's part page had no heading). */}
        {m.won != null && <FightWon coin={m.won} boss={m.beaten ?? null} paid={m.place ?? null} {...(plain && !coinOver ? { at: { left: Math.round((body.w - n * size.w - (n - 1) * between) / 2 + size.w + between / 2), top: 40, translate: "-50% 0" } } : {})} />}
        {choice?.choice === "card" && o !== null && <OfferNotes run={o.run} choice={choice} />}
        {choice?.choice === "card" && <Offered zone={ZONE.reward} size={size} gap={between} cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
        {/* A part offered (the first stash's, a hard fight's, a boss's): its picture, name and what it does, the button that takes it; beside it whoever it is of, who quits. */}
        {relics.length > 0 && (
          <div className="row" style={{ alignItems: "center", justifyContent: "center", gap: 40 }}>
            {relics.length === 1 && <QuitsHead relic={relics[0]!.relic} tall={Math.min(300, Math.round(body.h * 0.4))} />}
            <PrizeTray parts={relics} keep={keep} fit={(relic) => fit?.(relic) ?? null} wide={partsW} phone={false} />
          </div>
        )}
        {o !== null && boardW > 0 && <WallBoard deck={o.run.deck as unknown as readonly Owned[]} wide={boardW} next={n > 0} />}
      </Body>
      <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />
      <BandOffer {...props} o={o} />
    </>
  );
}

/** Her board under what is offered. While a sticker over it is pointed at, the dashed place on its tail has that sticker's cut. */
export function WallBoard(props: { readonly deck: readonly Owned[]; readonly wide: number; readonly next: boolean }) {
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
      <HerBoard deck={props.deck} wide={props.wide} next={props.next ? cut : null} />
    </div>
  );
}
const NO_CUT: readonly Kind[] = [];

/** How large a beaten boss lies beside its name. */
const FELLED = { desk: 240, phone: 84 } as const;

/**
 * A beaten boss, tipped over. A picture, never a control. It is the figure's standing pose, which the fight has already
 * brought: the pose for a blow is a second large file that a slow line may still be fetching here.
 */
function Felled(props: { readonly enemy: string; readonly px: number }) {
  const { px } = props;
  return (
    <span aria-hidden="true" data-felled={props.enemy} style={{ display: "block", position: "relative", flex: "none", width: px * 0.62, height: px * 0.44, overflow: "visible" }}>
      <span style={{ position: "absolute", left: "50%", top: "50%", width: px * PERSON_CANVAS.aspect, height: px, transform: "translate(-50%, -50%) rotate(82deg)" }}>
        <Art artKey={`char/${props.enemy}/idle`} w={Math.round(px * PERSON_CANVAS.aspect)} h={px} fit="contain" />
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
      {boss !== null && <Felled enemy={boss.enemy} px={props.phone === true ? FELLED.phone : FELLED.desk} />}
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
 * and how wide the place beside the shelves is where the one pointed at stands large, 0 in a room too narrow for it.
 */
export function shopCard(r: Size): Size & { readonly beside: number } {
  const h = Math.floor(Math.min(cardMost(r.h), (r.h - SHELF.parts - 2 * SHELF.gap) / 2 - SHELF.label - SHELF.price));
  const across = (room: number) => Math.min(Math.floor((h * CARD.w) / CARD.h), Math.floor((room - SHELF.between - 6 * CARD_GAP) / 7));
  const beside = Math.round(Math.max(SHOP_CARD.beside[0], Math.min(SHOP_CARD.beside[1], r.w * 0.18))), w = across(r.w - beside - SHELF.between);
  if (w >= SHOP_CARD.reads) return { w, h: Math.min(h, Math.round(w * SHOP_CARD.tall)), beside };
  const alone = Math.max(SHOP_CARD.least, across(r.w));
  return { w: alone, h: Math.round((alone * CARD.h) / CARD.w), beside: 0 };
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
  const seen = shop === null ? undefined : [...shop.offered, ...shop.only, ...shop.fixed].find((c) => c.uid === on && !c.sold);
  // She stands as high as the lowest shelf and the room round it: over that her head was before a price at 1366 by 768.
  const wheels = Math.min(props.box.size.h * 0.36, SHELF.label + size.h + SHELF.price + 2 * SHELF.gap, (props.box.size.w - 3 * size.w - SHELF.between - size.w) / 2 / 1.3);
  /** A group of a shelf; nothing at all, its sign included, where a run is sold none of them (deals/the-same-ten.ts). */
  const cards = (of: readonly ShelfCard[], look: (name: string) => void, shelf: "offered" | "only" | "fixed") =>
    of.length > 0 && (
      <ShelfGroup shelf={shelf}>
        <Offered zone={ZONE.shop} size={size} onLook={look} onPoint={setOn} beside={size.beside > 0} cards={of.map((c) => ({ ...c, at: shelfName.card(c.face) }))} />
      </ShelfGroup>
    );
  return (
    <>
      <PlaceBehind o={pageObs(m)} w={props.box.size.w} h={props.box.size.h - KERB_H} region="fence" />
      <WheelsAtTheCart tall={wheels} style={{ position: "absolute", right: 14, bottom: KERB_H }} />
      <KerbBar {...props} />
      {shop !== null && (
        <ShopWithDeck
          shop={shop}
          room={props.box.size}
          foot={KERB_H}
          page={(open, look) => (
            <>
            {/* Over her, beside the shelves and on none of them. */}
            {seen !== undefined && size.beside > 0 && (
              <div style={{ position: "absolute", left: shelves.x + shelves.w + SHELF.between, top: r.y, width: size.beside, height: r.h - wheels, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Large card={{ face: faceOf(seen.face, seen.uid) }} room={{ w: size.beside, h: r.h - wheels - SHELF.gap }} zone={ZONE.shop} />
              </div>
            )}
            <Body region="fence" rect={shelves} style={{ gap: SHELF.gap }}>
              <PartsForSale parts={shop.parts} h={SHELF.parts} onLook={look} />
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

/** Wheels's picture with her cart behind her (char.mentor.idle): what of its canvas they fill. */
const WHEELS: Figure = { art: "char/mentor/idle", tall: 0.591, wide: 976 / 1200, broad: 0.869, mid: 0.5, foot: 0.059 };
/** Wheels, whose cart the Shop is, by it and turned to what she sells; nowhere on a page with no room for her. */
export function WheelsAtTheCart(props: { readonly tall: number; readonly style?: CSSProperties }) {
  const person = HOME_PEOPLE.wheels;
  const tip = useTip({ title: story.cast.find((c) => c.id === person.id)?.name ?? person.id, line: person.who }, { focusable: false });
  if (props.tall < 80) return null;
  return (
    <div {...tip} data-person={person.id} style={{ transform: "scaleX(-1)", ...props.style }}>
      <Standing figure={WHEELS} tall={props.tall} />
    </div>
  );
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
      <PlaceBehind o={o} w={props.box.size.w} h={props.box.size.h - KERB_H} region="study" />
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
                Back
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
    take: (
      <>
        <Glyph name={WORK[does].glyph} size={24} />
        <span className="display">{WORK[does].take}</span>
        {o.screen.costs !== undefined && <Costs n={o.screen.costs} />}
      </>
    ),
  };
}

/**
 * A fix's words: what the upgrade changes, its cost and its words as they are now and as they become. T7 r5 p1
 * (first-timer 12): the Fix page drew the upgraded faces alone, and its tip said only "UPGRADE KICK TURN", so Long Rail+
 * read as Long Rail but for its cost, with nothing to say what changed.
 */
export function fixWords(was: Pick<CardFaceView, "name" | "cost" | "text"> | null, now: Pick<CardFaceView, "name" | "cost" | "text">): { readonly title: string; readonly line: string } {
  const title = `Fix ${was?.name ?? now.name}`;
  if (was === null) return { title, line: `It becomes ${now.name}: ${now.text}` };
  const cost = was.cost !== now.cost && was.cost !== null && now.cost !== null ? `It costs ${now.cost} energy, not ${was.cost}.` : "";
  const words = was.text !== now.text ? `Now: ${now.text} Before: ${was.text}` : "";
  return { title, line: [cost, words].filter((x) => x !== "").join(" ") || `It becomes ${now.name}.` };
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

/** The deck drawer: every card she owns, each showing its upgrades when its explanation is held (LN528). */
function Deck(props: Props) {
  return <DrawerList zone={ZONE.deck} cards={(props.model.obs?.run.deck ?? []).map((c) => ({ uid: c.uid, face: faceOf(c) }))} room={{ w: 340, h: props.box.size.h * 0.6 }} style={{ marginTop: 8 }} />;
}

// ---- what stands over a page --------------------------------------------------------------------------------------------------

/** Each picture of the scenes the run plays now (core `MapView.scenes`), in order: its art key, and its lines by who says them. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map(pictureOf));
}

/** The pictures of a run's ending (core's over view's `ending`: the last act's, on a run won), or none. */
export function endingPictures(o: Observation | null): readonly ScenePicture[] {
  const s = o?.screen;
  return s?.view === "over" ? (s.ending ?? []).map(pictureOf) : [];
}

/**
 * Every picture played over the page now, in order: a seam between acts the step just played (slice.tsx `seamOf`), the
 * scenes the map plays, and a won run's ending (T7 r2, looker-rules 1 and 12: the seams and the ending were placed or
 * placeable and none was drawn).
 */
export function overPictures(m: Told & Pick<Model, "ending">): readonly ScenePicture[] {
  const o = pageObs(m);
  // A Last Park win plays its own ending (slice.tsx `endingOf`); Act 4 names none in core.
  const ends = storyEnding(o, m.ending ?? null);
  const { seam, scenes } = roadPictures(m);
  return [...seam, ...scenes, ...(ends.length > 0 ? ends : endingPictures(o))];
}

type Told = Pick<Model, "obs" | "shown" | "seam"> & { readonly shell?: Pick<Model["shell"], "told"> };

/** What a picture of the story goes by where this browser remembers it was told (the shell's `ShellState.told`): new words are told again. */
export const toldAs = (p: ScenePicture): string => [p.picture ?? "", ...p.lines.map((l) => l.text)].join("|");

/**
 * The pictures of the road that stand over the page now, those this browser has not been told: the seam's between two
 * acts, and the map's. A won run's ending is what the run was for, and plays every time.
 */
function roadPictures(m: Told): { readonly seam: readonly ScenePicture[]; readonly scenes: readonly ScenePicture[] } {
  const news = (all: readonly ScenePicture[]) => all.filter((p) => m.shell?.told?.has(toldAs(p)) !== true);
  return { seam: news(m.seam ?? []), scenes: news(scenePictures(pageObs(m))) };
}

/**
 * A run won in the Last Park: the story's ending its last step chose (slice.tsx `endingOf`: the secret one for Skate with
 * her, LN622; else Down at Last), then the zine's last page, over the ending page: core's over
 * view carries neither (T7 r5 p1, looker-rules 4, looker-screen 2: "YOU WON" alone).
 */
export function storyEnding(o: Observation | null, ending: EndingKey | null): readonly ScenePicture[] {
  if (ending === null || o?.screen.view !== "over" || o.screen.result !== "won") return [];
  return [...bibleScene(ending), ...bibleScene("a4-page")];
}

/** The room over the kerb a panel over the page stands in. */
const overRect = (props: Props): Rect => under(props);

/**
 * A scene the run plays as it comes to a row of its map, over the page the step left, one picture at a time; CONTINUE
 * goes on, and after the last the page is the player's. The core keeps the scene until the player's next action, so a
 * save taken on it opens on it again.
 */
function SceneOver(props: Props) {
  return (
    <>
      <style>{HEADS_IN}</style>
      <ScenePage {...props} />
    </>
  );
}

/** A desk's window is wider than a scene's picture: what it cannot show is cut from the ground under them, never from their heads. */
const HEADS_IN = `[data-region="scene-picture"] > img { object-position: 50% 10%; }`;

function ScenePage(props: Props) {
  const m = props.model;
  const pictures = overPictures(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const { seam, scenes } = roadPictures(m);
  const go = (): void => {
    props.send({ kind: "local", msg: { t: "scene", seam: seam.length } });
    // A seam or a scene gone through to its end is told: while it plays its pictures stand as they are counted.
    const told = n + 1 === seam.length ? seam : n + 1 === seam.length + scenes.length ? scenes : [];
    if (told.length > 0) props.send({ kind: "told", what: told.map(toldAs) });
  };
  return <ScenePanel at={{ rect: overRect(props), radius: 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={go} oneRow />;
}

/**
 * A rest the run went straight on from into a fight (slice.tsx `healedBefore`): over the fight it came to, what the rest
 * healed, until it is pressed, so the stop she chose is seen to happen before the fight (ask beast T7-rest-seen). A rest
 * taken on the map is seen in the run bar instead, and the map stays the page.
 */
function RestedOver(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const rect = overRect(props);
  const tip = useTip({ title: "Go on", line: `You rested and healed ${heal}. Go on to what comes next.` });
  return (
    <UiButton control="go-on" attrs={{ "data-move-on": "rested" }} tip={tip} label={`You rest and heal ${heal}. Go on`} onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--back)", color: "var(--on-back)", border: "none", zIndex: "var(--z-dialog)" }}>
      <span data-region="rested" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 12, fontSize: "var(--fs-title)" }}>
        <Glyph name="rest" size={64} />
        <span>+{heal}</span>
      </span>
      <span style={{ fontSize: "var(--fs-lg)" }}>You rest. Go on.</span>
    </UiButton>
  );
}

/**
 * Where the model says the page is: the presented observation's screen. A page of the map where she must first rest or
 * fix (a Rest's choice: its legal acts are `offDuty`) is the Rest's own page, and so is the last one's door.
 */
export function route(m: Model): Route {
  const v = pageObs(m)?.screen.view;
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return { view: "reward" };
    case "fence":
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending" };
    default:
      return m.legal.some((l) => l.action.t === "offDuty") || lastDoor(m) !== null ? { view: "rest" } : { view: "run" };
  }
}

/**
 * A view laid out by form (shape.tsx `PhonePages`; LN4011 to LN4014): on a phone box the phone's page where
 * phone/pages.tsx gives one, else the desk's, which must then fit the phone's box.
 */
export function byForm(name: keyof PhonePages, desk: View<Shape>, pages: PhonePages = PHONE_PAGES): View<Shape> {
  const Phone = pages[name] as ComponentType<Props> | undefined;
  if (Phone === undefined) return desk;
  const Desk = desk as ComponentType<Props>;
  return function Formed(props: Props) {
    return <Barred.Provider value={pageObs(props.model)?.barred ?? null}>{props.box.form === "phone" ? <Phone {...props} /> : <Desk {...props} />}</Barred.Provider>;
  };
}

/** The fight by form: phone/fight.tsx's on a phone box, the desk's elsewhere. */
function FormedFight(props: Props) {
  return props.box.form === "phone" ? <PhoneFight {...props} /> : <Fight {...props} />;
}

/** The pages. This game dresses none (dress.tsx `DRESS` null, decision 8): `dress` is the client's switch, read by none here. */
export function viewsOf(_dress: Dress | null, pages: PhonePages = PHONE_PAGES): Views<Shape> {
  return {
    title: Cover,
    newRun: Cover,
    deals: BOARDS_DRESS,
    run: byForm("run", Run, pages),
    layer: layerOf,
    fight: PhoneFight === Fight ? Fight : FormedFight,
    reward: byForm("reward", Reward, pages),
    rest: byForm("rest", RestStop, pages),
    services: { fence: byForm("fence", Shop, pages), study: byForm("study", Fix, pages) },
    ending: byForm("ending", Ending, pages),
    drawers: { deck: byForm("deck", Deck, pages), map: byForm("map", MapDrawer, pages) },
    route,
    // A scene the run plays now, until the player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1);
    // a rest the run went straight on from, over the fight it came to.
    over: (m) => (m.scene < overPictures(m).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: SceneOver } : m.rest !== null && route(m).view === "fight" ? { name: "rested", view: RestedOver } : null),
    stage: (m, box) => sceneOf(m, box),
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}

export const views: Views<Shape> = viewsOf(DRESS);
