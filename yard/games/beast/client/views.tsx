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
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, CaseDef, DeckWork, EndingPanel, FenceView, Game, Observation } from "../../../packages/core/src/index.ts";
import { andList, relicsOffered, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, Legal, Rect, Route, Size, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { LOST_PART, rewardPart } from "./turns.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useFoePicture } from "../../../packages/shell/src/ui/Foe.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";
import { ASKS, WhyLost } from "../../../packages/shell/src/lookback/WhyLost.tsx";
import { useLostFight } from "../../../packages/shell/src/lookback/asking.ts";
import { AgainButton, OtherButton, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import type { Taken } from "../../../packages/shell/src/ui/CardList.tsx";
import { useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { wideDrawer } from "../../../packages/shell/src/ui/Drawer.tsx";
import { DealOffer, RUN_DEAL_H, RunDeal, useFreshDeal } from "../../../packages/shell/src/ui/Deals.tsx";
import { DEALS_DRESS, HandedContract, useContractH } from "./deals.tsx";
import { Card, Together } from "./pictured.tsx";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { PinnedRun } from "./ran.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { SCENE_IN_MS, SCENE_ROWS, SceneFoot, ScenePanel, SceneWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { ROW_LETTERS, useRowFits } from "../../../packages/shell/src/ui/row-fits.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TIP_OFFER, TIP_SPARE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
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
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { KEPT_WHY } from "../mechanics/cage/kept-words.ts";
import { PILE_TIPS, pileTip } from "../mechanics/cage/pile-words.ts";
import { cageLine } from "../mechanics/cage/words.ts";
import { byFlags, lastActOf, lastCaseOf, moreAhead } from "./behind.ts";
import { bossOf } from "../mechanics/cage/last-fight.ts";
import { namesOf } from "./cage.tsx";
import { sentencesOf, speakerName } from "./dress.tsx";
import { AfterTheDoorman } from "./after.tsx";
import { FilmPages } from "./film/pages.tsx";
import { pagesLookedAt } from "./story-starts.ts";
import { ENTER, LEAVE, inThere } from "../mechanics/cage/gate.ts";
import { CAGE } from "../mechanics/types.ts";
import { CHALK, HOLDS, PALETTE, useRead } from "./skin.tsx";
import { DEEP_CELLS_SEEN, floorOf } from "./skin/brush.ts";
import { Fight, Held, PRIZE_LINE, RESTED_CHIP, RestedNote, fightKeys, healedWords } from "./fight.tsx";
import { gameAt, ruthHeld, studyCount } from "./acts.ts";
import { LOUD_FS } from "./letters.ts";
import { DeckStep, useDeckSays } from "./bag.tsx";
import { listAsked } from "./card-now.ts";
import { PickPage } from "./pick-page.tsx";
import { VideoPick, videoHeading, videosAsked } from "./video-page.tsx";
import { Finder, Shade } from "./finder.tsx";
import { RunCorner, SoundAlone } from "./run-corner.tsx";
import { HEAD, SIGNS_H, corners, underCorners, underWords, wholePicture } from "./corners.ts";
import { gateAsked, gateBefore, gateStartOf } from "./gate.ts";
import { BLOCK_W, BehindItem, BlockCard, CellsItem, SitePlan, blockFit, layerOf, numberWord } from "./grid.tsx";
import { deskPlanGeometry, rowsOf, stripPlanGeometry } from "./plan-lies.ts";
import type { PlanGeometry } from "./plan-lies.ts";
import { AtTheEnd, placeOnLine } from "./how-he-comes.tsx";
import { PAYS } from "./beats.tsx";
import { run, useMoves } from "./door.tsx";
import { Book, Videos } from "./history.tsx";
import { useCardsNext } from "./cards-next.ts";
import { CardsCell, cameOf, givenIn, shutInOf } from "./offer.tsx";
import type { Tray } from "./trays.tsx";
import { Machine, machineInside } from "./machine.tsx";
import { Rewind, tapeNow, useTape, useTapePictures, woundBack } from "./rewind.tsx";
import { DIMMED, PlaceAlive, PlaceBehind, RestBehind, RoomBehind, placeOfStop, justPaid, stageScene, wonModel } from "./room-behind.tsx";
import { RestRoom } from "./rest-room.tsx";
import { sleepsNow, stopNow, useCardComes, useDeckNow, useMoney, walksTo } from "./stop-moves.ts";
import type { Stop } from "./stops.ts";
import type { Does, Dropped } from "./vending.tsx";
import { NEXT_BUTTON, NextMark, ON_PICTURE, STILL, STILL_ATTRS, STILL_BUTTON, StillBar, StillLook, besideHim } from "./end-screen.tsx";
import { Storeroom } from "./storeroom.tsx";
import { TraysIn, trayCards, traysOf, useLamps } from "./trays.tsx";
import { RaisedFace, raisedOf } from "./raised.tsx";
import { beforePictures, chapterAct, chapterHp, rowScenes, seamPictures } from "./seam.ts";
import { StripEnd } from "./black-bar.tsx";
import { ASPECT, DrawerList, LIST, ListFace } from "./list.tsx";
import { InHerHands, StudyCards, studyLay } from "./study.tsx";
import type { BeastObs, GlyphName, Model, Msg, Paid, Shape } from "./shape.tsx";
import { ART, CONTROL, DRAWER, HERO, VALUE, ZONE } from "./shape.tsx";
import { offeredFace } from "./in-deck.ts";
import { faceOf, fell, forThisFight, pileCards, presentedHand } from "./table.tsx";
import { worksOf } from "./trophy-lives.ts";
import { thingAttr } from "./wiki.tsx";
import { useSaid } from "./phone/words.tsx";
import { ENDING_BUTTON_PX, SAID_TAB, TAP, textW } from "./phone/rect.tsx";
import { PhoneBar, PhoneCardTabs, PhoneMapDrawer, PhonePileDrawer, PhonePinnedBlock, PhoneRest, PhoneReward, PhoneRun, PhoneShop, PhoneStudy, PhoneVideos, SaidTab, usedCards, PHONE_BLOCK, PHONE_CONTRACT } from "./phone/views.tsx";
import { GLASS, KEY_FACE, MAIN_FACE, MAIN_KEY } from "./keys.ts";

type Props = ViewProps<Shape>;
/** A page's props with its game's dress (null: plain), as `viewsOf` hands them. */
type Dressed = Props & { readonly dress: Dress | null };

/** The inset of a page's body in its window. */
const PAD = 16;
const GAP = 12;

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model): BeastObs | null => m.shown ?? m.obs;

/** The part of the picture a page of the run stands in, under its two top corners. */
const windowOf = (box: DesignBox): Rect => (box.form === "phone" ? { x: 0, y: PHONE.bar, w: box.size.w, h: box.size.h - PHONE.bar } : underCorners(box.size));

/** The part of it a scene, an ending or what a sleep gave stands in. */
const storyOf = (box: DesignBox): Rect => (box.form === "phone" ? windowOf(box) : underWords(box.size));

/** The room inside a page's window, its body's padding taken off. */
const inner = (r: Rect): { readonly w: number; readonly h: number } => ({ w: Math.max(0, r.w - 2 * PAD), h: Math.max(0, r.h - 2 * PAD) });

// ---- the bar ------------------------------------------------------------------------------------------------------------

/** How long after the first of its coins a won fight's pay is heard alone, ms: the act's music is back then (2026-12-23). */
const RINGS = 600;

/** Whether the bar's prize money still says what it was: what a won fight paid counts up from the first of its coins (asked for so, 2026-12-23). */
export function usePurseWaits(m: Model): boolean {
  const store = useStore();
  const paid = justPaid(m);
  const told = useMoves() && paid;
  const [waits, setWaits] = useState(told);
  useLayoutEffect(() => {
    setWaits(told);
    if (!paid) return;
    const rung = (): void => void store.send({ kind: "local", msg: { t: "counted" } });
    if (!told) return rung();
    return run(store.clock, (ms) => {
      // The page stands a moment after its sounds were asked for, as the sum's parts do.
      if (ms < PAYS.coins - PAYS_IN.lead) return true;
      setWaits(false);
      if (ms < PAYS.coins + RINGS) return true;
      rung();
      return false;
    });
  }, [store, told, paid]);
  return told && waits;
}

/**
 * The run bar on a page between fights, under the video's dress: health and prize money on its left, then trophies, the
 * deck, his cells (synthesis 12.3: the run line's "cells 9"), the hard rooms walked past, a forfeit owed, the plan.
 * Regression (the G2 verifier, 2026-12-17; LN294): the money stood on the bar's right, and the deck drawer, which opens
 * on the page's right, covered it at every size. The fight bar keeps it on its left too.
 */
function Bar(props: Dressed & { /** One of a won run's last pictures plays (`Ending`). */ readonly film?: boolean }) {
  const o = pageObs(props.model);
  if (o === null) return null;
  return (
    <>
      {/* On a phone, the phone's bar (phone/views.tsx): a finger's height, folded to the row. */}
      {props.box.form === "phone" ? <PhoneBar {...props} /> : <WideBar {...props} o={o} />}
      {o.screen.view === "over" && <LastCorner {...props} />}
    </>
  );
}

/**
 * The corner's signs on a run's last page, where the shell lays none (its app/corner.ts `hasCorner`). Regression
 * (gfx/input/rules-reach.touch.spec.ts, 2026-12-24): no way led from there to the rules or the settings, for the shell's
 * own key to the rules stands down where a run bar is.
 */
function LastCorner(props: Dressed) {
  return (
    <div data-region="corner" style={{ position: "absolute", top: 0, right: 0, zIndex: "var(--z-live)" }}>
      <RunCorner box={props.box} model={props.model} send={props.send} />
    </div>
  );
}

function WideBar(props: Dressed & { readonly o: NonNullable<ReturnType<typeof pageObs>>; readonly film?: boolean }) {
  const { o } = props;
  const waits = usePurseWaits(props.model);
  const gold = useMoney(props.model) ?? o.run.gold;
  const deck = useDeckSays(useDeckNow(props.model, o), stopNow(props.model) !== null);
  const hp = chapterHp(props.model, props.model.view?.hp ?? o.run.hp);
  const block = o.block ?? [];
  return (
    <Finder
      o={o}
      dress={props.dress}
      act={chapterAct(props.model)}
      size={props.box.size}
      live={false}
      film={props.film === true}
      plate={{ figure: HERO, hp, maxHp: o.run.maxHp, block: 0, owner: "hero", statuses: [], intent: null }}
      money={{ gold, tip: { title: `${o.run.gold} prize money`, line: PRIZE_LINE }, waits }}
      deck={{ ...deck, open: () => props.send({ kind: "drawer", open: "deck" }) }}
      held={<Held o={o} works={worksOf(props.model.told, null)} />}
      listed={props.model.removing === true}
      counts={
        <>
          <CellsItem block={block} valueOf={o.screen.view === "board" ? VALUE.cells : undefined} />
          <BehindItem o={o} />
          <OwedItem o={o} />
        </>
      }
    />
  );
}

/**
 * A forfeit owed (a dare lost as a room cleared): its health in the bar between fights, with when it lands behind a hover.
 * Regression (the looker-screen, T7 r1 p1, 2026-12-11): a forfeit of 7 was owed across the reward, a scene and the Lockers
 * with nothing on any page, and landed at the next fight's start unannounced.
 */
export function OwedItem(props: { readonly o: BeastObs }) {
  const owed = owedNow(props.o);
  if (owed === null) return null;
  return <BarItem glyph="forfeit" n={owed.n} valueOf={undefined} label={`Forfeit owed: ${owed.n} health`} tip={{ title: `Forfeit owed: ${owed.n} health`, line: owed.line }} />;
}

/**
 * The forfeits owed, as the dare's rules will land them at the next fight's first turn: each whole, for the Stunt Mat has
 * halved it as its dare was taken (till 2026-12-25 the bar said it takes the first, and showed none of it), and with no
 * fight to come nothing is owed. Regression (T7 r5, 2026-12-12): the won ending's bar still showed 7 owed.
 */
export function owedNow(o: BeastObs): { readonly n: number; readonly line: string } | null {
  const owed = o.owed ?? [];
  if (owed.length === 0 || !moreAhead(gameAt(o), o)) return null;
  const n = owed.reduce((a, b) => a + b, 0);
  return { n, line: `${owed.length === 1 ? "A dare was" : "Dares were"} lost as the room ended. You take ${n} as your next fight starts, less the Block you start it with.` };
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
  const win = windowOf(props.box);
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
 * offers, which its leave names. `main`: nothing else on the page goes on, so this has the white face (keys.ts). They glide when a new window size moves them by a step (the shell's `data-glide`,
 * ui/glide.ts). Regression (the resize sweep, T7 r10, 2026-12-14): dragging the window across the width where the Shop's
 * deck row took one card more or fewer moved LEAVE 141 to 169 px in one frame.
 */
export function Plain(props: { readonly legal: readonly Legal<Shape>[]; readonly back?: boolean; readonly offered?: number; readonly finish?: ReturnType<typeof finishWords>; readonly next?: CSSProperties; readonly main?: boolean }) {
  if (props.legal.length === 0) return null;
  const many = (props.offered ?? 0) > 1;
  return (
    <div className="row" data-glide="" style={{ justifyContent: "center", gap: 10, flex: "none" }}>
      {props.legal.map((l) => (
        <PlainButton key={l.key} l={l} back={props.back === true && l.action.t === "finishStudy"} many={many} finish={l.action.t === "finishStudy" ? (props.finish ?? null) : null} {...(props.next === undefined ? {} : { next: props.next })} main={props.main === true} />
      ))}
    </div>
  );
}

/** What leaving a trophy offer says behind its hover (G2: a boss's trophies). */
export const leaveTip = (many: boolean): { readonly title: string; readonly line: string } => ({ title: many ? "Leave them" : "Leave it", line: "" });

/** One of them. `next`: how it looks over a won fight's picture, where it has the arrow and the bar of every video's way on (end-screen.tsx). */
export function PlainButton(props: { readonly l: Legal<Shape>; readonly back: boolean; readonly many: boolean; readonly finish: ReturnType<typeof finishWords>; readonly next?: CSSProperties; readonly main?: boolean }) {
  const l = props.l;
  const leave = useTip(leaveTip(props.many));
  const rest = useTip(props.finish?.tip ?? { title: "", line: "" });
  const tip = l.action.t === "leaveRelic" ? leave : props.finish !== null ? rest : undefined;
  return (
    <ActionButton actionKey={l.key} moveOn={props.back ? undefined : MOVE_ON[l.action.t]} {...(props.main === true ? { attrs: MAIN_KEY } : {})} {...(tip === undefined ? {} : { tip })} {...(props.next === undefined ? {} : { style: props.next })}>
      <span data-action-label={l.key}>{props.back ? "BACK" : (props.finish?.label ?? nameOf(l.key, props.many))}</span>
      {props.next !== undefined && <NextMark size={20} />}
    </ActionButton>
  );
}

/** Whether a reward has nothing left to take, so that its SKIP is what carries the game on. */
export const skipIsAll = (parts: ReturnType<typeof rewardParts>): boolean => parts.cards.length + parts.trophies.length + parts.bonus.length === 0;

/** The legal actions not among `drawn`, in their order. */
const leftOver = (legal: readonly Legal<Shape>[], drawn: readonly (ActionKey | null)[]): Legal<Shape>[] => legal.filter((l) => !drawn.includes(l.key));

/** The key of the legal action `is` picks, or null when none is legal now. */
function keyOf(legal: readonly Legal<Shape>[], is: (a: Legal<Shape>["action"]) => boolean): ActionKey | null {
  return legal.find((l) => is(l.action))?.key ?? null;
}

const HAND_W = 120;

/**
 * A card offered, the button that takes it. One that cannot be taken now (sold, or more than the prize money he has) is
 * drawn faded, with why behind a hover on it: a disabled button takes no hover in some browsers. Regression (the
 * first-timer, T7 r1 p1, 2026-12-11): with 22 prize money a 30 card looked like the 10 one, and a click on it did nothing
 * and said nothing. G2: its raised face opens over it (raised.tsx), by the uid its drawing goes by.
 */
function CardButton(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation | null; readonly k: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly reason?: string; readonly under?: ReactNode; /** It stands as a still on a won fight's end screen (end-screen.tsx). */ readonly still?: boolean }) {
  const face = offeredFace(props.card, props.uid, props.o);
  // A card won names itself once: the engine's name for the take said "Take Take Cover" (the looker-rules, T7 r5,
  // 2026-12-12). A card for sale keeps the engine's "Buy ..., for ...".
  const tip = useSaid(TAKE_TIP(face));
  // One that cannot be taken says why and what it does on the button itself: the shell opens the innermost tooltip under
  // the pointer, and a disabled button's own is its reason alone. Regression (the looker-rules and the first-timer, T7 r6,
  // 2026-12-12): a thing he could not afford said only "Not enough prize money." and never what it does.
  const notNowTip = useTip({ title: titleOf(face), line: `${props.reason ?? ""} ${face.text}`.trim() });
  const button = (
    <ActionButton actionKey={props.k} reason={props.reason} {...(props.zone === ZONE.reward ? { tip } : props.k === null && props.reason !== undefined ? { tip: notNowTip } : {})} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, ...(props.still === true ? STILL_BUTTON : {}), ...(props.k === null ? { opacity: 0.5, filter: "grayscale(0.5)" } : {}) }} {...(props.still === true ? { attrs: { ...STILL_ATTRS, ...TIP_OFFER } } : {})}>
      <RaisedFace card={props.card} uid={props.uid} o={props.o} w={props.w} h={props.h}>
        <Card face={face} w={props.w} h={props.h} zone={props.zone} tips={props.w >= HAND_W} />
      </RaisedFace>
      {props.still === true && <StillBar h={STILL.bar} />}
      {props.under}
    </ActionButton>
  );
  return props.k === null && props.reason !== undefined ? <NotNow title={titleOf(face)} why={props.reason}>{button}</NotNow> : button;
}

/** A card won's tooltip: its name, what it does, and that a click takes it into the deck. */
const TAKE_TIP = (f: Pick<CardFace, "title" | "text" | "upgraded">): { readonly title: string; readonly line: string } => ({ title: titleOf(f), line: `${f.text} Click to add it to your deck.` });

/** On a card in a drawer that a thing has made something else of for this fight (2026-12-22): its hover says what. */
export function ThisFight(props: { readonly tag: string; readonly style?: CSSProperties }) {
  const px = useRead()(11);
  return <span data-this-fight={props.tag} aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", height: Math.round(px + 5), padding: "0 5px", borderRadius: 3, border: "1.5px solid var(--ink)", background: PALETTE.lemon, color: PALETTE.ink, fontSize: px, lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", zIndex: 3, ...props.style }}>{props.tag}</span>;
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
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "max(18px, 1em)" }}>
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
 * How many of `n` cards a row of at most `most` lays, the rows as even as they can be: no card left alone under a full
 * row (G2 r1 p1, the looker-screen: Lean In Hard alone under twelve at the Shop, 1280 by 800).
 */
const evenRow = (n: number, most: number): number => (n <= 0 ? 0 : Math.ceil(n / Math.ceil(n / Math.max(1, most))));

/** Cards laid in rows of a fixed count, each the control `k` gives it. */
function CardRows(props: { readonly cards: readonly Offered[]; readonly o: Observation | null; readonly zone: string; readonly size: { readonly w: number; readonly h: number; readonly perRow: number }; readonly still?: boolean }) {
  const { w, h, perRow } = props.size, { still } = props;
  return (
    <Together cards={props.cards.map((c) => offeredFace(c.card, c.uid, props.o))}>
      <div className="row" data-zone={props.zone} data-glide="" style={still === true ? { gap: STILL.gap, flex: "none" } : { justifyContent: "center", gap: 8, width: evenRow(props.cards.length, perRow) * (w + 8) - 8, flex: "none" }}>
        {props.cards.map((c) => (
          <CardButton key={c.uid} card={c.card} uid={c.uid} o={props.o} k={c.k} zone={props.zone} w={w} h={h} {...(still === true ? { still } : {})} />
        ))}
      </div>
    </Together>
  );
}

// ---- the run on the plan ------------------------------------------------------------------------------------------------

/** The plan of the floor (grid.tsx `SitePlan`) as `geometry` lays its rows; `open`, its rooms open now are the page's controls. */
function Plan(props: { readonly model: Model; readonly geometry: (rows: number) => PlanGeometry; readonly open: boolean; readonly over?: ReactNode }) {
  const layer = layerOf(props.model);
  if (layer.map === undefined) return null;
  const o = pageObs(props.model);
  const open = props.open ? Object.fromEntries(layer.open.map((x) => [x.place.id, x.key] as const)) : {};
  return <SitePlan over={props.over} map={layer.map} open={open} geometry={props.geometry(rowsOf(layer.map))} act={o?.run.act ?? 1} fighting={o?.screen.view === "encounter"} choosing={choiceParts(props.model).things.length > 0} walks={walksTo(props.model)} />;
}

/** What stays free at each end of the plan on the run's page. */
const PLAN_SIDE = 56;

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
const studyLabel = (n: number): string => `Make ${cardsWord(n)} better`;

/** What a page says, on the Rest room's choice and on his own reading's picture. */
const studyTip = (n: number): { readonly title: string; readonly line: string } => ({ title: studyLabel(n), line: `Pick ${cardsWord(n)} of your deck${n === 1 ? "" : ", one at a time"}.` });

/** The field a Rest's heal is drawn under, as the client template's run layer and the facts name it. */
export const REST_HEAL = "rest-heal";

/** Where the plan hangs: the floor's corridor, as its fights and its other stops have it. A picture only: it takes no pointer and says nothing. */
export function Wall(props: { readonly model: Model; readonly w: number; readonly h: number; /** Where the page it is behind stands in the picture: the wall goes to the edges. */ readonly over: { readonly x: number; readonly y: number } }) {
  return (
    <div aria-hidden="true" data-region="wall" style={{ position: "absolute", left: -props.over.x, top: -props.over.y, width: props.w, height: props.h, zIndex: -1, overflow: "hidden", pointerEvents: "none" }}>
      <PlaceBehind place={placeOfStop(props.model)} w={props.w} h={props.h} />
      <div style={{ position: "absolute", inset: 0, ...DIMMED }} />
      <PlaceAlive place={placeOfStop(props.model)} w={props.w} h={props.h} />
    </div>
  );
}

/**
 * The run between fights: the plan pinned on the Site's wall, each room he can go to next its control; and what a Rest
 * just taken healed, in the plan's empty corner (grid.tsx `SitePlan` `over`), which never moves for it.
 */
function Run(props: Dressed) {
  const rest = props.model.rest;
  const heal = rest?.heal ?? null;
  const choice = choiceParts(props.model);
  return (
    <Page {...props} region={rest?.by === "rest" ? "rest" : "run"} style={{ isolation: "isolate" }}>
      {(room) => {
        const over = (heal !== null || choice.plain.length > 0) && (
          <>
            <RestedNote heal={rest} glyph={36} style={{ flexDirection: "column", gap: 4, padding: "8px 10px", fontSize: 34, lineHeight: 1 }} />
            <Plain legal={choice.plain} />
          </>
        );
        return (
          <>
            <Wall model={props.model} w={props.box.size.w} h={props.box.size.h} over={underCorners(props.box.size)} />
            <Plan model={props.model} geometry={(rows) => deskPlanGeometry(rows, room, { side: PLAN_SIDE })} open over={over || null} />
            <AtTheEnd model={props.model} at={() => placeOnLine(props.box.size)} />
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
      {(room, o) => <RestRoom {...restOf(props.model, o)} now={props.model.obs} w={room.w} h={room.h} form="desk" radius={props.dress?.frame.radius ?? 0} />}
    </Page>
  );
}

/** The page before an act of a run with videos (video-page.tsx), until one is picked. */
function VideosPage(props: Dressed) {
  return (
    <Page {...props} region="run" style={{ isolation: "isolate", gap: 28 }}>
      {(room, o) => (
        <>
          <Wall model={props.model} w={props.box.size.w} h={props.box.size.h} over={underCorners(props.box.size)} />
          <Heading glyph="videos" words={videoHeading(o.run.act)} />
          <VideoPick offers={videosAsked(props.model)} o={o} w={room.w} h={room.h} />
        </>
      )}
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
const BONUS_PLATE: CSSProperties = { lineHeight: "normal", display: "flex", alignItems: "center", gap: 10, padding: "6px 14px 6px 8px", minHeight: 0, maxWidth: 520, ...HOLDS, whiteSpace: "normal", textAlign: "left", borderWidth: "var(--stroke-hair)", boxSizing: "border-box" };

/** The prize money a bonus asks for, of its price in words ("this room's 20 prize money"). */
export const bonusAsks = (b: Pick<BonusOffered, "price">): number => Number(/\d+/.exec(b.price)?.[0] ?? 0);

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

/** The room at a bonus's end for its price, and for the button that it becomes. */
const BONUS_TAG = 124;

/**
 * A room's bonus on its reward page (ask A1-optional-steps, built by A4 r1's fixer, 2026-12-19): the crowd's thumbs-up,
 * its name, what it pays, and its price. A press takes it up, and its price becomes the button that gives the prize money,
 * in the price's own place (as asked, 2026-12-24: what costs something is done by that button alone). Taking it ends no
 * choice: the card or the trophy above is still to pick. Regression: with no drawing of its own, the offer stood as a plain
 * button reading "MECH".
 */
function BonusOffer(props: { readonly b: BonusOffered; readonly taken: Taken }) {
  const { b, taken } = props, at = `bonus:${b.name}`, up = taken.up === at, asks = bonusAsks(b);
  const tip = useTip(bonusTip(b));
  const end: CSSProperties = { position: "absolute", right: 8, top: 0, bottom: 0, width: BONUS_TAG, display: "flex", alignItems: "center", justifyContent: "center" };
  return (
    <span {...(b.k === null ? {} : taken.on(at))} style={{ position: "relative", display: "inline-flex", maxWidth: "100%", ...(up ? { outline: `3px solid ${PALETTE.pink}`, outlineOffset: 2 } : {}) }}>
      <ActionButton goods actionKey={b.k} tip={tip} attrs={thingAttr("t:bonus")} label={`${b.name}. ${bonusTip(b).line}`} style={{ ...BONUS_PLATE, paddingRight: BONUS_TAG + 16 }}>
        <BonusWords name={b.name} says={b.gives ?? ""} />
        {!up && <span data-bonus-price="" style={end}><Price n={asks} /></span>}
      </ActionButton>
      {up && (
        <span style={end}>
          <ActionButton pays actionKey={b.k} control="give" tip={null} style={{ ...MAIN_FACE, display: "inline-flex", alignItems: "center", gap: 6, minHeight: 0, minWidth: 0, height: 40, padding: "0 12px", whiteSpace: "nowrap" }}>
            <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>GIVE <Price n={asks} /></span>
          </ActionButton>
        </span>
      )}
    </span>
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

/** A page's heading: its mark and its words, how far he is with what they say, and what pointing at it tells. */
export type PageHead = { readonly glyph: GlyphName; readonly words: string; readonly gone?: string; readonly tip?: TipWords };
export function useHeadTip(words: TipWords | undefined): Partial<ReturnType<typeof useSaid>> {
  const tip = useSaid(words ?? { title: "", line: "" });
  return words === undefined ? {} : tip;
}
export const HeadGone = (props: { readonly gone: string | undefined }) => (props.gone === undefined ? null : <span data-gone={props.gone} style={{ fontSize: "0.75em", opacity: 0.8 }}>{props.gone}</span>);

/**
 * A page between fights' heading: what the page is, in a few plain words, by its kind's mark. Regression (the
 * first-timer, T7 r2, 2026-12-11): the reward pages had no heading, and the Lockers' trophy, with no name, read as a
 * bonus for the fight before it.
 */
export function Heading(props: PageHead) {
  const tip = useHeadTip(props.tip);
  return (
    <h2 data-heading="" {...tip} className="display" style={{ margin: 0, flex: "none", display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--fs-xl)", fontWeight: "normal" }}>
      <Glyph name={props.glyph} size={30} />
      <span>{props.words}</span>
      <HeadGone gone={props.gone} />
    </h2>
  );
}

/** A page as the engine sees it, or a test's with no word of the fight before it. */
type Won = Observation & Partial<Pick<BeastObs, "wonLast" | "bosses" | "video">>;

/**
 * Whether the trophies offered are those of the gold plaque of the act's video (mechanics/cage/videos.ts `closeVideo`): the act's boss is beaten,
 * and its own come as `bossRelic`. In the last act a plaque pays after any fight, and nothing here tells its trophies from that fight's own.
 * Regression (a player, 2026-12-28): the sign over them said "HIGH SECURITY", and nothing that the video had earned them.
 */
const ofGoldPlaque = (o: Won): boolean =>
  o.video !== undefined && o.wonLast != null && o.screen.view === "reward" && o.screen.choice.choice === "eliteRelic" && (gameAt(o).content.cases as Readonly<Record<string, CaseDef | undefined>>)[o.wonLast]?.tier === "boss";

/** A reward page's heading by what it offers: a card, a fight's trophy, a boss's, or the Lockers' trophy (no fight's). */
export function rewardHeading(o: Won | null): { readonly glyph: GlyphName; readonly words: string } | null {
  if (o === null || o.screen.view !== "reward") return null;
  // The run's own first choice (LN125, content `firstChoice`): the game's words for it, never a fight's reward's or the
  // Lockers'. A trophy's words name the page to what reads it; the lockers' sign is all it shows (`lockerSign`).
  const opening = wordsOf(gameAt(o)).opening;
  if (o.screen.opening === true && opening !== undefined) return { glyph: "trophy", words: opening };
  const c = o.screen.choice.choice;
  // Regression (a first-time player, One Wish, 2026-12-22): its bonus paid a second card, and he read the page as the bonus
  // not paid.
  if (o.screen.choice.choice === "card") return { glyph: "deck", words: (o.screen.choice.picks ?? 1) > 1 ? `Pick ${o.screen.choice.picks} cards` : "Pick a card" };
  // One trophy offered is taken or left, not picked (the looker-rules, T7 r4, 2026-12-12: "pick a trophy" over one).
  const one = o.screen.choice.options.length === 1;
  const pick = one ? "a trophy" : "pick a trophy";
  if (ofGoldPlaque(o)) return { glyph: "videos", words: `Your video's gold plaque: ${pick}` };
  if (c === "prizeRelic") return { glyph: "stores", words: `The Lockers: ${pick}` };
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
  if (o.screen.choice.choice === "prizeRelic") return "THE LOCKERS";
  if (ofGoldPlaque(o)) return "VIDEO: GOLD PLAQUE";
  const room = o.screen.choice.choice === "bossRelic" ? bossRoom(o) : null;
  // A boss's own are under his name alone, as asked (2026-12-24): THE GREY MAN, SCP-939.
  return room === null ? "HIGH SECURITY" : room.toUpperCase();
}

/**
 * The boss just beaten, by its own name: the fight the reward follows (`wonLast`), else the act's last one. A fight's name
 * is its story's title. Regression (all of them beaten, 2026-12-24): the sign over a boss's lockers had the room's name,
 * right for the Grey Man and O5 alone: "QUIET, PLEASE'S ROOM" for SCP-939's.
 */
function bossRoom(o: Won): string | null {
  const g = gameAt(o);
  const won = o.wonLast == null ? undefined : (g.content.cases as Readonly<Record<string, CaseDef | undefined>>)[o.wonLast];
  return bossOf(g, won ?? lastCaseOf(g, o))?.name ?? null;
}

/** A tier that pays on top of the cells, in a sentence (the map's word for the Hard room's kind). */
const TIER_SAID = { elite: "Hard fight", boss: "boss" } as const;

/** All a won fight brought: what its purse gained from the fight's start. */
export const paidAll = (p: Paid): number => p.pay + (p.tier?.n ?? 0) + (p.extra ?? []).reduce((n, x) => n + x.n, 0);

/** One part of what a won fight brought past its cells: what paid it, in a sentence and as its mark, and its number's place on the page. */
export type PaidPart = { readonly said: string; readonly glyph: GlyphName; readonly n: number; readonly field: string; readonly attrs: Readonly<Record<string, string>> };

/**
 * Every part past the cells, in the order it came: the dares won at the door, what paid as the fight closed (a trophy, the
 * room's bonus), what a Hard fight or a boss pays, and last what he gave back on this page for the room's bonus.
 */
export function paidParts(p: Paid): readonly PaidPart[] {
  const extra = (p.extra ?? []).map((x, i): PaidPart => ({ said: x.name, glyph: x.glyph, n: x.n, field: VALUE.paidExtra(i), attrs: { "data-paid-extra": x.name } }));
  const t = p.tier;
  const tier: readonly PaidPart[] = t === undefined ? [] : [{ said: `the ${TIER_SAID[t.of]}`, glyph: t.of === "elite" ? "hard" : "boss", n: t.n, field: VALUE.paidTier, attrs: { "data-paid-tier": t.of } }];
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
 * The pay's sentence behind its hover: what a cell pays (as words.ts `cageLine` says it), the fullest here as the
 * example (the row draws what each paid), and the tier's pay:
 * its range, and what this fight drew of it (LN540).
 */
export function paidLine(p: Paid): string {
  if (p.rungs === true) return cageLine("paidRungs", p.pay)!;
  const fullest = [...p.cells].sort((a, b) => paidIn(b) - paidIn(a) || b.pays - a.pays)[0];
  const each = fullest === undefined ? "" : `: a cell of ${paidIn(fullest)} pays ${fullest.pays}`;
  const unpaid = p.cells.some((c) => paidIn(c) < c.heads) ? " Whoever came for the pizza is not counted." : "";
  const t = p.tier;
  const tier = t === undefined ? "" : t.lo === t.hi ? ` A ${TIER_SAID[t.of]} pays ${t.n} more.` : ` A ${TIER_SAID[t.of]} pays ${t.lo} to ${t.hi} more, and this one paid ${t.n}.`;
  return `A cell pays the square of how many are in it${each}.${unpaid}${tier}`;
}
/** How many in a cell are paid for: all, but for those a card of his let in (FREE PIZZA!, 2026-12-24). */
export const paidIn = (c: Paid["cells"][number]): number => c.paid ?? c.heads;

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
            {paidIn(c)}×{paidIn(c)}
            {c.pays > paidIn(c) ** 2 ? "×2" : ""}
          </span>
        </span>
      ))}
      {parts.map((x, i) => (
        <span key={`p${i}`} {...x.attrs} style={{ display: "inline-flex", alignItems: "center", gap: 6, ...comes(PAYS.till + between * (i + 1)) }}>
          <span style={{ marginRight: 6 }}>{x.n < 0 ? "−" : "+"}</span>
          <Glyph name={x.glyph} size={22} />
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
export function WonHeal(props: { readonly heal: number; readonly hp: number; readonly most: number; /** It is just won, and is told so. */ readonly told: boolean }) {
  const words = healedWords("other");
  const tip = useTip({ title: words.note, line: words.noteLine(props.heal) }, { focusable: false });
  const moves = useMoves() && props.told;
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
  const taken = bonusTaken(props.model), taking = useTaken(props.model.obs);
  // Whether a card is pointed at: the deck's own number says what it comes to with it.
  const [over, setOver] = useState(false);
  const healed = props.model.won?.healed ?? 0;
  const win = windowOf(props.box);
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
          <div {...{ [TIP_SPARE]: "" }} style={{ flex: "none", display: "flex", alignItems: "center", justifyContent: aside ? "flex-end" : "center", flexWrap: "wrap", gap: 12, maxWidth: aside ? across - cellW - GAP : "100%" }}>
            {more !== null && <span style={{ ...ON_PICTURE, padding: "6px 16px" }}><Heading glyph={more.glyph} words={more.words} /></span>}
            {o.paid !== undefined && <span style={{ ...ON_PICTURE, padding: "8px 18px" }}><CellsPaid paid={o.paid} told={justPaid(props.model)} /></span>}
            {healed > 0 && <WonHeal heal={healed} hp={o.run.hp} most={o.run.maxHp} told={props.model.shell.back !== true} />}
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
                // What he healed stands under the sum, and the two are higher than the cells: they go up from the cells' foot. Regression (a player,
                // 2026-12-28): the row grew by it, the page came down by it, and SKIP lay on the bonus he had taken.
                <div {...{ [TIP_SPARE]: "" }} style={{ flex: "none", width: across, height: cellH, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
                  <CardsCell shut={shut} came={cameOf(o)} of={givenIn(o!, parts.cards.length)} w={cellW} h={cellH} />
                  {aside && pay}
                </div>
              )}
              {/* Regression (a player, 2026-12-28): with the pointer in the gap between two cards the deck's number went up, and no card rose. */}
              <div onPointerOver={(e) => setOver((e.target as Element).closest("button") !== null)} onPointerLeave={() => setOver(false)} onFocus={() => setOver(true)} onBlur={() => setOver(false)} style={{ display: "contents" }}>
                <CardRows zone={ZONE.reward} o={o} cards={parts.cards} size={size} still />
              </div>
            </div>
          )}
          {(parts.bonus.length > 0 || taken !== null) && (
            <div data-region="bonus" className="row" style={{ ...ON_PICTURE, justifyContent: "center", gap: 10, flex: "none" }}>
              {taken !== null && <BonusDone b={taken} />}
              {parts.bonus.map((b) => (
                <BonusOffer key={b.k ?? b.name} b={b} taken={taking} />
              ))}
            </div>
          )}
          <div style={{ position: "absolute", right: PAD, bottom: PAD }}>
            <Plain legal={parts.plain} offered={parts.trophies.length} next={NEXT_BUTTON} main={skipIsAll(parts)} />
          </div>
          {over && parts.cards.length > 0 && <DeckStep by={1} />}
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
 * What the price of a card only the Shop sells says when pointed at (LN538, 2026-12-19). Exact wording asked for, 2026-12-23:
 * "Only in the machine"; it stood written beside the price until 2026-12-24, and goes behind the pointer, as asked.
 */
export const OWN_SHELF = { title: "Only in the machine", line: "Cards no fight gives you. Any deck can use them." } as const;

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

/**
 * The shop's page stands from its top, so a part that goes below (the take-out row once a card is out) moves nothing
 * above it. Regression (the looker-screen, T7 r4, 2026-12-12): with the take-out row gone, the shelf was centred again
 * and dropped about 180 px at 1024, away from where the player was buying.
 */
const SHOP_BODY: CSSProperties = { justifyContent: "flex-start" };

function Shop(props: Dressed) {
  const { parts, stop } = useShopParts(props.model);
  const lamps = useLamps(parts.trays);
  // The card taken out, by name, for the take-out's place once it is done (the page keeps no word of which: the engine's
  // shop says only that its removal is used).
  const [gone, setGone] = useState<Gone | null>(null);
  // The tray under the pointer, for what the deck comes to with its cards.
  const [over, setOver] = useState<string | null>(null);
  // A press on a tray takes it up, and only its BUY buys it (2026-12-23; 2026-12-24).
  const taken = useTaken(props.model.obs);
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
        const more = parts.trays.filter((t) => t.id === (taken.up ?? over) && !t.sold).reduce((k, t) => k + trayCards(t), 0);
        return (
          <>
            {more > 0 && !opened && <DeckStep by={more} />}
            <div className="col" inert={opened} aria-hidden={opened ? true : undefined} style={{ alignItems: "center", gap: GAP, flex: "none", width: "100%" }}>
              <Machine
                w={w}
                h={h}
                n={n}
                lamps={lamps}
                shut={offer === "used"}
                does={machineDoes(stop, parts.trays, gone?.card ?? null)}
                chute={<TakeOutOffer offer={offer} n={o.screen.removalPrice} gold={o.run.gold} gone={gone?.name ?? null} w={inside.chute.w} h={inside.chute.h} send={props.send} />}
              >
                <TraysIn trays={parts.trays} lamps={lamps} o={o} window={inside.window} hatches={inside.hatches} onOver={setOver} taken={taken} />
              </Machine>
              <div className="row" style={{ gap: 24, height: FOOT_H, alignItems: "center", justifyContent: "center", flex: "none" }}>
                <Heading glyph="shop" words={SHOP_HEADING} />
                <Plain legal={parts.plain} main />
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
  // Regression (a reader, 2026-12-25): that it takes one was said once the first was gone.
  return { title, line: "It takes one card a visit, for good. Pick it from your deck, or go back." };
}

/** The message the take-out offer sends, and its Back's (LN539). */
export const OPEN_TAKE_OUT: Msg = { t: "removing", open: true };
const SHUT_TAKE_OUT: Msg = { t: "removing", open: false };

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
      <Glyph name="gone" size={Math.round(Math.min(40, props.h * 0.28))} />
      {used && (
        <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15 }}>
          {takenOutWords(props.gone)}
        </span>
      )}
      {!used && <Price n={n} />}
    </span>
  );
  const button = (
    <UiButton control={TAKE_OUT.open} label={`Take a card out, for ${n}`} tip={tip} disabled={offer !== "open"} attrs={whyNot(offer === "short" ? shortOf(n, props.gold) : null)} onClick={() => props.send({ kind: "local", msg: OPEN_TAKE_OUT })} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS, display: "block", opacity: 1 }}>
      {box}
    </UiButton>
  );
  return offer === "open" ? button : <NotNow title={words.title} why={words.line}><span data-no-sale="" style={{ display: "contents" }}>{button}</span></NotNow>;
}

/** The shell's veil in the dark of the pages between fights, and not in the window's own ground. */
const IN_THE_DARK = { position: "absolute", inset: 0, zIndex: 3, overflow: "hidden", "--back": "#050b14" } as CSSProperties;

/**
 * His deck opened over the Shop for its take-out, on the desk and on a phone (LN539, 2026-12-19): the shell's `TakeOut`,
 * a card picked and then taken out by one button, Back, Escape or a press outside with no prize money spent. The deck
 * is a list (list.tsx): each card's words whole in it, equal ones once, and the one pointed at large beside it.
 * Round 1's drag of a card onto the button is gone with the page it was on: no button stands before a card is picked, and
 * a drag over the deck scrolls it on a phone.
 */
export function TakeOutDeck(props: { readonly o: Observation; readonly parts: Pick<ReturnType<typeof shopParts>, "remove" | "removal">; readonly top: number; readonly radius?: number; readonly send: Props["send"]; readonly onTaken: (gone: Gone) => void }) {
  const { o, parts } = props;
  const g = gameAt(o);
  const anyOut = parts.remove.some((c) => c.k !== null);
  const cards = parts.remove.map((c) => ({ uid: c.uid, face: faceOf(c.card, c.uid, o), key: c.k, why: keptWhy(c.card, c.k, anyOut, g), copy: `${c.card.card} ${c.card.tier}` }));
  return (
    // The machine stands in the dark behind it, in the page's own window.
    <div style={{ ...IN_THE_DARK, borderRadius: props.radius ?? 0 }}>
      <Together cards={cards.map((c) => c.face)}>
        <TakeOut
          cards={cards}
          words={{ ...TAKE_OUT_WORDS, gone: "" }}
          price={<Price n={parts.removal ?? 0} />}
          zone="remove"
          top={props.top}
          onBack={() => props.send({ kind: "local", msg: SHUT_TAKE_OUT })}
          onTaken={(uid) => {
            const { face } = cards.find((c) => c.uid === uid)!, at = document.querySelector("[data-take-out-large]")?.getBoundingClientRect() ?? null, [w, h] = [200, 279];
            props.onTaken({ name: titleOf(face), card: { w, h, from: at, face: <Card face={face} among={[face]} w={w} h={h} zone="chute" /> } });
          }}
          holds
          list={{ sizes: LIST, tabLeast: SAID_TAB.least, tab: (c, at) => <SaidTab face={c.face} n={at.n} selected={at.selected} /> }}
          draw={({ face }, at) => (at.large ? <><DeckStep by={-1} /><Card face={face} among={[face]} w={at.w} h={at.h} zone={at.zone} tips read /></> : <ListFace face={face} n={at.n ?? 1} at={at} zone={at.zone} selected={at.selected} />)}
        />
      </Together>
    </div>
  );
}

/** What the take-out says over his opened deck: what to do. What taking the card picked makes of his deck is the deck's own count (`DeckStep`). */
const TAKE_OUT_WORDS = {
  ask: "Pick the card to take out.",
  take: "Take it out",
  // Why some of it is grey each of those says for itself, pressed or pointed at (`keptWhy`; LN169 (1), LN185 (2)): "Greyed
  // cards stay in." stood here too until 2026-12-23, a sentence for what is seen.
} as const;

/** Why the last of a kept card stays (mechanics/cage/kept-words.ts), by the card. */
const WHY_KEPT: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(KEPT_WHY).map(([k, why]) => [kindId(k as KindKey), why]));

/**
 * Why a card of his deck cannot go while others can (core run/fence.ts `removable`; LN169 (1), LN185 (2)): the last of a
 * kept card, or his last card aimed at a thing. Null for a card that can, and for every card while none can (the take-out
 * not affordable).
 */
export function keptWhy(card: Pick<CardFaceView, "card">, k: ActionKey | null, anyOut: boolean, g: Game = game): string | null {
  if (k !== null || !anyOut) return null;
  const def = g.content.cards[card.card] as { readonly kept?: unknown; readonly type?: string } | undefined;
  if (def?.kept !== undefined && def.kept !== false) return WHY_KEPT[card.card as string] ?? "Every deck needs one.";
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
  remove: { glyph: "gone", press: "Click it to see it whole. The button there takes it out of your deck.", act: "TAKE OUT", says: (title) => `Take ${title} out of your deck` },
  copy: { glyph: "deck", press: "Click it to see it whole. The button there gives you a second one.", act: "TAKE A SECOND", says: (title) => `Take a second ${title}` },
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
function studyPlaces(first: readonly number[], cards: readonly Offered[], o: Observation | null): readonly StudyPlace[] {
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

/** How far over its card's edge the mark begins: its lower side ends over the letters of the name. Regression (a player, 2026-12-28): at -10 it lay on them. */
export const MADE_TOP = -16;

/** The mark on a card made better on this visit: the torn end of the black strip that lay on it (black-bar.tsx; the coordinator, 2026-12-23). */
export function MadeMark(props: { readonly h?: number; readonly style?: CSSProperties }) {
  return (
    <span data-made-better="" aria-hidden="true" style={{ position: "absolute", left: "50%", top: MADE_TOP, transform: "translateX(-50%)", pointerEvents: "none", zIndex: 2, ...props.style }}>
      <StripEnd h={props.h ?? 24} />
    </span>
  );
}

/**
 * On equal cards of which she has made some better on this visit: how many, and on a desk how many are left. Regression (2026-12-27): they had the
 * mark of one that is done (`MadeMark`), so the second of two was taken for the one just made better, and that one for lost.
 */
export function SomeMade(props: { readonly done: number; readonly left?: number; readonly style?: CSSProperties }) {
  return (
    <span data-some-made={props.done} className="display" style={{ position: "absolute", right: 4, top: -12, zIndex: 2, pointerEvents: "none", height: 20, display: "inline-flex", alignItems: "center", padding: "0 7px", boxSizing: "border-box", borderRadius: 12, background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", fontSize: 14, lineHeight: 1, whiteSpace: "nowrap", ...props.style }}>
      {props.done} DONE{props.left === undefined ? "" : `, ${props.left} LEFT`}
    </span>
  );
}

/** What a card made better on this visit says. */
export const madeTip = (face: Pick<CardFace, "title" | "text" | "upgraded">): { readonly title: string; readonly line: string } => ({ title: `Made better: ${titleOf(face)}`, line: face.text });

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
    <span {...tip} role="img" aria-label={`${words.title}. ${string("rest/reading")}`} data-reading="" style={{ position: "relative", width: props.w, height: props.h, flex: "none", borderRadius: "var(--radius-card)", overflow: "hidden", border: "var(--stroke) solid var(--line)", boxSizing: "border-box" }}>
      <Art artKey={ART.reading} w={props.w} h={props.h} fit="cover" />
      {/* What he reads out, at the picture's foot. */}
      <span data-words="story" style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "14px 8px 5px", fontSize: Math.max(11, Math.round(props.h * 0.085)), lineHeight: 1.2, textAlign: "center", color: "#f6f1e6", background: "linear-gradient(to top, rgba(3,6,9,.94) 0, rgba(3,6,9,.8) 65%, rgba(3,6,9,0) 100%)" }}>
        {string("rest/reading")}
      </span>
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
  const all = useStudyAll(pageObs(props.model));
  return (
    <Page {...props} region="study">
      {(room, o) => {
        const work = workOf(o);
        const reading = ruthHeld(o) && work === "upgrade" ? readingSize(room) : null;
        const lies = { w: room.w, h: room.h - 44 - 40 - 2 * GAP - (reading === null ? 0 : reading.h + GAP) };
        return (
          <>
            {reading !== null && <Reading w={reading.w} h={reading.h} n={all} />}
            <Heading {...studyHead(o, all)} />
            <StudyCards places={places} o={o} now={props.model.obs} room={lies} at={stop?.on === "betters" || stop?.on === "tears" ? stop.card : null} />
            <Plain legal={parts.plain} back={o.screen.view === "study" && o.screen.back === true} finish={finishWords(studyLeft(o), all, work)} />
            <InHerHands stop={stop} o={o} better={betterOf(stop, parts.cards)} {...studyLay(lies, work === "upgrade").large} />
          </>
        );
      }}
    </Page>
  );
}

/** How many cards Ruth's page has left to make better (core `StudyView.left`). */
export const studyLeft = (o: Observation): number => (o.screen.view === "study" ? o.screen.left : 0);

/** How many the page makes in all: the pack's (economy `studyUpgrades`), or more where a trophy gave more; the one a room paid. */
const studyAll = (o: Observation): number => (o.screen.view === "study" && (o.screen.paid === true || workOf(o) !== "upgrade") ? studyLeft(o) : Math.max(studyLeft(o), studyCount(o)));

/** `studyAll` as the page opened: one that a room paid says only how many are left. */
export function useStudyAll(o: Observation | null): number {
  const [first] = useState(() => (o === null ? 0 : studyLeft(o)));
  return o === null ? first : Math.max(first, studyAll(o));
}

/**
 * Ruth's page's heading: what is done there and to how many, how far he is beside it once he has begun, and the sentence
 * behind the pointer (as asked, 2026-12-23: "TAKE 3 OUT", with "1 of 3" beside it as it goes). Regression (G2 r1 p1, the
 * looker-rules and the first-timer, 2026-12-17): the page said "Make one card better" all three times, so a player who
 * believed it pressed SKIP after the first and gave up two.
 */
const studyHeading = (all: number, work: DeckWork = "upgrade"): string => (work === "copy" ? "Take a second one" : work === "remove" ? `Take ${all} out` : `Make ${all} better`);

/** The heading's parts, for the desk's and the phone's. */
export function studyHead(o: Observation, all: number): PageHead {
  const left = studyLeft(o), work = workOf(o), words = studyHeading(all, work);
  return { glyph: PAGE_WORK[work].glyph, words, tip: { title: words, line: studyTip(all).line }, ...(left < all ? { gone: `${all - left} of ${all}` } : {}) };
}

/**
 * What the page's finish says once a card is made better: it gives up the rest. Null while none is made, where it is the
 * engine's own skip (or BACK, at a Rest room of one thing or another). Regression (G2 r1 p1, the same lookers): after one
 * card, SKIP still said "Leave without making a card better".
 */
export function finishWords(left: number, all: number, work: DeckWork = "upgrade"): { readonly label: string; readonly tip: { readonly title: string; readonly line: string } } | null {
  if (work === "copy") return { label: "ONE IS ENOUGH", tip: { title: "One is enough", line: "Go on with your deck as it is." } };
  if (work === "remove") return left < all ? { label: "KEEP THE REST", tip: { title: "Keep the rest", line: "" } } : { label: "KEEP THEM ALL", tip: { title: "Keep them all", line: "" } };
  if (left >= all) return null;
  return { label: "SKIP THE REST", tip: { title: "Skip the rest", line: `Go on without making the last ${left === 1 ? "one" : numberWord(left)} better.` } };
}

// ---- the ending ---------------------------------------------------------------------------------------------------------

/** The act whose close the won ending plays where the observation gives no ending of its own: the pack's run is won at Act 1's stair. */
const CLOSE_SCENE = "a1-close";

/**
 * The ending's words where the observation gives none: the story's own (bible/story.ts). Lost, the Site's report and his
 * one line (`loss/report`, `loss/line`); won, the act's close (`a1-close`) as the bible writes it, each line by its
 * speaker: his day done, Ruth on what Keter means, SCP-2662 afraid of him in the stair (LN19), and his
 * prize. The report is said a sentence a line, its second sentence as two: a line over the picture holds at most twelve
 * words (screen.dress), and the story's second sentence holds fourteen (the integrator, 2026-12-11; ask T7-loss-report
 * to the story's lane). His own lines carry his name, as a scene's do (the lookers, T7 r1 p1); the Site's report is the
 * telling's own. Regression (the looker-rules, T7 r2, 2026-12-11): the won ending said his first line alone over his
 * empty block, and dropped the close's exchange and its painting.
 */
const string = (path: string): string => story.strings!.find((s) => s.path === path)!.text;
export function endingLines(won: boolean): readonly Said[] {
  const him = speakerName("player");
  if (won) return (story.scenes.find((x) => x.key === CLOSE_SCENE)?.lines ?? []).map((l) => ({ by: speakerName(l.by), text: l.text }));
  return [...sentencesOf(string("loss/report")).map((text) => ({ by: null, text })), { by: him, text: string("loss/line") }, { by: speakerName("keeper"), text: string("loss/ruth") }];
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
const SAID_OVER: CSSProperties = { padding: "4px 12px", background: GLASS, color: "var(--paper)", fontSize: "var(--fs-lg)", lineHeight: 1.3 };

/** On a phone the ending's controls share a column 290 px wide: small letters, the main one a row of its own on the last page. */
const PHONE_ENDS: CSSProperties = { flex: "1 1 0", minHeight: TAP, padding: "2px 6px", fontSize: ENDING_BUTTON_PX, lineHeight: 1.15 };

/** What stands under the ways on where a phone's deals lie over them, in px. */
const ENDS_FOOT = 12;
/** How tall a contract lies over an ending's picture on a desk. */
const CONTRACT_H = 268;

/** A page of the ending: its picture, the lines said over it, and whether it is the video's end card. */
export type EndingPage = { readonly picture: string; readonly lines: readonly Said[]; readonly card?: true };

/** An ending's or a scene's picture's lines as a page says them: his own carry his name, as every other speaker's do. */
const panelLines = (p: EndingPanel): readonly Said[] => p.lines.map((l) => ({ by: l.narrated === true ? speakerName("player") : l.name, text: l.says }));

/**
 * The ending's pages, gone through as a scene's are (the slice's `scene`, from 0 at the step that ends the run); the last
 * stands. Won: the last act's ending as the observation gives it (core `OverView.ending`: Day One), each
 * picture its captions (`pagesOfPicture`); with none (the pack's one act), Act 1's close two lines a page as a scene says
 * them (content/map.ts `panelsOf`); then the video's end card, which offers the next one (screens.json "Death and
 * victory"). Lost: its report and his line on one page (the video stops before its end, story 8), and where the run
 * caged something its picture again with no line, his block pinned over it. Said on one page, the close and the run's
 * end held 53 words against the ending's 30, and a lost run's report beside what it locked up held 32 and 33 (T7 r11).
 * The client's own lines are written within CAPTION_WORDS.
 */
export function endingPagesOf(o: (Pick<Observation, "screen"> & Pick<BeastObs, "block">) | null): readonly EndingPage[] {
  const over = o !== null && o.screen.view === "over" ? o.screen : null;
  if (over === null || over.result === "lost") {
    const report: EndingPage = { picture: ART.lost, lines: endingLines(false) };
    return o !== null && o.block.length > 0 ? [report, { picture: ART.lost, lines: [] }] : [report];
  }
  const close = endingLines(true);
  const told: EndingPage[] = over.ending.map((p) => ({ picture: p.panel, lines: panelLines(p) }));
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
function caughtAtGate(g: Game, o: Parameters<typeof lastCaseOf>[1]): readonly string[] {
  const passed = new Set<string>(Object.values(g.content.map?.passed ?? {}));
  const def = lastCaseOf(g, o, lastActOf(g));
  return def === undefined ? [] : byFlags(g, def, new Set(o.run.flags.filter((f) => passed.has(f))));
}

/** What the gate's mark on the end card says behind its hover. */
const gateTip = (caught: readonly string[]): { readonly title: string; readonly line: string } => ({
  title: `Caught at the gate: ${caught.length}`,
  line: `From the Hard rooms you walked past. They came back in the Doorman's fight, and you shut them in: ${andList([...caught])}.`,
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

/** How tall a caption's row is, its words at `px` and 1.3 (Frame.tsx `rowsRoom`). They stand at --fs-lg, which is as large as the player has it. */
const CAPTION_PX = 20;
const captionRow = (px: number): number => px * 1.3 + 6;

/**
 * What the scene window keeps under its picture, holding `rows` caption rows, each `row` tall: the lines' room (Frame.tsx
 * `rowsRoom`), its padding and gap, and the row of controls.
 */
const endingFoot = (rows: number, row: number): number => Math.ceil(rows * row) + (rows - 1) * 6 + 26 + 10 + 48;

/**
 * His block pinned up on the ending's last page (screens.json "Death and victory": "Under either, the run's own block:
 * only what this run caged, each behind its door with its chalk mark"): the plan page's index card (grid.tsx
 * `BlockCard`), each cell's heads and days as the facts give them, at the picture's top right and no lower than the
 * picture. It replaces round 1's "Locked up: 6, in 3 cells", which named what the doors now show (L60).
 */
function PinnedBlock(props: { readonly block: BeastObs["block"]; readonly rect: Rect; /** What the window keeps under its picture (`endingFoot`). */ readonly foot: number; readonly lit: Lit }) {
  // On a phone, over the picture's top right, one tap (phone/views.tsx).
  const phone = useForm() === "phone";
  const h = pinnedH(phone, props.rect, props.foot);
  if (phone) return <PhonePinnedBlock block={props.block} h={h} lit={props.lit} />;
  return (
    <div data-region="ending-block" style={{ position: "absolute", right: PAD, top: PAD, width: BLOCK_W }}>
      <BlockCard block={props.block} w={BLOCK_W} h={h} lit={props.lit} />
    </div>
  );
}

/** How tall that card may be: no lower than the picture, and on a phone a card of its own. */
const pinnedH = (phone: boolean, rect: Rect, foot: number): number => (phone ? Math.min(PHONE_BLOCK.h, rect.h - 2 * PHONE_BLOCK.pad) : Math.max(0, rect.h - foot - 2 * PAD));

/** The room the line stands in: the wall of his block at night, a lamp over it. */
const WALL_AT_NIGHT = `radial-gradient(ellipse 60% 150% at 50% 100%, ${DEEP_CELLS_SEEN.steel} 0%, ${DEEP_CELLS_SEEN.deep} 72%)`;

/** No cells: a run that is not won draws nobody back in. */
const NOBODY: BeastObs["block"] = [];
/** About how much of a phone's window a scene's picture takes, until it is measured (the shell's PhoneScene). */
const PHONE_PICTURE = 0.6;

/**
 * What a phone's window keeps under the tape: the report in two rows and the row of controls. A row is as tall with larger
 * words (`ROW_STANDS`): regression (712 by 300, 2026-12-24), a taller one lay over the empty cage's foot and its price.
 */
const PHONE_TAPE_FOOT = 2 * captionRow(CAPTION_PX) + 54;
/** Its lines, each of one row on a phone, are set as close as at the normal size. */
const ROW_STANDS = `[data-lost-rows] p[data-caption] { line-height: ${CAPTION_PX * 1.3}px !important; }`;

/** A lost run's report under its tape: a line under the other; on a phone two to a row, its window as wide as the fight's. */
function LostLines(props: { readonly lines: readonly Said[]; readonly phone: boolean }) {
  if (!props.phone) return <Captions lines={props.lines} words="story" />;
  return (
    <div className="col" data-lost-rows="" style={{ gap: 2, alignItems: "center" }}>
      <style>{ROW_STANDS}</style>
      {[props.lines.slice(0, 2), props.lines.slice(2)].map((two, i) => <Captions key={i} lines={two} words="story" style={{ flexDirection: "row" }} />)}
    </div>
  );
}

/** Where its lines stand: over the row's right end, on the picture. */
const WHY_BOX = {
  desk: { right: 0, bottom: "calc(100% + 14px)", width: 540 },
  phone: { right: 0, bottom: "calc(100% + 5px)", width: "min(100%, 560px)", fontSize: 14 },
} as const;

/** A key with its light gone, in the place of the one that is pressed: as wide as that is. */
const unlit = (key: { readonly phone: boolean; readonly style: CSSProperties }): CSSProperties => ({ ...key.style, gridArea: "1 / 1", display: "grid", placeItems: "center", textAlign: "center", boxSizing: "border-box", ...(key.phone ? {} : { padding: "0 12px", lineHeight: 1 }) });

/**
 * "Why did I lose?" (2026-12-24, as asked: a key as his others are, beside the next run's, which stays first and is
 * larger). Pressed, it stays in its place with its light gone, over its lines, so no key of the row moves under the pointer.
 */
function WhyKey(props: { readonly phone: boolean; readonly style: CSSProperties; /** Its room in the row. */ readonly room: CSSProperties }) {
  if (useLostFight() === null) return null;
  const box: CSSProperties = { ...KEY_FACE, background: "var(--btn)", position: "absolute", zIndex: 4, ...WHY_BOX[props.phone ? "phone" : "desk"] };
  return (
    <span style={{ display: "grid", ...props.room }}>
      <span aria-hidden="true" className="display" style={{ ...unlit(props), opacity: 0.55 }}>
        {ASKS}
      </span>
      <WhyLost style={{ ...props.style, gridArea: "1 / 1", position: "relative", background: "var(--btn)" }} box={box} />
    </span>
  );
}

/** The words of the key that keeps a run, before its press and after (as asked, 2026-12-24), and the shell's in its place where this browser has no room for one more. */
const KEEPS = { keep: "KEEP THIS RUN", open: "OPEN THIS RUN" } as const, KEEPS_FILE = "SAVE AS A FILE";

/**
 * "Keep this run", on a lost run's end and on a won one's. The owner, 2026-12-24: "we should store run histories locally but
 * only on demand". Nothing of a run stays but its mark unless this is pressed; then the same key, in the same place, opens
 * the run's page. It has the look of his other keys: the white face is the next run's alone. `no`: where the two lines stand
 * that say this browser has no room for it, whose key for the file takes this one's place.
 */
function KeepKey(props: { readonly phone: boolean; readonly style: CSSProperties; readonly room: CSSProperties; readonly no: string }) {
  if (useStore().endedRun() === null) return null;
  return (
    <span style={{ display: "grid", ...props.room }}>
      <style>{`[data-region="keep-refused"] > p { position: absolute; z-index: 3; box-sizing: border-box; max-width: none !important; padding: 2px 10px; background: ${GLASS}; color: var(--paper); text-align: center; line-height: 1.25; ${props.no} }`}</style>
      {[KEEPS.keep, KEEPS.open, KEEPS_FILE].map((words) => (
        <span key={words} aria-hidden="true" className="display" style={{ ...unlit(props), visibility: "hidden" }}>
          {words}
        </span>
      ))}
      <KeepRun labels={KEEPS} style={{ ...props.style, gridArea: "1 / 1" }} box={{ display: "contents" }} />
    </span>
  );
}
/** On a phone those two lines stand where the page's own did, which come back with the run kept: what of the page goes for them. */
const NO_ROOM_OVER = `[data-region="ending"]:has([data-region="keep-refused"]) :is([data-scene-lines], [data-over-deals]) { visibility: hidden; }`;

/** Half as wide as a lost run's longest line stands under its picture on a desk, the words at their largest. */
const CAPTION_HALF = 190;

/** The letters of the ways on along an ending's foot, in px: his keys' own, and smaller where a window is too narrow for a row of them. */
const WAYS_PX = [LOUD_FS.lg, 24, 21, 18, 15] as const;

/** A won run's end: its story as the other pages tell theirs (film/pages.tsx), then his block with everybody in it, and the card that offers the next one. */
/** The ending's pages, the one that is shown, and how many of them, from the first, are painted pages of the story: all but the end card, and none of a lost run's. */
function endingNow(m: Model) {
  const o = pageObs(m), pages = endingPagesOf(o);
  return { pages, n: Math.min(m.scene, pages.length - 1), films: o?.screen.view === "over" && o.screen.result === "won" ? pages.findIndex((p) => p.picture === ART.endCard) : 0 };
}

/** The corner of every page of a run; over the ending's painted pages without its signs, as every other page of the story is (seen on the Doorman's cap, 2026-12-25). */
function CornerSigns(props: ViewProps<Shape>) {
  const { n, films } = endingNow(props.model);
  return <RunCorner {...props} signs={pageObs(props.model)?.screen.view !== "over" || n >= films} />;
}

function EndingPages(props: Dressed) {
  const { pages, n, films } = endingNow(props.model);
  if (n >= films) return <Ending {...props} />;
  const phone = props.box.form === "phone", small: CSSProperties = { opacity: 0.82, ...(phone ? { minHeight: 40, fontSize: 16, padding: "0 12px" } : {}) };
  const on = (to?: number) => props.send({ kind: "local", msg: { t: "scene", ...(to === undefined ? {} : { to }) } });
  return (
    <div data-region="ending" style={{ position: "absolute", inset: 0 }}>
      <FilmPages
        box={props.box}
        pages={pages.slice(0, films)}
        n={n}
        onPress={() => on()}
        aside={<TipButton words={{ title: "Skip", line: "To the last page." }} data-control="scene-skip" data-move-on="scene-skip" onClick={(e) => (e.stopPropagation(), on(films))} style={small}>SKIP</TipButton>}
        go={<TipButton words={ENDING_TIPS.next} data-control="ending-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), on())} style={small}>CONTINUE</TipButton>}
      />
    </div>
  );
}

function Ending(props: Dressed) {
  const phone = props.box.form === "phone";
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const rect = storyOf(props.box);
  // The room he fell in fills the picture, as it did in the fight.
  const whole = phone ? rect : wholePicture(props.box);
  const tape = useTape(props.model, props.box, whole.w, props.send);
  const pages = endingPagesOf(o);
  const n = Math.min(props.model.scene, pages.length - 1);
  const page = pages[n]!;
  const last = n === pages.length - 1;
  // Every page keeps the room of the most lines any page says, so the picture holds still from page to page (Frame.tsx
  // `SceneWindow`, ask T7-scene-steady).
  const rows = Math.max(SCENE_ROWS, ...pages.map((p) => p.lines.length));
  // Regression (every size of page, 2026-12-24): with the words at their largest the last of them stood under the ways on.
  const said = captionRow(useTextPx()(CAPTION_PX)), belowPicture = endingFoot(rows, said), contractH = useContractH(CONTRACT_H);
  // On a phone the contract is higher by what a second row of its larger lines takes.
  const line = useTextPx()(12), lowH = PHONE_CONTRACT.h + (line > 12 ? Math.ceil((2 * line - 12) * 1.2) : 0);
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
  // pinned; on a phone along the picture's foot, and on the tape left of that column.
  const fresh = useFreshDeal();
  // The lines of "Why did I lose?" take that place while they stand, over all that hangs in the room.
  const why = useLostFight()?.answer, asked = why !== undefined && (why.thinking !== null || why.told !== null || why.failed);
  // What the run did to his wins in a row (the owner, 2026-12-22: "I want to try streaking on these runs."): under the end
  // card's words; on a lost run's pages on the picture, with what beat him; over the picture's foot on a phone whose
  // picture his block takes.
  const store = useStore(), ended = store.ended(), end = ended?.end ?? null;
  const row = end === null ? null : endLine(end);
  // Drawn from the page's first moment, long before the card with it falls in. Regression (filmed on a slow machine,
  // 2026-12-24): his name hung there for half a second with no picture beside it.
  useFoePicture(ended?.by?.foe ?? null);
  // The last page of either end, whose room for lines stood all but empty, has its line on the wall there, large (the
  // coordinator, 2026-12-23): that the run is won, or its report's first line once more.
  const wall = !last || page.lines.length > 0 || under ? null : won ? WON_WORDS : endingLines(false)[0]!.text;
  // The last of a won run's pictures is his whole block with everybody in it, so no card of it is pinned over that.
  const backIn = won && page.picture === ART.endCard;
  useCaughtPictures(won ? o.block : NOBODY);
  const blocked = last && o !== null && o.block.length > 0 && !backIn;
  // On a phone the picture has the whole of its window's height, or all of it over the tape's foot.
  const footed = phone && tape !== null ? PHONE_TAPE_FOOT : 0, picture = { ...rect, h: rect.h - footed };
  // What his block's card may take of it: on a phone it ends over a contract that lies under it.
  const pinnable = { ...picture, h: picture.h - (phone && fresh !== null && tape === null ? lowH + PHONE_BLOCK.pad : 0) };
  // Those that are drawn: a card too small for all of them says how many more, and nothing is heard of those.
  const cells = o === null ? 0 : backIn ? whoIsIn(o.block).length : blocked ? blockFit(o.block.length, pinnedH(phone, pinnable, belowPicture)).shown : 0;
  // His block stands under the last thing he says too, so its doors light up from there; the line waits for the last page.
  const lit = useLights(cells, (backIn || blocked) && (tape === null || tape.at === "halted"), last);
  // As tall as the lines' room, with the streak's row under it; on a phone the line stands in two rows beside the picture.
  const wallPx = phone ? (props.box.size.h < 320 ? 28 : 32) : Math.min(84, rows * 38 - 6 - (won && row !== null ? 40 : 6));
  const beside = !won && !(phone && blocked);
  const Everybody = phone ? PhoneBackIn : BackIn;
  const pinned = (
    <>
      {/* Where no stage draws the room he fell in, a lost run's picture is his cell, and no act's name belongs over that. */}
      {!won && tape === null && <style>{"[data-chapter] { visibility: hidden; }"}</style>}
      {backIn && <Everybody block={o.block} game={gameAt(o)} lit={lit} at={{ w: rect.w * (phone ? PHONE_PICTURE : 1), h: rect.h - (phone ? 0 : belowPicture) }} />}
      {beside && <PinnedRun aside={fresh !== null} />}
      {blocked && <PinnedBlock block={o.block} rect={pinnable} foot={belowPicture} lit={lit} />}
      {fresh !== null && !asked && (
        // Over the tape's room, whose empty cage and whose dark at its foot lay over it on a phone (2026-12-23).
        <HandedContract key="contract" deal={fresh} send={props.send} low={phone} style={{ zIndex: 3, ...(phone ? { right: (tape === null ? 0 : PHONE_BLOCK.w + PHONE_BLOCK.pad) + PHONE_BLOCK.pad, bottom: PHONE_BLOCK.pad, width: PHONE_CONTRACT.w, maxWidth: `calc(100% - ${2 * PHONE_BLOCK.pad}px)`, height: lowH } : { right: 2 * PAD + BLOCK_W, bottom: 20, width: 300, ...contractH }) }} />
      )}
    </>
  );
  const letters = useRowFits(WAYS_PX), ends = phone ? PHONE_ENDS : ROW_LETTERS;
  // The foot's left end stands clear of his money and his deck. Under the pictures of a won run it is the one of the films
  // between the acts, SKIP and all, and none of that stands there (as asked, 2026-12-24).
  const film = won && !last;
  const { deck } = corners(props.box.size), clear = phone ? 0 : deck.x + deck.w + 20 - rect.x - 16;
  // Under the deals and under the tape the ways on have the window's whole width, and stand in one row.
  const inRow = under || footed > 0;
  // The next run is one press from any page of a lost ending, and from a won run's end card, always at the row's right end,
  // so it holds still while the player goes on through a lost run's two pages (2026-12-22).
  const mainEnd: CSSProperties = { flex: "0 1 auto", ...MAIN_FACE, ...ends, ...(phone ? { flex: last && !inRow ? "1 0 100%" : last ? "1.7 1 0" : "1.4 1 0" } : {}) };
  // Beside it, in a phone's one row each has the room of its words; under one another they stand two by two.
  const two = phone && last && !inRow, room = (share: number): CSSProperties => (phone ? { flex: two ? "1 1 40%" : `${share} 1 0` } : { flex: "0 1 auto" });
  const aside: CSSProperties = { ...KEY_FACE, ...ends, ...room(1) };
  const again =
    from !== null ? (
      <TipButton words={{ title: GATE_AGAIN, line: `Before ${gateBefore(from)} once more, with the same deck.` }} data-control="again" data-move-on="new-run" style={mainEnd} onClick={() => props.send({ kind: "start", name: from })}>
        {GATE_AGAIN}
      </TipButton>
    ) : (
      o !== null && <AgainButton label={won ? AGAIN_WORDS.won : AGAIN_WORDS.lost} difficulty={o.run.difficulty} send={props.send} noDeal={offer} style={mainEnd} />
    );
  // Where this browser's "no room" stands: on a desk under the picture, at the right of the lines in the middle; on a phone in their place, and in
  // the banner's where the deals leave no other. The answer to "Why did I lose?" comes over it.
  const half = wall === null ? CAPTION_HALF : textW(wall, wallPx, "display") / 2, { size } = props.box;
  const no = asked ? "visibility: hidden;" : under ? `left: calc(100% - ${size.w / 2 - 16}px); translate: -50% 0; width: max-content; max-width: ${size.w - 32}px !important; top: ${rect.y + 3 - (size.h - ENDS_FOOT - TAP)}px;` : phone ? `right: 0; left: ${won ? -60 : 0}px; bottom: calc(100% + 5px);` : `right: 0; bottom: calc(100% + 14px); width: ${Math.round(Math.min(340, size.w / 2 - half - 44))}px;`;
  const caught = won && o !== null && <GateCaught o={o} style={under ? { flex: "none", padding: "0 8px", background: GLASS, color: "var(--paper)" } : undefined} />;
  const ways = (
    // Other controls than a page before the last has, never one of those with another name on it.
    <span key="ways" className="row" style={{ position: "relative", gap: phone ? 6 : 12, alignItems: "center", flexWrap: phone && !inRow ? "wrap" : "nowrap", ...(phone ? { flex: 1 } : {}) }}>
      <TipButton words={ENDING_TIPS.title} data-control={CONTROL.toTitle} data-move-on="title" style={aside} onClick={() => props.send({ kind: "title" })}>
        {from !== null && gateAsked() !== null ? "OTHER DECKS" : "TITLE SCREEN"}
      </TipButton>
      {from === null && o !== null && <OtherButton difficulty={o.run.difficulty} style={{ ...aside, ...room(0.8) }} />}
      {!won && <WhyKey phone={phone} style={aside} room={room(1.2)} />}
      <KeepKey phone={phone} style={aside} room={room(1.1)} no={no} />
      {again}
    </span>
  );
  const onWall = wall === null ? null : <WallLine text={wall} size={wallPx} lit={lit} row={won} />;
  const goesOn = (
    <TipButton words={ENDING_TIPS.next} data-control="ending-continue" data-move-on="scene" style={{ flex: "none", ...(won ? MAIN_FACE : aside) }} onClick={() => props.send({ kind: "local", msg: { t: "scene" } })}>
      CONTINUE
    </TipButton>
  );
  const foot = film ? (
    <SceneFoot n={n} of={pages.length} onSkip={() => props.send({ kind: "local", msg: { t: "scene", to: pages.length - 1 } })}>
      {goesOn}
    </SceneFoot>
  ) : (
    <div ref={letters.ref} className="row" style={{ ...letters.style, alignSelf: "stretch", justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 12, paddingLeft: clear }}>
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
          <span key="on" className="row" style={{ gap: phone ? 6 : 12, alignItems: "center", flexWrap: "nowrap", ...(phone ? { flex: 1 } : {}) }}>
            {goesOn}
            {again}
          </span>
        </>
      )}
    </div>
  );
  return (
    <div data-region="ending" {...(tape === null ? {} : { "data-tape-line": "" })} style={{ position: "absolute", inset: 0 }}>
      {phone && <style>{NO_ROOM_OVER}</style>}
      <Bar {...props} dress={woundBack(props.dress, tape)} film={film} />
      {tape !== null ? (
        <Rewind tape={tape} model={props.model} dress={props.dress} box={props.box} at={whole} radius={props.dress?.frame.radius ?? 12} h={rect.y - whole.y + rect.h - (phone ? footed : belowPicture)} over={phone ? pinned : <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, bottom: 0 }}>{pinned}</div>}>
          <div className="col" style={{ position: "absolute", inset: 0, boxSizing: "border-box", alignItems: "center", justifyContent: "space-between", gap: phone ? 2 : 10, padding: phone ? "0 8px 5px" : "12px 26px 24px", zIndex: asked ? 4 : 1 }}>
            {/* On a phone the box of "Why did I lose?" lies over the half of them. */}
            <div data-scene-lines="" style={{ flex: 1, alignSelf: "stretch", minHeight: 0, display: "grid", placeItems: "center", ...(phone && asked ? { visibility: "hidden" } : {}) }}>{onWall ?? <LostLines lines={page.lines} phone={phone} />}</div>
            {foot}
          </div>
        </Rewind>
      ) : (
        <SceneWindow turn={{ n, ms: SCENE_IN_MS[levelOf(props.model.shell.settings.motion)] }} at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={page.picture} lines={page.lines} rows={rows} words="story" over={pinned} {...(onWall === null ? {} : { said: onWall, style: { background: WALL_AT_NIGHT } })}>
          {foot}
        </SceneWindow>
      )}
      {tape !== null && <Shade ground={floorOf(tape.scene.backdrop).far} w={whole.w} words={phone ? PHONE.bar : HEAD} gap={!phone} />}
      {!beside && !won && fresh === null && <EndLine style={{ position: "absolute", left: rect.x + 16, bottom: props.box.size.h - rect.y - rect.h + (phone ? footed + 12 : belowPicture + 14), ...SAID_OVER }} />}
      {under && (
        <div data-region="ending-ways" className="row" style={{ position: "absolute", left: 16, right: 16, bottom: ENDS_FOOT, height: TAP, gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
          <EndLine style={{ flex: "none", ...SAID_OVER, fontSize: 14 }} />
          {caught}
          {ways}
        </div>
      )}
      {/* After a win on Hard he holds out the next videos' contracts, over the picture's foot; on a phone, over all of it. */}
      {/* Regression (the maker's own look, 2026-12-23): on a phone the deals took the picture whole, and nothing said the run was won. Its strip is solid as they are: the days over a cell of his block showed through it (2026-12-25). */}
      {under && (
        <div data-ending="won" data-over-deals="" style={{ position: "absolute", left: rect.x, width: rect.w, top: rect.y + 3, display: "flex", justifyContent: "center" }}>
          <span className="display" style={{ ...NAME, color: LETTERS, fontSize: overDeals, lineHeight: 1, padding: "3px 14px", background: "var(--btn)" }}>{WON_WORDS}</span>
        </div>
      )}
      {offer && <DealOffer send={props.send} none={false} style={{ position: "absolute", left: rect.x + 24, right: props.box.size.w - rect.x - rect.w + 24, ...(phone ? { top: rect.y + overDeals + 14, bottom: ENDS_FOOT + TAP + 10 } : { bottom: props.box.size.h - rect.y - rect.h + belowPicture + 20, ...contractH }) }} />}
    </div>
  );
}

// ---- the drawers --------------------------------------------------------------------------------------------------------

/** How tall the deck drawer's raised toggle stands, and over it. */
const TOGGLE_H = 44, TOGGLE_OVER = 8;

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
const raisedTip = (on: boolean): { readonly title: string; readonly line: string } =>
  on ? { title: "Show them as they are", line: "Show each card as it is in your deck now." } : { title: "Show them made better", line: "Show each card as it would be once made better. Nothing in your deck changes." };

/** The deck drawer's toggle between each card as it is and its raised face (the slice's `raised`). */
function RaisedToggle(props: { readonly on: boolean; readonly send: Props["send"] }) {
  const tip = useTip(raisedTip(props.on));
  return (
    <UiButton control={CONTROL.raised} selected={props.on} tip={tip} attrs={{ "aria-pressed": String(props.on) }} onClick={() => props.send({ kind: "local", msg: { t: "raised" } })} style={{ display: "inline-flex", alignItems: "center", gap: 8, height: TOGGLE_H, padding: "0 14px", marginTop: TOGGLE_OVER, flex: "none" }}>
      <Glyph name="raised" size={20} />
      Made better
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
        <PhoneCardTabs cards={groups} o={o} size={props.box.size} zone={ZONE.deck} better={props.model.raised === true} />
      </>
    );
  }
  const on = props.model.raised === true;
  // The toggle stands only where some card has a raised face to show: with none it would change nothing.
  const any = groups.some(({ card: c }) => raisedOf(c, c.uid, o) !== null), room = wideDrawer(props.box.size, SIGNS_H);
  return (
    <>
      <RunDeal />
      {any && <RaisedToggle on={on} send={props.send} />}
      {groups.length > 0 && <DrawerList groups={groups} o={o} room={{ w: room.w, h: room.h - (dealt ? RUN_DEAL_H : 0) - (any ? TOGGLE_H + TOGGLE_OVER : 0) }} zone={ZONE.deck} better={on} />}
    </>
  );
}

/** What stands on a card in the discard pile's drawer that does not lie in that pile, and what is said of it. */
const LIES = { played: { tag: "PLAYED", line: `${PILE_TIPS.played.title}. ${PILE_TIPS.played.line}` }, used: { tag: "USED UP" } } as const;

/** What a pile's drawer says with no card in it. */
export const PILE_EMPTY = { draw: "No cards are left to draw.", discard: "No cards are in the discard pile." } as const;

/**
 * A pile of the fight, opened from its count (fight.tsx `Pile`): its cards as the deck drawer draws them, each once with
 * its copies, sorted by name, so the draw pile's order is never read from it (table.tsx `pileCards`). Regression (G2 r1
 * p1, the looker-rules, 2026-12-17): the piles never opened, so a player never saw what was left to draw. After the discard
 * pile's own come the cards played this turn and those used up, each with a word on it: they lay in no pile he could open (a player, 2026-12-28).
 */
function PileDrawer(props: Props & { readonly pile: "draw" | "discard" }) {
  // On a phone, as tabs, the cards played this turn and used up under the discard pile's (phone/views.tsx).
  if (props.box.form === "phone") return <PhonePileDrawer model={props.model} pile={props.pile} size={props.box.size} />;
  const m = props.model, o = m.obs, also = props.pile === "discard";
  const out = also ? (presentedHand(m)?.out ?? []) : [], used = also ? usedCards(m) : [];
  const groups = [pileCards(m, props.pile), out, used].flatMap((cards) => deckGroups<CardFaceView & { readonly uid: number }>(cards, (c) => forThisFight(o, c.uid)?.line));
  const lies = new Map<number, { readonly tag: string; readonly line: string }>([...out.map((c) => [c.uid, LIES.played] as const), ...used.map((c) => [c.uid, { ...LIES.used, line: pileTip("exhausted", gameAt(o!)).line }] as const)]);
  const says = (uid: number): ReturnType<typeof forThisFight> => {
    const here = forThisFight(o, uid), there = lies.get(uid);
    return there === undefined ? here : { tag: there.tag, line: here === null ? there.line : `${there.line} ${here.line}` };
  };
  if (groups.length === 0)
    return (
      <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
        {PILE_EMPTY[props.pile]}
      </p>
    );
  return (
    <div data-pile-drawer={props.pile}>
      <DrawerList groups={groups} o={o} room={wideDrawer(props.box.size, SIGNS_H)} zone={ZONE.deck} says={says} />
    </div>
  );
}

const DrawDrawer = (props: Props) => <PileDrawer {...props} pile="draw" />;
const DiscardDrawer = (props: Props) => <PileDrawer {...props} pile="discard" />;

/** How wide the plan stands in the desk's map drawer: the shell's Drawer is at most 384 px and 34 hundredths of the window, 28 of them its own. */
const mapStrip = ({ size, scale }: DesignBox): number => Math.floor(Math.min(384, 0.34 * size.w * scale)) - 28;

/** The plan, opened over any page (the deck's drawer's kin): looked at, nothing taken from it. */
function MapDrawer(props: Props) {
  // On a phone, the plan across, scrolled to his row (phone/views.tsx).
  if (props.box.form === "phone") return <PhoneMapDrawer model={props.model} size={props.box.size} />;
  // A strip at the page's side, so that the cards he chooses between stay in sight beside it (2026-12-24, asked for so).
  const room = { w: mapStrip(props.box), h: wideDrawer(props.box.size, SIGNS_H).h };
  return (
    <div style={{ position: "relative", width: room.w, height: room.h }}>
      <Plan model={props.model} geometry={(rows) => stripPlanGeometry(rows, room)} open={false} />
    </div>
  );
}

// ---- a scene over the page ----------------------------------------------------------------------------------------------

/** Each picture of the scenes the run plays now (core `MapView.scenes`) but those `seen` holds, in order: its art key, and its lines by who says them. */
function scenePictures(o: Observation | null, seen?: readonly string[]): readonly ScenePicture[] {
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
  const looked = pagesLookedAt(m.obs);
  if (looked !== null) return looked;
  // G2 (the architect): an act's seam the last step told (seam.ts), before the scenes of the row it came to.
  return [...seamPictures(m.seam), ...beforePictures(m.before), ...(ids(shown) === ids(m.obs) ? scenePictures(shown, m.history?.scenes) : [])];
}

/**
 * A scene the run plays as it comes to a row of the plan, over the page the step left, one picture at a time, in the
 * window; CONTINUE goes on, and after the last the page is the player's. The core keeps the scene until the player's
 * next action, so a save taken on it opens on it again (LN40: the template's, kept). Its picture is fetched ahead
 * (next.ts), and its frame draws the scene in code until it is here. Regression (2026-12-22): the scene waited for its
 * picture, and on a slow line the page under it, the next act's first fight, was shown and pressed before the scene.
 */
function SceneOver(props: Dressed) {
  const m = props.model, { box, send } = props, phone = box.form === "phone";
  const pictures = scenesNow(m), n = Math.min(m.scene, pictures.length - 1);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [n]);
  if (pictures.length === 0) return null;
  const on = (to?: number) => send({ kind: "local", msg: { t: "scene", ...(to === undefined ? {} : { to }) } });
  const small: CSSProperties = { opacity: 0.82, ...(phone ? { minHeight: 40, fontSize: 16, padding: "0 12px" } : {}) };
  return (
    <FilmPages
      box={box}
      pages={pictures.map((p) => ({ picture: p.picture ?? "", lines: p.lines }))}
      n={n}
      onPress={() => on()}
      aside={
        n < pictures.length - 1 ? (
          <TipButton words={{ title: "Skip", line: "Leave the rest of the scene." }} data-control="scene-skip" data-move-on="scene-skip" onClick={(e) => (e.stopPropagation(), on(pictures.length))} style={small}>
            SKIP
          </TipButton>
        ) : null
      }
      go={
        <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: "" }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), on())} style={small}>
          CONTINUE
        </TipButton>
      }
    />
  );
}

/**
 * Whether the scene after the Doorman stands over the page (after.tsx): he is shut in for good, the page has turned from his
 * fight, and the run waits for one of its two ways (core `RunView.onward`). Regression (seen on film, 2026-12-25): it was read
 * off the newest observation, so the scene lay over the last door from the press that shut it, and its slam was never seen.
 * And off the page alone, which is still the scene's once he has chosen: it held what he had chosen behind it for good, and
 * neither way went on (played, 2026-12-25). So both have to stand at it.
 */
export const atTheScene = (m: Pick<Model, "obs" | "shown">): boolean => [m.obs, m.shown ?? m.obs].every((o) => o?.screen.view === "board" && o.run.onward !== undefined);

function AfterOver(props: Dressed) {
  const m = props.model, o = m.obs!;
  const key = (way: string) => m.legal.find((l) => l.key === way)?.key ?? null;
  return <AfterTheDoorman box={props.box} n={m.scene} facts={{ maxHp: o.run.maxHp, cards: o.run.deck.length, inThere: inThere(gameAt(o), o.run), enter: key(`mech:${CAGE}:${ENTER}`), leave: key(`mech:${CAGE}:${LEAVE}`) }} send={props.send} />;
}

// ---- the pages ----------------------------------------------------------------------------------------------------------

/** Ruth's page for one piece of work: the next one's is a page of its own, and holds nothing of this one's places, count or card taken up. */
const byWork = (One: (p: Dressed) => ReactNode) => (p: Dressed) => <One key={workOf(pageObs(p.model))} {...p} />;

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
      // What is done to the cards is a part of the page: from one list to the next it turns, and never jumps (filmed, 2026-12-23).
      return { view: "service", service: v, ...(v === "study" ? { part: workOf(o) } : {}) };
    case "over":
      return { view: "ending", ...(tapeNow(m) === null ? {} : { part: LOST_PART }) };
    default:
      return o?.run.onward !== undefined ? { view: "run", part: "onward" } : { view: choiceParts(m).things.length > 0 ? "rest" : "run" };
  }
}

/** How far his battery reaches out of a phone's bar while he has Block. */
const OUT_OF_BAR = 4;

/** What a Rest the run went straight on from says over the page it came to: what it healed, and the way on. */
const RESTED_WORDS = { title: "Go on", go: "GO ON", ...healedWords("rest") } as const;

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
  // To the page's own edges under the words at the top. Regression (2026-12-28): a strip of the act he came to stood round it.
  // And on a phone clear of his battery, which with Block beside his health reaches a little out of the bar and was cut off there.
  const top = storyOf(props.box).y + (props.box.form === "phone" ? OUT_OF_BAR : 0), rect: Rect = { x: 0, y: top, w: props.box.size.w, h: props.box.size.h - top };
  // The focus is on it as it is drawn, as on a scene's CONTINUE before it: Enter goes on.
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), []);
  return (
    <>
      <RestBehind model={model} at={rect} radius={0} />
      {/* It moves the game on, as the page contract marks such a control (page.ts `data-move-on`). Regression (G2 r1
      integrator, 2026-12-17): unmarked, the input loop's play spec pressed the last control that moves on, the end turn
      under this panel, and stood on its inert page until it timed out. It is only read, so any press takes it away as soon
      as it is drawn (ui/settle.ts). Regression (2026-12-24, on a phone): the first presses on it went nowhere. */}
      <TipButton buttonRef={go} focusOpens={false} words={{ title: RESTED_WORDS.title, line: words.line(heal) }} data-control="go-on" data-move-on="rest-seen" data-only-read="" {...MAIN_KEY} aria-label={words.label(heal)} onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "none", color: "var(--on-back)", border: "none", borderRadius: 0, zIndex: "var(--z-dialog)", ...HOLDS }}>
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
        <span data-go-on="" data-outline="here" className="display" style={{ display: "inline-flex", alignItems: "center", padding: "6px 22px", borderRadius: "var(--radius)", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", fontSize: "var(--fs-lg)" }}>
          {RESTED_WORDS.go}
        </span>
      </TipButton>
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
  // An act's closing waits until what he did last in it is told. Regression (filmed, 2026-12-24): it covered the trophy he had just taken.
  // The page before one of the last fights waits until the fight behind it is told to its end.
  if (m.before != null && !cameTo(m)) return null;
  return scenes && ((m.seam ?? null) === null || cameTo(m) || m.told?.actOver === true) ? "scene" : null;
}

/**
 * Whether the page under what stands over it is the one the step came to: the step plays on to there and waits behind it,
 * so the page he left is not seen again as it goes. Regression (played, 2026-12-23): Act 2's first fight began behind
 * Act 1's closing, its bell, its arrivals and its deal heard over the picture, and everybody stood there when it closed.
 */
export const cameTo = (m: Model): boolean => pageObs(m) === m.obs;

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
  const afterView = at(AfterOver);
  // One for the title and the page of contracts, so his picture goes on from the one to the other.
  const cover = at(Cover);
  const OnThePlan = byForm(Run, PhoneRun), BeforeTheAct = byForm(VideosPage, PhoneVideos);
  return {
    // The title as his video's cover (cover.tsx), and on the same page his sponsors' contracts, the first of a run on Hard.
    title: cover,
    // Between the Doorman's fight and SCP-3125's there is only the scene over the page (after.tsx), and nothing of a plan under it.
    run: (p) => (videosAsked(p.model).length > 0 ? <BeforeTheAct {...p} /> : pageObs(p.model)?.run.onward === undefined ? <OnThePlan {...p} /> : <div data-region="onward" style={{ position: "absolute", inset: 0, background: "var(--ground)" }} />),
    layer: layerOf,
    // The fight draws its own replay: it is told from the page after it by its cards and its ends (fight.tsx `endsNow`).
    fight: (p) => {
      useCardsNext(p.model);
      useTapePictures(p.model);
      const list = listAsked(p.model.obs);
      // Under the page a card opens to pick from, the fight stands as it is, out of reach.
      return (
        <>
          <div inert={list !== null} style={{ display: "contents" }}>
            <Fight {...p} dress={dress} />
          </div>
          {list !== null && <PickPage model={p.model} list={list} top={p.box.form === "phone" ? PHONE.bar : 0} send={p.send} />}
        </>
      );
    },
    reward: inPlace(Reward, PhoneReward),
    rest: inPlace(RestPage, PhoneRest),
    services: { fence: inPlace(Shop, PhoneShop), study: inPlace(byWork(Study), byWork(PhoneStudy)) },
    ending: at(EndingPages),
    deals: { ...DEALS_DRESS, Page: cover },
    // G2: past videos and the Site's book, opened from the cover (history.tsx).
    drawers: { [DRAWER.deck]: Deck, [DRAWER.map]: MapDrawer, [DRAWER.videos]: Videos, [DRAWER.book]: Book, [DRAWER.draw]: DrawDrawer, [DRAWER.discard]: DiscardDrawer },
    wide: [DRAWER.deck, DRAWER.videos, DRAWER.draw, DRAWER.discard],
    // The settings as his camera's own menu (camera-menu.tsx).
    settings: CameraMenu,
    corner: CornerSigns,
    sound: (p) => <SoundAlone box={p.box} signs={overOf(p.model) === "rested"} />,
    route,
    // A Rest the run went straight on from, over any page but the run's; then a scene the run plays now, until the
    // player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1).
    over: (m) => {
      if (atTheScene(m)) return { name: `after:${Math.min(4, m.scene + 1)}`, view: afterView, holds: true };
      const what = overOf(m);
      const holds = cameTo(m) ? { holds: true as const } : {};
      return what === "scene" ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView, ...holds } : what === "rested" ? { name: "rested", view: restedView, ...holds } : null;
    },
    // SHOOT IT AGAIN, from the blow that ends the run on (2026-12-23, as asked).
    ahead: (m) => (fell(m) ? "again" : null),
    stage: stageScene,
    // The fight's keys (E presses), on the fight alone.
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}
