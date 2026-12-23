// The fight on a phone held sideways (the YARD kit, beast stage 2, 2026-12-19): the parts the desk's fight draws
// (fight.tsx `Fight`), where phone/fight.tsx lays them, played by a finger.
//
// A tap on a hand card's tab picks it: its name and words stand in the read band over the bar and the captions, and its
// forecast stands where it always does, on the lines, the cage's plate, his plate, his counts and under END TURN, all in
// sight. A tap on a thing's column then plays it there; a card that aims at no thing is played by the band's PLAY or a
// tap on him or the cage. A second tap on the tab, or the band's close mark, puts it down. A drag from a tab plays it
// where it is dropped. A finger held on a tab reads its card for as long as it is down: its whole face large at the top
// left, and its forecast on the page as a picked card's; lifted or slid off, the card is back in the hand and nothing is
// played. A tap on the band's card opens the card's sheet: its whole face and its words, the card made better beside it.
// A tap on a column with no card picked lists everything drawn in it, each with its
// words; while a card is picked, a hold does.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { EncounterView, EnemyView, Game, Observation } from "../../../../packages/core/src/index.ts";
import type { ActionKey, PlateModel, Rect, ViewProps } from "../../../../packages/shell/src/game.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { designPoint, designRect, drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { whyNot } from "../../../../packages/shell/src/ui/refused.ts";
import { Fill } from "../../../../packages/shell/src/ui/plate/Fill.tsx";
import { IntentRow } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../../packages/shell/src/ui/plate/Plate.tsx";
import { StatusRow } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, RunBar } from "../../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TIP_OVER, TIP_SPARE, TIP_PRESS_MS, TIP_SLOP, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { useAlong, useArrived } from "../../../../packages/shell/src/ui/presence.ts";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { openWhy } from "../../../../packages/shell/src/wiki/store.ts";
import { terms } from "../../wiki/terms.ts";

/** What a dare is, as the dare term's popout says it. */
const DARE_LINE = terms.terms.find((t) => t.id === "dare")?.short ?? "";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { look } from "../art.tsx";
import { Card, useCardPicture } from "../pictured.tsx";
import { MoreSigns, StampsOver, asksOf, usePlateSigns, CagePairs, CagePlate, CageCounts, Count, DareChips, ForfeitFlies, EndGives, LandsOn, doorsTip, END_TURN_WORDS, GO_IN_WORDS, WALK_AWAY_WORDS, DoorWay, HOLD_WORDS, useEndGate, endLine, pricedEnd, EndCostWords, gateLit, gateUp, EXACT, stoppedBy, heldOffLine, frightLine, playNow, pushOfLine, CLASS_NAME, FreeCards, NextUp, freeNow, nothingLeft, EndFace, signMarks, barsMore, Brink } from "../cage.tsx";
import { faceAcross } from "../skin/pictures.ts";
import { CHALK, PALETTE } from "../skin.tsx";
import { StripEnd, useBetterHeard } from "../black-bar.tsx";
import type { Dress } from "../dress.tsx";
import { PhoneFinder, Shade } from "../finder.tsx";
import { LOOK } from "../look.ts";
import { HANGS, Peg, Rail, useSwings } from "../rail.tsx";
import type { DoorsDo } from "../../mechanics/cage/gate.ts";
import { ENTER_TIP } from "../../mechanics/cage/words.ts";
import { OnLens } from "../on-lens.tsx";
import { OwnDoor } from "../own-door.tsx";
import { floorOf, litBy } from "../skin/brush.ts";
import { givenBack } from "../dress.tsx";
import { FallenSpots } from "../fallen.tsx";
import { goesOn, openDoorBox, AheadNote, AimRing, ChoicePrompt, DrawnBox, FloorOn, ForfeitNote, Ghost, HeroAfter, LeftBehind, MAP_LINE, PILE_OPENS, PILE_TIPS, PRIZE_LINE, RestedNote, RoomLit, choiceSays, deadLine, dropKey, endsNow, figureLine, comingLine, ComingSigns, playSays, playsOf, takesThing, whyReason, CardBox, NumbersOf, insideOf, boxSpot, figureBox, pileTip, playsLeft, playsLeftTip, owedStill, cardNamed, ShutCells, cellBoxOf, turnOver, nextPlace, InFront, saysWhyAt } from "../fight.tsx";
import { Fear, lowPlate } from "../low-health.tsx";
import type { FreePlay, HandChoice, LensSpot, Places } from "../fight.tsx";
import { chapterAct } from "../seam.ts";
import type { BeastObs, CageThing, CageTurn, CardPick, DareView, Model, PlayPreview, Shape, ThingMark } from "../shape.tsx";
import { ownSign, wornBy } from "../plate-signs.ts";
import { rodsOf, CONTROL, DRAWER, DROP, HERO, TAKES_THING, VALUE, ZONE, lostBy, thingFigure } from "../shape.tsx";
import type { HandCard, comersOf, comingOf } from "../table.tsx";
import { atTheDoor, platesRule, cageOf, encounterOf, enemyShown, faceOf, fallenOf, fightCut, handNumbers, intentOf, keeperOf, loudNow, hoverSays, traitsLine, thingNow, caughtByEvery, signAfter, withTaken, changing, hisCell, withHarder } from "../table.tsx";
import type { PhoneFightLayout } from "./fight.tsx";
import { BAND_RULES_PX, BAND_TITLE_PX, TAB_IN, TAB_LINE, TAB_PAD, TAB_SAYS_W, TAB_TOP, bandHolds, captionHolds, cornerOf, heldFace, phoneFallenSpot, phoneHandSlots, pickedFace, phoneReadBand, tabName } from "./fight.tsx";
import type { LineChip } from "./marks.tsx";
import { TabMarks, chipRows, lineChips } from "./marks.tsx";
import type { Listed } from "./parts.tsx";
import { PhoneSheet, PhoneStyle, box, listedWords, wordsIn } from "./parts.tsx";
import { holdReads } from "./press.ts";
import type { HeldRead } from "./press.ts";
import { TAP, lineH } from "./rect.tsx";
import { sayFor, useSaid } from "./words.tsx";
import { Fingers, Rot, SinksTab, Sunk, behindAt } from "../behind.tsx";
import { FITS_W, FitsTab, PhoneSlip, fitsSlip } from "../slip.tsx";
import type { BarsThen, OverAgain, Signed, SignsProps } from "../signs.tsx";
import { AtTheDoor, ComesBack, Due, GetsOut, IN_THE_ROOM, Machine, Misses, NewBars, OtherDoorway, OutAtTheGate, Pulls, Threads, WhoGoes, clerksIn, cutOf, doorwayOf, endingOf, endsHeld, overAgain, overAgainTab, slipRed, sureOf } from "../signs.tsx";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../../packages/shell/src/stage/timing.ts";
import { PhoneHeld, phoneDress } from "./views.tsx";
import { phoneBar } from "./bar.tsx";
import { OfferFan, offerTip } from "../offer.tsx";
import type { Door } from "../door.tsx";
import { CageBars, Slammed, filled, rising, useRises } from "../door.tsx";
import type { Tally } from "../pay.tsx";
import { CagePay, CountPay, payRows } from "../pay.tsx";
import { Leaving, Mores, RungTag, idleSign, rungRows, sleepRows } from "../one-hand.tsx";
import type { RoomNow } from "../one-hand.tsx";
import type { Room } from "../aim.ts";
import { landsAt, roomOf, thingAt } from "../aim.ts";
import { behindCount } from "../behind.ts";
import { gameAt } from "../acts.ts";
import { RoomLight } from "../room-light.tsx";
import { Lamps } from "../lamps.tsx";
import { awaited, useAwaited } from "../quiet.ts";
import type { Come } from "../first-use.ts";
import { unlessCome } from "../first-use.ts";
import type { Awaited } from "../quiet.ts";
import { staysUp } from "../skin/no.ts";
import { Tape } from "../tape.tsx";
import { ScriptOver, inCut, GateSays } from "../script-stage.tsx";
import { holdsOne } from "../../mechanics/cage/deals.ts";
import { DeckItem, deckSays } from "../bag.tsx";
import { foePage, thingAttr, thingPage } from "../wiki.tsx";

type Props = ViewProps<Shape>;

/** What the desk's fight works out for the page (fight.tsx `Fight`), handed to the phone's. */
export type PhoneFightBits = {
  readonly m: Model;
  readonly send: Props["send"];
  readonly dress: Dress | null;
  readonly l: PhoneFightLayout;
  readonly o: BeastObs;
  readonly enc: EncounterView;
  readonly dealt: boolean;
  readonly cage: CageTurn["cage"] | null;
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
  /** The things the card held misses whole, by uid. */
  readonly missed: readonly number[];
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
  readonly ahead: { readonly n: number; readonly line: string } | null;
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
  readonly played: Game;
  readonly theatre: boolean;
  readonly lens: LensSpot | null;
  readonly firstOn: string | null;
  /** A card that aims at no thing is picked or dragged: the whole room is lit, and a tap anywhere in it plays the one picked. */
  readonly lit: boolean;
  /** What it is for, each lit (fight.tsx `goesOn`); null for a card that aims, and for none. */
  readonly on: ReturnType<typeof goesOn> | null;
  readonly turnKey: string;
  readonly lineOf: (uid: number) => CageThing | null;
  /** A finger or the mouse is on this thing, or off it: the whole page then shows the picked card played on it. */
  readonly over: (uid: number) => (on: boolean) => void;
  /** The thing the finger, the mouse or the card dragged is over, by uid. */
  readonly overThing: number | null;
  /** The things the card picked or dragged can go to, each ringed (fight.tsx `AimRing`). */
  readonly goesTo: readonly number[];
};

/** What a tap off the things a picked card aims at says. */
export const AIM_WHY = "Click a loose thing to play it on. One in the cage can't be picked.";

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

export function PhoneFight(props: { readonly bits: PhoneFightBits }) {
  const b = props.bits;
  const { m, send, l, o, enc, dress } = b;
  const he = changing(m);
  // The door that wins the fight is shutting on what stands in the cage.
  const shutting = l.things.some((t) => t.stand === "cage" && b.caged.some((c) => c.uid === t.uid));
  // Where a cell just shut is on its way from the cage's place to its own.
  const [door, setDoor] = useState<Door>(null);
  const aim = m.aim;
  const blockWords = useStore().game.words.block;
  useBetterHeard(levelOf(m.shell.settings.motion) === "off" ? null : (m.told?.better ?? null));
  // A card read without being picked (one that cannot be played now): its band, as a picked card's.
  const [reading, setReading] = useState<number | null>(null);
  // The card a finger is held on.
  const [heldOn, setHeldOn] = useState<number | null>(null);
  // The card whose sheet stands open over the page.
  const [sheet, setSheet] = useState<number | null>(null);
  const latest = useRef(m);
  latest.current = m;
  const hand = b.held.hand;
  const inHand = (uid: number | null): HandCard | null => (uid === null ? null : (hand.find((h) => h.uid === uid) ?? null));
  // A card that leaves the hand takes its band and its sheet with it.
  useEffect(() => {
    if (reading !== null && inHand(reading) === null) setReading(null);
    if (sheet !== null && inHand(sheet) === null) setSheet(null);
    if (heldOn !== null && inHand(heldOn) === null) setHeldOn(null);
  });
  const inRoom = useRef<Room>(null!);
  inRoom.current = roomOf(l, l.hand.y, b.enemyOf, b.played);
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
  const readHeld = (h: HandCard): TabRead => {
    const was = aim ?? reading;
    let now = was;
    const along = (uid: number): void => {
      setHeldOn(uid);
      if (b.choice === null && uid !== now) pick(uid);
      now = uid;
    };
    return {
      show: () => along(h.uid),
      along,
      done: () => {
        setHeldOn(null);
        if (b.choice === null && now !== was) pick(was);
      },
    };
  };
  const dragFrom = (h: HandCard) => (e: PointerEvent<HTMLElement>) => {
    if (playsOf(m.legal, h.uid).length === 0 || b.choice !== null) return;
    const t = designRect(e.currentTarget);
    startDrag({
      uid: h.uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: { x: t.x + t.w / 2 - TAB_GHOST.w / 2, y: t.y - TAB_GHOST.h - 8, w: TAB_GHOST.w, h: TAB_GHOST.h },
      blocked: () => latest.current.shell.replayKind === "other",
      ...(takesThing(playsOf(m.legal, h.uid)) ? { over: (x: number, y: number) => landsAt(inRoom.current, { x, y }) } : {}),
      onDrop: (c, target, at) => {
        const r = dropKey(latest.current.legal, c, target);
        if (r === null) return "none";
        if ("up" in r) {
          staysUp(c);
          send({ kind: "local", msg: { t: "aim", card: c } });
          return "none";
        }
        if ("why" in r) {
          saysWhyAt(r.why, at);
          return "none";
        }
        act(r.key);
        return "taken";
      },
    });
  };
  const thingCol = (uid: number) => l.phone.columns.find((c) => c.id === thingFigure(uid))?.r ?? null;
  const ends = b.shownTurn === null ? [] : endsNow(b.shownTurn, m.legal);
  // What the things' rules do as the turn ends, as it stands and with the card held played.
  const signsNow = b.shownTurn?.signs ?? [], signsThen = endsHeld(b.heldPlays, signsNow);
  const hero = l.stands.get(HERO)!;
  const cut = fightCut(m, l);
  const backdrop = look.backdrop(b.enc.case.id as string, b.cage?.gate?.stage);
  const sheetCard = inHand(sheet);
  const heldCard = inHand(heldOn);
  // The corner holds the notes (a rest's heal, a dare forfeited) over the dares when both are drawn.
  const noted = m.rest !== null || b.landed !== null || b.ahead !== null;
  const notesR: Rect = noted && b.dare !== null ? { ...l.notes, h: 24 } : l.notes;
  const daresR: Rect = noted ? { ...l.dares, y: l.dares.y + 26, h: Math.max(24, l.dares.h - 26) } : l.dares;
  return (
    <div
      data-region="fight"
      data-form-phone=""
      style={{ position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none", ...litBy(backdrop), ...inCut(cut) }}
      // A card picked is put down by a tap on nothing at all, as on a desk (2026-12-23).
      // A tap beside a thing the card can go to, or on its figure where a crowd's column is its line alone, is on that thing.
      onClick={(e) => {
        if (aim === null || b.choice !== null || (e.target as Partial<Element> | null)?.closest?.("button, [data-column-of]") != null) return;
        const uid = thingAt(inRoom.current, designPoint(e.clientX, e.clientY));
        const on = b.aimKeys.find((k) => k.target !== null && k.target === uid);
        if (on !== undefined) act(on.key);
        else if (e.target === e.currentTarget) drop();
      }}
    >
      <PhoneStyle />
      {LOOK === null ? <FightBar bits={b} /> : <FightCorners bits={b} />}
      {dress?.foot !== undefined && <div aria-hidden="true" style={{ position: "absolute", left: l.stage.x, top: l.stage.y + l.stage.h, width: l.stage.w, height: 0, pointerEvents: "none" }}>{dress.foot(l.stage.w)}</div>}
      <FloorOn backdrop={backdrop} stage={l.stage} window={l.window} radius={dress?.frame.radius ?? 0} />
      {LOOK !== null && <Shade ground={floorOf(backdrop).far} w={l.size.w} words={PHONE.bar} />}
      <Fear hp={b.heroModel.hp} max={b.heroModel.maxHp} bars={b.cage?.bars ?? 0} />
      <div data-drop={DROP.stage} aria-hidden="true" style={{ ...box(l.stage), pointerEvents: "none" }} />
      {b.lit && <RoomLit rect={{ x: l.stage.x, y: l.stage.y, w: l.stage.w, h: l.bandTop - l.stage.y }} over={false} whole={b.on!.things.length > 0} onClick={() => b.freeAim !== null && act(b.freeAim.key)} />}
      {b.on?.him === true && <AimRing figure={HERO} box={l.phone.heroColumn} over={false} />}
      {b.on?.cage === true && <AimRing figure="cage" box={l.phone.cageColumn} over={false} />}
      {LOOK === null && dress?.mark !== undefined && <div aria-hidden="true" style={{ ...box(l.phone.mark), pointerEvents: "none" }}>{dress.mark(l.phone.mark.w)}</div>}
      {b.lens !== null && <OnLens lens={b.lens} first={b.firstOn} onLands={() => send({ kind: "local", msg: { t: "heard", what: "marks" } })} />}
      {l.camera.w > 24 && <DrawnBox svg={look.camera({ w: l.camera.w, h: l.camera.h })} w={l.camera.w} h={l.camera.h} attrs={{ "data-camera": "" }} style={{ position: "absolute", left: l.camera.x, top: l.camera.y }} />}
      <PhoneFallen bits={b} />
      <NumbersOf figure={HERO} box={figureBox(hero, "")} />
      <div data-read-by-column="" style={{ pointerEvents: "none" }}>
        {LOOK === null ? (
          <Plate plate={b.heroModel} name="You" rect={l.heroPlate} u={PHONE.u} style={lowPlate(b.heroModel.hp, b.heroModel.maxHp)} />
        ) : (
          b.heroModel.statuses.length > 0 && <div className="plate" style={{ position: "absolute", left: l.heroPlate.x, top: l.heroPlate.y - 26, padding: 2 }}><StatusRow figure={HERO} statuses={b.heroModel.statuses} u={PHONE.u} /></div>
        )}
      </div>
      {noted && (
        <div style={{ ...box(notesR), display: "flex", alignItems: "flex-start", justifyContent: "flex-end", flexWrap: "wrap", gap: 4, zIndex: "var(--z-live)", pointerEvents: "none" }}>
          <RestedNote heal={m.rest} style={{ fontSize: 13, padding: "0 8px" }} />
          <ForfeitNote landed={b.landed} style={{ fontSize: 13, padding: "0 8px" }} />
          <AheadNote up={b.ahead} style={{ fontSize: 13, padding: "0 8px" }} />
        </div>
      )}
      <style>{platesRule(m)}</style>
      {b.preview !== null && <HeroAfter preview={b.preview} block={m.view?.encounter?.block ?? enc.block} hp={m.view?.hp ?? b.o.run.hp} plate={{ ...l.heroPlate, y: l.heroPlate.y + 3 }} />}
      {/* What a column reads (his counts, the corner's dares, the cage's plate) is read by its column's tap: under a finger
          these are words, not presses. */}
      <div data-read-by-column="" style={{ pointerEvents: "none" }}>
        <CardBox cards={b.held.box} next={b.dealt ? (b.cage?.nextHand ?? null) : null} spot={boxSpot(l, true)} o={o} />
        {b.dealt && b.cage !== null && <CageCounts cage={b.cage} chalk={b.shownTurn?.chalk ?? 0} box={l.counts} preview={b.preview} held={o.hype} />}
        {b.dealt && b.dare !== null && <DareChips dare={b.dare} owed={owedStill(o, m.view?.encounter?.turn ?? enc.turn)} box={daresR} told={m.told?.dares ?? []} landed={m.told?.forfeits?.length ?? 0} />}
      </div>
      <div data-read-by-column="" style={{ pointerEvents: "none" }}>
        <ShutCells m={m} l={l} enemyOf={b.enemyOf} g={b.played} theatre={b.theatre} cage={b.dealt ? b.cage : null} door={door} onDoor={setDoor} onHeard={(what) => send({ kind: "local", msg: { t: "heard", what } })} tally={b.tally} burns={endingOf("burns", signsThen, signsNow)} />
      </div>
      <div style={{ ...box(l.cage), zIndex: 1, pointerEvents: "none", ...(door === "there" ? { opacity: 0 } : {}) }}>
        {shutting ? (
          <>
            <Slammed size={l.cage} big={b.tally?.big ?? 0} keys={hisCell(m)}>
              {hisCell(m) !== "open" && <DrawnBox svg={look.cell({ w: l.cage.w, h: l.cage.h })} w={l.cage.w} h={l.cage.h} attrs={{ "data-open-cage": String(b.inCage) }} />}
            </Slammed>
            {b.tally !== null && <CountPay tally={b.tally} at={{ x: l.cage.w / 2, y: l.cage.h * 0.05 }} />}
          </>
        ) : (
          <CageBars size={{ w: l.cage.w, h: l.cage.h }} inside={insideOf(l)} onLands={() => send({ kind: "local", msg: { t: "heard", what: "lands" } })} tight={b.tight} burst={b.burst} {...rodsOf(b.cage)} more={b.cage === null ? 0 : barsMore(b.cage, b.preview)} onRod={(step) => send({ kind: "local", msg: { t: "heard", what: "rod", step } })} attrs={{ "data-open-cage": String(b.inCage) }} />
        )}
      </div>
      {b.theatre && <InFront stage={l.stage} />}
      {b.dealt && b.cage !== null && (
        <div data-read-by-column="" style={{ pointerEvents: "none" }}>
          {!shutting && door !== "there" && <CagePay pays={b.cage.pays} preview={b.preview} rect={l.cage} tight={b.tight} burst={b.burst} over={b.inCage === 0 && b.cage.stored?.who.length === 0} />}
          {!shutting && door !== "there" && b.cage.oneHand !== undefined && <RungTag room={b.cage.oneHand} plays={b.heldPlays} rect={l.cage} />}
          {b.cage.oneHand !== undefined && <Mores cage={b.cage} turn={b.shownTurn} plays={b.heldPlays} feetOf={(uid) => l.signs.get(uid) ?? null} />}
          <OfferFan offer={b.cage.offer} preview={b.preview} boxOf={(on) => (on === "cage" ? l.cage : door !== null ? null : cellBoxOf({ m, l, enemyOf: b.enemyOf, g: b.played }, on))} />
          {b.cage.pairs !== undefined && !shutting && door !== "there" && <CagePairs cage={b.cage} preview={b.preview} rect={l.cage} things={l.things} />}
          <CagePlate cage={b.cage} box={l.plate} preview={b.preview} />
          {!shutting && door !== "there" && b.barsThen.counted !== undefined && (b.preview === null || b.barsThen.then) && <NewBars n={b.barsThen.bars - b.barsThen.counted.bars} old={b.barsThen.counted.bars} who={b.barsThen.counted.by} faint={b.barsThen.then} cage={l.cage} u={0.8} />}
          {!shutting && door !== "there" && <AtTheDoor things={b.signed} him={atTheDoor(b.cage, m)} does={b.preview?.does ?? sureOf(b.heldPlays)} cage={l.cage} stage={l.stage} u={0.7} />}
          {!shutting && door !== "there" && <WhoGoes things={b.signed} preview={b.preview} cage={l.cage} stage={l.stage} u={0.6} />}
          {!shutting && door !== "there" && <GetsOut things={b.signed} preview={b.preview} cage={l.cage} stage={l.stage} u={0.7} card={44} />}
          {!shutting && door !== "there" && <OtherDoorway things={b.signed} out={doorwayOf(endingOf("stepsOut", signsThen, signsNow))} door={b.preview?.door ?? b.cage.door} held={b.preview !== null} cage={l.cage} u={0.7} />}
          {!shutting && door !== "there" && <Pulls things={b.signed} ends={endingOf("pulled", signsThen, signsNow)} cage={l.cage} stage={l.stage} u={0.62} />}
          {!shutting && door !== "there" && <Threads things={b.signed} stage={l.stage} u={0.7} />}
          {!shutting && door !== "there" && <OutAtTheGate things={b.signed} door={b.cage.door} then={b.preview?.door ?? null} cage={l.cage} u={0.7} />}
        </div>
      )}
      {b.things.map((e) => {
        const uid = e.uid as unknown as number;
        const t = l.things.find((x) => x.uid === uid);
        const rect = l.lines.get(uid);
        const ir = l.phone.intents.get(uid);
        const x = b.lineOf(uid);
        if (t === undefined || rect === undefined) return null;
        const shown = enemyShown(e as never, m.view?.encounter ?? null);
        const caught = t.stand === "cage" && caughtByEvery(b.shownTurn, uid);
        const sign = signAfter(shown, b.aimedAt(uid)?.move, lostBy(x));
        const ring = thingCol(uid);
        const stood = l.stands.get(t.figure);
        return (
          <div key={uid}>
            {ir !== undefined && uid !== he && <IntentRow figure={t.figure} intent={idleSign(b.room, uid, b.preview?.oneHand, b.aimedAt(uid)?.move) ?? withHarder(withTaken(intentOf(sign.enemy, caught, b.played, b.cage?.waiting, sign.lost), b.shownTurn, uid, b.preview), signsThen, uid)} u={PHONE.u} style={{ ...sign.style, position: "absolute", left: ir.x, top: ir.y, width: ir.w, height: ir.h, justifyContent: "center", alignItems: "center", zIndex: "var(--z-live)", pointerEvents: "none" }} />}
            {b.missed.includes(uid) && x !== null && ir !== undefined && <Misses who={x.name} uid={uid} at={{ x: ir.x + ir.w / 2 - 50, y: ir.y - 24, w: 100, h: 24 }} u={0.8} />}
            {x !== null && t.stand === "loose" && ir !== undefined && <Due x={x} after={b.aimedAt(uid)} at={{ x: ir.x + ir.w / 2 - 70, y: ir.y - 26, w: 140, h: 26 }} u={0.8} />}
            {x !== null && <PhoneLine thing={thingNow(x, shown)} rises={uid === he} onBody={wornBy(x, { in3D: b.theatre, phone: true })} turn={m.view?.encounter?.turn ?? b.enc.turn} held={b.heldPlays.length > 0} page={foePage(e.enemy as string)} box={rect} preview={b.aimedAt(uid)} gives={b.doors?.on === uid ? b.doors.gives : 0} chips={chipsFor(b, uid, blockWords)} />}
            {/* One in the cage: over its sign, for its line's own signs stand up from its plate to there, and over where that rises to as it gets out. Regression (filmed, 2026-12-23): the "+63" of a burst lay on them. */}
            {t.stand === "cage" && ir !== undefined && l.phone.overSigns !== null && <span data-lands-on={t.figure} aria-hidden="true" style={{ position: "absolute", left: ir.x, top: l.phone.overSigns - 10, width: ir.w, height: 1, pointerEvents: "none" }} />}
            {t.stand === "loose" && stood !== undefined && <NumbersOf figure={t.figure} box={figureBox(stood, e.enemy as string, b.played)} />}
            {x?.foe?.slip !== undefined && stood !== undefined && <PhoneSlip who={x.name} uid={uid} slip={x.foe.slip} figure={figureBox(stood, e.enemy as string, b.played)} does={b.preview?.does ?? sureOf(b.heldPlays)} />}
            {x?.foe?.ask === "scp_106" && stood !== undefined && <Sunk who={x.name} uid={uid} holds={x.foe.holds ?? []} told={m.told ?? null} small={b.small} of={t.figure} figure={figureBox(stood, e.enemy as string, b.played)} stage={l.stage} head={{ y: ir === undefined ? stood.intent.y : ir.y + ir.h }} u={0.62} />}
            {b.doors?.on === uid && stood !== undefined && <OwnDoor doors={b.doors} faint={b.doors.faint} him={figureBox(stood, e.enemy as string, b.played)} u={0.6} tips={false} />}
            {t.stand === "loose" && (b.goesTo.includes(uid) || b.on?.things.includes(uid) === true) && ring !== null && <AimRing figure={t.figure} box={ring} over={b.overThing === uid} />}
          </div>
        );
      })}
      {b.dealt && (
        <div data-read-by-column="" style={{ pointerEvents: "none" }}>
          {b.comers.map((c) => {
            const ir = l.phone.intents.get(c.into ?? c.uid);
            return ir === undefined ? null : <ComingSigns key={`next-${c.uid}`} comer={c} says={comingLine(cageOf(o), c)} over={{ x: ir.x + ir.w / 2, y: ir.y + ir.h }} size={15} />;
          })}
        </div>
      )}
      {b.dealt && b.machines.map((t) => <Machine key={`machine-${t.x.uid}`} t={t} dial={t.dial ?? null} ends={b.shownTurn?.signs ?? []} small={b.small} made={m.told?.made?.foe === t.x.uid ? m.told.made : undefined} pile={{ x: l.window.x, y: l.window.y + l.window.h, w: 40, h: 10 }} still={levelOf(m.shell.settings.motion) === "off"} stage={l.stage} u={0.62} />)}
      {b.choice === null && <PhoneCaptions r={l.phone.caption} said={b.said} />}
      <ScriptOver m={m} cut={cut} l={l} things={b.things} room={{ x: 0, y: l.phone.caption.y, w: l.stage.x + l.stage.w, h: l.stage.y + l.stage.h - l.phone.caption.y }} phone />
      <GateSays m={m} l={l} px={14} w={230} />
      <RoomLight m={m} l={l} />
      <Lamps m={m} l={l} />
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: l.phone.rail.y + 3, pointerEvents: "none", zIndex: 1 }}><Rail w={l.phone.rail.w} h={10} /></div>
      <Tape m={m} kase={enc.case.id as string} />
      {/* The columns a tap reads, and plays a picked card on. */}
      <div data-at-once="" style={{ display: "contents" }}>
        <Columns bits={b} picked={aim !== null ? inHand(aim) : null} heroX={hero.feet.x} thingCol={thingCol} act={act} chips={(uid) => chipsFor(b, uid, blockWords)} />
      </div>
      <Tabs bits={b} aim={aim} reading={reading} tap={tap} read={readHeld} sheet={(h) => setSheet(h.uid)} drag={dragFrom} />
      {b.choice !== null ? (
        <>
          <ChoicePrompt choice={b.choice} spot={l.choice} giving={b.cage?.giving} oneRow />
          {b.done !== null && (
            <ActionButton actionKey={b.done} moveOn="done" control="done-choosing" style={{ ...box(l.done), fontSize: 18 }}>
              DONE
            </ActionButton>
          )}
        </>
      ) : (
        b.dealt &&
        b.shownTurn !== null && m.told?.gate !== "leaves" && <PhoneEnds ends={ends} waits={awaited(m, b.enc.case.id as string, b.things)} room={b.cage?.oneHand} noHold={b.cage == null ? null : heldOffLine(b.cage.door)} free={holdsOne(gameAt(o)) ? 0 : freeNow(b.held.hand, playsLeft(gameAt(o), encounterOf(o)))} lit={nothingLeft(b.held.hand, b.m.shell.replayKind === "other")} l={l} held={aim !== null} />
      )}
      <ForfeitFlies landed={m.told?.forfeits ?? []} to={{ x: hero.feet.x, y: hero.feet.y - hero.height * 0.45 }} />
      <ComesBack cards={givenBack(m)} from={{ x: l.cage.x + l.cage.w / 2, y: l.cage.y + l.cage.h * 0.55 }} pile={{ x: l.window.x, y: l.window.y + l.window.h, w: 40, h: 10 }} small={b.small} stage={l.stage} rate={levelOf(m.shell.settings.motion) === "off" ? 0 : speedFactor[m.shell.settings.speed]} u={0.5} />
      {picked === null && b.choice === null && <DoorWay ends={ends} box={openDoorBox(b.things, l, b.played)} />}
      {heldCard !== null && <HeldFace card={heldCard} o={o} at={heldFace(l)} dead={b.choice === null && playsOf(m.legal, heldCard.uid).length === 0 ? deadLine(heldCard, gameAt(o)).line : null} />}
      {picked !== null && picked.uid === aim && heldCard === null && b.choice === null && <HeldFace card={picked} o={o} at={pickedFace(l, b.on?.him === true || b.on?.cage === true)} dead={null} />}
      {picked !== null && heldCard === null && b.choice === null && <ReadBand bits={b} card={picked} open={() => setSheet(picked.uid)} close={drop} play={aim === picked.uid ? b.freeAim : null} />}
      {sheetCard !== null && <PhoneSheet room={{ x: 0, y: 0, w: l.size.w, h: l.size.h }} card={sheetCard} uid={sheetCard.uid} o={o} close={() => setSheet(null)} />}
      <DragLayer
        faceOf={(uid) => {
          const h = hand.find((x) => x.uid === uid);
          return h === undefined ? null : { ...faceOf(h, h.uid, o), text: "" };
        }}
        draw={(face, w, h) => (
          <>
            <Card face={face} w={w} h={h} kindWord={false} />
            <GhostSays thing={b.overThing === null ? null : b.lineOf(b.overThing)} then={b.overThing === null ? null : b.aimedAt(b.overThing)} />
          </>
        )}
      />
    </div>
  );
}

/**
 * What the card dragged does to the thing under the finger, at the ghost's foot: the finger lies on that thing's plate,
 * which says it too (Act 1 by finger, 2026-12-23).
 */
function GhostSays(props: { readonly thing: CageThing | null; readonly then: LinePreview }) {
  const { thing: x, then } = props;
  if (x === null || then === null || (then.fright === x.fright && then.atLeast !== true)) return null;
  const runsIn = then.inCage && !x.inCage;
  return (
    <span data-ghost-says="" className="display" style={{ position: "absolute", left: 5, right: 5, bottom: 5, height: 21, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, borderRadius: 4, fontSize: 16, lineHeight: 1, whiteSpace: "nowrap", background: runsIn ? "var(--focus)" : PALETTE.paper, color: runsIn ? PALETTE.paper : PALETTE.ink }}>
      →{then.fright}
      {then.atLeast === true && "+"}
      <span style={{ fontSize: 11 }}>/{x.nerve}</span>
    </span>
  );
}

// ---- the bar ----------------------------------------------------------------------------------------------------------

/** The same in the look that is being tried (look.ts), in the picture's corners: the piles stand by the hand, in his health's old place. */
function FightCorners(props: { readonly bits: PhoneFightBits }) {
  const { o, l, dress, send, held, come, heroModel } = props.bits;
  const n = (x: number | null) => (x === null ? undefined : x);
  const toPlay = playsLeft(gameAt(o), encounterOf(o));
  const piles = (
    <>
      {toPlay !== null ? (
        <span data-zone={ZONE.draw} style={{ display: "inline-flex" }}>
          <BarItem glyph="played" n={toPlay.left} valueOf={VALUE.playsLeft} label={playsLeftTip(toPlay.left, toPlay.limit).title} tip={playsLeftTip(toPlay.left, toPlay.limit)} />
        </span>
      ) : (
        <PileItem pile="draw" words={PILE_TIPS.draw} n={n(held.draw)} open={() => send({ kind: "drawer", open: DRAWER.draw })} />
      )}
      <PileItem pile="discard" words={pileTip("discard", gameAt(o))} usedWords={pileTip("exhausted", gameAt(o))} n={n(held.discard)} open={() => send({ kind: "drawer", open: DRAWER.discard })} out={held.out.map((c) => c.name)} used={held.exhausted ?? 0} style={unlessCome(come, "discard", "played", "exhausted")} />
    </>
  );
  return (
    <>
      <PhoneFinder
        size={l.size}
        live={heroModel.hp > 0}
        channel={props.bits.barDress === null ? null : (phoneDress(props.bits.barDress, props.bits.barObs, true).items[0] ?? null)}
        plate={{ ...heroModel, statuses: [] }}
        variant={o.run.tuning?.name ?? null}
        money={{ gold: o.run.gold, tip: { title: `${o.run.gold} prize money`, line: PRIZE_LINE } }}
        deck={{ ...deckSays(o, true), open: () => send({ kind: "drawer", open: "deck" }) }}
        held={
          <>
            <PhoneHeld o={o} />
            <LeftBehind o={o} />
          </>
        }
        more={<UndoButton style={{ minHeight: TAP, minWidth: 56, padding: "0 6px", ...unlessCome(come, "undo") }} />}
        map={o.run.map === undefined ? null : { tip: { title: "The map", line: MAP_LINE }, here: false, open: () => send({ kind: "drawer", open: "map" }) }}
      />
      <div className="display" style={{ ...box({ ...l.piles.draw, w: l.piles.discard.x + l.piles.discard.w - l.piles.draw.x }), display: "flex", alignItems: "center", gap: 4, zIndex: "var(--z-live)" }}>{piles}</div>
    </>
  );
}

/** The fight's bar on a phone: the dress, prize money and trophies at its left; the piles, UNDO, the deck and the map at its right (phone/bar.tsx). */
function FightBar(props: { readonly bits: PhoneFightBits }) {
  const { o, l, dress, barDress, send, held, come, m, cage } = props.bits;
  // The Route line under the bar is not drawn on a phone (its 22 px are the stage's): its word is the map's.
  const folds = phoneBar(l.size, { fight: true, trophies: o.run.relics.length, behind: behindCount(gameAt(o), o) !== null, owed: false, cells: false, map: o.run.map !== undefined, out: held.out.length > 0, used: (held.exhausted ?? 0) > 0, variant: (o.run.tuning?.name ?? null) !== null, chapter: dress?.middle !== undefined }).folds;
  const dressed = barDress === null ? {} : { dress: phoneDress(barDress, props.bits.barObs, folds.includes("dress")) };
  const n = (x: number | null) => (x === null ? undefined : x);
  const toPlay = playsLeft(gameAt(o), encounterOf(o));
  return (
    <RunBar
      style={{ ...box(l.bar), visibility: "visible" }}
      {...dressed}
      {...(dress === null || folds.includes("chapter") ? {} : { middle: dress.middle?.(o, chapterAct(m)) })}
      left={
        <>
          <BarItem glyph="prize" n={o.run.gold} valueOf={VALUE.prize} label={`Prize money ${o.run.gold}`} tip={{ title: `${o.run.gold} prize money`, line: PRIZE_LINE }} />
          <PhoneHeld o={o} />
          <LeftBehind o={o} />
        </>
      }
      right={
        <>
          {toPlay !== null ? (
            <span data-zone={ZONE.draw} style={{ display: "inline-flex" }}>
              <BarItem glyph="played" n={toPlay.left} valueOf={VALUE.playsLeft} label={playsLeftTip(toPlay.left, toPlay.limit).title} tip={playsLeftTip(toPlay.left, toPlay.limit)} />
            </span>
          ) : (
          <PileItem pile="draw" words={PILE_TIPS.draw} n={n(held.draw)} open={() => send({ kind: "drawer", open: DRAWER.draw })} />
          )}
          <PileItem pile="discard" words={pileTip("discard", gameAt(o))} usedWords={pileTip("exhausted", gameAt(o))} n={n(held.discard)} open={() => send({ kind: "drawer", open: DRAWER.discard })} out={held.out.map((c) => c.name)} used={held.exhausted ?? 0} style={unlessCome(come, "discard", "played", "exhausted")} />
          <UndoButton style={{ minHeight: TAP, minWidth: 56, padding: "0 6px", ...unlessCome(come, "undo") }} />
          <DeckItem o={o} open={() => send({ kind: "drawer", open: "deck" })} fight />
          {o.run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: MAP_LINE }} />}
        </>
      }
      variant={folds.includes("variant") ? null : (o.run.tuning?.name ?? null)}
    />
  );
}

/**
 * The discard pile's words on a phone, where the desk's piles of the cards played this turn and used up have no room of
 * their own: its own words, then those cards by name, as the desk's played pile names them (fight.tsx `OutCards`), and
 * how many are used up, each pile with its words. Regression (the beast-phone verifier, r1): it gave only the two counts,
 * so which cards were out this turn could not be seen on a phone.
 */
export function discardWords(out: readonly string[], used: number, opens: boolean, words: TipWords = PILE_TIPS.discard, usedWords: TipWords = PILE_TIPS.exhausted): TipWords {
  const rows: Listed[] = [];
  if (out.length > 0) rows.push({ title: PILE_TIPS.played.title, line: `${out.join(", ")}. ${PILE_TIPS.played.line}` });
  if (used > 0) rows.push({ title: `${usedWords.title}: ${used}`, line: usedWords.line });
  return listedWords({ title: words.title, line: `${words.line}${opens ? ` ${PILE_OPENS}` : ""}` }, rows, "discard");
}

/** A pile in the fight's bar: its count, a tap opens its cards (the discard pile's: the cards played this turn and used up too). The
 * discard pile is as wide before its first card out as with it, so the draw pile beside it stays where it is. */
function PileItem(props: { readonly pile: "draw" | "discard"; readonly words: TipWords; readonly usedWords?: TipWords; readonly n: number | undefined; readonly open: () => void; readonly out?: readonly string[]; readonly used?: number; readonly style?: CSSProperties }) {
  const { words } = props;
  const out = props.out ?? [];
  const used = props.used ?? 0;
  const opens = (props.n !== undefined && props.n > 0) || (props.pile === "discard" && (out.length > 0 || used > 0));
  const tip = useSaid(props.pile === "discard" ? discardWords(out, used, opens, words, props.usedWords) : { title: words.title, line: `${words.line}${opens ? ` ${PILE_OPENS}` : ""}` });
  return (
    <button type="button" {...tip} data-zone={ZONE[props.pile]} data-control={props.pile === "draw" ? CONTROL.draw : CONTROL.discard} aria-label={props.n === undefined ? words.title : `${words.title}: ${props.n}`} onClick={() => opens && props.open()} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, minHeight: TAP, minWidth: props.pile === "discard" ? 58 : TAP + 8, padding: "0 4px", border: "none", fontSize: 15, position: "relative", ...props.style }}>
      <Glyph name={props.pile} size={20} />
      {props.n === undefined ? null : <span data-value-of={VALUE[props.pile]}>{props.n}</span>}
      {props.pile === "discard" && out.length > 0 && (
        <span data-value-of={VALUE.played} style={{ fontSize: 12, opacity: 0.85 }}>
          +{out.length}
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
  const px = captionHolds({ w: props.r.w - 16, h: props.r.h - 4 }, beat) ?? 11;
  return (
    <div data-region="captions" style={{ ...box(props.r), display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      <p {...{ [ATTR.caption]: "" }} style={{ margin: 0, maxWidth: "100%", padding: "2px 8px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: px, lineHeight: `${lineH(px)}px`, textAlign: "center" }}>
        {props.said.map((x, i) => (
          <span key={i}>
            {i > 0 ? " " : ""}
            {x.by !== null && (
              <span data-words="line" className="display" style={{ marginRight: 6, opacity: 0.85 }}>
                {x.by}
              </span>
            )}
            <span data-words="line">{x.text}</span>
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
export function pushInLine(w: number, x: Pick<CageThing, "fright" | "nerve" | "push">, ghost: number | null): boolean {
  if (w < PUSH_IN_LINE || ghost === null) return w >= PUSH_IN_LINE;
  return numbersIn(x, ghost) <= w - 10 - pushTakes(x);
}
const digits = (n: number): number => String(n).length;
const numbersIn = (x: Pick<CageThing, "fright" | "nerve">, ghost: number | null): number => 8.5 * digits(x.fright) + 6.5 * (digits(x.nerve) + 1) + 2 + (ghost === null ? 0 : 21 + 6.5 * digits(ghost));
const pushTakes = (x: Pick<CageThing, "push">): number => 4 + 18 + 7.5 * digits(x.push);

/** Whether the cage's gate has room at the end of the Fright too, once the numbers and the push have theirs (cage.tsx `BreakTarget`). Pure. */
export const gateInLine = (w: number, x: Pick<CageThing, "fright" | "nerve" | "push" | "inCage">, ghost: number | null): boolean =>
  gateUp(x) && numbersIn(x, ghost) + GATE.takes + (pushInLine(w, x, ghost) ? pushTakes(x) : 0) <= w - 10;

/**
 * A thing's line on a phone, one row a tap tall (phone/fight.tsx `LINE`): its Fright and where it breaks over the
 * Fright's strip, the cage's gate at the strip's end where it has room, and from `LINE.full` its push; a card picked
 * shows what it would make them, dashed, and lights the gate where it lands right there. Its other chips (phone/marks.tsx: its Block, Cornered, its marks,
 * its statuses, what the card held makes of it; its push on a narrow line) stand over its top edge, each with its words,
 * which its column lists, a tap away.
 */
function PhoneLine(props: { readonly thing: CageThing; readonly rises: boolean; readonly onBody: readonly ThingMark["id"][]; readonly turn: number; /** A card is held, so a tap on it is a play and not a question. */ readonly held: boolean; readonly page: string | null; readonly box: Rect; readonly preview: LinePreview; readonly gives: number; readonly chips: readonly LineChip[] }) {
  const up = useRises(props.rises);
  const x = rising(props.thing, up);
  const fig = thingFigure(x.uid);
  const arrived = useAlong(fig);
  const tip = useTip({ title: x.name, line: frightLine(x) });
  const push = useTip({ title: `Push: ${x.push}`, line: pushOfLine(x) });
  const pv = props.preview;
  const ghost = pv === null || (pv.fright === x.fright && pv.atLeast !== true) ? null : pv.fright;
  const runsIn = pv !== null && pv.inCage && !x.inCage;
  const wide = pushInLine(props.box.w, x, ghost);
  const lit = gateLit(x, pv);
  // Four of its own signs at most, its push among them, and the rest behind one mark (plate-signs.ts).
  const { shown, folded } = usePlateSigns(`${props.page ?? ""} ${props.turn} ${props.onBody.includes("keys")}`, props.chips.filter((c) => ownSign(c.key) && !props.onBody.some((id) => c.key === `mark-${id}`)), props.held);
  const chips = [...props.chips.filter((c) => c.key === "block"), ...shown.filter((c) => !(wide && c.key === "push")), ...props.chips.filter((c) => c.key !== "block" && !ownSign(c.key))];
  const share = Math.max(0, Math.min(1, x.fright / Math.max(1, x.nerve)));
  const then = ghost === null ? null : Math.max(0, Math.min(1, ghost / Math.max(1, x.nerve)));
  return (
    <>
    <div data-plate-of={fig} data-plate-owner="enemy" data-thing-line={fig} data-stand={x.inCage ? "cage" : "loose"} className="plate" role="group" aria-label={`${x.name}, Fright ${x.fright} of ${x.nerve}`} style={{ ...box(props.box), boxSizing: "border-box", display: "flex", alignItems: "center", gap: 4, padding: "0 5px", borderRadius: 10, background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke-hair) solid var(--plate-frame)", zIndex: "var(--z-live)", opacity: arrived ? 1 : 0, pointerEvents: "none", ...(runsIn ? { outline: "var(--stroke) dashed var(--focus)" } : {}) }}>
      <span {...tip} style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 3, flex: 1, minWidth: 0 }}>
        <span className="display" style={{ fontSize: 15, lineHeight: 1, whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: 2 }}>
          <span data-value-of={VALUE.fright(fig)}>{x.fright}</span>
          <span style={{ fontSize: 11 }}>
            /<span data-value-of={VALUE.nerve(fig)}>{x.nerve}</span>
          </span>
          {ghost !== null && <Ghost n={ghost} style={{ fontSize: 11, ...(lit ? EXACT : {}) }} />}
          {pv?.atLeast === true && <span style={{ fontSize: 11 }}>+</span>}
        </span>
        <span aria-hidden="true" style={{ ...filled(up), position: "relative", display: "block", height: 5, borderRadius: 3, background: "var(--hp-trough)", boxShadow: "0 0 0 1px var(--plate-frame)", overflow: "hidden" }}>
          {then !== null && <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${then * 100}%`, background: "var(--focus)", opacity: 0.55 }} />}
          <Fill share={share} ink="var(--hp-fright)" />
          <LandsOn thing={x} />
          <EndGives n={props.gives} from={ghost ?? x.fright} nerve={x.nerve} />
          <Brink thing={x} />
        </span>
      </span>
      {gateInLine(props.box.w, x, ghost) && (
        <span {...tip} data-gate={lit ? "lit" : ""} aria-hidden="true" style={{ display: "inline-flex", flex: "none", borderRadius: 4, lineHeight: 0, ...(lit ? EXACT : {}) }}>
          <Glyph name="into" size={GATE.px} />
        </span>
      )}
      {wide && (
        <span {...push} data-class={CLASS_NAME[x.cls]} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 14, flex: "none" }}>
          <Glyph name="push" size={16} />
          <span data-value-of={VALUE.thingPush(fig)}>{x.push}</span>
        </span>
      )}
      {chips.length > 0 && (
        <span data-line-chips={fig} style={{ position: "absolute", right: folded.length > 0 ? MORE_W : 2, bottom: "100%", marginBottom: -9, maxWidth: props.box.w - 2 - (folded.length > 0 ? MORE_W : 2), display: "flex", flexWrap: "wrap-reverse", justifyContent: "flex-end", alignItems: "center", gap: 2 }}>
          {chips.map((c) => (
            <Count key={c.key} glyph={c.glyph} n={c.n} tip={c.tip} chip size={c.key === "forecast" ? 14 : 11} attrs={c.attrs} {...(c.field === undefined ? {} : { field: c.field })} {...(c.tone === undefined ? {} : { tone: c.tone })} />
          ))}
        </span>
      )}
      {x.inCage && <StampsOver figure={fig} />}
    </div>
    {folded.length > 0 && (
      <MoreSigns figure={fig} name={x.name} page={props.page} signs={folded} size={12} style={{ position: "absolute", left: props.box.x + props.box.w - TAP + 6, top: props.box.y - TAP + 12, width: TAP, height: TAP, boxSizing: "border-box", padding: "0 6px 4px 0", alignItems: "flex-end", justifyContent: "flex-end", zIndex: Z_MORE, opacity: arrived ? 1 : 0, ...(props.held ? { pointerEvents: "none" } : {}) }} pill={{ padding: "2px 5px", borderRadius: 9, background: "var(--plate)", color: "var(--on-plate)", border: "1.5px solid var(--chip-frame)" }} />
    )}
    </>
  );
}

// ---- the columns ------------------------------------------------------------------------------------------------------

/**
 * The columns over the stage a finger reads and plays on (phone/fight.tsx `columns`): his, the cage's, each thing's and
 * the right corner's (his dares and notes). With no card picked a tap lists everything drawn in it; with a card picked
 * a tap on a thing it aims at plays it there, a tap on him or the cage plays a card that aims at no thing, and a hold
 * lists. Each loose thing's column takes a dragged card as its figure does.
 */
function Columns(props: { readonly bits: PhoneFightBits; readonly picked: HandCard | null; readonly heroX: number; readonly thingCol: (uid: number) => Rect | null; readonly act: (key: ActionKey) => void; readonly chips: (uid: number) => readonly LineChip[] }) {
  const b = props.bits;
  const { l, m } = b;
  const picked = props.picked;
  const aims = picked === null ? [] : b.aimKeys;
  // Each thing's column also lists its line's chips by their words, wherever they stand (over a narrow line's top edge,
  // over a crowd's), so none is left out of it (phone/marks.tsx).
  const cols: { readonly id: string; readonly r: Rect; readonly words: { readonly title: string; readonly line: string }; readonly key: ActionKey | null; readonly drop: string | null; readonly why: string | null; readonly rows?: readonly Listed[]; readonly page?: string | null; /** The loose thing the picked card can be aimed at here, by uid. */ readonly aims?: number }[] = [];
  const free = b.freeAim;
  const aimWhy = sayFor(useInputKind(), AIM_WHY);
  cols.push({ id: HERO, r: l.phone.heroColumn, words: free === null ? { title: "The Beast", line: "You. Get every one of them back in a cage." } : { title: `Play ${free.name}`, line: "Click to play it." }, key: free?.key ?? null, drop: DROP.stage, why: picked !== null && free === null && aims.length > 0 ? aimWhy : null });
  cols.push({ id: "cage", r: l.phone.cageColumn, words: free === null ? { title: "The cage", line: "A thing runs in the moment it breaks, and no card can aim at it in here. When you end the turn, the door shuts on everything in it if the bars hold." } : { title: `Play ${free.name}`, line: "Click to play it." }, key: free?.key ?? null, drop: DROP.stage, why: picked !== null && free === null && aims.length > 0 ? aimWhy : null, rows: free === null ? [...(b.cage === null ? [] : payRows(b.cage.pays)), ...rungRows(b.cage), ...(b.cage?.offer === undefined ? [] : [offerTip(b.cage.offer.cards)])] : [], page: free === null ? thingPage("The cage") : null });
  for (const t of l.things) {
    const col = props.thingCol(t.uid);
    if (col === null) continue;
    const e = b.things.find((x) => (x.uid as unknown as number) === t.uid);
    const c = b.caged.find((x) => x.uid === t.uid);
    const next = b.coming.find((x) => x.uid === t.uid);
    if (next !== undefined) {
      cols.push({ id: t.figure, r: col, words: { title: `Next: ${next.name}`, line: comingLine(b.cage, next).line }, key: free?.key ?? null, drop: null, why: null, page: foePage(next.enemy) });
      continue;
    }
    // A thing the page has not shown yet (a fight just entered, its things still coming in) has no column yet, as the
    // desk draws no tip for it.
    if (c === undefined && (e === undefined || t.stand === "shut")) continue;
    const name = e?.name ?? c?.name ?? "";
    const x = b.lineOf(t.uid);
    // A prop has no Fright line. Its trait carries the warning at the door and the promise of the next spider. Any other
    // thing says what the desk's hover does (table.tsx `hoverSays`).
    const stands = c !== undefined || e === undefined ? figureLine("shut", null, name) : figureLine(t.stand, x === null ? null : thingNow(x, enemyShown(e as never, m.view?.encounter ?? null)));
    const line = e === undefined ? stands : ((x === null ? traitsLine(e.enemy as string, b.played) : null) ?? hoverSays({ enemy: e.enemy as string, stands, asks: asksOf(x) !== "", next: e }, b.played));
    const key = free?.key ?? (t.stand === "loose" ? (aims.find((k) => k.target === t.uid)?.key ?? null) : null);
    const why = picked !== null && key === null && free === null && aims.length > 0 ? aimWhy : null;
    // Its wiki page, a step from its popout (LN496): the thing's own page, where the wiki holds one.
    const enemy = (e?.enemy as string | undefined) ?? c?.enemy;
    cols.push({ id: t.figure, r: col, words: { title: name, line }, key, drop: t.stand === "loose" ? DROP.thing(t.uid) : null, why, rows: [...sleepRows(b.room, b.shownTurn, t.uid, name), ...(b.doors?.on === t.uid ? [doorsTip(b.doors)] : []), ...chipRows(props.chips(t.uid))], page: enemy === undefined ? null : foePage(enemy), ...(key !== null && free === null ? { aims: t.uid } : {}) });
  }
  // The corner's own line says what a dare is (the dare term's popout), so a tap on it with no dare open says something.
  // Regression (the phone unit's second player, 2026-12-19): an empty corner opened "YOUR DARES" with nothing under it.
  const corner = b.dare !== null || m.rest !== null || b.landed !== null || b.ahead !== null ? cornerOf(l, b.done !== null) : null;
  if (corner !== null) cols.push({ id: "corner", r: corner, words: { title: "Your dares", line: DARE_LINE }, key: free?.key ?? null, drop: null, why: null, page: thingPage("Your dares") });
  return (
    <>
      {cols.map((c) => (
        <Column key={c.id} id={c.id} r={c.r} words={c.words} playKey={c.key} onOver={c.aims === undefined ? null : b.over(c.aims)} drop={c.drop} picked={picked !== null} why={c.why} act={props.act} rows={c.rows ?? []} page={c.page ?? null} />
      ))}
    </>
  );
}

function Column(props: { readonly onOver: ((on: boolean) => void) | null; readonly id: string; readonly r: Rect; readonly words: { readonly title: string; readonly line: string }; readonly playKey: ActionKey | null; readonly drop: string | null; readonly picked: boolean; /** Why the picked card can't go here, said where it is pressed. */ readonly why: string | null; readonly act: (key: ActionKey) => void; readonly rows: readonly Listed[]; readonly page: string | null }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [rows, setRows] = useState<readonly Listed[]>([]);
  // A finger reads the column with no card picked: a tap opens its words; with a card picked a tap plays and a hold reads.
  // It names its wiki page (`data-thing`), which its popout's WIKI opens. Regression (beast-wiki verify r1, 2026-12-20): a
  // thing's column carried no page, so a foe's page could be reached on a phone only by typing its name.
  const said = useSaid(listedWords(props.words, columnRows(props.words, rows, props.rows), props.id), { acts: props.picked, focusable: false });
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
  const arrived = useArrived(props.id === "cage" || props.id === "corner" ? HERO : props.id);
  const read = () => {
    const host = ref.current?.closest('[data-region="fight"]') ?? null;
    const next = wordsIn(host, props.r, ref.current);
    setRows((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
  };
  const style: CSSProperties = { ...box(props.r), zIndex: Z_COLUMNS, touchAction: "manipulation", background: "transparent", border: "none", padding: 0, minHeight: 0, minWidth: 0, opacity: arrived ? 1 : 0 };
  if (props.playKey !== null)
    return (
      <ActionButton actionKey={props.playKey} tip={tip} control={`column-${props.id}`} attrs={{ "data-column-of": props.id, ...clear, ...thing, ...(props.drop === null ? {} : { "data-drop": props.drop }) }} style={style}>
        <span ref={(el) => void (ref.current = el as HTMLDivElement | null)} onPointerDownCapture={read} style={{ position: "absolute", inset: 0 }} />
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
      {...whyNot(props.picked ? props.why : null)}
      role={props.picked && props.why !== null ? "button" : "img"}
      aria-label={props.words.title}
      onPointerDownCapture={read}
      style={style}
    />
  );
}

/**
 * What a column lists: what is drawn in it (`drawn`, top to bottom), then each of its thing's chips not drawn in it,
 * once each, and never the column's own words again.
 */
export function columnRows(own: Listed, drawn: readonly Listed[], chips: readonly Listed[]): readonly Listed[] {
  const seen = new Set<string>([`${own.title}\n${own.line}`]);
  const out: Listed[] = [];
  for (const r of [...drawn, ...chips]) {
    const k = `${r.title}\n${r.line}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(r);
  }
  return out;
}

// ---- the hand ---------------------------------------------------------------------------------------------------------------

/** How big SCP-106's rot and fingers are on a tab, of a card's (behind.tsx). */
const ROT_U = 0.6;

/** What the next card, face down, is called on its tab at its longest: its width is reckoned by it. */
const NEXT_NAME = "BUFFERING";

/** What a finger held on a tab does: `along` as it slides to another's. */
type TabRead = HeldRead & { readonly along: (uid: number) => void };

/** The hand's tabs, all alike: each card's name whole, and as far as the row has room for it what it does. */
function Tabs(props: { readonly bits: PhoneFightBits; readonly aim: number | null; readonly reading: number | null; readonly tap: (h: HandCard) => void; readonly read: (h: HandCard) => TabRead; readonly sheet: (h: HandCard) => void; readonly drag: (h: HandCard) => (e: PointerEvent<HTMLElement>) => void }) {
  const b = props.bits;
  const { l, o, m, enc } = b;
  const hand = b.held.hand;
  const keeper = keeperOf(o);
  const keeps = (b.preview ?? b.shownTurn)?.kept ?? [];
  const ends = (b.preview ?? b.shownTurn)?.signs ?? [];
  const caught = clerksIn(b.cage, b.preview === null ? [] : [b.preview]);
  // The row is laid for all the hand had this turn, so a card played moves none of those before it.
  const laid = useRef({ turn: "", n: 0, names: new Set<string>() });
  if (laid.current.turn !== b.turnKey) laid.current = { turn: b.turnKey, n: 0, names: new Set() };
  laid.current.n = Math.max(laid.current.n, b.row.length);
  for (const h of hand) laid.current.names.add(h.name);
  // A hand of one card has two places by turns (fight.tsx `turnOver`), the next card face down in the other; both are as
  // wide as the longer of their names, so neither moves.
  const one = holdsOne(gameAt(o));
  const spots = useRef<Places | null>(null);
  if (one) spots.current = turnOver(spots.current, b.turnKey, hand.map((h) => h.uid));
  const next = one && b.cage?.next !== undefined && b.choice === null ? { ...b.cage.next, at: nextPlace(spots.current!) } : null;
  const wide = [NEXT_NAME, ...hand.map((h) => h.name)].reduce((x, y) => (y.length > x.length ? y : x));
  const order: readonly (readonly [uid: number | null, name: string])[] = one ? Array.from({ length: Math.max(2, ...hand.map((h) => spots.current!.at.get(h.uid)! + 1)) }, (_, i) => [hand.find((h) => spots.current!.at.get(h.uid) === i)?.uid ?? null, wide] as const) : b.row.map((h) => [h?.uid ?? null, h?.name ?? ""] as const);
  const rots = behindAt(b.cage, b.preview, m.told ?? null);
  const tabs = phoneHandSlots(l, order.map(([, name]) => name), one ? undefined : { n: laid.current.n, names: [...laid.current.names] });
  // How many tabs stand past the row's right edge (coordinator's choice c: a "+N" mark there says a swipe shows them).
  const [past, setPast] = useState(0);
  // A card dragged is under the finger, so its place stands empty, as on the desk, until it is home.
  const uidDragged = () => (drags.get() ?? drags.getBack())?.uid ?? null;
  const dragged = useSyncExternalStore(drags.subscribe, uidDragged, uidDragged);
  const scroller = useRef<HTMLDivElement | null>(null);
  useSwings(scroller);
  const count = () => {
    const el = scroller.current;
    if (el === null || !tabs.scrolls) return setPast(0);
    const edge = el.scrollLeft + el.clientWidth;
    setPast(tabs.slots.slice(0, order.length).filter((r) => r.x + r.w / 2 > edge).length);
  };
  useEffect(count);
  /** Whose tab a finger in the row is on, as far as it may stray. */
  const under = (x: number, y: number): number | null => {
    const near = [...(scroller.current?.querySelectorAll<HTMLElement>("[data-tab]") ?? [])].map((el) => ({ uid: Number(el.dataset["cardUid"]), r: el.getBoundingClientRect() })).filter(({ r }) => x >= r.left - READ_STRAY && x <= r.right + READ_STRAY && y >= r.top - READ_STRAY && y <= r.bottom + READ_STRAY);
    const off = ({ r }: (typeof near)[number]): number => Math.abs(x - (r.left + r.right) / 2);
    return near.sort((p, q) => off(p) - off(q))[0]?.uid ?? null;
  };
  return (
    <div data-zone={ZONE.hand} {...{ [TIP_SPARE]: "" }} style={{ ...box(l.hand), zIndex: "calc(var(--z-live) + 1)" }}>
      <div ref={scroller} onScroll={count} style={{ position: "absolute", inset: 0, top: -12, paddingTop: 12, boxSizing: "border-box", overflowX: tabs.scrolls ? "auto" : "visible", overflowY: tabs.scrolls ? "hidden" : "visible", scrollbarWidth: "none" }}>
      <div style={{ position: "relative", width: tabs.scrolls ? tabs.span : "100%", height: "100%" }}>
        {order.map(([uid], i) => {
          const rot = uid === null || dragged === uid ? undefined : rots.get(uid);
          const r = tabs.slots[i]!;
          return rot === undefined || uid === null ? null : (
            <span key={`under-${uid}`} style={{ ...box(r), pointerEvents: "none", isolation: "isolate" }}>
              <Rot uid={uid} so={rot} w={r.w} h={r.h} u={ROT_U} turn={i} />
            </span>
          );
        })}
        {order.map(([uid], i) => {
          if (next?.at === i) return <NextUp key="next" next={next} risks={(b.cage?.push ?? 0) > 0} box={tabs.slots[i]!} small />;
          const h = hand.find((x) => x.uid === uid);
          if (uid === null || h === undefined) return null;
          const chosen = b.choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as unknown as number) === h.uid)?.key ?? null);
          const plays = b.choice === null ? playsOf(m.legal, h.uid) : [];
          const says = b.choice === null ? playSays(h, plays, enc, m.obs?.turn ?? null) : choiceSays(h.uid, chosen);
          return <Tab key={uid} h={h} away={dragged === uid} stays={keeps.includes(uid) ? keeper : null} cut={cutOf(ends, uid)?.n ?? (caught && props.aim !== uid && !deadLine(h).never ? 0 : null)} better={b.cage?.better?.includes(uid) === true} again={overAgain(plays.map((k) => m.obs?.turn?.previews[k.key] ?? null))} fits={fitsSlip(plays.map((k) => m.obs?.turn?.previews[k.key] ?? null))} o={o} r={tabs.slots[i]!} picked={props.aim === uid || props.reading === uid} can={b.choice === null ? h.playable && plays.length > 0 : chosen !== null} pale={b.choice === null && b.pales(h, takesThing(plays))} aims={takesThing(plays)} chosen={chosen} says={says} pan={tabs.scrolls} tap={() => props.tap(h)} read={props.read(h)} under={under} sheet={() => props.sheet(h)} drag={plays.length > 0 ? props.drag(h) : undefined} />;
        })}
        {order.map(([uid], i) => {
          const r = tabs.slots[i]!;
          const h = hand.find((x) => x.uid === uid);
          return h === undefined || dragged === uid ? null : (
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
      {past > 0 && <MoreMark n={past} />}
    </div>
  );
}

/** A hand too long for its row: a "+N" mark at its right edge says how many more a swipe shows (coordinator's choice c). */
function MoreMark(props: { readonly n: number }) {
  return (
    <span data-hand-more={props.n} className="display" style={{ position: "absolute", right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", padding: "0 6px 0 14px", fontSize: 14, color: "var(--paper)", background: "linear-gradient(to right, transparent, rgba(4, 11, 20, 0.92) 12px)", pointerEvents: "none" }}>
      +{props.n}
    </span>
  );
}

/** The mark of a card that playing now makes better, in its tab's corner; the numbers at the tab's foot leave it its room. */
const BETTER_PX = 14;
/** The Clerk's slip on a tab, at its foot too, and the one of a card that frightens a thing more than once (signs.tsx `TimesOver`). */
const CUT_W = 30, AGAIN_W = 26;

/** The paper left over a tab's picture: the name's upper half stands on it, so the name hides less of his face. */
const TAB_SKY = 10;
/** Where in a still his face is, from the top (skin/shots.ts, about), and how far under a tab's picture's top it goes: under a name of one line, over the marks. */
const STILL_FACE = 0.43, FACE_DOWN = 18;
/** Which part of a still a tab wider than it shows, as `object-position`'s per cent: the one with his face at `FACE_DOWN`. */
const tabFaceAt = (r: Rect): number => {
  const whole = r.w / 2, spare = whole - (r.h - TAB_SKY);
  return spare <= 0 ? 0 : Math.round(100 * Math.min(1, Math.max(0, (whole * STILL_FACE - FACE_DOWN) / spare)));
};

/** His face in the window `w` by `h` that a narrow tab's name leaves under it: the still `tall` high, laid so that the face is in the window's middle. */
const faceUnder = (across: number, w: number, h: number, tall: number): CSSProperties => ({ position: "absolute", width: 2 * tall, height: tall, left: Math.min(0, Math.max(w - 2 * tall, w / 2 - across * 2 * tall)), top: Math.min(0, Math.max(h - tall, h / 2 - STILL_FACE * tall)) });

/** How far past a tab's edge the finger that reads it may stray. */
const READ_STRAY = 10;
function Tab(props: { readonly h: HandCard; /** It is being dragged. */ readonly away: boolean; readonly stays: ReturnType<typeof keeperOf>; /** What the Clerks cut him for it if it is still here as the turn ends; 0, and pale, with all of them in the cage. */ readonly cut: number | null; readonly better: boolean; /** It frightens a thing more than once (signs.tsx `overAgain`). */ readonly again: OverAgain | null; /** It fits the next sign of SCP-049's slip. */ readonly fits: boolean; readonly o: BeastObs; readonly r: Rect; readonly picked: boolean; readonly can: boolean; /** By somebody's rule it would do nothing now, or once the card held is played (fight.tsx `palesIn`). */ readonly pale: boolean; readonly aims: boolean; readonly chosen: ActionKey | null; readonly says: ReturnType<typeof playSays>; readonly pan: boolean; readonly tap: () => void; readonly read: TabRead; readonly under: (x: number, y: number) => number | null; /** The mouse's other button. */ readonly sheet: () => void; readonly drag: ((e: PointerEvent<HTMLElement>) => void) | undefined }) {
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
  const loud = loudNow(props.o, h);
  const dead = props.chosen === null && !props.can ? deadLine(h, gameAt(props.o)) : null;
  const picture = useCardPicture(h.card as string);
  const paper = props.picked ? "color-mix(in srgb, var(--focus) 30%, var(--card, var(--paper)))" : "var(--card, var(--paper))";
  const says = r.w >= TAB_SAYS_W;
  const name = tabName(h.name, r.w, r.h);
  // A narrow tab's picture begins under the name; a wider one's is behind it.
  const inner = { w: r.w - 4, h: r.h - 4 }, sky = says ? TAB_SKY : Math.ceil(name.lines.length * name.px * TAB_LINE) + TAB_TOP + 2;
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
    transform: props.picked ? "translateY(-4px)" : undefined,
    transformOrigin: "50% 0",
    transition: "transform var(--t-fast)",
    // A card a finger can drag takes no pan of the browser's, in a row that scrolls too: its drag slides the row (the
    // shell's ui/drag.ts `handRow`).
    touchAction: props.pan && props.drag === undefined ? "pan-x" : "none",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    overflow: "hidden",
    textTransform: "none",
    minHeight: 0,
    minWidth: 0,
    textAlign: "left",
  };
  const beside = (props.better ? BETTER_PX + 6 : 0) + (props.stays !== null ? BETTER_PX + 4 : 0);
  const againBeside = beside + (props.fits ? FITS_W + 2 : 0);
  const cutBeside = againBeside + (props.again !== null ? AGAIN_W + 2 : 0);
  const again = props.again === null ? null : overAgainTab(props.again);
  const marked = cutBeside + (props.cut !== null ? CUT_W + 2 : 0);
  const body = (
    <>
      <span className="display" data-tab-name="" style={{ display: "flex", flexDirection: "column", alignItems: says ? "flex-start" : "center", fontSize: name.px, lineHeight: TAB_LINE, letterSpacing: `${name.track}em`, whiteSpace: "nowrap" }}>
        {name.lines.map((line, i) => <span key={i} style={says ? strip : undefined}>{line}</span>)}
      </span>
      <span style={{ paddingRight: marked }}>
        <TabMarks numbers={says ? handNumbers(props.o, h) : []} loud={loud !== null && loud > 0 ? loud : null} w={r.w - TAB_IN - marked} most={2} paper={strip} />
      </span>
      {picture !== null && (
        <span aria-hidden="true" data-tab-picture="" style={{ position: "absolute", inset: 0, top: sky, overflow: "hidden", zIndex: -1 }}>
          {says ? <Art artKey={picture} w={r.w} h={r.h - TAB_SKY} style={{ objectPosition: `50% ${tabFaceAt(r)}%` }} /> : <Art artKey={picture} w={2 * (r.h - TAB_SKY)} h={r.h - TAB_SKY} style={faceUnder(faceAcross(picture), inner.w, inner.h - sky, r.h - TAB_SKY)} />}
        </span>
      )}
      {props.cut !== null && (
        <span data-cut={props.cut} data-preview="" aria-hidden="true" className="display" style={{ position: "absolute", right: 1 + cutBeside, bottom: 1, width: CUT_W, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 1, borderRadius: 3, border: `1.5px solid ${slipRed(props.cut)}`, background: "var(--chip)", color: slipRed(props.cut), fontSize: 13, lineHeight: "15px" }}>
          <Glyph name="hit" size={12} />
          {props.cut}
        </span>
      )}
      {props.fits && <FitsTab right={1 + beside} name={h.name} />}
      {again !== null && (
        <span {...again.attrs} data-preview="" role="img" aria-label={again.label} className="display" style={{ position: "absolute", right: 1 + againBeside, bottom: 1, width: AGAIN_W, boxSizing: "border-box", textAlign: "center", borderRadius: 3, border: `1.5px solid ${PALETTE.ink}`, background: PALETTE.lemon, color: PALETTE.ink, fontSize: 13, lineHeight: "15px" }}>
          ×{again.times}
        </span>
      )}
      {props.stays !== null && (
        <span data-stays="" role="img" aria-label="Stays in your hand" style={{ position: "absolute", right: 1 + (props.better ? BETTER_PX + 6 : 0), bottom: 1, lineHeight: 0 }}>
          <Art artKey={`relic/${props.stays.relic}`} w={BETTER_PX + 2} h={BETTER_PX + 2} fit="contain" />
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
    const { show, along, done } = props.read;
    const over = (x: number, y: number): boolean => {
      const uid = props.under(x, y);
      if (uid !== null) along(uid);
      return uid !== null;
    };
    holding.current = holdReads(window, e.nativeEvent, TIP_SLOP, TIP_PRESS_MS, over, {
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
  const label = dead !== null ? `${h.name}: ${dead.line}` : h.name;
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

/** The whole face of the card a finger is held on, for as long as it is down (as asked, 2026-12-23), and why it cannot be played now. */
function HeldFace(props: { readonly card: HandCard; readonly o: BeastObs; readonly at: Rect; readonly dead: string | null }) {
  const { at } = props;
  return (
    <div data-region="held-face" style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-live) + 5)", pointerEvents: "none" }}>
      <div style={box(at)}>
        <Card face={faceOf(props.card, props.card.uid, props.o)} w={at.w} h={at.h} zone="held" />
      </div>
      {props.dead !== null && (
        <span style={{ position: "absolute", left: at.x + at.w + 6, top: at.y, maxWidth: 230, padding: "4px 10px", borderRadius: "var(--radius)", background: "var(--tip)", color: "var(--on-tip)", fontSize: 14, lineHeight: 1.3 }}>
          <Words text={props.dead} />
        </span>
      )}
    </div>
  );
}

/** The card picked, read over the bar and the captions: its name and words, the button to its sheet, PLAY, close. */
function ReadBand(props: { readonly bits: PhoneFightBits; readonly card: HandCard; readonly open: () => void; readonly close: () => void; readonly play: FreePlay | null }) {
  const b = props.bits;
  const room = b.l.phone.band;
  const face = faceOf(props.card, props.card.uid, b.o);
  const dead = props.card.playable && playsOf(b.m.legal, props.card.uid).length > 0 ? null : deadLine(props.card, gameAt(b.o));
  // A card that can't be played keeps the play's place for WHY?, which opens the wiki on the engine's own reason.
  const r = phoneReadBand(room, props.play !== null || dead !== null);
  const now = dead === null && props.play !== null ? playNow(b.cage, b.pick, b.preview) : null;
  const text = [face.text, dead?.line ?? now].filter((w) => w !== null).join(" ");
  const px = bandHolds(r.words, face.title, text) ?? 12;
  const openTip = useTip({ title: "See the card", line: "Its whole face, and the card made better." });
  const closeTip = useTip({ title: "Put it down", line: "" });
  const playTip = useTip(props.play === null ? { title: "", line: "" } : { title: `Play ${props.play.name}`, line: "" });
  const whyTip = useTip({ title: "Why not?", line: dead?.line ?? "" });
  return (
    <div data-region="read-band" data-band-of={String(props.card.uid)} style={{ ...box(room), zIndex: "calc(var(--z-live) + 4)", background: "var(--ground)", color: "var(--paper)", borderBottom: "var(--stroke) solid var(--focus)", boxSizing: "border-box" }}>
      <button type="button" {...openTip} data-control="band-face" aria-label="See the card" onClick={props.open} style={{ ...box({ ...r.face, x: r.face.x - room.x, y: r.face.y - room.y }), padding: 0, display: "grid", placeItems: "center", minHeight: TAP, minWidth: TAP }}>
        <Glyph name="raised" size={24} />
      </button>
      <div data-band-words="" style={{ ...box({ ...r.words, x: r.words.x - room.x, y: r.words.y - room.y }), overflow: "hidden" }}>
        <div className="display" style={{ fontSize: BAND_TITLE_PX, lineHeight: `${lineH(BAND_TITLE_PX)}px`, whiteSpace: "nowrap" }}>
          {face.title}
        </div>
        {/* Its keywords marked, a tap on one opens what it means (the sheet's words do the same, parts.tsx). */}
        <div data-band-line="" style={{ fontSize: Math.max(12, Math.min(BAND_RULES_PX, px)), lineHeight: 1.3 }}>
          <RulesText text={text} size={Math.max(12, Math.min(BAND_RULES_PX, px))} tips />
        </div>
      </div>
      {props.play !== null && r.play !== null && (
        <ActionButton actionKey={props.play.key} tip={playTip} control="band-play" moveOn="play" attrs={{ "data-at-once": "" }} style={{ ...box({ ...r.play, x: r.play.x - room.x, y: r.play.y - room.y }), fontSize: 15, minHeight: TAP }}>
          PLAY
        </ActionButton>
      )}
      {props.play === null && dead !== null && r.play !== null && (
        <button type="button" {...whyTip} data-control="band-why" onClick={() => openWhy(whyReason(props.card, gameAt(b.o)), `Play ${props.card.name}`)} style={{ ...box({ ...r.play, x: r.play.x - room.x, y: r.play.y - room.y }), fontSize: 15, minHeight: TAP }}>
          WHY?
        </button>
      )}
      <button type="button" {...closeTip} data-control="band-close" aria-label="Put it down" onClick={props.close} style={{ ...box({ ...r.close, x: r.close.x - room.x, y: r.close.y - room.y }), padding: 0, minHeight: TAP, minWidth: TAP, fontSize: 22, lineHeight: 1 }}>
        ×
      </button>
    </div>
  );
}

// ---- the ends of the turn ---------------------------------------------------------------------------------------------

/**
 * END TURN in the right corner, the right thumb's: the play disc and its words (LN17: the video site's play; LN24: its
 * plain words), what it does under them; while the pack offers it, HOLD DOOR stacked over it, or at SCP-3125's open door
 * GO IN, as on the desk (cage.tsx `Ends`: the two never stand together). Each is one control the whole of its room, so a
 * finger finds it; the words of each mark are in its own hold.
 * Regression (2026-12-22): a phone drew END TURN alone at the open door, so SCP-3125's room could not be entered on one.
 */
function PhoneEnds(props: { readonly ends: CageTurn["ends"]; /** Whom what the end costs waits for (quiet.ts). */ readonly waits: Awaited; readonly room: CageTurn["cage"]["oneHand"]; /** Why the door is not his to hold (cage.tsx `heldOffLine`). */ readonly noHold: string | null; readonly free: number; /** No card of his hand can be played (cage.tsx `nothingLeft`). */ readonly lit: boolean; readonly l: PhoneFightLayout; /** A card is picked: a column's hover stays off these. */ readonly held: boolean }) {
  const press = props.ends.find((x) => x.payload === "press") ?? null;
  const over = props.ends.find((x) => x.payload === "hold") ?? props.ends.find((x) => x.payload === "enter") ?? null;
  const gate = useEndGate();
  if (press === null && over === null) return null;
  const { top, bottom } = props.l.phone.split;
  const whole = props.l.ends;
  if (press !== null && over?.payload === "enter") {
    // The two choices at the open door, of one size (cage.tsx `DoorChoices`).
    const h = Math.floor((whole.h - 6) / 2);
    return (
      <div data-region="ends" role="group" aria-label="The end of your turn" {...gate} style={{ ...box(whole), zIndex: "calc(var(--z-live) + 1)" }}>
        <EndButton o={over} atDoor room={undefined} noHold={null} free={0} r={{ x: 0, y: 0, w: whole.w, h }} />
        <EndButton o={press} atDoor room={undefined} noHold={null} free={0} r={{ x: 0, y: whole.h - h, w: whole.w, h }} />
      </div>
    );
  }
  return (
    <div data-region="ends" role="group" aria-label="The end of your turn" {...gate} {...(props.held ? { "data-tip-clear": "" } : {})} style={{ ...box(whole), zIndex: "calc(var(--z-live) + 1)" }}>
      {over !== null && <EndButton o={over} room={undefined} noHold={null} free={0} r={{ x: top.x - whole.x, y: top.y - whole.y, w: top.w, h: top.h }} />}
      {press !== null && <EndButton o={press} waits={props.waits} room={props.room} noHold={props.noHold} free={props.free} lit={props.lit} r={over === null ? { x: 0, y: 0, w: whole.w, h: whole.h } : { x: bottom.x - whole.x, y: bottom.y - whole.y, w: bottom.w, h: bottom.h }} />}
    </div>
  );
}

/** Each end's control on a phone: its name, its word and its glyph (END TURN's is the play disc). */
const END_FACE = {
  press: { moveOn: "end-turn", control: CONTROL.endTurn, word: END_TURN_WORDS, glyph: null },
  hold: { moveOn: "hold-door", control: CONTROL.holdDoor, word: HOLD_WORDS, glyph: "hold" },
  enter: { moveOn: "go-in", control: CONTROL.goIn, word: GO_IN_WORDS, glyph: "gate" },
} as const;

function EndButton(props: { readonly o: CageTurn["ends"][number]; readonly waits?: Awaited; /** At the open door of SCP-3125's room: END TURN walks away. */ readonly atDoor?: true; readonly room: CageTurn["cage"]["oneHand"]; readonly noHold: string | null; readonly free: number; readonly lit?: boolean; readonly r: Rect }) {
  const o = props.o;
  const face = END_FACE[o.payload];
  const waits = useAwaited(props.waits ?? null);
  const tip = useTip(o.payload === "enter" ? ENTER_TIP : { title: o.name, line: props.atDoor || waits ? "" : endLine(o, undefined, props.noHold) });
  const tall = props.r.h >= 80;
  // In a room one hand long what he leaves has a line of its own, and the disc makes room for it.
  // END TURN under HOLD DOOR has its marks on a line of the button's whole width: up to four stand there, and beside the
  // disc the price ran out of the button (2026-12-22).
  const under = !tall && face.glyph === null && props.atDoor !== true;
  const disc = Math.min(tall && props.room === undefined ? 44 : 32, props.r.h - (under ? 20 : 12));
  const marks = o.payload === "enter" || props.atDoor || waits ? null : <EndMarks o={o} />;
  const sinks = o.payload === "enter" || o.sinks === undefined ? null : <SinksTab name={o.sinks.name} narrow={!tall} />;
  const named = (
    <>
      {face.glyph === null ? <EndFace size={props.atDoor ? Math.min(26, disc) : disc} lit={props.lit === true} /> : <Glyph name={face.glyph} size={Math.min(26, disc)} />}
      <span style={{ display: "flex", flexDirection: "column", alignItems: tall ? "center" : "flex-start", gap: 2 }}>
        <FreeCards n={props.free} inControl={tall ? "wide" : "narrow"} />
        <span className="display" style={{ fontSize: props.atDoor ? 14 : o.payload === "press" ? 15 : 13, lineHeight: 1, whiteSpace: "nowrap" }}>
          {props.atDoor && o.payload === "press" ? WALK_AWAY_WORDS : face.word}
        </span>
        {!under && marks}
        {!under && sinks}
        {tall && <Leaving room={props.room} inControl />}
      </span>
    </>
  );
  return (
    <ActionButton actionKey={o.key} moveOn={face.moveOn} control={face.control} tip={tip} style={{ ...box(props.r), display: "flex", flexDirection: tall || under ? "column" : "row", alignItems: "center", justifyContent: "center", gap: under ? 2 : tall ? 4 : 6, padding: "2px 4px", minHeight: TAP, boxSizing: "border-box", textTransform: "none" }}>
      {under ? <span style={{ display: "flex", alignItems: "center", gap: 6 }}>{named}</span> : named}
      {under && (sinks === null ? marks : <span style={{ display: "flex", alignItems: "center", gap: 5, maxWidth: "100%" }}>{marks}{sinks}</span>)}
    </ActionButton>
  );
}

/**
 * What an end does, as marks on its control (cage.tsx `EndUnder`): the door shut or the cage burst, the bars that break
 * (in place of the count that stays, which has no room beside it), the Doorman's own door, and what it costs in health
 * as one number, the same for both ends (cage.tsx `CostUnder`).
 * Regression (2026-12-22): a phone's END TURN said "10" where five of it broke bars and 5 reached him.
 */
function EndMarks(props: { readonly o: CageTurn["ends"][number] }) {
  const o = props.o;
  const breaks = !o.clears && o.hits.bars > 0;
  const stop = stoppedBy(o);
  const parts: ReactNode[] = [];
  if (o.does === "none" && o.barsLeft > 0 && !breaks)
    parts.push(
      <span key="stay" data-bars-stay="" style={{ display: "inline-flex", alignItems: "center" }}>
        <Glyph name="bars" size={12} />
        <span data-value-of={VALUE.stays(o.payload)}>{o.barsLeft}</span>
      </span>,
    );
  if (o.does === "burst")
    parts.push(
      <span key="burst" data-door-does="burst" style={{ display: "inline-flex", alignItems: "center" }}>
        <Glyph name="burst" size={12} />
        <span data-value-of={VALUE.lets(o.payload)}>{o.out.length}</span>
      </span>,
    );
  if (o.does === "shut")
    parts.push(
      <span key="shut" data-door-does="shut" style={{ display: "inline-flex", alignItems: "center" }}>
        <Glyph name="shut" size={12} />
      </span>,
    );
  if (breaks)
    parts.push(
      <span key="breaks" data-door-breaks={String(o.hits.bars)} style={{ display: "inline-flex", alignItems: "center" }}>
        <Glyph name="bars" size={12} />−<span data-value-of={VALUE.breaks(o.payload)}>{o.hits.bars}</span>
      </span>,
    );
  if (o.doors !== null && o.doors.swings > 0)
    parts.push(
      <span key="own-door" data-own-door-under={o.doors.shuts ? "shuts" : "swings"} style={{ display: "inline-flex", alignItems: "center" }}>
        <Glyph name={o.doors.shuts ? "shut" : "swing"} size={12} />
        {o.doors.shuts ? null : o.doors.swings}
      </span>,
    );
  if (o.doors?.back === true) parts.push(<Glyph key="comes-back" name="key" size={12} />);
  if (stop !== null) parts.push(<Glyph key="stops" name={stop} size={12} />);
  if (o.endsRun) parts.push(<Glyph key="run-ends" name="runEnds" size={14} />);
  if (pricedEnd(o))
    parts.push(
      <span key="costs" data-costs={o.payload} style={{ display: "inline-flex", alignItems: "center" }}>
        <EndCostWords o={o} />
      </span>,
    );
  if (parts.length === 0) return null;
  return (
    <span data-end-under={o.payload} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, lineHeight: 1 }}>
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
