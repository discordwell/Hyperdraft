// Beast's pages (packages/shell/src/game.ts `Views`), each standing in his video's window (dress.tsx): the run on the
// Site's plan between fights (grid.tsx: what each stop is, and the plan of the floor it is drawn on, LN21 to LN23,
// B5.27), with a Rest just slept shown on it; the fight (fight.tsx, over the stage table.tsx stands); the reward (cards,
// and a trophy offered with its leave); the Shop; Ruth's page (a card made better); the ending; the deck
// and plan drawers; and a scene the run plays as it comes to a row of the plan (LN40: kept from the template).
//
// Every legal action has one control on its page: each page's parts (`rewardParts`, `shopParts`, `studyParts`,
// `choiceParts`) give each action its own control, and the actions left over a plain button with its name. The words are
// the game's own and plain (docs/yard/harness/WORDS.md): prize money, not gold; a trophy, not a relic (asks
// T4-money-words, T4-relic-words).
//
// On the cage (T7 round 10, the pages unit, 2026-12-15): ported from round 1 (beast-v0.5, d6710594b), whose pages held no
// part of the pen but the tin of chalk's ink. New with the trunk's pack: the Rest room is one stop of one thing or
// another (LN125), chosen on the run page before any way on (`choiceParts`); three open lockers follow the first fight
// (`RewardView.opening`, storeroom.tsx); Ruth's page goes back to that choice while no card is made better
// (`StudyView.back`); the Shop says why the kept cards stay (LN169 (1), LN185 (2)); his block between fights stands beside the plan and in the bar (grid.tsx
// `BlockCard`, `CellsItem`); a Rest the run went straight on from stands over the page it came to (the template's
// `RestedOver`, ask T7-rest-seen).
//
// G2 (the rooms unit, 2026-12-17; run/results/G2/r1/p0/architect.md): the pages read content through the run's game
// (acts.ts `gameAt`), so a page finds its act. A boss's trophies are headed by its room; a
// Rest room while Ruth is held is his own reading (story 6.4); a won run ends on its last act's ending, else Act 1's close, then the video's end card, and either ending's last
// page pins up the run's block; the deck drawer is sorted and shows raised faces on a toggle; every card a page draws
// opens its raised face (raised.tsx `RaisedFace`).

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, DeckWork, EndingPanel, FenceView, Game, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, andList, relicsOffered, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, Legal, Rect, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { ATTR, SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { LOST_PART, rewardPart } from "./turns.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { AgainButton, ChooseButton, QUIET, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import { DealOffer, RUN_DEAL_H, RunDeal, useFreshDeal } from "../../../packages/shell/src/ui/Deals.tsx";
import { DEALS_DRESS, HandedContract } from "./deals.tsx";
import { Card } from "./pictured.tsx";
import { PinnedRun } from "./ran.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { SCENE_IN_MS, SCENE_ROWS, ScenePanel, SceneWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { windowWhole } from "../../../packages/shell/src/ui/card/Card.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, PROGRESS_H } from "../../../packages/shell/src/ui/RunBar.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { endLine } from "../../../packages/shell/src/session/past.ts";
import { BackIn, PhoneBackIn, useCaughtPictures, whoIsIn } from "./back_in.tsx";
import { CameraMenu } from "./camera-menu.tsx";
import { Cover, LETTERS, NAME } from "./cover.tsx";
import type { Lit } from "./lights-up.tsx";
import { useLights } from "./lights-up.tsx";
import { WallLine } from "./wall-line.tsx";
import type { Dress } from "./dress.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { cageLine } from "../mechanics/cage/words.ts";
import { behindCount, byFlags, moreAhead } from "./behind.ts";
import { namesOf } from "./cage.tsx";
import { CAPTION_LINES, captionsOf, speakerName } from "./dress.tsx";
import { CHALK, PALETTE, TAG_ABOVE, loudOf, useRead, withoutLoud } from "./skin.tsx";
import { DEEP_CELLS } from "./skin/brush.ts";
import { aheadLine } from "./cage.tsx";
import type { FaceMark, PictureAt } from "./fight.tsx";
import { bareMarks, FaceNumbers, Fight, Held, MAP_LINE, PRIZE_LINE, RESTED_CHIP, fightKeys, healedWords } from "./fight.tsx";
import { gameAt, ruthHeld, studyCount } from "./acts.ts";
import { BagLine, DeckItem, bagMatters, bagWords, deckCount, deckSays, planNote } from "./bag.tsx";
import { DeskBar } from "./desk-bar.tsx";
import { Finder } from "./finder.tsx";
import { LOOK, underCorners } from "./look.ts";
import { gateAsked, gateStartOf } from "./gate.ts";
import { BLOCK_W, BehindItem, BlockCard, CellsItem, SitePlan, blockFit, layerOf, numberWord } from "./grid.tsx";
import { PAYS } from "./beats.tsx";
import { run, useMoves } from "./door.tsx";
import { Book, Videos } from "./history.tsx";
import { useCardsNext } from "./cards-next.ts";
import { CardsCell, shutInOf } from "./offer.tsx";
import type { Tray } from "./trays.tsx";
import { Machine, machineInside } from "./machine.tsx";
import { Rewind, tapeNow, useTape, useTapePictures, woundBack } from "./rewind.tsx";
import { DIMMED, PlaceAlive, PlaceBehind, RestBehind, RoomBehind, placeOfStop, stageScene, wonModel } from "./room-behind.tsx";
import { RestRoom } from "./rest-room.tsx";
import { sleepsNow, stopNow, useCardComes, useDeckNow, useMoney, walksTo } from "./stop-moves.ts";
import type { Stop } from "./stops.ts";
import type { Does, Dropped } from "./vending.tsx";
import { NEXT_BUTTON, NextMark, ON_PICTURE, STILL, STILL_ATTRS, STILL_BUTTON, StillBar, StillLook, besideHim } from "./end-screen.tsx";
import { Storeroom } from "./storeroom.tsx";
import { TraysIn, lampOver, trayCards, traysOf } from "./trays.tsx";
import { RaisedFace, raisedOf } from "./raised.tsx";
import { chapterAct, rowScenes, seamPictures } from "./seam.ts";
import { StripEnd } from "./black-bar.tsx";
import { InHerHands, StudyCard, studyPlace, studyFit, studyRows } from "./study.tsx";
import type { BeastObs, GlyphName, Model, Msg, Paid, Shape } from "./shape.tsx";
import { ART, CONTROL, DRAWER, HERO, VALUE, ZONE } from "./shape.tsx";
import type { CardNumber } from "./table.tsx";
import { cardNumbers, faceOf, forThisFight, pileCards, raisedNumbers } from "./table.tsx";
import { thingAttr } from "./wiki.tsx";
import { useSaid } from "./phone/words.tsx";
import { TAP } from "./phone/rect.tsx";
import { PhoneBar, PhoneCardTabs, PhoneMapDrawer, PhonePileDrawer, PhonePinnedBlock, PhoneRest, PhoneReward, PhoneRun, PhoneShop, PhoneStudy, PHONE_BLOCK, PHONE_CONTRACT_W, drawerBodyW } from "./phone/views.tsx";

type Props = ViewProps<Shape>;
/** A page's props with its game's dress (null: plain), as `viewsOf` hands them. */
type Dressed = Props & { readonly dress: Dress | null };

/** The run bar's own height, as the shell draws it, and the inset of a page's body in its window. */
const BAR_H = 36;
const PAD = 16;
const GAP = 12;
/** A card's height over its width, as the shell's frame draws a hand card (120 by 170). */
export const ASPECT = 170 / 120;

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model): BeastObs | null => m.shown ?? m.obs;

/** The bar's height on a page: its own, and the Route line under it when the dress draws one. */
function barHeight(dress: Dress | null, o: Observation): number {
  return BAR_H + (dress === null || dress.bar(o).progress === undefined ? 0 : PROGRESS_H);
}

/** The window a page of the run stands in: the dress's, or with no dress the page under the bar. */
function windowOf(dress: Dress | null, box: DesignBox, o: Observation | null): Rect {
  if (LOOK !== null && dress !== null && box.form !== "phone") return underCorners(box.size);
  if (dress !== null) return dress.frame.window(box);
  const top = o === null ? BAR_H : barHeight(null, o);
  return { x: 0, y: top, w: box.size.w, h: box.size.h - top };
}

/** The room inside a page's window, its body's padding taken off. */
const inner = (r: Rect): { readonly w: number; readonly h: number } => ({ w: Math.max(0, r.w - 2 * PAD), h: Math.max(0, r.h - 2 * PAD) });

// ---- the bar ------------------------------------------------------------------------------------------------------------

/** Opens the plan over the page (the map drawer), from any page of the run; on the plan's own page it stands pressed. */
export function MapButton(props: { readonly send: Props["send"]; readonly here: boolean }) {
  // `valueOf` stated: left out, the prop reads as Object's own method and fails the type.
  return <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => props.send({ kind: "drawer", open: "map" })} here={props.here} tip={{ title: "The map", line: MAP_LINE }} />;
}

/** Whether this is the first page after a fight just won, its pay still being told. */
const justPaid = (m: Model): boolean => m.won != null && m.won.obs === m.obs;

/** Whether the bar's prize money still says what it was: what a won fight paid counts up from the first of its coins (asked for so, 2026-12-23). */
function usePurseWaits(m: Model): boolean {
  const store = useStore();
  const told = useMoves() && justPaid(m);
  const [waits, setWaits] = useState(told);
  useLayoutEffect(() => {
    setWaits(told);
    if (!told) return;
    return run(store.clock, (ms) => {
      // The page stands a moment after its sounds were asked for, as the sum's parts do.
      if (ms < PAYS.coins - PAYS_IN.lead) return true;
      setWaits(false);
      return false;
    });
  }, [store, told]);
  return told && waits;
}

/**
 * The run bar on a page between fights, under the video's dress: health and prize money on its left, then trophies, the
 * deck, his cells (synthesis 12.3: the run line's "cells 9"), the hard rooms walked past, a forfeit owed, the plan.
 * Regression (the G2 verifier, 2026-12-17; LN294): the money stood on the bar's right, and the deck drawer, which opens
 * on the page's right, covered it at every size. The fight bar keeps it on its left too.
 */
function Bar(props: Dressed) {
  // On a phone, the phone's bar (phone/views.tsx): a finger's height, folded to the row.
  if (props.box.form === "phone") return <PhoneBar {...props} />;
  const o = pageObs(props.model);
  return o === null ? null : <WideBar {...props} o={o} />;
}

function WideBar(props: Dressed & { readonly o: NonNullable<ReturnType<typeof pageObs>> }) {
  const { o } = props;
  const waits = usePurseWaits(props.model);
  const gold = useMoney(props.model) ?? o.run.gold;
  const mine = useDeckNow(props.model, o);
  const hp = props.model.view?.hp ?? o.run.hp;
  const block = o.block ?? [];
  const ahead = aheadNow(o);
  if (LOOK !== null)
    return (
      <Finder
        o={o}
        dress={props.dress}
        act={chapterAct(props.model)}
        size={props.box.size}
        live={false}
        plate={{ figure: HERO, hp, maxHp: o.run.maxHp, block: 0, owner: "hero", statuses: [], intent: null, tip: "At 0 the run is over." }}
        money={{ gold, tip: { title: `${o.run.gold} prize money`, line: PRIZE_LINE }, waits }}
        deck={{ ...deckSays(mine), open: () => props.send({ kind: "drawer", open: "deck" }) }}
        held={<Held o={o} />}
        counts={
          <>
            <CellsItem block={block} valueOf={o.screen.view === "board" ? VALUE.cells : undefined} />
            <BehindItem o={o} />
            <OwedItem o={o} />
            <AheadItem o={o} />
          </>
        }
        map={o.run.map === undefined ? null : { tip: { title: "The map", line: MAP_LINE }, here: route(props.model).view === "run", open: () => props.send({ kind: "drawer", open: "map" }) }}
      />
    );
  return (
    <DeskBar
      o={o}
      dress={props.dress}
      act={chapterAct(props.model)}
      w={props.box.size.w}
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: barHeight(props.dress, o) }}
      counts={[`${hp}/${o.run.maxHp}`, o.run.gold, block.length || null, behindCount(gameAt(o), o), owedNow(o)?.n || null, ahead === 0 ? null : `+${ahead}`]}
      deck={deckCount(mine)}
      left={
        <>
          <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />
          <span {...(waits ? { [ATTR.valueWaits]: "" } : {})} style={{ display: "contents" }}>
            <BarItem glyph="prize" n={gold} valueOf={VALUE.prize} label={`Prize money ${o.run.gold}`} tip={{ title: `${o.run.gold} prize money`, line: PRIZE_LINE }} />
          </span>
        </>
      }
      right={
        <>
          <Held o={o} />
          <DeckItem o={mine} open={() => props.send({ kind: "drawer", open: "deck" })} />
          {/* Read against the facts where they give it: the run page's (facts.tsx `truth`, `cells` on the board). */}
          <CellsItem block={block} valueOf={o.screen.view === "board" ? VALUE.cells : undefined} />
          <BehindItem o={o} />
          <OwedItem o={o} />
          <AheadItem o={o} />
          {o.run.map !== undefined && <MapButton send={props.send} here={route(props.model).view === "run"} />}
        </>
      }
    />
  );
}

/**
 * A forfeit owed (a dare lost as a room cleared): its health in the bar between fights, with when it lands behind a hover.
 * Regression (the looker-screen, T7 r1 p1, 2026-12-11): a forfeit of 7 was owed across the reward, a scene and the Stores
 * with nothing on any page, and landed at the next fight's start unannounced.
 */
export function OwedItem(props: { readonly o: BeastObs }) {
  const owed = owedNow(props.o);
  // Nothing to pay (the Stunt Mat takes the one owed) is no count to stand in the bar. Regression (the looker-screen, T7
  // r6, 2026-12-12): "Forfeit owed: 0 health".
  if (owed === null || owed.n === 0) return null;
  return <BarItem glyph="forfeit" n={owed.n} valueOf={undefined} label={`Forfeit owed: ${owed.n} health`} tip={{ title: `Forfeit owed: ${owed.n} health`, line: owed.line }} />;
}

/**
 * The forfeits owed, as the dare's rules will land them at the next fight's first turn: the Stunt Mat takes the first,
 * and with no fight to come nothing is owed. Regression (the looker-rules and the first-timer, T7 r5, 2026-12-12): with
 * the Stunt Mat held the bar said "You take 7", and the won ending's bar still showed 7 owed.
 */
export function owedNow(o: BeastObs): { readonly n: number; readonly line: string } | null {
  const owed = o.owed ?? [];
  if (owed.length === 0 || !moreAhead(gameAt(o), o)) return null;
  const all = owed.reduce((a, b) => a + b, 0);
  const mat = o.run.relics.some((r) => r.relic === trophyId("stunt_mat"));
  const n = mat ? all - owed[0]! : all;
  const lost = owed.length === 1 ? "A dare was lost as the room cleared." : "Dares were lost as the room cleared.";
  if (!mat) return { n, line: `${lost} You take ${n} at the start of your next fight's first turn.` };
  return { n, line: n === 0 ? `${lost} The Stunt Mat takes it at the start of your next fight.` : `${lost} At the start of your next fight, the Stunt Mat takes the first, and you take ${n}.` };
}

/** The bars won dares put up as the next fight starts, in the bar between fights beside a forfeit owed (the cards round, 2026-12-22); none with no fight to come. */
export const aheadNow = (o: BeastObs): number => (moreAhead(gameAt(o), o) ? (o.ahead ?? 0) : 0);

export function AheadItem(props: { readonly o: BeastObs }) {
  const n = aheadNow(props.o);
  if (n === 0) return null;
  return <BarItem glyph="bars" n={`+${n}`} valueOf={undefined} label={`${n} bars for your next fight`} tip={{ title: `${n} bars for your next fight`, line: aheadLine(n) }} />;
}

/** A page's body: in its window, its parts in a column. */
function Body(props: { readonly region: string; readonly window: Rect; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const w = props.window;
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: w.x, top: w.y, width: w.w, height: w.h, padding: PAD, boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: GAP, ...props.style }}>
      {props.children}
    </div>
  );
}

/** A page of the run: the bar, and its body in the window. */
function Page(props: Dressed & { readonly region: string; readonly children: (room: { readonly w: number; readonly h: number }, o: BeastObs) => ReactNode; readonly style?: CSSProperties }) {
  const o = pageObs(props.model);
  const win = windowOf(props.dress, props.box, o);
  return (
    <>
      <Bar {...props} />
      <Body region={props.region} window={win} {...(props.style === undefined ? {} : { style: props.style })}>
        {o !== null && props.children(inner(win), o)}
      </Body>
    </>
  );
}

// ---- the plain controls -------------------------------------------------------------------------------------------------

/** What a control that moves on says: a word or two, plain (WORDS.md rule 9). `many`: more than one thing is offered. */
function nameOf(k: string, many = false): string {
  const [t] = k.split(":");
  switch (t) {
    case "skipCard":
      return "SKIP";
    case "leaveRelic":
      // A boss's three trophies, or a Hard room's two, are left as "them", as the engine's own name says (protocol
      // names.ts): "LEAVE IT" stood under three (G2, the rooms unit, 2026-12-17).
      return many ? "LEAVE THEM" : "LEAVE IT";
    case "leaveFence":
      return "LEAVE";
    case "finishStudy":
      // Ruth's page makes a card better and goes on; leaving it unused is a skip (the first-timer, T7 r2: DONE read as
      // finishing).
      return "SKIP";
    default:
      return (t ?? k).toUpperCase();
  }
}

const MOVE_ON: Readonly<Record<string, string>> = { skipCard: "skip", leaveRelic: "leave", leaveFence: "leave", finishStudy: "done" };

/**
 * The actions a page draws no part of its own for, each a button with its name: the plain controls that move on (skip,
 * leave, done), under what a page offers. `back`: Ruth's page goes back to the Rest room's choice while no card is made
 * better (core `StudyView.back`), so its finish says BACK and moves nothing on. `offered`: how many trophies the page
 * offers, which its leave names. They glide when a new window size moves them by a step (the shell's `data-glide`,
 * ui/glide.ts). Regression (the resize sweep, T7 r10, 2026-12-14): dragging the window across the width where the Shop's
 * deck row took one card more or fewer moved LEAVE 141 to 169 px in one frame.
 */
export function Plain(props: { readonly legal: readonly Legal<Shape>[]; readonly back?: boolean; readonly offered?: number; readonly finish?: ReturnType<typeof finishWords>; readonly next?: CSSProperties }) {
  if (props.legal.length === 0) return null;
  const many = (props.offered ?? 0) > 1;
  return (
    <div className="row" data-glide="" style={{ justifyContent: "center", gap: 10, flex: "none" }}>
      {props.legal.map((l) => (
        <PlainButton key={l.key} l={l} back={props.back === true && l.action.t === "finishStudy"} many={many} finish={l.action.t === "finishStudy" ? (props.finish ?? null) : null} {...(props.next === undefined ? {} : { next: props.next })} />
      ))}
    </div>
  );
}

/** What leaving a trophy offer says behind its hover (G2: a boss's trophies). */
export const leaveTip = (many: boolean): { readonly title: string; readonly line: string } => ({ title: many ? "Leave them" : "Leave it", line: "" });

/** One of them. `next`: how it looks over a won fight's picture, where it has the arrow and the bar of every video's way on (end-screen.tsx). */
export function PlainButton(props: { readonly l: Legal<Shape>; readonly back: boolean; readonly many: boolean; readonly finish: ReturnType<typeof finishWords>; readonly next?: CSSProperties }) {
  const l = props.l;
  const leave = useTip(leaveTip(props.many));
  const rest = useTip(props.finish?.tip ?? { title: "", line: "" });
  const tip = l.action.t === "leaveRelic" ? leave : props.finish !== null ? rest : undefined;
  return (
    <ActionButton actionKey={l.key} moveOn={props.back ? undefined : MOVE_ON[l.action.t]} {...(tip === undefined ? {} : { tip })} {...(props.next === undefined ? {} : { style: props.next })}>
      <span data-action-label={l.key}>{props.back ? "BACK" : (props.finish?.label ?? nameOf(l.key, props.many))}</span>
      {props.next !== undefined && <NextMark size={20} />}
    </ActionButton>
  );
}

/** The legal actions not among `drawn`, in their order. */
const leftOver = (legal: readonly Legal<Shape>[], drawn: readonly (ActionKey | null)[]): Legal<Shape>[] => legal.filter((l) => !drawn.includes(l.key));

/** The key of the legal action `is` picks, or null when none is legal now. */
function keyOf(legal: readonly Legal<Shape>[], is: (a: Legal<Shape>["action"]) => boolean): ActionKey | null {
  return legal.find((l) => is(l.action))?.key ?? null;
}

const HAND_W = 120;
/** A small face's height over its width: taller than a hand card's, so a long text keeps its room ("I Bet I Can" at 96). */
const TALL = 1.56;

/**
 * A card offered, the button that takes it. One that cannot be taken now (sold, or more than the prize money he has) is
 * drawn faded, with why behind a hover on it: a disabled button takes no hover in some browsers. Regression (the
 * first-timer, T7 r1 p1, 2026-12-11): with 22 prize money a 30 card looked like the 10 one, and a click on it did nothing
 * and said nothing. G2: its raised face opens over it (raised.tsx), by the uid its drawing goes by.
 */
function CardButton(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation | null; readonly k: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly reason?: string; readonly under?: ReactNode; /** It stands as a still on a won fight's end screen (end-screen.tsx). */ readonly still?: boolean }) {
  const face = faceOf(props.card, props.uid, props.o);
  // A card won names itself once: the engine's name for the take said "Take Take Cover" (the looker-rules, T7 r5,
  // 2026-12-12). A card for sale keeps the engine's "Buy ..., for ...".
  const tip = useSaid(TAKE_TIP(face));
  // One that cannot be taken says why and what it does on the button itself: the shell opens the innermost tooltip under
  // the pointer, and a disabled button's own is its reason alone. Regression (the looker-rules and the first-timer, T7 r6,
  // 2026-12-12): a thing he could not afford said only "Not enough prize money." and never what it does.
  const notNowTip = useTip({ title: face.title, line: `${props.reason ?? ""} ${face.text}`.trim() });
  const button = (
    <ActionButton actionKey={props.k} reason={props.reason} {...(props.zone === ZONE.reward ? { tip } : props.k === null && props.reason !== undefined ? { tip: notNowTip } : {})} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, ...(props.still === true ? STILL_BUTTON : {}), ...(props.k === null ? { opacity: 0.5, filter: "grayscale(0.5)" } : {}) }} {...(props.still === true ? { attrs: STILL_ATTRS } : {})}>
      <RaisedFace card={props.card} uid={props.uid} o={props.o} w={props.w} h={props.h}>
        <Card face={face} w={props.w} h={props.h} zone={props.zone} tips={props.w >= HAND_W} />
      </RaisedFace>
      {props.still === true && <StillBar h={STILL.bar} />}
      {props.under}
    </ActionButton>
  );
  return props.k === null && props.reason !== undefined ? <NotNow title={face.title} why={props.reason}>{button}</NotNow> : button;
}

/** A card won's tooltip: its name, what it does, and that a click takes it into the deck. */
export const TAKE_TIP = (f: Pick<CardFace, "title" | "text">): { readonly title: string; readonly line: string } => ({ title: f.title, line: `${f.text} Click to add it to your deck.` });

/**
 * A card drawn narrower than a hand card off the hand (the deck drawer, the deck at the Shop): its name, picture,
 * glyph and kind, with its rules behind its hover. The rules of a card like I Bet I Can do not stand in such a face at
 * any size the shell draws (11 px, the picture cut to a quarter), so they were cut at its foot. Regression (the lookers,
 * T7 r1 p1, 2026-12-11): "...shut the door on" at 1024, and "Loud 4." lost in the Shop's take-out row at 1440.
 *
 * G2: its raised face opens over it (raised.tsx). `shown` (the deck drawer's toggle) draws the raised face in its place
 * as this face draws any card, its rules behind its hover: raised.tsx draws a shown face with its rules at this width,
 * which is the cut the regression above names.
 */
function SmallFace(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation | null; readonly w: number; readonly h: number; readonly zone: string; readonly selected?: boolean; readonly shown?: boolean; readonly does?: string; readonly copies?: number }) {
  const raised = props.shown === true ? raisedOf(props.card, props.uid, props.o) : null;
  const face = raised?.face ?? faceOf(props.card, props.uid, props.o);
  const fight = forThisFight(props.o, props.uid);
  const tip = useSaid({ title: face.title, line: [face.text, fight?.line, props.does].filter((x) => x !== undefined).join(" ") }, { focusable: false });
  const drawn = (
    <Bare face={face} numbers={raised === null ? cardNumbers(props.o, { ...props.card, uid: props.uid }) : raisedNumbers(props.o, { ...props.card, uid: props.uid, tier: props.card.tier + 1 })} w={props.w} h={props.h} copies={props.copies}>
      {(most) => <Card face={withoutLoud({ ...face, text: "" })} w={props.w} h={props.h} zone={props.zone} windowMost={most} selected={props.selected === true} />}
    </Bare>
  );
  return (
    <span {...tip} data-rules-hover="" {...(raised === null ? {} : { "data-raised-shown": "" })} style={{ position: "relative", display: "inline-block", lineHeight: 0 }}>
      {raised === null ? (
        <RaisedFace card={props.card} uid={props.uid} o={props.o} w={props.w} h={props.h}>
          {drawn}
        </RaisedFace>
      ) : (
        drawn
      )}
      {fight !== null && <ThisFight tag={fight.tag} style={{ position: "absolute", left: 3, top: -9 }} />}
    </span>
  );
}

/** On a card in a drawer that a thing has made something else of for this fight (2026-12-22): its hover says what. */
export function ThisFight(props: { readonly tag: string; readonly style?: CSSProperties }) {
  const px = useRead()(11);
  return <span data-this-fight={props.tag} aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", height: Math.round(px + 5), padding: "0 5px", borderRadius: 3, border: "1.5px solid var(--ink)", background: PALETTE.lemon, color: PALETTE.ink, fontSize: px, lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", zIndex: 3, ...props.style }}>{props.tag}</span>;
}

/**
 * A face drawn without its rules (`children`, its rules behind its hover): what it does as glyphs and numbers, and its
 * Loud chip where its title has no room for one, at its foot under its name (fight.tsx `FaceNumbers`), as a narrow hand
 * card shows them, never an empty words box. Where the name's box and the picture end is read off the face as the shell's card fits it
 * (its steps down to three lines), and again whenever it changes.
 */
function Bare(props: { readonly face: CardFace; readonly numbers: readonly CardNumber[]; readonly w: number; readonly h: number; readonly copies?: number | undefined; readonly children: (windowMost: number | undefined) => ReactNode }) {
  const box = useRef<HTMLSpanElement | null>(null);
  const labels = useSnap().shell.settings.labels;
  const [at, setAt] = useState<{ readonly name: number; readonly pic: PictureAt | null }>({ name: 0, pic: null });
  useLayoutEffect(() => {
    const el = box.current;
    const name = el?.querySelector<HTMLElement>("[data-card-name]") ?? null;
    const pic = el?.querySelector<HTMLElement>(".card-window") ?? null;
    if (el === null || name === null || pic === null) return;
    const read = () => {
      const b = el.getBoundingClientRect();
      const k = b.height > 0 ? b.height / props.h : 1;
      const down = (y: number): number => Math.ceil((y - b.top) / k);
      const top = down(pic.getBoundingClientRect().top);
      const next = { name: down(name.getBoundingClientRect().bottom), pic: { top, foot: top + windowWhole(props.w, props.h) } };
      setAt((was) => (was.name === next.name && was.pic?.top === top && was.pic.foot === next.pic.foot ? was : next));
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(read);
    watch.observe(name);
    return () => watch.disconnect();
  }, [props.h, props.w, props.face.title]);
  const loud = loudOf(props.face);
  const all: FaceMark[] = [...props.numbers, ...(loud === null ? [] : [{ loud }]), ...(props.copies === undefined || props.copies < 2 ? [] : [{ copies: props.copies }])];
  // With NAMES on, the Loud chip's name stands under it: its row stands that much taller.
  const marks = bareMarks(all, props.w, props.h - (labels && loud !== null ? 12 : 0), at.name, at.pic);
  return (
    <span ref={box} data-bare-face="" style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      {props.children(at.pic === null ? undefined : marks?.window)}
      {marks !== null && <FaceNumbers marks={marks} loud={props.face} />}
    </span>
  );
}

/** Why a thing on offer cannot be taken now, behind a hover on it. */
export function NotNow(props: { readonly title: string; readonly why: string; readonly children: ReactNode; readonly kept?: boolean }) {
  const tip = useTip({ title: props.title, line: props.why });
  // A card the Shop never takes is marked as such, apart from a thing he cannot afford (`data-not-now`).
  return (
    <span {...tip} {...(props.kept === true ? { "data-kept": "" } : { "data-not-now": "" })} style={{ display: "inline-flex" }}>
      {props.children}
    </span>
  );
}

/**
 * Words a screen reader and the cold read take as the control's, drawn nowhere: the shell's own pattern (ui/Offer.tsx),
 * a box a pixel square, clipped to nothing.
 */
export const UNSEEN: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" };

/**
 * A price in prize money: the glyph and the number, said after what it buys as "…, for 50". Regression (the cold read,
 * T7 r10, 2026-12-15): a trophy's name ran into its price, "The Old Padlock50", and the take-out's, "Take a card out15".
 */
export function Price(props: { readonly n: number; readonly full?: number | undefined }) {
  // At half price (LN538): the full price struck out before it, and said as "…, half price, for 7, not 15".
  const full = props.full;
  return (
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)" }}>
      <span style={UNSEEN}>{full === undefined ? ", for " : ", half price, for "}</span>
      <Glyph name="prize" size={16} />
      {full !== undefined && (
        <s data-full-price="" aria-hidden="true" style={{ opacity: 0.75 }}>
          {full}
        </s>
      )}
      <span>{props.n}</span>
      {full !== undefined && <span style={UNSEEN}>{`, not ${full}`}</span>}
    </span>
  );
}

/**
 * The largest card that lays `n` cards in rows inside `w` by `h`, no wider than `most`: the width, and how many stand in a
 * row, so a deck of any size stays whole on the page and a new window size never pushes a control off it.
 */
export function fitCards(n: number, w: number, h: number, most: number, gap = 8, aspect = ASPECT): { readonly w: number; readonly h: number; readonly perRow: number } {
  for (let cw = most; cw > 40; cw -= 4) {
    const ch = Math.round(cw * (cw < HAND_W ? TALL : aspect));
    const perRow = Math.max(1, Math.floor((w + gap) / (cw + gap)));
    const rows = Math.ceil(n / perRow);
    // The rows as even as the count lets them be, so no card stands alone under a full row. Regression (G2 r1 p1, the
    // looker-screen, 2026-12-17): the Shop's deck row at 1280 by 800 laid twelve and left Lean In Hard alone under them.
    if (rows * ch + (rows - 1) * gap <= h) return { w: cw, h: ch, perRow: Math.max(1, Math.ceil(n / rows)) };
  }
  const perRow = Math.max(1, Math.floor((w + gap) / (40 + gap)));
  return { w: 40, h: Math.round(40 * TALL), perRow };
}

/**
 * How many of `n` cards a row of at most `most` lays, the rows as even as they can be: no card left alone under a full
 * row (G2 r1 p1, the looker-screen: Lean In Hard alone under twelve at the Shop, 1280 by 800).
 */
export const evenRow = (n: number, most: number): number => (n <= 0 ? 0 : Math.ceil(n / Math.ceil(n / Math.max(1, most))));

/** Cards laid in rows of a fixed count, each the control `k` gives it. */
function CardRows(props: { readonly cards: readonly Offered[]; readonly o: Observation | null; readonly zone: string; readonly size: { readonly w: number; readonly h: number; readonly perRow: number }; readonly still?: boolean }) {
  const { w, h, perRow } = props.size;
  if (props.still === true)
    return (
      <div className="row" data-zone={props.zone} data-glide="" style={{ gap: STILL.gap, flex: "none" }}>
        {props.cards.map((c) => (
          <CardButton key={c.uid} card={c.card} uid={c.uid} o={props.o} k={c.k} zone={props.zone} w={w} h={h} still />
        ))}
      </div>
    );
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: 8, width: evenRow(props.cards.length, perRow) * (w + 8) - 8, flex: "none" }}>
      {props.cards.map((c) => (
        <CardButton key={c.uid} card={c.card} uid={c.uid} o={props.o} k={c.k} zone={props.zone} w={w} h={h} />
      ))}
    </div>
  );
}

// ---- the run on the plan ------------------------------------------------------------------------------------------------

/** The plan of the floor (grid.tsx `SitePlan`) at the size it is given; `open`, its rooms open now are the page's controls. */
function Plan(props: { readonly model: Model; readonly w: number; readonly h: number; readonly open: boolean; readonly legend?: boolean; readonly over?: ReactNode }) {
  const layer = layerOf(props.model);
  if (layer.map === undefined) return null;
  const o = pageObs(props.model);
  const act = o?.run.act ?? 1;
  const open = props.open ? Object.fromEntries(layer.open.map((x) => [x.place.id, x.key] as const)) : {};
  // His block stands beside the plan on the run page, where the plan's rooms are the page's controls.
  return <SitePlan over={props.over} note={planNote(o, Object.keys(open))} map={layer.map} open={open} w={props.w} h={props.h} act={act} fighting={o?.screen.view === "encounter"} choosing={choiceParts(props.model).things.length > 0} walks={walksTo(props.model)} {...(props.legend === undefined ? {} : { legend: props.legend })} {...(props.open ? { block: o?.block ?? [] } : {})} />;
}

// ---- a stop of one thing or another -------------------------------------------------------------------------------------

/** One thing a stop offers, by the legal action that takes it. */
export type Offer = { readonly what: "rest" | "study" | "fence"; readonly k: ActionKey };

/**
 * What the board offers beside the plan's rooms: while he stands in a Rest room and has not chosen (LN125, LN126, core
 * `choosingAt`: no way on until he does), each thing it offers, on the room's own page; and any other action, on the run page as a plain button.
 */
export function choiceParts(m: Model): { readonly things: readonly Offer[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  if (o === null || o.screen.view !== "board") return { things: [], plain: [] };
  const things = m.legal.flatMap((l): Offer[] => (l.action.t === "offDuty" ? [{ what: l.action.what, k: l.key }] : []));
  return { things, plain: m.legal.filter((l) => l.action.t !== "travel" && l.action.t !== "offDuty") };
}

/**
 * What each thing a stop offers says on its control and behind its hover: sleep and its heal, Ruth's page, the shop.
 */
export function offerWords(what: Offer["what"], heal: number, study: number = game.content.economy.studyUpgrades): { readonly glyph: GlyphName; readonly label: string; readonly n: number | null; readonly tip: { readonly title: string; readonly line: string } } {
  switch (what) {
    case "rest":
      return { glyph: "rest", label: "Sleep", n: heal, tip: { title: `Sleep: heal ${heal}`, line: "" } };
    case "study":
      // How many cards the page makes better is the pack's (economy `studyUpgrades`), as the plan's tooltip says (grid.tsx
      // `doesSays`). Regression (G2 r1 p1, the looker-rules and the first-timer, 2026-12-17): the plan said "Ruth makes
      // three of your cards better" and this choice "Pick one card", so a player believed the page and skipped two.
      return { glyph: "page", label: studyLabel(study), n: null, tip: studyTip(study) };
    case "fence":
      return { glyph: "shop", label: "Shop", n: null, tip: { title: SHOP_HEADING, line: "Buy a tray of two things, or pay to take a card out." } };
  }
}

/** "one card", "three cards": how many cards a page names, in words. */
export const cardsWord = (n: number): string => `${numberWord(n)} ${n === 1 ? "card" : "cards"}`;

/** The Rest room's control for Ruth's page: how many cards she makes better. */
export const studyLabel = (n: number): string => `Make ${cardsWord(n)} better`;

/** What a page says, on the Rest room's choice and on his own reading's picture. */
export const studyTip = (n: number): { readonly title: string; readonly line: string } => ({ title: studyLabel(n), line: `Pick ${cardsWord(n)} of your deck, one at a time.` });

/** The field a Rest's heal is drawn under, as the client template's run layer and the facts name it. */
export const REST_HEAL = "rest-heal";

/** Where the plan hangs: the floor's corridor, as its fights and its other stops have it. A picture only: it takes no pointer and says nothing. */
export function Wall(props: { readonly model: Model; readonly w: number; readonly h: number; readonly radius: number; /** Where the page it is behind stands in the picture, for a wall that goes to the edges (look.ts). */ readonly over?: { readonly x: number; readonly y: number } }) {
  return (
    <div aria-hidden="true" data-region="wall" style={{ position: "absolute", ...(LOOK !== null && props.over !== undefined ? { left: -props.over.x, top: -props.over.y, width: props.w, height: props.h } : { inset: 0 }), zIndex: -1, overflow: "hidden", borderRadius: props.radius, pointerEvents: "none" }}>
      <PlaceBehind place={placeOfStop(props.model)} w={props.w} h={props.h} />
      <div style={{ position: "absolute", inset: 0, ...DIMMED }} />
      <PlaceAlive place={placeOfStop(props.model)} w={props.w} h={props.h} />
    </div>
  );
}

/**
 * The run between fights: the plan pinned on the Site's wall, each room he can go to next its control; and what a Rest
 * just taken healed, on the plan (grid.tsx `OverPlan`), which never moves for it.
 */
function Run(props: Dressed) {
  const rest = props.model.rest;
  const heal = rest?.heal ?? null;
  const words = healedWords(rest?.by ?? "other");
  const choice = choiceParts(props.model);
  return (
    <Page {...props} region={rest?.by === "rest" ? "rest" : "run"} style={{ isolation: "isolate" }}>
      {(room) => {
        const over = (heal !== null || choice.plain.length > 0) && (
          <>
            {heal !== null && (
              <span role="img" aria-label={words.chip(heal)} className="display" style={{ ...RESTED_CHIP, gap: 10, height: 48, padding: "0 16px", fontSize: 36, lineHeight: 1, pointerEvents: "none" }}>
                <Glyph name={words.glyph} size={34} />
                <span>+{heal}</span>
              </span>
            )}
            <Plain legal={choice.plain} />
          </>
        );
        return (
          <>
            {LOOK === null || props.dress === null ? <Wall model={props.model} w={room.w + 2 * PAD} h={room.h + 2 * PAD} radius={props.dress?.frame.radius ?? 0} /> : <Wall model={props.model} w={props.box.size.w} h={props.box.size.h} radius={0} over={underCorners(props.box.size)} />}
            {/* While a scene plays over the page the plan's key goes: the scene's lines are what is read then. */}
            <Plan model={props.model} w={room.w} h={room.h} open legend={props.model.scene >= scenesNow(props.model).length} over={over || null} />
          </>
        );
      }}
    </Page>
  );
}

/**
 * The Rest room, a page of its own while he has not chosen (rest-room.tsx): it draws no plan, which the bar's button opens
 * over it. Regression (2026-12-23): its choices stood as two buttons on the foot of the plan, the one room of a run with no picture.
 */
function RestPage(props: Dressed) {
  return (
    <Page {...props} region="rest">
      {(room, o) => <RestRoom {...restOf(props.model, o)} w={room.w} h={room.h} form="desk" radius={props.dress?.frame.radius ?? 0} />}
    </Page>
  );
}

/** What the Rest room shows, on both forms. */
export const restOf = (m: Model, o: BeastObs) => ({ things: choiceParts(m).things, hp: o.run.hp, most: o.run.maxHp, heal: o.screen.view === "board" ? o.screen.restHeals : 0, study: studyCount(o), sleeps: sleepsNow(m) });

// ---- the reward ---------------------------------------------------------------------------------------------------------

/** A card a page offers: its face as the pack shows it, the uid its drawing goes by, and the action that takes it. */
export type Offered = { readonly card: CardFaceView; readonly uid: number; readonly k: ActionKey | null };
export type TrophyOffered = { readonly relic: string; readonly name: string; readonly text: string; readonly k: ActionKey | null };

/** A room's bonus offered for its prize money (the cage's or-prize step, A4 r1): its name, its price and what it pays. */
export type BonusOffered = { readonly name: string; readonly price: string; readonly gives: string | null; readonly k: ActionKey | null };

/** The bonus taken on the reward page that stands: what he gave back for it, and what it healed him, where the step that took it is the last. */
export type BonusTaken = { readonly name: string; readonly gave: number; readonly healed: number | null };

/** The room's bonus once it is taken, for as long as a reward page that offered it stands (`BeastObs.bonusTaken`); null before. */
export function bonusTaken(m: Model): BonusTaken | null {
  const taken = pageObs(m)?.bonusTaken;
  if (taken === undefined) return null;
  const by = m.rest?.by;
  return { ...taken, healed: typeof by === "object" && by.bonus === taken.name ? m.rest!.heal : null };
}

/** The reward's controls: each card offered, each trophy offered, the room's bonus, and the rest (skip, leave) as plain buttons. */
export function rewardParts(m: Model): { readonly cards: readonly Offered[]; readonly trophies: readonly TrophyOffered[]; readonly bonus: readonly BonusOffered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const cards = choice?.choice === "card" ? choice.options.map((f, i) => ({ card: f, uid: 1000 + i, k: keyOf(legal, (a) => a.t === "takeCard" && a.card === f.card) })) : [];
  const trophies = choice !== null ? relicsOffered(choice).map((r) => ({ relic: r.relic, name: r.name, text: r.text, k: keyOf(legal, (a) => a.t === "takeRelic" && a.relic === r.relic) })) : [];
  const hub = o?.screen.view === "reward" ? (o.screen.hub ?? []) : [];
  const bonus = hub.map((h) => ({ name: h.name, price: h.price, gives: h.gives ?? null, k: legal.find((l) => (l.key as string) === (h.key as string))?.key ?? null }));
  const plain = leftOver(legal, [...cards.map((c) => c.k), ...trophies.map((t) => t.k), ...bonus.map((b) => b.k)]);
  return { cards, trophies, bonus, plain };
}

/** A bonus's tooltip: its name, and what it costs and pays. */
export const bonusTip = (b: BonusOffered): { readonly title: string; readonly line: string } => ({ title: `Bonus: ${b.name}`, line: `Give up ${b.price} for it${b.gives === null ? "" : `: ${b.gives}`}.` });

/** What a bonus taken says: on its place, and in its tooltip. */
export const takenWords = (b: BonusTaken): { readonly says: string; readonly title: string; readonly line: string } => ({
  says: `You gave ${b.gave} prize money${b.healed === null ? "" : `, and healed ${b.healed}`}`,
  title: `Bonus taken: ${b.name}`,
  line: `You gave up this room's ${b.gave} prize money for it${b.healed === null ? "" : `, and healed ${b.healed}`}.`,
});

/** A bonus's place on the reward page, offered or taken: the same height, so nothing over it moves as it is taken. A button's lines are of their own height, so the plate names it. */
const BONUS_PLATE: CSSProperties = { lineHeight: "normal", display: "flex", alignItems: "center", gap: 10, padding: "6px 14px 6px 8px", minHeight: 0, maxWidth: 520, textTransform: "none", whiteSpace: "normal", textAlign: "left", borderWidth: "var(--stroke-hair)", boxSizing: "border-box" };

function BonusWords(props: { readonly name: string; readonly says: string }) {
  return (
    <>
      <Glyph name="liked" size={30} title="Bonus" />
      <span className="col" style={{ gap: 2, minWidth: 0 }}>
        <span data-bonus-name="" className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15 }}>
          {props.name}
        </span>
        <span data-bonus-pays="" className="small">{props.says}</span>
      </span>
    </>
  );
}

/**
 * A room's bonus on its reward page (ask A1-optional-steps, built by A4 r1's fixer, 2026-12-19): the crowd's thumbs-up,
 * its name, and what it costs and pays, the whole the button that takes it. Taking it ends no choice: the card or the
 * trophy above is still to pick. Regression: with no drawing of its own, the offer stood as a plain button reading "MECH".
 */
function BonusOffer(props: { readonly b: BonusOffered }) {
  const b = props.b;
  const tip = useTip(bonusTip(b));
  return (
    <ActionButton actionKey={b.k} tip={tip} attrs={thingAttr("t:bonus")} style={BONUS_PLATE}>
      <BonusWords name={b.name} says={`For ${b.price}${b.gives === null ? "" : `: ${b.gives}`}`} />
    </ActionButton>
  );
}

/**
 * The bonus taken, in the place it was offered. Regression (a fresh player on Hard, 2026-12-22, shots 0098 to 0100): the
 * offer left the page as it was taken, so the cards over it slid 31 px, and what it healed stood over the whole page,
 * which took the next press, made on a card 1.5 s later.
 */
function BonusDone(props: { readonly b: BonusTaken }) {
  const words = takenWords(props.b);
  const tip = useTip(words, { focusable: false });
  return (
    <span {...tip} {...thingAttr("t:bonus")} data-bonus-taken="" role="img" aria-label={`${words.title}. ${words.line}`} className="display" style={{ ...BONUS_PLATE, borderStyle: "dashed", borderColor: "currentColor", borderRadius: "var(--radius)", letterSpacing: "var(--track-display)" }}>
      <BonusWords name={props.b.name} says={words.says} />
    </span>
  );
}

/**
 * A line of the story said over a page between fights, whole and in its speaker's name, in the caption's inks: not a
 * caption said over the stage, so it is not cut to a caption's twelve words. Regression (the cold read, T7 r1 p1,
 * 2026-12-11): the way out cut in two captions read "Every moth's in a cage," as a line of its own.
 */
export function StoryLine(props: { readonly line: { readonly by: string; readonly text: string } }) {
  return (
    <p data-story-line="" style={{ margin: 0, flex: "none", display: "flex", alignItems: "baseline", gap: 8, maxWidth: "100%", padding: "3px 12px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: "var(--fs-lg)", lineHeight: 1.3, textAlign: "center" }}>
      <span data-words="story" className="display" style={{ flex: "none", fontSize: "var(--fs-sm)", opacity: 0.85 }}>
        {props.line.by}
      </span>
      {/* A speaker's story, drawn plain: its "cell", "door" and "quiet" are the story's, not the rules' (beast-wiki
          verify r1, 2026-12-20: "back in my cell" and "pointed at the door" were marked as the cage's terms). */}
      <span data-words="story">{props.line.text}</span>
    </p>
  );
}

/**
 * A page between fights' heading: what the page is, in a few plain words, by its kind's mark. Regression (the
 * first-timer, T7 r2, 2026-12-11): the reward pages had no heading, and the Stores' trophy, with no name, read as a
 * bonus for the fight before it.
 */
export function Heading(props: { readonly glyph: GlyphName; readonly words: string }) {
  return (
    <h2 data-heading="" className="display" style={{ margin: 0, flex: "none", display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--fs-xl)", fontWeight: "normal" }}>
      <Glyph name={props.glyph} size={30} />
      <span>{props.words}</span>
    </h2>
  );
}

/** A reward page's heading by what it offers: a card, a fight's trophy, a boss's, or the Stores' trophy (no fight's). */
export function rewardHeading(o: (Observation & { readonly wonLast?: string | null }) | null): { readonly glyph: GlyphName; readonly words: string } | null {
  if (o === null || o.screen.view !== "reward") return null;
  // The run's own first choice (LN125, content `firstChoice`): the game's words for it, never a fight's reward's or the
  // Stores'. A trophy's words name the page to what reads it; the lockers' sign is all it shows (`lockerSign`).
  const opening = wordsOf(gameAt(o)).opening;
  if (o.screen.opening === true && opening !== undefined) return { glyph: "trophy", words: opening };
  const c = o.screen.choice.choice;
  // Regression (a first-time player, One Wish, 2026-12-22): its bonus paid a second card, and he read the page as the bonus
  // not paid.
  if (o.screen.choice.choice === "card") return { glyph: "deck", words: (o.screen.choice.picks ?? 1) > 1 ? `Pick ${o.screen.choice.picks} cards` : "Pick a card" };
  // One trophy offered is taken or left, not picked (the looker-rules, T7 r4, 2026-12-12: "pick a trophy" over one).
  const one = o.screen.choice.options.length === 1;
  const pick = one ? "a trophy" : "pick a trophy";
  if (c === "prizeRelic") return { glyph: "stores", words: `The Stores: ${pick}` };
  // A boss's trophies are from its own room (screens.json "Boss relic choice": "one of three trophies from the boss's
  // own room, or none"), and the heading says whose.
  const room = c === "bossRelic" ? bossRoom(o) : null;
  if (room !== null) return { glyph: "boss", words: `${room}'s room: ${pick}` };
  return { glyph: "trophy", words: one ? "A trophy" : "Pick a trophy" };
}

/**
 * The sign over the lockers a trophy is taken from (storeroom.tsx): the place they stand in. Exact wording asked for,
 * 2026-12-23: "LOW SECURITY" over the run's first. After a Hard fight they are those of what is held harder.
 */
export function lockerSign(o: BeastObs): string {
  if (o.screen.view !== "reward" || o.screen.opening === true) return "LOW SECURITY";
  if (o.screen.choice.choice === "prizeRelic") return "THE STORES";
  const room = o.screen.choice.choice === "bossRelic" ? bossRoom(o) : null;
  return room === null ? "HIGH SECURITY" : `${room}'s room`.toUpperCase();
}

/** The boss just beaten, by name: the fight the reward follows (`wonLast`), else the act's last stop as the plan names it. */
function bossRoom(o: Observation & { readonly wonLast?: string | null }): string | null {
  const won = o.wonLast ?? null;
  const name = won === null ? undefined : (gameAt(o).content.cases as Readonly<Record<string, { readonly name?: string } | undefined>>)[won]?.name;
  return name ?? o.run.map?.stops.find((s) => s.kind === LAST_STOP)?.name ?? null;
}

/** A tier that pays on top of the cells: its label on the reward page, and its name in a sentence (the map's word for the Hard room's kind). */
export const TIER_SAID = { elite: { label: "Hard fight", said: "Hard fight" }, boss: { label: "Boss", said: "boss" } } as const;

/** All a won fight brought: what its purse gained from the fight's start. */
export const paidAll = (p: Paid): number => p.pay + (p.tier?.n ?? 0) + (p.extra ?? []).reduce((n, x) => n + x.n, 0);

/** One part of what a won fight brought past its cells: what paid it, in a sentence and as a phone's mark, and its number's place on the page. */
export type PaidPart = { readonly name: string; readonly said: string; readonly short: string; readonly glyph: GlyphName; readonly n: number; readonly field: string; readonly attrs: Readonly<Record<string, string>> };

/**
 * Every part past the cells, in the order it came: the dares won at the door, what paid as the fight closed (a trophy, the
 * room's bonus), what a Hard fight or a boss pays, and last what he gave back on this page for the room's bonus.
 */
export function paidParts(p: Paid): readonly PaidPart[] {
  const extra = (p.extra ?? []).map((x, i): PaidPart => ({ name: x.name, said: x.name, short: x.short ?? x.name, glyph: x.glyph, n: x.n, field: VALUE.paidExtra(i), attrs: { "data-paid-extra": x.name } }));
  const t = p.tier;
  const tier: readonly PaidPart[] = t === undefined ? [] : [{ name: TIER_SAID[t.of].label, said: `the ${TIER_SAID[t.of].said}`, short: TIER_SAID[t.of].label, glyph: t.of === "elite" ? "hard" : "boss", n: t.n, field: VALUE.paidTier, attrs: { "data-paid-tier": t.of } }];
  return [...extra.filter((x) => x.n >= 0), ...tier, ...extra.filter((x) => x.n < 0)];
}

/** The pay's title: all of it, and each part by what paid it. */
export function paidTitle(p: Paid): string {
  const by = p.rungs === true ? "what you shut in" : "your cells";
  const all = paidParts(p);
  const parts = [`${p.pay} for ${by}`, ...all.filter((x) => x.n >= 0).map((x) => `${x.n} for ${x.said}`)];
  const back = all.filter((x) => x.n < 0).map((x) => `, less ${-x.n} you gave for ${x.said}`).join("");
  return parts.length === 1 && back === "" ? `${p.pay} prize money for ${by}` : `${paidAll(p)} prize money: ${namesOf(parts)}${back}`;
}

/**
 * The pay's sentence behind its hover: the cage's own line (words.ts `cageLine`), what each cell paid, and the tier's pay:
 * its range, and what this fight drew of it (LN540).
 */
export function paidLine(p: Paid): string {
  if (p.rungs === true) return cageLine("paidRungs", p.pay)!;
  const each = p.cells.map((c) => `a cell of ${c.heads} pays ${c.pays}`).join(", ");
  const t = p.tier;
  const tier = t === undefined ? "" : t.lo === t.hi ? ` A ${TIER_SAID[t.of].said} pays ${t.n} more.` : ` A ${TIER_SAID[t.of].said} pays ${t.lo} to ${t.hi} more, and this one paid ${t.n}.`;
  return `${cageLine(p.mixed ? "paidMixed" : "paid", p.pay)} Here ${each}.${tier}`;
}

/** How large what a fight paid in all is drawn, with its glyph: the first number the page is read for (end-screen.tsx). */
const PAID_ALL = 36;
/** How each part of a won fight's pay comes into its sum: dropped in, and down as its sound is heard, `lead` ms after it first shows. */
const PAYS_IN = { lead: 90, ms: 220, frames: "@keyframes beast-pays { 0% { opacity: 0; transform: translateY(-14px); } 40% { opacity: 1; transform: translateY(3px); } }" } as const;

/**
 * What the fight just won paid for its cells (`BeastObs.paid`), under the reward page's heading, by eye: each cell's
 * heads times its heads, and the pay; the sentence behind a hover. Regression (G2 r2 p0, the looker-rules 1 and the
 * first-timer 8, 2026-12-17): the pay and the square were in the page's live region alone, so the money rose from 20 to
 * 29 with nothing drawn to say why, and the reason to shut a crowd in one door went unseen.
 */
export function CellsPaid(props: { readonly paid: Paid; /** The fight is just won, and its pay is being heard. */ readonly told: boolean }) {
  const p = props.paid;
  const tip = useTip({ title: paidTitle(p), line: paidLine(p) }, { focusable: false });
  const parts = paidParts(p);
  // The sum is told as it is heard (beats.tsx `PAYS`): the cells with the till, each part after them, all of it with the
  // coins. It stood there whole before the till rang (2026-12-23).
  const moves = useMoves() && props.told;
  const comes = (ms: number): CSSProperties => (moves ? { animation: `beast-pays ${PAYS_IN.ms}ms ease-out ${Math.round(ms - PAYS_IN.lead)}ms backwards` } : {});
  const between = (PAYS.coins - PAYS.till) / (parts.length + 1);
  return (
    <div {...tip} data-paid="" role="img" aria-label={paidTitle(p)} className="display" style={{ flex: "none", display: "inline-flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 12, fontSize: "var(--fs-lg)" }}>
      {moves && <style>{PAYS_IN.frames}</style>}
      {p.cells.map((c, i) => (
        <span key={i} data-paid-cell={c.heads} style={{ display: "inline-flex", alignItems: "center", gap: 4, ...comes(PAYS.till) }}>
          {i > 0 && <span style={{ marginRight: 8 }}>+</span>}
          <Glyph name="shut" size={22} />
          <span>
            {c.heads}×{c.heads}
            {c.pays > c.heads * c.heads ? "×2" : ""}
          </span>
        </span>
      ))}
      {parts.map((x, i) => (
        <span key={`p${i}`} {...x.attrs} style={{ display: "inline-flex", alignItems: "center", gap: 6, ...comes(PAYS.till + between * (i + 1)) }}>
          <span style={{ marginRight: 6 }}>{x.n < 0 ? "−" : "+"}</span>
          <span style={{ fontSize: "var(--fs-md)" }}>{x.name}</span>
          <span data-value-of={x.field}>{Math.abs(x.n)}</span>
        </span>
      ))}
      {(p.cells.length > 0 || parts.length > 0) && <span style={comes(PAYS.coins)}>=</span>}
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: CHALK, ...comes(PAYS.coins) }}>
        <Glyph name="prize" size={PAID_ALL} />
        <span style={{ fontSize: PAID_ALL, lineHeight: 1 }}>
          +<span data-value-of={parts.length === 0 ? VALUE.paid : VALUE.paidAll}>{paidAll(p)}</span>
        </span>
      </span>
    </div>
  );
}

/** What his trophies healed him as the fight was won, beside its pay, and his health now: the page draws it nowhere else (slice.tsx `healedWon`). It comes in with its sound. */
export function WonHeal(props: { readonly heal: number; readonly hp: number; readonly most: number }) {
  const words = healedWords("other");
  const tip = useTip({ title: words.note, line: words.noteLine(props.heal) }, { focusable: false });
  const moves = useMoves();
  return (
    <span {...tip} data-won-heal={String(props.heal)} role="img" aria-label={`${words.chip(props.heal)}. Health ${props.hp} of ${props.most}`} className="display" style={{ ...RESTED_CHIP, gridColumn: 3, justifySelf: "start", boxSizing: "border-box", height: PAID_H, gap: 8, whiteSpace: "nowrap", ...(moves ? { animation: `beast-pays ${PAYS_IN.ms}ms ease-out backwards` } : {}) }}>
      {moves && <style>{PAYS_IN.frames}</style>}
      <Glyph name={words.glyph} size={22} />
      <span style={{ fontSize: "var(--fs-lg)" }}>+{props.heal}</span>
      <span style={{ fontSize: "var(--fs-md)" }}>
        {props.hp}/{props.most}
      </span>
    </span>
  );
}

/** The widest a card offered after a fight is drawn, and what stands over and under the cards: the pay, and SKIP at the page's foot. */
const REWARD_W = 272;
const REWARD_REST = 2 * (52 + GAP) + STILL.edge * 2 + STILL.bar;
/** What the lockers leave under them on a trophy's page: the pay's row and the bonus's. */
const PAID_H = 40;
const BONUS_H = 56;
/** The way on, at the lower right. */
const NEXT_H = 52;
/** The fight's cells over the cards they gave (offer.tsx `CardsCell`): a share of what the page has left, never so low that nobody in them is known. */
export const rewardCellH = (room: { readonly h: number }): number => Math.round(Math.max(56, Math.min(120, (room.h - REWARD_REST) * 0.2)));

/**
 * The cards a fight offers, in one row, as large as the page's room holds up to `REWARD_W`. Regression (seen on the
 * pages, 2026-12-22): they stood 152 px wide on a page 1440 wide, their words at 11 to 13 px, with nothing else on it.
 */
export function rewardSize(n: number, room: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number; readonly perRow: number } {
  const across = (room.w - (n - 1) * STILL.gap) / Math.max(1, n) - 2 * STILL.edge;
  const w = Math.floor(Math.min(REWARD_W, across, (room.h - REWARD_REST) / ASPECT));
  return { w, h: Math.round(w * ASPECT), perRow: n };
}
/** The narrowest a card beside his picture is; where they would be narrower, they stand over it. */
const BESIDE_LEAST = 200;

/**
 * What a won fight pays, over the picture he won it in (end-screen.tsx): the pay, the cards as stills or the trophies in
 * their lockers, beside him, and the way on at the lower right. A page with no fight behind it stands in the middle.
 */
function Reward(props: Dressed) {
  const parts = useStood(props.model, rewardParts(props.model)), stop = stopNow(props.model);
  const cards = useRef<HTMLDivElement>(null);
  useCardComes(cards, stop);
  const moves = useMoves();
  const o = pageObs(props.model);
  const head = rewardHeading(o);
  const shut = shutInOf(o);
  const taken = bonusTaken(props.model);
  const healed = props.model.won?.healed ?? 0;
  const win = windowOf(props.dress, props.box, o);
  const him = besideHim(wonModel(props.model), props.box, win);
  const all = parts.cards.length > 0 ? rewardSize(parts.cards.length, { w: win.w - him - PAD, h: win.h - 2 * PAD }).w : win.w - him;
  const left = him > 0 && all >= Math.min(BESIDE_LEAST, rewardSize(parts.cards.length, inner(win)).w) ? him : PAD;
  // More than one of them is his: the page cannot be read without that.
  const more = o?.screen.view === "reward" && o.screen.choice.choice === "card" && (o.screen.choice.picks ?? 1) > 1 ? head : null;
  return (
    <Page {...props} region="reward" style={{ paddingLeft: left, alignItems: left > PAD ? "flex-end" : "center", paddingBottom: PAD + NEXT_H + GAP }}>
      {() => {
        const room = { w: win.w - left - PAD, h: win.h - 2 * PAD };
        const bonusH = parts.bonus.length > 0 || taken !== null ? BONUS_H + GAP : 0;
        const cellH = shut.length === 0 ? 0 : rewardCellH({ h: room.h - bonusH });
        const size = rewardSize(parts.cards.length, { w: room.w, h: room.h - bonusH - cellH });
        const across = parts.cards.length * (size.w + 2 * STILL.edge + STILL.gap) - STILL.gap;
        // The cells he filled, and what they paid, side by side over the cards they gave.
        const heads = shut.flat().length, aside = cellH > 0 && across >= 760;
        const cellW = aside ? Math.min(across - 460, Math.round(heads * cellH * 1.15) + shut.length * 12) : across;
        const pay = o !== null && (o.paid !== undefined || healed > 0 || more !== null) && (
          <div style={{ flex: "none", display: "flex", alignItems: "center", justifyContent: aside ? "flex-end" : "center", flexWrap: "wrap", gap: 12, maxWidth: aside ? across - cellW - GAP : "100%" }}>
            {more !== null && <span style={{ ...ON_PICTURE, padding: "6px 16px" }}><Heading glyph={more.glyph} words={more.words} /></span>}
            {o.paid !== undefined && <span style={{ ...ON_PICTURE, padding: "8px 18px" }}><CellsPaid paid={o.paid} told={justPaid(props.model)} /></span>}
            {healed > 0 && <WonHeal heal={healed} hp={o.run.hp} most={o.run.maxHp} />}
          </div>
        );
        return (
        <>
          {o !== null && parts.trophies.length > 0 && <Storeroom things={parts.trophies} stop={stop} sign={lockerSign(o)} label={head?.words ?? ""} w={room.w} h={room.h - NEXT_H - GAP - (o.paid === undefined ? 0 : PAID_H + 16 + GAP) - bonusH} form="desk" />}
          {/* With the pay beside the cells there is room for the page to stand in its middle, and not over the way on. */}
          {aside && <span aria-hidden="true" style={{ flex: "none", height: NEXT_H }} />}
          {!aside && pay}
          {parts.cards.length > 0 && (
            <div ref={cards} className="col" role="group" aria-label={head?.words ?? ""} {...(stop === null ? {} : { "data-taking": "" })} style={{ flex: "none", position: "relative", alignItems: "center", gap: 8 }}>
              <StillLook moves={moves} />
              {cellH > 0 && (
                <div style={{ flex: "none", width: across, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <CardsCell shut={shut} cards={parts.cards.length} w={cellW} h={cellH} />
                  {aside && pay}
                </div>
              )}
              <CardRows zone={ZONE.reward} o={o} cards={parts.cards} size={size} still />
            </div>
          )}
          {(parts.bonus.length > 0 || taken !== null) && (
            <div data-region="bonus" className="row" style={{ ...ON_PICTURE, justifyContent: "center", gap: 10, flex: "none" }}>
              {taken !== null && <BonusDone b={taken} />}
              {parts.bonus.map((b) => (
                <BonusOffer key={b.k ?? b.name} b={b} />
              ))}
            </div>
          )}
          <div style={{ position: "absolute", right: PAD, bottom: PAD }}>
            <Plain legal={parts.plain} offered={parts.trophies.length} next={NEXT_BUTTON} />
          </div>
          {o !== null && parts.cards.length > 0 && bagMatters(o) && <BagLine o={o} by={1} said style={{ ...ON_PICTURE, position: "absolute", left, bottom: PAD, maxWidth: win.w - left - 220, minHeight: 36, padding: "4px 14px" }} />}
        </>
        );
      }}
    </Page>
  );
}

// ---- the Shop (a vending machine, machine.tsx) --------------------------------------------------------------------------

/** The Shop's controls: each tray (trays.tsx), each card of the deck it would take out, and leaving. */
export function shopParts(m: Model): { readonly trays: readonly Tray[]; readonly removal: number | null; readonly remove: readonly Offered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  if (o === null || o.screen.view !== "fence") return { trays: [], removal: null, remove: [], plain: [...legal] };
  const s = o.screen;
  const trays = traysOf(s, legal);
  const remove = s.removalUsed ? [] : o.run.deck.map((c) => ({ card: c, uid: c.uid, k: keyOf(legal, (a) => a.t === "removeCard" && a.card === c.uid) }));
  return { trays, removal: s.removalUsed ? null : s.removalPrice, remove, plain: leftOver(legal, [...trays.map((t) => t.k), ...remove.map((r) => r.k)]) };
}

/**
 * The Shop's own cards' caption (LN538, 2026-12-19): the plate under a card only it sells, what they mean in its tooltip.
 * Exact wording asked for, 2026-12-23: "Only in the machine".
 */
export const OWN_SHELF = { title: "Only in the machine", line: "Cards no fight gives you. Any deck can use them." } as const;
const OWN_CAPTION_H = 22;

export function OwnCaption() {
  const tip = useTip(OWN_SHELF, { focusable: false });
  return (
    <span {...tip} className="small" data-own-caption="" style={{ height: OWN_CAPTION_H, lineHeight: `${OWN_CAPTION_H}px`, padding: "0 8px", borderRadius: 4, background: PALETTE.ink, color: PALETTE.paper, flex: "none" }}>
      {OWN_SHELF.title}
    </span>
  );
}

/** The words over a tray at half price (LN538): a slip on its top edge. A picture, never a control. */
export const HALF_PRICE = "Half price";
/**
 * How far the slip stands over its tray's top edge, clear of the names under it and of the cards' rarity tags beside it. Regression (seen on the pages,
 * 2026-12-22): it stood 10 px over a card, and hid the first line of a name of two lines ("CUT TO" of Cut to Black).
 */
const HALF_OVER = 18;

export function HalfMark() {
  return (
    <span data-half-price="" className="display" style={{ position: "absolute", left: "24%", top: -HALF_OVER, transform: "translateX(-50%)", whiteSpace: "nowrap", padding: "1px 8px", lineHeight: 1.25, borderRadius: 999, background: "var(--paper)", color: "var(--ink)", border: "var(--stroke) solid var(--ink)", fontSize: "var(--fs-sm)", pointerEvents: "none" }}>
      {HALF_PRICE}
    </span>
  );
}

/** Why a thing for sale cannot be bought now. */
/**
 * Why a thing for sale cannot be bought now: sold, or out of reach, said as what it costs and what he has (LN538, LN541,
 * 2026-12-19: three trophies, each drawn with its price; one out of reach says what it costs and what the player has).
 */
export const notNow = (sold: boolean, price: number, gold: number): string => (sold ? "Sold." : `It costs ${price} prize money, and you have ${gold}.`);

/** The Shop's name, as every page between fights has a heading (the looker-screen and the first-timer, T7 r3). */
export const SHOP_HEADING = "The Shop";
/** The row under the lockers and under the machine: the ways on. */
const FOOT_H = 44;
/** The largest the machine is drawn: past it a card in a hatch is no larger. */
const MACHINE_MOST = { w: 1500, h: 860 } as const;

/**
 * The Shop's parts as its page draws them: while a step made there is told, those of the page it was made on, for the
 * actions are the next page's by then and every tray would stand out of reach.
 */
export function useShopParts(m: Model): { readonly parts: ReturnType<typeof shopParts>; readonly stop: Stop | null } {
  return { parts: useStood(m, shopParts(m)), stop: stopNow(m) };
}

/** The better face of the card a step on Ruth's page stamps, as the page had it. */
export const betterOf = (stop: Stop | null, cards: readonly Offered[]): CardFaceView | null => (stop?.on === "betters" ? (cards.find((c) => c.uid === stop.card)?.card ?? null) : null);

/** What the machine does as this step is told, for `Machine`; `card`: the one that goes down its chute. */
export function machineDoes(stop: Stop | null, trays: readonly Tray[], card: Dropped | null): Does | null {
  if (stop?.on === "takesOut") return { on: "takesOut", card };
  const hatch = stop?.on === "buys" ? trays.findIndex((t) => t.id === stop.tray) : -1;
  return hatch < 0 ? null : { on: "buys", tray: trays[hatch]!.id, hatch };
}

/** The card just taken out of his deck: its name, and itself as it stood beside the deck, on its way down the chute. */
export type Gone = { readonly name: string; readonly card: Dropped };

/** His prize money on the machine's plate by the coin slot, for the eye: the run bar says it to everything else. */
export function PurseAt(props: { readonly model: Model; readonly size: number }) {
  const gold = useMoney(props.model);
  return (
    <span aria-hidden="true" {...{ [ATTR.valueOf]: VALUE.prize }} className="display" style={{ display: "grid", placeItems: "center", height: "100%", color: PALETTE.highlight, fontSize: props.size, lineHeight: 1 }}>
      {gold}
    </span>
  );
}

/**
 * The shop's page stands from its top, so a part that goes below (the take-out row once a card is out) moves nothing
 * above it. Regression (the looker-screen, T7 r4, 2026-12-12): with the take-out row gone, the shelf was centred again
 * and dropped about 180 px at 1024, away from where the player was buying.
 */
export const SHOP_BODY: CSSProperties = { justifyContent: "flex-start" };

function Shop(props: Dressed) {
  const { parts, stop } = useShopParts(props.model);
  // The card taken out, by name, for the take-out's place once it is done (the page keeps no word of which: the engine's
  // shop says only that its removal is used).
  const [gone, setGone] = useState<Gone | null>(null);
  // The tray under the pointer, for what its cards would do to the bag.
  const [over, setOver] = useState<string | null>(null);
  return (
    <Page {...props} region="fence" style={SHOP_BODY}>
      {(room, o) => {
        if (o.screen.view !== "fence") return null;
        const n = parts.trays.length;
        const w = Math.min(room.w, MACHINE_MOST.w);
        const h = Math.min(room.h - FOOT_H - GAP, MACHINE_MOST.h);
        const inside = machineInside(w, h, n);
        const offer = takeOutOffer(o.screen, parts, o.run.gold);
        const opened = props.model.removing === true && offer === "open";
        return (
          <>
            <div className="col" inert={opened} aria-hidden={opened ? true : undefined} style={{ alignItems: "center", gap: GAP, flex: "none", width: "100%" }}>
              <Machine
                w={w}
                h={h}
                n={n}
                lamps={parts.trays.map(lampOver)}
                shut={offer === "used"}
                does={machineDoes(stop, parts.trays, gone?.card ?? null)}
                slot={<PurseAt model={props.model} size={Math.min(20, inside.slot.h * 0.6)} />}
                chute={<TakeOutOffer offer={offer} n={o.screen.removalPrice} gold={o.run.gold} gone={gone?.name ?? null} w={inside.chute.w} h={inside.chute.h} send={props.send} />}
              >
                <TraysIn trays={parts.trays} o={o} window={inside.window} hatches={inside.hatches} onOver={setOver} />
              </Machine>
              <div className="row" style={{ gap: 24, height: FOOT_H, alignItems: "center", justifyContent: "center", flex: "none" }}>
                <Heading glyph="shop" words={SHOP_HEADING} />
                <BagLine o={o} by={parts.trays.filter((t) => t.id === over && !t.sold).reduce((k, t) => k + trayCards(t), 0)} />
                <Plain legal={parts.plain} />
              </div>
            </div>
            {opened && <TakeOutDeck o={o} parts={parts} top={0} radius={props.dress?.frame.radius ?? 0} send={props.send} onTaken={setGone} />}
          </>
        );
      }}
    </Page>
  );
}

/**
 * What the take-out offer is now (LN539): to be opened, out of reach of his prize money, with no card of his deck it
 * would take, or used on this visit.
 */
export type TakeOutState = "open" | "short" | "none" | "used";

export function takeOutOffer(f: FenceView, parts: Pick<ReturnType<typeof shopParts>, "remove">, gold: number): TakeOutState {
  if (f.removalUsed) return "used";
  if (gold < f.removalPrice) return "short";
  return parts.remove.some((r) => r.k !== null) ? "open" : "none";
}

/** The tooltip on the take-out offer, by what it is now (LN539, 2026-12-19). */
export function takeOutOfferTip(offer: TakeOutState, n: number, gold: number, gone: string | null = null): { readonly title: string; readonly line: string } {
  const title = `Take a card out: ${n} prize money`;
  if (offer === "used") return { title: takenOutWords(gone), line: "One card a visit goes down the chute." };
  if (offer === "short") return { title, line: `${notNow(false, n, gold)} One card of your deck goes out for good.` };
  if (offer === "none") return { title, line: "No card in your deck can go." };
  return { title, line: "Opens your deck. Pick the card that goes for good, or go back with nothing taken." };
}

/** The message the take-out offer sends, and its Back's (LN539). */
export const OPEN_TAKE_OUT: Msg = { t: "removing", open: true };
export const SHUT_TAKE_OUT: Msg = { t: "removing", open: false };

/**
 * The take-out offer (LN539, 2026-12-19), in the machine's chute: its glyph, its words and its price; a press opens his
 * deck over the page (`TakeOutDeck`), and nothing is taken until a card of it is picked and taken out. Out of reach, or
 * with no card it would take, it says why; used on this visit, it says which card went. Regression: his whole deck was
 * laid out under the shelves at every visit, the first click of it a pick, with no way to look at the Shop without it.
 */
function TakeOutOffer(props: { readonly offer: TakeOutState; readonly n: number; readonly gold: number; readonly gone: string | null; readonly w: number; readonly h: number; readonly send: Props["send"] }) {
  const { offer, n } = props;
  const words = takeOutOfferTip(offer, n, props.gold, props.gone);
  const tip = useTip(words);
  const used = offer === "used";
  const box = (
    <span className="col" data-take-out={offer} {...(used ? { "data-taken-out": "" } : {})} style={{ width: props.w, height: props.h, boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: 6, padding: 6, color: PALETTE.paper, opacity: offer === "open" ? 1 : used ? 0.85 : 0.6, textAlign: "center" }}>
      <Glyph name="discard" size={Math.round(Math.min(40, props.h * 0.28))} />
      <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15 }}>
        {used ? takenOutWords(props.gone) : "Take a card out"}
      </span>
      {!used && <Price n={n} />}
    </span>
  );
  const button = (
    <UiButton control={TAKE_OUT.open} label="Take a card out" tip={tip} disabled={offer !== "open"} attrs={whyNot(offer === "short" ? shortOf(n, props.gold) : null)} onClick={() => props.send({ kind: "local", msg: OPEN_TAKE_OUT })} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "block", opacity: 1 }}>
      {box}
    </UiButton>
  );
  return offer === "open" ? button : <NotNow title={words.title} why={words.line}><span data-no-sale="" style={{ display: "contents" }}>{button}</span></NotNow>;
}

/** The shell's veil in the dark of the pages between fights, and not in the window's own ground. */
const IN_THE_DARK = { position: "absolute", inset: 0, zIndex: 3, overflow: "hidden", "--back": "#050b14" } as CSSProperties;

/**
 * His deck opened over the Shop for its take-out, on the desk and on a phone (LN539, 2026-12-19): the shell's `TakeOut`,
 * a card picked and then taken out by one button, Back, Escape or a press outside with no prize money spent. A card
 * stands in the deck as it does in his drawer, its rules behind its hover (`SmallFace`), and whole once it is picked.
 * Round 1's drag of a card onto the button is gone with the page it was on: no button stands before a card is picked, and
 * a drag over the deck scrolls it on a phone.
 */
export function TakeOutDeck(props: { readonly o: Observation; readonly parts: Pick<ReturnType<typeof shopParts>, "remove" | "removal">; readonly top: number; readonly radius?: number; readonly send: Props["send"]; readonly onTaken: (gone: Gone) => void }) {
  const { o, parts } = props;
  const g = gameAt(o);
  const anyOut = parts.remove.some((c) => c.k !== null);
  const cards = parts.remove.map((c) => ({ uid: c.uid, face: faceOf(c.card, c.uid, o), key: c.k, why: keptWhy(c.card, c.k, anyOut, g), view: c.card }));
  const cardOf = (uid: number) => cards.find((c) => c.uid === uid)!;
  return (
    // The machine stands in the dark behind it, in the page's own window.
    <div style={{ ...IN_THE_DARK, borderRadius: props.radius ?? 0 }}>
      <TakeOut
        cards={cards}
        words={{ ...TAKE_OUT_WORDS, gone: takeOutMeans(o) }}
        price={<Price n={parts.removal ?? 0} />}
        zone="remove"
        top={props.top}
        onBack={() => props.send({ kind: "local", msg: SHUT_TAKE_OUT })}
        onTaken={(uid) => {
          const { face } = cardOf(uid), at = document.querySelector("[data-take-out-large]")?.getBoundingClientRect() ?? null, [w, h] = [200, 279];
          props.onTaken({ name: face.title, card: { w, h, from: at, face: <Card face={face} w={w} h={h} zone="chute" /> } });
        }}
        draw={({ uid, face, why }, at) =>
          at.large ? (
            <Card face={face} w={at.w} h={at.h} zone={at.zone} tips />
          ) : (
            <SmallFace card={cardOf(uid).view} uid={uid} o={o} w={at.w} h={at.h} zone={at.zone} selected={at.selected} {...(why == null ? {} : { does: why })} />
          )
        }
      />
    </div>
  );
}

/** What taking out the card picked means: it is gone, and what the Doorman's bag counts then. */
export function takeOutMeans(o: Observation): string {
  return [TAKE_OUT_WORDS.gone, bagWords(o, -1)].filter((x) => x !== null).join(" ");
}

/** What the take-out says over his opened deck: what to do, why some of it is grey, and what taking the card picked means. */
export const TAKE_OUT_WORDS = {
  ask: "Pick the card to take out.",
  gone: "It's gone for good.",
  take: "Take it out",
  // LN169 (1), LN185 (2): why Duck is not on the take-out list. At rest, and each card
  // says its own (`keptWhy`), at rest no reason that is not every one's. Regression (a first-time player, 2026-12-22): "every deck
  // needs them" stood over a greyed Buffering, which no deck needs.
  stays: "Greyed cards stay in.",
} as const;

/**
 * Why the last of a kept card stays (synthesis 2.2: every deck can always build a cage, calm it, and frighten what is in
 * the room), by the card's kind, with no person in it. Exact wording asked for, 2026-12-23: "Every deck needs bars for
 * the cage".
 */
const KEPT_WHY: Readonly<Record<string, string>> = {
  [kindId("put_up_bars")]: "Every deck needs bars for the cage.",
  [kindId("duck")]: "Every deck needs a way to calm a thing that's too scared, even if it only calms it halfway.",
  [kindId("hello")]: "Every deck needs a way to frighten the whole room.",
};

/**
 * Why a card of his deck cannot go while others can (core run/fence.ts `removable`; LN169 (1), LN185 (2)): the last of a
 * kept card, or his last card aimed at a thing. Null for a card that can, and for every card while none can (the take-out
 * not affordable).
 */
export function keptWhy(card: Pick<CardFaceView, "card">, k: ActionKey | null, anyOut: boolean, g: Game = game): string | null {
  if (k !== null || !anyOut) return null;
  const def = g.content.cards[card.card] as { readonly kept?: unknown; readonly type?: string } | undefined;
  if (def?.kept !== undefined && def.kept !== false) return KEPT_WHY[card.card as string] ?? "Every deck needs one.";
  // Core rule 126: never his last card aimed at a thing (the chassis's last Attack).
  if (def?.type === "attack") return "It's the last card you can aim at a thing.";
  return "It stays in your deck for good.";
}

/** What the take-out's offer says once it is done: the card by name where the page saw it go. */
export const takenOutWords = (gone: string | null): string => (gone === null ? "A card is taken out" : `${gone} is taken out`);

// ---- Ruth's page (a card made better) -----------------------------------------------------------------------------------

/** What the page does to the cards on it: Ruth makes them better, and a room one hand long may pay one out of his deck or a second one of a card (core `StudyView.does`). */
export const workOf = (o: Observation | null): DeckWork => (o?.screen.view === "study" && o.screen.does !== undefined && o.screen.does !== "letGo" && o.screen.does !== "leavePiece" ? o.screen.does : "upgrade");
/** The page's picture word, and what a card on it says a press does; Ruth's says what the card is now in its place. */
export const PAGE_WORK: Readonly<Record<DeckWork, { readonly glyph: GlyphName; readonly press: string; readonly act: string; readonly says: (title: string) => string }>> = {
  upgrade: { glyph: "page", press: "Click it to see it made better.", act: "MAKE BETTER", says: (title) => title },
  remove: { glyph: "discard", press: "Click it to take it out of your deck.", act: "TAKE OUT", says: (title) => `Take ${title} out of your deck` },
  copy: { glyph: "deck", press: "Click it to take a second one.", act: "TAKE A SECOND", says: (title) => `Take a second ${title}` },
};

/**
 * Ruth's page: each card of the deck she can make better, drawn as it will be, and done; or each card that can go, or be
 * had twice. Where one goes, the cards his deck keeps stand after them with no key, each saying why (`keptWhy`), as in the
 * Shop's take-out: 2026-12-23, ten of his twelve stood there and nothing said where Hello, Everybody! was.
 */
export function studyParts(m: Model): { readonly cards: readonly Offered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  const cards = o?.screen.view === "study" ? o.screen.upgrades.map((c) => ({ card: c, uid: c.uid, k: keyOf(legal, (a) => (a.t === "upgrade" || a.t === "removeCard" || a.t === "copyCard") && a.card === c.uid) })) : [];
  const keeps = o !== null && workOf(o) === "remove" ? o.run.deck.filter((d) => cards.every((c) => c.uid !== d.uid)).map((d) => ({ card: d, uid: d.uid, k: null })) : [];
  return { cards: [...cards, ...keeps], plain: leftOver(legal, cards.map((c) => c.k)) };
}

/** A place on Ruth's page: a card she can make better, or one made better on this visit, as the deck holds it now. */
export type StudyPlace = Offered & { readonly made: boolean };

/**
 * The places of Ruth's page: each card she could make better as the page opened keeps its own until the page is left.
 * Regression (a first-time player, 2026-12-22, shots 0143 and 0144): a card made better left the row, the cards after it
 * slid into its place, and a second press at the same spot made another card better than the one meant.
 */
export function studyPlaces(first: readonly number[], cards: readonly Offered[], o: Observation | null): readonly StudyPlace[] {
  const now = new Map(cards.map((c) => [c.uid, c] as const));
  const uids = [...first, ...cards.map((c) => c.uid).filter((uid) => !first.includes(uid))];
  return uids.flatMap((uid): StudyPlace[] => {
    const c = now.get(uid);
    if (c !== undefined) return [{ ...c, made: false }];
    const card = o?.run.deck.find((x) => x.uid === uid);
    return card === undefined ? [] : [{ card, uid, k: null, made: true }];
  });
}

/** The page's places, held from its first drawing on (`studyPlaces`). */
export function useStudyPlaces(cards: readonly Offered[], o: Observation | null): readonly StudyPlace[] {
  const [first] = useState(() => cards.map((c) => c.uid));
  return studyPlaces(first, cards, o);
}

/** The mark on a card made better on this visit: the torn end of the black strip that lay on it (black-bar.tsx; the coordinator, 2026-12-23). */
export function MadeMark(props: { readonly h?: number; readonly style?: CSSProperties }) {
  return (
    <span data-made-better="" aria-hidden="true" style={{ position: "absolute", left: "50%", top: -10, transform: "translateX(-50%)", pointerEvents: "none", zIndex: 2, ...props.style }}>
      <StripEnd h={props.h ?? 24} />
    </span>
  );
}

/** What a card made better on this visit says. */
export const madeTip = (face: { readonly title: string; readonly text: string }): { readonly title: string; readonly line: string } => ({ title: `Made better: ${face.title}`, line: face.text });

/** His own reading's picture over Ruth's page while she is held: its height in the page's room, and its width. */
export function readingSize(room: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  const h = Math.round(Math.min(READING_MOST, room.h * 0.24));
  return { w: Math.min(room.w, Math.round((h * 16) / 9)), h };
}
const READING_MOST = 160;

/**
 * His own reading while Ruth is held (story 6.4: "While she is held in Act 2 he reads it himself, with the book upside
 * down"): its picture over the page, what it is behind its hover. A picture, never a control; the cards are the same.
 */
export function Reading(props: { readonly w: number; readonly h: number; readonly n: number }) {
  const words = studyTip(props.n);
  const tip = useTip(words, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={words.title} data-reading="" style={{ width: props.w, height: props.h, flex: "none", borderRadius: "var(--radius-card)", overflow: "hidden", border: "var(--stroke) solid var(--line)", boxSizing: "border-box" }}>
      <Art artKey={ART.reading} w={props.w} h={props.h} fit="cover" />
    </span>
  );
}

/** A page's parts as they stood where a step was made on it, for as long as the step is told: its actions are the next page's by then. */
export function useStood<T>(m: Model, now: T): T {
  const stood = useRef(now);
  if (stopNow(m) === null) stood.current = now;
  return stood.current;
}

function Study(props: Dressed) {
  const parts = useStood(props.model, studyParts(props.model));
  const stop = stopNow(props.model);
  const places = useStudyPlaces(parts.cards, pageObs(props.model));
  const list = useRef<HTMLDivElement | null>(null);
  return (
    <Page {...props} region="study">
      {(room, o) => {
        const work = workOf(o);
        const reading = ruthHeld(o) && work === "upgrade" ? readingSize(room) : null;
        const size = studyFit(places.length, { w: room.w, h: room.h - 44 - 40 - 3 * GAP - (reading === null ? 0 : reading.h + GAP) });
        return (
          <>
            {reading !== null && <Reading w={reading.w} h={reading.h} n={studyAll(o)} />}
            <Heading glyph={PAGE_WORK[work].glyph} words={studyHeading(studyLeft(o), studyAll(o), work)} />
            <div ref={list} style={{ width: "100%", display: "flex", justifyContent: "center", ...(size.scrolls ? { flex: "0 1 auto", minHeight: 0, overflowY: "auto" } : { flex: "none" }) }}>
              <div className="row" data-zone="study" data-glide="" style={{ justifyContent: "center", flex: "none", flexWrap: "wrap", alignSelf: "flex-start", ...studyRows(size) }}>
                {places.map((c) => (
                  <span key={c.uid} {...studyPlace(c.uid)} style={{ display: "flex", flex: "none" }}>
                    <StudyCard card={c.card} uid={c.uid} o={o} k={c.k} made={c.made} w={size.w} h={size.h} />
                  </span>
                ))}
              </div>
            </div>
            <ScrollMore list={list} name="study" bare />
            <Plain legal={parts.plain} back={o.screen.view === "study" && o.screen.back === true} finish={finishWords(studyLeft(o), studyAll(o), work)} />
            <InHerHands stop={stop} o={o} better={betterOf(stop, parts.cards)} w={size.w} h={size.h} />
          </>
        );
      }}
    </Page>
  );
}

/** How many cards Ruth's page has left to make better (core `StudyView.left`). */
export const studyLeft = (o: Observation): number => (o.screen.view === "study" ? o.screen.left : 0);

/** How many the page makes in all: the pack's (economy `studyUpgrades`), or more where a trophy gave more; the one a room paid. */
export const studyAll = (o: Observation): number => (o.screen.view === "study" && o.screen.paid === true ? studyLeft(o) : Math.max(studyLeft(o), studyCount(o)));

/**
 * Ruth's page's heading: how many cards she makes better, then how many are left. Regression (G2 r1 p1, the looker-rules
 * and the first-timer, 2026-12-17): the page said "Make one card better" all three times, so a player who believed it
 * pressed SKIP after the first and gave up two. `work`: a page a room paid may do another thing (`workOf`).
 */
export const studyHeading = (left: number, all: number, work: DeckWork = "upgrade"): string => (work === "remove" ? `Take ${cardsWord(left)} out of your deck` : work === "copy" ? "Take a second one of this card" : left >= all ? `Make ${cardsWord(all)} better` : `Make ${numberWord(left)} more better`);

/**
 * What the page's finish says once a card is made better: it gives up the rest. Null while none is made, where it is the
 * engine's own skip (or BACK, at a Rest room of one thing or another). Regression (G2 r1 p1, the same lookers): after one
 * card, SKIP still said "Leave without making a card better".
 */
export function finishWords(left: number, all: number, work: DeckWork = "upgrade"): { readonly label: string; readonly tip: { readonly title: string; readonly line: string } } | null {
  if (work === "copy") return { label: "ONE IS ENOUGH", tip: { title: "One is enough", line: "Go on with your deck as it is." } };
  if (work === "remove") return { label: "KEEP THEM ALL", tip: { title: "Keep them all", line: "" } };
  if (left >= all) return null;
  return { label: "SKIP THE REST", tip: { title: "Skip the rest", line: `Go on without making the last ${left === 1 ? "one" : numberWord(left)} better.` } };
}

// ---- the ending ---------------------------------------------------------------------------------------------------------

/** The act whose close the won ending plays where the observation gives no ending of its own: the pack's run is won at Act 1's stair. */
const CLOSE_SCENE = "a1-close";

/**
 * The ending's words where the observation gives none: the story's own (bible/story.ts). Lost, the Site's report and his
 * one line (`loss/report`, `loss/line`); won, the act's close (`a1-close`) as the bible writes it, each line by its
 * speaker: his day done, Ruth on what Keter means, the Thing from the Bottom afraid of him in the stair (LN19), and his
 * prize. The report is said a sentence a line, its second sentence as two: a line over the picture holds at most twelve
 * words (screen.dress), and the story's second sentence holds fourteen (the integrator, 2026-12-11; ask T7-loss-report
 * to the story's lane). His own lines carry his name, as a scene's do (the lookers, T7 r1 p1); the Site's report is the
 * telling's own. Regression (the looker-rules, T7 r2, 2026-12-11): the won ending said his first line alone over his
 * empty block, and dropped the close's exchange and its painting.
 */
export function endingLines(won: boolean): readonly Said[] {
  const him = speakerName("player");
  if (won) return (story.scenes.find((x) => x.key === CLOSE_SCENE)?.lines ?? []).map((l) => ({ by: speakerName(l.by), text: l.text }));
  return [...["Incident closed.", "The Beast is back in his cell.", "This time it has a lock."].map((text) => ({ by: null, text })), { by: him, text: "Hey! Who locked this?" }];
}

/** What the won ending says it is, plainly, beside what he locked up: the run is over, and won. */
export const WON_WORDS = "You won the run!";

/**
 * The ending's controls' tooltips (B5.4-tip-every-control, LN160). Regression (screen.tip-every-control, T7 r5,
 * 2026-12-12): its CONTINUE and TITLE SCREEN anchored none.
 */
export const ENDING_TIPS = {
  next: { title: "Continue", line: "" },
  title: { title: "Title screen", line: "" },
} as const;

/** The ending's one press to the next run, by how this one ended (ui/Again.tsx says the difficulty after it). */
export const AGAIN_WORDS = { won: "Next video", lost: "Shoot it again" } as const;
/** The same of a run that set out at the last fight, however it ended. */
const GATE_AGAIN = "Shoot it again";

/** Words over the ending's picture: his page's paper on its ground, as its captions are. */
const SAID_OVER: CSSProperties = { padding: "4px 12px", borderRadius: 8, background: "var(--ground)", color: "var(--paper)", fontSize: "var(--fs-lg)", lineHeight: 1.3 };

/** The ending's main control: his paper with his pink round it, as the page marks a thing chosen; the others stay quiet beside it. */
const MAIN: CSSProperties = { flex: "none", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--focus)" };
/** On a phone the ending's controls share a column 290 px wide: small letters, the main one a row of its own on the last page. */
const PHONE_ENDS: CSSProperties = { flex: "1 1 0", minHeight: TAP, padding: "2px 6px", fontSize: 13, lineHeight: 1.15 };

/** What stands under the ways on where a phone's deals lie over them, in px. */
const ENDS_FOOT = 12;
/** A phone's window whose picture, at its narrowest, has no room for a contract beside his block at its full width. */
const NARROW = 790;
/** How tall a contract lies over an ending's picture on a desk. */
const CONTRACT_H = 268;

/** A page of the ending: its picture, the lines said over it, and whether it is the video's end card. */
export type EndingPage = { readonly picture: string; readonly lines: readonly Said[]; readonly card?: true };

/** An ending's or a scene's picture's lines as a page says them: his own carry his name, as every other speaker's do. */
const panelLines = (p: EndingPanel): readonly Said[] => p.lines.map((l) => ({ by: l.narrated === true ? speakerName("player") : l.name, text: l.says }));

/**
 * An ending picture's lines as captions (dress.tsx `captionsOf`): each in CAPTION_WORDS with its speaker's name, its
 * speaker named on its first; at most CAPTION_LINES captions a page, whole lines together where they stand in one, and a
 * line carried to a new page named again there. The ending is a page of its own, so `screen.dress` holds its captions to
 * CAPTION_WORDS: Day One opens on a line of twenty words (bible a3-end).
 */
export function pagesOfPicture(picture: string, lines: readonly Said[]): readonly EndingPage[] {
  const pages: Said[][] = [];
  let page: Said[] = [];
  for (const l of lines) {
    const caps = captionsOf(l.by ?? "", l.text).map((c, i): Said => ({ by: i === 0 ? l.by : null, text: c.text }));
    if (page.length > 0 && page.length + caps.length > CAPTION_LINES) {
      pages.push(page);
      page = [];
    }
    for (const c of caps) {
      if (page.length === CAPTION_LINES) {
        pages.push(page);
        page = [];
      }
      page.push(page.length === 0 ? { ...c, by: l.by } : c);
    }
  }
  if (page.length > 0 || pages.length === 0) pages.push(page);
  return pages.map((p) => ({ picture, lines: p }));
}

/**
 * The ending's pages, gone through as a scene's are (the slice's `scene`, from 0 at the step that ends the run); the last
 * stands. Won: the last act's ending as the observation gives it (core `OverView.ending`: Day One), each
 * picture its captions (`pagesOfPicture`); with none (the pack's one act), Act 1's close two lines a page as a scene says
 * them (content/map.ts `panelsOf`); then the video's end card, which offers the next one (screens.json "Death and
 * victory"). Lost: its report and his line on one page (the video stops before its end, story 8), and where the run
 * caged something its picture again with no line, his block pinned over it. Said on one page, the close and the run's
 * end held 53 words against the ending's 30, and a lost run's report beside what it locked up held 32 and 33 (T7 r11).
 * The client's own lines are written within CAPTION_WORDS (test/run-pages.test.tsx).
 */
export function endingPagesOf(o: (Pick<Observation, "screen"> & Pick<BeastObs, "block">) | null): readonly EndingPage[] {
  const over = o !== null && o.screen.view === "over" ? o.screen : null;
  if (over === null || over.result === "lost") {
    const report: EndingPage = { picture: ART.lost, lines: endingLines(false) };
    return o !== null && o.block.length > 0 ? [report, { picture: ART.lost, lines: [] }] : [report];
  }
  const close = endingLines(true);
  const told: EndingPage[] = over.ending.flatMap((p) => pagesOfPicture(p.panel, panelLines(p)));
  for (let i = 0; over.ending.length === 0 && i < close.length; i += 2) told.push({ picture: ART.close(1), lines: close.slice(i, i + 2) });
  return [...told, { picture: ART.endCard, lines: [], card: true }];
}

/**
 * The things of the hard rooms a run walked past that waited in its last fight and were caught there (story 6.2: "its
 * thing is at the gate in the last fight"; screens.json "Death and victory": "the hard rooms it left behind shown as
 * caught at the gate"), by name: each enemy the last act's last fight holds only by a walked-past room's flag the run
 * holds (content `MapRules.passed`; behind.ts `byFlags`: a slot's `ifFlag`, or the gate's queue), its boss picked by
 * the run's flags as the core picks it. None where that fight reads no such flag.
 */
export function caughtAtGate(g: Game, o: Pick<Observation, "run">): readonly string[] {
  const held = new Set<string>(o.run.flags);
  const passed = new Set<string>(Object.values(g.content.map?.passed ?? {}));
  const lastAct = Math.max(...g.content.acts.map((a) => a.act));
  const boss = g.content.acts.find((a) => a.act === lastAct)?.boss;
  const kase = boss === undefined ? undefined : (boss.variants.find((v) => v.when.every((c) => c.cond === "flag" && held.has(c.flag) === c.set))?.case ?? boss.fallback);
  const def = kase === undefined ? undefined : g.content.cases[kase];
  if (def === undefined) return [];
  return byFlags(g, def, new Set([...held].filter((f) => passed.has(f))));
}

/** What the gate's mark on the end card says behind its hover. */
export const gateTip = (caught: readonly string[]): { readonly title: string; readonly line: string } => ({
  title: `Caught at the gate: ${caught.length}`,
  line: `From the Hard rooms you walked past: ${andList([...caught])}.`,
});

/** The hard rooms walked past, caught at the gate, on a won run's end card: the gate's mark and how many, who behind its hover. */
function GateCaught(props: { readonly o: BeastObs; readonly style?: CSSProperties | undefined }) {
  const caught = caughtAtGate(gameAt(props.o), props.o);
  const tip = useTip(gateTip(caught), { focusable: false });
  // On a phone a finger taps it for its words: a tap's height (the beast-phone verifier, r1: 44 by 27).
  const phone = useForm() === "phone";
  if (caught.length === 0) return null;
  return (
    <span {...tip} role="img" aria-label={gateTip(caught).title} data-gate-caught={caught.length} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)", ...(phone ? { minHeight: TAP, minWidth: TAP } : {}), ...props.style }}>
      <Glyph name="gate" size={26} />
      <span>{caught.length}</span>
    </span>
  );
}

/**
 * What the scene window keeps under its picture, holding `rows` caption rows: the lines' room (Frame.tsx `rowsRoom`, a
 * row at --fs-lg 20 and 1.3, its padding and the gap between rows), its padding and gap, and the row of controls.
 */
const endingFoot = (rows: number): number => rows * 32 + (rows - 1) * 6 + 26 + 10 + 48;

/**
 * His block pinned up on the ending's last page (screens.json "Death and victory": "Under either, the run's own block:
 * only what this run caged, each behind its door with its chalk mark"): the plan page's index card (grid.tsx
 * `BlockCard`), each cell's heads and days as the facts give them, at the picture's top right and no lower than the
 * picture. It replaces round 1's "Locked up: 6, in 3 cells", which named what the doors now show (L60).
 */
function PinnedBlock(props: { readonly block: BeastObs["block"]; readonly rect: Rect; readonly rows: number; /** A contract lies beside it. */ readonly beside: boolean; readonly lit: Lit }) {
  // On a phone, over the picture's top right, one tap (phone/views.tsx).
  const phone = useForm() === "phone";
  const h = pinnedH(phone, props.rect, props.rows);
  if (phone) return <PhonePinnedBlock block={props.block} h={h} lit={props.lit} {...(props.beside && props.rect.w < NARROW ? { w: BLOCK_W } : {})} />;
  return (
    <div data-region="ending-block" style={{ position: "absolute", right: PAD, top: PAD, width: BLOCK_W }}>
      <BlockCard block={props.block} w={BLOCK_W} h={h} lit={props.lit} />
    </div>
  );
}

/** How tall that card may be: no lower than the picture, and on a phone a card of its own. */
const pinnedH = (phone: boolean, rect: Rect, rows: number): number => (phone ? Math.min(PHONE_BLOCK.h, rect.h - 2 * PHONE_BLOCK.pad) : Math.max(0, rect.h - endingFoot(rows) - 2 * PAD));

/** The room the line stands in: the wall of his block at night, a lamp over it. */
const WALL_AT_NIGHT = `radial-gradient(ellipse 60% 150% at 50% 100%, ${DEEP_CELLS.steel} 0%, ${DEEP_CELLS.deep} 72%)`;

/** No cells: a run that is not won draws nobody back in. */
const NOBODY: BeastObs["block"] = [];
/** About how much of a phone's window a scene's picture takes, until it is measured (the shell's PhoneScene). */
const PHONE_PICTURE = 0.6;

/** What a phone's window keeps under the tape: the report in two rows, and the row of controls. */
const PHONE_TAPE_FOOT = 118;

/** A lost run's report under its tape: a line under the other; on a phone two to a row, its window as wide as the fight's. */
function LostLines(props: { readonly lines: readonly Said[]; readonly phone: boolean }) {
  if (!props.phone) return <Captions lines={props.lines} words="story" />;
  return (
    <div className="col" style={{ gap: 2, alignItems: "center" }}>
      {[props.lines.slice(0, 2), props.lines.slice(2)].map((two, i) => <Captions key={i} lines={two} words="story" style={{ flexDirection: "row" }} />)}
    </div>
  );
}

function Ending(props: Dressed) {
  const phone = props.box.form === "phone";
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const rect = windowOf(props.dress, props.box, o);
  const tape = useTape(props.model, props.box, rect.w, props.send);
  const pages = endingPagesOf(o);
  const n = Math.min(props.model.scene, pages.length - 1);
  const page = pages[n]!;
  const last = n === pages.length - 1;
  // Every page keeps the room of the most lines any page says, so the picture holds still from page to page (Frame.tsx
  // `SceneWindow`, ask T7-scene-steady).
  const rows = Math.max(SCENE_ROWS, ...pages.map((p) => p.lines.length));
  // The end card says no line of the story: that the run is won stands where the lines stand. Regression (G2 r2 p0, the
  // looker-screen 4, 2026-12-17): it stood in small letters at the card's foot under an empty band of lines, a third of
  // the screen at 2560 wide.
  const wonCard = won && last && page.lines.length === 0;
  // One that set out at the last fight (gate.ts) goes on to the same again, or to the page with its decks: never to a new run.
  const from = gateStartOf(o);
  const offer = useEndingOffer(won, o?.run.difficulty ?? "regular") && last && from === null;
  // On a phone the deals he holds out take the window, and the ways on stand in one row under them with what the win did.
  // Regression (webkit, 712 by 300, 2026-12-22): the ways stood in two rows, and a deal lay over TITLE SCREEN.
  const under = offer && phone;
  // That the run is won stands over them, so high.
  const overDeals = props.box.size.h < 320 ? 20 : 26;
  // The contract a run lost in Act 3 brought him, on both pages in one place: by the ways on, left of where his block is
  // pinned; on a phone over the picture's left, what beat him at its right.
  const fresh = useFreshDeal();
  // What the run did to his wins in a row (the owner, 2026-12-22: "I want to try streaking on these runs."): under the end
  // card's words; on a lost run's pages on the picture, with what beat him; over the picture's foot on a phone whose
  // picture his block takes.
  const end = useStore().ended()?.end ?? null;
  const row = end === null ? null : endLine(end);
  // The last page of either end, whose room for lines stood all but empty, has its line on the wall there, large (the
  // coordinator, 2026-12-23): that the run is won, or its report's first line once more.
  const wall = !last || page.lines.length > 0 || under ? null : won ? WON_WORDS : endingLines(false)[0]!.text;
  // The last of a won run's pictures is his whole block with everybody in it, so no card of it is pinned over that.
  const backIn = won && page.picture === ART.endCard;
  useCaughtPictures(won ? o.block : NOBODY);
  const blocked = last && o !== null && o.block.length > 0 && !backIn;
  // On a phone the picture has the whole of its window's height, or all of it over the tape's foot.
  const footed = phone && tape !== null ? PHONE_TAPE_FOOT : 0, picture = { ...rect, h: rect.h - footed };
  // Those that are drawn: a card too small for all of them says how many more, and nothing is heard of those.
  const cells = o === null ? 0 : backIn ? whoIsIn(o.block).length : blocked ? blockFit(o.block.length, pinnedH(phone, picture, rows)).shown : 0;
  // His block stands under the last thing he says too, so its doors light up from there; the line waits for the last page.
  const lit = useLights(cells, (backIn || blocked) && (tape === null || tape.at === "halted"), last);
  // As tall as the lines' room, with the streak's row under it; on a phone the line stands in two rows beside the picture.
  const wallPx = phone ? (props.box.size.h < 320 ? 28 : 32) : Math.min(84, rows * 38 - 6 - (won && row !== null ? 40 : 6));
  const beside = !won && !(phone && blocked);
  const Everybody = phone ? PhoneBackIn : BackIn;
  const pinned = (
    <>
      {backIn && <Everybody block={o.block} game={gameAt(o)} lit={lit} at={{ w: rect.w * (phone ? PHONE_PICTURE : 1), h: rect.h - (phone ? 0 : endingFoot(rows)) }} />}
      {beside && <PinnedRun aside={fresh !== null} />}
      {blocked && <PinnedBlock block={o.block} rect={picture} rows={rows} beside={fresh !== null} lit={lit} />}
      {fresh !== null && (
        <HandedContract key="contract" deal={fresh} send={props.send} from={phone ? "left" : "right"} style={phone ? { left: PHONE_BLOCK.pad, width: `max(${PHONE_CONTRACT_W}px, 100% - ${PHONE_BLOCK.w + 3 * PHONE_BLOCK.pad}px)`, top: PHONE_BLOCK.pad, bottom: PHONE_BLOCK.pad, maxHeight: 240, margin: "auto 0" } : { right: 2 * PAD + BLOCK_W, bottom: 20, width: 300, height: CONTRACT_H }} />
      )}
    </>
  );
  const ends = phone ? PHONE_ENDS : undefined;
  // Under the deals and under the tape the ways on have the window's whole width, and stand in one row.
  const inRow = under || footed > 0;
  // The next run is one press from any page of a lost ending, and from a won run's end card, always at the row's right end,
  // so it holds still while the player goes on through a lost run's two pages (2026-12-22).
  const mainEnd: CSSProperties = { ...MAIN, ...ends, ...(phone ? { flex: last && !inRow ? "1 0 100%" : "1.4 1 0" } : {}) };
  const again =
    from !== null ? (
      <TipButton words={{ title: GATE_AGAIN, line: "Before the Front Gate once more, with the same deck." }} data-control="again" data-move-on="new-run" style={mainEnd} onClick={() => props.send({ kind: "start", name: from })}>
        {GATE_AGAIN}
      </TipButton>
    ) : (
      o !== null && <AgainButton label={won ? AGAIN_WORDS.won : AGAIN_WORDS.lost} difficulty={o.run.difficulty} send={props.send} noDeal={offer} style={mainEnd} />
    );
  const caught = won && o !== null && <GateCaught o={o} style={under ? { flex: "none", padding: "0 8px", borderRadius: 8, background: "var(--ground)", color: "var(--paper)" } : undefined} />;
  const quiet = under ? { ...ends, background: "var(--ground)" } : ends;
  const ways = (
    // Other controls than a page before the last has, never one of those with another name on it.
    <span key="ways" className="row" style={{ gap: phone ? 6 : 12, alignItems: "center", flexWrap: phone && !inRow ? "wrap" : "nowrap", ...(phone ? { flex: 1 } : {}) }}>
      <TipButton words={ENDING_TIPS.title} data-control={CONTROL.toTitle} data-move-on="title" style={{ ...QUIET, ...quiet }} onClick={() => props.send({ kind: "title" })}>
        {from !== null && gateAsked() ? "OTHER DECKS" : "TITLE SCREEN"}
      </TipButton>
      {from === null && <ChooseButton send={props.send} deals={!offer} style={quiet} />}
      {again}
    </span>
  );
  const onWall = wall === null ? null : <WallLine text={wall} size={wallPx} lit={lit} row={won} />;
  const foot = (
    <div className="row" style={{ alignSelf: "stretch", justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
      {last && under ? null : last ? (
        <>
          {/* Said plainly, so the won ending does not read as a break between acts (the first-timer, T7 r2,
              2026-12-11). The left of the row always holds something, so the controls stand at the right on every
              ending (the looker-screen). */}
          <span className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap" }}>
            {won && !wonCard && (
              <span data-ending="won" className="display" style={{ fontSize: "var(--fs-lg)" }}>
                {WON_WORDS}
              </span>
            )}
            {caught}
            {/* A lost run's button names its deal. */}
            {!phone && won && <RunDeal />}
          </span>
          {ways}
        </>
      ) : (
        <>
          {/* On a phone the ten dots and CONTINUE shared a row too narrow for both, and CONTINUE's last letter stood
              on its button's edge (2026-12-21). */}
          <span aria-hidden="true" className="row" style={{ gap: phone ? 5 : 8, flexWrap: "nowrap" }}>
            {pages.map((_, i) => (
              <span key={i} style={{ width: phone ? 8 : 10, height: phone ? 8 : 10, borderRadius: 5, background: i === n ? "var(--paper)" : "transparent", border: "var(--stroke-hair) solid var(--paper)" }} />
            ))}
          </span>
          <span key="on" className="row" style={{ gap: phone ? 6 : 12, alignItems: "center", flexWrap: "nowrap", ...(phone && !won ? { flex: 1 } : {}) }}>
            <TipButton words={ENDING_TIPS.next} data-control="ending-continue" data-move-on="scene" style={{ flex: "none", ...(won ? {} : { ...QUIET, ...ends }) }} onClick={() => props.send({ kind: "local", msg: { t: "scene" } })}>
              CONTINUE
            </TipButton>
            {!won && again}
          </span>
        </>
      )}
    </div>
  );
  return (
    <div data-region="ending" {...(tape === null ? {} : { "data-tape-line": "" })} style={{ position: "absolute", inset: 0 }}>
      <Bar {...props} dress={woundBack(props.dress, tape)} />
      {tape !== null ? (
        <Rewind tape={tape} model={props.model} dress={props.dress} box={props.box} at={rect} radius={props.dress?.frame.radius ?? 12} h={rect.h - (phone ? footed : endingFoot(rows))} over={pinned}>
          <div className="col" style={{ position: "absolute", inset: 0, boxSizing: "border-box", alignItems: "center", justifyContent: "space-between", gap: phone ? 2 : 10, padding: phone ? "0 8px 5px" : "12px 16px 14px", zIndex: 1 }}>
            <div data-scene-lines="" style={{ flex: 1, alignSelf: "stretch", minHeight: 0, display: "grid", placeItems: "center" }}>{onWall ?? <LostLines lines={page.lines} phone={phone} />}</div>
            {foot}
          </div>
        </Rewind>
      ) : (
        <SceneWindow turn={{ n, ms: SCENE_IN_MS[levelOf(props.model.shell.settings.motion)] }} at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={page.picture} lines={page.lines} rows={rows} words="story" over={pinned} {...(onWall === null ? {} : { said: onWall, style: { background: WALL_AT_NIGHT } })}>
          {foot}
        </SceneWindow>
      )}
      {!beside && !won && fresh === null && <EndLine style={{ position: "absolute", left: rect.x + 16, bottom: props.box.size.h - rect.y - rect.h + (phone ? footed + 12 : endingFoot(rows) + 14), ...SAID_OVER }} />}
      {under && (
        <div data-region="ending-ways" className="row" style={{ position: "absolute", left: 16, right: 16, bottom: ENDS_FOOT, height: TAP, gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
          <EndLine style={{ flex: "none", ...SAID_OVER, fontSize: 14 }} />
          {caught}
          {ways}
        </div>
      )}
      {/* After a win on Hard he holds out the next videos' contracts, over the picture's foot; on a phone, over all of it. */}
      {/* Regression (the maker's own look, 2026-12-23): on a phone the deals took the picture whole, and nothing said the run was won. */}
      {under && (
        <div data-ending="won" style={{ position: "absolute", left: rect.x, width: rect.w, top: rect.y + 3, display: "flex", justifyContent: "center" }}>
          <span className="display" style={{ ...NAME, color: LETTERS, fontSize: overDeals, lineHeight: 1, padding: "3px 14px", borderRadius: 8, background: "var(--ground)" }}>{WON_WORDS}</span>
        </div>
      )}
      {offer && <DealOffer send={props.send} none={false} style={{ position: "absolute", left: rect.x + 24, right: props.box.size.w - rect.x - rect.w + 24, ...(phone ? { top: rect.y + overDeals + 14, bottom: ENDS_FOOT + TAP + 10 } : { bottom: props.box.size.h - rect.y - rect.h + endingFoot(rows) + 20, height: CONTRACT_H }) }} />}
    </div>
  );
}

// ---- the drawers --------------------------------------------------------------------------------------------------------

/**
 * The deck, opened over any page: every card, sized so the whole deck stands in the drawer's column (the shell's Drawer,
 * at most 384 wide, under its title and the raised toggle) at every size of the window, as a small face. At 104 wide the
 * fifth row of the starter ran past the window's foot at 1024 by 768 and its words were cut (screen.clipping, the
 * integrator 2026-12-11). A deck of more kinds than stand so at `DECK_LEAST` scrolls under the drawer's title, which says
 * there is more (the shell's ScrollMore). Regression (the player of whole runs, 2026-12-22): sixteen kinds stood 72 wide
 * over half an empty drawer, names broken in three and chips over the pictures.
 */
export const deckFit = (n: number, boxH: number, boxW = 0): ReturnType<typeof fitCards> => {
  const w = Math.max(DECK_W, Math.min(DECK_WIDE, Math.floor(boxW * 0.34) - 28));
  const whole = fitCards(n, w, Math.max(240, boxH - DECK_HEAD), 114, 6);
  return whole.w >= DECK_LEAST ? whole : { w: DECK_LEAST, h: Math.round(DECK_LEAST * TALL), perRow: Math.floor((w + 6) / (DECK_LEAST + 6)) };
};
/** The narrowest a card's face stands in the deck's drawer: its name in two lines, its picture and its chips each in its own room. */
export const DECK_LEAST = 96;
/** The deck drawer's column in the narrowest window and in one of 1130 px and more (the shell's `drawerWidth`), the raised toggle's row, and what the drawer's title, the toggle and its margins take of the window's height, in design px. */
const DECK_W = 320;
const DECK_WIDE = 356;
const TOGGLE_H = 36;
export const DECK_HEAD = 150 + TOGGLE_H + TAG_ABOVE + 2;

/**
 * The deck as the drawer shows it: each card once, with how many copies he holds, sorted by name, then by how far it is
 * made better (screens.json "Deck view": "Every card, its raised face on a toggle, sorted."). Grouped by card and tier
 * alone, so nothing a fight did to a copy (a pile it lies in, a shuffle it came back in) marks it (B5.15-shuffle-marks),
 * but for what a thing made of one for this fight, which `also` tells apart (table.tsx `forThisFight`; 2026-12-22).
 * Regression (the looker-screen, T7 r2, 2026-12-11): the starter's twenty faces stood at 72 px at 1024 by 768, where
 * "EVERYBODY" broke mid-word ("EVERYB / ODY"); one face a card stands at 96 px.
 */
export function deckGroups<C extends { readonly card: string; readonly name: string; readonly tier: number; readonly uid: number }>(deck: readonly C[], also: (c: C) => string | undefined = () => undefined): readonly { readonly card: C; readonly n: number }[] {
  const out: { card: C; n: number }[] = [];
  for (const c of deck) {
    const same = out.find((g) => g.card.card === c.card && g.card.tier === c.tier && also(g.card) === also(c));
    if (same === undefined) out.push({ card: c, n: 1 });
    else same.n++;
  }
  return out.sort((a, b) => a.card.name.localeCompare(b.card.name, "en") || a.card.tier - b.card.tier);
}

/** What the deck drawer's raised toggle says behind its hover, by whether it shows the raised faces now. */
export const raisedTip = (on: boolean): { readonly title: string; readonly line: string } =>
  on ? { title: "Show them as they are", line: "Show each card as it is in your deck now." } : { title: "Show them made better", line: "Show each card as it would be once made better. Nothing in your deck changes." };

/** The deck drawer's toggle between each card as it is and its raised face (the slice's `raised`). */
function RaisedToggle(props: { readonly on: boolean; readonly send: Props["send"] }) {
  const tip = useTip(raisedTip(props.on));
  return (
    <UiButton control={CONTROL.raised} selected={props.on} tip={tip} attrs={{ "aria-pressed": String(props.on) }} onClick={() => props.send({ kind: "local", msg: { t: "raised" } })} style={{ display: "inline-flex", alignItems: "center", gap: 8, height: TOGGLE_H, padding: "0 14px", marginTop: 8, flex: "none", textTransform: "none", fontSize: "var(--fs-md)" }}>
      <Glyph name="raised" size={20} />
      <span className="display">Made better</span>
    </UiButton>
  );
}

function Deck(props: Props) {
  const o = props.model.obs;
  const dealt = o?.run.tuning?.deal !== undefined;
  const groups = deckGroups(o?.run.deck ?? [], (c) => forThisFight(o, c.uid)?.line);
  // On a phone, the cards as tabs a finger's size (phone/views.tsx).
  if (props.box.form === "phone") {
    const anyRaised = groups.some(({ card: c }) => raisedOf(c, c.uid, o) !== null);
    return (
      <>
        <RunDeal />
        {anyRaised && <RaisedToggle on={props.model.raised === true} send={props.send} />}
        <PhoneCardTabs cards={groups} o={o} w={drawerBodyW(props.box.size)} zone={ZONE.deck} shown={props.model.raised === true} />
      </>
    );
  }
  const size = deckFit(groups.length, props.box.size.h - (dealt ? RUN_DEAL_H : 0), props.box.size.w * props.box.scale);
  const on = props.model.raised === true;
  // The toggle stands only where some card has a raised face to show: with none it would change nothing.
  const any = groups.some(({ card: c }) => raisedOf(c, c.uid, o) !== null);
  return (
    <>
      <RunDeal />
      {any && <RaisedToggle on={on} send={props.send} />}
      {/* Every face hangs its rarity tag over its top since starters wear one too (G2 r2 p0): the first row keeps the tag's
          room, under the toggle or the drawer's title. */}
      <div className="row" data-zone={ZONE.deck} style={{ gap: 6, marginTop: TAG_ABOVE + 2, width: evenRow(groups.length, size.perRow) * (size.w + 6) - 6 }}>
        {groups.map(({ card: c, n }) => (
          <span key={c.uid} data-copies={n} style={{ position: "relative", display: "inline-block", lineHeight: 0 }}>
            <SmallFace card={c} uid={c.uid} o={o} w={size.w} h={size.h} zone={ZONE.deck} shown={on} copies={n} />
          </span>
        ))}
      </div>
    </>
  );
}

/** What a pile's drawer says with no card in it. */
export const PILE_EMPTY = { draw: "No cards are left to draw.", discard: "No cards are in the discard pile." } as const;

/**
 * A pile of the fight, opened from its count (fight.tsx `Pile`): its cards as the deck drawer draws them, each once with
 * its copies, sorted by name, so the draw pile's order is never read from it (table.tsx `pileCards`). Regression (G2 r1
 * p1, the looker-rules, 2026-12-17): the piles never opened, so a player never saw what was left to draw.
 */
function PileDrawer(props: Props & { readonly pile: "draw" | "discard" }) {
  // On a phone, as tabs, the cards played this turn and used up under the discard pile's (phone/views.tsx).
  if (props.box.form === "phone") return <PhonePileDrawer model={props.model} pile={props.pile} w={drawerBodyW(props.box.size)} />;
  const o = props.model.obs;
  const groups = deckGroups(pileCards(props.model, props.pile), (c) => forThisFight(o, c.uid)?.line);
  if (groups.length === 0)
    return (
      <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
        {PILE_EMPTY[props.pile]}
      </p>
    );
  const size = deckFit(groups.length, props.box.size.h, props.box.size.w * props.box.scale);
  return (
    <div className="row" data-zone={ZONE.deck} data-pile-drawer={props.pile} style={{ gap: 6, marginTop: TAG_ABOVE + 2, width: evenRow(groups.length, size.perRow) * (size.w + 6) - 6 }}>
      {groups.map(({ card: c, n }) => (
        <span key={c.uid} data-copies={n} style={{ position: "relative", display: "inline-block", lineHeight: 0 }}>
          <SmallFace card={c} uid={c.uid} o={o} w={size.w} h={size.h} zone={ZONE.deck} copies={n} />
        </span>
      ))}
    </div>
  );
}

const DrawDrawer = (props: Props) => <PileDrawer {...props} pile="draw" />;
const DiscardDrawer = (props: Props) => <PileDrawer {...props} pile="discard" />;

/** The plan, opened over any page (the deck's drawer's kin): looked at, nothing taken from it. */
function MapDrawer(props: Props) {
  // On a phone, the plan across, scrolled to his row (phone/views.tsx).
  if (props.box.form === "phone") return <PhoneMapDrawer model={props.model} size={props.box.size} />;
  // The drawer is a column at the page's side (the shell's Drawer, at most 384 wide): the plan is drawn to its width.
  return <Plan model={props.model} w={320} h={Math.max(480, props.box.size.h - 140)} open={false} legend={false} />;
}

// ---- a scene over the page ----------------------------------------------------------------------------------------------

/** Each picture of the scenes the run plays now (core `MapView.scenes`) but those `seen` holds, in order: its art key, and its lines by who says them. */
export function scenePictures(o: Observation | null, seen?: readonly string[]): readonly ScenePicture[] {
  // His own lines are named as every other speaker's are, as the intro and the fight's captions name him. Regression (the
  // lookers, T7 r1 p1, 2026-12-11): a scene dropped his name, so in Cell One "I told him to go first." read as nobody's,
  // or as another's, and VOICE.md has no narrator.
  return rowScenes(o, seen).flatMap((x) => x.panels.map((p) => ({ picture: p.panel, lines: panelLines(p) })));
}

/**
 * The pictures of the scenes playing on the page now: the presented observation's, while they are the newest
 * observation's too. A step that leaves a scene behind replays from the observation before it, which still holds the
 * scene the player went on from, and a step that comes to a scene shows it once the page has reached it. Regression (the
 * looker-screen, T7 r2, 2026-12-11): the first step after every row scene drew that scene's picture over the fight again
 * for about a second, since each step counted its scenes from 0 while the page still showed the observation before it.
 */
export function scenesNow(m: Model): readonly ScenePicture[] {
  const shown = pageObs(m);
  const ids = (o: Observation | null): string => (o?.run.map?.scenes ?? []).map((x) => x.id).join("+");
  // G2 (the architect): an act's seam the last step told (seam.ts), before the scenes of the row it came to.
  return [...seamPictures(m.seam), ...(ids(shown) === ids(m.obs) ? scenePictures(shown, m.history?.scenes) : [])];
}

/**
 * A scene the run plays as it comes to a row of the plan, over the page the step left, one picture at a time, in the
 * window; CONTINUE goes on, and after the last the page is the player's. The core keeps the scene until the player's
 * next action, so a save taken on it opens on it again (LN40: the template's, kept). Its picture is fetched ahead
 * (next.ts), and its frame draws the scene in code until it is here. Regression (2026-12-22): the scene waited for its
 * picture, and on a slow line the page under it, the next act's first fight, was shown and pressed before the scene.
 */
function SceneOver(props: Dressed) {
  const m = props.model;
  const pictures = scenesNow(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const rect = windowOf(props.dress, props.box, pageObs(m));
  return <ScenePanel at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} onSkip={() => props.send({ kind: "local", msg: { t: "scene", to: pictures.length } })} />;
}

// ---- the pages ----------------------------------------------------------------------------------------------------------

/** Where the model says the page is: the presented observation's screen, and the Rest room until one of its things is taken (one just slept in is the run page, `Run`). */
export function route(m: Model): Route {
  const o = pageObs(m);
  const v = o?.screen.view;
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward": {
      const part = rewardPart(o);
      return { view: "reward", ...(part === null ? {} : { part }) };
    }
    case "fence":
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending", ...(tapeNow(m) === null ? {} : { part: LOST_PART }) };
    default:
      return { view: choiceParts(m).things.length > 0 ? "rest" : "run" };
  }
}

/** What a Rest the run went straight on from says over the page it came to: what it healed, and the way on. */
export const RESTED_WORDS = { title: "Go on", go: "GO ON", ...healedWords("rest") } as const;

/**
 * A heal off a fight the run went on from (slice.tsx `healedOf`): over the page it came to, what healed him and how
 * much, until it is pressed, so the stop the player chose is seen to happen before the next one's page (ask beast
 * T7-rest-seen). The run page draws its own (`Run`), and a reward page its bonus's, so this stands over every other page.
 */
function RestedOver(props: Dressed) {
  const heal = props.model.rest?.heal ?? 0;
  const words = healedWords(props.model.rest?.by ?? "other");
  // The heal between acts is said in the act he comes to: over the page he left, its place and his health were that
  // page's, and both changed under the words a second later (seen on the clock, 2026-12-23).
  const model = props.model.rest?.by === "acts" ? { ...props.model, shown: null } : props.model;
  const o = pageObs(model);
  const rect = windowOf(props.dress, props.box, o);
  const tip = useTip({ title: RESTED_WORDS.title, line: words.line(heal) });
  const radius = props.dress?.frame.radius ?? 0;
  return (
    <>
      <RestBehind model={model} at={rect} radius={radius} />
      {/* It moves the game on, as the page contract marks such a control (page.ts `data-move-on`). Regression (G2 r1
      integrator, 2026-12-17): unmarked, the input loop's play spec pressed the last control that moves on, the end turn
      under this panel, and stood on its inert page until it timed out. */}
      <UiButton control="go-on" attrs={{ "data-move-on": "rest-seen" }} tip={tip} label={words.label(heal)} onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "none", color: "var(--on-back)", border: "none", borderRadius: radius, zIndex: "var(--z-dialog)", textTransform: "none" }}>
        <span data-region="rested" className="display" style={{ ...RESTED_CHIP, gap: 12, padding: "0 18px", fontSize: "var(--fs-title)" }}>
          <Glyph name={words.glyph} size={64} />
          <span>+{heal}</span>
        </span>
        <span data-rested-said="" className="display" style={{ fontSize: "var(--fs-lg)" }}>
          {words.said}
        </span>
        {/* His health after the sleep, as the bar counts it. Regression (G2 r1 p1, the looker-rules, 2026-12-17): the panel
            said "+2" and covered the bar, so the health it healed to was drawn nowhere on the page. */}
        {o !== null && (
          <span data-rested-health="" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)" }}>
            <Glyph name="health" size={24} />
            <span>
              {o.run.hp}/{o.run.maxHp}
            </span>
          </span>
        )}
        {/* The way on, drawn as a control: the whole page takes the press, and this says so. Regression (T7 r10 p1,
            looker-first-timer 15, 2026-12-15): "YOU SLEPT. GO ON." stood with no control drawn, waiting for a click. */}
        <span data-go-on="" className="display" style={{ display: "inline-flex", alignItems: "center", padding: "6px 22px", borderRadius: "var(--radius)", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", fontSize: "var(--fs-lg)" }}>
          {RESTED_WORDS.go}
        </span>
      </UiButton>
    </>
  );
}

/**
 * What stands over the page now: a Rest the run went straight on from, off the run page, first, as it happened first;
 * then a scene the run plays as it comes to the next row, until gone through. Regression (T7 r10 p1, looker-rules 9,
 * 2026-12-15): he slept at 9B, Cell Nine's scene of row 10 played, and only then the Rest at row 9 said "You slept."
 */
export function overOf(m: Model): "scene" | "rested" | null {
  const scenes = m.scene < scenesNow(m).length;
  // The heal between acts comes after the act's closing (core days.ts `endDay`), so the seam's pictures are drawn first.
  // With no picture of it to play, it waits until the page has come to the act it leads to (`RestedOver`).
  // A bonus taken leaves its page standing, and says what it healed on its place there (`BonusDone`).
  // Over a page he is leaving it would go again by itself with the page. Regression (seen, 2026-12-23): GO ON stood over the
  // Rest room for the 0.3 s his sleep was told, and was gone before it could be pressed.
  const acts = m.rest?.by === "acts", stays = cameTo(m) || (acts && (m.seam ?? null) !== null);
  const said = route(m).view === "run" || (typeof m.rest?.by === "object" && m.obs?.screen.view === "reward");
  if (m.rest !== null && !said && stays && !(scenes && acts)) return "rested";
  return scenes ? "scene" : null;
}

/**
 * Whether the page under what stands over it is the one the step came to: the step plays on to there and waits behind it,
 * so the page he left is not seen again as it goes. Regression (played, 2026-12-23): Act 2's first fight began behind
 * Act 1's closing, its bell, its arrivals and its deal heard over the picture, and everybody stood there when it closed.
 */
const cameTo = (m: Model): boolean => pageObs(m) === m.obs;

/** The pages, dressed as `dress` says (dress.tsx), or plain with none. */
export function viewsOf(dress: Dress | null): Views<Shape> {
  // Every page has the pictures of the cards that may come next drawn (cards-next.ts), and of everybody he has met.
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => {
    useCardsNext(p.model);
    useTapePictures(p.model);
    return <V {...p} dress={dress} />;
  };
  // A page drawn by the form of the box: the phone's own on a phone (phone/views.tsx, the YARD kit's stage 2), the desk's elsewhere.
  const byForm = (Desk: (p: Dressed) => ReactNode, Phone: (p: Dressed) => ReactNode) => at((p) => (p.box.form === "phone" ? <Phone {...p} /> : <Desk {...p} />));
  // A page of what a fight paid or of a stop, over the place it is in (room-behind.tsx).
  const inPlace = (Desk: (p: Dressed) => ReactNode, Phone: (p: Dressed) => ReactNode) =>
    at((p) => (
      <>
        <RoomBehind model={p.model} dress={p.dress} box={p.box} />
        {p.box.form === "phone" ? <Phone {...p} /> : <Desk {...p} />}
      </>
    ));
  // One component for the scene's panel, made once, so a picture is not drawn again at every change of the page.
  const sceneView = at(SceneOver);
  const restedView = at(RestedOver);
  // One for the title and the new-run page on it, so his picture goes on from the one to the other.
  const cover = at(Cover);
  return {
    // The title as his video's cover, and the new-run page on it (cover.tsx).
    title: cover,
    newRun: cover,
    run: byForm(Run, PhoneRun),
    layer: layerOf,
    // The fight draws its own replay: it is told from the page after it by its cards and its ends (fight.tsx `endsNow`).
    fight: (p) => {
      useCardsNext(p.model);
      useTapePictures(p.model);
      return <Fight {...p} dress={dress} />;
    },
    reward: inPlace(Reward, PhoneReward),
    rest: inPlace(RestPage, PhoneRest),
    services: { fence: inPlace(Shop, PhoneShop), study: inPlace(Study, PhoneStudy) },
    ending: at(Ending),
    deals: DEALS_DRESS,
    // G2: past videos and the Site's book, opened from the cover (history.tsx).
    drawers: { [DRAWER.deck]: Deck, [DRAWER.map]: MapDrawer, [DRAWER.videos]: Videos, [DRAWER.book]: Book, [DRAWER.draw]: DrawDrawer, [DRAWER.discard]: DiscardDrawer },
    // The settings as his camera's own menu (camera-menu.tsx).
    settings: CameraMenu,
    route,
    // A Rest the run went straight on from, over any page but the run's; then a scene the run plays now, until the
    // player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1).
    over: (m) => {
      const what = overOf(m);
      const holds = cameTo(m) ? { holds: true as const } : {};
      return what === "scene" ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView, ...holds } : what === "rested" ? { name: "rested", view: restedView, ...holds } : null;
    },
    stage: stageScene,
    // The fight's keys (E presses), on the fight alone.
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}
