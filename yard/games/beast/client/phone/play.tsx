// The fight on a phone held sideways (the YARD kit, beast stage 2, 2026-12-19): the parts the desk's fight draws
// (fight.tsx `Fight`), where phone/fight.tsx lays them, played by a finger.
//
// A tap on a hand card's tab picks it: it stands large over his side with all its words (`HeldFace`), and its forecast
// stands where it always does, on the lines, the cage's plate, his plate, his counts and under END TURN, all in sight. A
// tap on a thing's column then plays it there; a card that aims at no thing is played anywhere in the lit room. A tap on
// another card picks that one up; a tap anywhere else, or a second one on its tab, puts it back. A drag from a tab plays
// it where it is dropped. A finger held on a tab reads its card for as long as it is down, in the same place, and its
// forecast as a picked card's; lifted or slid off, the card is back in the hand and nothing is played. A finger held on
// the card picked, on its tab or on its face, opens all there is about it: the card's sheet, with the card made better.
// A tap on a sign of a column with no card picked explains that sign, and one anywhere else on it the thing; while a card
// is picked, a hold does.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { EncounterView, EnemyView, Game, Observation } from "../../../../packages/core/src/index.ts";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, FigureId, PlateModel, Point, Rect, ViewProps } from "../../../../packages/shell/src/game.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { useBesideArrow } from "../../../../packages/shell/src/ui/AimLayer.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { designPoint, designRect, drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { Fill } from "../../../../packages/shell/src/ui/plate/Fill.tsx";
import { IntentRow } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { StatusRow } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, OPENS_ONLY } from "../../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TIP_OVER, TIP_SPARE, TIP_PRESS_MS, TIP_SLOP, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { useAlong, useArrived } from "../../../../packages/shell/src/ui/presence.ts";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { openWhy } from "../../../../packages/shell/src/wiki/store.ts";

/** What takes its own tap while a card is picked: a control, the hand, the card itself, its sheet, and the lit room. */
const OWN_TAP = 'button, a, [data-zone="hand"], [data-card-read], [data-region="sheet"], [data-room-lit]';

/** What a dare is; each dare's own numbers are on its sign. */
const DARE_LINE = "A bet on your next door. Won, it pays prize money; lost, it costs the health it names.";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { PAN_X } from "../../../../packages/shell/src/theme/touch.ts";
import { look } from "../art.tsx";
import { listAsked } from "../card-now.ts";
import { Card, SignUntil, useCardPicture } from "../pictured.tsx";
import { STRUCK, barsGone, idleNow, MoreSigns, StampsOver, asksOf, usePlateSigns, CagePairs, CagePlate, CageCounts, Count, DareChips, ForfeitFlies, EndGives, LandsOn, doorsTip, COSTS_NOTHING, END_TURN_WORDS, endWords, hitOnly, CostsNothing, HOLD_WORDS, useEndGate, EndCostWords, IN_THE_AIR, endSays, endsAir, EndsAsSaid, gateLit, gateUp, EXACT, heldOffLine, frightLine, playNow, pushOfLine, CLASS_NAME, FreeCards, FREE_TIP, NextUp, freeNow, nothingLeft, EndFace, signMarks, barsMore, Brink, takesHalf, useEndPointed, WARN, doorsOther } from "../cage.tsx";
import { OneMore, useCall } from "../video-call.tsx";
import { LastOpens, LastSigns, roomGoes, signsStand } from "../last-signs.tsx";
import { NameSign } from "../name-sign.tsx";
import { downTo, faceAcross, liesIn } from "../skin/pictures.ts";
import { CHALK, HOLDS, PALETTE, READ, useLarger, withoutLoud } from "../skin.tsx";
import { widthOf } from "../letters.ts";
import { struck } from "../../../../packages/shell/src/ui/struck-out.tsx";
import { useTextFactor, useTextPx } from "../../../../packages/shell/src/ui/text-px.ts";
import { healthPx } from "../battery.tsx";
import { StripEnd, useBetterHeard } from "../black-bar.tsx";
import type { Dress } from "../dress.tsx";
import { PhoneFinder, Shade } from "../finder.tsx";
import { HANGS, Peg, Rail, useSwings } from "../rail.tsx";
import type { DoorsDo } from "../../mechanics/cage/gate.ts";
import { OnLens } from "../on-lens.tsx";
import { OwnDoor } from "../own-door.tsx";
import { floorOf, litBy } from "../skin/brush.ts";
import { stoodOn } from "../skin/cage-back.ts";
import { givenBack } from "../dress.tsx";
import { FallenSpots } from "../fallen.tsx";
import { fewerSaid, NextFewer, goesFrom, goesOn, scriptRoom, ringInside, takesDrop, targetsOf, AimRing, ChoicePrompt, DrawnBox, FloorOn, ForfeitNote, Ghost, HeroAfter, InAir, LeftBehind, OutCards, PILE_OPENS, PRIZE_LINE, RestedNote, RoomLit, asksWhy, choiceSays, deadLine, dropKey, playsAt, endsNow, figureLine, comingLine, expectedSays, ComingSigns, playSays, playsOf, takesThing, whyReason, CardBox, NumbersOf, insideOf, boxSpot, figureBox, playsLeft, playsLeftTip, owedStill, cardNamed, ShutCells, cellBoxOf, turnOver, placedAs, nextPlace, InFront, saysWhyAt, staysOutOn, ringAround } from "../fight.tsx";
import { Fear } from "../low-health.tsx";
import { RoomQuiet } from "../room-quiet.tsx";
import type { FreePlay, HandChoice, LensSpot, Places, Rings } from "../fight.tsx";
import { RowName } from "../plus.tsx";
import type { Asked, BeastObs, CageThing, CageTurn, CardPick, DareView, Free, Model, PlayPreview, Shape, ThingMark, EndsProps } from "../shape.tsx";
import { ownSign, wornBy } from "../plate-signs.ts";
import { rodsOf, CONTROL, DRAWER, DROP, HERO, TAKES_THING, VALUE, ZONE, dueOf, lostBy, thingFigure } from "../shape.tsx";
import { blowOf, blowOn, withSteps } from "../from-far.ts";
import { snapsNow, staysFor, withEye } from "../its-eye.ts";
import type { HandCard, comersOf, comingOf } from "../table.tsx";
import { NO_WIN, NO_WIN_W, NoWinTab, noWinOf } from "../dare-no-win.tsx";
import type { NoWin } from "../dare-no-win.tsx";
import { OUT_CARD, holdOut, atTheDoor, signNow, turnToEnd, betOf, platesRule, cageOf, encounterOf, enemyShown, expectedFigure, expectedOf, faceOf, fallenOf, fightCut, handNumbers, intentOf, keeperOf, hushedNow, loudNow, hoverSays, traitsLine, thingNow, caughtByEvery, signAfter, withTaken, changing, hisCell, withHarder, sprungNow, offFilm, endPaid, hisLamps, signGoes, cardGlyph } from "../table.tsx";
import type { PhoneFightLayout } from "./fight.tsx";
import { CAPTION_PX, END_ROW, beyondRow, HELD_PX, TAB_IN, TAB_LINE, TAB_MARKS_H, TAB_PAD, TAB_SAYS_W, TAB_TOP, TAB_TRAY, captionHolds, cornerOf, endRow, halfRow, heldFace, phoneFallenSpot, phoneHandSlots, tabName, tabNamePx } from "./fight.tsx";
import { movedTo } from "../../../../packages/shell/src/ui/hand/order.ts";
import { Deeds } from "../deeds.tsx";
import { TRAY } from "../tray.ts";
import type { OverPlace, OwnHand } from "../own-hand.ts";
import { goesAlong, placesOver } from "../own-hand.ts";
import type { LineChip } from "./marks.tsx";
import { TabMarks, chipRows, lineChips } from "./marks.tsx";
import type { Drawn, Listed } from "./parts.tsx";
import { PhoneSheet, PhoneStyle, box, drawnIn, listedWords, signAt } from "./parts.tsx";
import type { HeldRead, ReadRow } from "./press.ts";
import { alongRow, holdReads, opensPage } from "./press.ts";
import { TEXT_LEAST, BAR_H, TAP, lineH, textW } from "./rect.tsx";
import { useSaid } from "./words.tsx";
import { Fingers, Rot, SinksTab, Sunk, behindAt } from "../behind.tsx";
import { FITS_W, FitsTab, PhoneSlip, fitsSlip } from "../slip.tsx";
import type { BarsThen, OverAgain, Signed, SignsProps } from "../signs.tsx";
import { SmallFry } from "../fry-signs.tsx";
import { Alone, AtTheDoor, ComesBack, Due, GetsOut, Houses, IN_THE_ROOM, LetsOut, Machine, Misses, NewBars, OtherDoorway, OutAtTheGate, Prices, Pulls, SEEN_SAYS, SEEN_W, SeenTab, StepsBack, Threads, WayHome, WhoGoes, aloneNow, clerksIn, cutOf, doorGivesNow, doorwayOf, endingOf, endsHeld, hatOf, overAgain, overAgainTab, slipRed, sureOf, spareOf, wishOf } from "../signs.tsx";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../../packages/shell/src/stage/timing.ts";
import { PhoneHeld, channelOf } from "./views.tsx";
import { BAR_ITEM, phoneBar } from "./bar.tsx";
import { OfferFan } from "../offer.tsx";
import { mayBeMore, pricedEnd, walksFree } from "../../mechanics/cage/end-words.ts";
import { offerTip } from "../../mechanics/cage/pay-words.ts";
import { PILE_TIPS, pileTip, trayTip } from "../../mechanics/cage/pile-words.ts";
import type { Door } from "../door.tsx";
import { CageBars, Slammed, filled, overHim, rising, useRises } from "../door.tsx";
import { ChainedBody, Chains, cageBow, chainedBox, chainedNow, chainedSays, comesUp } from "../chained.tsx";
import { ThrownLock } from "../thrown.tsx";
import type { Tally } from "../pay.tsx";
import { CoinsFly, mouthOf } from "../coins.tsx";
import { CageSlips, CountPay, backIn, bonusWon, payRows } from "../pay.tsx";
import { HomeSign, Mores, RungTag, idleSign, rungRows, sleepRows } from "../one-hand.tsx";
import type { RoomNow } from "../one-hand.tsx";
import type { Room } from "../aim.ts";
import { landsAt, plateUnder, roomOf, thingAt } from "../aim.ts";
import { CardArrow } from "../arrow.tsx";
import { behindCount } from "../behind.ts";
import { VideoItem } from "../video-corner.tsx";
import { MARKED_W, MarkedTab } from "../video-marked.tsx";
import { gameAt } from "../acts.ts";
import { GivesWay } from "../gives-way.tsx";
import { HisLights } from "../his-lights.tsx";
import { Films } from "../filming.tsx";
import { Lamps } from "../lamps.tsx";
import { comesInDark } from "../all-along.ts";
import { Palm } from "../palm.tsx";
import { TheFurnace } from "../furnace.tsx";
import { awaited, useAwaited } from "../quiet.ts";
import type { Come } from "../first-use.ts";
import { unlessCome } from "../first-use.ts";
import type { Awaited } from "../quiet.ts";
import { Tape } from "../tape.tsx";
import { ScriptOver, inCut, GateSays } from "../script-stage.tsx";
import { RoomSays } from "../room-says.tsx";
import { holdsOne } from "../../mechanics/cage/deals.ts";
import { deckSays } from "../bag.tsx";
import { foePage, thingAttr, thingPage } from "../wiki.tsx";
import { enamel, inTheDark } from "../enamel.tsx";
import { MAIN_KEY } from "../keys.ts";

type Props = ViewProps<Shape>;

/** What the desk's fight works out for the page (fight.tsx `Fight`), handed to the phone's. */
export type PhoneFightBits = {
  readonly m: Model;
  readonly send: Props["send"];
  /** Told which end's key a finger is held on. */
  readonly pointEnd: NonNullable<EndsProps["point"]>;
  readonly dress: Dress | null;
  readonly l: PhoneFightLayout;
  readonly o: BeastObs;
  readonly enc: EncounterView;
  readonly dealt: boolean;
  readonly cage: CageTurn["cage"] | null;
  /** He hides in the cage, and nobody has run in: it stands over him (door.tsx `overHim`). */
  readonly hides: boolean;
  readonly dare: DareView | null;
  readonly shownTurn: CageTurn | null;
  readonly aimKeys: readonly { readonly key: ActionKey; readonly target: number | null }[];
  readonly freeAim: FreePlay | null;
  readonly preview: PlayPreview | null;
  /** What the turn's end does to the Doorman by his own doors (own-door.tsx), `faint` where only the card held brings it. */
  readonly doors: (DoorsDo & { readonly faint: boolean }) | null;
  readonly barsThen: BarsThen;
  /** Who stands where in the hand's row (fight.tsx `inRow`), the desk's too. */
  readonly row: readonly (HandCard | undefined)[];
  /** The hand as he has laid it (own-hand.ts), the same for what is let go later, and which of its places a card in the air is over: the tabs say it. */
  readonly own: OwnHand;
  readonly ownNow: { readonly current: OwnHand };
  readonly overRow: { current: OverPlace };
  /** The hand the turn's is being dealt to (fight.tsx `dealtTo`). */
  readonly dealtHand: readonly HandCard[];
  /** The things the card held misses whole, by uid. */
  readonly missed: readonly number[];
  /** What the card picked up would do, told before it is over a thing (signs.tsx `fatesOf`): the followers that stay wherever it goes. */
  readonly stays: readonly number[];
  /** Whom its aim would go over (signs.tsx `Fates.over`). */
  readonly aimOver: readonly number[];
  /** What each loose thing asks of the card held, where that pays one to come in, by the one it is aimed at (`CageTurn.asked`). */
  readonly asked: Readonly<Record<string, Asked>>;
  /** Whoever steps back into the cage with the card held, each where it stands in its cell. */
  readonly back: readonly Rect[];
  /** The bare stage, where it takes the card dragged for the one loose thing there is (fight.tsx). */
  readonly takesAll: { readonly rect: Rect; readonly over: boolean } | null;
  /** SCP-914 where it stands loose, and a card of his small, for its booths (signs.tsx `Machine`). */
  readonly machines: readonly Signed[];
  /** Every thing on the stage as the signs in the room read it (signs.tsx). */
  readonly signed: readonly Signed[];
  readonly small: SignsProps["small"];
  /** The room, where it is one hand long, as the replay has it (table.tsx `roomNow`). */
  readonly room: RoomNow | undefined;
  /** The plays of the card held, or the one it is held over (fight.tsx). */
  readonly heldPlays: readonly (PlayPreview | null)[];
  /** Which cards of the hand are pale by somebody's rule (fight.tsx `palesIn`). */
  readonly pales: (h: HandCard, aimed: boolean) => boolean;
  readonly aimedAt: (uid: number) => PlayPreview["things"][string] | null;
  /** The page with the numbers of his hand as they land on the thing a finger is on (engine.tsx `pointedAt`). */
  readonly onIt: BeastObs;
  /** The card held calms something in the cage: each thing in there then shows the panic it keeps. */
  readonly calming: boolean;
  readonly pick: CardPick | null;
  readonly pickOn: readonly number[];
  readonly things: readonly (Pick<EnemyView, "intent"> & { readonly uid: unknown; readonly name: string; readonly enemy: unknown })[];
  readonly caged: readonly { readonly uid: number; readonly name: string; readonly enemy: string }[];
  readonly said: readonly { readonly by: string | null; readonly text: string }[];
  readonly held: { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null; readonly out: readonly HandCard[]; readonly exhausted: number | null; readonly box: readonly HandCard[] };
  /** Which piles have come, and UNDO (first-use.ts). */
  readonly come: Come;
  readonly heroModel: PlateModel;
  readonly landed: { readonly n: number; readonly line: string } | null;
  readonly choice: HandChoice | null;
  readonly done: ActionKey | null;
  readonly enemyOf: (uid: number) => string;
  readonly inCage: number;
  /** Its door would burst it, as the turn stands or with the card held played; and it has, in the turn's end that is playing. */
  readonly tight: boolean;
  readonly burst: boolean;
  /** The counting of what a cell just shut pays, and the observation the bar's counts are drawn from as it is counted. */
  readonly tally: Tally | null;
  /** What the bar reads, and its dress: its counts wait until the fight is won. */
  readonly barObs: BeastObs;
  readonly barDress: Dress | null;
  /** The things still to come (table.tsx `comingOf`). */
  readonly coming: ReturnType<typeof comingOf>;
  /** The same with whoever steps in at the side door as the step plays (table.tsx `comersOf`). */
  readonly comers: ReturnType<typeof comersOf>;
  /** Each of them as it will stand there, and whether they come in as this turn ends (table.tsx `comersStand`, `comesNow`). */
  readonly comerThings: ReadonlyMap<number, CageThing>;
  readonly comesIn: "comes" | "held" | null;
  readonly played: Game;
  readonly theatre: boolean;
  readonly lens: LensSpot | null;
  readonly firstOn: string | null;
  /** A card that aims at no thing is picked or dragged: the whole room is lit, and a tap anywhere in it plays the one picked. */
  readonly lit: boolean;
  /** What it is for, each lit (fight.tsx `goesOn`); null for a card that aims, and for none. */
  readonly on: ReturnType<typeof goesOn> | null;
  /** It is over the room, where it would be played; and whether a card would be played on this thing from where it is. */
  readonly overRoom: boolean;
  readonly isOver: (uid: number) => boolean;
  /** Each figure's own box, as it is drawn now (aim.ts `bodies`). */
  readonly body: ReadonlyMap<FigureId, Rect>;
  readonly turnKey: string;
  readonly lineOf: (uid: number) => CageThing | null;
  /** A finger or the mouse is on this thing, or off it: the whole page then shows the picked card played on it. */
  readonly over: (uid: number) => (on: boolean) => void;
  /** The things the card picked or dragged has a ring on (fight.tsx `Rings`). */
  readonly rings: Rings;
  /** The Fright the turn's end gives a thing (fight.tsx). */
  readonly givesTo: (uid: number) => number;
};

/** The room round the cards that come back for the ring about them. */
const RING_ROOM = 8;

/** Whether the step being replayed gives back a card played before it this turn (Just a Rehearsal). */
const givesBack = (m: Pick<Model, "shown" | "obs">): boolean => {
  const hand = new Set(encounterOf(m.obs as BeastObs | null)?.hand.map((h) => h.uid as unknown as number));
  return m.shown !== m.obs && ((m.shown as BeastObs | null)?.out ?? []).some((uid) => hand.has(uid));
};

/** The columns stand over what they read, under the hand, the band and the sheet. */
const Z_COLUMNS = "calc(var(--z-live) + 2)";
/** A line's folded signs (`MoreSigns`) are a finger's own, over the column that takes every other tap there. */
const Z_MORE = "calc(var(--z-live) + 3)";
/** The room a line's top edge keeps at its right end for the mark of what is folded. */
const MORE_W = 30;

/**
 * The ghost a tab's drag carries: a small card over the finger, so the finger hides none of it: its name and its picture.
 * Regression (2026-12-23, a fight played by finger): its words at 12 px stood cut in two at its foot, on half the cards.
 */
export const TAB_GHOST = { w: 84, h: 119 } as const;
/** How far a tab picked, or aimed, stands over its row. */
const TAB_UP = 4;

export function PhoneFight(props: { readonly bits: PhoneFightBits }) {
  const b = props.bits;
  const { m, send, l, o, enc, dress } = b;
  const he = changing(m), nameHung = signNow(m, enc.case.id as string);
  // The door that wins the fight is shutting on what stands in the cage.
  const shutting = l.things.some((t) => t.stand === "cage" && b.caged.some((c) => c.uid === t.uid));
  // Where a cell just shut is on its way from the cage's place to its own.
  const [door, setDoor] = useState<Door>(null);
  const aim = m.aim;
  const blockWords = useStore().game.words.block;
  useBetterHeard(levelOf(m.shell.settings.motion) === "off" ? null : (m.told?.better ?? null));
  // A card read without being picked (one that cannot be played now): it stands large as a picked one does.
  const [reading, setReading] = useState<number | null>(null);
  // The card a finger is held on.
  const [heldOn, setHeldOn] = useState<number | null>(null);
  // The card whose sheet stands open over the page, and that a hold opened it: the lift of that finger is no tap.
  const [sheet, setSheet] = useState<number | null>(null);
  const heldOpen = useRef(false);
  const latest = useRef(m);
  latest.current = m;
  const hand = b.held.hand;
  const inHand = (uid: number | null): HandCard | null => (uid === null ? null : (hand.find((h) => h.uid === uid) ?? null));
  // A card that leaves the hand takes its face and its sheet with it.
  useEffect(() => {
    if (reading !== null && inHand(reading) === null) setReading(null);
    if (sheet !== null && inHand(sheet) === null) setSheet(null);
    if (heldOn !== null && inHand(heldOn) === null) setHeldOn(null);
  });
  // The card aimed at a thing with the finger: its tab stays where it is, a little up, and the arrow goes from there.
  const uidAimed = () => { const s = drags.get(); return s?.aims === true ? s.uid : null; };
  const aiming = useSyncExternalStore(drags.subscribe, uidAimed, uidAimed);
  const aimsFrom = useRef<Rect | null>(null);
  // The thing it goes to, let go now.
  const uidOn = () => { const s = drags.get(); return s?.aims === true && s.over !== null ? goesFrom(latest.current.legal, s.uid, s.over, false) : null; };
  const goesOnto = useSyncExternalStore(drags.subscribe, uidOn, uidOn);
  const inRoom = useRef<Room>(null!);
  inRoom.current = roomOf(l, l.hand.y, b.body);
  const act = (key: ActionKey) => send({ kind: "act", key });
  const picked = inHand(aim) ?? inHand(reading);
  const drop = () => {
    pick(null);
  };
  /** Picks a card, reads one that cannot be played, or puts down what is picked. */
  const pick = (uid: number | null) => {
    const now = latest.current;
    const plays = uid !== null && playsOf(now.legal, uid).length > 0;
    setReading(plays ? null : uid);
    if (plays) send({ kind: "local", msg: { t: "aim", card: uid } });
    else if (now.aim !== null) send({ kind: "local", msg: { t: "drop" } });
  };
  const tap = (h: HandCard) => {
    if (b.choice === null) pick(aim === h.uid || reading === h.uid ? null : h.uid);
  };
  // A card held is read, not picked, and so is each the finger slides to: what was picked before is picked again as it goes.
  // The one picked stands read already: held, it opens its sheet.
  const readHeld = (h: HandCard): TabRead => {
    const was = aim ?? reading;
    if (h.uid === was) return { ...holdsPicked, along: () => {}, lift: (_uid, e) => liftRead(h.uid, e) };
    let now = was;
    const along = (uid: number): void => {
      setHeldOn(uid);
      if (b.choice === null && uid !== now) pick(uid);
      now = uid;
    };
    return {
      show: () => along(h.uid),
      along,
      lift: liftRead,
      done: () => {
        setHeldOn(null);
        if (b.choice === null && now !== was) pick(was);
      },
    };
  };
  const dragFrom = (h: HandCard) => (e: PointerEvent<HTMLElement>) => void liftTab(h.uid, e.currentTarget, e.nativeEvent);
  /** A card a finger read and goes up out of the row with is lifted off the middle of its tab, wherever that finger held. */
  const liftRead = (uid: number, { pointerId, pointerType, clientX }: globalThis.PointerEvent): boolean => {
    const tab = document.querySelector<HTMLElement>(`[data-tab][data-card-uid="${uid}"]`);
    if (tab === null) return false;
    const r = tab.getBoundingClientRect();
    return liftTab(uid, tab, { button: 0, isPrimary: true, pointerId, pointerType, target: null, clientX: Math.max(r.left, Math.min(r.right, clientX)), clientY: (r.top + r.bottom) / 2 });
  };
  /**
   * What a card aimed is over there, the bare stage only where that sends it on to its one thing: so where the arrow's head
   * is over bare floor, the finger under it still tells. Regression (2026-12-24): with three things to go to, a
   * finger on the upper corner of one was on nothing, for the head stood over that on the wall.
   */
  const onThing = (uid: number, on: string | null): string | null => (on === DROP.stage && goesFrom(latest.current.legal, uid, on, false) === null ? null : on);
  /** Starts a card's drag off its tab, to be played or laid at another place of the row; false where it can be neither. */
  const liftTab = (uid: number, tab: HTMLElement, event: Parameters<typeof startDrag>[0]["event"]): boolean => {
    const plays = playsOf(latest.current.legal, uid);
    if ((plays.length === 0 && !b.own.ordered) || b.choice !== null) return false;
    const t = designRect(tab), aimed = takesThing(plays);
    aimsFrom.current = { ...t, y: t.y - (tab.getAttribute("aria-pressed") === "true" ? 0 : TAB_UP) };
    startDrag({
      uid,
      from: ZONE.hand,
      event,
      card: { x: t.x + t.w / 2 - TAB_GHOST.w / 2, y: t.y - TAB_GHOST.h - 8, w: TAB_GHOST.w, h: TAB_GHOST.h },
      blocked: () => latest.current.shell.replayKind === "other",
      ...(aimed ? { aims: true, over: (x: number, y: number, _low: number | null, _reach: number, finger: Point) => (finger.y >= l.hand.y ? null : onThing(uid, landsAt(inRoom.current, { x, y }, targetsOf(plays)))) } : {}),
      ...(b.own.ordered ? { away: true, along: goesAlong(l.hand.y) } : {}),
      takes: (target) => playsAt(latest.current.legal, uid, target),
      onDrop: (c, target, at) => {
        const to = target === null ? b.overRow.current(at) : null;
        if (to !== null) b.ownNow.current.lay(movedTo(b.ownNow.current.laid, c, to));
        const r = dropKey(latest.current.legal, c, target);
        if (r === null) return "none";
        if ("why" in r) {
          saysWhyAt(staysOutOn(latest.current, c, target) ?? r.why, at.at ?? at);
          return "none";
        }
        act(r.key);
        return "taken";
      },
    });
    return true;
  };
  const thingCol = (uid: number | null) => (uid === null ? null : (l.phone.columns.find((c) => c.id === thingFigure(uid))?.r ?? null));
  /** The ring round a thing: all that is drawn of it, and its column. */
  const ringOf = (uid: number | null) => { const col = thingCol(uid); return col === null ? null : ringAround(b.body.get(thingFigure(uid!)) ?? col, col, 0); };
  const toEnd = turnToEnd(m), ends = toEnd === null ? [] : endsNow(toEnd, m.legal);
  // What the things' rules do as the turn ends, as it stands and with the card held played.
  const signsNow = b.shownTurn?.signs ?? [], signsThen = endsHeld(b.heldPlays, signsNow);
  const alone = aloneNow(b.heldPlays, b.shownTurn), doorGives = doorGivesNow(b.heldPlays, b.shownTurn, m.told);
  // The signs over the things stand under the line that asks him for a card while it is there. Regression (a player, 2026-12-28): a machine's dial lay on
  // "First card next turn". The dial stands there in every fight and never moves for the line.
  const under = underSaid(l), signsIn = b.choice === null ? l.stage : under;
  const hero = l.stands.get(HERO)!;
  const hides = b.hides && door === null, cageAt = hides ? overHim(l.cage, hero, l.stage) : l.cage;
  const large = heldFace(l), comesBy = { x: large.x + large.w + RING_ROOM + 4, y: large.y + RING_ROOM };
  const cut = fightCut(m, l);
  const chained = chainedNow(b.m, b.cage), beside = insideOf(l).length > 0, opens = sprungNow(b.m) === "still";
  const backdrop = look.backdrop(b.enc.case.id as string);
  const sheetCard = inHand(sheet);
  const heldCard = inHand(heldOn);
  // The one card that stands large: under a finger, or picked. Told twice, by a strip over the top too, until 2026-12-23.
  const read = heldCard ?? (b.choice === null ? picked : null);
  const dead = (h: HandCard): string | null => (playsOf(m.legal, h.uid).length === 0 ? deadLine(h, gameAt(o)).line : null);
  const noWin = (h: HandCard) => noWinOf(betOf(o, h), b.dare, b.enc.enemies);
  /** What a finger held on a card says beside it: that it stays, on Mr. Deeds' tray, that it has been seen before, that its dare can't be won. */
  const heldSays = (h: HandCard): string | null => {
    const lost = noWin(h);
    const by = b.own.tray === h.uid ? keeperOf(o) : null;
    return [...(by === null ? [] : [trayTip(by.name, true, b.own.ordered).line]), ...(b.cage?.seen?.includes(h.uid) === true ? [SEEN_SAYS] : []), ...(lost === null ? [] : [`${NO_WIN}. ${lost.line}`])].join(" ") || null;
  };
  const openSheet = () => {
    heldOpen.current = true;
    setSheet(picked?.uid ?? null);
  };
  const holdsPicked = opensPage(openSheet, () => setSheet(null));
  // The corner holds the notes (a rest's heal, a dare forfeited) over the dares when both are drawn.
  const noted = m.rest !== null || b.landed !== null;
  const notesR: Rect = noted && b.dare !== null ? { ...l.notes, h: 24 } : l.notes;
  const daresR: Rect = noted ? { ...l.dares, y: l.dares.y + 26, h: Math.max(24, l.dares.h - 26) } : l.dares;
  const talkRoom = scriptRoom({ m, l, things: b.things, enemyOf: b.enemyOf, g: b.played, dares: b.dealt && b.dare !== null && b.dare.open.length + b.dare.due.length + o.owed.length > 0 ? daresR : null });
  return (
    <div
      data-region="fight"
      data-form-phone=""
      {...(levelOf(m.shell.settings.motion) === "off" ? {} : roomGoes(m.told?.opens?.on))}
      style={{ position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none", ...litBy(backdrop), ...(m.told?.opens === undefined ? inCut(cut) : {}) }}
      onPointerDownCapture={() => void (heldOpen.current = false)}
      // A card picked is put back by a tap on whatever it can't go to (as asked, 2026-12-23); what is a control does its own.
      // A tap beside a thing the card can go to, or on its figure where a crowd's column is its line alone, is on that thing.
      onClick={(e) => {
        if (picked === null || b.choice !== null || heldOpen.current || (e.target as Partial<Element> | null)?.closest?.(OWN_TAP) != null) return;
        const uid = aim === null ? null : thingAt(inRoom.current, designPoint(e.clientX, e.clientY), targetsOf(b.aimKeys));
        const on = b.aimKeys.find((k) => k.target !== null && k.target === uid);
        if (on !== undefined) act(on.key);
        else drop();
      }}
    >
      <PhoneStyle />
      <FightCorners bits={b} />
      {dress?.foot !== undefined && <div aria-hidden="true" style={{ position: "absolute", left: l.stage.x, top: l.stage.y + l.stage.h, width: l.stage.w, height: 0, pointerEvents: "none" }}>{dress.foot(l.stage.w)}</div>}
      <FloorOn backdrop={backdrop} stage={l.stage} window={l.window} radius={dress?.frame.radius ?? 0} />
      <Shade ground={floorOf(backdrop).far} w={l.size.w} words={PHONE.bar} gap={false} />
      <RoomQuiet />
      <Fear hp={b.heroModel.hp} max={b.heroModel.maxHp} bars={b.cage?.bars ?? 0} />
      <div data-drop={DROP.stage} aria-hidden="true" style={{ ...box(l.stage), pointerEvents: "none" }} />
      {b.lit && <RoomLit rect={{ x: l.stage.x, y: l.stage.y, w: l.stage.w, h: l.bandTop - l.stage.y }} over={b.overRoom} whole={b.on!.things.length > 0} onClick={() => b.freeAim !== null && act(b.freeAim.key)} />}
      {b.takesAll !== null && <RoomLit {...b.takesAll} whole takes />}
      {nameHung !== null && <NameSign key={nameHung} m={m} l={l} kase={enc.case.id as string} name={nameHung} then={b.preview} held={b.heldPlays.length > 0} />}
      {b.on?.him === true && <AimRing figure={HERO} box={l.phone.heroColumn} over={b.overRoom} />}
      {b.on?.cage === true && <AimRing figure="cage" box={hides ? cageAt : l.phone.cageColumn} over={b.overRoom} />}
      {/* The cards of this turn that a card held takes back: on a phone they lie in their pile, and are seen only then, beside the card held. Regression (its own look, 2026-12-24): over the pile that card lay on them. */}
      {b.preview?.comesBack !== undefined && <OutCards cards={b.held.out} rect={{ x: comesBy.x, y: comesBy.y, w: OUT_CARD.w, h: OUT_CARD.h }} o={o} opens={l.phone.cageColumn.x + l.phone.cageColumn.w - comesBy.x} back={b.preview.comesBack} picks={b.preview.picks} held={b.on?.cards === true ? { over: b.overRoom } : null} style={{ pointerEvents: "none", zIndex: "var(--z-live)" }} />}
      {b.lens !== null && <OnLens lens={b.lens} first={b.firstOn} onLands={() => send({ kind: "local", msg: { t: "heard", what: "marks" } })} />}
      {l.camera.w > 24 && <DrawnBox svg={look.camera({ w: l.camera.w, h: l.camera.h })} w={l.camera.w} h={l.camera.h} attrs={{ "data-camera": "" }} style={{ position: "absolute", left: l.camera.x, top: l.camera.y }} />}
      <PhoneFallen bits={b} />
      <NumbersOf figure={HERO} box={figureBox(hero, "")} />
      <div data-read-by-column="" style={{ pointerEvents: "none" }}>
        {b.heroModel.statuses.length > 0 && <div className="plate" style={{ position: "absolute", left: l.heroPlate.x, top: l.heroPlate.y - 26, padding: 2 }}><StatusRow figure={HERO} statuses={b.heroModel.statuses} u={PHONE.u} /></div>}
      </div>
      {noted && (
        <div style={{ ...box(notesR), display: "flex", alignItems: "flex-start", justifyContent: "flex-end", flexWrap: "wrap", gap: 4, zIndex: "var(--z-live)", pointerEvents: "none" }}>
          <RestedNote heal={m.rest} style={{ fontSize: 13, padding: "0 8px" }} />
          <ForfeitNote landed={b.landed} style={{ fontSize: 13, padding: "0 8px" }} />
        </div>
      )}
      <style>{platesRule(m)}</style>
      {b.dealt && <HeroAfter preview={b.preview} cage={b.cage} block={m.view?.encounter?.block ?? enc.block} hp={m.view?.hp ?? b.o.run.hp} rect={l.after} px={healthPx(PHONE.u)} stacked />}
      {/* What a column reads (his counts, the corner's dares, the cage's plate) is read by its column's tap: under a finger
          these are words, not presses. */}
      <div data-read-by-column="" style={{ pointerEvents: "none" }}>
        <CardBox cards={b.held.box} next={b.dealt ? (b.cage?.nextHand ?? null) : null} spot={boxSpot(l, true)} o={o} />
        {b.dealt && b.cage !== null && <CageCounts cage={b.cage} chalk={b.shownTurn?.chalk ?? 0} box={l.counts} preview={b.preview} held={o.hype} />}
        {b.dealt && b.dare !== null && <DareChips dare={b.dare} things={b.enc.enemies} owed={owedStill(o, m.view?.encounter?.turn ?? enc.turn)} box={daresR} told={m.told?.dares ?? []} landed={m.told?.forfeits?.length ?? 0} hand={b.held.hand.length} stuck={b.shownTurn?.stuck === true} then={b.preview?.dares} />}
      </div>
      {b.dealt && <StepsBack things={b.signed} back={b.back} cage={l.cage} stage={l.stage} u={0.6} />}
      <div data-read-by-column="" style={{ pointerEvents: "none" }}>
        <ShutCells m={m} l={l} enemyOf={b.enemyOf} g={b.played} cage={b.dealt ? b.cage : null} preview={b.preview} door={door} onDoor={setDoor} onHeard={(what) => send({ kind: "local", msg: { t: "heard", what } })} tally={b.tally} burns={endingOf("burns", signsThen, signsNow)} />
      </div>
      {chained !== null && !b.theatre && <ChainedBody x={chained} cage={l.cage} top={BAR_H} strains={b.tight} beside={beside} comes={comesUp(m)} />}
      <div style={{ ...box(cageAt), zIndex: 1, pointerEvents: "none", ...(door === "there" ? { opacity: 0 } : {}) }}>
        {shutting ? (
          <>
            <Slammed size={l.cage} big={b.tally?.big ?? 0} his={hisCell(m)}>
              {hisCell(m) !== "open" && <DrawnBox svg={look.cell({ w: l.cage.w, h: l.cage.h })} w={l.cage.w} h={l.cage.h} attrs={{ "data-open-cage": String(b.inCage) }} />}
            </Slammed>
            {b.tally !== null && <CountPay tally={b.tally} at={{ x: l.cage.w / 2, y: l.cage.h * 0.05 }} />}
          </>
        ) : (
          <CageBars size={{ w: cageAt.w, h: cageAt.h }} x={cageAt.x} over={hides} onRolls={(what) => send({ kind: "local", msg: { t: "heard", what } })} inside={insideOf(l)} onLands={() => send({ kind: "local", msg: { t: "heard", what: "lands" } })} tight={b.tight} burst={b.burst} {...rodsOf(b.cage)} more={b.cage === null ? 0 : barsMore(b.cage, b.preview)} on={door === "there" ? null : stoodOn(cageAt, l.stage)} onRod={(step) => send({ kind: "local", msg: { t: "heard", what: "rod", step } })} attrs={{ "data-open-cage": String(b.inCage) }} />
        )}
      </div>
      {chained !== null && (opens || (chained.goes !== true && !shutting && (door !== "there" || comesUp(m)))) && (
        <div data-read-by-column="" style={{ pointerEvents: "none" }}>
          <Chains x={chained} comes={comesUp(m)} opens={opens} cage={l.cage} top={BAR_H} u={0.8} theatre={b.theatre} beside={beside} bow={cageBow(b.tight, b.burst)} />
        </div>
      )}
      {b.theatre && <InFront stage={l.stage} lamps={hisLamps(m)} />}
      {chained !== null && <ThrownLock x={chained} cage={l.cage} bow={cageBow(b.tight, b.burst)} theatre={b.theatre} stands={l.stands} />}
      <HisLights m={m} l={l} />
      <GivesWay m={m} l={l} />
      {/* Under every number of the page. */}
      {aiming !== null && aimsFrom.current !== null && b.preview?.back === true && <WayHome cage={l.cage} card={aimsFrom.current} stage={l.stage} u={0.6} />}
      {aiming !== null && aimsFrom.current !== null && <CardArrow uid={aiming} card={aimsFrom.current} goes={(over) => ringOf(goesFrom(m.legal, aiming, over, false))} small />}
      {b.dealt && b.cage !== null && (
        <div data-read-by-column="" style={{ pointerEvents: "none" }}>
          {b.cage.oneHand !== undefined && <Mores cage={b.cage} turn={b.shownTurn} plays={b.heldPlays} feetOf={(uid) => l.signs.get(uid) ?? null} />}
          {!hides && <OfferFan offer={b.cage.offer} preview={b.preview} boxOf={(on) => (on === "cage" ? l.cage : door !== null ? null : cellBoxOf({ m, l, enemyOf: b.enemyOf, g: b.played }, on))} />}
          {b.cage.pairs !== undefined && !shutting && door !== "there" && <CagePairs cage={b.cage} preview={b.preview} rect={l.cage} things={l.things} />}
          {!comesInDark(m) && (
            <CagePlate cage={b.cage} box={l.plate} preview={b.preview}>
              <CageSlips cage={b.cage} rect={l.cage} plate={l.plate} preview={b.preview} open={!shutting && door !== "there"} won={bonusWon(m)} tight={b.tight} burst={b.burst} />
              {!shutting && door !== "there" && b.cage.oneHand !== undefined && <RungTag room={b.cage.oneHand} plays={b.heldPlays} rect={l.cage} plate={l.plate} />}
            </CagePlate>
          )}
          {!shutting && door !== "there" && b.barsThen.counted !== undefined && (b.preview === null || b.barsThen.then) && <NewBars n={b.barsThen.bars - b.barsThen.counted.bars} old={b.barsThen.counted.bars} who={b.barsThen.counted.by} faint={b.barsThen.then} cage={l.cage} u={0.8} />}
          {!shutting && door !== "there" && <AtTheDoor things={b.signed} kase={b.enc.case.id as string} him={atTheDoor(b.cage, m)} does={b.preview?.does ?? sureOf(b.heldPlays)} cage={l.cage} stage={signsIn} u={0.7} />}
          {!shutting && door !== "there" && <WhoGoes things={b.signed} preview={b.preview} stays={b.stays} back={b.back} cage={l.cage} stage={signsIn} u={0.6} />}
          {!shutting && door !== "there" && <Houses things={b.signed} preview={b.preview} cage={l.cage} stage={signsIn} u={0.7} />}
          {!shutting && door !== "there" && <Prices things={b.signed} asked={b.asked} stage={signsIn} u={0.7} />}
          {!shutting && door !== "there" && <GetsOut things={b.signed} preview={b.preview} cage={l.cage} stage={signsIn} u={0.7} card={44} />}
          {!shutting && door !== "there" && <LetsOut things={b.signed} preview={b.preview} stage={signsIn} u={0.7} />}
          {!shutting && door !== "there" && <OtherDoorway things={b.signed} out={doorwayOf(endingOf("stepsOut", signsThen, signsNow))} door={b.preview?.door ?? b.cage.door} held={b.preview !== null} cage={l.cage} u={0.7} />}
          {!shutting && door !== "there" && <Pulls things={b.signed} ends={endingOf("pulled", signsThen, signsNow)} cage={l.cage} stage={signsIn} u={0.62} />}
          {!shutting && door !== "there" && <Threads things={b.signed} stage={signsIn} u={0.7} />}
          {!shutting && door !== "there" && <OutAtTheGate things={b.signed} door={b.cage.door} then={b.preview?.door ?? null} cage={l.cage} u={0.7} />}
          {l.gapAt !== undefined && signsStand(m) && <LastSigns cage={b.cage} turn={b.shownTurn} preview={b.preview} l={l} u={0.7} />}
          {!shutting && door !== "there" && <SmallFry things={b.signed} does={b.preview?.does ?? sureOf(b.heldPlays)} ends={signsThen} endsNow={signsNow} runs={(b.preview ?? b.shownTurn)?.runs ?? []} runsNow={b.shownTurn?.runs ?? []} over={b.aimOver} cage={l.cage} stage={signsIn} u={0.62} />}
        </div>
      )}
      <TheFurnace m={m} at={l.furnace} cage={b.cage} now={signsNow} then={signsThen} played={o.out ?? []} small={b.small} u={0.62} />
      {b.things.map((e) => {
        const uid = e.uid as unknown as number;
        const t = l.things.find((x) => x.uid === uid);
        const rect = l.lines.get(uid);
        const ir = l.phone.intents.get(uid);
        const x = b.lineOf(uid);
        if (t === undefined || rect === undefined) return null;
        const shown = enemyShown(e as never, m.view?.encounter ?? null);
        const caught = t.stand === "cage" && caughtByEvery(b.shownTurn, uid);
        const sign = signAfter(m, shown, b.aimedAt(uid)?.move, lostBy(x));
        const ring = ringOf(uid);
        const stood = l.stands.get(t.figure);
        return (
          <div key={uid}>
            {/* As it steps out to strike its sign goes with it, as on the desk (as asked, 2026-12-24). */}
            {ir !== undefined && uid !== he && (
              <div {...signGoes(m, t.figure)} style={{ position: "absolute", left: 0, top: 0, zIndex: "var(--z-live)" }}>
                <IntentRow figure={t.figure} intent={blowOn(x, m.told) !== null || snapsNow(x, m.told) ? null : idleSign(b.room, uid, b.preview?.oneHand, b.aimedAt(uid)?.move) ?? withEye(withSteps(withHarder(withTaken(intentOf(sign.enemy, caught, b.played, b.cage?.waiting, sign.lost), b.shownTurn, uid, b.preview), signsThen, uid), t.stand === "loose" ? x : null, b.aimedAt(uid)), t.stand === "loose" ? x : null, b.aimedAt(uid), b.preview)} u={PHONE.u} style={{ ...sign.style, position: "absolute", left: ir.x, top: ir.y, width: ir.w, height: ir.h, justifyContent: "center", alignItems: "center", zIndex: "var(--z-live)", pointerEvents: "none" }} />
              </div>
            )}
            {b.missed.includes(uid) && x !== null && ir !== undefined && <Misses who={x.name} uid={uid} at={{ x: ir.x + ir.w / 2 - 50, y: ir.y - 24, w: 100, h: 24 }} u={0.8} />}
            {x !== null && t.stand === "loose" && ir !== undefined && <Alone uid={uid} n={alone[String(uid)]} door={doorGives[String(uid)]} at={{ x: ir.x + ir.w / 2 - 34, y: ir.y - ((dueOf(x) ?? b.aimedAt(uid)?.due) === undefined ? 26 : 52), w: 68, h: 26 }} u={0.8} />}
            {x !== null && t.stand === "loose" && ir !== undefined && <Due x={x} after={b.aimedAt(uid)} at={{ x: ir.x + ir.w / 2 - 70, y: ir.y - 26, w: 140, h: 26 }} u={0.8} />}
            {x !== null && <PhoneLine thing={thingNow(x, shown)} rises={uid === he} onBody={wornBy(x, true)} turn={m.view?.encounter?.turn ?? b.enc.turn} held={b.heldPlays.length > 0} page={foePage(e.enemy as string)} box={rect} preview={b.aimedAt(uid)} gives={b.givesTo(uid)} chips={chipsFor(b, uid, blockWords)} />}
            {/* One in the cage: over its sign, for its line's own signs stand up from its plate to there, and over where that rises to as it gets out. Regression (filmed, 2026-12-23): the "+63" of a burst lay on them. */}
            {t.stand === "cage" && ir !== undefined && l.phone.overSigns !== null && <span data-lands-on={t.figure} aria-hidden="true" style={{ position: "absolute", left: ir.x, top: l.phone.overSigns - 10, width: ir.w, height: 1, pointerEvents: "none" }} />}
            {t.stand === "loose" && stood !== undefined && <NumbersOf figure={t.figure} box={figureBox(stood, e.enemy as string, b.played)} />}
            {x?.foe?.slip !== undefined && stood !== undefined && <PhoneSlip who={x.name} uid={uid} slip={x.foe.slip} figure={figureBox(stood, e.enemy as string, b.played)} does={b.preview?.does ?? sureOf(b.heldPlays)} />}
            {x?.foe?.ask === "scp_106" && stood !== undefined && <Sunk who={x.name} uid={uid} holds={x.foe.holds ?? []} told={m.told ?? null} small={b.small} of={t.figure} figure={figureBox(stood, e.enemy as string, b.played)} stage={l.stage} head={{ y: ir === undefined ? stood.intent.y : ir.y + ir.h }} u={0.62} />}
            {b.doors?.on === uid && stood !== undefined && <OwnDoor doors={b.doors} faint={b.doors.faint} him={figureBox(stood, e.enemy as string, b.played)} u={0.6} tips={false} />}
            {t.stand === "loose" && (b.rings.on.includes(uid) || b.on?.things.includes(uid) === true) && ring !== null && <AimRing figure={t.figure} box={ring} runs={b.rings.whole.includes(uid)} over={b.isOver(uid)} />}
            {t.stand === "cage" && (b.rings.out === uid || b.rings.on.includes(uid) || b.on?.inside.includes(uid) === true) && stood !== undefined && <AimRing figure={t.figure} box={ringInside(stood, e.enemy as string, b.played)} over={b.rings.on.includes(uid) ? b.isOver(uid) : b.on === null ? b.preview !== null : b.overRoom} />}
          </div>
        );
      })}
      {/* As asked, 2026-12-24: where those stand whom the card held would let in, each with its plate in a dashed ring (../fight.tsx `Expected`). */}
      {b.dealt && expectedOf(m).map((x) => {
        const s = l.stands.get(thingFigure(x.uid)), plate = l.lines.get(x.uid), col = thingCol(x.uid), figure = expectedFigure(x.uid);
        if (s === undefined || plate === undefined || col === null) return null;
        return (
          <div key={figure} data-read-by-column="" style={{ pointerEvents: "none" }}>
            <PhoneLine figure={figure} thing={x.x} rises={false} onBody={[]} turn={m.view?.encounter?.turn ?? b.enc.turn} held page={foePage(x.enemy)} box={plate} preview={null} gives={0} chips={lineChips(x.x, null, blockWords, null, null, false, [])} />
            <AimRing figure={figure} box={ringAround(figureBox(s, x.enemy, b.played), col, 0)} over={b.overRoom} />
          </div>
        );
      })}
      {b.dealt && (
        <div data-read-by-column="" style={{ pointerEvents: "none" }}>
          {b.comers.map((c) => {
            const ir = l.phone.intents.get(c.into ?? c.uid);
            const x = c.into === null ? b.comerThings.get(c.uid) : undefined, plate = l.lines.get(c.uid);
            return (
              <Fragment key={`next-${c.uid}`}>
                {x !== undefined && plate !== undefined && <PhoneLine figure={thingFigure(c.uid)} waits={b.comesIn !== "comes"} thing={x} rises={false} onBody={[]} turn={m.view?.encounter?.turn ?? b.enc.turn} held={b.heldPlays.length > 0} page={foePage(c.enemy)} box={plate} preview={null} gives={0} chips={lineChips(x, null, blockWords, null, null, false, [])} />}
                {ir !== undefined && <ComingSigns now={b.comesIn} comer={c} says={comingLine(cageOf(o), c)} over={{ x: ir.x + ir.w / 2, y: ir.y + ir.h }} size={15} />}
              </Fragment>
            );
          })}
        </div>
      )}
      {b.dealt && b.machines.map((t) => <Machine key={`machine-${t.x.uid}`} t={t} dial={t.dial ?? null} ends={b.shownTurn?.signs ?? []} small={b.small} made={m.told?.made?.foe === t.x.uid ? m.told.made : undefined} pile={{ x: l.window.x, y: l.window.y + l.window.h, w: 40, h: 10 }} still={levelOf(m.shell.settings.motion) === "off"} stage={under} u={0.62} />)}
      {b.choice === null && <PhoneCaptions r={l.phone.caption} said={b.said} />}
      {m.told?.opens !== undefined && <LastOpens which={m.told.opens.on} l={l} u={0.7} />}
      <ScriptOver m={m} cut={cut} {...talkRoom} />
      <RoomSays key={enc.case.id as string} m={m} {...talkRoom} />
      <GateSays m={m} l={l} px={14} w={230} />
      <Lamps m={m} l={l} />
      <Films m={m} />
      <Palm m={m} l={l} />
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: l.phone.rail.y + 3, pointerEvents: "none", zIndex: 1 }}><Rail w={l.phone.rail.w} h={10} /></div>
      <Tape m={m} kase={enc.case.id as string} />
      {/* The columns a tap reads, and plays a picked card on. */}
      <div data-at-once="" style={{ display: "contents" }}>
        <Columns bits={b} picked={aim !== null ? inHand(aim) : null} heroX={hero.feet.x} thingCol={thingCol} act={act} chips={(uid) => chipsFor(b, uid, blockWords)} />
      </div>
      <Tabs bits={b} aim={aiming ?? aim} reading={reading} tap={tap} read={readHeld} sheet={(h) => setSheet(h.uid)} drag={dragFrom} />
      {b.choice !== null ? (
        <>
          <ChoicePrompt choice={b.choice} none={m.obs?.withNone ?? null} spot={l.choice} oneRow />
          {b.done !== null && (
            <ActionButton actionKey={b.done} moveOn="done" control="done-choosing" attrs={MAIN_KEY} style={{ ...box(l.done), fontSize: 24 }}>
              DONE
            </ActionButton>
          )}
        </>
      ) : (
        b.dealt &&
        b.shownTurn !== null && <PhoneEnds ends={ends} hp={b.heroModel.hp} point={b.pointEnd} then={endsAir(b.heldPlays, ends)} waits={endPaid(m) ? "nobody" : awaited(m, b.enc.case.id as string, b.things)} noHold={b.cage == null ? null : heldOffLine(b.cage.door)} free={holdsOne(gameAt(o)) ? null : freeNow(b.held.hand, b.m.shell.replayKind === "other", playsLeft(gameAt(o), encounterOf(o)))} lit={nothingLeft(b.held.hand, b.m.shell.replayKind === "other", ends)} l={l} held={aim !== null} />
      )}
      <CoinsFly coins={m.told?.coins} mouth={mouthOf(l.stands.get(thingFigure(m.told?.coins?.foe ?? -1)))} />
      <ForfeitFlies landed={m.told?.forfeits ?? []} to={{ x: hero.feet.x, y: hero.feet.y - hero.height * 0.45 }} />
      <ComesBack cards={givenBack(m)} from={{ x: l.cage.x + l.cage.w / 2, y: l.cage.y + l.cage.h * 0.55 }} pile={{ x: l.window.x, y: l.window.y + l.window.h, w: 40, h: 10 }} small={b.small} stage={l.stage} rate={levelOf(m.shell.settings.motion) === "off" ? 0 : speedFactor[m.shell.settings.speed]} u={0.5} />
      {/* Put away while it is aimed: the arrow would go behind it. */}
      {read !== null && aiming === null && <HeldFace key={read.uid} card={read} o={b.onIt} at={heldFace(l)} says={(b.choice === null ? dead(read) : null) ?? (heldCard === null ? null : heldSays(heldCard))} press={heldCard === null ? { tap: () => (aim !== null && b.freeAim !== null ? act(b.freeAim.key) : drop()), hold: holdsPicked } : null} />}
      {sheetCard !== null && <FightSheet bits={b} card={sheetCard} dead={dead(sheetCard)} now={aim === sheetCard.uid && b.freeAim !== null ? playNow(b.cage, b.pick, b.preview) : heldSays(sheetCard)} close={() => setSheet(null)} />}
      <DragLayer
        faceOf={(uid) => {
          const h = hand.find((x) => x.uid === uid);
          return h === undefined || uid === aiming ? null : { ...faceOf(h, h.uid, b.onIt), text: "" };
        }}
        draw={(face, w, h) => ((x) => <InAir dead={b.choice === null && x !== undefined && dead(x) !== null}><InTheAir card={x} face={face} w={w} h={h} o={b.onIt} /></InAir>)(hand.find((x) => x.uid === face.uid))}
        foot={(held) => plateUnder(l, inRoom.current, held, b.on)}
      />
      {goesOnto !== null && <ArrowSays thing={b.lineOf(goesOnto)} then={b.aimedAt(goesOnto)} at={thingCol(goesOnto)} wide={l.size.w} />}
    </div>
  );
}

/**
 * A card in the air: under its picture stand the numbers its tab has (`TabMarks`), its Loud among them and not on the picture
 * too, since it is too small for its words.
 * Regression (looked at by touch at 844 by 390, 2026-12-24): there was an empty white field there.
 */
function InTheAir(props: { readonly card: HandCard | undefined; readonly face: CardFace; readonly w: number; readonly h: number; readonly o: BeastObs }) {
  const { card, w, h } = props, loud = card === undefined ? null : loudNow(props.o, card);
  return (
    <>
      <Card face={withoutLoud({ ...props.face, text: "" })} w={w} h={h} kindWord={false} />
      {card !== undefined && (
        <span data-air-says="" style={{ position: "absolute", left: AIR_PAD, right: AIR_PAD, bottom: 16, color: "var(--on-card, var(--ink))" }}>
          <TabMarks numbers={handNumbers(props.o, card)} loud={loud !== null && loud > 0 ? loud : null} w={w - 2 * AIR_PAD} most={2} />
        </span>
      )}
    </>
  );
}
const AIR_PAD = 7;

/** How large what an arrow says is, about. */
const SAID = { w: 92, h: 30 } as const;

/**
 * What the card aimed does to the thing its arrow is on, over the arrow's point: the hand that aims lies on that thing's
 * plate, which says it too (Act 1 by finger, 2026-12-23). `at`: the thing's own column.
 */
function ArrowSays(props: { readonly thing: CageThing | null; readonly then: LinePreview; readonly at: Rect | null; readonly wide: number }) {
  const { thing: x, then, at } = props;
  const says = x !== null && at !== null && then !== null && (then.fright !== x.fright || then.atLeast === true);
  const ref = useRef<HTMLSpanElement>(null);
  useBesideArrow(ref, says, { size: SAID, wide: props.wide });
  if (!says) return null;
  const runsIn = then.inCage && !x.inCage;
  return (
    <span ref={ref} data-arrow-says="" className="display" style={{ position: "absolute", left: at.x + at.w / 2, top: at.y + SAID.h, transform: "translate(-50%, -50%)", zIndex: "var(--z-flight)", pointerEvents: "none", height: SAID.h, padding: "0 10px", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 3, borderRadius: 4, fontSize: 22, lineHeight: 1, whiteSpace: "nowrap", background: runsIn ? "var(--focus)" : PALETTE.paper, color: runsIn ? PALETTE.paper : PALETTE.ink }}>
      →{then.fright}
      {then.atLeast === true && "+"}
      <span style={{ fontSize: 15 }}>/{x.nerve}</span>
    </span>
  );
}

// ---- the bar ----------------------------------------------------------------------------------------------------------

/** The picture's corners in a fight on a phone (phone/bar.tsx), and his two piles, which stand by the hand. */
function FightCorners(props: { readonly bits: PhoneFightBits }) {
  const { o, l, dress, send, held, come, heroModel } = props.bits;
  const unsaved = useSnap().shell.saveError !== null;
  const bar = phoneBar(l.size, { fight: true, trophies: o.run.relics.length, video: o.video !== undefined, behind: behindCount(gameAt(o), o) !== null, owed: false, cells: false, map: o.run.map !== undefined, variant: (o.run.tuning?.name ?? null) !== null, unsaved });
  const n = (x: number | null) => (x === null ? undefined : x);
  const toPlay = playsLeft(gameAt(o), encounterOf(o));
  const piles = (
    <>
      {toPlay !== null ? (
        <span data-zone={ZONE.draw} style={{ display: "inline-flex" }}>
          <BarItem glyph="played" n={toPlay.left} valueOf={VALUE.playsLeft} label={playsLeftTip(toPlay.left, toPlay.limit).title} tip={playsLeftTip(toPlay.left, toPlay.limit)} />
        </span>
      ) : (
        <PileItem pile="draw" words={fewerSaid(PILE_TIPS.draw, props.bits.cage?.fewer)} n={n(held.draw)} open={() => send({ kind: "drawer", open: DRAWER.draw })} over={<NextFewer now={props.bits.cage?.fewer ?? 0} then={props.bits.preview?.fewer} style={{ bottom: "calc(100% - 11px)" }} />} />
      )}
      <PileItem pile="discard" words={pileTip("discard", gameAt(o))} usedWords={pileTip("exhausted", gameAt(o))} n={n(held.discard)} open={() => send({ kind: "drawer", open: DRAWER.discard })} out={held.out.map((c) => cardLabel(c))} used={held.exhausted ?? 0} style={unlessCome(come, "discard", "played", "exhausted")} />
    </>
  );
  return (
    <>
      <PhoneFinder
        size={l.size}
        bar={bar}
        live={heroModel.hp > 0}
        off={offFilm(props.bits.m)}
        channel={props.bits.barDress === null ? [] : channelOf(props.bits.barDress, props.bits.barObs, bar.folds)}
        plate={{ ...heroModel, statuses: [] }}
        variant={o.run.tuning?.name ?? null}
        money={{ gold: props.bits.m.told?.purse ?? o.run.gold, tip: { title: `${props.bits.m.told?.purse ?? o.run.gold} prize money`, line: PRIZE_LINE }, then: props.bits.preview?.gold }}
        deck={{ ...deckSays(o, true), open: () => send({ kind: "drawer", open: "deck" }) }}
        held={
          <>
            <PhoneHeld o={o} />
            <VideoItem o={props.bits.barObs} />
            {!bar.folds.includes("behind") && <LeftBehind o={o} />}
          </>
        }
        undo={listAsked(props.bits.m.obs) === null ? <UndoButton style={{ minHeight: TAP, width: BAR_ITEM.undo, padding: "0 6px", ...unlessCome(come, "undo") }} /> : null}
      />
      {/* The cards played this turn lie in the discard pile here, and those that come back fly from it. */}
      {givesBack(props.bits.m) && <span data-zone={ZONE.played} aria-hidden="true" style={{ ...box(l.piles.discard), pointerEvents: "none" }} />}
      <div className="display" style={{ ...box({ ...l.piles.draw, w: l.piles.discard.x + l.piles.discard.w - l.piles.draw.x }), display: "flex", alignItems: "center", gap: 4, zIndex: "var(--z-live)" }}>{piles}</div>
    </>
  );
}

/**
 * The discard pile's words on a phone, where the desk's piles of the cards played this turn and used up have no room of
 * their own: its own words, then those cards by name, as the desk's played pile names them (fight.tsx `OutCards`), and
 * how many are used up, each pile with its words. Regression (the beast-phone verifier, r1): it gave only the two counts,
 * so which cards were out this turn could not be seen on a phone.
 */
function discardWords(out: readonly string[], used: number, opens: boolean, words: TipWords = PILE_TIPS.discard, usedWords: TipWords = PILE_TIPS.exhausted): TipWords {
  const rows: Listed[] = [];
  if (out.length > 0) rows.push({ title: PILE_TIPS.played.title, line: `${out.join(", ")}. ${PILE_TIPS.played.line}` });
  if (used > 0) rows.push({ title: `${usedWords.title}: ${used}`, line: usedWords.line });
  return listedWords({ title: words.title, line: `${words.line}${opens ? ` ${PILE_OPENS}` : ""}` }, rows, "discard");
}

/** A pile in the fight's bar: its count, a tap opens its cards (the discard pile's: the cards played this turn and used up too, whose
 * number stands on its corner. Regression (a player, 2026-12-28): a dare's card lay in no pile he could see). The discard pile is as wide before its first card out as with it, so the draw pile beside it stays where it is. */
function PileItem(props: { readonly pile: "draw" | "discard"; readonly words: TipWords; readonly usedWords?: TipWords; readonly n: number | undefined; readonly open: () => void; readonly out?: readonly string[]; readonly used?: number; readonly style?: CSSProperties; readonly over?: ReactNode }) {
  const { words } = props;
  const out = props.out ?? [];
  const used = props.used ?? 0;
  const opens = (props.n !== undefined && props.n > 0) || (props.pile === "discard" && (out.length > 0 || used > 0));
  const tip = useSaid(props.pile === "discard" ? discardWords(out, used, opens, words, props.usedWords) : { title: words.title, line: `${words.line}${opens ? ` ${PILE_OPENS}` : ""}` });
  return (
    <button type="button" {...tip} {...(opens ? OPENS_ONLY : {})} data-zone={ZONE[props.pile]} data-control={props.pile === "draw" ? CONTROL.draw : CONTROL.discard} aria-label={props.n === undefined ? words.title : `${words.title}: ${props.n}`} onClick={() => opens && props.open()} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, minHeight: TAP, minWidth: props.pile === "discard" ? 58 : TAP + 8, padding: "0 4px", ...(opens ? {} : { border: "none", background: "transparent" }), fontSize: 15, position: "relative", ...props.style }}>
      {props.over}
      <Glyph name={props.pile} size={20} />
      {props.n === undefined ? null : <span data-value-of={VALUE[props.pile]}>{props.n}</span>}
      {props.pile === "discard" && out.length > 0 && (
        <span data-value-of={VALUE.played} style={{ fontSize: 12, opacity: 0.85 }}>
          +{out.length}
        </span>
      )}
      {used > 0 && (
        <span className="display" style={{ position: "absolute", right: -8, bottom: "calc(100% - 9px)", display: "inline-flex", alignItems: "center", gap: 2, padding: "0 4px", fontSize: 13, lineHeight: "17px", color: PALETTE.ink, background: PALETTE.paper, borderRadius: 3 }}>
          <Glyph name="exhausted" size={13} />
          <span data-value-of={VALUE.exhausted}>{used}</span>
        </span>
      )}
    </button>
  );
}

// ---- the captions -------------------------------------------------------------------------------------------------------

/** The lines said over the stage, in their band under the bar: two lines at 13 px, 11 at the least. */
function PhoneCaptions(props: { readonly r: Rect; readonly said: readonly { readonly by: string | null; readonly text: string }[] }) {
  if (props.said.length === 0) return null;
  const beat = props.said.map((x) => (x.by === null ? x.text : `${x.by} ${x.text}`)).join(" ");
  const px = captionHolds({ w: props.r.w - 16, h: props.r.h - 4 }, beat, useTextPx()(CAPTION_PX)) ?? 11;
  return (
    <div data-region="captions" style={{ ...box(props.r), display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      <p {...{ [ATTR.caption]: "" }} style={{ margin: 0, maxWidth: "100%", padding: "2px 8px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: px, lineHeight: `${lineH(px)}px`, textAlign: "center" }}>
        {props.said.map((x, i) => (
          <span key={i}>
            {i > 0 ? " " : ""}
            {x.by !== null && (
              <span data-words="line" className="display" style={{ marginRight: 6, opacity: 0.85 }}>
                {struck(x.by)}
              </span>
            )}
            <span data-words="line">{struck(x.text)}</span>
          </span>
        ))}
      </p>
    </div>
  );
}

// ---- a thing's line --------------------------------------------------------------------------------------------------------

/** What a card picked shows on a thing's line (`PlayPreview.things`). */
type LinePreview = PlayPreview["things"][string] | null;

/** A thing's chips for its line and its column (phone/marks.tsx), as the replay has folded it and the card held forecasts it. */
function chipsFor(b: PhoneFightBits, uid: number, block: Parameters<typeof lineChips>[2]): readonly LineChip[] {
  const x = b.lineOf(uid);
  if (x === null) return [];
  const e = b.things.find((t) => (t.uid as unknown as number) === uid);
  const shown = e === undefined ? null : enemyShown(e as never, b.m.view?.encounter ?? null);
  const now = thingNow(x, shown);
  return lineChips(now, shown, block, b.pickOn.includes(uid) ? b.pick : null, b.aimedAt(uid), b.calming, signMarks(b.shownTurn, b.preview, uid, (c) => cardNamed(b.o, c), x.foe?.ask === "director" ? [...IN_THE_ROOM, "harder"] : IN_THE_ROOM));
}

/** The least a line is wide to draw its push in its own row; narrower, the push is one of its chips over its top edge. */
const PUSH_IN_LINE = 96;
/** The gate at the end of the Fright, and the gap before it. */
const GATE = { px: 17, takes: 21 } as const;
/**
 * Whether a line `w` wide has room for its thing's push beside its numbers, `ghost` its Fright once the card held is played
 * (null for none). The digits' widths are the display face's, at the line's 15, 14 and 11 px. Pure. Regression (Act 1 by
 * finger, 2026-12-23): in a line of 98 the "→28" of a held Surprise! ran under the push, and neither could be read.
 */
function pushInLine(w: number, x: Pick<CageThing, "fright" | "nerve" | "push">, ghost: number | null, large = false): boolean {
  if (large) return numbersLarge(x, ghost) + 24 + LARGE_DIGIT * digits(x.push) <= w - 10;
  if (w < PUSH_IN_LINE || ghost === null) return w >= PUSH_IN_LINE;
  return numbersIn(x, ghost) <= w - 10 - pushTakes(x);
}
const digits = (n: number): number => String(n).length;
/**
 * SCP-3199 and its brood, up to eight in a row: every number of theirs on a phone is READ px or more. As asked, 2026-12-24:
 * "No number under 15.5 px on 844 by 390", and "if the push does not fit eight times, it goes behind the press".
 */
const isLarge = (x: Pick<CageThing, "foe">): boolean => x.foe?.ask === "scp_3199";
/** Whether a line `w` wide has room for them so on any other thing, its push beside them and whatever a card held would make of its Fright: it has them so where the player has the words larger. */
const largeHolds = (w: number, x: Pick<CageThing, "fright" | "nerve" | "push">): boolean => w >= PUSH_IN_LINE && pushInLine(w, x, x.nerve, true);
const LARGE_DIGIT = 0.57 * READ;
/** What its numbers take: its Fright, the stroke, where it breaks, and what a card held would make of it. */
const numbersLarge = (x: Pick<CageThing, "fright" | "nerve">, ghost: number | null): number => LARGE_DIGIT * (digits(x.fright) + digits(x.nerve) + 0.5) + 2 + (ghost === null ? 0 : 24 + LARGE_DIGIT * digits(ghost));
const numbersIn = (x: Pick<CageThing, "fright" | "nerve">, ghost: number | null): number => 8.5 * digits(x.fright) + 6.5 * (digits(x.nerve) + 1) + 2 + (ghost === null ? 0 : 21 + 6.5 * digits(ghost));
const pushTakes = (x: Pick<CageThing, "push">): number => 4 + 18 + 7.5 * digits(x.push);

/** How a line's numbers stand: its room at each side, its Fright, where it breaks and what a card held makes of it, in px, and whether that last stands alone. */
export type NumbersSet = { readonly side: 1 | 5; readonly fright: number; readonly nerve: number; readonly ghost: number; readonly bare: boolean };
/** The least part of its room a row of numbers leaves, for what a browser rounds; a line's edge, the gap between two numbers; and what goes round a ghost's. */
const ROW = { spare: 1, edge: 1.5, gap: 2, ghost: 9, ghostClose: 5 } as const;
/**
 * How the numbers of a line `w` wide stand, all of them inside it: as large as ever where they have the room, else nearer the
 * line's edge and both as much smaller as it takes; with a card held (`ghost`, and `more` after it for "or more") what it
 * would make alone, over the strip that shows the rest. Pure. As asked, 2026-12-24.
 * Regression (SCP-3125's room, 2026-12-24): of 145 Fright of 145 a phone's line of 46 px showed "145/1".
 */
function numbersSet(w: number, x: Pick<CageThing, "fright" | "nerve" | "push" | "foe">, ghost: number | null, more = false, large = isLarge(x)): NumbersSet {
  if (large) return { side: pushInLine(w, x, ghost, true) ? 5 : 1, fright: READ, nerve: READ, ghost: READ, bare: ghost !== null && numbersLarge(x, ghost) > w - 10 };
  const [last, over, then] = [String(x.fright), `/${x.nerve}`, `→${ghost}`];
  const plus = more ? widthOf("+", 11, "loud") : 0;
  const all = widthOf(last, 15, "loud") + ROW.gap + widthOf(over, 11, "loud") + (ghost === null ? 0 : ROW.gap + ROW.ghost + widthOf(then, 11, "loud") + (more ? ROW.gap + plus : 0));
  const has = w - 2 * ROW.edge - ROW.spare - (pushInLine(w, x, ghost) ? pushTakes(x) : 0);
  if (all <= has - 5) return { side: 5, fright: 15, nerve: 11, ghost: 11, bare: false };
  const room = has - 2, both = widthOf(last, 15, "loud", 0) + widthOf(over, 11, "loud", 0);
  const fits = (px: number, inside: number, takes: number): number => Math.floor(10 * px * Math.min(1, inside / takes)) / 10;
  return { side: 1, fright: fits(15, room, both), nerve: fits(11, room, both), ghost: fits(15, room - ROW.ghostClose - plus, widthOf(then, 15, "loud", 0)), bare: ghost !== null };
}

/** Whether the cage's gate has room at the end of the Fright too, once the numbers and the push have theirs (cage.tsx `BreakTarget`). Pure. */
export const gateInLine = (w: number, x: Pick<CageThing, "fright" | "nerve" | "push" | "inCage" | "foe">, ghost: number | null, large = isLarge(x)): boolean =>
  gateUp(x) && (large ? numbersLarge(x, ghost) : numbersIn(x, ghost)) + GATE.takes + (pushInLine(w, x, ghost, large) ? pushTakes(x) : 0) <= w - 10;

/** The stage from the foot of the lines said over it, where a choice's prompt stands too. */
const underSaid = (l: PhoneFightLayout): Rect => {
  const y = l.phone.caption.y + l.phone.caption.h;
  return { ...l.stage, y, h: l.stage.y + l.stage.h - y };
};

/**
 * How far a line's signs may reach past its left side, px, within the gap to the next line. Regression (a player, 2026-12-28): over the narrowest line two
 * signs were 2 px too wide for one row, and the second row lay on the tag of what the thing pays.
 */
const CHIPS_OVER = 3;

/**
 * A thing's line on a phone, one row a tap tall (phone/fight.tsx `LINE`): its Fright and where it breaks over the
 * Fright's strip, the cage's gate at the strip's end where it has room, and from `LINE.full` its push; a card picked
 * shows what it would make them, dashed, and lights the gate where it lands right there. Its other chips (phone/marks.tsx: its Block, Cornered, its marks,
 * its statuses, what the card held makes of it; its push on a narrow line) stand over its top edge. A finger on
 * any of them reads it alone (`Column`).
 */
function PhoneLine(props: { readonly thing: CageThing; /** The figure it is the plate of, where that is not the thing's own (fight.tsx `Expected`). */ readonly figure?: FigureId; /** It is still to come (enamel.tsx `inTheDark`). */ readonly waits?: boolean; readonly rises: boolean; readonly onBody: readonly ThingMark["id"][]; readonly turn: number; /** A card is held, so a tap on it is a play and not a question. */ readonly held: boolean; readonly page: string | null; readonly box: Rect; readonly preview: LinePreview; readonly gives: number; readonly chips: readonly LineChip[] }) {
  const up = useRises(props.rises);
  const x = rising(props.thing, up);
  const fig = props.figure ?? thingFigure(x.uid);
  const arrived = useAlong(fig);
  const tip = useTip({ title: "Fright", line: frightLine(x) });
  const push = useTip({ title: `Push: ${x.push}`, line: pushOfLine(x) });
  const pv = props.preview;
  const ghost = pv === null || (pv.fright === x.fright && pv.atLeast !== true) ? null : pv.fright;
  const runsIn = pv !== null && pv.inCage && !x.inCage;
  const idle = idleNow(x, pv);
  const larger = useLarger(), large = isLarge(x) || (larger && largeHolds(props.box.w, x));
  const wide = pushInLine(props.box.w, x, ghost, large);
  const set = numbersSet(props.box.w, x, ghost, pv?.atLeast === true, large), { bare } = set, close = set.side === 1;
  const lit = gateLit(x, pv);
  // Four of its own signs at most, its push among them, and the rest behind one mark (plate-signs.ts).
  const { shown, folded } = usePlateSigns(`${props.page ?? ""} ${props.turn}`, props.chips.filter((c) => ownSign(c.key) && !props.onBody.some((id) => c.key === `mark-${id}`)), props.held);
  const chips = [...props.chips.filter((c) => c.key === "block"), ...shown.filter((c) => !((wide || large) && c.key === "push")), ...props.chips.filter((c) => c.key !== "block" && !ownSign(c.key))];
  const share = Math.max(0, Math.min(1, x.fright / Math.max(1, x.nerve)));
  const then = ghost === null ? null : Math.max(0, Math.min(1, ghost / Math.max(1, x.nerve)));
  return (
    <>
    <div data-plate-of={fig} data-plate-owner="enemy" data-thing-line={fig} data-stand={x.inCage ? "cage" : "loose"} className="plate" role="group" aria-label={`${x.name}, Fright ${x.fright} of ${x.nerve}`} style={{ ...box(props.box), ...(props.waits === true ? inTheDark(true) : enamel(true)), display: "flex", alignItems: "center", gap: 4, padding: `0 ${set.side}px`, zIndex: "var(--z-live)", opacity: arrived ? 1 : 0, pointerEvents: "none", ...(runsIn ? { outline: "var(--stroke) dashed var(--focus)" } : {}) }}>
      <span {...tip} style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 3, flex: 1, minWidth: 0 }}>
        <span className="display" style={{ fontSize: set.fright, lineHeight: 1, whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: large || close ? 0 : 2, ...(close ? { justifyContent: "center" } : {}), ...(close && !large ? { letterSpacing: 0 } : {}) }}>
          {!bare && <span data-value-of={VALUE.fright(fig)}>{x.fright}</span>}
          {!bare && (
            <span style={{ fontSize: set.nerve }}>
              /<span data-value-of={VALUE.nerve(fig)}>{x.nerve}</span>
            </span>
          )}
          {ghost !== null && <Ghost n={ghost} style={{ fontSize: set.ghost, ...(close && !large ? { padding: "0 1px" } : {}), ...(lit ? EXACT : {}) }} />}
          {pv?.atLeast === true && <span style={{ fontSize: 11 }}>+</span>}
        </span>
        <span aria-hidden="true" style={{ ...filled(up), position: "relative", display: "block", height: 5, background: "var(--hp-trough)", boxShadow: "0 0 0 1px var(--plate-frame)", overflow: "hidden" }}>
          {then !== null && <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${then * 100}%`, background: "var(--focus)", opacity: 0.55 }} />}
          <Fill share={share} ink="var(--hp-fright)" />
          <LandsOn thing={x} />
          <EndGives n={props.gives} from={ghost ?? x.fright} nerve={x.nerve} />
          <Brink thing={x} />
        </span>
      </span>
      {gateInLine(props.box.w, x, ghost, large) && (
        <span {...tip} data-gate={lit ? "lit" : ""} aria-hidden="true" style={{ display: "inline-flex", flex: "none", lineHeight: 0, ...(lit ? EXACT : {}) }}>
          <Glyph name="into" size={GATE.px} />
        </span>
      )}
      {wide && (
        <span {...push} data-class={CLASS_NAME[x.cls]} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: large ? READ : 14, flex: "none", ...(idle ? { opacity: 0.5 } : {}) }}>
          <Glyph name="push" size={16} />
          <span data-value-of={VALUE.thingPush(fig)} {...(idle ? STRUCK : {})}>{x.push}</span>
        </span>
      )}
      {chips.length > 0 && (
        <span data-line-chips={fig} style={{ position: "absolute", right: folded.length > 0 ? MORE_W : 2, bottom: "100%", marginBottom: -9, width: "max-content", maxWidth: props.box.w + CHIPS_OVER - (folded.length > 0 ? MORE_W : 2), display: "flex", flexWrap: "wrap-reverse", justifyContent: "flex-end", alignItems: "center", gap: 2 }}>
          {chips.map((c) => (
            <Count key={c.key} glyph={c.glyph} n={c.n} tip={c.tip} chip size={c.key === "forecast" ? 14 : 11} attrs={c.attrs} {...(c.field === undefined ? {} : { field: c.field })} {...(c.tone === undefined ? {} : { tone: c.tone })} {...(c.struck === true ? { struck: true } : {})} />
          ))}
        </span>
      )}
      {x.inCage && <StampsOver figure={fig} />}
    </div>
    {folded.length > 0 && (
      <MoreSigns figure={fig} name={x.name} page={props.page} signs={folded} size={12} style={{ position: "absolute", left: props.box.x + props.box.w - TAP + 6, top: props.box.y - TAP + 12, width: TAP, height: TAP, boxSizing: "border-box", padding: "0 6px 4px 0", alignItems: "flex-end", justifyContent: "flex-end", zIndex: Z_MORE, opacity: arrived ? 1 : 0, ...(props.held ? { pointerEvents: "none" } : {}) }} pill={{ padding: "2px 5px", borderRadius: 3, background: "var(--plate)", color: "var(--on-plate)", border: "1.5px solid var(--chip-frame)" }} />
    )}
    </>
  );
}

// ---- the columns ------------------------------------------------------------------------------------------------------

/**
 * The columns over the stage a finger reads and plays on (phone/fight.tsx `columns`): his, the cage's, each thing's and
 * the right corner's (his dares and notes). With no card picked a tap explains the sign it lands on, or else the thing;
 * with a card picked a tap on a thing it aims at plays it there, a tap on him or the cage plays a card that aims at no
 * thing, and a hold explains. Each loose thing's column takes a dragged card as its figure does.
 */
function Columns(props: { readonly bits: PhoneFightBits; readonly picked: HandCard | null; readonly heroX: number; readonly thingCol: (uid: number) => Rect | null; readonly act: (key: ActionKey) => void; readonly chips: (uid: number) => readonly LineChip[] }) {
  const b = props.bits;
  const { l, m } = b;
  const picked = props.picked;
  const aims = picked === null ? [] : b.aimKeys;
  // Each thing's column also has its line's chips by their words (phone/marks.tsx), so one that is drawn nowhere is told
  // with the thing itself.
  const cols: { readonly id: string; readonly r: Rect; readonly words: { readonly title: string; readonly line: string }; readonly key: ActionKey | null; readonly drop: string | null; readonly rows?: readonly Listed[]; readonly page?: string | null; /** The thing it is, by uid, and whether the picked card can be aimed at it here. */ readonly thing?: number; readonly aims?: true }[] = [];
  const free = b.freeAim;
  cols.push({ id: HERO, r: l.phone.heroColumn, words: free === null ? { title: "The Beast", line: "You. Get every one of them back in a cage." } : { title: `Play ${free.name}`, line: "Click to play it." }, key: free?.key ?? null, drop: DROP.stage });
  // What stands in the cage for good is read where it stands, over the cage too.
  const chained = chainedNow(b.m, b.cage), stood = l.phone.cageColumn;
  const high = chained === null ? 0 : Math.max(0, stood.y - Math.max(l.phone.caption.y + l.phone.caption.h, chainedBox(l.cage, BAR_H, chained, insideOf(l).length > 0).y));
  cols.push({ id: "cage", r: { ...stood, y: stood.y - high, h: stood.h + high }, words: free === null ? chained !== null ? chainedSays(chained) : { title: "The cage", line: "A thing runs in the moment it breaks, and almost no card can be aimed at it in here. When you end the turn, the door shuts on everything in it if the bars hold." } : { title: `Play ${free.name}`, line: "Click to play it." }, key: free?.key ?? null, drop: DROP.stage, rows: free === null ? [...(b.cage === null ? [] : payRows(b.cage.pays, b.cage.step, backIn(b.cage))), ...rungRows(b.cage), ...(b.cage?.offer === undefined ? [] : [offerTip(b.cage.offer)])] : [], page: free !== null ? null : chained === null ? thingPage("The cage") : foePage(b.things.find((e) => (e.uid as unknown as number) === chained.uid)?.enemy as string ?? "") });
  for (const t of l.things) {
    const col = props.thingCol(t.uid);
    if (col === null) continue;
    const e = b.things.find((x) => (x.uid as unknown as number) === t.uid);
    const c = b.caged.find((x) => x.uid === t.uid);
    const next = b.coming.find((x) => x.uid === t.uid);
    if (next !== undefined) {
      cols.push({ id: t.figure, r: col, words: { title: `Next: ${next.name}`, line: comingLine(b.cage, next).line }, key: free?.key ?? null, drop: null, page: foePage(next.enemy) });
      continue;
    }
    const expected = expectedOf(m).find((x) => x.uid === t.uid);
    if (expected !== undefined) {
      cols.push({ id: expectedFigure(t.uid), r: col, words: expectedSays(expected), key: free?.key ?? null, drop: DROP.stage, page: foePage(expected.enemy) });
      continue;
    }
    // A thing the page has not shown yet (a fight just entered, its things still coming in) has no column yet, as the
    // desk draws no tip for it.
    if (c === undefined && (e === undefined || t.stand === "shut")) continue;
    const name = e?.name ?? c?.name ?? "";
    const x = b.lineOf(t.uid);
    // A prop has no Fright line. Its trait carries the promise of what comes next. Any other
    // thing says what the desk's hover does (table.tsx `hoverSays`).
    const stands = c !== undefined || e === undefined ? figureLine("shut", null, name) : figureLine(t.stand, x === null ? null : thingNow(x, enemyShown(e as never, m.view?.encounter ?? null)));
    const prop = x === null && e !== undefined ? traitsLine(e.enemy as string, b.played) : null;
    const line = e === undefined ? stands : prop !== null ? `${holdOut(e.enemy as string, b.cage)} ${prop}`.trim() : hoverSays({ enemy: e.enemy as string, stands, asks: asksOf(x) !== "", next: e, loses: x?.loses, caught: t.stand === "cage" }, b.played);
    const key = free?.key ?? aims.find((k) => k.target === t.uid)?.key ?? null;
    // Its wiki page, a step from its popout (LN496): the thing's own page, where the wiki holds one.
    const enemy = (e?.enemy as string | undefined) ?? c?.enemy;
    cols.push({ id: t.figure, r: col, words: { title: name, line }, key, drop: takesDrop(m.legal, t) ? DROP.thing(t.uid) : null, rows: [...sleepRows(b.room, b.shownTurn, t.uid, name), ...(b.doors?.on === t.uid ? [doorsTip(b.doors)] : []), ...chipRows(props.chips(t.uid))], page: enemy === undefined ? null : foePage(enemy), thing: t.uid, ...(key !== null && free === null ? { aims: true as const } : {}) });
  }
  // The corner's own line says what a dare is (the dare term's popout), so a tap on it with no dare open says something.
  // Regression (the phone unit's second player, 2026-12-19): an empty corner opened "YOUR DARES" with nothing under it.
  const corner = b.dare !== null || m.rest !== null || b.landed !== null ? cornerOf(l, b.done !== null) : null;
  if (corner !== null) cols.push({ id: "corner", r: corner, words: { title: "Your dares", line: DARE_LINE }, key: free?.key ?? null, drop: null, page: thingPage("Your dares") });
  return (
    <>
      {cols.map((c) => (
        <Column key={c.id} id={c.id} r={c.r} words={c.words} playKey={c.key} onOver={c.thing === undefined ? null : b.over(c.thing)} aims={c.aims === true} drop={c.drop} picked={picked !== null} act={props.act} rows={c.rows ?? []} page={c.page ?? null} />
      ))}
    </>
  );
}

function Column(props: { readonly onOver: ((on: boolean) => void) | null; readonly aims: boolean; readonly id: string; readonly r: Rect; readonly words: { readonly title: string; readonly line: string }; readonly playKey: ActionKey | null; readonly drop: string | null; readonly picked: boolean; readonly act: (key: ActionKey) => void; readonly rows: readonly Listed[]; readonly page: string | null }) {
  const ref = useRef<HTMLDivElement | null>(null);
  // The sign the finger came down on, and all the column's signs. A finger on a sign reads that sign alone, in its one or two
  // sentences; anywhere else on the column it reads the thing, with what the thing has no sign for; the wiki has the rest
  // (as asked, 2026-12-23). Every sign's words stood in one list whatever was held: 160 words, 374 px tall on a phone of 390.
  const [on, setOn] = useState<{ readonly sign: Listed | null; readonly drawn: readonly Drawn[] }>({ sign: null, drawn: [] });
  // A finger reads the column with no card picked: a tap opens its words; with a card picked a tap plays and a hold reads.
  // It names its wiki page (`data-thing`), which its popout's WIKI opens. Regression (beast-wiki verify r1, 2026-12-20): a
  // thing's column carried no page, so a foe's page could be reached on a phone only by typing its name.
  const said = useSaid(on.sign ?? listedWords(props.words, unsigned(props.words, on.drawn.map((d) => d.row), props.rows), props.id), { acts: props.picked, focusable: false });
  // A finger comes onto it as it touches down and goes as it lifts: the page shows the play between the two.
  const over = props.onOver;
  const tip: typeof said =
    over === null
      ? said
      : {
          ...said,
          onPointerEnter: (e) => {
            said.onPointerEnter(e);
            over(true);
          },
          onPointerLeave: (e) => {
            said.onPointerLeave(e);
            over(false);
          },
        };
  const thing = thingAttr(props.page);
  // With a card picked, a mouse's hover over a column covers no column and not END TURN, or waits (fight.tsx `OVER_IT_ATTRS`).
  const clear = props.picked ? { "data-tip-clear": "", [TIP_OVER]: "" } : {};
  // A finger on the thing the card is aimed at plays it, though words are open: UNDO takes it back. A card for no thing is
  // played anywhere, so there the first tap only shuts the words.
  const through = props.aims ? { "data-tip-through": "" } : {};
  const arrived = useArrived(props.id === "cage" || props.id === "corner" ? HERO : props.id);
  const read = (e: PointerEvent<HTMLElement>) => {
    const drawn = drawnIn(ref.current?.closest('[data-region="fight"]') ?? null, props.r, ref.current);
    const next = { sign: signAt(drawn, designPoint(e.clientX, e.clientY)), drawn };
    setOn((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
  };
  // A mouse points without a press.
  const reads = { onPointerDownCapture: read, onPointerMoveCapture: (e: PointerEvent<HTMLElement>) => void (e.pointerType === "mouse" && read(e)) };
  const style: CSSProperties = { ...box(props.r), zIndex: Z_COLUMNS, touchAction: "manipulation", background: "transparent", border: "none", padding: 0, minHeight: 0, minWidth: 0, opacity: arrived ? 1 : 0 };
  if (props.playKey !== null)
    return (
      <ActionButton actionKey={props.playKey} tip={tip} control={`column-${props.id}`} attrs={{ "data-column-of": props.id, ...through, ...clear, ...thing, ...(props.drop === null ? {} : { "data-drop": props.drop }) }} style={style}>
        <span ref={(el) => void (ref.current = el as HTMLDivElement | null)} {...reads} style={{ position: "absolute", inset: 0 }} />
      </ActionButton>
    );
  return (
    <div
      ref={ref}
      {...tip}
      {...thing}
      {...clear}
      data-column-of={props.id}
      {...(props.drop === null ? {} : { "data-drop": props.drop })}
      role="img"
      aria-label={props.words.title}
      {...reads}
      style={style}
    />
  );
}

/** What of a thing's chips no sign drawn in its column says, once each, and never the thing's own words again: folded away, or drawn elsewhere. */
function unsigned(own: Listed, drawn: readonly Listed[], chips: readonly Listed[]): readonly Listed[] {
  const key = (r: Listed): string => `${r.title}\n${r.line}`;
  const said = new Set([own, ...drawn].map(key));
  return chips.filter((r) => !said.has(key(r)) && said.add(key(r)));
}

// ---- the hand ---------------------------------------------------------------------------------------------------------------

/** How big SCP-106's rot and fingers are on a tab, of a card's (behind.tsx). */
const ROT_U = 0.6;

/** What the next card, face down, is called on its tab at its longest: its width is reckoned by it. */
const NEXT_NAME = "BUFFERING";

/** What a finger held on a tab does: `along` as it slides to another's, `lift` as it goes up out of the row (phone/press.ts `alongRow`). */
type TabRead = HeldRead & Pick<ReadRow, "along" | "lift">;

/** The hand's tabs, all alike: each card's name whole, and as far as the row has room for it what it does. */
function Tabs(props: { readonly bits: PhoneFightBits; readonly aim: number | null; readonly reading: number | null; readonly tap: (h: HandCard) => void; readonly read: (h: HandCard) => TabRead; readonly sheet: (h: HandCard) => void; readonly drag: (h: HandCard) => (e: PointerEvent<HTMLElement>) => void }) {
  const b = props.bits;
  const { l, o, m, enc } = b;
  const hand = b.held.hand;
  const keeper = keeperOf(o);
  const { own } = b;
  const ends = (b.preview ?? b.shownTurn)?.signs ?? [];
  // Once they are in the cage nothing is minded, and no card has a mark (fight.tsx `spared`).
  const caught = b.preview !== null && clerksIn(b.cage, [b.preview]) && !clerksIn(b.cage);
  // The row is laid for all the hand had this turn, so a card played moves none of those before it; and from a new hand's
  // first card for the whole of it. Regression (filmed, 2026-12-24): laid for as many as had come, its tabs shrank and slid with each.
  const laid = useRef({ turn: "", n: 0, names: new Set<string>() });
  if (laid.current.turn !== b.turnKey) laid.current = { turn: b.turnKey, n: 0, names: new Set() };
  laid.current.n = Math.max(laid.current.n, b.row.length, b.dealtHand.length);
  for (const h of [...hand, ...b.dealtHand]) laid.current.names.add(cardLabel(h));
  // A hand of one card has two places by turns (fight.tsx `turnOver`), the next card face down in the other; both are as
  // wide as the longer of their names, so neither moves.
  const one = holdsOne(gameAt(o));
  const spots = useRef<Places | null>(null);
  if (one) spots.current = ((at: Places) => (own.laid.every((uid, i) => uid === hand[i]?.uid) ? at : placedAs(at, own.laid)))(turnOver(spots.current, b.turnKey, hand.map((h) => h.uid)));
  const stood = one ? (own.opens ? placedAs(spots.current!, own.seen) : spots.current!).at : null;
  const next = one && b.cage?.next !== undefined && b.choice === null ? { ...b.cage.next, at: nextPlace(spots.current!) } : null;
  const wide = [NEXT_NAME, ...hand.map((h) => cardLabel(h))].reduce((x, y) => (y.length > x.length ? y : x));
  const order: readonly (readonly [uid: number | null, name: string])[] = stood !== null ? Array.from({ length: Math.max(2, ...hand.map((h) => stood.get(h.uid)! + 1)) }, (_, i) => [hand.find((h) => stood.get(h.uid) === i)?.uid ?? null, wide] as const) : b.row.map((h) => [h?.uid ?? null, h === undefined ? "" : cardLabel(h)] as const);
  const rots = behindAt(b.cage, b.preview, m.told ?? null);
  const tabs = phoneHandSlots(l, order.map(([, name]) => name), one ? undefined : { n: laid.current.n, names: [...laid.current.names] }, own.on);
  // How many tabs stand past the row's ends (coordinator's choice c: a mark there says a swipe shows them).
  const [past, setPast] = useState({ left: 0, right: 0 });
  // A card carried is under the finger, so its place stands empty, as on the desk, until it is home.
  const uidDragged = () => (drags.get()?.aims === true ? null : ((drags.get() ?? drags.getBack())?.uid ?? null));
  const dragged = useSyncExternalStore(drags.subscribe, uidDragged, uidDragged);
  const scroller = useRef<HTMLDivElement | null>(null);
  useSwings(scroller);
  const count = () => {
    const el = scroller.current;
    const now = el === null || !tabs.scrolls ? { left: 0, right: 0 } : beyondRow(tabs.slots, el.scrollLeft, l.hand.w);
    setPast((was) => (was.left === now.left && was.right === now.right ? was : now));
  };
  useEffect(count);
  // A tab lifted hangs over the finger, so it is over the row where the finger is.
  b.overRow.current = placesOver(own, l.hand, order.flatMap(([uid], i) => (uid === null ? [] : [tabs.slots[i]!.x + tabs.slots[i]!.w / 2])), true, () => (tabs.scrolls ? (scroller.current?.scrollLeft ?? 0) : 0));
  // Held at the end of a row that scrolls, it has the row go on.
  const rolls = own.opens && tabs.scrolls;
  useEffect(() => {
    if (!rolls) return undefined;
    let next = requestAnimationFrame(function on() {
      const [held, el] = [drags.get(), scroller.current];
      next = requestAnimationFrame(on);
      if (held === null || el === null) return;
      const x = held.x - l.hand.x, was = el.scrollLeft;
      if (x < ROLLS.edge) el.scrollLeft -= ROLLS.by;
      else if (x > l.hand.w - ROLLS.edge) el.scrollLeft += ROLLS.by;
      if (el.scrollLeft !== was) drags.set({ ...held });
    });
    return () => cancelAnimationFrame(next);
  }, [rolls, l.hand.w]);
  /** The tabs as the page has them, one after the other as they were laid last: none is another element of the page's while one is held over them. */
  const onPage = order.map((_, i) => i).sort((i, j) => (own.ordered ? own.laid.indexOf(order[i]![0] ?? -1) - own.laid.indexOf(order[j]![0] ?? -1) : i - j));
  /** Whose tab a finger in the row is on, as far as it may stray. */
  const under = (x: number, y: number): number | null => {
    const near = [...(scroller.current?.querySelectorAll<HTMLElement>("[data-tab]") ?? [])].map((el) => ({ uid: Number(el.dataset["cardUid"]), r: el.getBoundingClientRect() })).filter(({ r }) => x >= r.left - READ_STRAY && x <= r.right + READ_STRAY && y >= r.top - READ_STRAY && y <= r.bottom + READ_STRAY);
    const off = ({ r }: (typeof near)[number]): number => Math.abs(x - (r.left + r.right) / 2);
    return near.sort((p, q) => off(p) - off(q))[0]?.uid ?? null;
  };
  /** Over this the finger has gone up out of the row, the room it may stray with it. */
  const topOfRow = (): number => scroller.current!.getBoundingClientRect().top;
  return (
    <div data-zone={ZONE.hand} {...{ [TIP_SPARE]: "" }} style={{ ...box(l.hand), zIndex: "calc(var(--z-live) + 1)" }}>
      <div ref={scroller} onScroll={count} style={{ position: "absolute", inset: 0, top: -12, paddingTop: 12, boxSizing: "border-box", overflowX: tabs.scrolls ? "auto" : "visible", overflowY: tabs.scrolls ? "hidden" : "visible", scrollbarWidth: "none" }}>
      <div style={{ position: "relative", width: tabs.scrolls ? tabs.span : "100%", height: "100%" }}>
        {own.on && keeper !== null && <Deeds spot={tabs.slots[0]!} arm={l.hand.x + tabs.slots[0]!.x - TRAY.rim * TAB_TRAY.u} u={TAB_TRAY.u} card={own.tray === dragged ? null : own.tray} says={trayTip(keeper.name, own.tray !== null, own.ordered)} />}
        {order.map(([uid], i) => {
          const rot = uid === null || dragged === uid ? undefined : rots.get(uid);
          const r = tabs.slots[i]!;
          return rot === undefined || uid === null ? null : (
            <span key={`under-${uid}`} style={{ ...box(r), pointerEvents: "none", isolation: "isolate" }}>
              <Rot uid={uid} so={rot} w={r.w} h={r.h} u={ROT_U} turn={i} />
            </span>
          );
        })}
        {onPage.map((i) => {
          const [uid] = order[i]!;
          if (next?.at === i) return <NextUp key="next" next={next} risks={(b.cage?.push ?? 0) > 0} box={tabs.slots[i]!} small />;
          const h = hand.find((x) => x.uid === uid);
          if (uid === null || h === undefined) return null;
          const chosen = b.choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as unknown as number) === h.uid)?.key ?? null);
          const plays = b.choice === null ? playsOf(m.legal, h.uid) : [];
          const says = b.choice === null ? playSays(h, plays, enc, m.obs?.turn ?? null) : choiceSays(h.uid, chosen);
          const blow = props.aim !== uid && staysFor(b.shownTurn?.cage ?? null, b.preview) ? null : blowOf(plays.map((k) => m.obs?.turn?.previews[k.key] ?? null));
          return <Tab key={uid} h={h} away={dragged === uid} goes={own.opens} brings={blow?.left ?? null} blank={cutOf(ends, uid, "blanks")?.n ?? null} cut={blow?.left ?? cutOf(ends, uid)?.n ?? (caught && props.aim !== uid ? 0 : null)} better={b.cage?.better?.includes(uid) === true} seen={b.cage?.seen?.includes(uid) === true} marked={b.barObs.video?.marked !== uid || b.choice !== null ? null : props.aim !== null && props.aim !== uid ? "goes" : "twice"} noWin={b.choice === null ? noWinOf(betOf(o, h), b.dare, enc.enemies) : null} again={overAgain(plays.map((k) => m.obs?.turn?.previews[k.key] ?? null))} wish={wishOf(props.aim === uid && b.preview !== null ? [b.preview] : plays.map((k) => m.obs?.turn?.previews[k.key] ?? null), uid)} spare={spareOf(plays.map((k) => ({ target: k.target, does: m.obs?.turn?.previews[k.key] ?? null })).filter((k) => props.aim !== uid || b.preview === null || k.does === b.preview))} draws={hatOf(plays.map((k) => m.obs?.turn?.previews[k.key] ?? null))} fits={fitsSlip(plays.map((k) => m.obs?.turn?.previews[k.key] ?? null))} o={b.onIt} r={tabs.slots[i]!} picked={props.aim === uid || props.reading === uid} can={b.choice === null ? h.playable && plays.length > 0 : chosen !== null} pale={b.choice === null && b.pales(h, takesThing(plays))} aims={takesThing(plays)} chosen={chosen} says={says} pan={tabs.scrolls} tap={() => props.tap(h)} read={props.read(h)} row={{ under, top: topOfRow }} sheet={() => props.sheet(h)} drag={plays.length > 0 || (own.ordered && b.choice === null) ? props.drag(h) : undefined} />;
        })}
        {order.map(([uid], i) => {
          const r = tabs.slots[i]!;
          const h = hand.find((x) => x.uid === uid);
          return h === undefined || dragged === uid || (own.on && i === 0) ? null : (
            <span key={`peg-${uid}`} style={{ position: "absolute", left: r.x, top: 0, zIndex: 2 }}>
              <Peg plays={h.playable || b.choice !== null} w={r.w} drop={11} bite={props.aim === uid || props.reading === uid ? 1 : 5} wide={10} />
            </span>
          );
        })}
        {order.map(([uid, name], i) => {
          const rot = uid === null || dragged === uid ? undefined : rots.get(uid);
          const r = tabs.slots[i]!;
          return rot === undefined || uid === null ? null : (
            <span key={`rot-${uid}`} style={{ ...box(r), pointerEvents: "none", isolation: "isolate" }}>
              <Fingers uid={uid} so={rot} w={r.w} u={ROT_U} name={name} />
            </span>
          );
        })}
      </div>
      </div>
      <MoreMark n={past.left} side="left" />
      <MoreMark n={past.right} side="right" />
    </div>
  );
}

/**
 * At an end of a hand too long for its row, how many cards are not whole in sight there (coordinator's choice c), over the picture of the one cut
 * off and none of its words. Regression (a player, 2026-12-28): of eleven cards the last was cut in two and nothing said so, for only one
 * more than half gone was counted; and none was at the left end.
 */
function MoreMark(props: { readonly n: number; readonly side: "left" | "right" }) {
  const right = props.side === "right";
  if (props.n === 0) return null;
  const way = <svg width={8} height={10} viewBox="0 0 8 10" aria-hidden="true" style={{ flex: "none" }}><path d={right ? "M2 1l4 4-4 4" : "M6 1l-4 4 4 4"} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.4 }} /></svg>;
  return (
    <span data-hand-more={props.side} className="display" role="img" aria-label={`${props.n} more ${props.n === 1 ? "card" : "cards"} to the ${props.side}`} style={{ position: "absolute", [props.side]: 0, top: "50%", transform: "translateY(-50%)", zIndex: 3, display: "inline-flex", alignItems: "center", gap: 3, height: 18, padding: "0 5px", boxSizing: "border-box", borderRadius: 3, border: `1.5px solid ${PALETTE.cream}`, background: PALETTE.ink, color: PALETTE.cream, fontSize: 13, lineHeight: 1, pointerEvents: "none" }}>
      {right ? <>{props.n}{way}</> : <>{way}{props.n}</>}
    </span>
  );
}

/** The mark of a card that playing now makes better, in its tab's corner; the numbers at the tab's foot leave it its room. */
const BETTER_PX = 14;
/** The slip of what a kept card costs on a tab, and the sheet of what it gives, at its foot too, and the one of a card that frightens a thing more than once (signs.tsx `TimesOver`). */
const CUT_W = 30, AGAIN_W = 26, SPARE_W = 48;

/** The paper left over a tab's picture: the name's upper half stands on it, so the name hides less of his face. */
const TAB_SKY = 10;
/** His face in the window `w` by `h` that a narrow tab's name leaves under it: the picture `tall` high, laid with its one thing in the window. */
const faceUnder = (picture: string, w: number, h: number, tall: number): CSSProperties => ({ position: "absolute", width: 2 * tall, height: tall, left: Math.min(0, Math.max(w - 2 * tall, w / 2 - faceAcross(picture) * 2 * tall)), top: (Math.min(0, h - tall) * downTo(picture)) / 100 });

/** How near the row's end a card held has a long row go on, and how far in one frame, in px. */
const ROLLS = { edge: 40, by: 5 } as const;
/** How far past a tab's edge the finger that reads it may stray. */
const READ_STRAY = 10;
function Tab(props: { readonly h: HandCard; /** It is being dragged. */ readonly away: boolean; /** The row makes room for one held over it. */ readonly goes: boolean; /** What it costs him if it is still here as the turn ends (signs.tsx `CutStamp`); 0, and pale, with all who take that in the cage. */ readonly cut: number | null; /** The Fright it then gives SCP-2303 (`BlankSheet`). */ readonly blank: number | null; /** What the card itself brings down on him (from-far.ts `blowOf`), which `cut` then says. */ readonly brings: number | null; readonly better: boolean; /** A thing here has seen it before, so its Fright is half. */ readonly seen: boolean; /** The viewers marked it (video-marked.tsx): it works twice, or with another card held it goes. */ readonly marked: "twice" | "goes" | null; /** Its dare can't be won. */ readonly noWin: NoWin | null; /** It frightens a thing more than once (signs.tsx `overAgain`). */ readonly again: OverAgain | null; /** What SCP-738 makes of it: the card it handed back has its price on it. */ readonly wish: ReturnType<typeof wishOf>; /** What it has over for the thing it goes to (`SpareMark`). */ readonly spare: ReturnType<typeof spareOf>; /** The cards Top Hat draws for it (`HatMark`). */ readonly draws: number | null; /** It fits the next sign of SCP-049's slip. */ readonly fits: boolean; readonly o: BeastObs; readonly r: Rect; readonly picked: boolean; readonly can: boolean; /** By somebody's rule it would do nothing now, or once the card held is played (fight.tsx `palesIn`). */ readonly pale: boolean; readonly aims: boolean; readonly chosen: ActionKey | null; readonly says: ReturnType<typeof playSays>; readonly pan: boolean; readonly tap: () => void; readonly read: TabRead; readonly row: Pick<ReadRow, "under" | "top">; /** The mouse's other button. */ readonly sheet: () => void; readonly drag: ((e: PointerEvent<HTMLElement>) => void) | undefined }) {
  const { h, r } = props;
  // The hold under way (phone/press.ts): read from the window's pointer events, as a drag takes the tab's own.
  const holding = useRef<(() => void) | null>(null);
  const held = useRef(false);
  const finger = useRef(false);
  const stop = () => {
    holding.current?.();
    holding.current = null;
  };
  useEffect(() => stop, []);
  // While Clear the Shelves waits for his pick, a tab says what its name uses up and the Block of it.
  const gone = props.o?.byName?.[h.uid];
  const hushed = gone === undefined ? hushedNow(props.o, h) : undefined, loud = gone === undefined ? (hushed?.n ?? loudNow(props.o, h)) : null;
  const dead = props.chosen === null && !props.can ? deadLine(h, gameAt(props.o)) : null;
  const picture = useCardPicture(h.card as string);
  const paper = props.picked ? "color-mix(in srgb, var(--focus) 30%, var(--card, var(--paper)))" : "var(--card, var(--paper))";
  const says = r.w >= TAB_SAYS_W;
  const named = cardLabel(h), larger = useTextFactor(), name = tabName(named, r.w, larger);
  // A narrow tab's picture begins under the name; a wider one's is behind it.
  const inner = { w: r.w - 4, h: r.h - 4 }, sky = says ? TAB_SKY : Math.ceil(tabNamePx(r.w, larger) * TAB_LINE) + TAB_TOP + 2;
  // On a picture the words and the marks stand on strips of the tab's own paper, where they stand without one.
  const strip: CSSProperties | undefined = picture === null ? undefined : { background: paper, boxShadow: `0 0 0 2px ${paper}`, borderRadius: 1, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" };
  const style: CSSProperties = {
    ...box(r),
    isolation: "isolate",
    boxSizing: "border-box",
    padding: `${TAB_TOP}px ${TAB_PAD}px ${TAB_PAD}px`,
    borderRadius: 6,
    border: `2px solid ${props.picked ? "var(--focus)" : "var(--card-frame, var(--line))"}`,
    background: paper,
    color: "var(--on-card, var(--ink))",
    opacity: props.away ? 0 : (props.can && !props.pale) || props.chosen !== null ? 1 : 0.6,
    transform: props.picked ? `translateY(${-TAB_UP}px)` : undefined,
    transformOrigin: "50% 0",
    transition: `transform var(--t-fast)${props.goes && !props.away ? ", left var(--t-fast), top var(--t-fast), height var(--t-fast)" : ""}`,
    // A card a finger can drag takes no pan of the browser's, in a row that scrolls too: its drag slides the row (the
    // shell's ui/drag.ts `handRow`).
    touchAction: props.pan && props.drag === undefined ? PAN_X : "none",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    overflow: "hidden",
    ...HOLDS,
    minHeight: 0,
    minWidth: 0,
    textAlign: "left",
  };
  const beside = props.better ? BETTER_PX + 6 : 0;
  const againBeside = beside + (props.fits ? FITS_W + 2 : 0);
  // What a card left in his hand does stands on every card, so it has a row of its own over the foot. Regression (a player, 2026-12-28): with SCP-2303 and
  // SCP-7416 in the room both lay on the foot of every tab, and no card said how loud it is. How many times over it frightens stands in that row too, where
  // there is room: the same day, at the foot, it took the place of the very number he had to compare.
  const leftW = Math.min(CUT_W, Math.floor((r.w - TAB_IN - 2) / 2)), leftUp = 1 + TAB_MARKS_H + 2, blankBeside = props.cut !== null ? leftW + 2 : 0;
  const upBeside = blankBeside + (props.blank !== null ? leftW + 2 : 0), againUp = upBeside + AGAIN_W <= r.w - TAB_IN;
  const harder = props.wish !== null && "harder" in props.wish ? props.wish.harder : null, harderBeside = againBeside + (props.again !== null && !againUp ? AGAIN_W + 2 : 0);
  const spareBeside = harderBeside + (harder !== null ? CUT_W + 2 : 0);
  const again = props.again === null ? null : overAgainTab(props.again);
  const seenBeside = spareBeside + (props.spare !== null ? SPARE_W + 2 : 0);
  const noWinBeside = seenBeside + (props.seen ? SEEN_W + 2 : 0);
  const drawsBeside = noWinBeside + (props.noWin !== null ? NO_WIN_W + 2 : 0);
  const viewersBeside = drawsBeside + (props.draws !== null ? CUT_W + 2 : 0);
  const marked = viewersBeside + (props.marked !== null ? MARKED_W + 2 : 0);
  const body = (
    <>
      <span className="display" data-tab-name="" style={{ alignSelf: says ? "flex-start" : "center", fontSize: name.size, lineHeight: TAB_LINE, whiteSpace: "nowrap" }}>
        <span style={says ? strip : undefined}><RowName set={name} /></span>
      </span>
      <span style={{ paddingRight: marked }}>
        <TabMarks numbers={gone !== undefined ? [{ glyph: "exhausted", n: gone.cards }, { glyph: "block", n: gone.block }] : handNumbers(props.o, h)} loud={loud} struck={hushed !== undefined} w={r.w - TAB_IN - marked} most={2} least={says || gone !== undefined ? 1 : 0} paper={strip} />
      </span>
      {picture !== null && (
        <span aria-hidden="true" data-tab-picture="" style={{ position: "absolute", inset: 0, top: sky, overflow: "hidden", zIndex: -1 }}>
          {says ? <Art artKey={picture} w={r.w} h={r.h - TAB_SKY} style={{ objectPosition: liesIn(picture, r.w, r.h - TAB_SKY) }} /> : <Art artKey={picture} w={2 * (r.h - TAB_SKY)} h={r.h - TAB_SKY} style={faceUnder(picture, inner.w, inner.h - sky, r.h - TAB_SKY)} />}
          <SignUntil card={h.card as string} glyph={cardGlyph(props.o, h)} w={inner.w} h={inner.h - sky} />
        </span>
      )}
      {props.cut !== null && (
        <span {...{ [props.brings === null ? "data-cut" : "data-brings"]: props.cut }} data-preview="" aria-hidden="true" className="display" style={{ position: "absolute", right: 1, bottom: leftUp, width: leftW, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 1, borderRadius: 3, border: `1.5px solid ${slipRed(props.cut)}`, background: "var(--chip)", color: slipRed(props.cut), fontSize: 13, lineHeight: "15px" }}>
          <Glyph name="hit" size={12} />
          {props.cut}
        </span>
      )}
      {props.blank !== null && (
        <span data-blank={props.blank} data-preview="" aria-hidden="true" className="display" style={{ position: "absolute", right: 1 + blankBeside, bottom: leftUp, width: leftW, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 1, borderRadius: "3px 7px 3px 3px", border: `1.5px solid ${PALETTE.ink}`, background: PALETTE.sheet, color: PALETTE.ink, fontSize: 13, lineHeight: "15px" }}>
          <Glyph name="scare" size={12} />
          {props.blank}
        </span>
      )}
      {props.fits && <FitsTab right={1 + beside} name={named} />}
      {props.seen && <SeenTab right={1 + seenBeside} />}
      {props.marked !== null && <MarkedTab name={named} goes={props.marked === "goes"} right={1 + viewersBeside} />}
      {props.noWin !== null && <NoWinTab of={props.noWin} right={1 + noWinBeside} />}
      {again !== null && (
        <span {...again.attrs} data-preview="" role="img" aria-label={again.label} className="display" style={{ position: "absolute", right: 1 + (againUp ? upBeside : againBeside), bottom: againUp ? leftUp : 1, width: AGAIN_W, boxSizing: "border-box", textAlign: "center", borderRadius: 3, border: `1.5px solid ${PALETTE.ink}`, background: PALETTE.lemon, color: PALETTE.ink, fontSize: 13, lineHeight: "15px" }}>
          ×{again.times}
        </span>
      )}
      {props.spare !== null && (
        <span data-spare={props.spare.n} role="img" aria-label={`${props.spare.n} Fright to spare`} className="display" style={{ position: "absolute", right: 1 + spareBeside, bottom: 1, width: SPARE_W, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 2, borderRadius: 3, border: `1.5px solid ${PALETTE.ink}`, background: PALETTE.cream, color: PALETTE.ink, fontSize: 11, lineHeight: "15px" }}>
          {props.spare.n} SPARE
        </span>
      )}
      {props.draws !== null && (
        <span data-hat-draws={props.draws} data-preview="" role="img" aria-label={`Draw ${props.draws}`} className="display" style={{ position: "absolute", right: 1 + drawsBeside, bottom: 1, width: CUT_W, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 1, borderRadius: 3, border: `1.5px solid ${PALETTE.ink}`, background: PALETTE.cream, color: PALETTE.ink, fontSize: 13, lineHeight: "15px" }}>
          <Glyph name="draw" size={12} />+{props.draws}
        </span>
      )}
      {harder !== null && (
        <span data-harder={harder} data-preview="" role="img" aria-label={`SCP-738 hits ${harder} harder`} className="display" style={{ position: "absolute", right: 1 + harderBeside, bottom: 1, width: CUT_W, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 1, borderRadius: 3, border: `1.5px solid ${PALETTE.ink}`, background: PALETTE.lemon, color: PALETTE.ink, fontSize: 13, lineHeight: "15px" }}>
          <Glyph name="hit" size={12} />+{harder}
        </span>
      )}
      {props.better && (
        <span data-better="" style={{ position: "absolute", right: 2, bottom: 3, display: "inline-flex" }}>
          <StripEnd h={BETTER_PX - 2} on />
        </span>
      )}
    </>
  );
  const readBy = (e: PointerEvent<HTMLElement>) => {
    const { show, along, lift, done } = props.read;
    holding.current = holdReads(window, e.nativeEvent, TIP_SLOP, TIP_PRESS_MS, alongRow(e.nativeEvent, { held: h.uid, along, lift, ...props.row }), {
      show: () => {
        held.current = true;
        show();
      },
      done: (stood) => {
        held.current = stood;
        done(stood);
      },
    });
  };
  const handlers = {
    ...(props.picked ? {} : { [HANGS]: "" }),
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      stop();
      held.current = false;
      finger.current = e.pointerType !== "mouse";
      if (finger.current && e.button === 0) readBy(e);
      props.drag?.(e);
    },
    onContextMenu: (e: { preventDefault(): void }) => {
      e.preventDefault();
      // A finger's long press asks for the menu too: it is read above.
      if (!finger.current) props.sheet();
    },
    onClickCapture: (e: { preventDefault(): void; stopPropagation(): void }) => {
      // The release of a finger that read the card picks nothing.
      if (!held.current) return;
      held.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
  const label = dead !== null ? `${named}: ${dead.line}` : named;
  if (props.chosen !== null)
    return (
      <span {...handlers} data-hand-card={h.uid} data-card-uid={h.uid} data-card-zone={ZONE.hand} data-tab="" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
        <ActionButton actionKey={props.chosen} attrs={{ "data-fan": "hand", ...(props.says === null ? {} : saysOf(props.says)) }} style={{ ...style, left: 0, top: 0 }}>
          {body}
        </ActionButton>
      </span>
    );
  return (
    // With words open, the press that closes them is the card's too, which it only picks up or lifts. Regression (Act 1 by
    // finger, 2026-12-23): once a thing's words had been read, the next drag of a card only closed them.
    <button type="button" {...handlers} {...(props.says === null ? {} : saysOf(props.says))} {...(props.aims ? { [TAKES_THING]: "" } : {})} {...(props.pale ? { "data-pale": "" } : {})} data-tip-through="" data-hand-card={h.uid} data-card-uid={h.uid} data-card-zone={ZONE.hand} data-tab="" data-fan="hand" aria-pressed={props.picked} aria-label={label} onClick={props.tap} style={style}>
      {body}
    </button>
  );
}

/** A tab's claim of what its play does (page.ts `Says`), as the desk's card carries it. */
function saysOf(s: NonNullable<ReturnType<typeof playSays>>): Readonly<Record<string, string>> {
  return { "data-says": s.what, "data-says-of": s.of, ...(s.n === null ? {} : { "data-says-n": String(s.n) }), "data-says-on": s.on.join(" ") };
}

// ---- a card read --------------------------------------------------------------------------------------------------------

/**
 * A card of his hand large over his side with all its words, in one place (`heldFace`), and why it can't be played now:
 * the one a finger is held on, for as long as it is down (as asked, 2026-12-23), or the one picked, whose `press` is a tap
 * as the stage under it takes one, and a hold.
 */
function HeldFace(props: { readonly card: HandCard; readonly o: BeastObs; readonly at: Rect; /** Beside it: why it can't be played, or, while a finger is held on it, that it has been seen before or that its dare can't be won. */ readonly says: string | null; readonly press: { readonly tap: () => void; readonly hold: HeldRead } | null }) {
  const { at, press } = props, face = faceOf(props.card, props.card.uid, props.o);
  const holding = useRef<(() => void) | null>(null), held = useRef(false);
  const stop = () => {
    holding.current?.();
    holding.current = null;
  };
  useEffect(() => stop, []);
  const handlers = press === null ? {} : {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      stop();
      held.current = false;
      if (e.button !== 0) return;
      const show = () => {
        held.current = true;
        press.hold.show();
      };
      const done = (stood: boolean) => {
        held.current = stood;
        press.hold.done(stood);
      };
      holding.current = holdReads(window, e.nativeEvent, TIP_SLOP, TIP_PRESS_MS, () => true, { show, done });
    },
    onContextMenu: (e: { preventDefault(): void }) => {
      e.preventDefault();
      held.current = true;
      press.hold.show();
    },
    onClick: () => void (held.current || press.tap()),
  };
  return (
    <div data-region="held-face" style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-live) + 5)", pointerEvents: "none" }}>
      <div {...handlers} data-card-read={press === null ? "held" : "picked"} style={{ ...box(at), ...(press === null ? {} : { pointerEvents: "auto", touchAction: "manipulation" }) }}>
        {/* The press is this box's alone: the card's own explanation opened over the page its hold opens (2026-12-23). */}
        <div style={{ pointerEvents: "none" }}>
          <Card face={face} among={[face]} w={at.w} h={at.h} zone="held" textLeast={HELD_PX} wordsFirst />
        </div>
      </div>
      {props.says !== null && (
        <span style={{ position: "absolute", left: at.x + at.w + 6, top: at.y, maxWidth: 230, padding: "4px 10px", borderRadius: "var(--radius)", background: "var(--tip)", color: "var(--on-tip)", fontSize: 14, lineHeight: 1.3 }}>
          <Words text={props.says} />
        </span>
      )}
    </div>
  );
}

/** All there is about a card of the hand: its sheet, with what it does now or why it can't be played, and the way to the wiki on that where its line gives no reason. */
function FightSheet(props: { readonly bits: PhoneFightBits; readonly card: HandCard; readonly dead: string | null; readonly now: string | null; readonly close: () => void }) {
  const { o, l } = props.bits;
  const { card, dead } = props;
  const why = useTip({ title: "Why not?", line: dead ?? "" });
  const act = dead === null || !asksWhy({ line: dead }) ? {} : {
    act: (
      <button type="button" {...why} data-control="sheet-why" onClick={() => openWhy(whyReason(card), `Play ${cardLabel(card)}`)} style={{ flex: 1, fontSize: 20, minHeight: TAP }}>
        WHY?
      </button>
    ),
  };
  return <PhoneSheet size={l.size} card={card} uid={card.uid} o={o} close={props.close} note={dead ?? props.now} {...act} />;
}

// ---- the ends of the turn ---------------------------------------------------------------------------------------------

/**
 * END TURN in the right corner, the right thumb's: the play disc and its words (LN17: the video site's play; LN24: its
 * plain words), what it does under them; while the pack offers it, HOLD DOOR stacked over it, as on the desk (cage.tsx
 * `Ends`). Each is one control the whole of its room, so a finger finds it; the words of each mark are in its own hold.
 */
function PhoneEnds(props: { readonly ends: CageTurn["ends"]; readonly hp: number; readonly point: NonNullable<EndsProps["point"]>; /** The ends the card in the air changes (cage.tsx `endsAir`). */ readonly then: CageTurn["ends"]; /** Whom what the end costs waits for (quiet.ts). */ readonly waits: Awaited; /** Why the door is not his to hold (cage.tsx `heldOffLine`). */ readonly noHold: string | null; readonly free: Free | null; /** No card of his hand can be played (cage.tsx `nothingLeft`). */ readonly lit: boolean; readonly l: PhoneFightLayout; /** A card is picked: a column's hover stays off these. */ readonly held: boolean }) {
  const press = props.ends.find((x) => x.payload === "press") ?? null;
  const over = props.ends.find((x) => x.payload === "hold") ?? null;
  const gate = useEndGate(), points = useEndPointed(props.point), calls = useCall(props.waits), call = over === null ? calls : null;
  if (press === null && over === null) return null;
  const then = (o: CageTurn["ends"][number]) => props.then.find((x) => x.payload === o.payload);
  const { split } = props.l.phone, whole = props.l.ends;
  // The prizes under HOLD DOOR take a second row there: its height comes from the taller button under it.
  const more = over !== null && takesPrizes(over, then(over)) ? 12 : 0;
  const top = { ...split.top, h: split.top.h + more }, bottom = { ...split.bottom, y: split.bottom.y + more, h: split.bottom.h - more };
  return (
    <div data-region="ends" role="group" aria-label="The end of your turn" {...gate} {...points} {...(props.held ? { "data-tip-clear": "" } : {})} style={{ ...box(whole), zIndex: "calc(var(--z-live) + 1)" }}>
      {over !== null && <EndButton o={over} hp={props.hp} then={then(over)} waits={props.waits} noHold={null} free={null} r={{ x: top.x - whole.x, y: top.y - whole.y, w: top.w, h: top.h }} />}
      {press !== null && <EndButton o={press} hp={props.hp} then={then(press)} waits={props.waits} noHold={props.noHold} free={props.free} lit={props.lit && call === null} r={over === null && call === null ? { x: 0, y: 0, w: whole.w, h: whole.h } : { x: bottom.x - whole.x, y: bottom.y - whole.y, w: bottom.w, h: bottom.h }} />}
      {call !== null && <OneMore call={call} w={top.w} h={top.h} flat style={{ position: "absolute", left: top.x - whole.x, top: top.y - whole.y }} />}
    </div>
  );
}

/** Each end's control on a phone: its name, its word and its glyph (END TURN's is the play disc). */
const END_FACE = {
  press: { moveOn: "end-turn", control: CONTROL.endTurn, word: null, glyph: null },
  hold: { moveOn: "hold-door", control: CONTROL.holdDoor, word: HOLD_WORDS, glyph: "hold" },
} as const;

/** The largest letters up to `most` that hold these words in `w`. */
function pxIn(words: string, w: number, most: number): number {
  let px = most;
  while (px > TEXT_LEAST && textW(words, px, "display") > w) px--;
  return px;
}

/** Whether HOLD DOOR says what he takes home by it, now or as the card in the air would have it (a room one hand long). */
const takesPrizes = (o: CageTurn["ends"][number], then: CageTurn["ends"][number] | undefined): boolean => o.payload === "hold" && [o, then].some((x) => (x?.oneHand?.pays.length ?? 0) > 0);

function EndButton(props: { readonly o: CageTurn["ends"][number]; readonly hp: number; readonly then?: CageTurn["ends"][number] | undefined; readonly waits?: Awaited; readonly noHold: string | null; readonly free: Free | null; readonly lit?: boolean; readonly r: Rect }) {
  const o = props.o;
  const face = END_FACE[o.payload];
  const waits = useAwaited(props.waits ?? null);
  const tip = useTip({ title: o.name, line: (waits ? "" : endSays(o, undefined, props.noHold)) || (props.free !== null ? FREE_TIP.line : "") });
  const main = o.payload === "press";
  const tall = props.r.h >= 80;
  // END TURN under HOLD DOOR has its marks on a line of the button's whole width: up to four stand there, and beside the
  // disc the price ran out of the button (2026-12-22). So has HOLD DOOR where it has prizes to say (as seen, 2026-12-24).
  const prizes = takesPrizes(o, props.then);
  const under = !tall && (face.glyph === null || prizes);
  // What the button says in a room one hand long is longer (cage.tsx `endWords`): beside HOLD DOOR its disc stands smaller for it.
  const words = face.word ?? endWords(props.then ?? o), long = under && words.length > END_TURN_WORDS.length;
  // With larger words the count and the price take of the disc's room, the count as far as the button is wide.
  const textPx = useTextPx(), free = tall ? Math.max(14, Math.min(textPx(14), (props.r.w - 14) / widthOf(`${props.free?.n ?? 0} OF 10 FREE TO PLAY`, 1, "loud"))) : 14, price = tall ? textPx(12) : 12;
  const disc = (long ? 22 : Math.min(tall ? (o.oneHand === undefined ? 44 : 32) : 32, props.r.h - (under ? 20 : 12))) - Math.ceil(free - 14 + price - 12);
  const wordPx = o.payload === "press" ? pxIn(words, props.r.w - 14 - (tall ? 0 : disc + 6), 20) : 17;
  const marks = waits ? null : <EndMarks o={o} hp={props.hp} then={props.then} px={price} w={props.r.w - 12 - (tall || under ? 0 : 32) - (o.sinks === undefined || tall ? 0 : 27)} />;
  const sinks = o.sinks === undefined ? null : <SinksTab name={o.sinks.name} w={props.r.w - 12} narrow={!tall} />;
  const named = (
    <>
      {face.glyph === null ? <EndFace size={disc} lit={props.lit === true} /> : <Glyph name={face.glyph} size={prizes ? 18 : Math.min(26, disc)} />}
      <span style={{ display: "flex", flexDirection: "column", alignItems: tall ? "center" : "flex-start", gap: 2 }}>
        <FreeCards free={props.free} inControl={tall ? "wide" : "narrow"} px={free} />
        <span {...(face.word !== null || words === endWords(o) ? {} : { "data-preview": "" })} className="display" style={{ fontSize: wordPx, lineHeight: 1, whiteSpace: "nowrap", ...(face.word !== null || words === endWords(o) ? {} : IN_THE_AIR) }}>
          {words}
        </span>
        {!under && marks}
        {!under && sinks}
      </span>
    </>
  );
  return (
    <EndsAsSaid o={o} then={waits ? undefined : props.then} free={props.free}>
      <ActionButton actionKey={o.sends ?? o.key} moveOn={face.moveOn} control={face.control} tip={tip} {...(main ? { attrs: MAIN_KEY } : {})} style={{ ...box(props.r), display: "flex", flexDirection: tall || under ? "column" : "row", alignItems: "center", justifyContent: "center", gap: under ? 2 : tall ? 4 : 6, padding: "2px 4px", minHeight: TAP, boxSizing: "border-box", ...HOLDS }}>
        {under ? <span style={{ display: "flex", alignItems: "center", gap: 6 }}>{named}</span> : named}
        {under && (sinks === null ? marks : <span style={{ display: "flex", alignItems: "center", gap: 5, maxWidth: "100%" }}>{marks}{sinks}</span>)}
      </ActionButton>
    </EndsAsSaid>
  );
}

/**
 * What an end costs, as marks on its control: the bars that break, where they fit (`endRow`), and the health lost, one number (cage.tsx `CostUnder`),
 * then the rare ones: the Doorman's own door, the key he comes back by, the Fright the door gives, the run's end. What the door does is on the page
 * already (the cage's bars over their push, in yellow where they are short) and in the control's own words. Regression (a
 * first fight by finger, 2026-12-23): a phone's END TURN had a door with a 1, bars with a 6 and a price in one row, or a
 * shield alone, and none of it was read at once.
 * Regression (2026-12-22): a phone's END TURN said "10" where five of it broke bars and 5 reached him.
 */
function EndMarks(props: { readonly o: CageTurn["ends"][number]; readonly hp: number; readonly then: CageTurn["ends"][number] | undefined; /** The width its row has, and its letters' size at the most. */ readonly w: number; readonly px: number }) {
  const o = props.o, priced = props.then ?? o, doors = priced.doors;
  const dashed = (other: boolean): { readonly "data-preview"?: string } => (other ? { "data-preview": "" } : {}), air = (other: boolean): CSSProperties => (other ? { ...IN_THE_AIR, borderRadius: 3 } : {});
  const breaks = barsGone, barsOther = breaks(priced) !== breaks(o), swingsOther = doorsOther(o, props.then);
  const hype = [...(priced.hype.pays > 0 ? [`−${priced.hype.pays}`] : []), ...(priced.hype.gets > 0 ? [`+${priced.hype.gets}`] : [])];
  const price = hitOnly(priced) ? `00${priced.costs}` : pricedEnd(priced) ? `−${priced.costs > 0 ? priced.costs : ""}${mayBeMore(priced) ? (priced.costs > 0 ? "+?" : "?") : ""} HEALTH` : "";
  const rare = (priced.brings !== undefined ? 1 : 0) + (doors !== null && doors.swings > 0 ? 1 : 0) + (doors?.back === true ? 1 : 0) + (o.endsRun ? 1 : 0) + (priced.gives === undefined ? 0 : 1);
  // Under a row of prizes there is room for a line of the common size and no more. Regression (a player, 2026-12-28): "-37 HEALTH" lay over HOLD DOOR's lower edge.
  const large = takesHalf(priced, props.hp) ? halfRow(props.w, { price, rare, hype }) : null, prized = (priced.oneHand?.pays.length ?? 0) > 0;
  const half = large === null || !prized ? large : { ...large, px: Math.min(large.px, props.px) };
  const row = half === null ? endRow(props.w, { hype, broken: breaks(priced), price, rare }, props.px) : { px: TEXT_LEAST, bars: false };
  const parts: ReactNode[] = [];
  // A room one hand long: what he takes home, and that walking on costs nothing (cage.tsx `RoomUnder`).
  const inAir = props.then === undefined ? {} : IN_THE_AIR;
  for (const r of priced.oneHand?.pays ?? []) parts.push(<span key={`home-${r.heads ?? ""}-${r.push ?? ""}-${r.pays}`} style={{ display: "inline-flex", borderRadius: 4, ...inAir }}><HomeSign r={r} size={12} inControl /></span>);
  if (walksFree(priced)) parts.push(<span key="free" data-costs-nothing="" style={{ fontSize: pxIn(COSTS_NOTHING, props.w, props.px + 2), ...inAir }}>{COSTS_NOTHING}</span>);
  if (row.bars)
    parts.push(
      <span key="breaks" {...{ [priced.cellBars.taken > 0 && priced.hits.bars === 0 ? "data-cell-takes" : "data-door-breaks"]: String(breaks(priced)) }} {...dashed(barsOther)} style={{ display: "inline-flex", alignItems: "center", ...air(barsOther) }}>
        <Glyph name="bars" size={12} />−<span data-value-of={barsOther || priced.cellBars.taken > 0 ? undefined : VALUE.breaks(o.payload)}>{breaks(priced)}</span>
      </span>,
    );
  if (priced.brings !== undefined) parts.push(<span key="brings" data-brings={String(priced.brings.length)} {...dashed(o.brings === undefined)} style={{ display: "inline-flex", ...air(o.brings === undefined) }}><Glyph name="call" size={14} /></span>);
  if (doors !== null && doors.swings > 0)
    parts.push(
      <span key="own-door" data-own-door-under={doors.shuts ? "shuts" : "swings"} {...dashed(swingsOther)} style={{ display: "inline-flex", alignItems: "center", ...air(swingsOther) }}>
        <Glyph name={doors.shuts ? "shut" : "swing"} size={12} />
        {doors.shuts ? null : doors.swings}
      </span>,
    );
  if (doors?.back === true) parts.push(<Glyph key="comes-back" name="opensOwn" size={12} />);
  if (priced.gives !== undefined) parts.push(<span key="gives" data-door-gives={priced.gives} {...dashed(priced.gives !== o.gives)} style={{ display: "inline-flex", alignItems: "center", ...air(priced.gives !== o.gives) }}><Glyph name="scare" size={12} />{priced.gives}</span>);
  if (o.endsRun) parts.push(<Glyph key="run-ends" name="runEnds" size={14} />);
  if (pricedEnd(priced))
    parts.push(
      <span key="costs" data-costs={o.payload} data-takes-half={half === null ? undefined : ""} data-preview={props.then === undefined ? undefined : ""} style={{ display: "inline-flex", alignItems: "center", ...(half === null ? {} : { ...WARN, fontSize: half.px, padding: `${prized ? 0 : 1}px ${half.side}px` }), ...(props.then === undefined ? {} : IN_THE_AIR) }}>
        <EndCostWords o={priced} then={props.then !== undefined} fist={half === null ? 13 : half.px} />
      </span>,
    );
  for (const n of hype)
    parts.push(
      <span key={`hype${n}`} data-end-hype={n} data-preview={props.then === undefined ? undefined : ""} style={{ display: "inline-flex", alignItems: "center", ...(props.then === undefined ? {} : IN_THE_AIR) }}>
        <Glyph name="hype" size={12} />{n}
      </span>,
    );
  if (parts.length === 0) return null;
  return (
    <span data-end-under={o.payload} className="display" style={{ display: "inline-flex", alignItems: "center", gap: END_ROW.gap, fontSize: row.px, lineHeight: 1, whiteSpace: "nowrap", ...(o.oneHand === undefined ? {} : { flexWrap: "wrap", justifyContent: "center", gap: "1px 3px", maxWidth: props.w }) }}>
      {parts}
    </span>
  );
}

// ---- the fallen --------------------------------------------------------------------------------------------------------

/** The fallen on the floor, each a finger's spot to read (phone/fight.tsx `phoneFallenSpot`), none of it over the ends under them. */
function PhoneFallen(props: { readonly bits: PhoneFightBits }) {
  const l = props.bits.l;
  const placed = l.fallen.map((p) => {
    const spot = phoneFallenSpot(p.box);
    return { ...p, box: { ...spot, y: Math.min(spot.y, l.ground - spot.h) } };
  });
  return <FallenSpots fallen={fallenOf(props.bits.m)} placed={placed} />;
}

/** Whether a press on the page is one a finger made while a hold would read: re-exported for the tests. */
export const phoneTipSlop = TIP_SLOP;
