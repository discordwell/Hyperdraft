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
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { changeIn } from "../../../packages/shell/src/ui/card/diff.ts";
import { LAST_STOP, cardLabel, relicsOffered } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Img } from "../../../packages/shell/src/ui/Img.tsx";
import { game } from "../content/index.ts";
import { looksLike } from "../content/keys.ts";
import type { Rounds } from "./counted.ts";
import { whole } from "./sum.tsx";
import { Coins, kerbH } from "./kerb.tsx";
import { cutOut } from "./art.tsx";
import { Shelves, cartOf } from "./cart.tsx";
import { KerbBar } from "./kerb-bar.tsx";
import { MapOver, mapRoom } from "./map-over.tsx";
import { OfferSigns } from "./offer-signs.tsx";
import { FixNotes, PartNote, ownSays } from "./pops.tsx";
import { PAGE_CARD, cardMost } from "./page-card.ts";
import { PageCard } from "./pick.tsx";
import { EndingPage } from "./end.tsx";
import type { CloseUp } from "./closer.tsx";
import type { Listed } from "./card-list.tsx";
import { DeckDrawer, DiscardDrawer, DrawDrawer } from "./card-drawers.tsx";
import { CardList, LISTED, Large } from "./card-list.tsx";
import { BARE, LookAt, WithCloser } from "./closer.tsx";
import { ZineMap, lastDoor, layerOf, readsOf, stopsOpen } from "./grid.tsx";
import { GODS_SLIP, offerHigh, Offer, blessingCloser, giftAt, offerProps, WalkOn, offerParts } from "./offer.tsx";
import { stoodAt, wouldStand } from "./daemons-seen.ts";
import { WouldCome } from "./his-stops.tsx";
import type { BlessingId } from "../mechanics/types.ts";
import type { Beaten, Kind, Model, PagesBetween, PlacePaid, Shape, SkateObs } from "./shape.tsx";
import { fallPicture, isBeaten } from "./fall.tsx";
import { DROP, TERM, ZONE, offerOf, pageObs, plateNow, readHub } from "./shape.tsx";
import type { ShelfCard, ShopRead, Size } from "./shop.tsx";
import type { Owned } from "./her-board.tsx";
import { BOARD_HIGH, HerBoard, freePlace } from "./her-board.tsx";
import { Costs, OnTailCosts, PartsForSale, Price, ShopWithDeck, Sold, TakeOutTile, shelfName, shopOf } from "./shop.tsx";
import { scenePictureKey } from "./slice.tsx";
import { CardFit, fitsOf } from "./fit.tsx";
import { QuitsHead, quitterOf } from "./quits.tsx";
import type { Raised } from "./raise.tsx";
import { OfferedInAir, Raise, TakeIt, useOfferedInAir, useRaised } from "./raise.tsx";
import { TakesSlot } from "./takes.tsx";
import { DropIn, RestPlace, restThings, useKept } from "./rest.tsx";
import { BOLTED, Bolted } from "./bolted.tsx";
import { FirstParts, HOME_PEOPLE, PERSON_CANVAS, Person } from "./sellers.tsx";
import { fixedFrom } from "./signs.tsx";
import { PlacePays } from "./spot-board.tsx";
import { StashPlace, WORK } from "./stash.tsx";
import { TurnedUp } from "./trace.tsx";
import { Given } from "./given.tsx";
import { faceOf, godsHeld } from "./table.tsx";
import { usePageCovered } from "./over-page.ts";
import { PAD, under } from "./over.tsx";
import { unit, unitOf } from "./unit.ts";
import { offTo } from "./ways.ts";
import { OnPaper, OnTail, OverTail, Tail, tailH, tailOver, tailW } from "./way-on.tsx";
import { WRITTEN } from "./paper-map.tsx";
import { Wall } from "./wall.tsx";
import { WHEELS_BROAD, WheelsStands, useWheelsMood } from "./wheels-stands.tsx";
import { marginOf } from "./margins.ts";

type Props = ViewProps<Shape>;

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

/** What the gods' offer takes at a page's foot while it stands, in design px. */
function useBand(o: SkateObs | null, box: Props["box"]): number | undefined {
  const text = useTextFactor();
  return offerOf(o).length > 0 ? offerHigh(text) * unitOf(box) : undefined;
}

/** The gods' offer at the left end of the page's foot, over the kerb, with the way past it on the tail; nothing with none. */
function OfferAtFoot(props: Props & { readonly o: SkateObs | null; /** Which gift she points at. */ readonly onPoint?: (id: BlessingId | null) => void }) {
  const o = props.o, { box } = props, k = unitOf(box);
  if (offerOf(o).length === 0 || o === null) return null;
  const offer = offerProps(o), x = OFFER_EDGE * k;
  return <WithCloser room={box.size} zone="offer" find={(key) => blessingCloser(offer, key)} page={(look) => <><Offer {...offer} k={k} w={slipW(box)} onLook={look} {...(props.onPoint === undefined ? {} : { onPoint: props.onPoint })} style={{ position: "absolute", left: x, bottom: kerbH(box) + GODS_SLIP.desk.apart * k }} /><WalkTail offer={offer.offer} /></>} />;
}
/** How far from the page's edge its slips begin, and how wide one is, in px of the page as drawn. */
const OFFER_EDGE = 28;
const slipW = (box: Props["box"]): number => Math.min(GODS_SLIP.desk.w, (box.size.w - tailW(box)) / unitOf(box) - 2 * OFFER_EDGE);

/**
 * The way past the gods' offer, on the tail; gone while something is up over the page, whose own way on is there then.
 * Regression (Act 4 played on the page, 2026-12-24): it lay over REST of what was brought up at any Rest where the gods
 * offered, so that a rest could not be taken and the press on the tail turned their gift down instead.
 */
export function WalkTail(props: { readonly offer: Parameters<typeof offerParts>[0] }) {
  const { walk, took } = offerParts(props.offer), covered = usePageCovered(), model = useSnap().model as Props["model"], door = lastDoor(model), stays = model.legal.some((l) => l.action.t === "offDuty");
  if (walk === null || covered) return null;
  // Where the way into the last fight is open that is the page's way on, and this a strip over it.
  return door === null ? <Tail><WalkOn k={walk} took={took} stays={stays} /></Tail> : <OverTail><WalkOn k={walk} strip took={took} /></OverTail>;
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
const WAY_LINE: Readonly<Record<string, string>> = { skipCard: "Take none of these cards.", leaveRelic: "Take none of them.", leaveFence: "Leave the shop and go on.", finishStudy: "Leave your deck as it is." };
/** Said on a way on beside the gods' offer: it stays open (core: moving on turns it down). */
export const OFFER_STAYS = "The dark gods' offer stays open until you move on.";

/** A way on's plain word: Skip, Leave; any other by the engine's name for it. Work on her deck is done with its last card, so whoever goes on from it before skips it: "Done" over one card to double said neither yes nor no (played by thumb, 2026-12-24). */
export const WORD: Readonly<Record<string, string>> = { skipCard: "Skip", leaveRelic: "Leave", leaveFence: "Leave", finishStudy: "Skip" };

type OfferedCard = { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number };

// ---- the run on the zine's page ---------------------------------------------------------------------------------------------

/** The run between fights: the act's page, its stops open now the ways on, the gods' offer beside it while it stands. */
function Run(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const map = layerOf(m).map;
  const band = useBand(o, props.box);
  // Once the gods' offer has stood under the map, the map keeps its size as long as she is at this stop: no stop goes from under a hand that is on its way to it.
  // Regression (a stranger's run, 2027-01-01): it slid back to its full size behind WALK ON, and the press meant for one stop went to the one over it.
  const stood = useRef<{ readonly at: string; readonly band: number } | null>(null), here = `${o?.run.act}:${map?.at ?? ""}:${props.box.size.w}x${props.box.size.h}`;
  if (band !== undefined) stood.current = { at: here, band };
  const under = stood.current?.at === here ? stood.current.band : undefined;
  const whole = mapRoom(props.box), r = { w: whole.w, h: whole.h - (under === undefined ? 0 : under + PAD) };
  const [gift, setGift] = useState<BlessingId | null>(null), pointed = gift === null || o === null || band === undefined ? undefined : giftAt(o, gift);
  return (
    <>
      <KerbBar {...props} />
      <div data-region="run" style={{ position: "absolute", left: 0, top: 0, width: r.w, height: r.h }}>
        {o !== null && map !== undefined && <ZineMap map={map} open={stopsOpen(m.legal)} w={r.w} h={r.h} act={o.run.act} reads={readsOf(o, m.came)} bound={offTo(m.shown, m.obs)} wall={whole.h} his={stoodAt(o)} {...(pointed === undefined ? {} : { would: wouldStand(pointed, gift!, map.stops.find((s) => s.kind === LAST_STOP)?.id) })} />}
        {o !== null && (
          <div style={{ position: "absolute", left: 48, top: 30, ...WRITTEN }}>
            <PartNote part="bolt_cutters" relics={o.run.relics} />
          </div>
        )}
      </div>
      {/* Whoever would come for the gift she points at stands where Velvet does, and she behind him: he is what it costs. */}
      {under !== undefined && !atPump(o) && <span style={{ transition: "opacity .14s ease-out", opacity: pointed?.gate == null ? 1 : 0 }}><Person who={{ ...HOME_PEOPLE.velvet, shadow: false }} x={besideOffer(props.box)} feet={whole.h + 6} h={under + VELVET_OVER * unitOf(props.box)} /></span>}
      {pointed !== undefined && <WouldCome price={pointed} x={besideOffer(props.box)} feet={whole.h} k={unitOf(props.box)} />}
      <OfferAtFoot {...props} o={o} onPoint={setGift} />
    </>
  );
}
/** Velvet beside the slips she sells, on the map's page: how far her horns stand over their first line, in px of the page as drawn, so that she covers no stop of the map; and the middle of the room between them and the way past them. */
const VELVET_OVER = 26;
const besideOffer = (box: Props["box"]): number => { const k = unitOf(box), end = box.size.w - tailW(box); return (OFFER_EDGE * k + slipW(box) * k + end) / 2; };

/** The act's page over any page of the run (map-over.tsx). */
function MapDrawer(props: Props) {
  return <MapOver {...props}>{({ room, ...map }) => <ZineMap {...map} w={room.w} h={room.h} />}</MapOver>;
}

// ---- a Rest: rest, or fix a card --------------------------------------------------------------------------------------------

/** A Rest (map kind `rest`, core `choosingAt`): the place with what it offers in it (rest.tsx), and the gods' offer at its foot, as it stands at every Rest. */
function RestStop(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const band = useBand(o, props.box), under = useKept(band === undefined ? 0 : band + PAD);
  if (o === null) return null;
  const { w, h } = props.box.size;
  return (
    <>
      <RestPlace things={restThings(o, m.legal)} pump={atPump(o)} gods={godsHeld(o.gods)} room={{ w, h }} foot={kerbH(props.box)} health={{ hp: o.run.hp, max: o.run.maxHp }} band={under} sells={band !== undefined}>
        <TurnedUp o={o} w={w} h={h - kerbH(props.box)} side="left" foot={band ?? 0} />
        <div style={{ position: "absolute", left: marginOf(w, false), top: 12 }}>
          <PartNote part="all_nighter" relics={o.run.relics} />
        </div>
      </RestPlace>
      <KerbBar {...props} />
      <DropIn box={props.box} o={o} door={lastDoor(m)} room={band === undefined ? undefined : w - tailW(props.box) - (OFFER_EDGE + slipW(props.box)) * unitOf(props.box)} />
      <OfferAtFoot {...props} o={o} />
    </>
  );
}

/**
 * Where she is, behind a page between fights, darkened under its words as the ending's is: the Rest, a reward, the
 * Shop and the fix stood as pale tiles on a bare page while the fights and scenes were the look's (T7 r5 p1,
 * looker-screen 4, first-timer 11; LN518). Act 4's is the pump room: its one stop comes before the Last Park is seen. A
 * picture, never a control.
 */
export function PlaceBehind(props: { readonly o: SkateObs | null; readonly w: number; readonly h: number; readonly region: string; readonly foot?: number | undefined; /** Where who has turned up stands, where that is not the page's left. */ readonly at?: number }) {
  const phone = useForm() === "phone";
  const pump = props.region === "rest" && atPump(props.o);
  return (
    <div data-region={`${props.region}-picture`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: props.w, height: props.h, overflow: "hidden", pointerEvents: "none" }}>
      <Art artKey={pump ? scenePictureKey("a4-rest", 1) : plateNow(props.o)} w={props.w} h={props.h} fit="cover" />
      {pump && props.o !== null && <Given picture={scenePictureKey("a4-rest", 1)} gods={godsHeld(props.o.gods)} w={props.w} h={props.h} />}
      <div style={{ position: "absolute", inset: 0, background: pump ? PUMP_DIM : PLACE_DIM }} />
      {/* A phone's Shop is cards from edge to edge: there they stand in its last row (phone/pages.tsx). */}
      {props.region !== "study" && !(phone && props.region === "fence") && <TurnedUp o={props.o} w={props.w} h={props.h} side="left" foot={props.foot ?? 0} {...(props.at === undefined ? {} : { x: props.at })} />}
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

/** What is between a page's own things over each other, in px. */
const APART = 18;
/**
 * The cards a fight pays, and her board under them, in px of the page as drawn (unit.ts; the owner's sheet, 2026-12-24): a
 * card's size, from the middle of one to the next, the least between two, where their feet stand, and the bolts of parts in their place, how far askew each hangs,
 * and what of one is its words and its strip (in px of a card 152 wide); her board, whose tail has the place for the next, and the smallest it is drawn;
 * and the room at its left, for what the fight paid. All of it 12 px lower than on the sheet, under the signs that stand at the page's corner now.
 * None of it goes by what else is on the page: only a boss's name, over all of it, has the rest lower and her board smaller.
 */
const HANGS = { w: 301, h: 428, step: 466, least: 24, feet: 498, bolts: 64, edge: 40, lean: [-0.5, 0.35, 0.6], line: { words: 79, strip: 38 }, board: { w: 1263, top: 542, least: 520 }, paid: 176, lower: 64 } as const;
/** The cards a fight pays are none of hers yet: they are numbered from here, in the order they hang. */
export const OFFERED = 1000;

function Reward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice === null ? [] : relicsOffered(choice);
  const fit = o === null || relics.length === 0 ? null : fitsOf(o);
  const raised = useRaised(), air = useOfferedInAir();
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
        <StashPlace things={choice.options} held={o!.held} legal={legal} room={{ w, h }} foot={kerbH(props.box)} behind={<TurnedUp o={o} w={w} h={h - kerbH(props.box)} side="left" foot={0} />} way={<Actions legal={legal} except={(l) => l.action.t === "takeThing"} moveOn={(l) => (l.action.t === "leaveRelic" ? "leave" : undefined)} />} />
        <KerbBar {...props} />
      </>
    );
  const k = unitOf(props.box), body = under(props), run = o?.run;
  // Her board ends where the tail begins, on a narrow page too, and what the fight paid stands at its other end.
  const boardW = Math.round(Math.min(HANGS.board.w * k, w - tailW(props.box) - HANGS.paid * k)), boardX = Math.min((w - boardW) / 2, w - tailW(props.box) - boardW), boardTop = HANGS.board.top * k + ((HANGS.board.w * k - boardW) * BOARD_HIGH) / 2;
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
  const boss = m.beaten != null, won = (at?: CSSProperties) => m.won != null && <FightWon coin={m.won} gods={o === null ? [] : godsHeld(o.gods)} boss={m.beaten ?? null} rounds={m.rounds ?? null} paid={m.place ?? null} {...(at === undefined ? {} : { at })} />;
  const paid = !boss && won({ left: 0, width: boardX, top: boardTop + (boardW * BOARD_HIGH) / 2, translate: "0 -50%" });
  if (choice?.choice === "card" && run !== undefined) {
    const n = choice.options.length, widest = Math.min(HANGS.w * k, (w - 2 * HANGS.edge * k - (n - 1) * HANGS.least * k) / n);
    const step = Math.min(HANGS.step * k, (w - 2 * HANGS.edge * k - widest) / Math.max(1, n - 1)), first = (w - (n - 1) * step) / 2;
    const own = ownSays(choice);
    // On her board lies the one she has chosen, or the one dragged there.
    const up = air === null ? choice.options.findIndex((f) => take(f.card) === raised.up && raised.up !== null) : air.over ? air.uid - OFFERED : -1;
    // Under a boss's name they hang lower, and her board, smaller, under them.
    const lower = boss ? HANGS.lower * k : 0, low = HANGS.board.top * k + lower;
    const wide = boss ? Math.min(boardW, Math.floor((h - kerbH(props.box) - low - APART / 2) / BOARD_HIGH)) : boardW, left = wide === boardW ? boardX : Math.min((w - wide) / 2, w - tailW(props.box) - wide);
    return page(
      <div data-region="reward" style={{ position: "absolute", left: 0, top: 0, width: w, height: h - kerbH(props.box), ...unit(k) }}>
        {boss && <div className="col" style={{ position: "absolute", left: body.x, width: body.w, top: body.y, alignItems: "center" }}>{won()}</div>}
        <Hung held={o!.held} cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: OFFERED + i }))} raised={raised} all={choice.all === true} says={choice.own === true ? "You keep one. The others go." : choice.all === true ? "All of them go into your deck." : "One of them goes into your deck."} at={(i) => first + i * step} size={{ w: widest, h: Math.min(HANGS.h * k, (widest * HANGS.h) / HANGS.w) }} feet={HANGS.feet * k + lower} over={boss ? body.y : null} />
        {paid}
        {own !== null && <span data-own-cards="" className="display" style={{ position: "absolute", left: body.x, width: body.w, top: HANGS.feet * k + lower, height: (HANGS.board.top - HANGS.feet) * k, display: "grid", placeItems: "center", fontSize: asText(30 * k), lineHeight: 1, color: "var(--game-brass)" }}>{own}</span>}
        <div style={{ position: "absolute", right: 0, bottom: tailH(props.box) - kerbH(props.box) + APART / 2, width: tailW(props.box), display: "flex", flexDirection: "column", alignItems: "center", gap: APART / 2 }}><OfferSigns run={run} choice={choice} /></div>
        <div style={{ position: "absolute", left, top: boss ? low : boardTop, filter: `drop-shadow(0 ${10 * k}px ${12 * k}px #000a)` }}>
          <WallBoard deck={run.deck as unknown as readonly Owned[]} wide={wide} next laid={up < 0 ? null : choice.options[up]!} />
        </div>
      </div>,
    );
  }
  // Parts hang where cards do, their names on one line, and her board lies where it does under those; under a boss's name both are lower.
  const z = BOLTED.desk, n = relics.length, step = Math.min(HANGS.step * k, (w - 2 * HANGS.edge * k - z.slip * k) / Math.max(1, n - 1)), mid = w / 2 + (n === 1 && quitterOf(relics[0]!.relic) !== null ? step / 2 : 0);
  const top = boss ? body.y + 106 + APART : HANGS.bolts * k, low = boss ? Math.max(HANGS.board.top * k, top + z.high * k + APART) : boardTop;
  const wide = boss ? Math.min(boardW, Math.floor((h - kerbH(props.box) - low - APART / 2) / BOARD_HIGH)) : boardW;
  return page(
    <div data-region="reward" style={{ position: "absolute", left: 0, top: 0, width: w, height: h - kerbH(props.box), ...unit(k) }}>
      {boss && <div className="col" style={{ position: "absolute", left: body.x, width: body.w, top: body.y, alignItems: "center" }}>{won()}</div>}
      {/* A part offered (a hard fight's, a boss's): its picture, name and what it does; beside it whoever it is of, who quits. */}
      {n === 1 && <div style={{ position: "absolute", left: mid - step, translate: "-50% -100%", top: HANGS.feet * k }}><QuitsHead relic={relics[0]!.relic} tall={300 * k} /></div>}
      <Bolted parts={relics} keep={keep} fit={(relic) => fit?.(relic) ?? null} raised={raised} at={(i) => mid + (i - (n - 1) / 2) * step} top={top} />
      {paid}
      {run !== undefined && wide >= HANGS.board.least * k && (
        <div style={{ position: "absolute", left: wide === boardW ? boardX : (w - wide) / 2, top: low, filter: `drop-shadow(0 ${10 * k}px ${12 * k}px #000a)` }}>
          <WallBoard deck={run.deck as unknown as readonly Owned[]} wide={wide} next={false} />
        </div>
      )}
    </div>,
  );
}

/** The cards themselves, each hung by its middle over one line of feet: under what stands `over` them they are as large as there is room for. */
function Hung(props: { readonly cards: readonly OfferedCard[]; readonly held: SkateObs["held"]; readonly raised: Raised; readonly all: boolean; readonly says: string; readonly at: (i: number) => number; readonly size: Size; readonly feet: number; readonly over: number | null }) {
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
        <Raise key={c.uid} k={c.key} raised={raised} all={props.all} name={cardLabel(c.face)} line={props.says} onto={{ uid: c.uid }} at={{ position: "absolute", left: props.at(i) - wide / 2, top, width: wide, height: high }}>
          <PageCard face={faceOf(c.face, c.uid)} size={{ w: wide, h: high }} zone={ZONE.reward} even={{ lean: HANGS.lean[i % HANGS.lean.length]!, line: HANGS.line }} />
          <CardFit face={c.face} held={props.held} />
        </Raise>
      ))}
      <OfferedInAir faceOf={(uid) => { const c = props.cards.find((x) => x.uid === uid); return c === undefined ? null : faceOf(c.face, uid); }} own={{ w: wide, h: high }} draw={(face) => <PageCard face={face} size={{ w: wide, h: high }} zone={ZONE.reward} even={{ lean: 0, line: HANGS.line }} />} />
    </div>
  );
}

/** Her board under what is offered. While a sticker over it is pointed at, the dashed place on its tail has that sticker's cut, and the one she has chosen lies there (`laid`). A card dragged onto the board, over any part of it, is taken and lies there, and as long as one is in the air that place is marked. */
export function WallBoard(props: { readonly deck: readonly Owned[]; readonly wide: number; readonly next: boolean; readonly laid?: CardFaceView | null }) {
  const air = useOfferedInAir(), phone = useForm() === "phone";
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
    <div ref={here} style={{ position: "relative", flex: "none" }}>
      <HerBoard deck={props.deck} wide={props.wide} next={props.next ? (props.laid == null ? cut : { ...props.laid, uid: 0 }) : null} says />
      {props.next && <div data-drop={DROP.board} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />}
      {props.next && air !== null && <TakesSlot place={DROP.board} takes={{ over: air.over, strong: false }} phone={phone} style={freePlace(props.wide)} />}
    </div>
  );
}
const NO_CUT: readonly Kind[] = [];

/** How large a beaten boss lies beside its name on a desk's page. A phone's has room for his name alone: his picture was a page of its own a moment ago (fall.tsx). */
const FELLED = 240;
/** One painted as he lies, cut out (fall.tsx `fallPicture`): how high, as a share of that, over the edges of his room. */
const PAINTED = 0.62;
/** One painted with all that is round him hangs on the wall as a print, so high as a share of that, and so much of itself up from the row its name is in: whole on the page (2026-12-25: its top fifth was over the edge), and clear of the bolts of what is offered under it. */
const PRINT = { tall: 0.64, up: 0.098 } as const;

/**
 * A beaten boss as he lies. A picture, never a control. One with no painting of it is the figure's standing pose, tipped
 * over, which the fight has already brought: the pose for a blow is a second large file that a slow line may still be
 * fetching here. Whoever has no standing pose either is knocked off his feet as he is cut out for the map.
 */
function Felled(props: { readonly enemy: string; readonly gods: readonly Kind[] }) {
  // Who has no painting of it lies there by the figure he is, whichever way he fought.
  const who = looksLike(props.enemy), px = FELLED, { art } = useStore().game, { picture } = art, fell = fallPicture(art, props.enemy), painted = fell === null ? null : picture(fell.key);
  const standing = `char/${who}/idle`, stands = picture(standing);
  if (painted !== null && fell!.as !== "cut") {
    const tall = Math.round(px * PRINT.tall), over = (tall - px * 0.44) / 2, up = tall * PRINT.up;
    return (
      <span aria-hidden="true" data-felled={props.enemy} style={{ flex: "none", height: px * 0.44, marginRight: px * 0.05 }}>
        <span style={{ display: "block", position: "relative", width: "max-content", margin: `${-over - up}px 0 ${up - over}px`, border: `${Math.round(px * 0.022)}px solid var(--paper)`, rotate: "-2deg", boxShadow: "0 6px 16px rgba(0,0,0,.55)" }}>
          <Img src={painted} style={{ display: "block", height: tall - 2 * Math.round(px * 0.022), width: "auto", maxWidth: "none" }} />
          <Given picture={fell!.key} gods={props.gods} w={tall * 1.8} h={tall} fit="fill" />
        </span>
      </span>
    );
  }
  if (painted !== null)
    return (
      <span aria-hidden="true" data-felled={props.enemy} style={{ flex: "none", height: px * 0.44, display: "flex", alignItems: "center" }}>
        <Img src={painted} style={{ height: px * PAINTED, width: "auto", maxWidth: "none", margin: `${-px * (PAINTED - 0.44) / 2}px 0` }} />
      </span>
    );
  const lies = stands === null ? { art: cutOut(who), w: Math.round(px * 0.9), h: Math.round(px * 0.6), turn: 172 } : { art: standing, w: Math.round(px * PERSON_CANVAS.aspect), h: px, turn: 82 };
  return (
    <span aria-hidden="true" data-felled={props.enemy} style={{ display: "block", position: "relative", flex: "none", width: stands === null ? lies.w : px * 0.62, height: px * 0.44, overflow: "visible" }}>
      <span style={{ position: "absolute", left: "50%", top: "50%", width: lies.w, height: lies.h, transform: `translate(-50%, -50%) rotate(${lies.turn}deg)` }}>
        <Art artKey={lies.art} w={lies.w} h={lies.h} fit="contain" />
      </span>
    </span>
  );
}

/**
 * The coin a fight paid, and which boss is beaten with his picture beside it. A fight that was no boss's says no more: its
 * words are there for who hears the page. `at`: where between two stickers it stands on the wall, in px from the page's body.
 */
export function FightWon(props: { readonly coin: number; /** The gods she pays: she is in the picture of a beaten boss (given.tsx); a phone shows none. */ readonly gods?: readonly Kind[]; /** Where on the wall it stands by itself, and not in a row over what is offered. */ readonly at?: CSSProperties; readonly boss?: Beaten | null; /** The rounds of the landing that won it (No Brakes). */ readonly rounds?: Rounds | null; /** What its place paid for the trick, in the stamp every pay of a trick wears; alone, where this page is there for it. */ readonly paid?: PlacePaid | null; readonly phone?: boolean }) {
  const boss = props.boss ?? null, paid = props.paid ?? null, large = props.at !== undefined;
  const coin = useTip({ title: `+${props.coin} coin`, line: "You got it for this fight." }, { focusable: false, page: `t:${TERM.coin}` });
  const glyph = props.phone === true ? (large ? 24 : 20) : large ? 34 : 24;
  if (paid !== null && paid.here !== null)
    return (
      <h2 data-region="won" style={{ display: "inline-flex", justifyContent: "center", margin: 0, flexShrink: 0, ...(large ? { position: "absolute", ...props.at } : {}) }}>
        <PlacePays paid={paid} large={!large} narrow={large} phone={props.phone === true} />
      </h2>
    );
  return (
    <h2 data-region="won" className="display" style={{ display: "inline-flex", alignItems: "center", gap: props.phone === true ? 8 : 10, fontSize: props.phone === true ? "var(--fs-lg)" : boss === null ? "var(--fs-xl)" : asText(44), ...(props.phone === true ? { margin: 0, flexShrink: 0 } : {}), textShadow: "0 2px 0 var(--game-ink)", ...(large ? { position: "absolute", margin: 0, fontSize: props.phone === true ? 30 : 44, lineHeight: 1, justifyContent: "center", ...(paid === null ? { rotate: "-5deg" } : { flexDirection: "column", gap: 14 }), ...props.at } : {}) }}>
      {boss !== null && props.phone !== true && <Felled enemy={boss.enemy} gods={props.gods ?? []} />}
      {boss === null ? <span className="sr-only">Fight won</span> : isBeaten(boss)}
      {props.coin > 0 && (
        <span {...coin} role="img" aria-label={`${props.coin} coin`} style={{ pointerEvents: "auto" }}>
          <Coins n={props.coin} f={glyph * 1.3} paid />
        </span>
      )}
      {/* 2026-12-28, the round's plan (round.md): "4 rounds, 3,420", chalked beside the coin. */}
      {props.rounds != null && <span data-rounds={props.rounds.n} className="display" style={{ rotate: "-4deg", whiteSpace: "nowrap", fontSize: glyph * (props.phone === true ? 0.8 : 0.95), lineHeight: 1, color: "var(--paper)", opacity: 0.85, ...(large ? { position: "absolute", left: "50%", top: "100%", translate: "-50% 10px" } : {}) }}>{props.rounds.n} {props.rounds.n === 1 ? "round" : "rounds"}, {whole(props.rounds.sum)}</span>}
      {paid !== null && <PlacePays paid={paid} narrow={large} phone={props.phone === true} />}
    </h2>
  );
}

// ---- Wheels's cart: the Shop ------------------------------------------------------------------------------------------------

/**
 * Wheels's cart on its shelves (cart.tsx): the parts and the card taken out, the cards a fight could offer, and the ones she
 * has fixed with the ones sold only here. More, and other things, than after a fight (the owner, 2026-12-19: "the card
 * selection is just the same 3 cards you'd get after a fight but you're also paying money"). The cart stays open until she
 * leaves it.
 */
function Shop(props: Props) {
  const m = props.model, shop = shopOf(m), { box } = props, at = cartOf(box), foot = kerbH(box);
  const [dear, setDear] = useState(false);
  return (
    <>
      <PlaceBehind o={pageObs(m)} w={box.size.w} h={box.size.h - foot} region="fence" at={at.wheels.x} />
      <WheelsAtTheCart shop={shop} tall={at.wheels.tall} dear={dear} style={{ position: "absolute", left: at.wheels.x, bottom: foot - 4 * unitOf(box) }} />
      <KerbBar {...props} />
      {shop !== null && (
        <ShopWithDeck
          shop={shop}
          room={box.size}
          foot={foot}
          onDear={setDear}
          page={(open, look) => (
            <>
              <Shelves shop={shop} box={box} onLook={look} onOpen={open} />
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
            {study !== null && <CardList zone={ZONE.fix} room={{ w: r.w, h: r.h }} tail={tailOver(props.box, props.box.size.h - r.y - r.h)} onLook={look} cards={fixList(o!, study)} />}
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
const fixName = (uid: number, does: DeckWork): string => `${WORK[does].act}:${uid}`;

/**
 * A card as it is, beside what a fix makes of it: the words that go with the fix are faint on it. Regression (played by thumb,
 * 2026-12-28): Full Send+ has its new words in green, and that it adds nothing to the line any more was told by nothing.
 */
const asItGoes = (was: CardFace, face: CardFace): CardFace => ((goes) => (goes.length === 0 ? was : { ...was, idle: goes }))(changeIn(was.text, face.text).flat().flatMap((c) => ("was" in c && c.now === "" && /[a-z]/i.test(c.was) ? [c.was] : [])));

/** The deck as a page works on it: at a fix each card as it becomes, its new words marked, and as it is. */
export function fixList(o: Observation, study: StudyView): readonly Listed[] {
  const does = workOf(study);
  return study.upgrades.map((c) => {
    const was = does === "upgrade" ? o.run.deck.find((d) => d.uid === c.uid) : undefined, face = faceOf(c, c.uid), at = fixName(c.uid, does);
    if (was === undefined) return { uid: c.uid, face, at };
    const now = faceOf(was), same = now.cost === face.cost && now.text === face.text && now.pinned === face.pinned;
    return { uid: c.uid, face: fixedFrom(now, face), now: asItGoes(now, face), at, tip: fixWords(was, c), ...(same ? { same } : {}) };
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
  return { title, line: [cost, words].filter((x) => x !== "").join(" ") || `It becomes ${cardLabel(now)}, and nothing on it changes.` };
}

/** The desk's pages between two fights, by the views' names (laid.tsx, which asks for this file once the first fight stands). */
export const DESK_PAGES: PagesBetween = { run: Run, reward: Reward, rest: RestStop, fence: Shop, study: Fix, ending: EndingPage, deck: DeckDrawer, draw: DrawDrawer, discard: DiscardDrawer, map: MapDrawer };
