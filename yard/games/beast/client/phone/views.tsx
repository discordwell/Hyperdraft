// The run's pages between fights on a phone held sideways (the YARD kit, beast stage 2, 2026-12-19), each where
// phone/pages.tsx lays it: the run bar a finger's height across the top; what the page is about at the left; a column
// at the right holding what the right thumb presses, the way on at its foot. The run page draws the plan across
// (grid.tsx `SitePlan`). A card offered, for sale or to make better is read whole before it is taken: a tap opens its
// sheet (parts.tsx `PhoneSheet`: its face, its words, the card made better) with TAKE, BUY or MAKE BETTER on it. Taking
// a card out at the Shop opens his deck over the page as tabs: a tap picks one, TAKE OUT takes it, or a tab dragged
// onto TAKE OUT does.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardFaceView, Observation } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DressItem, Legal, Rect, ViewProps, CardFace, Size } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import type { Taken } from "../../../../packages/shell/src/ui/CardList.tsx";
import { useTaken } from "../../../../packages/shell/src/ui/CardList.tsx";
import { Card, Together } from "../pictured.tsx";
import { CardsCell, cameOf, givenIn, shutInOf } from "../offer.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { shortOf, whyNot } from "../../../../packages/shell/src/ui/refused.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { useTextPx } from "../../../../packages/shell/src/ui/text-px.ts";
import { undoStands } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { behindCount } from "../behind.ts";
import { VideoItem } from "../video-corner.tsx";
import { VideoPick, videosAsked } from "../video-page.tsx";
import type { Dress } from "../dress.tsx";
import { CHANNEL_LINE } from "../dress.tsx";
import { titleOf } from "../../../../packages/shell/src/ui/card/name.ts";
import { struck } from "../../../../packages/shell/src/ui/struck-out.tsx";
import { CardName } from "../plus.tsx";
import { raisedOf } from "../raised.tsx";
import { PRIZE_LINE, RestedNote } from "../fight.tsx";
import { PILE_TIPS, pileTip } from "../../mechanics/cage/pile-words.ts";
import { PhoneFinder } from "../finder.tsx";
import { Machine, machineInside } from "../machine.tsx";
import { RestRoom } from "../rest-room.tsx";
import { Storeroom } from "../storeroom.tsx";
import type { Tray } from "../trays.tsx";
import { Explained, MiniThing, SHORT, TrophyFace, tagWords, thingName, trayCards, trayName, useLamps } from "../trays.tsx";
import { gameAt, ruthHeld } from "../acts.ts";
import { outAgain } from "../back_in.tsx";
import { DeckStep, useDeckSays } from "../bag.tsx";
import { NEXT_PHONE, phoneFrame } from "../end-screen.tsx";
import { wonModel } from "../room-behind.tsx";
import { BLOCK_W, BehindItem, BlockCard, CellsItem, LOCKED_UP, SitePlan, blockFit, cellTip, layerOf, moreCells } from "../grid.tsx";
import { HowHeComes, placeOnPlan } from "../how-he-comes.tsx";
import type { Lit } from "../lights-up.tsx";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { HERO, VALUE, ZONE } from "../shape.tsx";
import { CHALK, HOLDS, PALETTE } from "../skin.tsx";
import { stopNow, useCardComes, useDeckNow, useMoney, walksTo } from "../stop-moves.ts";
import type { Groups } from "../list.tsx";
import { ASPECT } from "../list.tsx";
import { SHEET_OVER, sheetRoom } from "./fight.tsx";
import type { Stack } from "../study.tsx";
import { InHerHands, stacked, studyPlace } from "../study.tsx";
import { offeredFace } from "../in-deck.ts";
import { faceOf, forThisFight, pageObs, pileCards, presentedHand } from "../table.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { Gone, Offered, PageHead, TakeOutState } from "../views.tsx";
import { usePurseWaits, keptWhy, MadeMark, SomeMade, madeTip, useStudyPlaces, bonusAsks, bonusTaken, bonusTip, takenWords, PILE_EMPTY, deckGroups, OwedItem, Plain, PlainButton, skipIsAll, Price, Reading, Wall, choiceParts, finishWords, leaveTip, SHOP_HEADING, TakeOutDeck, notNow, OPEN_TAKE_OUT, owedNow, paidAll, paidIn, paidLine, paidTitle, rewardHeading, lockerSign, rewardParts, betterOf, machineDoes, useShopParts, useStood, useStudyAll, PAGE_WORK, workOf, studyHead, studyLeft, studyParts, useHeadTip, HeadGone, takeOutOffer, takeOutOfferTip, takenOutWords, paidParts, restOf, route } from "../views.tsx";
import type { BonusOffered, BonusTaken } from "../views.tsx";
import { TO_WIKI, thingAttr, trophyPage } from "../wiki.tsx";
import type { BarNeeds, Fold } from "./bar.tsx";
import { phoneBar } from "./bar.tsx";
import type { Page as Laid } from "./rect.tsx";
import { drawerBodyW, phonePlanOver, phoneRestLayout, phoneRewardLayout, phoneRunLayout, phoneShopLayout, phoneStudyLayout, phoneTraySheet, saidTabs, TRAY } from "./pages.tsx";
import type { Listed } from "./parts.tsx";
import { PhoneSheet, PhoneStyle, box, listedWords } from "./parts.tsx";
import { rowsOf } from "../plan-lies.ts";
import { SAID_TAB, SIDE, TAP, lineH } from "./rect.tsx";
import { holdOpens } from "./press.ts";
import { useSheet } from "./sheet.ts";
import { heldWords, trophyThing } from "./trophies.tsx";
import { useSaid } from "./words.tsx";
import { MAIN_KEY } from "../keys.ts";

type Props = ViewProps<Shape>;
/** A page's props with its game's dress (null: plain), as views.tsx `viewsOf` hands them. */
export type Dressed = Props & { readonly dress: Dress | null };

/** A part's rect on a laid-out page, by its name. */
const rectOf = (l: Laid, name: string): Rect | null => l.parts.find((p) => p.name === name)?.r ?? null;

/** The column's slab: the words and pictures of the right-hand column stand on it. */
const SLAB: CSSProperties = { boxSizing: "border-box", borderRadius: "var(--radius)", background: "var(--ground)", color: "var(--paper)" };

// ---- the bar ------------------------------------------------------------------------------------------------------------

/** What the bar between fights holds now (phone/bar.tsx `BarNeeds`). */
export function barNeedsOf(o: BeastObs, unsaved = false, undo = false): BarNeeds {
  const g = gameAt(o);
  const behind = behindCount(g, o);
  const owed = owedNow(o);
  return { fight: false, trophies: o.run.relics.length, video: o.video !== undefined, behind: behind !== null, owed: owed !== null && owed.n > 0, cells: (o.block ?? []).length > 0, undo, map: o.run.map !== undefined, variant: (o.run.tuning?.name ?? null) !== null, unsaved };
}

/** The corners on a phone between fights: health, prize money, the deck, and what the run holds now (phone/bar.tsx). */
export function PhoneBar(props: Dressed) {
  const o = pageObs(props.model);
  return o === null ? null : <PhoneBarOf {...props} o={o} />;
}

function PhoneBarOf(props: Dressed & { readonly o: BeastObs }) {
  const { model: m, o } = props;
  const waits = usePurseWaits(m);
  const gold = useMoney(m) ?? o.run.gold;
  const deck = useDeckSays(useDeckNow(m, o), stopNow(m) !== null);
  const hp = m.view?.hp ?? o.run.hp;
  const bar = phoneBar(props.box.size, barNeedsOf(o, m.shell.saveError !== null, undoStands(m)));
  const folds = new Set(bar.folds);
  return (
    <>
      <PhoneStyle />
      <PhoneFinder
        size={props.box.size}
        bar={bar}
        live={false}
        channel={props.dress === null ? [] : channelOf(props.dress, o, bar.folds)}
        variant={o.run.tuning?.name ?? null}
        plate={{ figure: HERO, hp, maxHp: o.run.maxHp, block: 0, owner: "hero", statuses: [], intent: null }}
        money={{ gold, tip: { title: `${o.run.gold} prize money`, line: PRIZE_LINE }, waits }}
        deck={{ ...deck, open: () => props.send({ kind: "drawer", open: "deck" }) }}
        held={
          <>
            <PhoneHeld o={o} />
            <VideoItem o={o} />
            {!folds.has("behind") && <BehindItem o={o} />}
            {!folds.has("owed") && <OwedItem o={o} />}
          </>
        }
        cells={<CellsItem block={o.block ?? []} out={outAgain(o, gameAt(o))} valueOf={o.screen.view === "board" ? VALUE.cells : undefined} />}
      />
    </>
  );
}

/** His channel's counts a phone has room for (phone/bar.tsx `FOLDS`): with one of them folded the first one's words say all three. */
export function channelOf(dress: Dress, o: Observation, folds: readonly Fold[]): readonly DressItem[] {
  const items = dress.bar(o).items.map((x) => ({ ...x, word: "" }));
  if (folds.includes("watching")) return [];
  if (!folds.includes("subscribed")) return items;
  // Each count by its name and its number, so the three stay a tap away (the phone unit's second player, 2026-12-19: at
  // 750 by 340 their lines could not be reached, and it read "1 likes").
  const line = `${items.map((x) => `${x.tip?.title ?? x.word} ${x.n}`).join(", ")}. ${CHANNEL_LINE}`;
  return items.slice(0, folds.includes("likes") ? 1 : 2).map((x, i) => (i > 0 ? x : { ...x, tip: { title: "Your channel", line } }));
}

/**
 * The trophies he holds, in the bar on a phone: one chip a finger's size, the first one's picture and "+N" for the rest;
 * a tap lists them all with what each does, each with its way to its wiki page (phone/trophies.tsx `heldWords`).
 */
export function PhoneHeld(props: { readonly o: Observation }) {
  const relics = props.o.run.relics;
  const tip = useTip(heldWords(relics));
  if (relics.length === 0) return null;
  const first = relics[0]!;
  return (
    <span {...tip} {...(relics.length === 1 ? trophyThing(first.relic) : {})} role="img" aria-label={`Trophies: ${relics.length}`} data-region="relics" data-held-more={relics.length} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, minWidth: TAP, minHeight: TAP, flex: "none", fontSize: 14 }}>
      {/* On paper, as its lines are ink: on the bar's green a toolbox was a box and a speck over it (played by finger, 2026-12-23). */}
      <span style={{ display: "inline-flex", padding: 2, borderRadius: 7, background: "var(--paper)" }}>
        <Art artKey={`relic/${first.relic}`} w={24} h={24} fit="contain" style={{ width: 24, height: 24 }} />
      </span>
      {relics.length > 1 && <span>+{relics.length - 1}</span>}
    </span>
  );
}

/** A page on a phone: the bar over the page's parts, each drawn at its own place. */
function PhonePage(props: Dressed & { readonly region: string; readonly children: ReactNode }) {
  return (
    <>
      <div data-region={props.region} data-form-page="phone" style={{ position: "absolute", inset: 0 }}>
        {props.children}
      </div>
      <PhoneBar {...props} />
    </>
  );
}

/** The plain ways on (SKIP, LEAVE, BACK), each at its place in the column's foot. */
function Ways(props: { readonly l: Laid; readonly legal: readonly Legal<Shape>[]; readonly names: readonly string[]; readonly back?: boolean; readonly offered?: number; readonly finish?: ReturnType<typeof finishWords>; readonly next?: CSSProperties; readonly main?: boolean }) {
  return (
    <>
      {props.legal.map((l, i) => {
        const r = rectOf(props.l, props.names[i] ?? "");
        if (r === null) return null;
        return (
          <div key={l.key} data-way="" style={{ ...box(r), display: "flex" }}>
            <PlainButton l={l} back={props.back === true && l.action.t === "finishStudy"} many={(props.offered ?? 0) > 1} finish={l.action.t === "finishStudy" ? (props.finish ?? null) : null} {...(props.next === undefined ? {} : { next: props.next })} main={props.main === true} />
          </div>
        );
      })}
    </>
  );
}

/** The size of a bonus's name on a phone. */
export const BONUS_PX = 13;
/** What of a bonus's plate its words have not: its padding and its edge. */
export const BONUS_REST = 2 * 8 + 2;

/** A bonus's words on a phone: its name on two lines at most over all the plate's width, and under it its mark and one line. Side by side, the name was cut to three letters, or to none. */
function PhoneBonusWords(props: { readonly name: string; readonly says: string }) {
  return (
    <span className="col" style={{ flex: 1, minWidth: 0, gap: 0, textAlign: "left", fontFamily: "var(--font-body)", letterSpacing: "normal", whiteSpace: "normal" }}>
      <span style={{ fontSize: BONUS_PX, fontWeight: 600, lineHeight: 1.1, display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{props.name}</span>
      <span className="row" style={{ gap: 4, fontSize: 11, lineHeight: 1.15, whiteSpace: "nowrap" }}>
        <Glyph name="liked" size={12} title="Bonus" />
        {props.says}
      </span>
    </span>
  );
}

/** A room's bonus on a phone's reward page: the crowd's thumbs-up, its name and its price, which a press on it makes the button that gives the prize money (views.tsx `BonusOffer`). */
function PhoneBonus(props: { readonly b: BonusOffered; readonly r: Rect; readonly taken: Taken }) {
  const { b, taken } = props, at = `bonus:${b.name}`, up = taken.up === at;
  const tip = useTip(bonusTip(b));
  return (
    <div data-region="bonus" {...(b.k === null ? {} : taken.on(at))} style={{ ...box(props.r), display: "flex", ...(up ? { outline: `2px solid ${PALETTE.pink}` } : {}) }}>
      <ActionButton goods actionKey={b.k} tip={tip} attrs={thingAttr("t:bonus")} label={`${b.name}. ${bonusTip(b).line}`} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6, padding: "0 8px", minHeight: TAP, ...HOLDS, overflow: "hidden" }}>
        {/* "This room's" is left to its tooltip. */}
        <PhoneBonusWords name={b.name} says={`For ${b.price.replace("this room's ", "")}`} />
      </ActionButton>
      {up && (
        <ActionButton pays actionKey={b.k} control="give" tip={null} attrs={MAIN_KEY} style={{ position: "absolute", right: 0, top: 0, bottom: 0, minHeight: TAP, minWidth: 0, padding: "0 10px", whiteSpace: "nowrap" }}>
          <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>GIVE <Price n={bonusAsks(b)} /></span>
        </ActionButton>
      )}
    </div>
  );
}

/** The bonus taken, in the place it was offered (views.tsx `BonusDone`). */
function PhoneBonusDone(props: { readonly b: BonusTaken; readonly r: Rect }) {
  const words = takenWords(props.b);
  const tip = useSaid({ title: words.title, line: words.line });
  return (
    <div data-region="bonus" style={{ ...box(props.r), display: "flex" }}>
      <span {...tip} {...thingAttr("t:bonus")} data-bonus-taken="" role="img" aria-label={`${words.title}. ${words.line}`} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6, padding: "0 8px", minHeight: TAP, boxSizing: "border-box", border: "var(--stroke-hair) dashed currentColor", borderRadius: "var(--radius)", overflow: "hidden" }}>
        <PhoneBonusWords name={props.b.name} says={props.b.healed === null ? "Taken" : `Healed ${props.b.healed}`} />
      </span>
    </div>
  );
}

/** A page's heading on a phone: its kind's mark and its words, at 24 px. */
function PhoneHeading(props: PageHead & { readonly r: Rect }) {
  const tip = useHeadTip(props.tip);
  return (
    <h2 data-heading="" {...tip} className="display" style={{ ...box(props.r), margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: 24, fontWeight: "normal", whiteSpace: "nowrap", overflow: "hidden" }}>
      <Glyph name={props.glyph} size={22} />
      <span>{props.words}</span>
      <HeadGone gone={props.gone} />
    </h2>
  );
}

/** A card offered drawn whole at its place: a tap opens its sheet, where it is taken, bought or made better. */
function FaceTap(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation | null; readonly r: Rect; readonly zone: string; readonly open: () => void; readonly faded?: boolean; readonly label: string }) {
  const face = offeredFace(props.card, props.uid, props.o);
  // Held, its words are there whole already, under what the sign on its picture counts. Regression (2026-12-27): the note said them twice,
  // and to tap for them, and of the sign nothing.
  const tip = useSaid({ title: titleOf(face), line: `${face.text} Click it to read it whole.`, held: face.inDeck?.line ?? face.text });
  return (
    <UiButton control={`face-${props.uid}`} label={props.label} tip={tip} attrs={{ "data-card-uid": String(props.uid), "data-card-zone": props.zone }} onClick={props.open} style={{ ...box(props.r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS, ...(props.faded === true ? { opacity: 0.5, filter: "grayscale(0.5)" } : {}) }}>
      {/* The face is the tap's whole: its words' marks are read on its sheet, so none of them takes the tap here. */}
      <span style={{ display: "block", pointerEvents: "none" }}>
        <Card face={face} w={props.r.w} h={props.r.h} zone={props.zone} tips={false} />
      </span>
    </UiButton>
  );
}

/** The control a sheet carries: the page's action on the card, its whole room. */
function SheetAct(props: { readonly k: ActionKey | null; readonly reason?: string; /** The machine sells here: no price of it shakes (vending.tsx). */ readonly noSale?: boolean; /** It pays, or gives something up. */ readonly pays?: boolean; readonly lacks?: string | null; readonly control: string; readonly moveOn?: string; readonly children: ReactNode; readonly onPressed?: () => void }) {
  return (
    <span {...(props.noSale === true ? { "data-no-sale": "" } : {})} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "stretch" }}>
      <ActionButton pays={props.pays} actionKey={props.k} short={props.lacks} attrs={MAIN_KEY} {...(props.reason === undefined ? {} : { reason: props.reason })} control={props.control} {...(props.moveOn === undefined ? {} : { moveOn: props.moveOn })} {...(props.onPressed === undefined ? {} : { onPressed: props.onPressed })} style={{ flex: 1, minHeight: TAP, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 20 }}>
        {props.children}
      </ActionButton>
    </span>
  );
}

/** The words of a sheet's button that takes a card, TAKE or BUY; while it stands there, the deck's own number over the sheet says what it comes to. */
function SheetTake(props: { readonly words: ReactNode; readonly by?: number }) {
  const by = props.by ?? 1;
  return (
    <>
      {by > 0 && <DeckStep by={by} />}
      {props.words}
    </>
  );
}

// ---- the run page -------------------------------------------------------------------------------------------------------

/**
 * The run page on a phone: the plan across, the whole page under the bar, on the Site's wall, and the heal just taken in its corner.
 */
export function PhoneRun(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const layer = layerOf(m);
  const heal = m.rest?.heal ?? null;
  const choice = choiceParts(m);
  const map = layer.map;
  if (o === null || map === undefined)
    return (
      <PhonePage {...props} region={heal === null ? "run" : "rest"}>
        {null}
      </PhonePage>
    );
  const size = props.box.size;
  const open = Object.fromEntries(layer.open.map((x) => [x.place.id, x.key] as const));
  const rows = rowsOf(map);
  const perRow = Array.from({ length: rows }, (_, r) => map.stops.filter((s) => (s.row ?? 0) === r).length);
  const l = phoneRunLayout(size, { bar: barNeedsOf(o), rows, perRow, rested: heal !== null });
  return (
    <PhonePage {...props} region={heal === null ? "run" : "rest"}>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: PHONE.bar, width: size.w, height: size.h - PHONE.bar, isolation: "isolate", pointerEvents: "none" }}>
        <Wall model={props.model} w={size.w} h={size.h} over={{ x: 0, y: PHONE.bar }} />
      </div>
      <SitePlan map={map} open={open} geometry={l.geometry} act={o.run.act} choosing={choice.things.length > 0} walks={walksTo(props.model)} />
      {heal !== null && (
        <RestedNote heal={m.rest} style={{ ...box(rectOf(l, "rested")!), boxSizing: "border-box", padding: 0, flexDirection: "column", justifyContent: "center", gap: 2, fontSize: 20, lineHeight: 1, zIndex: 2 }} />
      )}
      {choice.plain.length > 0 && <div style={{ position: "absolute", left: l.plan.x, top: l.plan.y, zIndex: 2 }}><Plain legal={choice.plain} /></div>}
      <HowHeComes o={o} at={placeOnPlan(map, l.geometry)} />
    </PhonePage>
  );
}

/** The page before an act of a run with videos on a phone (video-page.tsx): all of them side by side, under the bar. */
export function PhoneVideos(props: Dressed) {
  const o = pageObs(props.model), { w, h } = props.box.size;
  if (o === null) return null;
  const at = { x: SIDE + 6, y: PHONE.bar + 4, w: w - 2 * (SIDE + 6), h: h - PHONE.bar - 8 };
  return (
    <PhonePage {...props} region="run">
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: PHONE.bar, width: w, height: h - PHONE.bar, isolation: "isolate", pointerEvents: "none" }}>
        <Wall model={props.model} w={w} h={h} over={{ x: 0, y: PHONE.bar }} />
      </div>
      <div style={{ ...box(at), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <VideoPick offers={videosAsked(props.model)} o={o} w={at.w} h={at.h} />
      </div>
    </PhonePage>
  );
}

/** The Rest room on a phone, until he has chosen (rest-room.tsx). */
export function PhoneRest(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const rest = restOf(props.model, o);
  const at = rectOf(phoneRestLayout(props.box.size, { bar: barNeedsOf(o), things: rest.things.map((t) => t.what) }), "offer")!;
  return (
    <PhonePage {...props} region="rest">
      <div style={box(at)}>
        <RestRoom {...rest} now={props.model.obs} w={at.w} h={at.h} form="phone" />
      </div>
    </PhonePage>
  );
}

// ---- the reward ---------------------------------------------------------------------------------------------------------

/**
 * The reward on a phone: the heading over the cards offered (a tap on one opens its sheet with TAKE), or the trophies in
 * their lockers (storeroom.tsx); in the column, what the cells paid, and the way on at its foot.
 */
export function PhoneReward(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const parts = useStood(m, rewardParts(m)), stop = stopNow(m);
  const cards = useRef<HTMLDivElement>(null);
  useCardComes(cards, stop);
  const [sheet, setSheet] = useSheet<number>(m.obs);
  if (o === null)
    return (
      <PhonePage {...props} region="reward">
        {null}
      </PhonePage>
    );
  const head = rewardHeading(o);
  const shut = shutInOf(o);
  const taken = bonusTaken(m), taking = useTaken(m.obs);
  const l = phoneRewardLayout(props.box.size, { lockers: parts.trophies, cell: shut.length > 0, more: o.screen.view === "reward" && o.screen.choice.choice === "card" && (o.screen.choice.picks ?? 1) > 1, bonus: parts.bonus.length + (taken === null ? 0 : 1), bar: barNeedsOf(o), cards: parts.cards.length, paid: o.paid !== undefined, ways: parts.plain.length, beside: wonModel(m) !== null });
  const shown = parts.cards.find((c) => c.uid === sheet) ?? null;
  return (
    <PhonePage {...props} region="reward">
      {head !== null && rectOf(l, "heading") !== null && <PhoneHeading glyph={head.glyph} words={head.words} r={rectOf(l, "heading")!} />}
      {o.paid !== undefined && rectOf(l, "paid") !== null && <PhonePaid paid={o.paid} r={rectOf(l, "paid")!} />}
      {parts.trophies.length > 0 && (
        <div style={box(rectOf(l, "offer")!)}>
          <Storeroom things={parts.trophies} stop={stop} sign={lockerSign(o)} label={head?.words ?? ""} w={rectOf(l, "offer")!.w} h={rectOf(l, "offer")!.h} form="phone" />
        </div>
      )}
      {rectOf(l, "cell") !== null && <CardsCell shut={shut} came={cameOf(o)} of={givenIn(o, parts.cards.length)} w={rectOf(l, "cell")!.w} h={rectOf(l, "cell")!.h} style={{ position: "absolute", left: rectOf(l, "cell")!.x, top: rectOf(l, "cell")!.y }} />}
      {parts.cards.length > 0 && (
        <div ref={cards} data-zone="reward" style={{ ...box(rectOf(l, "offer") ?? { x: 0, y: 0, w: 0, h: 0 }), overflow: l.cardsScroll ? "auto hidden" : "visible" }}>
          {/* Not clipped where the cards stand still: a rarity tag hangs over its card's top. */}
          <Together cards={parts.cards.map((c) => offeredFace(c.card, c.uid, o))}>
            {parts.cards.map((c, i) => {
              const r = rectOf(l, `card ${i + 1}`);
              const area = rectOf(l, "offer")!;
              const at = r ?? { x: area.x + i * (l.face.w + 6), y: area.y, w: l.face.w, h: l.face.h };
              const still = { ...at, x: at.x - area.x, y: at.y - area.y };
              return (
                <div key={c.uid} style={box(still)}>
                  <span aria-hidden="true" style={phoneFrame} />
                  <FaceTap card={c.card} uid={c.uid} o={o} r={{ ...still, x: 0, y: 0 }} zone="reward" open={() => setSheet(c.uid)} label={`Read ${titleOf(faceOf(c.card, c.uid, o))}`} />
                </div>
              );
            })}
          </Together>
        </div>
      )}
      {taken !== null && rectOf(l, "bonus 1") !== null && <PhoneBonusDone b={taken} r={rectOf(l, "bonus 1")!} />}
      {parts.bonus.map((x, i) => {
        const r = rectOf(l, `bonus ${i + (taken === null ? 1 : 2)}`);
        return r === null ? null : <PhoneBonus key={x.k ?? x.name} b={x} r={r} taken={taking} />;
      })}
      <Ways l={l} legal={parts.plain} names={parts.plain.map((_, i) => `way ${i + 1}`)} offered={parts.trophies.length} next={NEXT_PHONE} main={skipIsAll(parts)} />
      {shown !== null && (
        <PhoneSheet
          size={props.box.size}
          card={shown.card}
          uid={shown.uid}
          o={o}
          offered
          close={() => setSheet(null)}
          act={
            <SheetAct k={shown.k} control={`take-${shown.uid}`} moveOn="card">
              <SheetTake words="TAKE" />
            </SheetAct>
          }
        />
      )}
    </PhonePage>
  );
}

/**
 * What the fight's cells paid, in the column: each cell's heads squared and the pay; the sentence a tap away. Under it,
 * in the same finger's row, what a Hard fight or a floor's boss paid on top (the desk's `CellsPaid` draws it at its row's
 * end; LN540). Regression (beast-wiki mend r2, 2026-12-20, after the lane's A4 r2 joined this branch): the phone drew
 * the cells' pay alone, so after a Hard fight the money rose by more than the page said.
 * The row says so many cells' squares, what so many paid, or how many paid (`PAID_ROW`, fewer where the sum stands beside
 * them), so the pay itself always stands in the column. Regression (2026-12-21): three cells' squares were wider than the
 * column, which cut the first cell's mark and the whole of the pay. Regression (played by finger, 2026-12-23): two cells'
 * squares and a bonus ran under the sum, whose + lay on their last numbers.
 */
const PAID_ROW = { alone: { squares: 2, pays: 4 }, summed: { squares: 1, pays: 3 } } as const;
function PhonePaid(props: { readonly paid: NonNullable<BeastObs["paid"]>; readonly r: Rect }) {
  const p = props.paid;
  const tip = useTip({ title: paidTitle(p), line: paidLine(p) }, { focusable: false });
  const n = p.cells.length;
  // Each part past the cells by its mark and its number, its name a tap away. All the purse gained stands beside them, the
  // largest number there is, as on a desk (end-screen.tsx).
  const parts = paidParts(p);
  const most = parts.length === 0 ? PAID_ROW.alone : PAID_ROW.summed;
  const short = n > most.squares;
  const all = (field: string, pay: number) => (
    <span style={{ flex: "none", color: CHALK, fontSize: parts.length > 2 ? 17 : 22, lineHeight: 1 }}>
      +<span data-value-of={field}>{pay}</span>
    </span>
  );
  const cells = (
    <>
      {short && <Glyph name="shut" size={14} />}
      {n > most.pays && <span data-paid-cells={n}>×{n}</span>}
      {(n > most.pays ? [] : p.cells).map((c, i) => (
        <span key={i} data-paid-cell={c.heads} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          {i > 0 && <span style={{ marginRight: short ? 0 : 4 }}>+</span>}
          {!short && <Glyph name="shut" size={14} />}
          <span>{short ? c.pays : `${paidIn(c)}×${paidIn(c)}${c.pays > paidIn(c) ** 2 ? "×2" : ""}`}</span>
        </span>
      ))}
      {n > 0 && <span>=</span>}
      {parts.length === 0 ? all(VALUE.paid, p.pay) : <span data-value-of={VALUE.paid}>{p.pay}</span>}
    </>
  );
  const row = { display: "flex", alignItems: "center", justifyContent: "center", gap: !short ? 5 : parts.length === 0 ? 3 : 2 } as const;
  return (
    <div {...tip} data-paid="" role="img" aria-label={paidTitle(p)} className="display" style={{ ...box(props.r), ...SLAB, ...row, ...(parts.length === 0 ? {} : { gap: 6 }), fontSize: 13, whiteSpace: "nowrap", overflow: "hidden" }}>
      {parts.length === 0 ? (
        cells
      ) : (
        <>
          <span style={{ display: "grid", justifyItems: "end", minWidth: 0, lineHeight: "18px" }}>
          <span style={row}>{cells}</span>
          <span style={{ ...row, gap: 4 }}>
            {parts.map((x) => (
              <span key={x.field} {...x.attrs} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                <Glyph name={x.glyph} size={13} />
                <span>
                  {x.n < 0 ? "−" : parts.length > 2 ? "" : "+"}
                  <span data-value-of={x.field}>{Math.abs(x.n)}</span>
                </span>
              </span>
            ))}
          </span>
          </span>
          {all(VALUE.paidAll, paidAll(p))}
        </>
      )}
    </div>
  );
}

/** A line of the story (views.tsx `StoryLine`), at 13 px or 12; it scrolls where it is longer. */
function PhoneStory(props: { readonly line: { readonly by: string; readonly text: string }; readonly r: Rect }) {
  const px = useTextPx()(rectPx(props.r));
  return (
    <p data-story-line="" style={{ ...box(props.r), ...SLAB, margin: 0, padding: 4, overflowY: "auto", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: px, lineHeight: `${lineH(px)}px` }}>
      <span data-words="story" className="display" style={{ marginRight: 6, opacity: 0.85 }}>
        {struck(props.line.by)}
      </span>
      {/* A speaker's story, drawn plain: its "cell", "door" and "quiet" are the story's, not the rules' (beast-wiki
          verify r1, 2026-12-20: "back in my cell" and "pointed at the door" were marked as the cage's terms). */}
      <span data-words="story">{struck(props.line.text)}</span>
    </p>
  );
}
const rectPx = (r: Rect): number => (r.h >= 2 * lineH(13) ? 13 : 12);

// ---- the Shop -------------------------------------------------------------------------------------------------------------

/**
 * The Shop on a phone: the machine across the page, its trays in their hatches (a tap raises one's two things whole, with
 * BUY), the way a card goes out in its chute (which opens his deck over the page), and LEAVE under it.
 */
export function PhoneShop(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const { parts, stop } = useShopParts(m);
  const lamps = useLamps(parts.trays);
  const [sheet, setSheet] = useSheet<string>(m.obs);
  const [gone, setGone] = useState<Gone | null>(null);
  if (o === null || o.screen.view !== "fence")
    return (
      <PhonePage {...props} region="fence">
        {null}
      </PhonePage>
    );
  const f = o.screen;
  const n = parts.trays.length;
  const l = phoneShopLayout(props.box.size, { bar: barNeedsOf(o), trays: n });
  // A tray bought takes its sheet with it.
  const shown = stop !== null ? null : (parts.trays.find((t) => t.id === sheet && !t.sold) ?? null);
  const offer = takeOutOffer(f, parts, o.run.gold);
  const opened = m.removing === true && offer === "open";
  const at = rectOf(l, "machine")!;
  const inside = machineInside(at.w, at.h, n);
  const chute = { x: 0, y: 0, w: inside.chute.w, h: inside.chute.h };
  return (
    <PhonePage {...props} region="fence">
      {/* His deck over the page puts it out of reach, as on the desk. */}
      <div inert={opened} style={{ display: "contents" }}>
        <div style={box(at)}>
          <Machine
            w={at.w}
            h={at.h}
            n={n}
            lamps={lamps}
            shut={f.removalUsed}
            does={machineDoes(stop, parts.trays, gone?.card ?? null)}
            chute={
              f.removalUsed ? (
                <span data-taken-out="" className="display" style={{ ...box(chute), display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: PALETTE.paper, fontSize: 17, textAlign: "center" }}>
                  <Words text={takenOutWords(gone?.name ?? null)} />
                </span>
              ) : (
                <TakeOutOpen r={chute} n={f.removalPrice} offer={offer} gold={o.run.gold} open={() => props.send({ kind: "local", msg: OPEN_TAKE_OUT })} />
              )
            }
          >
            <div data-zone="shop" style={{ position: "absolute", inset: 0 }}>
              {parts.trays.map((t, i) => {
                const r = inside.hatches[i]!;
                return <TrayTap key={t.id} t={t} low={lamps[i] === "low"} o={o} r={{ ...r, x: r.x - inside.window.x, y: r.y - inside.window.y }} thing={l.thing} open={() => setSheet(t.id)} />;
              })}
            </div>
          </Machine>
        </div>
        <PhoneHeading glyph="shop" words={SHOP_HEADING} r={rectOf(l, "heading")!} />
        <Ways l={l} legal={parts.plain} names={parts.plain.map(() => "leave")} main />
        {shown !== null && <TraySheet key={shown.id} t={shown} o={o} size={props.box.size} close={() => setSheet(null)} />}
      </div>
      {opened && <TakeOutDeck o={o} parts={parts} top={PHONE.bar} send={props.send} onTaken={setGone} />}
    </PhonePage>
  );
}

/** A tray in its hatch: its two things small, by picture and name, its tag under them; a tap raises them whole. */
function TrayTap(props: { readonly t: Tray; readonly low: boolean; readonly o: BeastObs; readonly r: Rect; readonly thing: { readonly w: number; readonly h: number }; readonly open: () => void }) {
  const { t, r, thing } = props;
  const name = trayName(t);
  const tag = useTip(tagWords(t, props.o.run.gold), { focusable: false, acts: true });
  const soldTip = useTip({ title: `${name}: sold`, line: "You bought the tray. Both are yours now." });
  if (t.sold)
    return (
      <span {...soldTip} data-sold="" role="img" aria-label={`${name}: sold`} style={box(r)} />
    );
  const off = t.k === null;
  return (
    <UiButton control={`tray-${t.id}`} label={`${name}, for ${t.price}`} attrs={{ "data-tray": t.id, "data-in-hatch": "", ...(off ? { "data-short": "" } : {}), ...t.things.reduce((a, x) => (x.on === "trophy" ? { ...a, ...trophyThing(x.relic) } : a), {}) }} onClick={props.open} style={{ ...box(r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: TRAY.pad, display: "flex", justifyContent: "center", gap: TRAY.gap, ...(props.low ? SHORT : {}) }}>
        {t.things.map((x) => (
          <Explained key={thingName(x)} t={x} o={props.o} bare>
            <MiniThing t={x} o={props.o} w={thing.w} h={thing.h} />
          </Explained>
        ))}
      </span>
      <span data-tag="" {...tag} style={{ position: "absolute", left: "50%", bottom: 2, transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", height: TRAY.tag, padding: "0 8px", boxSizing: "border-box", borderRadius: 9, background: PALETTE.paper, color: PALETTE.ink, border: `1.5px ${props.low ? "dashed" : "solid"} ${PALETTE.ink}`, whiteSpace: "nowrap", fontSize: 12 }}>
        <Price n={t.price} full={t.full} />
      </span>
    </UiButton>
  );
}

/** A tray raised over the hatch: its two things whole, side by side, and BUY, which buys both. A tap on a card reads it, made better too; a trophy has its way to the wiki. */
function TraySheet(props: { readonly t: Tray; readonly o: BeastObs; readonly size: Size; readonly close: () => void }) {
  const { t, o, size } = props, room = sheetRoom(size);
  const [read, setRead] = useState<number | null>(null);
  const s = phoneTraySheet(room, t.things.length);
  const rel = (r: Rect): Rect => ({ ...r, x: r.x - room.x, y: r.y - room.y });
  const card = t.things.flatMap((x) => (x.on === "card" && x.uid === read ? [x] : []))[0] ?? null;
  const trophy = t.things.flatMap((x) => (x.on === "trophy" ? [x] : []))[0] ?? null;
  const page = trophy === null ? null : trophyPage(trophy.relic);
  const pageTip = useTip({ title: `${trophy?.name ?? ""}: wiki`, line: "" });
  if (card !== null) return <PhoneSheet size={size} card={card.card} uid={card.uid} o={o} offered close={() => setRead(null)} />;
  return (
    <div data-region="sheet" data-sheet-of={t.id} role="dialog" aria-label={trayName(t)} onClick={(e) => e.target === e.currentTarget && props.close()} style={{ ...box(room), zIndex: SHEET_OVER.page, background: "color-mix(in srgb, var(--ground) 94%, transparent)", color: "var(--paper)" }}>
      <Together cards={t.things.map((x) => (x.on === "card" ? offeredFace(x.card, x.uid, o) : null))}>
        {t.things.map((x, i) => {
          const r = rel(s.faces[i]!);
          return x.on === "trophy" ? (
            <span key={x.relic} style={box(r)}>
              <TrophyFace t={x} o={o} w={r.w} h={r.h} />
            </span>
          ) : (
            <span key={x.uid} style={box(r)} data-tray-card={x.uid} role="button" aria-label={`Read ${thingName(x)}`} onClick={() => setRead(x.uid)}>
              <Explained t={x} o={o}>
                <Card face={offeredFace(x.card, x.uid, o)} w={r.w} h={r.h} zone="sheet" tips={false} />
              </Explained>
            </span>
          );
        })}
      </Together>
      {page !== null && trophy !== null && (
        <div style={{ ...box({ ...rel(s.act), y: rel(s.act).y - TAP - 8, h: TAP }), display: "flex" }}>
          <UiButton control="sheet-wiki" label={`${trophy.name}: wiki`} tip={pageTip} attrs={trophyThing(trophy.relic)} onClick={() => (props.close(), openWiki(page))} style={{ flex: 1, minHeight: TAP, fontSize: 20 }}>
            {TO_WIKI}
          </UiButton>
        </div>
      )}
      <div data-sheet-act="" style={{ ...box(rel(s.act)), display: "flex", alignItems: "stretch" }}>
        <SheetAct k={t.k} reason={notNow(t.sold, t.price, o.run.gold)} noSale pays lacks={t.sold ? null : shortOf(t.price, o.run.gold)} control={`buy-${t.id}`} moveOn="card">
          <SheetTake words={<>BUY <Price n={t.price} full={t.full} /></>} by={trayCards(t)} />
        </SheetAct>
      </div>
      <button type="button" data-control="sheet-close" aria-label="Close" onClick={props.close} style={{ ...box(rel(s.close)), minWidth: TAP, minHeight: TAP, padding: 0, fontSize: 22 }}>
        ×
      </button>
    </div>
  );
}

/** The way a card goes out, in the chute: its sign and its price, and it opens his deck over the page to pick from. Shut, it says why. */
function TakeOutOpen(props: { readonly r: Rect; readonly n: number; readonly offer: TakeOutState; readonly gold: number; readonly open: () => void }) {
  const tip = useTip(takeOutOfferTip(props.offer, props.n, props.gold));
  return (
    <span data-no-sale="" {...(props.offer === "open" ? {} : { ...tip, "data-not-now": "" })} style={box(props.r)}>
      <UiButton control={TAKE_OUT.open} label={`Take a card out, for ${props.n}`} tip={tip} disabled={props.offer !== "open"} attrs={whyNot(props.offer === "short" ? shortOf(props.n, props.gold) : null)} onClick={props.open} style={{ width: props.r.w, height: props.r.h, boxSizing: "border-box", display: "grid", placeItems: "center", padding: "0 4px", border: "none", background: "transparent", color: PALETTE.paper, minHeight: TAP, ...HOLDS, ...(props.offer === "open" ? {} : { opacity: 0.6 }) }}>
        <span className="display" style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "2px 6px", fontSize: 17 }}>
          <Glyph name="gone" size={24} />
          <Price n={props.n} />
        </span>
      </UiButton>
    </span>
  );
}

/** A tab's look: a card's paper, its name over its numbers. */
const TAB: CSSProperties = { boxSizing: "border-box", padding: "4px 6px", minHeight: 0, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "stretch", textAlign: "left", ...HOLDS, background: "var(--card, var(--paper))", color: "var(--on-card, var(--ink))", borderRadius: 6 };

// ---- Ruth's page --------------------------------------------------------------------------------------------------------

/**
 * Ruth's page on a phone: the heading, the cards she can make better with their words, equal ones once (a tap opens the card
 * as it is with the card made better beside it, and MAKE BETTER), and in the column his own reading while she is held and
 * the ways on.
 */
export function PhoneStudy(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const parts = useStood(m, studyParts(m)), stop = stopNow(m);
  const places = useStudyPlaces(parts.cards, o), all = useStudyAll(o);
  const [sheet, setSheet] = useSheet<number>(m.obs);
  if (o === null || o.screen.view !== "study")
    return (
      <PhonePage {...props} region="study">
        {null}
      </PhonePage>
    );
  const work = workOf(o);
  const held = ruthHeld(o) && work === "upgrade";
  const cards = stacked(places).map((c) => {
    const card = o.run.deck.find((x) => x.uid === c.uid) ?? c.card;
    // One that stays in his deck says why in place of its words, which a tap still opens. Regression (2026-12-27): it lay there grey, and only a tap said it.
    const face = faceOf(card, c.uid, o), why = work === "remove" && !c.made ? keptWhy(card, c.k, true) : null;
    return { c, card, face, says: why ?? face.text };
  });
  const l = phoneStudyLayout(props.box.size, { bar: barNeedsOf(o), cards: cards.map((x) => ({ title: titleOf(x.face), text: x.says })), reading: held, ways: parts.plain.length });
  const area = rectOf(l, "cards")!;
  const shown = parts.cards.find((c) => c.uid === sheet) ?? null;
  const now = shown === null ? null : (o.run.deck.find((c) => c.uid === shown.uid) ?? null);
  return (
    <PhonePage {...props} region="study">
      <PhoneHeading {...studyHead(o, all)} r={rectOf(l, "heading")!} />
      {held && rectOf(l, "reading") !== null && (
        <div style={{ ...box(rectOf(l, "reading")!), display: "flex" }}>
          <Reading w={rectOf(l, "reading")!.w} h={rectOf(l, "reading")!.h} n={all} />
        </div>
      )}
      <div data-zone="study" style={{ ...box(area), overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ position: "relative", height: l.tall }}>
          {cards.map(({ c, face, says }, i) =>
            c.made ? <MadeTab key={c.key} c={c} face={face} r={l.tabs[i]!} /> : (
              <ReadTab key={c.key} control={`study-${face.title}`} title={titleOf(face)} said={says} {...(says === face.text ? { says: PAGE_WORK[work].press } : {})} n={c.n} r={l.tabs[i]!} attrs={{ ...studyPlace(c.uid), ...(c.n > 1 ? { "data-study-more": "" } : {}) }} off={c.k === null} open={() => setSheet(c.uid)}>
                {c.done > 0 && <SomeMade done={c.done} style={{ right: c.n > 1 ? 34 : 4, top: 3 }} />}
              </ReadTab>
            ),
          )}
        </div>
      </div>
      <Ways l={l} legal={parts.plain} names={parts.plain.map((_, i) => `way ${i + 1}`)} back={o.screen.back === true} finish={finishWords(studyLeft(o), all, work)} />
      <InHerHands stop={stop} o={o} better={betterOf(stop, parts.cards)} {...onHerTable(props.box.size)} />
      {shown !== null && (
        <PhoneSheet
          size={props.box.size}
          card={now ?? shown.card}
          uid={shown.uid}
          o={o}
          // Regression (a player, 2026-12-28): over TAKE A SECOND stood the card and the card made better, and nothing said which one he gets.
          asItIs={work !== "upgrade"}
          close={() => setSheet(null)}
          act={
            <SheetAct pays k={shown.k} {...(shown.k === null && work === "remove" ? { reason: keptWhy(shown.card, null, true) ?? "" } : {})} control={`better-${shown.uid}`}>
              {PAGE_WORK[work].act}
            </SheetAct>
          }
        />
      )}
    </PhonePage>
  );
}

/** A card of a list with its words, inside: its name, how many he holds of it, and what it says, whole (pages.tsx `saidTabs`). */
function SaidBody(props: { readonly title: string; readonly text: string; readonly n: number }) {
  return (
    <>
      <span className="display" style={{ display: "flex", justifyContent: "space-between", gap: 6, fontSize: SAID_TAB.name, lineHeight: `${lineH(SAID_TAB.name)}px`, whiteSpace: "nowrap" }}>
        <CardName label={props.title} />
        {props.n > 1 && <span data-copies-chip={props.n}>×{props.n}</span>}
      </span>
      <span data-words="rules" data-said-words="" style={{ fontSize: SAID_TAB.words, lineHeight: `${lineH(SAID_TAB.words)}px` }}>
        <RulesText text={props.text} size={SAID_TAB.words} tips={false} />
      </span>
    </>
  );
}
const SAID: CSSProperties = { ...TAB, justifyContent: "flex-start", padding: `4px ${SAID_TAB.side}px` };

/** The same as a list of the shell's draws it, in its column's width. */
export function SaidTab(props: { readonly face: Pick<CardFace, "title" | "text" | "upgraded">; readonly n: number; readonly selected: boolean }) {
  return (
    <span style={{ ...SAID, height: "100%", minHeight: TAP, border: "var(--stroke) solid var(--card-frame)", ...(props.selected ? { outline: "var(--stroke) solid var(--focus)", outlineOffset: 0 } : {}) }}>
      <SaidBody title={titleOf(props.face)} text={props.face.text} n={props.n} />
    </span>
  );
}

/** Cards she has made better on this visit, in their place (views.tsx `studyPlaces`): as the deck holds them now, marked. */
function MadeTab(props: { readonly c: Stack; readonly face: ReturnType<typeof faceOf>; readonly r: Rect }) {
  const tip = useSaid(madeTip(props.face));
  return (
    <span {...tip} {...studyPlace(props.c.uid)} role="img" aria-label={madeTip(props.face).title} style={box(props.r)}>
      <span style={{ ...SAID, width: "100%", height: "100%", opacity: 0.6 }}>
        <SaidBody title={titleOf(props.face)} text={props.face.text} n={props.c.n} />
      </span>
      <MadeMark h={20} style={{ left: "auto", right: 40, top: 2, transform: "none" }} />
    </span>
  );
}

/** How large a card stands on a phone while Ruth works on it, and where: over the middle of the page, for its tab is too small for it. */
const onHerTable = (size: { readonly w: number; readonly h: number }) => {
  const h = Math.min(290, size.h - PHONE.bar - 40);
  return { w: Math.round(h / ASPECT), h, lifts: { x: size.w / 2, y: PHONE.bar + (size.h - PHONE.bar) / 2 + 8 } };
};

/** A card of a list on a phone, its words in it: a tap, or a hold, opens it large (`open`). `said`: its own words, and what the page says of it after them. */
function ReadTab(props: { readonly title: string; readonly said: string; readonly says?: string; readonly n: number; readonly r: Rect; readonly control: string; readonly attrs: Readonly<Record<string, string>>; readonly off?: boolean; readonly open: () => void; readonly children?: ReactNode }) {
  const { title, said } = props;
  const tip = useSaid({ title, line: props.says === undefined ? said : `${said} ${props.says}` });
  const open = useRef(props.open);
  useLayoutEffect(() => void (open.current = props.open));
  const [hold] = useState(() => holdOpens(() => window, () => open.current()));
  useEffect(() => hold.stop, [hold]);
  return (
    <span onPointerDown={hold.down} style={{ display: "contents" }}>
      <UiButton control={props.control} label={`Read ${title}`} tip={tip} attrs={props.attrs} onClick={props.open} style={{ ...box(props.r), ...SAID, ...(props.off === true ? SHORT : {}) }}>
        <SaidBody title={title} text={said} n={props.n} />
        {props.children}
      </UiButton>
    </span>
  );
}

// ---- the drawers -------------------------------------------------------------------------------------------------------


/**
 * Cards in a drawer on a phone (the deck, the draw and discard piles) with their words whole, each once with how many
 * copies he holds; a tap opens one large over the whole page, the card made better beside it, and the list stands where it
 * was as it closes. `better`: the list shows them made better (the deck's toggle).
 */
export function PhoneCardTabs(props: { readonly cards: Groups; readonly o: Observation | null; readonly size: Size; readonly zone: string; readonly better?: boolean }) {
  const { o, size } = props;
  const list = useRef<HTMLDivElement | null>(null);
  const [sheet, setSheet] = useState<{ readonly uid: number; readonly over: Element } | null>(null);
  const cards = props.cards.map(({ card: c, n }) => {
    const face = (props.better === true ? raisedOf(c, c.uid, o)?.face : undefined) ?? faceOf(c, c.uid, o), fight = forThisFight(o, c.uid);
    return { c, n, id: face.title, title: titleOf(face), text: fight === null ? face.text : `${face.text} ${fight.line}` };
  });
  const { tabs, h } = saidTabs(cards, drawerBodyW(size));
  const open = (uid: number) => setSheet({ uid, over: list.current!.closest('[data-region="app"]') ?? list.current! });
  const shown = sheet === null ? null : (cards.find((x) => x.c.uid === sheet.uid)?.c ?? null);
  return (
    <div ref={list} data-zone={props.zone} style={{ position: "relative", width: drawerBodyW(size), height: h, marginTop: 8 }}>
      {cards.map(({ c, n, id, title, text }, i) => (
        <ReadTab key={c.uid} control={`read-${id}`} title={title} said={text} n={n} r={tabs[i]!} attrs={{ "data-card-uid": String(c.uid), "data-copies": String(n) }} open={() => open(c.uid)} />
      ))}
      {sheet !== null && shown !== null && createPortal(<PhoneSheet size={size} over="drawer" card={shown} uid={shown.uid} o={o} close={() => setSheet(null)} />, sheet.over)}
    </div>
  );
}

/**
 * A pile of the fight opened on a phone (views.tsx `PileDrawer`): its cards with their words; the discard pile's then the cards
 * played this turn and the cards used up this fight, each under its pile's name and words, where the desk draws them in
 * piles of their own beside the hand. Regression (the beast-phone verifier, r1): the drawer held the discard pile alone,
 * and with it empty would not open, so which cards were out this turn could not be seen on a phone.
 */
export function PhonePileDrawer(props: { readonly model: Model; readonly pile: "draw" | "discard"; readonly size: Size }) {
  const m = props.model;
  const o = m.obs;
  const now = (c: { readonly uid: number }): string | undefined => forThisFight(o, c.uid)?.line;
  const groups = deckGroups(pileCards(m, props.pile), now);
  const out = props.pile === "discard" ? deckGroups(presentedHand(m)?.out ?? [], now) : [];
  const used = props.pile === "discard" ? deckGroups(usedCards(m), now) : [];
  const empty = (
    <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
      {PILE_EMPTY[props.pile]}
    </p>
  );
  if (groups.length === 0 && out.length === 0 && used.length === 0) return empty;
  return (
    <div data-pile-drawer={props.pile} style={{ width: drawerBodyW(props.size) }}>
      {groups.length > 0 ? <PhoneCardTabs cards={groups} o={o} size={props.size} zone={ZONE.deck} /> : empty}
      {out.length > 0 && <PileSection words={PILE_TIPS.played} cards={out} o={o} size={props.size} zone={ZONE.played} />}
      {used.length > 0 && <PileSection words={pileTip("exhausted", gameAt(o))} cards={used} o={o} size={props.size} zone={ZONE.exhausted} />}
    </div>
  );
}

/** The cards used up this fight (not the ones in Wait For It's box), as the replay has folded them, each faced as the deck faces it. */
export function usedCards(m: Model): readonly (CardFaceView & { readonly uid: number })[] {
  const v = m.view?.encounter ?? null;
  const o = m.obs ?? m.shown;
  if (v === null || o === null) return [];
  const deck = new Map(o.run.deck.map((c) => [c.uid as unknown as number, c as CardFaceView & { readonly uid: number }]));
  const boxed = new Set((presentedHand(m)?.box ?? []).map((c) => c.uid));
  return v.exhausted.flatMap((u) => (boxed.has(u as unknown as number) ? [] : (deck.get(u as unknown as number) ?? [])));
}

/** A pile of the discard pile's drawer: its name and words, then its cards. */
function PileSection(props: { readonly words: { readonly title: string; readonly line: string }; readonly cards: Groups; readonly o: Observation | null; readonly size: Size; readonly zone: string }) {
  return (
    <section data-pile-section={props.zone} style={{ marginTop: 16 }}>
      <h3 className="display" style={{ margin: 0, fontSize: 20, fontWeight: "normal" }}>
        {props.words.title}
      </h3>
      <p style={{ margin: "2px 0 0", fontSize: asText(12), lineHeight: 1.3 }}><Words text={props.words.line} /></p>
      <PhoneCardTabs cards={props.cards} o={props.o} size={props.size} zone={props.zone} />
    </section>
  );
}

// ---- the ending -----------------------------------------------------------------------------------------------------

/** The column at the right of a phone's ending picture: his block's card, as wide as the desk's, or what beat him; the card's most height, and the air round what is pinned there. */
export const PHONE_BLOCK = { w: BLOCK_W, h: 190, pad: 8 } as const;

/**
 * A contract on a phone's lost ending, its two sides beside each other: so low that it lies along the picture's foot under
 * his face. Regression (2026-12-23): it stood at the picture's left, as tall as the picture, over all of him.
 */
export const PHONE_CONTRACT = { w: 372, h: 94 } as const;

/** What a tap on his block lists: each cell the card draws by its words (grid.tsx `cellTip`), and the cells past it. */
export function blockRows(block: BeastObs["block"], h: number): readonly Listed[] {
  const fit = blockFit(block.length, h);
  const rows: Listed[] = block.slice(0, fit.shown).map((c) => cellTip(c));
  const more = block.length - fit.shown;
  return more > 0 ? [...rows, moreCells(more)] : rows;
}

/**
 * His block pinned up on the ending's last page on a phone (views.tsx `PinnedBlock`): the plan page's index card at the
 * picture's top right, as the desk pins it over the picture, the card one tap (its cells and its heading are under a
 * finger's size), which lists every cell. Regression (the beast-phone verifier, r1): on a phone it stood over the lines'
 * column and "You won the run!", its heading wrapped over its cells, and its heading, cells and "+3" were 28 to 40 px.
 * As narrow as the desk's: 40 px wider, it lay over his eye behind the lost run's bars (2026-12-23).
 */
export function PhonePinnedBlock(props: { readonly block: BeastObs["block"]; /** How tall the card may be. */ readonly h: number; readonly lit: Lit }) {
  const tip = useTip(listedWords(LOCKED_UP, blockRows(props.block, props.h), "ending-block"), { acts: false });
  return (
    <div {...tip} role="img" aria-label={LOCKED_UP.title} data-region="ending-block" data-block-read="" style={{ position: "absolute", right: PHONE_BLOCK.pad, top: PHONE_BLOCK.pad, width: PHONE_BLOCK.w }}>
      <div style={{ pointerEvents: "none" }}>
        <BlockCard block={props.block} w={PHONE_BLOCK.w} h={props.h} lit={props.lit} />
      </div>
    </div>
  );
}

/** The plan opened over any page on a phone, the whole act across the drawer, looked at: how far he is stands on it. */
export function PhoneMapDrawer(props: { readonly model: Model; readonly size: Size }) {
  const { map } = layerOf(props.model), o = pageObs(props.model);
  if (map === undefined || o === null) return null;
  const geometry = phonePlanOver(rowsOf(map), props.size);
  return (
    <div data-phone-map="" style={{ position: "relative", width: geometry.paper.w, height: geometry.paper.h }}>
      <SitePlan map={map} open={{}} geometry={geometry} act={o.run.act} fighting={o.screen.view === "encounter"} />
    </div>
  );
}

export { leaveTip };
