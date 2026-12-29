// The fight's page (packages/shell/src/game.ts `Views.fight`; the T7 fight unit, round 10 on the cage, 2026-12-15),
// drawn over the stage the shell draws from `stage` (table.tsx `sceneOf`): the run bar; the open cage between him and
// the room, drawn over what stands in it, with its plate under it (bars over push); under each thing's home its line (its
// nerve bar that Fright fills and panic runs past, its class and push, Cornered and the cage's marks); its intent over
// its head; each shut thing down in its cell; his plate, the counts a card brings, his dares; the fallen's hovers; the
// hand along the bottom with each card's Loud number; the piles; and the ends of the turn by the next-video disc (cage.tsx).
// Synthesis 2.4 to 2.9 and the asks T3-cage-screen and T3-noise-count say what is read at a glance; every sentence is
// behind a hover (L74), and no timer is drawn.
//
// A fight's turn is cards played one at a time (any card is picked up by a click; a card with one play is played by a
// second click, or by a click on its thing, him or the cage; a card that takes a thing is played by a click on any thing
// it can go to, its figure or its plate, each outlined while the card is held or dragged; a card is dragged onto a
// loose thing, or anywhere into the room when it takes no thing or has one thing to go to; and Enter plays a focused card
// with one play at once, LN503), then one of the pack's ends of the turn, each its
// own control: the next-video disc presses (`endTurn:press`), and while the cage is short a second control holds the door
// (`endTurn:hold`). While a card is held, dragged or pointed at, the lines, the cage's plate and his Block show what it
// would make their numbers (`CageTurn.previews`: the push a thing will have is on the screen before the play that pushes
// it past its nerve, 2.4).

import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { Fragment, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import type { Game, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel, sentence } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, FigureId, Intent, Legal, Point, Rect, ViewProps, PlateModel } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card, SignUntil, useCardPicture } from "./pictured.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { cancelDrags, carry, designPoint, designRect, drags, pressFor, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { OVER_FINGER, REFUSES, refusals, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { StatusRow } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TAKES_CLICKS, TAKES_RIGHT_CLICK, TIP_HOVER_MS, TIP_OVER, TIP_SPARE, focusQuietly, tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { inputKind, useInputKind } from "../../../packages/shell/src/app/input.ts";
import type { HandKey } from "../../../packages/shell/src/ui/hand/now.ts";
import { HAND_KEYS, takeHandKeys, takeLayBack } from "../../../packages/shell/src/ui/hand/now.ts";
import { keyDoes } from "../../../packages/shell/src/ui/hand/keys.ts";
import { wornBy } from "./plate-signs.ts";
import { CAGE_BODY } from "./shares.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { openWhy } from "../../../packages/shell/src/wiki/store.ts";
import { foePage, thingAttr } from "./wiki.tsx";
import { game } from "../content/index.ts";
import { nameAndUnit } from "../content/units.ts";
import { holdsOne, holdsWholeDeck } from "../mechanics/cage/deals.ts";
import { FOES, keyOf, staysIn } from "../mechanics/cage/foes/index.ts";
import type { Lights } from "../mechanics/cage/lights.ts";
import { lightsOf } from "../mechanics/cage/lights.ts";
import { UNPAID_ONE } from "../mechanics/cage/pay-words.ts";
import { PILE_TIPS, pileTip, trayTip } from "../mechanics/cage/pile-words.ts";
import { keptOut } from "../mechanics/cage/sign-tips.ts";
import { nameList, numberWord } from "../mechanics/cage/words.ts";
import { slotsOf } from "../mechanics/cage/row.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import { HIM, bodies, landsAt, plateUnder, roomOf, thingAt } from "./aim.ts";
import { CardArrow } from "./arrow.tsx";
import { DareNoWin, noWinOf } from "./dare-no-win.tsx";
import { behindCount, behindHisDoors, behindTip, lastCaseOf, moreAhead } from "./behind.ts";
import { lensGrown, look } from "./art.tsx";
import { CageCounts, CagePairs, CagePlate, Count, DareChips, IN_THE_AIR, ForfeitFlies, Ends, endsAir, endShown, leftBy, NextUp, ThingLine, STAMPS, stampOn, aimSays, asksOf, breakPreview, endKeyStale, endKeyTaken, freeNow, nothingLeft, picksOn, shutInSays, signMarks, WARN, barsForHim, barsMore, HE_HIDES } from "./cage.tsx";
import { OfferFan } from "./offer.tsx";
import { filmedThen, stillIn } from "./video-corner.tsx";
import { Marked } from "./video-marked.tsx";
import type { Door, HisCell, Inside } from "./door.tsx";
import { CageBars, CellGoes, CellLeft, Slammed, overHim, useCounted } from "./door.tsx";
import type { Tally } from "./pay.tsx";
import { CoinsFly, mouthOf } from "./coins.tsx";
import { CageSlips, CellPay, CountPay, bonusWon } from "./pay.tsx";
import { Mores, RungTag, idleSign, sleeps } from "./one-hand.tsx";
import { isSeated } from "./seat.ts";
import { Twice } from "./twice.tsx";
import type { Dress, Said } from "./dress.tsx";
import { DRESS, countsWait, givenBack, withoutRoute } from "./dress.tsx";
import { FallenSpots } from "./fallen.tsx";
import { BOSSES_LATER, gameAt } from "./acts.ts";
import { ChainedBody, ChainedSpot, Chains, OpenLocks, cageBow, chainedIn, chainedNow, chainedSays, comesUp, pushWith } from "./chained.tsx";
import { ThrownLock } from "./thrown.tsx";
import { lastDoor, slamFor } from "./last-door.ts";
import { deckSays } from "./bag.tsx";
import { healthPx } from "./battery.tsx";
import { Finder, Shade } from "./finder.tsx";
import { UNDER_RAIL } from "./hang.ts";
import { HEAD, lineRoom } from "./corners.ts";
import { LOUD_FS, SPARE, widthOf } from "./letters.ts";
import { listAsked } from "./card-now.ts";
import { FightPage, HANGS, STANDS_ON, HUNG_CSS, Peg, Rail, hangs, useSwings, heldUp, liesUnder } from "./rail.tsx";
import { StripCard, chipWhileFlying, useFlyingCard } from "./strip.tsx";
import type { Raised } from "./raised.tsx";
import { Fingers, Rot, behindAt } from "./behind.tsx";
import { FitsMark, fitsSlip } from "./slip.tsx";
import { RaisedFace, raiseLine, raisedOf, tookPress } from "./raised.tsx";
import type { Arrival, ByName, CageTold, BeastObs, CageThing, CageView, CageTurn, GlyphName, Healed, Healer, Keys, Model, Over, PlayPreview, Shape, TakenBack, ThingAfter, ThingStand, WithNone, EndOffer } from "./shape.tsx";
import { barsDrawn, CONTROL, DRAWER, DROP, HERO, SIGN_GLYPH, TAKES_THING, VALUE, ZONE, lostBy, thingFigure, rodsOf, namesAll } from "./shape.tsx";
import { BarOff, StripEnd } from "./black-bar.tsx";
import type { Signed, SignsProps } from "./signs.tsx";
import { OnLens } from "./on-lens.tsx";
import { OwnDoor, doorsHeld } from "./own-door.tsx";
import { lifeOf, trophyKeyOf, worksOf } from "./trophy-lives.ts";
import { TrophySign } from "./trophy-sign.tsx";
import { SmallFry } from "./fry-signs.tsx";
import { CellFlame, ComesBack, CutStamp, HatMark, OVER_IT, SLIPS_CSS, SeenMark, SpareMark, TimesOver, TypedKey, WishMark, clerksIn, cutOf, doorGivesNow, endingOf, endsHeld, fatesOf, hatOf, landsOn, missedBy, movesSays, overAgain, slipsOnCard, slipsReach, spareOf, Prices, Signs, staysOut, sureOf, typedCard, StepsBack, WayHome, aloneNow, wishOf, AllGone, allGoneTip, BlankSheet, CellOpens, whoMinds } from "./signs.tsx";
import type { HandRead } from "./reads.ts";
import { readTogether, sizesAt, throughTurn } from "./reads.ts";
import { Deeds, rowBeside } from "./deeds.tsx";
import { TRAY, besideTray, traySpot } from "./tray.ts";
import type { OverPlace } from "./own-hand.ts";
import { besideHis, endSends, goesAlong, placesOver, useOwnHand } from "./own-hand.ts";
import { CHALK, HOLDS, Loud, PALETTE, READ, hornOf, noiseInOf, saidBy, useRead, withoutLoud } from "./skin.tsx";
import { GLASS, KEY_FACE, MAIN_KEY } from "./keys.ts";
import { NamedUnder } from "./named.tsx";
import { aimsAt as eyesAt } from "./skin/body/aims.ts";
import { floorOf, litBy } from "./skin/brush.ts";
import type { Stood } from "./skin/cage-back.ts";
import { stoodOn } from "./skin/cage-back.ts";
import { inFront } from "./skin/front.ts";
import { chapterAct, chapterHp } from "./seam.ts";
import { asWho } from "./who.ts";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { movedTo } from "../../../packages/shell/src/ui/hand/order.ts";
import type { Row } from "../../../packages/shell/src/ui/hand/row.ts";
import { goAside, placeAt } from "../../../packages/shell/src/ui/hand/row.ts";
import { KeptRow, moved } from "../../../packages/shell/src/ui/hand/use-row.ts";
import { blowOf, blowOn, withSteps } from "./from-far.ts";
import { snapsNow, staysFor, withEye } from "./its-eye.ts";
import type { BeastFace, CardNumber, Comer, FightLayout, HandCard, Stand } from "./table.tsx";
import { faceDef, holdOut, signNow, turnToEnd, INTENT_REACH, INTENT_ROOM, atTheDoor, platesRule, OUT_CARD, hoverSays, betOf, cageOf, cagedOf, cellGroups, cameIn, caughtByEvery, chipNumber, comersOf, comersStand, comesNow, comingOf, dialOf, encounterOf, enemyShown, expectedFigure, expectedOf, faceOf, fallenOf, fightCut, fightLayout, framedOf, heroPlate, broodLine, intentOf, keeperOf, lineOf, onlyBars, signAfter, withTaken, pageObs, pickOf, presentedHand, roomNow, sizeOf, stageDress, standing, thingNow, turnShown, slotOf, cardNumbers, cardGlyph, carriedOff, fell, fightWon, wonByThisStep, changing, hisCell, ownWayOut, cellBox, figureWidth, upIn, CARD_WHOLE_LEAST, withHarder, PILE_W, inForGood, sprungNow, offFilm, endPaid, hisLamps, signGoes, overCage, type HisLamps, sceneWith, strikesNow } from "./table.tsx";
import { ChipNumber } from "./phone/marks.tsx";
import { pointedAt } from "./engine.tsx";
import { useSaid } from "./phone/words.tsx";
import { comesInDark } from "./all-along.ts";
import { GivesWay } from "./gives-way.tsx";
import { HisLights } from "./his-lights.tsx";
import { Films } from "./filming.tsx";
import { lastSignsAt } from "./last-opens.ts";
import { LastOpens, LastSigns, roomGoes, signsStand } from "./last-signs.tsx";
import { NameSign } from "./name-sign.tsx";
import { Lamps } from "./lamps.tsx";
import { Palm } from "./palm.tsx";
import { TheFurnace } from "./furnace.tsx";
import type { Awaited } from "./quiet.ts";
import { awaited, useAwaited } from "./quiet.ts";
import type { Come } from "./first-use.ts";
import { comeBy, unlessCome } from "./first-use.ts";
import { Tape } from "./tape.tsx";
import { ScriptOver, inCut, GateSays } from "./script-stage.tsx";
import { RoomSays } from "./room-says.tsx";
import type { ScriptRoom } from "./script-stage.tsx";
import { Fear } from "./low-health.tsx";
import { RoomQuiet } from "./room-quiet.tsx";
import { PhoneFight } from "./phone/play.tsx";
import type { PhoneFightLayout } from "./phone/fight.tsx";

export { framedOf };

// The stage and the layout stand in the window this page stands in: the game's own dress (table.tsx `sceneOf`).
stageDress(DRESS);

type Props = ViewProps<Shape>;

const CARD = { w: 120, h: 170 } as const;

/** The plays of a card: its keys, each with its target (null: none). */
export function playsOf(legal: readonly Legal<Shape>[], uid: number): { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => (l.action.t === "play" && (l.action.card as unknown as number) === uid ? [{ key: l.key, target: l.action.target as unknown as number | null }] : []));
}

/** Whether a card can be played on a thing now: one of its plays has a target. */
export const takesThing = (plays: readonly { readonly target: number | null }[]): boolean => plays.some((p) => p.target !== null);

/** The things a card can go to: the target of each of its plays (none for a card that takes no thing). */
export const targetsOf = (plays: readonly { readonly target: number | null }[]): number[] => plays.flatMap((p) => (p.target === null ? [] : [p.target]));

/** Whether a card can be dropped on a thing: any loose one, and one in the cage that a card of the hand can be played on now. */
export const takesDrop = (legal: readonly Legal<Shape>[], t: { readonly uid: number; readonly stand: ThingStand }): boolean =>
  t.stand === "loose" || legal.some((l) => l.action.t === "play" && (l.action.target as unknown as number | null) === t.uid);

/** An end of the turn the pack offers now, by its payload (`press`, `hold`): its key, or null while it is not legal. */
function endKey(legal: readonly Legal<Shape>[], payload: "press" | "hold"): ActionKey | null {
  return legal.find((l) => l.action.t === "endTurn" && l.action.payload === payload)?.key ?? null;
}

/** The next-video disc's end of the turn: the press (`endTurn:press`), legal in every turn of a fight. */
const endTurnKey = (legal: readonly Legal<Shape>[]): ActionKey | null => endKey(legal, "press");

/**
 * The ends of the turn the page draws: those of the turn it shows that the player can take now. Regression
 * (screen.pending-choice, T7 r10, 2026-12-14): while a held door or a burst played out, the turn shown still offered
 * HOLD DOOR, which the turn after no longer did, so it stood disabled with nothing on the screen saying why.
 */
export const endsNow = (turn: Pick<CageTurn, "ends">, legal: readonly Legal<Shape>[]): CageTurn["ends"] => turn.ends.filter((e) => legal.some((l) => l.key === e.key));

/** The held door's end of the turn (`endTurn:hold`): legal only while the cage is short and holding would not end the run. */
const holdKey = (legal: readonly Legal<Shape>[]): ActionKey | null => endKey(legal, "hold");

/**
 * What a hand card's cost mark says its play takes (page.ts `Says`): none in this game, which spends no energy (core
 * chassis.ts unusedParts), as the template's rule says for a game with no energy pool (LN116).
 */
export function costSays(h: HandCard, plays: readonly { readonly key: ActionKey }[], enc: { readonly unused?: readonly string[] }): Says | null {
  if (h.cost === null || plays.length === 0 || enc.unused?.includes("energy") === true) return null;
  return { what: "costs", of: "energy", n: h.cost, on: plays.map((p) => p.key) };
}

/**
 * What a hand card says its play does (page.ts `Says`): with no cost to say, the card leaves the hand, out face up or
 * used up, on each of its plays, which the generated sweep holds to the step. Regression (page.says-true, T7 r10,
 * 2026-12-14): this game spends no energy, so the cost mark said nothing, and every play's control drew no claim the page
 * could be held to (74 plays across the scripted frames).
 */
export function playSays(h: HandCard, plays: readonly { readonly key: ActionKey }[], enc: { readonly unused?: readonly string[] }, turn: CageTurn | null): Says | null {
  if (plays.length === 0) return null;
  // Regression (2026-12-22): SCP-738 hands his first card of the turn back, and the card was said to leave the
  // hand all the same. So was Got Your Nose!, back in his hand once its thing had run in (2026-12-24): what brings a card
  // back is the step's to say, whoever does it. Where only some of a card's plays come back, it says what the others do.
  // One that opens a page to pick from stays in his hand until a card is taken there.
  const back = (key: ActionKey): boolean => ((pv) => pv?.back === true || pv?.opens === true)(turn?.previews[key]);
  const gone = plays.filter((p) => !back(p.key));
  return costSays(h, plays, enc) ?? { what: gone.length === 0 ? "stays" : "leaves", of: `card:${h.uid}`, n: null, on: (gone.length === 0 ? plays : gone).map((p) => p.key) };
}

/**
 * What a hand card says while the engine waits on a choice from the hand (Triple Dog Dare's card put back on top): the
 * card picked leaves the hand, on the action that picks it, which the generated sweep holds to the step. None when it is
 * no answer to the choice.
 */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/**
 * The play a card dropped on a figure (or on the stage) makes: a card with no target plays wherever it lands on the stage,
 * and so does a card that needs a target with one thing to go to. With a choice of things, let go on the floor it lies in the
 * hand as before (as asked, 2026-12-24); on a thing it can't go to it says why. Regression (ADDENDUM 11, 2026-12-19): with one thing standing, a card that takes it dropped on the
 * floor beside it was refused, with words about the cage.
 */
export function dropKey(legal: readonly Legal<Shape>[], card: number, target: string | null): { readonly key: ActionKey } | { readonly why: string } | null {
  const plays = playsOf(legal, card);
  if (plays.length === 0 || target === null) return null;
  const free = plays.find((p) => p.target === null);
  if (free !== undefined) return { key: free.key };
  const aimed = plays.find((p) => p.target !== null && DROP.thing(p.target) === target);
  if (aimed !== undefined) return { key: aimed.key };
  // LN503 (the owner's rule, 2026-12-19): a card that takes a thing, with one thing to go to, dropped anywhere on the
  // stage is played on it.
  if (target === DROP.stage) return plays.length === 1 ? { key: plays[0]!.key } : null;
  return { why: "Drop it on a thing that's loose: one in the cage can't be picked." };
}

/** Why the thing a card that pays was let go on would stay out, or null: said in the place of `dropKey`'s own. */
export function staysOutOn(m: Pick<Model, "obs">, card: number, target: string | null): string | null {
  const o = m.obs, asked = o?.turn?.asked[String(card)] ?? {};
  const on = Object.keys(asked).map(Number).find((uid) => DROP.thing(uid) === target);
  return o === null || on === undefined ? null : staysOut(asked[String(on)], { uid: on, nameOf: (uid) => lineOf(o.turn?.cage ?? null, uid)?.name ?? "It", gold: o.run.gold });
}

/**
 * What an aimed card held with no thing pointed at shows on a thing's line: what it does to that thing whichever thing it
 * is aimed at, which is its play on another thing (its Loud), or, with no other thing to aim at, its play on this one.
 * Regression (round 1's looker-screen, 2026-12-12): a scare held over empty floor drew its aimed number on all three
 * plates, and read as every thing going to it.
 */
export function unpointed<P>(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], uid: number, previewOf: (k: ActionKey) => { readonly things: Readonly<Record<string, P>> } | null): P | null {
  const other = plays.find((p) => p.target !== null && p.target !== uid) ?? plays.find((p) => p.target === uid);
  return other === undefined ? null : (previewOf(other.key)?.things[String(uid)] ?? null);
}

/** What letting go of the card dragged, or a click with one picked up, would play it on where the pointer is (`Over`). */
export function overOf(legal: readonly Legal<Shape>[], drag: { readonly uid: number; readonly over: string | null } | null, aim: number | null, overThing: number | null): Over | null {
  const card = drag?.uid ?? aim;
  if (card === null) return null;
  const drop = drag === null ? null : dropKey(legal, card, drag.over);
  const on = playsOf(legal, card).find((p) => (drag === null ? overThing !== null && p.target === overThing : drop !== null && "key" in drop && p.key === drop.key));
  return on === undefined ? null : (on.target ?? "room");
}

/** Whether a card let go on a place is played there: what `startDrag` is told as `takes`. The page's own marks say the same, and the shell draws none by it. */
export const playsAt = (legal: readonly Legal<Shape>[], card: number, target: string): boolean => {
  const drop = dropKey(legal, card, target);
  return drop !== null && "key" in drop;
};

/** The thing a card aimed goes to from what its arrow is over (`DROP`): let go there, or, taken up by a click (`carried`), pressed there. */
export function goesFrom(legal: readonly Legal<Shape>[], card: number, over: string, carried: boolean): number | null {
  const drop = carried && over === DROP.stage ? null : dropKey(legal, card, over);
  return drop === null || !("key" in drop) ? null : (playsOf(legal, card).find((p) => p.key === drop.key)?.target ?? null);
}

/** The key whose preview a card held, dragged or pointed at shows: its one play, or its play on the thing it is over. */
export function previewKey(legal: readonly Legal<Shape>[], card: number | null, overThing: number | null): ActionKey | null {
  if (card === null) return null;
  const plays = playsOf(legal, card);
  if (plays.length === 1) return plays[0]!.key;
  if (overThing === null) return null;
  return plays.find((p) => p.target === overThing)?.key ?? null;
}

/**
 * The run bar's words, one saying for each count on every page. Regression (round 1's lookers, 2026-12-11): the fight
 * said "Spent between fights." and "Every card you have." where the pages between said otherwise.
 */
// G2 r2 p0 (the looker-rules 1, 2026-12-17): "more the more it holds" never named the square that makes a crowd in one
// cell pay; the line says the rule (cage run close, dare `pays`).
// A Hard fight and a floor's boss pay their tier's prize money on top of the cells (the pack's economy.gold, LN540), each
// a range since A5 ("5 to 7", core `goldText`); the last floor's boss ends the run and pays none.
export const PRIZE_LINE = "Spend it at a shop. As you win a fight each cell pays the square of what it holds: three in one pay 9.";

/** A trophy's room on the bar: its picture (the shell's ThingHeld, 24) and the gap after it. */
const TROPHY_GAP = 4;
const TROPHY_SLOT = 24 + TROPHY_GAP;

/**
 * How many trophies the bar draws one by one in `room` px, the rest folded into one chip that takes a trophy's room:
 * every one where all fit, else as many as leave the chip its room. Regression (G2 r1 p1, the looker-screen,
 * 2026-12-17): the trophies stood in one row that never wrapped, so at 1024 by 768 a seventh pushed Settings off the
 * window's edge, a tenth the map, and fifteen the deck and the cells.
 */
function trophiesShown(total: number, room: number, slot = TROPHY_SLOT): number {
  // k pictures stand k slots less the last one's gap.
  if (total * slot - TROPHY_GAP <= room) return total;
  return Math.max(0, Math.min(total - 1, Math.floor((room + TROPHY_GAP) / slot) - 1));
}

/**
 * How many the bar goes on drawing where it draws `shown` now: as many while that is right for its `room` to half a px.
 * A count is drawn, measured and drawn again, so one that a rounding could turn back would never come to rest.
 */
function trophiesKept(shown: number, total: number, room: number): number {
  const least = trophiesShown(total, room - 0.5);
  return shown >= least && shown <= trophiesShown(total, room) ? shown : least;
}

/**
 * The room the bar's row leaves the trophies: its width inside its padding, less all else it draws and the gaps between.
 * Nothing in the row gives way but its spacers (the shell's `data-bar-whole`), so it is the same however many trophies
 * stand there now. Read from the laid-out row, so it holds whatever else the bar draws (a forfeit owed, the act's
 * chapter); null before the row is laid out. Regression (the kit's lead, 2026-12-22): it was read from how far the row ran
 * past its outer edge, so a page opened with more trophies than fit drew one too many, 9 px into the bar's margin, and a
 * window brought to the same size from another stood 17 px off it.
 */
function trophyRoom(shelf: HTMLElement): number | null {
  const row = shelf.parentElement;
  if (row === null || row.clientWidth === 0) return null;
  // The page may be drawn at a scale: the rects are the glass's px, the rest the design's.
  const wide = (el: Element): number => (el.getBoundingClientRect().width * row.offsetWidth) / row.getBoundingClientRect().width;
  const { paddingLeft, paddingRight, columnGap } = getComputedStyle(row);
  const beside = Array.from(row.children).filter((c) => c !== shelf);
  const drawn = beside.filter((c) => getComputedStyle(c).flexGrow === "0").reduce((a, c) => a + wide(c), 0);
  return row.offsetWidth - parseFloat(paddingLeft) - parseFloat(paddingRight) - drawn - beside.length * parseFloat(columnGap);
}

/**
 * The trophies the run holds, in the run bar (on every page): each a small picture that says its name and what it does
 * when pointed at, as many as the bar has room for, and the rest in one chip that names each behind its hover. Fitted
 * before the page is painted, and again when the bar's width changes. The row under the battery keeps the chip its room (corners.ts `headOf`).
 */
export function Held(props: { readonly o: Observation; /** How often each has worked since the step began (trophy-lives.ts). */ readonly works?: ReturnType<typeof worksOf> }) {
  const relics = props.o.run.relics;
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(relics.length);
  const fit = () => {
    const room = ref.current === null ? null : trophyRoom(ref.current);
    if (room !== null) setShown((now) => trophiesKept(now, relics.length, room));
  };
  // After every draw: a wider count beside them ("17/25" to "28 +3") leaves them less.
  useLayoutEffect(fit);
  useLayoutEffect(() => {
    const row = ref.current?.parentElement ?? null;
    if (typeof ResizeObserver === "undefined" || row === null) return;
    const watch = new ResizeObserver(fit);
    watch.observe(row);
    return () => watch.disconnect();
  }, [relics.length]);
  if (relics.length === 0) return null;
  const n = Math.min(shown, relics.length);
  const rest = relics.slice(n);
  return (
    <span ref={ref} data-region="relics" className="row" style={{ gap: TROPHY_GAP, alignItems: "center", flexWrap: "nowrap", flex: "none", pointerEvents: "auto" }}>
      {relics.slice(0, n).map((r) => (
        <ThingHeld key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }}>
          {lifeOf(r.relic) === null ? undefined : <TrophySign relic={r.relic} size={TROPHY_SLOT - TROPHY_GAP} works={props.works?.[trophyKeyOf(r.relic)] ?? 0} />}
        </ThingHeld>
      ))}
      {rest.length > 0 && <MoreTrophies rest={rest} all={relics.length} />}
    </span>
  );
}

/** How many of them stand under each other, the next ones beside those. Regression (2026-12-23): in one column a dozen ran out of the window. */
const IN_A_COLUMN = 8;

/**
 * The trophies the bar has no room for: one chip, "+3", that names each and what it does behind its hover, a trophy to a
 * line. Regression (G2 r2 p0, the looker-screen 5, 2026-12-17): the hover joined them into one paragraph, fourteen
 * trophies with no break between them on `shelf-run` at 1024 by 768.
 */
function moreTrophiesTip(rest: readonly { readonly relic: string; readonly name: string; readonly text: string }[], all: number): TipWords {
  const key = rest.map((r) => r.relic).join(",");
  const columns = Math.ceil(rest.length / IN_A_COLUMN);
  const node = (
    <span data-held-more-list="" style={{ display: "block", columnCount: columns, columnGap: 18 }}>
      {rest.map((r) => (
        <span key={r.relic} data-held-more-of={r.relic} style={{ display: "block", breakInside: "avoid", paddingBottom: 4, fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
          <span className="display">{r.name}</span> <Words text={r.text} />
        </span>
      ))}
    </span>
  );
  return { title: `${rest.length} more ${rest.length === 1 ? "trophy" : "trophies"} (${all} in all)`, line: "What each one does:", extra: { key, node, wide: 300 * columns } };
}

function MoreTrophies(props: { readonly rest: readonly { readonly relic: string; readonly name: string; readonly text: string }[]; readonly all: number }) {
  const tip = useTip(moreTrophiesTip(props.rest, props.all));
  return (
    <span {...tip} role="img" aria-label={`${props.rest.length} more trophies`} data-held-more={props.rest.length} className="display" style={{ display: "inline-grid", placeItems: "center", width: 24, height: 24, flex: "none", borderRadius: 12, fontSize: READ, border: "var(--stroke-hair) solid var(--line)", whiteSpace: "nowrap" }}>
      +{props.rest.length}
    </span>
  );
}

/** The hard rooms walked past (behind.ts): their count in the run bar, with what it means behind a hover. */
export function LeftBehind(props: { readonly o: Observation }) {
  const g = gameAt(props.o);
  const n = behindCount(g, props.o);
  if (n === null) return null;
  return <BarItem glyph="left" n={n} valueOf={VALUE.left} label={`Hard rooms walked past: ${n}`} tip={behindTip(n, moreAhead(g, props.o), behindHisDoors(g, props.o))} />;
}

/**
 * The things a card picked up has a ring on: `on` those it can go to, `whole` those of them whose ring is whole before it
 * is over one, and `out` the one in the cage that would get out for it.
 */
export type Rings = { readonly on: readonly number[]; readonly whole: readonly number[]; readonly out: number | null };

// ---- small parts -------------------------------------------------------------------------------------------------------

/** The row at his feet: what he carries stands in it (his health is the battery at the picture's corner). */
const plateRowOf = (plate: Rect): Rect => ({ x: plate.x + 6, y: plate.y + 4, w: plate.w - 12, h: 27 });

/**
 * Where his dares stand: one dare, while he has no status, in the row at his feet, which stands empty then; else over it. Regression (G2 r1 p1, the looker-screen, 2026-12-17): the dare's chip stood on his feet,
 * over his figure, above a plate whose row of statuses stood empty in every fight.
 */
function daresAt(l: Pick<FightLayout, "heroPlate" | "dares">, statuses: number, chips: number): Rect {
  if (dareOnPlate(statuses, chips)) return plateRowOf(l.heroPlate);
  // Two stand clear over the plate; each more lifts them by a row. The third stood on his health (seen on film, 2026-12-23).
  return { ...l.dares, y: l.dares.y - Math.max(0, chips - 2) * 30 };
}
const dareOnPlate = (statuses: number, chips: number): boolean => statuses === 0 && chips === 1;

/** A drawing made in code (art.tsx `look`), as markup in a box: the open cage, a shut cell, his camera. */
export function DrawnBox(props: { readonly svg: string; readonly w: number; readonly h: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>> }) {
  return <span {...props.attrs} aria-hidden="true" style={{ display: "inline-block", width: props.w, height: props.h, lineHeight: 0, flex: "none", pointerEvents: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.svg }} />;
}

/** His camera on the floor, and in a line what it is and that no rule reads it. */
function Camera(props: { readonly r: Rect }) {
  const tip = useTip({ title: "Your camera", line: "It does nothing in the fight." }, { focusable: false });
  return (
    <div {...tip} role="img" aria-label="Your camera" style={{ ...at(props.r) }}>
      <DrawnBox svg={look.camera({ w: props.r.w, h: props.r.h })} w={props.r.w} h={props.r.h} attrs={{ "data-camera": "" }} />
    </div>
  );
}

/** What a card held or pointed at would make a number (`PlayPreview`): drawn after it, dashed, and never read as the number. */
export function Ghost(props: { readonly n: number; readonly style?: CSSProperties }) {
  const least = useRead()(0);
  return (
    <span data-preview="" style={{ fontSize: `max(0.8em, ${least}px)`, padding: "0 3px", border: `1.5px dashed ${CHALK}`, borderRadius: 4, color: "inherit", ...props.style }}>
      →{props.n}
    </span>
  );
}

/**
 * The names the piles take under NAMES: a word each, so the name under a glyph is no wider than the piles' column and its
 * count stands beside it, clear of the hand. Regression (round 1's looker-screen, 2026-12-12): "CARDS PLAYED THIS TURN"
 * ran under the first hand card.
 */
export const PILE_NAMES = { draw: "Draw", discard: "Discard", played: "Played", exhausted: "Used up" } as const satisfies Readonly<Record<"draw" | "discard" | "played" | "exhausted", string>>;

/** The cards of a pile by name, as a sentence of its own: no second stop after a name that ends in one ("Surprise!"). */
const named = (cards: readonly HandCard[]): string => {
  const names = cards.map((c) => cardLabel(c)).join(", ");
  return /[.!?]$/.test(names) ? names : `${names}.`;
};

/** What a press on a pile that opens says after its words, and on the cards played, which lie in the open. */
export const PILE_OPENS = "Click it to see its cards.";
const PLAYED_OPENS = "Click them to read them.";

/** The cards he can still play this turn, of how many, where his deck is his hand and the pack says how many (`playsPerTurn`); null in any other run. */
export function playsLeft(g: Game, enc: { readonly plays: { readonly played: number; readonly limit: number } | null } | null): { readonly left: number; readonly limit: number } | null {
  return enc?.plays == null || !holdsWholeDeck(g) ? null : { left: Math.max(0, enc.plays.limit - enc.plays.played), limit: enc.plays.limit };
}

/** Its words behind its hover. */
export const playsLeftTip = (left: number, limit: number): TipWords => ({ title: left === 0 ? "No more cards this turn" : `${left} more ${left === 1 ? "card" : "cards"} this turn`, line: `You can play ${limit} cards a turn, and what you do not play stays in your hand.` });

/** A pile's count, and those beside it. */
const PILE_PX = { large: 26, small: 20 } as const;

/** The cards left to play this turn, in the draw pile's place: his whole deck is in his hand, so there is nothing to draw. */
function PlaysLeft(props: { readonly left: number; readonly limit: number; readonly rect: Rect }) {
  const words = playsLeftTip(props.left, props.limit);
  const tip = useSaid(words);
  return (
    <span {...tip} data-zone={ZONE.draw} role="img" aria-label={words.title} className="display" style={{ ...at(props.rect), display: "inline-flex", alignItems: "center", fontSize: PILE_PX.large }}>
      <NamedUnder glyph="played" name="To play">
        <span data-pile-count="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Glyph name="played" size={26} />
          <span data-value-of={VALUE.playsLeft}>{props.left}</span>
        </span>
      </NamedUnder>
    </span>
  );
}

/** On a hand card that playing now makes better (`CageView.better`): a black strip on its corner, about to come off (black-bar.tsx). */
function BetterMark(props: { readonly name: string }) {
  const tip = useTip({ title: "Play it and it's made better", line: `${props.name} becomes ${props.name}+ for the rest of the run.` }, { focusable: false });
  return (
    <span {...tip} data-better="" role="img" aria-label="Play it and it's made better" style={{ position: "absolute", left: 4, top: -10, display: "inline-flex", alignItems: "center", height: 22 }}>
      <StripEnd h={20} on />
    </span>
  );
}

/**
 * A pile: its glyph and its count, its words a hover; a count not known yet (the fight's first turn has not begun) is left
 * blank. The draw and discard piles open a drawer of their cards while they hold one (`send`), the discard pile's also for the cards played and used up, which it lists too (`also`). Regression (G2 r1 p1, the
 * looker-rules, 2026-12-17): a click on either did nothing, so what was left to draw or had gone by was never seen.
 */
function Pile(props: { readonly pile: keyof typeof PILE_NAMES; readonly words: TipWords; readonly n: number | null; readonly rect: Rect; readonly send?: (() => void) | undefined; readonly also?: boolean; readonly style?: CSSProperties; readonly over?: ReactNode }) {
  const opens = props.send !== undefined && props.n !== null && (props.n > 0 || props.also === true) ? props.send : undefined;
  const words = { title: props.words.title, line: opens === undefined ? props.words.line : `${props.words.line} ${PILE_OPENS}` };
  const tip = useSaid(words);
  const field = VALUE[props.pile];
  const style: CSSProperties = { ...at(props.rect), display: "inline-flex", alignItems: "center", fontSize: PILE_PX.large, ...(props.pile === "played" || props.pile === "exhausted" ? { opacity: 0.85, fontSize: PILE_PX.small } : {}), ...props.style };
  const label = props.n === null ? words.title : `${words.title}: ${props.n}`;
  // Two keys stand one under the other in the piles' rows, and with NAMES on each has its name under it.
  const tall = props.rect.h - (useSnap().shell.settings.labels ? 15 : 4);
  const body = (
    // The name stands under the glyph and its count together, so it never pushes the count out of the piles' column.
    <NamedUnder glyph={props.pile} name={PILE_NAMES[props.pile]}>
      <span data-pile-count="" style={{ display: "inline-flex", alignItems: "center", gap: 6, ...(opens === undefined ? {} : { ...PILE_KEY, width: PILE_W, height: tall, fontSize: Math.min(24, tall - 8) }) }}>
        <Glyph name={props.pile} size={opens !== undefined ? Math.min(22, tall - 8) : props.pile === "draw" || props.pile === "discard" ? 26 : 22} />
        {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={field}>{props.n}</span>}
      </span>
      {props.over}
    </NamedUnder>
  );
  if (opens === undefined)
    return (
      <span {...tip} data-zone={ZONE[props.pile]} role="img" aria-label={label} className="display" style={style}>
        {body}
      </span>
    );
  return (
    <button type="button" {...tip} data-zone={ZONE[props.pile]} data-control={props.pile === "draw" ? CONTROL.draw : CONTROL.discard} aria-label={label} className="display" onClick={opens} style={{ ...style, padding: 0, minHeight: 0, minWidth: 0, border: "none", background: "transparent", color: "inherit", justifyContent: "flex-start" }}>
      {body}
    </button>
  );
}

/** The draw pile's words, with a short next deal's in front. */
export const fewerSaid = (words: TipWords, n: number | undefined): TipWords => (n === undefined ? words : { ...words, line: `Your next turn deals ${n === 1 ? "one card" : `${numberWord(n)} cards`} fewer. ${words.line}` });

/**
 * On the draw pile, how many cards fewer his next turn deals (Sneak Peek; as asked, 2026-12-27: seen before it is played, and
 * after). `then`: with the card held, dashed as all that is not so yet.
 */
export function NextFewer(props: { readonly now: number; readonly then: number | undefined; readonly style?: CSSProperties }) {
  const n = props.then ?? props.now, later = n !== props.now;
  if (n === 0) return null;
  return (
    <span data-next-fewer={String(n)} {...(later ? { "data-preview": "" } : {})} className="display" aria-label={`Next turn, ${n} fewer`} style={{ position: "absolute", left: 0, bottom: "100%", zIndex: 1, padding: "1px 5px", fontSize: 13, lineHeight: "15px", whiteSpace: "nowrap", color: PALETTE.ink, background: PALETTE.lemon, border: `1.5px ${later ? `dashed ${CHALK}` : `solid ${PALETTE.lemon}`}`, pointerEvents: "none", ...props.style }}>
      NEXT TURN −<span {...(later ? {} : { "data-value-of": VALUE.fewer })}>{n}</span>
    </span>
  );
}

/** A pile that opens is a key (keys.ts); one with nothing in it is only read. */
const PILE_KEY: CSSProperties = { ...KEY_FACE, justifyContent: "center", gap: 4, boxSizing: "border-box", lineHeight: 1 };

/** How far up the picture its floor goes into the dark under the hand, in design px. Regression (seen beside his painting, 2026-12-24): at 44 it lay over everybody's feet, and the Beast's white sneakers went out like lamps from their laces down. */
const FLOOR_MELTS = 14;

/**
 * The room's floor carried on under the plates and the hand, to the window's foot: the stage's picture ends over them.
 * It is still and plain, and darker than the bare page's green, so every card and number on it reads as it did.
 */
export function FloorOn(props: { readonly backdrop: string; readonly stage: Rect; readonly window: Rect; readonly radius: number }) {
  const { stage: s, window: w, radius } = props;
  const top = s.y + s.h - FLOOR_MELTS;
  const floor = floorOf(props.backdrop);
  return <div aria-hidden="true" data-floor-on="" style={{ position: "absolute", left: w.x, top, width: w.w, height: w.y + w.h - top, pointerEvents: "none", borderBottomLeftRadius: radius, borderBottomRightRadius: radius, background: `linear-gradient(transparent, ${floor.near} ${FLOOR_MELTS}px, ${floor.far})` }} />;
}

/** A choice of cards from his hand the engine waits on: core's own, or the cage's with its word (`own`; ops/turn.ts `CHOICE_WORDS`). */
export type HandChoice = { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number; /** All of them, never fewer. */ readonly must?: true; readonly own?: { readonly ev: string } };

/** What a choice asks, over its count, the words under it, and its hover: by the cage's word, else by core's choice. */
const CHOICE_SAYS: Readonly<Record<string, { readonly asks: string; readonly under?: string; readonly title: string; readonly line: string }>> = {
  topdeck: { asks: "ON TOP", under: "First card next turn", title: "Put a card back on top", line: "Pick a card from your hand. It goes on top of your draw pile, so it's the first card you draw next turn." },
  exhaustFromHand: { asks: "USE UP", title: "Use a card up", line: "Pick a card from your hand to use up for this fight, or DONE to stop." },
  trade: { asks: "DISCARD", under: "Then draw as many", title: "Trade cards in", line: "Pick a card to discard, or DONE to stop. Then you draw as many as you discarded." },
  clearName: { asks: "USE UP ALL", under: "Of the card you pick", title: "Use up every card of a name", line: "Pick a card from your hand. Every card of its name in your hand, your draw pile and your discard pile is used up for this fight, and each gives you Block." },
  // Cardboard Box asked it until 2026-12-24, and a fight saved then may wait on it.
  box: { asks: "IN THE BOX", under: "Back next turn", title: "Put a card in the box", line: "Pick a card, or DONE to stop. It comes back as your next turn starts, besides your five." },
};

/**
 * The pending choice's prompt (Triple Dog Dare's card back on top of the draw pile, core's topdeck pause; the cards New Plan
 * trades in), drawn where the ends of the turn stand and never over the hand, and never drawn as the end of the
 * turn (L100): what to pick, how many are left, and where the card goes (T3-noise-count (2)).
 */
export function ChoicePrompt(props: { readonly choice: HandChoice; readonly none: WithNone | null; readonly spot: Rect; readonly oneRow?: boolean }) {
  const oneRow = props.oneRow === true;
  return (
    <>
      {/* On a phone it stands over the room's picture, whose lamps and signs showed through its letters. */}
      {oneRow && <span aria-hidden="true" style={{ ...at(props.spot), pointerEvents: "none", background: `linear-gradient(90deg, transparent 12%, ${GLASS} 34%, ${GLASS} 66%, transparent 88%)` }} />}
      <PickPrompt choice={props.choice} none={props.none} spot={props.spot} oneRow={oneRow} />
    </>
  );
}

/**
 * Regression (2026-12-23): a choice he may stop early said "USE UP 2", which reads as a must where the card says "as many as 2".
 * Asked for in these words (2026-12-23): "USE UP 1 OR NONE" and "USE UP AT MOST 2", where a phone's one line read "USE UP UP TO 1".
 * Under it what the card gives with none, as its face says, and with a card used up (`none`; 2026-12-25).
 * On a phone all of it is one line (2026-12-24): a second one stood below its shade, behind the signs over a full cell.
 */
function PickPrompt(props: { readonly choice: HandChoice; readonly none: WithNone | null; readonly spot: Rect; readonly oneRow: boolean }) {
  const upTo = props.choice.choice === "exhaustFromHand" && props.choice.must !== true;
  const says = CHOICE_SAYS[props.choice.own?.ev ?? props.choice.choice]!;
  const tip = useTip({ title: says.title, line: props.none === null ? says.line : `${says.line} With none, the card frightens it ${props.none.n}. With one, ${props.none.one}.` }, { focusable: false });
  return (
    <span {...tip} data-region="choice" className="display" style={{ ...at(props.spot, { height: undefined }), display: "flex", ...(props.oneRow ? { justifyContent: "center", alignItems: "baseline", columnGap: 12 } : { flexDirection: "column", alignItems: "center", gap: 4 }), textAlign: "center" }}>
      <span data-words="prompt" style={{ display: "flex", flexDirection: props.oneRow ? "row" : "column", columnGap: 10, fontSize: "var(--fs-lg)", lineHeight: 1.15 }}>
        {upTo && <span>{says.asks}</span>}
        <span>
          {upTo ? (props.choice.remaining > 1 ? "AT MOST " : "") : `${says.asks} `}
          {!namesAll(props.choice.own?.ev) && <span data-value-of="choice-left">{props.choice.remaining}</span>}
          {upTo && props.choice.remaining === 1 && " OR NONE"}
        </span>
        {props.none !== null && (
          <span data-with-none={props.none.glyph} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            <Glyph name={props.none.glyph} size={18} />
            {props.none.n}→{props.none.one}
          </span>
        )}
      </span>
      {says.under !== undefined && (
        <span data-words="prompt" className="small" style={{ fontSize: "var(--fs-sm)" }}>
          {says.under}
        </span>
      )}
    </span>
  );
}

/**
 * A heal's note on its own chip of paper, so it reads over any picture behind it. Regression (round 1's looker-screen,
 * 2026-12-11): the run page's "+13" stood white on the hall's cream ceiling at 1.15:1.
 */
export const RESTED_CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", flex: "none", padding: "2px 12px", borderRadius: "var(--radius)", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)" };

/** What a heal off a fight says (`healedWords`): its glyph, the line under it, the control's words, and its chip's. */
export type HealWords = {
  readonly glyph: GlyphName;
  readonly said: string;
  label(heal: number): string;
  line(heal: number): string;
  /** The heal's own words where a page draws it as a chip (the run page, a fight's note). */
  chip(heal: number): string;
  readonly note: string;
  noteLine(heal: number): string;
};

/**
 * What a heal off a fight says over the page it came to, by what healed him (slice.tsx `healedOf`), and the way on. Only
 * the Rest room's names a Rest; a bonus says its name. Regression (LN674, the Mac's browser check of the hosted
 * build, 2026-12-20): after Fetch it a blanket, a bonus taken on its room's reward page, the page said "YOU SLEPT.".
 */
export function healedWords(by: Healer): HealWords {
  if (by === "rest") return { glyph: "rest", said: "Rest", label: (n) => `Healed ${n}. Go on`, line: (n) => `You healed ${n}.`, chip: (n) => `Healed ${n}`, note: "Rest", noteLine: (n) => `The Rest room healed ${n}.` };
  if (by === "acts") return { glyph: "health", said: "You healed between acts.", label: (n) => `You healed ${n} between acts. Go on`, line: (n) => `You healed ${n} between acts.`, chip: (n) => `Healed ${n} between acts`, note: "Between acts", noteLine: (n) => `You healed ${n} between acts.` };
  if (by === "other") return { glyph: "health", said: "You healed.", label: (n) => `You healed ${n}. Go on`, line: (n) => `You healed ${n}.`, chip: (n) => `Healed ${n}`, note: "Healed", noteLine: (n) => `You healed ${n}.` };
  const name = by.bonus;
  return { glyph: "liked", said: `Bonus: ${name}`, label: (n) => `${name}: you healed ${n}. Go on`, line: (n) => `You took the bonus, ${name}, and healed ${n}.`, chip: (n) => `${name}: healed ${n}`, note: `Bonus: ${name}`, noteLine: (n) => `You took the bonus and healed ${n}.` };
}

/**
 * A heal the step took on its way to this page (slice.tsx `healedOf`): what healed him and how much, on the run's
 * plan, and on a reward, a shop or a fight the core went on to through a one-way Rest. Regression (round 1's looker-screen,
 * 2026-12-11): a Rest passed on the way into a fight healed 45 to 66 with no word on any page.
 */
export function RestedNote(props: { readonly heal: Healed | null; /** How large its glyph is, in px. */ readonly glyph?: number; readonly style?: CSSProperties }) {
  const words = healedWords(props.heal?.by ?? "other");
  const n = props.heal?.heal ?? 0;
  const tip = useTip({ title: words.note, line: words.noteLine(n) });
  if (props.heal === null) return null;
  return (
    <span {...tip} data-rested={String(n)} role="img" aria-label={words.chip(n)} className="display" style={{ ...RESTED_CHIP, gap: 8, fontSize: "var(--fs-lg)", ...props.style }}>
      <Glyph name={words.glyph} size={props.glyph ?? 26} />
      <span>+{n}</span>
    </span>
  );
}

/**
 * The forfeits owed from the last fight that landed as this one began (the run's `owed`), on the fight's first turn, on
 * a chip of paper by his plate: the health they took past the Block he started it with (`DareView.took`). Regression (round 1's first-timer,
 * 2026-12-12): a forfeit owed from a dare lost as a room cleared landed at the next fight's first turn, 55 health became
 * 48, and nothing on the screen said why.
 */
export function forfeitLanded(o: Pick<BeastObs, "owed">, dare: Pick<DareView, "took"> | null, turn: number): { readonly n: number; readonly line: string } | null {
  const owed = o.owed ?? [];
  if (turn !== 1 || owed.length === 0) return null;
  const all = owed.reduce((a, b) => a + b, 0), n = dare?.took ?? all;
  const what = owed.length === 1 ? "The forfeit of the dare you lost last fight" : "The forfeits of the dares you lost last fight";
  return { n, line: `${what} landed as this fight began${n === 0 ? ", and your Block stopped it all" : `: ${n} health${n < all ? " past your Block" : ""}`}.` };
}

/**
 * The forfeits still owed as a fight's page is drawn: those of the last fight until this one's first turn begins, when
 * they land (`forfeitLanded` tells it then), and none after. Regression (the first player, shot 0110s, 2026-12-22): a
 * forfeit of 7 paid on turn 1 kept its mark by his health all fight, "7 health lands at this fight's first turn".
 */
export const owedStill = (o: Pick<BeastObs, "owed">, turn: number): readonly number[] => (turn >= 1 ? [] : (o.owed ?? []));

export function ForfeitNote(props: { readonly landed: { readonly n: number; readonly line: string } | null; readonly style?: CSSProperties }) {
  const tip = useTip({ title: "Forfeit paid", line: props.landed?.line ?? "" });
  if (props.landed === null) return null;
  return (
    <span {...tip} data-forfeit-landed={String(props.landed.n)} role="img" aria-label={props.landed.line} className="display" style={{ ...RESTED_CHIP, gap: 6, fontSize: "var(--fs-lg)", ...props.style }}>
      <Glyph name="forfeit" size={22} />
      {/* His Block stopped it all: its sign, never "−0" (round 1's looker-screen, 2026-12-12). */}
      {props.landed.n === 0 ? <Glyph name="block" size={20} /> : <span>−{props.landed.n}</span>}
    </span>
  );
}

// ---- the hand's faces ------------------------------------------------------------------------------------------------------

/** What a card does as it comes up, goes back, or makes room: within 100 ms (asked 2026-12-23). `astray`: picked, and the pointer is on what it can't go to, so it stands grey. */
const MOVES = "90ms ease-out";
const standsUp = (astray: boolean): CSSProperties => ({ position: "absolute", inset: 0, transition: `transform ${MOVES}, filter ${MOVES}`, ...(astray ? { filter: "grayscale(1) brightness(0.72)" } : {}) });

/**
 * Whether a narrow face's chips (its numbers, then its Loud chip) are drawn small to stand in one row: a row of them at
 * full size is wider than the face. Regression (round 1's looker-screen, 2026-12-12): at 1024 a card's bars, scare and
 * Loud chips wrapped to a second row, up over its glyph's foot.
 */
export function narrowChipsSmall(numbers: readonly CardNumber[], loud: number | null, w: number): boolean {
  const chips = numbers.map((x) => 28 + widthOf(chipNumber(x), 17, "loud") + (x.per !== undefined ? 15 : 0));
  if (loud !== null) chips.push(loud <= 0 ? 26 : 28 + widthOf(String(loud), 18, "loud"));
  return chips.reduce((a, c) => a + c, 0) + NARROW_CHIP_GAP * Math.max(0, chips.length - 1) > w - 4;
}

/**
 * The numbers a card shows in a machine's booth, `w` wide: all of them, or where they would stand over its name, none, and
 * its Loud alone. Regression (played under One More Crisp, 2026-12-22): Worth the Hype's three chips covered half its name.
 */
function boothNumbers(numbers: readonly CardNumber[], loud: number | null, w: number): readonly CardNumber[] {
  const wide = [...numbers.map((x) => 22 + widthOf(chipNumber(x), READ, "loud") + (x.per !== undefined ? 13 : 0)), ...(loud === null ? [] : [21 + widthOf(String(loud), READ, "loud")])];
  let [rows, left] = [0, 0];
  for (const c of wide) {
    if (c > left) [rows, left] = [rows + 1, w - 4];
    left -= c + 2;
  }
  return rows <= 2 ? numbers : [];
}

/** The gap between a narrow face's chips. */
const NARROW_CHIP_GAP = 4;

/** How many equal cards a list's face stands for (list.tsx `ListFace`), as tall as a small chip. */
export function Copies(props: { readonly n: number }) {
  return (
    <span className="display" data-copies-chip={props.n} aria-label={`${props.n} copies`} style={{ display: "inline-flex", alignItems: "center", height: 20, padding: "0 5px", boxSizing: "border-box", borderRadius: 12, background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", fontSize: READ, lineHeight: 1 }}>
      ×{props.n}
    </span>
  );
}

/** One of a narrow face's or a spine's numbers: its glyph, its number, and what a scaler counts. A number its count makes now (`now`) is underlined, on the phone's tab too (phone/marks.tsx), so the ones that move are told from the printed. */
function NumberChip(props: { readonly x: CardNumber; readonly small: boolean }) {
  const { x, small } = props;
  return (
    <span data-card-number={x.glyph} data-now={x.now} className="display" style={{ display: "inline-flex", alignItems: "center", gap: small ? 1 : 2, height: small ? 20 : 24, padding: small ? "0 4px 0 2px" : "0 5px 0 3px", borderRadius: 12, background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke-hair) solid var(--chip-frame)", fontSize: small ? READ : 17, lineHeight: 1 }}>
      <Glyph name={x.glyph} size={small ? 13 : 16} />
      <ChipNumber x={x} />
      {x.per !== undefined && <Glyph name={x.per} size={small ? 11 : 13} />}
    </span>
  );
}

/**
 * A hand card narrower than a card's size (a hand of six or seven at 1024 by 768): its name across the whole top of the
 * face, its picture and glyph, and what it does as glyphs and numbers with its Loud chip in the room its rules leave
 * (its rules are on the peek). Regression (round 1's lookers, 2026-12-11): the Loud chip took 43 of the 98 px title bar,
 * so "Surprise!" read "SURPRI / SE!".
 */
export function NarrowCard(props: { readonly face: CardFace; readonly numbers: readonly CardNumber[]; readonly w: number; readonly h: number; readonly playable: boolean; readonly selected: boolean; readonly says?: Says | null; readonly onPointerDown?: ((e: PointerEvent<HTMLDivElement>) => void) | undefined; /** Where it is drawn, off his hand. */ readonly zone?: string }) {
  const f = props.face;
  const horn = hornOf(f), loud = horn?.n ?? null;
  const flying = useFlyingCard(f.uid);
  const small = narrowChipsSmall(props.numbers, loud, props.w);
  return (
    <span data-narrow-card="" data-flies="" style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      <Card face={withoutLoud({ ...f, text: "" })} w={props.w} h={props.h} zone={props.zone ?? ZONE.hand} playable={props.playable} tips={props.zone === undefined} read selected={props.selected} says={props.says} onPointerDown={props.onPointerDown} />
      {(loud !== null || props.numbers.length > 0) && (
        <span data-narrow-loud="" data-narrow-small={small ? "" : undefined} style={{ position: "absolute", left: 0, right: 0, bottom: Math.round(props.h * 0.1), display: "flex", justifyContent: "center", alignItems: "flex-start", gap: small ? 2 : NARROW_CHIP_GAP, flexWrap: "wrap", pointerEvents: "none", color: "var(--on-card)", ...chipWhileFlying(flying) }}>
          {props.numbers.map((x, i) => (
            <NamedUnder key={i} glyph={x.glyph}>
              <NumberChip x={x} small={small} />
            </NamedUnder>
          ))}
          {horn !== null && (
            <span style={{ pointerEvents: "auto" }}>
              <NamedUnder glyph="loud">
                <Loud horn={horn} was={f.was} noiseIn={noiseInOf(f)} small={small} />
              </NamedUnder>
            </span>
          )}
        </span>
      )}
    </span>
  );
}

/** The width under which a card in a machine's booth has room for no word or number: its picture alone, as on a phone. */
const WORDLESS_UNDER = 48;
function PictureCard(props: { readonly face: CardFace; readonly w: number; readonly h: number }) {
  const { face, w, h } = props;
  const art = useCardPicture(face.id ?? null);
  return (
    <span style={{ position: "relative", display: "grid", placeItems: "center", boxSizing: "border-box", width: w, height: h, overflow: "hidden", borderRadius: 4, border: "2px solid var(--card, var(--paper))", background: "var(--card, var(--paper))", color: "var(--on-card, var(--ink))" }}>
      {art !== null ? <Art artKey={art} w={w - 4} h={h - 4} fit="cover" /> : face.glyph !== null && <Glyph name={face.glyph} size={w - 8} />}
      <SignUntil card={face.id ?? null} glyph={face.glyph} w={w - 4} h={h - 4} />
    </span>
  );
}

/**
 * Why a hand card cannot be played now, in a player's words: the reason the rules give, whichever
 * card it is. Only the engine's general words are put another way here: a card that is aimed has nothing loose to aim at.
 * Regression (round 1's first-timer, 2026-12-11): with nothing loose, a scare said Dead Air's "This card can't be played",
 * though it only lacked a loose thing that turn. Regression (2026-12-24, 2026-12-25): the page kept a list of the reasons it knew,
 * and each card whose reason was not on it (eight of them, Squeeze In and The Big Reveal among them) said only NOT_NOW.
 */
export function deadLine(h: Pick<HandCard, "type" | "why">, g: Game = game): { readonly never: boolean; readonly line: string } {
  const why = h.why ?? "";
  // One More Crisp's Buffering has come up.
  if (h.type === "junk" && holdsOne(g)) return { never: true, line: sentence(why) };
  if (why === "" || THE_MOMENT.test(why)) return { never: false, line: NOT_NOW };
  if (/^it (needs a target|targets an enemy)/.test(why)) return { never: false, line: "Nothing is loose to aim it at right now." };
  if (/^you have played \d+ cards? this turn/.test(why)) return { never: false, line: "You can't play another card this turn." };
  // The engine's reason goes on inside a sentence of its own. Regression (played, 2026-12-24): a tip read "no card you played
  // this turn is in your discard pile Right-click it, or hold it, to see it made better."
  return { never: false, line: sentence(why) };
}
const NOT_NOW = "You can't play it right now.";
/** The engine's reasons that say nothing of the card (packages/core/src/engine/encounter.ts `cannotPlay`): it is not his turn, or a choice is open. */
const THE_MOMENT = /^(it is not your turn|finish the |take one of the cards you look at|it is not in your hand|it cannot be played)/;

/**
 * Whether a refused card's Why has anything to add: only where its line gives no reason. Regression (a first fight by
 * finger, 2026-12-23): beside "Nothing is loose to aim it at right now." WHY? opened a page that said the same again.
 */
export const asksWhy = (dead: { readonly line: string }): boolean => dead.line === NOT_NOW;

/** The reason a refused play's Why opens the wiki on: the engine's own, unchanged (the ask endpoint picks its pages by it). */
export const whyReason = (card: Pick<HandCard, "why">): string => card.why ?? NOT_NOW;

/**
 * How a hand card that cannot be played is faded: washed out and grey, and never see-through. Regression (round 1's
 * first-timer, 2026-12-12): drawn at 0.55 opacity in a fanned hand, a dead card let its neighbour's edge show through.
 */
export const DEAD_FADE = { filter: "grayscale(0.7) contrast(0.6) brightness(1.12)" } as const;

/** A card in the air, faded as in the row where it can't be played: it may still go along the hand (BRIEF 5.182). */
export function InAir(props: { readonly dead: boolean; readonly children: ReactNode }) {
  return <span style={{ display: "block", width: "100%", height: "100%", ...(props.dead ? DEAD_FADE : {}) }}>{props.children}</span>;
}

/**
 * Whether the note of a hand card that can't be played also says how to see it made better: in a run's first fight only
 * (as asked, 2026-12-23). One that can be played has no note: it is up, what it can go to is ringed, and the note lay over
 * the thing he aims at (asked for so, 2026-12-23). The ? page says how a card is seen made better (wiki/questions.ts).
 */
export const handTaught = (o: Pick<Observation, "run"> | null): boolean => o !== null && o.run.act === 1 && (o.run.map?.stops ?? []).filter((x) => x.been === "taken").length <= 1;

/**
 * Which cards of the hand could do nothing now, or once the card held is played, by the rule of somebody in the room: they
 * go pale as one that can't be played does, and that is all that says it (as asked, 2026-12-23). Hammer Down lets no
 * bar go up beside anything in the cage (mechanics/cage/foes/gate_guard.ts); SCP-9404, loose, has no two cards
 * in a row aimed (hider.ts), and the engine refuses the second itself once the first is played. `held`: the card held, and
 * whether it is one he aims. The answer is for a card and whether it is aimed.
 */
function palesIn(o: BeastObs, cage: CageView | null, pv: PlayPreview | null, held: { readonly uid: number; readonly aimed: boolean } | null): (h: HandCard, aimed: boolean) => boolean {
  const things = cage?.things ?? [];
  const inside = (x: CageThing): boolean => pv?.things[String(x.uid)]?.inCage ?? x.inCage;
  const noBars = things.some((x) => x.foe?.ask === "gate_guard") && things.some(inside);
  const noAim = held?.aimed === true && pv !== null && things.some((x) => (x.foe?.ask === "hider" || x.foe?.ask === "head") && !inside(x));
  return (h, aimed) => (noBars && onlyBars(o, h)) || (noAim && aimed && h.uid !== held.uid);
}

/** Who plays his loudest card back as the turn ends, by name (signs.tsx `TypedKey`). */
const playsBack = (o: Observation, foe: number): string => cageOf(o as BeastObs)?.things.find((x) => x.uid === foe)?.name ?? "It";

/** A hand card that cannot be played: faded, with why behind its hover. */
function DeadCard(props: { readonly name: string; readonly card: Pick<HandCard, "type" | "why">; readonly g: Game; readonly raise: Raised | null; readonly children: ReactNode }) {
  const dead = deadLine(props.card, props.g);
  // Its more opens the wiki on the engine's own reason (the YARD kit's design 2.3: a refused action's Why), where the line has none.
  const tip = useSaid({ title: props.name, line: raiseLine(dead.line, props.raise), ...(asksWhy(dead) ? { more: { label: "Why?", go: () => openWhy(whyReason(props.card), `Play ${props.name}`) } } : {}) });
  // With its hover open the words stand there already, and the press only has his No (seen on film, 2026-12-23: twice).
  const at = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const card = at.current;
    const once = (e: Event) => void (tips.get()?.from === card && e.preventDefault());
    card?.addEventListener(REFUSES, once);
    return () => card?.removeEventListener(REFUSES, once);
  }, []);
  return (
    <span {...tip} ref={at} {...whyNot(dead.line)} data-unplayable={dead.never ? "never" : "now"} style={{ display: "block", width: "100%", height: "100%", ...DEAD_FADE }}>
      {props.children}
    </span>
  );
}

/**
 * The cage's view the page draws: the page's observation's, and once the replay has told a burst, the newest
 * observation's, after the burst emptied the cage. Regression (T7 r10 p1, looker-screen 6, 2026-12-15): after a burst
 * the cage's plate kept "6 / 8, 2 bars short" over an empty cage for up to 1.5 s, until the replay settled.
 */
export function cageNow(m: Pick<Model, "obs" | "shown" | "view" | "told">): CageTurn["cage"] | null {
  const cage = stillIn(cageSoFar(m), m);
  // He is in there from the moment that is told till he is told to come out, whatever else of it is the newest (2026-12-24).
  const hides = m.told?.hides ?? cageOf(pageObs(m))?.heHides === true;
  if (cage === null || hides === (cage.heHides === true)) return cage;
  const { heHides: _, ...rest } = cage;
  return hides ? { ...rest, heHides: true } : rest;
}

function cageSoFar(m: Pick<Model, "obs" | "shown" | "view" | "told">): CageTurn["cage"] | null {
  const page = cageOf(pageObs(m));
  const newest = cageOf(m.obs);
  // After a burst, and once the picture has changed over, the newest view holds all of it, and nothing told goes on top. Regressions (2026-12-25): as a fight opened, the bars that
  // Complete Multitool puts up were there from the first and counted once more as they were told; and SCP-3125's second fight opened with what the first had left on top of its own.
  if (m.told?.burst === true || page === newest) return newest ?? page;
  const taken = m.told?.shut;
  // What went up before the door shut is there for its cell to take.
  const stood = page === null || m.told == null ? page : countedSoFar(page, m.told, newest);
  const cage = stood === null || taken === undefined ? stood : atDoor(m) ? { ...shutOn(stood, taken), bars: stood.bars, ...(stood.counted === undefined ? {} : { counted: stood.counted }), pays: stood.pays, ...(stood.offer === undefined ? {} : { offer: stood.offer }) } : shutOn(stood, taken);
  // Who has come in this step has its line from the moment it stands there.
  const came = cameIn(m).flatMap((e) => lineOf(newest, e.uid as unknown as number) ?? []);
  const brood = m.told?.laid !== undefined || m.told?.hatched !== undefined;
  if (cage === null || (came.length === 0 && !brood)) return cage;
  return { ...cage, things: [...(brood ? cage.things.map((x) => broodLine(m.told, x, lineOf(newest, x.uid))) : cage.things), ...came] };
}

/**
 * The cage's counts as far as the replay has told: its bars and its Hype as they went up and down, and its push as each
 * runs in or gets out. Regression (seen in the Site Director's room, 2026-12-23): the counts stood still until the replay was
 * over, so new bars were heard at 0.7 s and counted at 2 s. The bars SCP-2317 broke fell two seconds after its push (2026-12-24).
 */
function countedSoFar(c: CageTurn["cage"], told: CageTold, newest: CageTurn["cage"] | null): CageTurn["cage"] {
  const pushes = (uid: number): number => (newest?.things.find((x) => x.uid === uid) ?? c.things.find((x) => x.uid === uid))?.push ?? 0;
  const inside = (uid: number): boolean => c.things.some((x) => x.uid === uid && x.inCage);
  const came = told.shut !== undefined ? [] : told.ran.filter((uid) => !inside(uid));
  const went = told.shut !== undefined ? [] : (told.out ?? []).filter(inside);
  // SCP-2317 pushes harder with each chain that is told off it.
  const it = chainedIn(c), chains = it === null || !it.inCage ? 0 : pushWith(it, Math.min(it.foe.chains.of, it.foe.chains.off + (told.loosened ?? 0)), chainedIn(newest)) - it.push;
  if (came.length + went.length + chains === 0 && (told.bars ?? 0) === 0 && (told.hype ?? 0) === 0) return c;
  const sum = (uids: readonly number[]): number => uids.reduce((n, uid) => n + pushes(uid), 0);
  const bars = Math.max(0, c.bars + (told.bars ?? 0));
  // For SCP-4975 no bar counts that went up today, and the newest view says it of the first. Regression (a reader, 2026-12-25): six new bars were counted as they went up, and none of them as the step ended.
  const old = c.counted ?? newest?.counted;
  const counted = old === undefined ? undefined : { ...old, bars: Math.min(old.bars, bars), inside: old.inside || (came.length > 0 && newest?.counted?.inside === true) };
  const push = Math.max(0, c.push + sum(came) - sum(went) + chains);
  return {
    ...c, bars, push, ...(counted === undefined ? {} : { counted }),
    door: { ...c.door, short: push === 0 ? 0 : Math.max(0, push - barsDrawn({ ...c, bars, ...(counted === undefined ? {} : { counted }) })) },
    ...(c.hype === null ? {} : { hype: Math.max(0, c.hype + (told.hype ?? 0)) }),
  };
}

/**
 * He is on his way to the door: it is told, and nothing is shut in yet, so the cage's tag still says what it stands at, and its bars stand until its cell has them.
 * Regression (2026-12-22): the price went off the tag as he set out, and what the cage paid was nowhere for half a second.
 */
const atDoor = (m: Pick<Model, "obs" | "shown" | "view" | "told">): boolean => m.told?.shut !== undefined && justShut(m) === null && !letOutAgain(m);
/** The cell this step shut has been opened again in it (SCP-8647), and it was the only one. Regression (filmed, 2026-12-25): the cage stood there with all of its bars up again, and a second lock on it, until the next turn. */
function letOutAgain(m: Pick<Model, "obs" | "shown" | "view">): boolean {
  const enc = encounterOf(pageObs(m)), v = m.view?.encounter ?? null;
  return enc !== null && v !== null && enc.enemies.some((e) => !v.enemies.some((x) => x.uid === e.uid));
}

/**
 * The cage after a door the replay has told (`CageTold.shut`): it shut on everything in the cage, whose cell took
 * `taken` bars, so nothing is in it, nothing pushes and nothing is short. Regression (G2 r2 p0, the first-timer 1,
 * 2026-12-17): through the door's beat the plate kept its bars, its push and its short chip over a cage the door had shut.
 */
function shutOn(c: CageTurn["cage"], taken: number): CageTurn["cage"] {
  const { at: heads, rungs, shut } = c.pays;
  // A cage with nobody in it but those a card of his let in pays nothing, and its cell says so (FREE PIZZA!, 2026-12-24).
  const unpaid = heads === 0 && c.things.some((x) => x.inCage && x.letIn === true), free = c.things.filter((x) => !x.inCage && x.letIn === true).length;
  const price = unpaid ? { least: 0, most: 0 } : rungs[heads - 1];
  // What it stood at is what its cell pays, and the cards it would have given are the cell's (2026-12-22): they show as the
  // things in it go down, not as the next turn is dealt.
  const pays = price === undefined ? c.pays : { at: 0, rungs: rungs.every((p) => p.least === p.most) ? rungs.slice(0, rungs.length - heads) : [], shut: price.least === price.most ? [...shut, price.least] : shut, ...(free === 0 ? {} : { free }) };
  const offer = c.offer?.on === "cage" && price !== undefined ? { ...c.offer, on: shut.length } : c.offer;
  const none = { heads: 0, short: 0, press: "none", hold: null, holdOff: null, takes: 0 } as const;
  // Nothing is in it that lets only some of the bars count.
  const { counted: _counted, ...rest } = c;
  return { ...rest, pays, ...(offer === undefined ? {} : { offer }), bars: Math.max(0, c.bars - taken), push: 0, door: none, things: c.things.map((x) => (x.inCage ? { ...x, inCage: false } : x)) };
}

/** What a door has shut in the step that is playing: how many, and the prices up to the one their cell pays. Null for none. */
function justShut(m: Pick<Model, "obs" | "shown" | "view">): { readonly heads: number; readonly prices: readonly number[] } | null {
  const o = pageObs(m);
  const heads = cagedOf(m).length - (encounterOf(o)?.caged?.length ?? 0);
  if (heads <= 0) return null;
  const { at, rungs } = cageOf(o)?.pays ?? { at: 0, rungs: [] };
  const pays = rungs[at - 1];
  return { heads, prices: pays !== undefined && pays.least === pays.most ? rungs.slice(0, at).map((p) => p.least) : [] };
}

/** Goes to a thing the card held can go to: the one `step` along from the one the keys are on, from the left. */
function goToPlace(step: -1 | 0 | 1): void {
  const all = [...document.querySelectorAll<HTMLElement>("button[data-figure-tip]")].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  const now = all.indexOf(document.activeElement as HTMLElement);
  const next = all[now < 0 ? 0 : (now + step + all.length) % all.length];
  if (next !== undefined) focusQuietly(next);
}

/** The number that picks a card, on its top edge while the player plays by the keys (as the shell's hand has it). */
function KeyOf(props: { readonly n: string; readonly at: number }) {
  return (
    <span data-hand-key={props.n} aria-hidden="true" className="display" style={{ position: "absolute", left: props.at - 11, top: -13, width: 22, height: 22, display: "grid", placeItems: "center", borderRadius: 11, background: "var(--ink)", color: "var(--paper)", border: "1.5px solid var(--paper)", fontSize: READ, lineHeight: 1, pointerEvents: "none" }}>
      {props.n}
    </span>
  );
}

/** A card picked up whose one play aims at no thing: a click anywhere in the room above the hand plays it. */
export type FreePlay = { readonly key: ActionKey; readonly name: string };

/**
 * What a pointer's click on a hand card does before its control takes it: "aim" picks it up (drawn picked, its forecast
 * on the lines and the cage, the things it can go to outlined, or the whole room lit for a card that goes to none),
 * "drop" puts a card held back in the hand, and "pass" leaves the click to its control. A key's click (Enter on the
 * focused card) goes to its control at once: a card with one play is played, a card with a choice of things is picked up.
 *
 * 2026-12-12, the owner, of every game (BRIEF 5.99): "If I pick a card I should be able to drop it back in my hand unless
 * I've moved it into the play area (because sometimes I will click on a card and I don't actually want to play it)."
 * No click or tap on a card in the hand ever plays it, however many plays it has: a card is played where it goes, by a
 * click there or a full drag. Regressions: (T7 r10 p1, 2026-12-15) a card with one play took no click at all; (until
 * 2026-12-22) a second click on it played it, so a double click spent a card.
 */
export function cardClick(c: { readonly keyboard: boolean; readonly choosing: boolean; readonly plays: readonly { readonly target: number | null }[]; readonly picked: boolean }): "aim" | "drop" | "pass" {
  // LN503 (the owner's rule, 2026-12-19): "A card that takes a foe is played by the gesture a person tries, and the
  // screen shows where it can go while it is held." A pointer's click picks up any card it can play.
  if (c.keyboard || c.choosing || c.plays.length === 0) return "pass";
  return c.picked ? "drop" : "aim";
}

// ---- the stage's hovers ------------------------------------------------------------------------------------------------------

/**
 * What a thing's figure says of itself on hover: what it asks of him, and what no sign beside it says. Until 2026-12-23
 * it said where its Fright stood too, which its bar says.
 */
export function figureLine(stand: ThingStand, x: CageThing | null, name = x?.name ?? ""): string {
  return asWho(name, `${standLine(stand, x)}${x?.letIn === true ? ` ${UNPAID_ONE}` : ""}`.trim());
}

/** What the dark figure of a thing still to come says, and the hit its sign shows: null for one that waits for the room to be shut in (mechanics/cage/words.ts `CageView.coming`). */
export function comingLine(cage: Pick<CageView, "coming" | "later"> | null, next: { readonly enemy: string; readonly name: string }): { readonly line: string; readonly hit: number | null } {
  const told = cage?.coming?.find((c) => c.enemy === next.enemy);
  // Regression (2026-12-25): on turn one the page said of whoever stands at the door on Hard that it waits for the room to be shut in, and on turn three it came.
  const later = cage?.later?.find((c) => c.enemy === next.enemy);
  if (told === undefined && later !== undefined) return { line: asWho(next.name, `Not in the fight yet. It comes in as turn ${later.turn} starts, or once everything here is shut in.`), hit: null };
  if (told === undefined) return { line: figureLine("coming", null, next.name), hit: null };
  const hits = told.hit > 0 ? ` It hits for ${told.hit} as that turn ends.` : "";
  return { line: asWho(next.name, `Not in the fight yet. It comes in as your next turn starts, or once everything here is shut in.${hits}`), hit: told.hit > 0 ? told.hit : null };
}

function standLine(stand: ThingStand, x: CageThing | null): string {
  if (stand === "coming") return "Not in the fight yet. It comes in when everything here is shut in.";
  if (stand === "shut") return "Caught. It's shut in a cell for the rest of the fight.";
  // What it asks of him comes first (mechanics/cage/foes; 2026-12-22).
  if (stand === "cage") return `${asksOf(x)}Almost no card can aim at it in the cage.`;
  // Its Fright is its bar's to say (cage.tsx `frightLine`), and that it's in the cage its sign's (table.tsx `CAUGHT_TIP`).
  return `${asksOf(x)}${x === null ? "" : keptOut(x)}`.trim();
}

/**
 * A hover over a figure on the stage, naming it (the stage draws no words): its box, under its intent and its line. It
 * holds no control unless a card picked up can be aimed at it: then a click there plays it, as a click on a thing does in
 * the reference (round 1's first-timer, 2026-12-11: a click on the moth showed its tooltip and played nothing). Pointed
 * at, it is the thing pointed at (`onOver`): a card held shows what it would do aimed there.
 */
/** A card of his deck by its name, wherever it is. */
export const cardNamed = (o: BeastObs, uid: number): string => {
  const c = o.run.deck.find((x) => (x.uid as unknown as number) === uid);
  return (c === undefined ? undefined : game.content.cards[c.card as never] as { readonly name: string } | undefined)?.name ?? "your card";
};

/** A figure's wiki page as FigureTip takes it: none where the wiki holds no page for the thing (wiki.tsx `foePage`). */
const pageOf = (enemy: string): { readonly thing?: string } => {
  const page = foePage(enemy);
  return page === null ? {} : { thing: page };
};

/** A card of the hand while it waits for a pick. Clear the Shelves' says what its name uses up, for the words lie over the numbers on it. */
function PickCard(props: { readonly actionKey: ActionKey | null; readonly all: ByName | undefined; readonly name: string; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip(props.all === undefined ? { title: "", line: "" } : allGoneTip(props.all, props.name));
  return (
    <ActionButton actionKey={props.actionKey} tip={props.all === undefined ? undefined : tip} style={props.style} attrs={props.attrs}>
      {props.children}
    </ActionButton>
  );
}

/**
 * On what a card held is over: its words stand over its head or at the stage's edge, clear of every plate, sign and END
 * TURN, or wait until the card is let go (the shell's Tip.tsx `placeOver`); what he weighs then is the forecast.
 */
export const OVER_IT_ATTRS = { [TIP_OVER]: "" } as const;

export function FigureTip(props: { readonly box: Rect; /** A card is held (`OVER_IT_ATTRS`). */ readonly held?: boolean; readonly id: string; readonly title: string; readonly line: string; readonly actionKey?: ActionKey | null; readonly onOver?: (over: boolean) => void; readonly thing?: string; /** A card is picked that can't go to it. */ readonly wrong?: boolean; /** It stands in the open cage, and is read there: over the cage's own box, where no card is held. */ readonly caged?: boolean }) {
  const arrived = useArrived(props.id);
  const words = useSaid({ title: props.title, line: props.line }, { focusable: false });
  const over = props.onOver;
  const tip: typeof words =
    over === undefined
      ? words
      : {
          ...words,
          onPointerEnter: (e) => {
            words.onPointerEnter(e);
            over(true);
          },
          onPointerLeave: (e) => {
            words.onPointerLeave(e);
            over(false);
          },
          // The keys go to it too, and the page shows the card held played on it.
          onFocus: (e) => {
            words.onFocus(e);
            over(true);
          },
          onBlur: (e) => {
            words.onBlur(e);
            over(false);
          },
        };
  const box = { ...at(props.box), ...arrivedStyle(arrived), ...(props.caged === true ? { zIndex: 2 } : {}) } as const;
  const held = props.held === true ? OVER_IT_ATTRS : {};
  if (props.actionKey !== undefined && props.actionKey !== null)
    return (
      <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-figure-tip": props.id, [ATTR.points]: props.id, ...held, ...(props.thing === undefined ? {} : { "data-thing": props.thing }) }} style={{ ...box, padding: 0, minHeight: 0, minWidth: 0, background: "transparent", border: "none", zIndex: 2 }}>
        <span />
      </ActionButton>
    );
  return <div {...tip} data-figure-tip={props.id} {...{ [ATTR.points]: props.id }} {...held} {...(props.thing === undefined ? {} : { "data-thing": props.thing })} aria-hidden="true" style={props.wrong === true ? { ...box, cursor: "not-allowed" } : box} />;
}

/** How long whoever waited at the side door takes to its place, as the stage walks it there (ms at Normal speed). */
const STEPS_IN_MS = 350;

/** What one says whom the card held would let in: as asked, 2026-12-24, pointed at, the place says why it is lit. */
export const expectedSays = (x: Arrival): { readonly title: string; readonly line: string } => ({ title: x.name, line: asWho(x.name, "It comes into the room with this card. It brings no prize money, and hits you from your next turn on.") });

/**
 * One whom the card held would let into the room (FREE PIZZA!): as asked, 2026-12-24, a dashed ring round its dark figure
 * where it will stand and its plate, with what breaks it and its push; whole while the card is over the room.
 */
function Expected(props: { readonly x: Arrival; readonly body: Rect; readonly plate: Rect; readonly over: boolean; readonly turn: number }) {
  const { x, body, plate } = props;
  const figure = expectedFigure(x.uid), says = expectedSays(x);
  return (
    <>
      <FigureTip box={body} held id={figure} {...pageOf(x.enemy)} title={says.title} line={says.line} />
      <ThingLine figure={figure} thing={x.x} enemy={null} onBody={[]} turn={props.turn} box={plate} held preview={null} own={null} gives={0} calming={false} pick={null} signs={[]} play={undefined} />
      <AimRing figure={figure} box={ringAround(body, plate)} over={props.over} />
    </>
  );
}

type ComerSigns = { /** Whether it comes in as this turn ends (table.tsx `comesNow`), and whether only the card held has it so. */ readonly now: "comes" | "held" | null; readonly comer: Comer; readonly says: ReturnType<typeof comingLine>; /** Where the signs' foot stands, in the middle. */ readonly over: { readonly x: number; readonly y: number }; readonly size?: number };
const nextTip = (props: Pick<ComerSigns, "comer" | "says" | "now">): TipWords => ({ title: `Next: ${props.comer.name}`, line: props.now === null || props.says.hit !== null ? props.says.line : asWho(props.comer.name, props.now === "held" ? "With this card everything here is shut in as the turn ends, and it comes in." : "Everything here is shut in as this turn ends, and it comes in.") });

/**
 * The sign over a thing still to come, the phone's too: what it hits for next turn, as over a thing that winds up. As it
 * steps in by the side door it goes over with it, and gives way to its move once it stands in its place. That it is still
 * to come is said by the dark it stands in, and by its words: two small people stood here (as asked, 2026-12-23). One that
 * waits for the room to be shut in has a sign for the turn it comes in alone (`now`; 2026-12-27).
 */
export function ComingSigns(props: ComerSigns) {
  const { comer, over } = props;
  const { settings } = useSnap().shell;
  const stands = useArrived(thingFigure(comer.uid));
  const isIn = useArrived(thingFigure(comer.into ?? comer.uid));
  const tip = nextTip(props);
  const size = props.size === undefined ? {} : { size: props.size };
  if (props.says.hit === null)
    return props.now === null || comer.into !== null ? null : (
      <span data-comes-now={props.now} {...(props.now === "held" ? { "data-preview": "" } : {})} style={{ position: "absolute", left: over.x, top: over.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...(props.now === "held" ? { borderRadius: 3, ...IN_THE_AIR } : {}), ...arrivedStyle(stands) }}>
        <Count glyph="call" tone="warn" n={null} {...size} tip={tip} />
      </span>
    );
  const ms = levelOf(settings.motion) === "off" ? 0 : STEPS_IN_MS * speedFactor[settings.speed];
  return (
    <span style={{ position: "absolute", left: over.x, top: over.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...(comer.door ? { transition: `left ${ms}ms ease-in-out, top ${ms}ms ease-in-out` } : {}) }}>
      <span style={{ display: "inline-flex", gap: 2, ...arrivedStyle(comer.into === null ? stands : !isIn) }}>
        <Count glyph="winds" chip n={props.says.hit} {...size} attrs={{ "data-coming-hit": thingFigure(comer.uid) }} tip={tip} />
      </span>
    </span>
  );
}

/** A thing still to come (table.tsx `comersOf`): the hover over its dark figure, and the sign over its head, one tip on both. */
function ComingSpot(props: ComerSigns & { readonly box: Rect; /** Its plate's place, and it as it will stand there (table.tsx `comersStand`). */ readonly plate: Rect | undefined; readonly stands: CageThing | undefined; readonly turn: number; /** A card is held: its words stay off the plate, as off every other. */ readonly held: boolean }) {
  const figure = thingFigure(props.comer.uid);
  const arrived = useArrived(figure);
  const words = useTip(nextTip(props), { focusable: false });
  return (
    <>
      {props.comer.into === null && <div {...words} data-coming={figure} aria-hidden="true" style={{ ...at(props.box), ...arrivedStyle(arrived) }} />}
      {props.comer.into === null && props.plate !== undefined && props.stands !== undefined && <ThingLine figure={figure} waits={props.now !== "comes"} thing={props.stands} enemy={null} onBody={[]} turn={props.turn} box={props.plate} held={props.held} preview={null} own={null} gives={0} calming={false} pick={null} signs={[]} play={undefined} />}
      <ComingSigns {...props} />
    </>
  );
}

/**
 * A thing's plate while a card held can go to it: a control over the whole plate (cage.tsx `ThingLine`'s `play`), so a
 * click there plays the card on it, as a click on its figure does, and pointed at, the plate shows what the card would do
 * there. The figure's own control takes the keyboard's focus; this one takes none. LN503 (the owner's rule, 2026-12-19).
 */
function PlatePlay(props: { readonly figure: FigureId; readonly actionKey: ActionKey; readonly card: string; readonly thing: string; readonly outcome: Pick<TipWords, "title" | "line"> | null; /** What the things' rules do at this play (cage.tsx `aimSays`). */ readonly also: string; readonly onOver: (over: boolean) => void }) {
  const result = props.outcome;
  const play = `Click to play ${props.card} on ${props.thing}.`;
  const words = useSaid({ title: result?.title ?? `Play ${props.card}`, line: [result?.line ?? "", props.also, play].filter((x) => x !== "").join(" ") }, { anchor: () => document.querySelector<HTMLElement>(`[data-figure-tip="${props.figure}"]`) });
  const tip: typeof words = {
    ...words,
    onPointerEnter: (e) => {
      words.onPointerEnter(e);
      props.onOver(true);
    },
    onPointerLeave: (e) => {
      words.onPointerLeave(e);
      props.onOver(false);
    },
  };
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-plate-play": props.figure, tabIndex: "-1" }} style={{ position: "absolute", inset: 0, padding: 0, minHeight: 0, minWidth: 0, background: "transparent", border: "none", zIndex: 1 }}>
      <span />
    </ActionButton>
  );
}

/** How far a ring stands out from the thing and the plate it goes round. */
const RING_OUT = 6;

/**
 * The ring round a thing a card held or dragged can go to, its figure and its plate in one, in his chalk: dashed; whole
 * where the card would get it into the cage (`runs`), before the card is over it (as asked, 2026-12-24); and whole and lit
 * while a click or a card let go there would be played on it (right, wrong and no target look different,
 * asked 2026-12-23). A picture, never a control. LN503 (the owner's rule, 2026-12-19): the screen shows where a card can
 * go while it is held.
 */
export function AimRing(props: { readonly figure: FigureId | "cage" | "played"; readonly box: Rect; readonly over: boolean; readonly runs?: boolean }) {
  return <div data-aim-at={props.figure} data-aim-over={props.over ? "true" : undefined} data-aim-runs={props.runs === true ? "" : undefined} aria-hidden="true" style={{ ...at(props.box), boxSizing: "border-box", borderRadius: "var(--radius)", border: props.over || props.runs === true ? "var(--stroke-heavy) solid var(--focus)" : "var(--stroke) dashed var(--focus)", pointerEvents: "none", zIndex: "var(--z-live)", transition: "background-color 90ms ease-out, box-shadow 90ms ease-out", ...(props.over ? { background: "color-mix(in srgb, var(--focus) 7%, transparent)", boxShadow: "0 0 26px 4px color-mix(in srgb, var(--focus) 60%, transparent), inset 0 0 40px color-mix(in srgb, var(--focus) 30%, transparent)" } : {}) }} />;
}

/**
 * Where a card that aims at no thing does what it does, each lit while it is held as a thing is for a scare (asked for so,
 * 2026-12-23: "as strongly as a foe is lit"): the cage and the loose things as the card itself says (mechanics/cage/lights.ts),
 * of those each it touches; the cards of this turn that come back to him; him for the Block or the health it gives him
 * beside that, and for all else but whoever comes in by it. `inside`: who is lit in the cage, by what the door then does (`Lights.door`): all who wait
 * in it, the one whose push counts, all the burst frightens, or each it shuts in (as asked, 2026-12-24).
 */
export function goesOn(lights: Pick<Lights, "cage" | "caged" | "loose" | "heard" | "played" | "door" | "swaps"> & Partial<Pick<Lights, "floor">>, pv: PlayPreview | null, cage: Pick<CageView, "things"> | null, now: { readonly block: number; readonly hp: number }): { readonly cage: boolean; readonly him: boolean; readonly things: readonly number[]; readonly inside: readonly number[]; readonly cards: boolean } {
  const byDoor = (x: CageView["things"][number]): boolean => {
    const then = pv?.things[String(x.uid)];
    return lights.door === "waits" ? x.inCage : lights.door === "fits" ? pv?.shutsIn.includes(x.uid) === true : lights.door === "counts" ? (x.inCage || x.leans === true) && then !== undefined && then.idle !== true : then?.burst === true;
  };
  const lit = pv === null || cage === null ? [] : cage.things.filter((x) => (lights.loose && !x.inCage && touched(x, pv.things[String(x.uid)])) || (lights.door !== null && byDoor(x)));
  const things = lit.filter((x) => !x.inCage).map((x) => x.uid), inside = lit.filter((x) => x.inCage).map((x) => x.uid);
  const caged = cage?.things.filter((x) => x.inCage) ?? [];
  // One that swaps two goes to a thing, but for with nobody in there: then it is the cage's, for he goes in (2026-12-24).
  const onCage = cage !== null && (lights.cage || lights.swaps || (lights.caged && caged.length > 0) || (lights.heard && caged.some((x) => touched(x, pv?.things[String(x.uid)]))));
  const gives = pv !== null && (pv.block > now.block || pv.hp > now.hp);
  const cards = lights.played && pv?.comesBack !== undefined;
  // The places of those who come in are lit by themselves (`Expected`).
  const floor = lights.floor === true && pv?.arrives !== undefined;
  return { cage: onCage, him: gives || (!onCage && !cards && !floor && things.length === 0), things, inside, cards };
}
const touched = (x: CageView["things"][number], then: ThingAfter | undefined): boolean => then !== undefined && (then.inCage !== x.inCage || then.fright !== x.fright || (then.pulls ?? 0) !== (x.pulls ?? 0) || then.move !== undefined || Object.entries(then.marks ?? {}).some(([id, n]) => (x.marks.find((m) => m.id === id)?.n ?? 0) !== n));

/**
 * The room above the hand while a card that aims at no thing is held or dragged: a click anywhere in it plays the card
 * held (`roomClick`), and a drag let go in it plays the card dragged. Lit in his chalk to its edges for a card that is for
 * all of it (`whole`). Its edge alone for one that goes to the one thing there (`takes`): the thing stands clear in it.
 * Never a control of its own: he and the cage carry the play for a key.
 */
export function RoomLit(props: { readonly rect: Rect; readonly over: boolean; readonly whole: boolean; readonly takes?: boolean; readonly onClick?: () => void }) {
  if (!props.whole) return <div data-room-lit={String(props.over)} aria-hidden="true" onClick={props.onClick} style={at(props.rect)} />;
  return <div data-room-lit={String(props.over)} aria-hidden="true" onClick={props.onClick} style={{ ...at(props.rect), boxSizing: "border-box", border: `var(--stroke) ${props.over ? "solid" : "dashed"} var(--focus)`, borderRadius: "var(--radius)", ...(props.takes === true ? { boxShadow: props.over ? "inset 0 0 36px color-mix(in srgb, var(--focus) 45%, transparent)" : undefined } : { background: `color-mix(in srgb, var(--focus) ${props.over ? 14 : 7}%, transparent)`, boxShadow: `inset 0 0 ${props.over ? 120 : 90}px color-mix(in srgb, var(--focus) ${props.over ? 70 : 55}%, transparent)` }) }} />;
}

/** Whether a press lands on a card itself, which has its own handler, and not on a mark drawn over it. */
const ownPress = (target: EventTarget | null): boolean => (target as Partial<Element> | null)?.closest?.("[data-card-uid]") != null;

/** The card drawn in a hand slot `el`, or `el` where it is the card. */
const cardOf = (el: Element): Element => (el.hasAttribute?.("data-card-uid") ? el : (el.querySelector?.("[data-card-uid]") ?? el));

/** Whether a click in the room plays the card held: every click there but one a control of its own takes. */
export const roomClick = (target: EventTarget | null): boolean => (target as Partial<Element> | null)?.closest?.("button") == null;

/** The smallest box round both, standing `out` px out from them. */
export const ringAround = (a: Rect, b: Rect, out = RING_OUT): Rect => {
  const x = Math.min(a.x, b.x) - out;
  const y = Math.min(a.y, b.y) - out;
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) + out - x, h: Math.max(a.y + a.h, b.y + b.h) + out - y };
};

/** A figure's box on the stage for the pointer, from its stand: as tall as it stands, as wide as it reaches. */
export const figureBox = (s: Stand, enemy: string, g: Game = game): Rect => {
  const w = figureWidth(s.height, enemy, g);
  // One that hops is under his pointer in the air too.
  const h = s.height * (1 + (enemy === "" ? 0 : (sizeOf(enemy, g).air ?? 0)));
  return { x: s.feet.x - w / 2, y: s.feet.y - h, w, h };
};

/** The ring round one in the cage goes round it alone: its plate may stand at the row's far end, with others and their cells between (seen in a browser, 2026-12-24). */
export const ringInside = (s: Stand, enemy: string, g: Game = game): Rect => ringAround(figureBox(s, enemy, g), figureBox(s, enemy, g), 3);

/**
 * A shut cell over a shut thing (skin/cage.ts `cell`), at its figure's box with a margin round it: on every stage the
 * thing is set down there as its own figure with no cage of its own. Regression (the lookers, 2026-12-11 and 2026-12-15):
 * without one it stood in the room like a fighter, or lay there like the fallen staff.
 */
export function CellOver(props: { readonly stands: readonly Stand[]; readonly enemies: readonly string[]; readonly g: Game }) {
  const b = cellBox(props);
  return <DrawnBox svg={look.cell({ w: b.w, h: b.h })} w={b.w} h={b.h} attrs={{ "data-cell-drawn": props.stands[0]!.id, "data-cell-heads": String(props.stands.length) }} style={{ position: "absolute", left: b.x, top: b.y, zIndex: 1 }} />;
}

/** The box of a shut cell by its place among the fight's (`cellGroups`), or null for one not drawn. */
export function cellBoxOf(props: { readonly m: Model; readonly l: Pick<FightLayout, "cells" | "things" | "stands">; readonly enemyOf: (uid: number) => string; readonly g: Game }, i: number): Rect | null {
  const group = cellGroups(props.m)[i];
  const cell = props.l.cells.find((c) => group?.some((uid) => c.includes(thingFigure(uid))));
  if (cell === undefined) return null;
  return cellBox({ stands: cell.map((f) => props.l.stands.get(f)!), enemies: cell.map((f) => props.enemyOf(props.l.things.find((t) => t.figure === f)?.uid ?? -1)), g: props.g });
}

/**
 * What the last room's lines are laid by, on either form: under the strip at the picture's top, and off the numbers and the
 * signs that stand on the stage: the shut cells with their prices, the cage, his plate and what stands by it, the plates, the field's sign in the last fight (last-signs.tsx).
 */
export function scriptRoom(props: { readonly m: Model; readonly l: FightLayout; readonly things: ScriptRoom["things"]; readonly enemyOf: (uid: number) => string; readonly g: Game; /** Where his dares stand, if he has any. */ readonly dares: Rect | null }): ScriptRoom {
  const { l, things } = props, { window: w, stage } = l;
  const counts = [...cellGroups(props.m).flatMap((_, i) => cellBoxOf(props, i) ?? []), l.cage, l.counts, ...(props.dares === null ? [] : [props.dares]), l.heroPlate, ...l.lines.values(), ...((at) => (at === null ? [] : [at.field]))(lastSignsAt(l, "phone" in l ? 0.7 : 1))];
  if (!("phone" in l)) return { l, things, counts, room: { ...w, y: w.y + HEAD, h: w.h - HEAD } };
  const { caption, intents } = (l as PhoneFightLayout).phone;
  return { l, things, phone: true, counts: [...counts, ...intents.values()], room: { x: 0, y: caption.y, w: stage.x + stage.w, h: stage.y + stage.h - caption.y } };
}

const motionOff = (m: Model): boolean => levelOf(m.shell.settings.motion) === "off";

/**
 * The box each of the shut `cells` sets out from: the open cage as it was drawn before the door shut, with them in it, and
 * not as it is laid out by now, with nobody. Regression (filmed, 2026-12-24): the door shut on O5's guard, and the cage
 * round him was half as tall in one frame.
 */
function useSetsOut(cells: readonly FigureId[], cage: Rect): (cell: FigureId) => Rect {
  const from = useRef(new Map<FigureId, Rect>()), was = useRef(cage);
  useLayoutEffect(() => {
    for (const c of cells) if (!from.current.has(c)) from.current.set(c, was.current);
    was.current = cage;
  });
  return (cell) => setsOutFrom(from.current.get(cell) ?? was.current, cage);
}
/** The cage as it stood, unless the page has been laid out anew since: on the same floor and as wide, only taller or lower. */
const setsOutFrom = (stood: Rect, cage: Rect): Rect => (stood.x === cage.x && stood.w === cage.w && Math.abs(stood.y + stood.h - cage.y - cage.h) < 2 ? stood : cage);

/**
 * The fight's shut cells: each drawn round what stands in it, and what it pays (`cage`, null before the
 * hand is dealt). `door`: where the one just shut is on its way (door.tsx), which carries its cards with it. `tally`: the
 * counting of what the last of them pays, as it shuts.
 */
export function ShutCells(props: { readonly m: Model; readonly l: Pick<FightLayout, "cells" | "things" | "stands" | "cage" | "stage" | "stood">; readonly enemyOf: (uid: number) => string; readonly g: Game; readonly cage: CageTurn["cage"] | null; readonly preview: PlayPreview | null; readonly door: Door; readonly onDoor: (door: Door) => void; readonly onHeard: (what: "goes" | "sits") => void; readonly tally: Tally | null; /** What burns a cell open as the turn ends (signs.tsx `endingOf`). */ readonly burns: ReturnType<typeof endingOf> }) {
  const { l, cage, door, burns } = props;
  const sets = useSetsOut(l.cells.map((c) => c[0]!), l.stood ?? l.cage);
  // What stands on a cell that is opened again: the Fire Eater's flame, or the padlock hanging open.
  const opening = (foe: number, at: Rect, faint: boolean): ReactNode => {
    const by = cage?.things.find((x) => x.uid === foe);
    return by?.foe?.ask === "masked" ? <CellFlame key={`burns-${foe}`} cell={at} faint={faint} still={motionOff(props.m)} /> : <CellOpens key={`burns-${foe}`} who={by?.name ?? "somebody"} cell={at} faint={faint} />;
  };
  const groups = cellGroups(props.m);
  const own = ownWayOut(props.m);
  const cells = l.cells.map((cell) => {
    const enemies = cell.map((f) => props.enemyOf(l.things.find((t) => t.figure === f)?.uid ?? -1));
    const inside = { stands: cell.map((f) => l.stands.get(f)!), enemies, g: props.g };
    const b = cellBox(inside);
    const his = own?.loose === true && !own.out && cell.includes(thingFigure(own.uid)) ? hisCell(props.m) : null;
    const i = groups.findIndex((g) => g.some((uid) => cell.includes(thingFigure(uid))));
    const pays = cage?.pays.shut[i];
    // It has stood there since the door shut, in the dark, and does not shake again as it goes.
    const carried = carriedOff(props.m), stood = carried || inForGood(props.m) === "over";
    // Carried off, what it pays has been counted.
    const tally = i === groups.length - 1 && !carried ? props.tally : null;
    if (own?.out === true && cell.includes(thingFigure(own.uid)))
      return <CellLeft key={`cell-${cell[0]}`} comes={props.m.told?.gate} box={b} cage={l.stood ?? l.cage} loose={own.loose} onDoor={props.onDoor} onHeard={props.onHeard} tag={pays !== undefined && <CellPay i={i} pays={pays} at={{ x: b.x + b.w / 2, y: b.y + b.h * 0.05 }} />} />;
    return (
      <CellGoes
        key={`cell-${cell[0]}`}
        figure={cell[0]!}
        home={inside.stands[0]!.feet.x - l.stage.x}
        box={b}
        cage={sets(cell[0]!)}
        onDoor={props.onDoor}
        onHeard={props.onHeard}
        big={tally?.big ?? 0}
        of={tally?.prices.length ?? 1}
        stood={stood}
        rides={i === groups.length - 1 && sprungNow(props.m) === "over" ? <OpenLocks cage={l.stood ?? l.cage} thrown={chainedNow(props.m, turnShown(props.m)?.cage ?? null)?.foe.chains.thrown ?? []} /> : null}
        shut={<DrawnBox svg={look.cell({ w: sets(cell[0]!).w, h: sets(cell[0]!).h })} w={sets(cell[0]!).w} h={sets(cell[0]!).h} />}
        cell={
          his !== null ? (
            <div style={{ ...at(b), zIndex: 1 }}>
              <Slammed size={b} big={0} his={his}>
                {his !== "open" && <DrawnBox svg={look.cell({ w: b.w, h: b.h })} w={b.w} h={b.h} attrs={{ "data-cell-drawn": cell[0]!, "data-cell-heads": "1" }} />}
              </Slammed>
            </div>
          ) : (
            <CellOver {...inside} />
          )
        }
        tag={
          <>
            {cage !== null && burns.map(({ s, faint }) => ("cell" in s.on && s.on.cell === i ? opening(s.foe, b, faint) : null))}
            {pays !== undefined && (tally === null ? <CellPay i={i} pays={pays} then={props.preview?.returns === undefined ? undefined : props.preview.pays.shut[i]} at={{ x: b.x + b.w / 2, y: b.y + b.h * 0.05 }} /> : <CountPay tally={tally} at={{ x: b.x + b.w / 2, y: b.y + b.h * 0.05 }} />)}
            {door !== null && (tally === null || tally.counted >= tally.prices.length) && cage?.offer?.on === i && <OfferFan offer={cage.offer} preview={null} boxOf={() => b} />}
          </>
        }
      />
    );
  });
  // The cell this very turn's end shuts, and that is opened at once: it is the open cage still.
  const next = cage === null || door !== null || (props.m.told?.shut !== undefined && !atDoor(props.m)) ? undefined : burns.find(({ s }) => "cell" in s.on && s.on.cell === groups.length);
  return (
    <>
      {cells}
      {next !== undefined && opening(next.s.foe, l.cage, true)}
    </>
  );
}

/** How far a row of the caged things' intents may reach past the cage's sides, each side. */
const CAGED_INTENTS_OVER = 40;

/**
 * The intents of the things in the cage, in one row over the cage's top in the order they stand in it, so two that
 * huddle never cover each other's chips; a row too wide for the cage goes on above it. Regression (T7 r10 p1,
 * looker-first-timer 8, 2026-12-15): at 1280 by 720 two guards in the cage read "✸13 |x| ✸13 |x|2", the first's cut
 * under the second's hit.
 */
export function CagedIntents(props: { readonly cage: Rect; readonly top: number; readonly rows: readonly { readonly figure: FigureId; readonly intent: Intent | null; readonly style?: CSSProperties }[] }) {
  if (props.rows.length === 0) return null;
  const w = props.cage.w * CAGE_BODY + 2 * CAGED_INTENTS_OVER;
  return (
    <div data-caged-intents="" style={{ position: "absolute", left: props.cage.x - CAGED_INTENTS_OVER, top: props.top, width: w, transform: "translateY(-100%)", display: "flex", flexWrap: "wrap-reverse", justifyContent: "center", alignItems: "flex-end", columnGap: 10, rowGap: 4, zIndex: "var(--z-live)", pointerEvents: "none" }}>
      {props.rows.map((r) => (
        <span key={r.figure} style={{ pointerEvents: "auto" }}>
          <IntentRow figure={r.figure} intent={r.intent} u={1} {...(r.style === undefined ? {} : { style: r.style })} />
        </span>
      ))}
    </div>
  );
}

/** The things in the open cage, each with its place in there across the stage. */
export const insideOf = (l: Pick<FightLayout, "things" | "stands" | "stage">): readonly Inside[] => l.things.flatMap((t) => (t.stand === "cage" && l.stands.has(t.figure) ? [{ figure: t.figure, x: l.stands.get(t.figure)!.feet.x - l.stage.x }] : []));

/**
 * Whoever goes out over the stage to strike him, drawn once more over the cage and the cells (skin/front.ts): those are
 * laid over the stage's picture, so everybody passed behind the bars, the cage's and the cells' (2026-12-23). And over
 * what hangs on them, the price tag and the door cards, which lay on whoever stood there (as asked, 2026-12-24);
 * `lamps`: how the Grey Man has the lights (table.tsx `overCage`).
 */
export function InFront(props: { readonly stage: Rect; readonly lamps?: HisLamps | null }) {
  return <canvas ref={inFront} data-in-front="" aria-hidden="true" style={{ ...at(props.stage), zIndex: overCage(props.lamps ?? null).striker, pointerEvents: "none" }} />;
}

/**
 * The open cage (2.4; packet 9: a steel base and top, four thick bars, his pink tag), drawn over what stands in it. While
 * a card with one play and no thing to aim at is picked up (`play`), a click on the cage plays it. `under`: a cell just
 * shut still stands in its place (door.tsx).
 */
function OpenCage(props: { /** What stands in it for good, or that he does, said in the cage's own words' place. */ readonly stays: TipWords | null; readonly over: boolean; readonly onRolls: (what: "goes" | "sits") => void; /** The door that has shut on it wins the fight. */ readonly wins: boolean; readonly his: HisCell | null; readonly rect: Rect; readonly inside: readonly Inside[]; readonly onLands: () => void; readonly onStands: () => void; readonly heads: number; readonly play: FreePlay | null; readonly shut: boolean; readonly under: boolean; readonly tight: boolean; readonly burst: boolean; readonly tally: Tally | null; readonly up: number; readonly old: number; readonly wall: number; readonly more: number; readonly on: Stood | null; readonly onRod: (step: number) => void }) {
  const bars = <CageBars size={{ w: props.rect.w, h: props.rect.h }} x={props.rect.x} over={props.over} onRolls={props.onRolls} under={props.under} onStands={props.onStands} inside={props.inside} onLands={props.onLands} tight={props.tight} burst={props.burst} up={props.up} old={props.old} wall={props.wall} more={props.more} on={props.on} onRod={props.onRod} />;
  const tip = useSaid(props.shut && props.wins ? { title: "The door shuts", line: "The door shuts on the last of them, and the fight is won." } : props.play === null ? props.stays ?? { title: "The cage", line: "A thing runs in the moment it breaks, and almost no card can be aimed at it in here. When you end the turn, the door shuts on everything in it if the bars hold." } : { title: `Play ${props.play.name}`, line: "Click to play it." }, { focusable: false });
  // The door that wins the fight, shut on what stands in the cage: the same cage with its gate to (skin/cage.ts `cell`).
  if (props.shut)
    return (
      <div {...tip} data-open-cage={String(props.heads)} data-cage-shut="" aria-hidden="true" style={{ ...at(props.rect), zIndex: 1 }}>
        <Slammed size={props.rect} big={props.tally?.big ?? 0} his={props.his}>
          {props.his !== "open" && <DrawnBox svg={look.cell({ w: props.rect.w, h: props.rect.h })} w={props.rect.w} h={props.rect.h} />}
        </Slammed>
        {props.tally !== null && <CountPay tally={props.tally} at={{ x: props.rect.w / 2, y: props.rect.h * 0.05 }} />}
      </div>
    );
  if (props.play !== null)
    return (
      <ActionButton actionKey={props.play.key} tip={tip} attrs={{ ...thingAttr("t:cage"), "data-open-cage": String(props.heads), ...OVER_IT_ATTRS }} style={{ ...at(props.rect), zIndex: 1, padding: 0, minHeight: 0, minWidth: 0, background: "transparent", border: "none" }}>
        {bars}
      </ActionButton>
    );
  return (
    <div {...tip} {...thingAttr("t:cage")} data-open-cage={String(props.heads)} aria-hidden="true" style={{ ...at(props.rect), zIndex: 1, ...(props.under ? { opacity: 0 } : {}) }}>
      {bars}
    </div>
  );
}

// ---- the hand's places -----------------------------------------------------------------------------------------------------

/** Where each card of the hand stands this turn: its slot by uid, for the turn it was laid out in. */
export type Places = { readonly turn: string; readonly at: ReadonlyMap<number, number> };

/**
 * The turn a hand's places are kept for (`keepPlaces`): the fight's room and turn in the shell's session, so a run, a
 * save or a frame opened on the page lays its hand afresh, though it opens on the same room and turn. An undo keeps the
 * session. Regression (LN400, G2 r1, 2026-12-17): the frames runner opens each frame on the same page, and the frame
 * `pick-hundred`, a hand of three in the moths' room on turn 1, kept the slots an earlier frame of that room and turn
 * had laid for seven, so at 1024 and 1280 it was drawn as a fan, A Hundred Days picked under its own peek.
 */
export const placesKey = (session: number, room: string, turn: number): string => `${session}:${room}:${turn}`;

/** The first place of a hand of one card (`turnOver`): with the one beside it, the middle two of four. */
const ONE_AT = 1;

/** The hand the turn's is being dealt to: the newest observation's, while it is on the turn shown, or the fight still opens (its turn 0); else none. */
export function dealtTo(newest: Pick<Observation, "screen"> | null, turn: number): readonly HandCard[] {
  const e = encounterOf(newest as BeastObs | null);
  return e !== null && (e.turn === turn || turn === 0) ? e.hand : [];
}

/** Each hand card's slot (mechanics/cage/row.ts `slotsOf`), kept through the turn; a new turn lays the hand out afresh. */
export const keepPlaces = (prev: Places | null, turn: string, hand: readonly number[]): Places => ({ turn, at: slotsOf(prev !== null && prev.turn === turn ? prev.at : new Map(), hand) });

/**
 * Who stands where in the row: the hand in the order of its places, closed up where a card was played. As the turn's hand
 * is laid away (`from`, the row it goes from, which has them all) none moves into the place of one that went, null.
 */
export function inRow(kept: Places, hand: readonly number[], from: readonly number[] | null): readonly (number | null)[] {
  if (from !== null) return from.map((uid) => (hand.includes(uid) ? uid : null));
  return [...hand].sort((x, y) => kept.at.get(x)! - kept.at.get(y)!);
}

/**
 * The places of a hand of one card (deals/one-more-crisp.ts): `first` and the one beside it, by turns. The next card
 * turns over where it lay face down, so a second click where the last one was played plays nothing he has not seen.
 */
export function turnOver(prev: Places | null, turn: string, hand: readonly number[], first = 0): Places {
  const was = prev !== null && prev.turn === turn ? prev.at : new Map<number, number>();
  if (hand.length === 0) return { turn, at: was };
  const at = new Map([...was].filter(([uid]) => hand.includes(uid)));
  const left = at.size === 0 ? [...was.values()] : [];
  for (const uid of hand) {
    if (at.has(uid)) continue;
    let i = first;
    while (left.includes(i) || [...at.values()].includes(i)) i++;
    at.set(uid, i);
  }
  return { turn, at };
}

/** The same places with the hand's cards on them from the left in this order. */
export function placedAs(places: Places, order: readonly number[]): Places {
  const own = order.filter((uid) => places.at.has(uid)), stand = own.map((uid) => places.at.get(uid)!).sort((a, b) => a - b);
  return { turn: places.turn, at: new Map(own.map((uid, i) => [uid, stand[i]!])) };
}

/** Where the next card lies face down: the place of the two that the card he holds, or the last he played, does not have. */
export const nextPlace = (places: Places, first = 0): number => ([...places.at.values()].includes(first) ? first + 1 : first);

/**
 * The card pointed at, while it is still in the hand as drawn: a card that leaves the hand fires no pointer-leave, so its
 * pointing ends with it. Regression (round 1's looker-screen, 2026-12-11): a card's forecast stayed on screen after the
 * card was gone.
 */
export function livePeek(peek: number | null, hand: readonly { readonly uid: number }[]): number | null {
  return peek !== null && hand.some((h) => h.uid === peek) ? peek : null;
}

/**
 * Whether a hand card's place is still pointed at: the pointer is over it, or the keyboard's focus is in it. Regression
 * (round 1's looker-screen, 2026-12-12): a card drawn under a still pointer stood raised with its forecast with nothing
 * held and the pointer moved away.
 */
export function stillPointed(el: { matches(q: string): boolean; querySelector(q: string): unknown } | undefined): boolean {
  // A hover is read only where the pointer hovers: a finger's tap leaves `:hover` on what it touched (the kit's shell
  // touch unit, 2026-12-19).
  const hovers = typeof matchMedia !== "function" || matchMedia("(hover: hover)").matches;
  return el !== undefined && ((hovers && el.matches(":hover")) || el.querySelector(":focus-visible") !== null);
}

/** Reads a pointed card again at each move of the pointer of its own (`moved`), once the browser has moved its hover (`later`): `clear` when it is no longer pointed at. Returns the stop. */
export function watchPointed(win: Pick<EventTarget, "addEventListener" | "removeEventListener">, pointedNow: () => boolean, clear: () => void, later: (f: () => void) => () => void): () => void {
  let cancel = (): void => {};
  const read = (e: Event): void => {
    const by = e as globalThis.PointerEvent;
    if (by.pointerType === "mouse" && !moved(by)) return;
    cancel();
    cancel = later(() => {
      if (!pointedNow()) clear();
    });
  };
  win.addEventListener("pointermove", read, { passive: true });
  return () => {
    win.removeEventListener("pointermove", read);
    cancel();
  };
}

// ---- the lines said over the stage -------------------------------------------------------------------------------------------

/**
 * Where the lines said over the stage stand. Across the window's top, in rows centred on it, where the rows stand clear of
 * every thing's intent and of his head; else at the window's top on his side, left of every thing's intent by
 * `CAPTION_CLEAR`; else across the top. Either way a caption's lines are balanced, so no word stands alone on a line.
 * Regressions (round 1): centred captions covered the intents at 1024 and 1280 wide; stacked on his side, they covered
 * his crown at 1024, and a wrap left a word alone on a line.
 */
export function captionSpot(l: Pick<FightLayout, "window">, figures: readonly Stand[], said: readonly Said[] = []): CSSProperties {
  // In the free middle between the picture's two top corners, or under them where that is too narrow for a line.
  const side = lineRoom(l.window.w);
  const left = l.window.x + side.left;
  const top = l.window.y + (side.under ? HEAD : 12);
  const things = figures.filter((f) => f.id !== HERO);
  const wide = l.window.w - side.left - side.right;
  const rows = captionRows(said, wide);
  const clear = (box: Rect): boolean =>
    rows.every((w, i) => {
      const r = { x: left + (wide - w) / 2, y: top + i * (CAPTION_H + CAPTION_GAP), w, h: CAPTION_H };
      return r.x + r.w <= box.x || box.x + box.w <= r.x || r.y + r.h <= box.y || box.y + box.h <= r.y;
    });
  const keep = [...things.map((f) => ({ x: f.intent.x - INTENT_REACH, y: f.intent.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM })), ...figures.filter((f) => f.id === HERO).map(headOf)];
  if (said.length > 0 && keep.every(clear)) return { position: "absolute", left, width: wide, top, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start", textWrap: "balance" };
  const right = Math.min(l.window.x + l.window.w - side.right, ...things.map((f) => f.intent.x - CAPTION_CLEAR));
  if (right - left >= CAPTION_LEAST) return { position: "absolute", left, width: right - left, top, alignItems: "flex-start", textWrap: "balance" };
  return { position: "absolute", left, width: wide, top, textWrap: "balance" };
}

/**
 * Where each row of the lines said over the stage stands, as `captionSpot` lays them: centred across the window's top,
 * or from its left on his side.
 */
export function captionBoxes(l: Pick<FightLayout, "window">, figures: readonly Stand[], said: readonly Said[]): readonly Rect[] {
  if (said.length === 0) return [];
  const spot = captionSpot(l, figures, said);
  const left = Number(spot.left);
  const width = Number(spot.width);
  const centred = spot.justifyContent === "center";
  return captionRows(said, width).map((w, i) => ({ x: centred ? left + (width - w) / 2 : left, y: Number(spot.top) + i * (CAPTION_H + CAPTION_GAP), w, h: CAPTION_H }));
}

/** The lines said over the stage as the page draws them, and where: `captionSpot`, each cut to its room (`fitLines`). */
function captionsAt(l: Pick<FightLayout, "window">, figures: readonly Stand[], said: readonly Said[]): { readonly lines: readonly Said[]; readonly style: CSSProperties } {
  const style = captionSpot(l, figures, said);
  return { lines: fitLines(said, Number(style.width)), style };
}

/** Where SCP-3125 sits on his lens in a fight, and how far it has grown. */
export type LensSpot = Rect & { readonly grown: number };
/** SCP-3125 on his lens: the most it is drawn wide at the last (about a card in the hand) and on its first day, and the least where there is no more room. */
const LENS = { most: 120, first: 60, least: 36 } as const;

/**
 * Where SCP-3125 sits on his lens over a fight's picture (packet, "It keeps its place": the picture's upper left, over the
 * wall behind him, about as wide as a card in the hand, and never on a figure, a plate, an intent, a caption or a card):
 * in the stage's top left corner, at the width it has `grown` to by today (art.tsx `lensGrown`) or the widest under it
 * that stands clear of every figure, intent and caption, else under the captions; null where it stands clear nowhere at its least size. Regression (the G2 integrator, 2026-12-17): it was
 * drawn in the scenes alone, and the packet puts it in every shot, fights among them.
 */
function lensSpot(l: Pick<FightLayout, "window" | "stage">, figures: readonly Stand[], said: readonly Said[], grown: number): LensSpot | null {
  const captions = captionBoxes(l, figures, said);
  const bodies = figures.map((f) => ({ x: f.feet.x - f.height * 0.32, y: f.feet.y - f.height, w: f.height * 0.64, h: f.height }));
  const intents = figures.filter((f) => f.id !== HERO).map((f) => ({ x: f.intent.x - INTENT_REACH, y: f.intent.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM }));
  const keep = [...captions, ...bodies, ...intents];
  const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
  const x = l.stage.x + 14;
  const tops = [l.stage.y + HEAD, ...captions.map((c) => c.y + c.h + CAPTION_GAP)];
  for (const y of tops)
    for (let w = Math.round(LENS.first + (LENS.most - LENS.first) * grown); w >= LENS.least; w -= 4) {
      const box = { x, y, w, h: w, grown };
      if (box.y + box.h <= l.stage.y + l.stage.h / 2 && keep.every((k) => apart(box, k))) return box;
    }
  return null;
}

/**
 * How far SCP-3125 has grown on his lens in this fight, or null: from Act 2 on (art.tsx `lensGrown`), but not in the
 * run's last fights, where it has left the lens (packet, "The thing at the gate").
 */
function lensOn(o: Observation, g: Game = gameAt(o)): number | null {
  if (o.screen.view !== "encounter") return null;
  const runsLast = o.run.act === Math.max(...g.content.acts.map((a) => a.act));
  return runsLast && [lastCaseOf(g, o)?.id, ...BOSSES_LATER.cases.last].includes(o.screen.case.id) ? null : lensGrown(o.run.act, o.run.day);
}

/** How far left of a thing's intent the captions keep (its chips stand centred on it), and the least room on his side. */
export const CAPTION_CLEAR = 90;
const CAPTION_LEAST = 320;

/** A caption as drawn (the shell's `Captions`): its line at the large size, 1.3 lines high, 3 px above and below, rows 6 apart. */
const CAPTION_FS = 20;
export const CAPTION_H = Math.round(CAPTION_FS * 1.3) + 6;
export const CAPTION_GAP = 6;
/** His head, as a share of his height (an intent's chips: table.tsx `INTENT_REACH`, `INTENT_ROOM`). */
const headOf = (f: Stand): Rect => ({ x: f.feet.x - f.height * 0.32, y: f.feet.y - f.height, w: f.height * 0.64, h: f.height * 0.3 });

/**
 * A caption's width on one line: its words at the large size, its speaker's name at the small, and its padding. Whether a
 * line wraps is read at the words' own width, so a line that stands on one line is never cut; where it stands, at a little
 * more (`SPARE`).
 */
const lineWidth = (c: Said, spare = SPARE): number => Math.ceil(spare * (widthOf(c.text, CAPTION_FS) + (c.by === null ? 0 : widthOf(c.by, 14, "loud"))) + (c.by === null ? 0 : 8) + 24);

/**
 * The lines said over the stage, each that would wrap across `w` cut at its words into as few pieces, as even as they
 * can be, as each stand on one line, its speaker on the first: the shell's caption keeps the room it is offered once its
 * words wrap, so a wrapped line stood in a box up to twice its width. Regression (G2 r2 p0, the looker-screen 3,
 * 2026-12-17): at 1024 by 768 the Director's first beat broke onto two short lines in a box twice their width, a ragged
 * block over the second, on her fight and on `marks`.
 */
function fitLines(said: readonly Said[], w: number): readonly Said[] {
  return said.flatMap((c) => {
    if (lineWidth(c, 1) <= w) return [c];
    const words = c.text.split(" ");
    for (let k = 2; k <= words.length; k++) {
      const lines = evenPieces(words, k).map((text, i) => ({ by: i === 0 ? c.by : null, text }));
      if (lines.every((x) => lineWidth(x, 1) <= w)) return lines;
    }
    return [c];
  });
}

/** Words cut into `k` runs in order, each break at the word boundary nearest its even share of the letters. */
function evenPieces(words: readonly string[], k: number): readonly string[] {
  const ends: number[] = [];
  let at = 0;
  for (const x of words) ends.push((at += x.length + 1));
  const total = at;
  const cuts: number[] = [];
  for (let i = 1; i < k; i++) {
    const goal = (total * i) / k;
    let best = (cuts.at(-1) ?? -1) + 1;
    for (let j = best; j < words.length - (k - i); j++) if (Math.abs(ends[j]! - goal) < Math.abs(ends[best]! - goal)) best = j;
    cuts.push(best);
  }
  const out: string[] = [];
  let from = 0;
  for (const c of [...cuts, words.length - 1]) {
    out.push(words.slice(from, c + 1).join(" "));
    from = c + 1;
  }
  return out;
}

/** The width each row of captions takes across `w`, filled in order as the captions wrap: one row a line where it does not fit. */
export function captionRows(said: readonly Said[], w: number): readonly number[] {
  const rows: number[] = [];
  for (const c of fitLines(said, w)) {
    const cw = Math.min(w, lineWidth(c));
    const last = rows.length - 1;
    if (last >= 0 && rows[last]! + CAPTION_GAP + cw <= w) rows[last] = rows[last]! + CAPTION_GAP + cw;
    else rows.push(cw);
  }
  return rows;
}

/**
 * Says why a card went nowhere, over the point it was let go at: once, and where it happened, as the shell says every
 * refusal (its ui/refused.ts, 2026-12-23). It stood in a row of its own in the middle of the stage.
 */
export const saysWhyAt = (why: string, at: { readonly x: number; readonly y: number }): void => refusals.say(why, { x: at.x, y: at.y - (inputKind() === "touch" ? OVER_FINGER : 0) });

/** So much of a card played this turn has to be clear of the next one for its horn and the number beside it to be seen. */
const HORN_SEEN = 44;

/**
 * The cards played this turn, out and face up until the turn ends (2.2; core `playedStaysOut`), in the piles' column:
 * each by its spine (its glyph and its Loud), fanned in the order played, the last on top, their names and words
 * behind the hover. The zone a card flies to as it is played (beats.tsx) and from as the turn ends. Regression (the
 * fight unit, T7 r10, 2026-12-15): the page drew only their count, while the facts place each at "played" and
 * `screen.installed-card-seen` holds every card placed off the chassis's piles to be drawn where it is. A press on them opens the
 * discard pile's drawer (`send`), which lists them too: a player pressed them and saw their names nowhere (2026-12-28).
 */
export function OutCards(props: { readonly cards: readonly HandCard[]; readonly send?: (() => void) | undefined; readonly rect: Rect; readonly o: Observation | null; /** Of those in `back`, how many he may take. */ readonly picks?: number | undefined; readonly most?: number | null; readonly types?: ReturnType<typeof typedCard>; /** The one that has just been made better as it was played, and how much of its length it takes at the replay's speed. */ readonly better?: { readonly uid: number; readonly rate: number } | null; /** Those the card held or pointed at would take back, each as it is then; and with it held, whether it is where it would be played. */ readonly back?: readonly TakenBack[] | undefined; readonly held?: { readonly over: boolean } | null; /** How wide they may open out while they would come back. */ readonly opens?: number; readonly style?: CSSProperties }) {
  const n = props.cards.length;
  const words = PILE_TIPS.played, send = n === 0 ? undefined : props.send;
  const raise = props.cards.map((c) => raisedOf(c, c.uid, props.o)).find((r) => r !== null) ?? null;
  const tip = useSaid({ title: words.title, line: n === 0 ? words.line : raiseLine(`${named(props.cards)} ${words.line}${send === undefined ? "" : ` ${PLAYED_OPENS}`}`, raise) });
  // Where the run's deal says how many cards a turn (`playsLeft`), a place for each stands empty until it is played.
  const places = Math.max(n, props.most ?? 0);
  const lying = places <= 1 ? 0 : Math.min(OUT_CARD.w * 0.5, (props.rect.w - OUT_CARD.w) / (places - 1));
  // Those that would come back open out to the hand, so that each says its own new Loud. Regression (its own look, 2026-12-24): in a window 1440 wide they lay on each other, and only the last one's was seen.
  const step = props.back === undefined || n <= 1 || props.opens === undefined ? lying : Math.max(HORN_SEEN, Math.min(OUT_CARD.w + 4, (props.opens - OUT_CARD.w) / (n - 1)));
  // Its bar comes off to the end, also where the replay is over before.
  const bared = useRef(props.better ?? null);
  if (props.better != null) bared.current = props.better;
  else if (!props.cards.some((c) => c.uid === bared.current?.uid)) bared.current = null;
  const backOf = (c: HandCard): TakenBack | undefined => props.back?.find((x) => x.uid === c.uid);
  const lies = (c: HandCard): ReactNode => <Card face={asItComesBack(faceOf(c, c.uid, props.o), backOf(c))} w={OUT_CARD.w} h={OUT_CARD.h} zone={ZONE.played} spine />;
  return (
    <div
      {...tip}
      data-zone={ZONE.played}
      {...(send === undefined ? { role: "img" } : { role: "button", tabIndex: 0, "data-control": CONTROL.played, onClick: send, onKeyDown: (e: KeyboardEvent) => void ((e.key === "Enter" || e.key === " ") && (e.preventDefault(), send())) })}
      aria-label={n === 0 ? words.title : `${words.title}: ${n}`}
      style={{ ...at(props.rect), isolation: "isolate", ...(send === undefined ? {} : { cursor: "pointer" }), ...props.style }}
    >
      {Array.from({ length: Math.max(0, (props.most ?? 0) - n) }, (_, i) => (
        <span key={`left:${i}`} aria-hidden="true" data-play-left="" style={{ position: "absolute", left: Math.round((n + i) * step), top: 0, width: OUT_CARD.w, height: OUT_CARD.h, boxSizing: "border-box", borderRadius: "var(--radius)", border: "var(--stroke-hair) dashed var(--ink)", background: "var(--ground)" }} />
      ))}
      {props.most != null && n === 0 ? null : n === 0 ? (
        <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: OUT_CARD.w, height: OUT_CARD.h, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "var(--radius)", border: "var(--stroke-hair) dashed var(--line)", opacity: 0.6 }}>
          <Glyph name="played" size={22} />
        </span>
      ) : (
        props.cards.map((c, i) => (
          <span key={c.uid} style={{ position: "absolute", left: Math.round(i * step), top: 0, width: OUT_CARD.w, height: OUT_CARD.h, zIndex: i + 1, transition: `left ${MOVES}` }}>
            {/* Made better on a right-click or a long press, at a card's size beside the piles (raised.tsx). */}
            <RaisedFace card={c} uid={c.uid} o={props.o} w={OUT_CARD.w} h={OUT_CARD.h} side="right" face={CARD}>
              <span style={{ display: "block", pointerEvents: "none" }}>
                {bared.current?.uid === c.uid ? <BarOff w={OUT_CARD.w} h={OUT_CARD.h} after={0} rate={bared.current.rate} flies={c.uid}>{lies(c)}</BarOff> : lies(c)}
              </span>
            </RaisedFace>
            {props.types?.card === c.uid && <TypedKey n={props.types.n} times={props.types.times} who={props.o === null ? "It" : playsBack(props.o, props.types.foe)} size={26} style={{ left: (OUT_CARD.w - 26) / 2, top: OUT_CARD.h - 31 }} />}
            {backOf(c)?.better === true && <StripEnd h={15} on style={{ position: "absolute", left: 1, top: -7 }} />}
          </span>
        ))
      )}
      {props.held != null && n > 0 && <AimRing figure="played" box={ringAround({ x: 0, y: 0, w: OUT_CARD.w, h: OUT_CARD.h }, { x: Math.round((n - 1) * step), y: 0, w: OUT_CARD.w, h: OUT_CARD.h })} over={props.held.over} />}
      {props.held != null && props.picks !== undefined && <span data-picks={String(props.picks)} data-preview="" className="display" style={{ position: "absolute", left: 0, bottom: "calc(100% - 3px)", zIndex: "var(--z-live)", padding: "1px 6px", fontSize: 13, lineHeight: "16px", whiteSpace: "nowrap", color: PALETTE.paper, background: CHALK }}>{`PICK ${props.picks}`}</span>}
    </div>
  );
}

/** A card played this turn as it would come back to his hand (Just a Rehearsal): with the Loud it has then, in the colour of more, or its horn struck through where Hold It In keeps it quiet. As asked, 2026-12-24. */
export const asItComesBack = (f: BeastFace, then: TakenBack | undefined): BeastFace =>
  then === undefined ? f : { ...f, loud: then.loud > 0 ? then.loud : f.saves === true ? 0 : null, hushed: then.hushed === undefined ? undefined : { n: then.hushed, saved: true }, was: { text: f.text, cost: f.loud, now: true } };

/**
 * Where what a figure loses and gains is born (the shell's effects): over its chest, and up from there. At its plate his
 * was born under the bonus at his feet (2026-12-22), and a thing's stood on the plate's edge, white on its paper (2026-12-23).
 * As tall as a plate, or the shell keeps a heavy blow's number small. A thing's stamps come down on its head, clear of them,
 * and smaller on a small one, whose next move stands right over it. Regression (filmed on a phone, 2026-12-23): Cornered
 * stood on the signs over five heads for 0.4 s.
 */
export function NumbersOf(props: { readonly figure: string; readonly box: Rect }) {
  const b = props.box, chest: CSSProperties = { position: "absolute", left: b.x, top: b.y + b.h * 0.62, width: b.w, height: Math.min(64, b.h / 2), pointerEvents: "none" };
  if (props.figure === HERO) return <span data-numbers-of={HERO} data-lands-on={HERO} aria-hidden="true" style={chest} />;
  const mark = Math.min(STAMPS, b.h * 0.15), stamp = stampOn(mark);
  return (
    <>
      <span data-lands-on={props.figure} aria-hidden="true" style={chest} />
      <span data-numbers-of={props.figure} aria-hidden="true" style={{ ...chest, top: b.y + Math.max(2, b.h * 0.12 - 29) + stamp.size + stamp.over, height: mark }} />
    </>
  );
}

/** Where Wait For It's box stands: on the floor at his feet, between him and the cage. */
export function boxSpot(l: Pick<FightLayout, "heroPlate" | "ground">, phone: boolean): Rect {
  const { w, h } = phone ? { w: 36, h: 36 } : { w: 62, h: 60 };
  return { x: l.heroPlate.x + l.heroPlate.w - w, y: l.ground + 2 - h, w, h };
}

/** The counts' row, clear of the box where both stand on the floor. */
export function countsBeside(counts: Rect, spot: Rect, stands: boolean): Rect {
  return !stands || counts.y + counts.h <= spot.y ? counts : { ...counts, w: spot.x - 4 - counts.x };
}

/**
 * Wait For It's box (2026-12-22): the cards in it stand out of it by his feet until they fly back to his hand. The card
 * sets it down open before anything is in it, and while cards wait to come back it says how many he starts his next turn
 * with (`next`, the cage's `nextHand`). With neither, only its place is there, for the first card to fly to.
 */
export function CardBox(props: { readonly cards: readonly HandCard[]; readonly next: number | null; readonly spot: Rect; readonly o: Observation | null }) {
  const n = props.cards.length;
  const s = props.spot;
  const next = props.next;
  const read = useRead();
  const tip = useSaid({
    title: n === 0 ? "The box" : `${PILE_TIPS.box.title}: ${n}`,
    line: `${n === 0 ? "The cards left in your hand go in it as your turn ends." : named(props.cards)} ${next === null ? PILE_TIPS.box.line : `They come back as your next turn starts, and you hold ${next} then.`}`,
  });
  if (n === 0 && next === null) return <span data-zone={ZONE.box} aria-hidden="true" style={{ ...at(s), pointerEvents: "none" }} />;
  const front = Math.round((s.w * 40) / 62);
  const w = Math.round(s.w * 0.4);
  const h = Math.round(w * 1.4);
  const step = n <= 1 ? 0 : (s.w * 0.7 - w) / (n - 1);
  const left = n === 1 ? (s.w - w) / 2 : s.w * 0.15;
  return (
    <div {...tip} data-zone={ZONE.box} role="img" aria-label={`${PILE_TIPS.box.title}: ${n}${next === null ? "" : `. Next hand: ${next}`}`} style={{ ...at(s), isolation: "isolate", zIndex: 1 }}>
      {props.cards.map((c, i) => (
        <span key={c.uid} style={{ position: "absolute", left: Math.round(left + i * step), top: 0, width: w, height: h }}>
          <RaisedFace card={c} uid={c.uid} o={props.o} w={w} h={h} side="right" face={CARD}>
            <BoxedCard card={c} w={w} h={h} o={props.o} />
          </RaisedFace>
        </span>
      ))}
      <DrawnBox svg={look.cardBox({ w: s.w, h: front })} w={s.w} h={front} style={{ position: "absolute", left: 0, bottom: 0, zIndex: 1 }} />
      {n > 0 && (
        <span data-value-of={VALUE.box} className="display" style={{ position: "absolute", left: 0, right: 0, bottom: Math.round(front * 0.1), zIndex: 2, textAlign: "center", lineHeight: 1, fontSize: read(Math.max(13, Math.round(s.w * 0.29))), color: "var(--on-chip)", pointerEvents: "none" }}>
          {n}
        </span>
      )}
      {next !== null && (
        <span className="display" style={{ position: "absolute", right: 0, bottom: n > 0 ? s.h + 3 : front + 5, zIndex: 2, padding: "2px 7px", borderRadius: 10, lineHeight: 1, fontSize: read(13), whiteSpace: "nowrap", background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)" }}>
          NEXT HAND <span data-value-of={VALUE.nextHand}>{next}</span>
        </span>
      )}
    </div>
  );
}

/** A card standing in the box: its glyph on a slip of paper. */
function BoxedCard(props: { readonly card: HandCard; readonly w: number; readonly h: number; readonly o: Observation | null }) {
  const c = props.card;
  return (
    <span {...{ [ATTR.cardUid]: String(c.uid), [ATTR.cardZone]: ZONE.box }} aria-hidden="true" style={{ display: "flex", justifyContent: "center", boxSizing: "border-box", width: props.w, height: props.h, paddingTop: 1, borderRadius: 3, background: "var(--chip)", border: "1.5px solid var(--chip-frame)", ...chipWhileFlying(useFlyingCard(c.uid)) }}>
      <Glyph name={cardGlyph(props.o, c)} size={Math.round(props.w * 0.7)} />
    </span>
  );
}

/** The fight's page. No text on it is selected by a drag. */
const PAGE: CSSProperties = { position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none" };

/**
 * His health and his Block after a card held or pointed at (`PlayPreview`), each while it differs from what he has now, and
 * in the colour of harm where it is less: what Stage Dive with nobody to catch him costs is seen before the play. On a desk
 * in a row under his health, as large as that is; on a phone one over the other.
 */
export function HeroAfter(props: { readonly preview: PlayPreview | null; readonly cage: CageView | null; readonly block: number; readonly hp: number; readonly rect: Rect; readonly px: number; readonly stacked?: boolean }) {
  const { preview: pv, px } = props;
  const parts = pv === null ? [] : [
    { glyph: "health", now: props.hp, then: pv.hp },
    { glyph: "block", now: props.block, then: pv.block },
  ] as const;
  // As asked, 2026-12-24: while he hides in the cage the bars' number stands at his shield, and dashed while the card is in the air.
  const bars = barsForHim(props.cage), then = pv === null ? bars : barsForHim({ ...pv, ...(pv.heHides === true ? { heHides: true } : {}) });
  if (pv === null && bars === null) return null;
  return (
    <span className="display" style={{ ...at(props.rect), display: "flex", ...(props.stacked === true ? { flexDirection: "column", justifyContent: "flex-end", gap: 2 } : { alignItems: "center", gap: 14 }), fontSize: px, lineHeight: 1, zIndex: "var(--z-live)", pointerEvents: "none" }}>
      {parts.filter((p) => p.then !== p.now).map(({ glyph, now, then }) => (
        <span key={glyph} data-preview-of={HERO} data-preview-what={glyph} data-tip-clear="" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <Glyph name={glyph} size={Math.round(0.9 * px)} />
          <Ghost n={then} style={{ fontSize: "1em", ...(then < now ? { ...WARN, borderColor: "currentColor" } : {}) }} />
        </span>
      ))}
      {(bars !== null || then !== null) && (
        <span style={{ pointerEvents: "auto", display: "inline-flex" }}>
          <Count glyph="bars" chip="glass" size={Math.round(0.9 * px)} n={bars} ghost={then !== null && then !== bars ? then : null} attrs={{ "data-bars-for-him": String(then ?? bars) }} tip={HE_HIDES} />
        </span>
      )}
    </span>
  );
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: given, send, box } = props;
  // Which place of his hand the card in the air is over, by the page as it was drawn last (`placesOver`); the page is that of the hand laid so.
  const overRow = useRef<OverPlace>(() => null);
  const placeNow = (): number | null => ((held) => (held === null ? null : overRow.current(held)))(drags.get());
  const goesAt = useSyncExternalStore(drags.subscribe, placeNow, placeNow);
  const { m, hand: own } = useOwnHand(given, goesAt === null ? null : { uid: drags.get()!.uid, to: goesAt });
  const ownNow = useRef(own);
  ownNow.current = own;
  const [pointed, setPeek] = useState<number | null>(null);
  const live = livePeek(pointed, presentedHand(m)?.hand ?? []);
  // Nothing is pointed at till its card has landed there (as asked, 2026-12-23): under a pointer at rest an empty place was up as the hand was dealt.
  const peek = useFlyingCard(pointed ?? -1) ? null : live;
  useEffect(() => {
    // The card that came into the place of the one played may be up already (`row`).
    if (pointed !== null && live === null) setPeek((p) => (p === pointed ? null : p));
  }, [pointed, live]);
  const cardEls = useRef(new Map<number, HTMLElement>());
  const handRef = useRef<HTMLDivElement>(null);
  useSwings(handRef);
  const handSig = (presentedHand(m)?.hand ?? []).map((h) => h.uid).join(",");
  // The hand's row (hand/use-row.ts): a card's place in it answers the pointer, not the card that is up over its
  // neighbours', and while cards are drawn and played the card under the pointer stays there (asked for so, 2026-12-23).
  const [, layAnew] = useReducer((n: number) => n + 1, 0);
  const rowRef = useRef<KeptRow<HandSpot> | null>(null);
  const row = (rowRef.current ??= new KeptRow<HandSpot>(layAnew));
  useEffect(() => () => row.stop(), [row]);
  /** The card on Mr. Deeds' tray, how far across the hand is his, and the card's foot. */
  const tray = useRef<{ readonly uid: number | null; readonly to: number; readonly foot: number } | null>(null);
  const onTray = (x: number): boolean => tray.current !== null && x < tray.current.to;
  const placedAt = (x: number): number | null => (onTray(x) ? tray.current!.uid : row.line === null ? (row.now.uids[placeAt(row.now.spots, x) ?? -1] ?? null) : row.under(x));
  const pointerAt = (x: number | null, y = 0) => {
    // Under the card's foot it is the tray that is pointed at.
    const uid = x === null || (onTray(x) && y > tray.current!.foot) ? null : placedAt(x);
    // With a card in the air the row is left to itself (`takenOut`).
    if (drags.get() === null) {
      if (x === null || uid === null || onTray(x)) row.left();
      else row.reads(uid, x);
    }
    setPeek(uid);
  };
  useLayoutEffect(() => {
    // The row stands for a card that is aimed until that is let go (`takenOut`), and the pointer is with it and on no card.
    // Regression (2026-12-24): the one beside a card played on a foe by two clicks stood up, the mouse on the foe.
    if (row.on !== null && takenOut === null) setPeek(row.on);
    else if (pointed !== null && !stillPointed(cardEls.current.get(pointed))) setPeek(null);
  }, [handSig]);
  // While a card is pointed at, each move of the pointer reads it again once the browser has moved its hover.
  useEffect(() => {
    if (pointed === null || typeof window === "undefined") return;
    const nextFrame = (f: () => void) => {
      const id = requestAnimationFrame(f);
      return () => cancelAnimationFrame(id);
    };
    return watchPointed(window, () => stillPointed(handRef.current ?? undefined), () => (row.on === null ? setPeek((p) => (p === pointed ? null : p)) : pointerAt(null)), nextFrame);
  }, [pointed]);
  const [overThing, setOverThing] = useState<number | null>(null);
  // Whether the 3D stage draws: it draws no cell round a shut thing, and hangs the Doorman's keys on him.
  const theatre = useOwnStage();
  // Where a cell just shut is on its way from the cage's place to its own.
  const [door, setDoor] = useState<Door>(null);
  const shutNow = justShut(m);
  const won = isWon(m), ended = won ? "won" : fell(m) ? "fell" : null;
  // What the Doorman pays is counted once it is over with him: nothing moves before that (table.tsx `inForGood`).
  const counted = useCounted(inForGood(m) === "still" ? 0 : shutNow?.prices.length ?? 0, (n) => send({ kind: "local", msg: { t: "heard", what: "counts", step: n - 1 } }));
  const places = useRef<Places | null>(null), handRead = useRef<HandRead | null>(null);
  const firstUses = useRef<Come | null>(null);
  const latest = useRef(m);
  latest.current = m;
  // The keys that play a card of the row (hand-keys.ts), as the row stands below.
  const input = useInputKind();
  const handKeys = useRef<(e: HandKey) => boolean>(() => false);
  handKeys.current = () => false;
  useLayoutEffect(() => takeHandKeys((e) => handKeys.current(e)), []);
  // A finger's press on an end whose words count the card that is up (cage.tsx `EndsAsSaid`).
  useLayoutEffect(() => takeLayBack(() => (cancelDrags(), setPeek(null), send({ kind: "local", msg: { t: "drop" } }))), []);
  const inAir = useSyncExternalStore(drags.subscribe, drags.get, drags.get);
  const back = useSyncExternalStore(drags.subscribe, drags.getBack, drags.getBack);
  const drag = inAir?.carried === true ? null : inAir;
  // A card lifted has its own words where it goes.
  useLayoutEffect(() => void (inAir !== null && refusals.clear()), [inAir?.uid]);
  // The card taken up by a click goes with the mouse (`carry`) until it is played, or put back into its place.
  const carries = inAir?.carried === true ? inAir : null;
  // One that goes to a thing stays up in the hand, and its arrow goes with the pointer (arrow.tsx).
  const aiming = inAir?.aims === true ? inAir.uid : null;
  // A card taken out of the row by the pointer is read there no more, and the row is laid anew at once; for one that is aimed
  // it stands until that is let go. As the shell's own hand has it (ui/hand/Hand.tsx).
  // Regression (2026-12-24): the row closed up half a second after the pointer had gone out with a card, as the next one was
  // pressed: the page played its neighbour, or the press was lost.
  const takenOut = inAir === null ? null : aiming === null ? "off" : "aimed";
  useLayoutEffect(() => {
    const anew = (): void => {
      const was = row.now;
      row.left(true);
      if (was !== row.now) layAnew();
    };
    if (takenOut === "aimed") return anew;
    if (takenOut === "off") anew();
    return undefined;
  }, [takenOut]);
  const carried = useRef<{ readonly uid: number; readonly stop: (back: boolean) => void } | null>(null);
  /** A card that goes to a thing is aimed, over what a press there is on. */
  const aimsAt = (uid: number) => (takesThing(playsOf(m.legal, uid)) ? { aims: true, over: (x: number, y: number, _low: number | null, _reach: number, pointer: Point) => (inRoom.current === null || pointer.y >= handTop.current ? null : landsAt(inRoom.current, { x, y }, targetsOf(playsOf(latest.current.legal, uid)))) } : {});
  const takeUp = (uid: number, e: MouseEvent) => {
    send({ kind: "local", msg: { t: "aim", card: uid } });
    carried.current?.stop(true);
    const el = cardEls.current.get(uid);
    carried.current = inputKind() !== "mouse" || el === undefined ? null : { uid, stop: carry({ uid, from: ZONE.hand, card: designRect(cardOf(el)), at: e, ...aimsAt(uid), onLost: () => send({ kind: "local", msg: { t: "drop" } }) }) };
  };
  useLayoutEffect(() => {
    if (carried.current === null || carried.current.uid === m.aim) return;
    carried.current.stop(encounterOf(m.obs)?.hand.some((h) => (h.uid as unknown as number) === carried.current!.uid) === true);
    carried.current = null;
  });
  useEffect(() => () => carried.current?.stop(false), []);
  // What opens over the page puts it back.
  useEffect(() => void (m.shell.drawer !== null && cancelDrags()), [m.shell.drawer]);
  // Kept with the page's own state, whose changes the shell voices (audio.ts `model`).
  const dress = props.dress ?? null;
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = fightLayout(dress, m, box);
  const enemyOf = (uid: number): string => ([...(enc?.enemies ?? []), ...standing(m)].find((e) => (e.uid as unknown as number) === uid)?.enemy as string | undefined) ?? cagedOf(m).find((c) => c.uid === uid)?.enemy ?? "";
  // Each figure as the 3D stage draws it now (table.tsx `sceneWith`): the rings and every press on a thing go by it.
  const scene = useMemo(() => (theatre ? sceneWith(dress)(m, box) : null), [theatre, dress, m, box]);
  const body = o === null || l === null ? new Map<FigureId, Rect>() : bodies(l, scene, enemyOf, gameAt(o));
  const pressed = l === null || body.size === 0 ? null : roomOf(l, l.bandTop, body);
  const inRoom = useRef(pressed), handTop = useRef(Number.POSITIVE_INFINITY);
  inRoom.current = pressed;
  handTop.current = l === null ? Number.POSITIVE_INFINITY : l.hand.y;
  // The thing a press here with the card held goes to (aim.ts): the one the pointer is on, or beside, or under a sign of.
  const near = carries === null || pressed === null || overThing !== null ? null : thingAt(pressed, carries, targetsOf(playsOf(m.legal, carries.uid)));
  const aimedOver = near !== null && playsOf(m.legal, carries!.uid).some((p) => p.target === near) ? near : overThing;
  const playsOn = overOf(m.legal, drag, m.aim, aimedOver);
  const dragOver = drag === null ? null : drag.over !== null && drag.over.startsWith("e") ? Number(drag.over.slice(1)) : null;
  // His eyes go to whom the card in the air goes to (skin/body/aims.ts).
  const eyesOn = inAir === null ? null : drag !== null ? dragOver : aimedOver;
  useEffect(() => { eyesAt(eyesOn === null ? null : thingFigure(eyesOn)); return () => eyesAt(null); }, [eyesOn]);
  const heldKey = drag !== null ? previewKey(m.legal, drag.uid, dragOver) : previewKey(m.legal, m.aim, aimedOver);
  useEffect(() => props.send({ kind: "local", msg: { t: "over", on: playsOn, play: heldKey } }), [playsOn, heldKey]);
  // Which end's key is pointed at, for what it leaves on his battery; nothing of a boss's price before he is in the room.
  const [onEnd, setOnEnd] = useState<EndOffer["payload"] | null>(null);
  const endWaits: Awaited = o === null || enc === null ? null : endPaid(m) ? "nobody" : awaited(m, enc.case.id as string, enc.enemies);
  const priceWaits = useAwaited(endWaits);
  // As asked, 2026-12-24: a place the card in the air can't go to says why in one line once it is pointed at. No hover opens
  // while a card is in the air, so it said so only where the card was let go.
  const pointsAt = drag !== null ? dragOver : aimedOver, airAt = useRef(inAir);
  airAt.current = inAir;
  const cantGo = inAir === null || pointsAt === null ? null : staysOutOn(m, inAir.uid, DROP.thing(pointsAt));
  useEffect(() => {
    if (cantGo === null) return;
    const rests = setTimeout(() => airAt.current !== null && saysWhyAt(cantGo, airAt.current.at ?? airAt.current), TIP_HOVER_MS);
    return () => clearTimeout(rests);
  }, [cantGo, pointsAt]);
  // One that can't be played goes along the row as the others do, and says why as it leaves it.
  const outOfRow = inAir !== null && goesAt === null && own.ordered && playsOf(m.legal, inAir.uid).length === 0;
  useEffect(() => {
    const at = airAt.current, h = at === null ? undefined : presentedHand(m)?.hand.find((x) => x.uid === at.uid);
    if (outOfRow && o !== null && at !== null && h !== undefined) saysWhyAt(deadLine(h, gameAt(o)).line, at.at ?? at);
  }, [outOfRow]);
  if (o === null || enc === null || l === null) return null;
  const v = m.view?.encounter ?? null;
  const dealt = v !== null;
  // The game the run plays: the pack under its tuning (acts.ts `gameAt`).
  const played = gameAt(o);
  const toPlay = playsLeft(played, enc);
  // The page draws the presented turn; the controls take the newest observation's keys.
  const shownTurn: CageTurn | null = turnShown(m);
  const nowTurn: CageTurn | null = m.obs?.turn ?? null;
  const cage = cageNow(m);
  const room = roomNow(m);
  const dare: DareView | null = shownTurn?.dare ?? ((enc.mech?.["dare"] as unknown as DareView | undefined) ?? null);
  const aim = m.aim;
  // What a card held, dragged or pointed at would make the numbers. With the pointer on a key that ends the turn no card counts:
  // the press there plays none, so every number is the turn's as it is (the shell's rule, ui/hand/TurnEnds.tsx).
  // Regression (2026-12-24): with Stampede carried onto END TURN it said 11, and the press took 18.
  // Nor does one held over another place of the row: let go there it is laid, not played.
  const laysIt = own.opens && own.laid.indexOf(inAir!.uid) !== goesAt;
  const pvKey = onEnd !== null || laysIt ? null : drag !== null || aim !== null ? heldKey : previewKey(m.legal, peek, null);
  const preview: PlayPreview | null = pvKey === null ? null : (nowTurn?.previews[pvKey] ?? null);
  const card = onEnd !== null || laysIt ? null : (drag?.uid ?? aim ?? peek);
  const burst = m.told?.burst === true;
  const he = changing(m);
  const things = comesInDark(m) ? [] : standing(m);
  const caged = cagedOf(m);
  const said = dress?.captions?.(m) ?? [];
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  // A card picked up whose one play aims at no thing: a click anywhere in the room plays it (`RoomLit`, `roomClick`).
  const aimed = presentedHand(m)?.hand.find((h) => h.uid === aim), aimName = aimed === undefined ? null : cardLabel(aimed);
  const freeAim: FreePlay | null = aimKeys.length === 1 && aimKeys[0]!.target === null && aimName !== null ? { key: aimKeys[0]!.key, name: aimName } : null;
  const hp = chapterHp(m, m.view?.hp ?? o.run.hp);
  // The thing he points at, a card in his hand or none: the numbers on his cards are what lands on that one, until he
  // leaves it (as asked, 2026-12-24).
  const onIt = pointedAt(o, drag !== null ? dragOver : aimedOver);
  const held = ((h) => (onIt === o ? h : { ...h, hand: h.hand.map((c) => encounterOf(onIt)!.hand.find((x) => x.uid === c.uid) ?? c) }))(presentedHand(m)!);
  const nextHand = dealt ? (cage?.nextHand ?? null) : null;
  const palesNow = palesIn(o, cage, preview, card === null ? null : { uid: card, aimed: takesThing(playsOf(m.legal, card)) });
  const act = (key: ActionKey) => send({ kind: "act", key });
  // An aimed card held or pointed at with no thing chosen yet: each thing it can be aimed at shows what it would do there.
  // On a phone a finger rests over nothing before it taps, so there each thing the card can go to, ringed, shows what a
  // tap on it does. Regression (the picked card's look at 712 by 300, 2026-12-22): Surprise! picked showed its noise, 1,
  // on every thing, and never the 6 it did to the one tapped.
  const aimedAt = (uid: number): PlayPreview["things"][string] | null => {
    if (preview !== null) return preview.things[String(uid)] ?? null;
    const own = "phone" in l && card !== null ? playsOf(m.legal, card).find((k) => k.target === uid) : undefined;
    if (own !== undefined) return nowTurn?.previews[own.key]?.things[String(uid)] ?? null;
    return card === null ? null : unpointed(playsOf(m.legal, card), uid, (k) => nowTurn?.previews[k] ?? null);
  };
  // The card somebody would play back as the turn ends: with the card held played, or as the turn stands (signs.tsx).
  const heldPlays = preview !== null ? [preview] : card === null ? [] : playsOf(m.legal, card).map((k) => nowTurn?.previews[k.key] ?? null);
  // More in the cage than its bars hold, with the card held played: seen while it is still in his hand (the coordinator,
  // 2026-12-22). Held over no thing yet, the cage strains where one of the card's plays is too many.
  const tight = (heldPlays.length === 0 ? [cage] : heldPlays).some((p) => (p ?? cage)?.door.press === "burst");
  // Held over no thing yet, it is read off a play that leaves one to type.
  const typing = heldPlays.length === 0 ? shownTurn : (heldPlays.find((p) => p !== null && typedCard(p.signs) !== null) ?? null);
  const types = typedCard(typing?.signs ?? []);
  const typed = typing?.typed ?? {};
  const alone = aloneNow(heldPlays, shownTurn), doorGives = doorGivesNow(heldPlays, shownTurn, m.told);
  // The Fright the turn's end gives a thing, on its bar: the Doorman's by his own doors, what is loose by the burst
  // Stampede waits for, whoever he left alone by the vents, and what is loose by Baby Monitor; with the card held that brings it, it is that card's own preview.
  const tramples = (heldPlays.length === 0 ? shownTurn : (preview ?? heldPlays[0]))?.tramples ?? {};
  const givesTo = (uid: number): number => {
    const x = lineOf(cage, uid), then = aimedAt(uid), to = tramples[String(uid)];
    const given = to === undefined || x === null || x.inCage || then?.burst === true ? (alone[String(uid)] ?? 0) + (doorGives[String(uid)] ?? 0) : Math.max(0, to - (then?.fright ?? x.fright));
    return given + (doors?.on === uid ? doors.gives : 0);
  };
  // What the turn's end does by the things' rules, and which bars count at its door: as it stands, or with the card held.
  const signsNow = shownTurn?.signs ?? [];
  const ends = endsHeld(heldPlays, signsNow);
  // What the turn's end does to the Doorman by his own doors, drawn on him (own-door.tsx; 2026-12-22) until he goes to do it:
  // the cell drawn round him stood there empty as he struck, and he came back into it through its bars (2026-12-23).
  const doorsOn = doorsHeld(heldPlays, shownTurn?.doors ?? null);
  const goes = doorsOn === null ? null : thingFigure(doorsOn.on);
  const doors = goes !== null && (m.told?.strikes === goes || m.told?.struck?.includes(goes) === true) ? null : doorsOn;
  const doorsNew = JSON.stringify(doors) !== JSON.stringify(shownTurn?.doors ?? null);
  const clerksCaught = clerksIn(cage, heldPlays);
  const barsAt = cage === null ? null : (preview ?? cage);
  const barsThen = barsAt === null ? { bars: 0, then: false } : { bars: barsAt.bars, ...(barsAt.counted === undefined ? {} : { counted: barsAt.counted }), then: preview !== null && (cage?.counted === undefined || preview.bars - (preview.counted?.bars ?? 0) !== cage.bars - cage.counted.bars) };
  const calming = cage?.things.some((x) => x.inCage && (aimedAt(x.uid)?.panic ?? x.panic) < x.panic) ?? false;
  // The cage's pick a card held or pointed at makes (Last One In, A Hundred Days; T3-noise-count (3)).
  const heldCard = card === null ? null : (held.hand.find((h) => h.uid === card) ?? null);
  const pick = heldCard === null ? null : pickOf(o, heldCard);
  const pickOn = cage === null ? [] : picksOn(cage, pick);
  /**
   * The card a mouse's press on this one is for: the one whose place that is, as a move there reads it (`pointerAt`); with a
   * card picked up, the one seen there. Regression (2026-12-24): after two quick moves along the hand the press came before
   * the page was drawn again. The card read before still stood up over its neighbour's place, and that card was lifted.
   */
  const meant = (uid: number, by: string, at: { readonly clientX: number; readonly clientY: number }): number => {
    const x = designPoint(at.clientX, at.clientY).x - l.hand.x;
    return by !== "mouse" || lifted !== null || Number.isNaN(x) ? uid : (placedAt(x) ?? uid);
  };
  const startCardDrag = (pressed: number) => (e: PointerEvent<HTMLDivElement>) => {
    const uid = meant(pressed, e.pointerType, e);
    if (choice !== null || (!own.ordered && playsOf(m.legal, uid).length === 0)) return;
    startDrag({
      uid,
      from: ZONE.hand,
      event: uid === pressed ? e.nativeEvent : pressFor(e.nativeEvent),
      card: designRect(cardOf((uid === pressed ? undefined : cardEls.current.get(uid)) ?? e.currentTarget)),
      blocked: () => latest.current.shell.replayKind === "other",
      ...aimsAt(uid),
      ...(own.ordered ? { away: true, along: goesAlong(l.hand.y) } : {}),
      takes: (target) => playsAt(latest.current.legal, uid, target),
      onDrop: (c, target, at) => {
        // Over the row it is laid there, and comes home to that place.
        const to = target === null ? overRow.current(at) : null;
        if (to !== null) ownNow.current.lay(movedTo(ownNow.current.laid, c, to));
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
  };
  const chosenBy = (uid: number): ActionKey | null => m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as unknown as number) === uid)?.key ?? null;
  // A card with a choice of things (`AimCard`): Enter picks it up, and Enter again goes to the first of them.
  const pickCard = (uid: number) => send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  // The card held or dragged, and the things it can go to, each outlined (`AimRing`). LN503 (the owner's rule, 2026-12-19).
  const lifted = drag?.uid ?? aim;
  const goesTo = lifted === null ? [] : targetsOf(playsOf(m.legal, lifted));
  const lights = lightsOf((heldCard === null ? null : faceDef(o, heldCard)) ?? { effect: [] });
  // What each loose thing asks of the card held, where that pays one to come in.
  const asked = (lifted === null ? undefined : nowTurn?.asked[String(lifted)]) ?? {};
  // A card picked that goes to a thing, and the pointer on what it can't go to.
  const aims = aim !== null && freeAim === null && drag === null;
  const astray = aims && overThing !== null && playsOn === null;
  // Picked, it is put down by a click where it can't go or a right click, as by Escape, and is not spent (asked 2026-12-23).
  const putDown = () => send({ kind: "local", msg: { t: "drop" } });
  const lit = drag !== null ? playsOf(m.legal, drag.uid).some((p) => p.target === null) : freeAim !== null;
  const on = lit ? goesOn(lights, preview, cage, { block: v?.block ?? enc.block, hp }) : null;
  // A card dragged with one loose thing it can go to: the bare stage takes it for that one, and is lit as the place that does (2026-12-24).
  const takesAll = drag?.aims === true && goesTo.length === 1 ? { rect: pressed!.stage, over: drag.over === DROP.stage } : null;
  // The card is over the room, where it would be played.
  const overRoom = drag !== null ? drag.over !== null : carries !== null && carries.y < l.bandTop;
  const hero = l.stands.get(HERO)!;
  /** Whether the card would be played on this thing here, over it or over what takes it for that one. */
  const isOver = (uid: number): boolean => (on !== null ? overRoom : playsOn !== null && uid === (landsOn(preview)?.to ?? playsOn));
  // The order of the hand's cards this turn (`keepPlaces`).
  const turnKey = placesKey(m.shell.session, enc.case.id as string, v?.turn ?? 0);
  // What comes with its first use, and has come (first-use.ts).
  const come = comeBy(firstUses.current, `${m.shell.session}:${enc.case.id}`, v?.turn ?? enc.turn, { discard: held.discard ?? 0, played: held.out.length, exhausted: held.exhausted ?? 0, undo: m.shell.undoDepth });
  firstUses.current = come;
  // A hand of one card has two places by turns, in the middle of the row (`turnOver`).
  const one = holdsOne(played);
  const uids = held.hand.map((x) => x.uid);
  const sameTurn = places.current?.turn === turnKey;
  const asRuled = own.laid.every((uid, i) => uid === uids[i]);
  const inPlace = one ? ((at: Places) => (asRuled ? at : placedAs(at, own.laid)))(turnOver(places.current, turnKey, uids, ONE_AT)) : keepPlaces(places.current, turnKey, uids);
  places.current = inPlace;
  // The hand from the left as it is seen, the one on the tray first; where the rules go along it, by the places it has kept.
  const kept: Places = one ? (own.opens ? placedAs(inPlace, own.seen) : inPlace) : own.ordered ? { turn: turnKey, at: new Map(own.seen.map((uid, i) => [uid, i])) } : inPlace;
  // While the turn's hand is dealt the row is as long as the hand it is dealt to, so it is laid once and nothing slides as
  // each card lands. Regression (gfx:input tip-open at 1024 by 768, round 1, 2026-12-12).
  const dealtHand = dealtTo(m.obs, v?.turn ?? enc.turn);
  const slotCount = Math.max(one ? 2 * ONE_AT + 2 : 1, held.hand.length, dealtHand.length), textLarger = useTextFactor();
  // A hand of one is read as a hand too: a face by itself has larger words, and the wordiest card no picture over them.
  const readAs = Math.max(2, slotCount);
  const inRowNow = own.tray === null ? uids : uids.filter((uid) => uid !== own.tray);
  // A card that comes before its turn does (The Eye Pods' two) has no place in a row that is laid away, and is given one.
  const laidAway = !one && sameTurn && encounterOf(m.obs)?.turn !== (v?.turn ?? enc.turn) && inRowNow.every((uid) => row.now.uids.includes(uid));
  const inSlot: readonly (HandCard | undefined)[] = [...(own.on ? [own.tray] : []), ...(one ? Array.from({ length: slotCount }, (_, i) => uids.find((uid) => kept.at.get(uid) === i)) : inRow(kept, inRowNow, laidAway ? row.now.uids : null))].map((uid) => held.hand.find((h) => h.uid === uid));
  handKeys.current = (e) => {
    if (m.shell.intro || listAsked(m.obs) !== null) return false;
    // Enter on a control is that control's.
    if (e.key === "Enter" && e.target instanceof Element && e.target.closest("button, a[href], [role=button]") !== null) return false;
    // Shift and an arrow move the card that is up, or the one the keys are on, a place along the row.
    const by = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0, has = document.activeElement as HTMLElement | null;
    if (e.shiftKey === true && by !== 0 && own.ordered && choice === null) {
      const uid = aim ?? [...cardEls.current].find(([, el]) => el.contains(has))?.[0], at = uid === undefined ? -1 : own.laid.indexOf(uid);
      if (uid === undefined || at < 0) return false;
      row.left(true);
      own.lay(movedTo(own.laid, uid, Math.max(0, Math.min(own.laid.length - 1, at + by))));
      // It is another place of the page's now, and the keys are on it still.
      if (has !== null && has !== document.activeElement && has.isConnected) focusQuietly(has);
      return true;
    }
    const does = keyDoes(e.key, { at: (own.on && own.tray === null ? inSlot.slice(1) : inSlot).map((x) => x?.uid), aim, playsOf: (uid) => playsOf(m.legal, uid), choosing: choice !== null });
    if (does === null) return false;
    if (won) send({ kind: "skip" });
    else if (does.t === "play") act(does.key);
    else if (does.t === "place") goToPlace(does.step);
    else {
      // The card has the focus, so Enter is the card's, and no button pressed before it is pressed again.
      const card = cardEls.current.get(does.uid)?.querySelector<HTMLElement>("button") ?? null;
      if (does.t === "drop" || card === null) (document.activeElement as HTMLElement | null)?.blur();
      else if (does.t === "read") card.focus();
      else focusQuietly(card);
      if (does.t !== "read") send({ kind: "local", msg: does.t === "drop" ? { t: "drop" } : { t: "aim", card: does.uid } });
    }
    return true;
  };
  // The cards SCP-106 is behind, goes to, and would be behind once the card held is played (behind.tsx).
  const rots = behindAt(cage, preview, m.told ?? null);
  const taught = handTaught(o);
  const up = upIn(l);
  const upCard = slotOf(l.size);
  const manners = { room: { left: own.on ? besideTray(upCard) : 0, right: l.hand.w }, wide: Math.round(upCard.w * up.by) };
  const names = inSlot.slice(own.on ? 1 : 0).map((x) => x?.uid ?? -1);
  // Laid anew at a new turn, and in a hand of one card, whose places are its own.
  if (one || !sameTurn) row.left(true);
  const rowSpots = own.on ? rowBeside(Math.max(1, besideHis(o, held.hand), besideHis(o, dealtHand)), l.hand.w, upCard) : l.slots(slotCount);
  const lies: Row<HandSpot> = laidAway ? { ...row.now, uids: names } : row.lay(names, rowSpots, manners);
  const his = own.on ? traySpot(upCard) : null;
  const slots = his === null ? lies.spots : [his, ...lies.spots];
  tray.current = his === null ? null : { uid: own.tray, to: his.x + his.w + TRAY.rim + TRAY.gap / 2, foot: his.y + his.h };
  // What the cards in the row are read at through the turn: for a player who has the text larger as large as the wordiest of this turn's hand lets them all be.
  // Regression (a player, 2026-12-28): at the normal size a hand of seven had larger letters once one was played, and Encore+ lost its picture and its Loud to them.
  const first = slots[0];
  handRead.current = first === undefined ? null : throughTurn(handRead.current, `${turnKey} ${first.w} ${first.h} ${textLarger}`, readTogether([...dealtHand, ...held.hand].map((x) => saidBy(faceOf(x, x.uid, onIt))), first.w, first.h, textLarger, readAs));
  const inHand = lies.spots.filter((s) => inSlot[slots.indexOf(s)] !== undefined);
  // The card that is up: the one pointed at, else the one the keys or a finger took up.
  const upAt = (inAir !== null && aiming === null) || back !== null || won ? -1 : inSlot.findIndex((x) => x !== undefined && x.uid === (aiming ?? peek ?? aim));
  // The one on the tray comes up over the tray, and the row has nothing to do with it.
  const trayUp = his !== null && upAt === 0;
  const aside = trayUp ? goAside([his], 0, manners.wide, { left: 0, right: l.hand.w }) : goAside(inHand, upAt < 0 ? -1 : inHand.indexOf(slots[upAt]!), manners.wide, manners.room, upAt >= 0 && inSlot[upAt]?.uid === row.on ? row.x ?? undefined : undefined);
  // Where the cards lie one over the other, the place of the one held over the row stands open, and until it has come home there.
  const comes = own.opens ? inAir!.uid : back?.uid, opensAt = comes === undefined || !own.ordered || trayUp || upAt >= 0 ? -1 : inHand.findIndex((s) => inSlot[slots.indexOf(s)]?.uid === comes);
  const apart = opensAt < 0 ? null : goAside(inHand, opensAt, inHand[opensAt]!.w, manners.room);
  const asideBy = (i: number): number => {
    if (i === upAt) return aside.x - slots[i]!.x;
    const at = inHand.indexOf(slots[i]!);
    return at < 0 || trayUp || at === opensAt ? 0 : ((apart ?? aside).by[at] ?? 0);
  };
  // A phone's tabs say it themselves (phone/play.tsx `Tabs`).
  if (!("phone" in l)) overRow.current = placesOver(own, l.hand, inSlot.flatMap((h, i) => (h === undefined ? [] : [slots[i]!.x + slots[i]!.inSight / 2])));
  /** The cards of the row as the page has them, one after the other as they were laid last: none is another element of the page's while a card is held over them. */
  const onPage = slots.map((_, i) => i).sort((a, b) => (own.ordered ? own.laid.indexOf(inSlot[a]?.uid ?? -1) - own.laid.indexOf(inSlot[b]?.uid ?? -1) : a - b));
  // A choice from the hand the engine waits on (Triple Dog Dare's put-back, Clear the Shelves' name): the hand's cards answer it.
  // One whose cards lie elsewhere has a page of its own over this one (pick-page.tsx).
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" && enc.pending.list === undefined ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  // The card its arrow goes from: the one aimed, or, taken up by a key, the one that is up; and where it stands.
  const pointing = aiming ?? (aims && inAir === null && inSlot[upAt]?.uid === aim ? aim : null);
  const upRect: Rect | null = upAt < 0 ? null : { x: l.hand.x + aside.x, y: l.hand.y + up.y, w: aside.w, h: (upCard.h * aside.w) / upCard.w };
  const ringOf = (uid: number | null): Rect | null => {
    const plate = uid === null ? undefined : l.lines.get(uid);
    if (plate === undefined) return null;
    const stood = l.things.some((t) => t.uid === uid && t.stand === "cage") ? l.stands.get(thingFigure(uid!)) : undefined;
    if (stood !== undefined) return ringInside(stood, enemyOf(uid!), played);
    // The last of a full row stands at the window's edge, and its ring stays whole there.
    const r = ringAround(body.get(thingFigure(uid!)) ?? plate, plate);
    return { ...r, w: Math.min(r.w, l.window.x + l.window.w - 2 - r.x) };
  };
  const band = { left: l.window.x, top: l.bandTop, width: l.window.w, height: l.window.y + l.window.h - l.bandTop };
  const inCage = l.things.filter((t) => t.stand === "cage").length;
  // While he hides in it and nobody has run in, the cage stands over him (door.tsx `overHim`).
  const hides = cage?.heHides === true && inCage === 0 && !burst && door === null;
  const cageAt = hides ? overHim(l.cage, hero, l.stage) : l.cage;
  const coming = comingOf(m);
  const comers = comersOf(m), comerThings = comersStand(comers, shownTurn);
  const comesIn = comesNow(shownTurn === null ? null : cage, null) ? "comes" : preview !== null && comesNow(cage, preview) ? "held" : null;
  const over = (uid: number) => (on: boolean) => setOverThing((x) => (on ? uid : x === uid ? null : x));
  // The card that would stay in his hand, after the card held where one is.
  const keeper = keeperOf(o);
  const keeps = (preview ?? shownTurn)?.kept ?? [];
  const landed = forfeitLanded(o, dare, v?.turn ?? enc.turn);
  const toEnd = turnToEnd(m), offers = !dealt || toEnd === null || choice !== null ? [] : endsNow(toEnd, m.legal);
  // As the prices stand under the keys, with the card in the air where one is.
  const thenEnds = endsAir(heldPlays, offers);
  const left = priceWaits ? undefined : leftBy(endShown(offers.map((o) => thenEnds.find((x) => x.payload === o.payload) ?? o), hp, onEnd), hp);
  const heroModel: PlateModel = { ...heroPlate(o, enc, v, hp), ...(left === undefined ? {} : { after: left }) };
  const owed = owedStill(o, v?.turn ?? enc.turn);
  const dareChips = !dealt || dare === null ? 0 : dare.open.length + dare.due.length + owed.length;
  const grown = lensOn(o, played);
  const lens = grown === null ? null : lensSpot(l, [hero, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], said, grown);
  // The first fight it is in, in its first turn, by his deck and the case: a page has no other name for the run.
  const firstOn = grown === 0 && (v?.turn ?? enc.turn) <= 1 && o.screen.view === "encounter" ? `${o.screen.case.id} ${o.run.deck.map((c) => c.uid).join()}` : null;
  // What the things' own rules do, drawn where it happens (signs.tsx; 2026-12-22).
  const signed: readonly Signed[] = l.things.flatMap((t) => {
    const e = things.find((y) => (y.uid as unknown as number) === t.uid);
    const x = lineOf(cage, t.uid);
    const s = l.stands.get(t.figure);
    return e === undefined || x === null || s === undefined || t.stand === "shut" || t.uid === he ? [] : [{ x: thingNow(x, enemyShown(e, v)), after: aimedAt(t.uid), box: figureBox(s, e.enemy as string, played), head: s.intent, dial: dialOf(e), in: t.stand === "cage", strikes: !e.justIn && strikesNow(e.intent), follows: FOES[keyOf(e.enemy)]?.follows !== undefined, ...(isSeated(e.enemy, x) ? { seated: true as const } : {}) }];
  });
  // Whoever the card held has step back into the cage, each where it stands in its cell now (Group Photo, 2026-12-24).
  const outOfCells = (preview?.returns ?? []).flatMap((uid) => ((s) => (s === undefined ? [] : [figureBox(s, enemyOf(uid), played)]))(l.stands.get(thingFigure(uid))));
  // What the card picked up would do with each thing it can go to, told on them before it is over one.
  const upPlays = lifted === null ? [] : playsOf(m.legal, lifted).map((k) => ({ target: k.target, pv: nowTurn?.previews[k.key] ?? null }));
  const fates = fatesOf(upPlays, signed.filter((t) => t.follows === true && !t.x.inCage).map((t) => t.x.uid));
  const early = preview === null ? fates : null;
  // As asked, 2026-12-24: of a card that swaps two, the ring is on the one that would run in, whoever steps in front, and on
  // the one that gets out for it; and Got Your Nose! has its whole ring where it would come back (mechanics/cage/lights.ts).
  const swaps = upPlays.flatMap((k) => k.pv?.swaps ?? []);
  // As asked, 2026-12-24: of a card that pays, the ring is on whom it lands on, where that one walks in for what he has.
  const pays = Object.values(asked).flatMap((a) => (a.not === null ? [a.of] : []));
  const rings: Rings = {
    on: lights.pays ? pays : lights.swaps ? swaps.map((x) => x.in) : goesTo,
    whole: lights.whole === "back" ? upPlays.flatMap((k) => (k.target !== null && k.pv?.back === true ? [k.target] : [])) : fates.runs,
    out: lights.swaps ? (preview?.swaps?.out ?? swaps[0]?.out ?? null) : null,
  };
  // A card a machine worked on is drawn as the step leaves it: what it has become, once it is out.
  const smallCard: SignsProps["small"] = (uid, booth) => {
    const then = booth?.out === true && m.obs !== null && encounterOf(m.obs) !== null ? m.obs : o;
    const c = [...then.run.deck, ...o.run.deck].find((x) => (x.uid as unknown as number) === uid);
    if (c === undefined) return null;
    const w = booth?.w ?? Math.round(OUT_CARD.w * 1.3);
    const h = Math.round((w * OUT_CARD.h) / OUT_CARD.w);
    const face = faceOf(c, uid, then);
    return { name: cardLabel(c), w, h, drawn: booth === undefined ? <Card face={face} w={w} h={h} zone="net" spine /> : w < WORDLESS_UNDER ? <PictureCard face={face} w={w} h={h} /> : <NarrowCard face={face} numbers={boothNumbers(cardNumbers(then, c), face.loud ?? null, w)} w={w} h={h} playable selected={false} zone="booth" /> };
  };
  // A door shut pays: its price is counted out one thing at a time, and more tune in with each (the coordinator, 2026-12-22).
  const tally: Tally | null = shutNow === null || shutNow.prices.length === 0 ? null : { prices: shutNow.prices, counted, big: inForGood(m) === null ? slamFor(wonByThisStep(m) ? lastDoor(o) : null, shutNow.heads) : 1 };
  // The bar's counts wait for the door that wins, and go up from where they stood before this fight.
  const counts = shutNow !== null && wonByThisStep(m);
  const before = cageOf(o)?.caged ?? 0;
  const barObs: BeastObs = filmedThen(!counts ? o : { ...o, inCells: o.inCells - before + Math.round((before + shutNow.heads) * (tally === null ? 1 : counted / tally.prices.length)) }, offers, thenEnds, onEnd, heldPlays);
  const barDress = dress === null || counts ? dress : countsWait(dress);
  // On a phone the same fight, laid out and played for a finger (phone/play.tsx).
  if ("phone" in l)
    return <FightPage over={ended} send={send}><PhoneFight bits={{ m, room, send, pointEnd: setOnEnd, dress, barDress, l: l as PhoneFightLayout, o, onIt, enc, dealt, cage, dare, shownTurn, aimKeys, freeAim, preview, doors: doors === null ? null : { ...doors, faint: doorsNew }, barsThen, row: inSlot, dealtHand, missed: [...missedBy(preview?.does ?? sureOf(heldPlays)), ...(early?.misses ?? [])], stays: early?.stays ?? [], back: outOfCells, aimOver: early?.over ?? [], asked, takesAll, heldPlays, pales: palesNow, aimedAt, own, ownNow, overRow, tight, burst, tally, barObs, calming, pick, pickOn, things, caged, said, held, come, heroModel, landed, choice, done, enemyOf, inCage, hides, coming, comers, comerThings, comesIn, played, theatre, lens, firstOn, lit, turnKey, machines: signed.filter((t) => t.dial !== undefined && !t.x.inCage), signed, small: smallCard, lineOf: (uid) => lineOf(cage, uid), over, rings, on, overRoom, isOver, givesTo, body }} /></FightPage>;
  const cut = fightCut(m, l);
  const chained = chainedNow(m, cage), beside = insideOf(l).length > 0;
  // SCP-2317 pushes: the upper beam goes up with its head for as long as that lasts (skin/scp_2317.ts `pushes`).
  const bent = tight || chained?.heaves?.does === "pushes";
  // As the last door shuts, its locks and its fingers go with the cell. Regression (seen on film, 2026-12-24): they hung in the open cage behind it.
  const holds = chained?.goes === true ? null : chained;
  // His locks spring open on the cage he is in, and go with it.
  const opens = sprungNow(m) === "still";
  const backdrop = look.backdrop(enc.case.id as string), nameHung = signNow(m, enc.case.id as string);
  // The door that wins the fight is shutting on what stands in the cage.
  const shutting = l.things.some((t) => t.stand === "cage" && caged.some((c) => c.uid === t.uid));
  const talkRoom = scriptRoom({ m, l, things, enemyOf, g: played, dares: dareChips === 0 ? null : daresAt(l, heroModel.statuses.length, dareChips) });
  return (
    <FightPage over={ended} send={send}>
    <div
      data-region="fight"
      {...(aim === null || choice !== null ? {} : TAKES_RIGHT_CLICK)}
      style={{ ...PAGE, ...litBy(backdrop) }}
      onClick={(e) => {
        // The room takes the click for a card that goes anywhere in it.
        if (aim === null || choice !== null || e.defaultPrevented || !roomClick(e.target)) return;
        const uid = pressed === null ? null : thingAt(pressed, designPoint(e.clientX, e.clientY), goesTo);
        const on = aimKeys.find((k) => k.target !== null && k.target === uid);
        if (on === undefined) putDown();
        else act(on.key);
      }}
      onContextMenuCapture={(e) => {
        if (aim === null || choice !== null) return;
        e.preventDefault();
        e.stopPropagation();
        putDown();
      }}
    >
      {/* The ring round a thing is its look under the pointer (`AimRing`), with no second one inside it. */}
      {lifted !== null && <style>{"@media (hover: hover) { button[data-figure-tip]:hover:not(:focus-visible), button[data-plate-play]:hover:not(:focus-visible) { outline: none; } }"}</style>}
      <Finder
        o={barObs}
        dress={barDress === null ? null : withoutRoute(barDress)}
        act={chapterAct(m)}
        size={l.size}
        live={hp > 0}
        off={offFilm(m)}
        plate={{ ...heroModel, statuses: [] }}
        money={{ gold: m.told?.purse ?? o.run.gold, tip: { title: `${m.told?.purse ?? o.run.gold} prize money`, line: PRIZE_LINE }, then: preview?.gold }}
        deck={{ ...deckSays(o, true), open: () => send({ kind: "drawer", open: "deck" }) }}
        held={<Held o={o} works={worksOf(m.told, keeps.length === 0 ? null : (keeper?.relic ?? null))} />}
        counts={<LeftBehind o={o} />}
      />
      {/* The picture darkened toward its foot, as a player's is (LN26): dress, under every line and intent. */}
      {dress?.foot !== undefined && <div aria-hidden="true" style={{ position: "absolute", left: l.stage.x, top: l.stage.y + l.stage.h, width: l.stage.w, height: 0, pointerEvents: "none" }}>{dress.foot(l.stage.w)}</div>}
      <FloorOn backdrop={backdrop} stage={l.stage} window={l.window} radius={dress?.frame.radius ?? 0} />
      <Shade ground={floorOf(backdrop).far} w={l.size.w} words={HEAD} gap />
      <div data-room="" data-at-once="" {...(aim === null ? {} : { [TAKES_CLICKS]: "" })} {...(levelOf(m.shell.settings.motion) === "off" ? {} : roomGoes(m.told?.opens?.on))} style={{ display: "contents", ...(m.told?.opens === undefined ? inCut(cut) : {}) }} onClick={(e) => {
        if (freeAim === null || !roomClick(e.target)) return;
        e.preventDefault();
        act(freeAim.key);
      }}>
      <RoomQuiet />
      <Fear hp={hp} max={o.run.maxHp} bars={cage?.bars ?? 0} />
      {lit && <RoomLit rect={{ x: l.stage.x, y: l.stage.y, w: l.stage.w, h: l.bandTop - l.stage.y }} over={overRoom} whole={on!.things.length > 0} />}
      {takesAll !== null && <RoomLit {...takesAll} whole takes />}
      {nameHung !== null && <NameSign key={nameHung} m={m} l={l} kase={enc.case.id as string} name={nameHung} then={preview} held={lifted !== null} />}
      {/* The stage takes a card with no target dropped on it. */}
      <div data-drop={DROP.stage} aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      {/* SCP-3125 on his lens, from Act 2 on: a picture, never a control (`lensSpot`). */}
      {lens !== null && <OnLens lens={lens} first={firstOn} onLands={() => send({ kind: "local", msg: { t: "heard", what: "marks" } })} />}
      {/* His camera set down on the floor, pointed at him: the fight is his video (LN18, LN26). A picture, never a control. */}
      {l.camera.w > 24 && <Camera r={l.camera} />}
      {/* The fallen's hovers first, so a fighter's own hover stays on top where the two meet (LN205). */}
      <FallenSpots fallen={fallenOf(m)} placed={l.fallen} />
      <NumbersOf figure={HERO} box={figureBox(hero, "")} />
      <FigureTip box={figureBox(hero, "")} held={lifted !== null} id={HERO} title={freeAim === null ? "The Beast" : `Play ${freeAim.name}`} line={freeAim === null ? "You. Get every one of them back in a cage." : "Click to play it."} actionKey={freeAim?.key ?? null} onOver={over(HIM)} wrong={aims} />
      {l.things.map((t) => {
        const s = l.stands.get(t.figure)!;
        const e = things.find((x) => (x.uid as unknown as number) === t.uid);
        const c = caged.find((x) => x.uid === t.uid);
        if (c !== undefined) return <FigureTip key={`tip-${t.uid}`} box={figureBox(s, c.enemy, played)} held={lifted !== null} id={t.figure} {...pageOf(c.enemy)} title={c.name} line={figureLine("shut", null, c.name)} />;
        if (t.stand === "shut") return null;
        if (e === undefined) return null;
        const x = lineOf(cage, t.uid);
        const key = aimKeys.find((k) => k.target === t.uid)?.key ?? null;
        // Its moves in order follow where it stands (G2: every enemy's hover shows its pattern), and its traits, as far as
        // ten lines hold (table.tsx `hoverSays`).
        // One the held card can't go to says why and nothing more: with its moves the words found no room beside a held card, and waited.
        const why = key === null && lifted !== null ? staysOutOn(m, lifted, DROP.thing(t.uid)) : null;
        const also = key === null ? holdOut(e.enemy as string, cage) : aimSays(shownTurn, nowTurn?.previews[key] ?? null, t.uid, (c) => cardNamed(o, c)).line;
        const line = why ?? hoverSays({ enemy: e.enemy as string, also, stands: figureLine(t.stand, x === null ? null : thingNow(x, enemyShown(e, v))), asks: asksOf(x) !== "", next: e, loses: x?.loses, caught: t.stand === "cage" }, played);
        return <FigureTip key={`tip-${t.uid}`} box={body.get(t.figure) ?? figureBox(s, enemyOf(t.uid), played)} held={lifted !== null} id={t.figure} {...pageOf(e.enemy as string)} actionKey={key} onOver={over(t.uid)} wrong={aims} caged={t.stand === "cage" && lifted === null} title={nameAndUnit(e.enemy as string, e.name)} line={line} />;
      })}
      {comers.map((c) => {
        const s = l.stands.get(thingFigure(c.into ?? c.uid));
        return s === undefined ? null : <ComingSpot key={`next-${c.uid}`} now={comesIn} comer={c} says={comingLine(cageOf(o), c)} box={figureBox(s, c.enemy, played)} plate={l.lines.get(c.uid)} stands={comerThings.get(c.uid)} turn={v?.turn ?? enc.turn} held={lifted !== null} over={s.intent} />;
      })}
      {dealt && expectedOf(m).map((x) => {
        const s = l.stands.get(thingFigure(x.uid)), plate = l.lines.get(x.uid);
        return s === undefined || plate === undefined ? null : <Expected key={`expected-${x.uid}`} x={x} body={figureBox(s, x.enemy, played)} plate={plate} over={overRoom} turn={v?.turn ?? enc.turn} />;
      })}
      {/* What he carries, at his feet; no plate stands empty there (the coordinator, 2026-12-23). */}
      {heroModel.statuses.length > 0 && <div className="plate" style={{ ...at(l.heroPlate), height: undefined, width: undefined, padding: 4, zIndex: "var(--z-live)" }}><StatusRow figure={HERO} statuses={heroModel.statuses} u={1} /></div>}
      {on?.him === true && <AimRing figure={HERO} box={ringAround(body.get(HERO) ?? l.heroPlate, l.heroPlate)} over={overRoom} />}
      {on?.cage === true && <AimRing figure="cage" box={ringAround(cageAt, hides ? cageAt : l.plate)} over={overRoom} />}
      <div data-tip-clear="" aria-hidden="true" style={{ ...at(l.heroPlate), pointerEvents: "none" }} />
      {/* A hand card's note lies clear of the cage it changes (asked 2026-12-23). */}
      {peek !== null && <div data-tip-clear="" aria-hidden="true" style={{ ...at(l.cage), pointerEvents: "none" }} />}
      <div {...{ [lifted === null ? TIP_SPARE : "data-tip-clear"]: "" }} data-ends-clear="" aria-hidden="true" style={{ ...at(l.ends), pointerEvents: "none" }} />
      {(m.rest !== null || landed !== null) && (
        <div style={{ ...at(l.notes), display: "flex", alignItems: "flex-end", gap: 8, zIndex: "var(--z-live)", pointerEvents: "none" }}>
          <span style={{ pointerEvents: "auto", display: "inline-flex", gap: 8 }}>
            <RestedNote heal={m.rest} />
            <ForfeitNote landed={landed} />
          </span>
        </div>
      )}
      <style>{platesRule(m)}</style>
      {dealt && <HeroAfter preview={preview} cage={cage} block={v?.block ?? enc.block} hp={hp} rect={l.after} px={healthPx()} />}
      {/* No number of the fight before the replay has dealt it (the recipe, step 6: a step that cuts to a fight through
          another cut draws its page before the fight's start folds in). */}
      <CardBox cards={held.box} next={nextHand} spot={boxSpot(l, false)} o={o} />
      {dealt && cage !== null && <CageCounts cage={cage} chalk={shownTurn?.chalk ?? 0} box={countsBeside(l.counts, boxSpot(l, false), held.box.length > 0 || nextHand !== null)} preview={preview} held={pageObs(m)?.hype} />}
      {dealt && dare !== null && <DareChips dare={dare} things={enc.enemies} owed={owed} box={daresAt(l, heroModel.statuses.length, dareChips)} told={m.told?.dares ?? []} landed={m.told?.forfeits?.length ?? 0} hand={held.hand.length} stuck={shownTurn?.stuck === true} then={preview?.dares} />}
      <CoinsFly coins={m.told?.coins} mouth={mouthOf(l.stands.get(thingFigure(m.told?.coins?.foe ?? -1)))} />
      <ForfeitFlies landed={m.told?.forfeits ?? []} to={{ x: hero.feet.x, y: hero.feet.y - hero.height * 0.45 }} />
      {/* Each shut thing down in its cell, what the cell pays on its tag; the open cage over what stands in it, bars in front (2.4; packet 9). */}
      {dealt && <StepsBack things={signed} back={outOfCells} cage={l.cage} stage={l.stage} u={1} />}
      <ShutCells m={m} l={l} enemyOf={enemyOf} g={played} cage={dealt ? cage : null} preview={preview} door={door} onDoor={setDoor} onHeard={(what) => send({ kind: "local", msg: { t: "heard", what } })} tally={tally} burns={endingOf("burns", ends, signsNow)} />
      {chained !== null && !theatre && <ChainedBody x={chained} cage={l.cage} top={l.stage.y} strains={tight} beside={beside} comes={comesUp(m)} />}
      {holds !== null && !shutting && <ChainedSpot x={holds} cage={l.cage} top={l.stage.y} beside={beside} />}
      <OpenCage stays={hides ? HE_HIDES : holds === null ? null : chainedSays(holds)} over={hides} onRolls={(what) => send({ kind: "local", msg: { t: "heard", what } })} wins={wonByThisStep(m)} his={hisCell(m)} rect={cageAt} inside={insideOf(l)} onLands={() => send({ kind: "local", msg: { t: "heard", what: "lands" } })} onStands={() => send({ kind: "local", msg: { t: "heard", what: "sits" } })} heads={inCage} play={freeAim} shut={shutting} under={door === "there"} tight={bent} burst={burst} tally={tally} {...rodsOf(cage)} more={cage === null ? 0 : barsMore(cage, preview)} on={door === "there" ? null : stoodOn(cageAt, l.stage)} onRod={(step) => send({ kind: "local", msg: { t: "heard", what: "rod", step } })} />
      {chained !== null && (opens || (holds !== null && !shutting && (door === null || comesUp(m)))) && <Chains x={chained} comes={comesUp(m)} opens={opens} cage={l.cage} top={l.stage.y} u={1} theatre={theatre} beside={beside} bow={cageBow(bent, burst)} />}
      {theatre && <InFront stage={l.stage} lamps={hisLamps(m)} />}
      {chained !== null && <ThrownLock x={chained} cage={l.cage} bow={cageBow(bent, burst)} theatre={theatre} stands={l.stands} />}
      <HisLights m={m} l={l} />
      <GivesWay m={m} l={l} />
      {/* Under every number of the page. */}
      {upRect !== null && pointing !== null && preview?.back === true && <WayHome cage={l.cage} card={upRect} stage={l.stage} u={1} />}
      {upRect !== null && pointing !== null && <CardArrow uid={pointing} card={upRect} goes={(over) => ringOf(goesFrom(m.legal, pointing, over, carries !== null))} rests={aiming === null ? aimedOver : null} small={false} />}
      {dealt && cage?.pairs !== undefined && !shutting && door === null && <CagePairs cage={cage} preview={preview} rect={l.cage} things={l.things} />}
      {dealt && cage?.oneHand !== undefined && <Mores cage={cage} turn={shownTurn} plays={heldPlays} feetOf={(uid) => l.signs.get(uid) ?? null} drawn={(uid) => <Twice uid={uid} o={o} />} />}
      {dealt && !hides && <OfferFan offer={cage?.offer} preview={preview} boxOf={(on) => (on === "cage" ? l.cage : door !== null ? null : cellBoxOf({ m, l, enemyOf, g: played }, on))} />}
      {/* It hangs under the picture the lamps darken, so it waits for the light (seen on film, 2026-12-24: the one lit thing in the Grey Man's dark). */}
      {dealt && !comesInDark(m) && cage !== null && (
        <CagePlate cage={cage} box={l.plate} preview={preview}>
          <CageSlips cage={cage} rect={l.cage} plate={l.plate} preview={preview} open={!shutting && door === null} won={bonusWon(m)} tight={tight} burst={burst} clear={lifted !== null} />
          {cage.oneHand !== undefined && !shutting && door === null && <RungTag room={cage.oneHand} plays={heldPlays} rect={l.cage} plate={l.plate} />}
        </CagePlate>
      )}
      <TheFurnace m={m} at={l.furnace} cage={cage} now={signsNow} then={ends} played={o.out ?? []} small={smallCard} u={1} />
      {things.map((e) => {
        const uid = e.uid as unknown as number;
        const t = l.things.find((x) => x.uid === uid);
        const s = t === undefined ? undefined : l.stands.get(t.figure);
        const rect = l.lines.get(uid);
        const x = lineOf(cage, uid);
        if (t === undefined || s === undefined || rect === undefined) return null;
        const shown = enemyShown(e, v);
        const caught = t.stand === "cage" && caughtByEvery(shownTurn, uid);
        // A card held that changes its next move shows the sign it would have: SCP-173's crossed out, SCP-096's higher.
        const sign = signAfter(m, shown, aimedAt(uid)?.move, lostBy(x));
        // The card held's play on this thing: a click on its plate plays it, as a click on its figure does.
        const plateKey = aimKeys.find((k) => k.target === uid)?.key ?? null, drops = takesDrop(m.legal, t);
        // The button takes the hover over the whole plate. Its tip describes this target even before the pointer moves.
        const thing = x === null ? null : thingNow(x, shown);
        const playsAs = plateKey === null ? null : (nowTurn?.previews[plateKey] ?? null);
        // A card another takes for this one says so first: what little it does here is his noise.
        const steps = landsOn(playsAs) === null ? undefined : signMarks(shownTurn, playsAs, uid, (c) => cardNamed(o, c)).find((s) => s.glyph === SIGN_GLYPH.stepsIn);
        const also = aimSays(shownTurn, playsAs, uid, (c) => cardNamed(o, c));
        const outcome = also.misses ? { title: "It misses", line: "" } : thing === null ? null : playsAs?.moves?.uid === uid ? movesSays(playsAs.moves) : playsAs?.shutsIn.includes(uid) === true ? shutInSays(thing) : breakPreview(thing, playsAs?.things[String(uid)] ?? null);
        const play = plateKey === null || aimName === null || thing === null ? undefined : (
          <PlatePlay figure={t.figure} actionKey={plateKey} card={aimName} thing={e.name} outcome={steps === undefined ? outcome : { title: "Lands on another", line: steps.tip.line }} also={steps === undefined ? also.line : ""} onOver={over(uid)} />
        );
        return (
          <div key={uid}>
            {drops && <div data-drop={DROP.thing(uid)} aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, pointerEvents: "none" }} />}
            {/* The thing as drawn takes a card dropped on it too, however wide it reaches (SCP-1507's flock). */}
            {drops && <div data-drop={DROP.thing(uid)} aria-hidden="true" style={{ ...at(body.get(t.figure) ?? rect), pointerEvents: "none" }} />}
            {t.stand === "loose" && <NumbersOf figure={t.figure} box={figureBox(s, e.enemy as string, played)} />}
            {/* Its own hover keeps off its sign (`data-tip-clear`), which a card held changes as he points at it. */}
            {t.stand !== "cage" && uid !== he && (
              <div data-tip-clear="" {...signGoes(m, t.figure)} {...(lifted === null ? {} : OVER_IT_ATTRS)} style={{ position: "absolute", left: s.intent.x, top: s.intent.y + (sleeps(room, uid) ? s.height * 0.18 : 0), transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }}>
                <IntentRow figure={t.figure} intent={blowOn(x, m.told) !== null || snapsNow(x, m.told) ? null : idleSign(room, uid, preview?.oneHand, aimedAt(uid)?.move) ?? withEye(withSteps(withHarder(withTaken(intentOf(sign.enemy, caught, played, cage?.waiting, sign.lost), shownTurn, uid, preview), ends, uid), t.stand === "loose" ? x : null, aimedAt(uid)), t.stand === "loose" ? x : null, aimedAt(uid), preview)} u={1} style={sign.style} />
              </div>
            )}
            {thing !== null && <ThingLine thing={thing} rises={uid === he} onBody={wornBy(thing)} turn={v?.turn ?? enc.turn} enemy={shown} box={rect} held={lifted !== null} preview={aimedAt(uid)} own={early === null ? null : (upPlays.find((k) => k.target === uid)?.pv?.things[String(uid)] ?? null)} gives={givesTo(uid)} calming={calming} pick={pickOn.includes(uid) ? pick : null} signs={signMarks(shownTurn, preview, uid, (c) => cardNamed(o, c), OVER_IT)} play={play} />}
            {t.stand === "loose" && (rings.on.includes(uid) || on?.things.includes(uid) === true) && <AimRing figure={t.figure} box={ringOf(uid)!} runs={rings.whole.includes(uid)} over={isOver(uid)} />}
            {t.stand === "cage" && (rings.out === uid || rings.on.includes(uid) || on?.inside.includes(uid) === true) && <AimRing figure={t.figure} box={ringInside(s, e.enemy as string, played)} over={rings.on.includes(uid) ? isOver(uid) : on === null ? preview !== null : overRoom} />}
          </div>
        );
      })}
      {dealt && l.gapAt !== undefined && signsStand(m) && <LastSigns cage={cage} turn={shownTurn} preview={preview} l={l} u={1} />}
      <Signs things={signed} kase={enc.case.id as string} held={lifted !== null} atDoor={atTheDoor(cage, m)} door={cage?.door ?? null} cage={l.cage} stage={l.stage} preview={preview} typed={typed} alone={alone} doorGives={doorGives} sure={sureOf(heldPlays)} fates={early} ends={ends} endsNow={signsNow} back={outOfCells} bars={barsThen} him={{ x: hero.feet.x - hero.height * 0.3, y: hero.feet.y - hero.height, w: hero.height * 0.6, h: hero.height }} block={{ now: v?.block ?? enc.block, end: preview?.block ?? v?.block ?? enc.block }} small={smallCard} made={m.told?.made} told={m.told ?? null} pile={l.piles.discard} still={levelOf(m.shell.settings.motion) === "off"} mouth={{ x: hero.feet.x + hero.height * 0.14, y: hero.feet.y - hero.height * 0.82 }} hand={{ x: hero.feet.x + hero.height * 0.5, y: hero.feet.y - hero.height * 0.58 }} />
      <SmallFry things={signed} does={preview?.does ?? sureOf(heldPlays)} ends={ends} endsNow={signsNow} runs={(preview ?? shownTurn)?.runs ?? []} runsNow={shownTurn?.runs ?? []} over={early?.over ?? []} cage={l.cage} stage={l.stage} u={1} />
      <Prices things={signed} asked={asked} stage={l.stage} u={1} />
      <ComesBack cards={givenBack(m)} from={{ x: l.cage.x + l.cage.w / 2, y: l.cage.y + l.cage.h * 0.55 }} pile={l.piles.discard} small={smallCard} stage={l.stage} rate={levelOf(m.shell.settings.motion) === "off" ? 0 : speedFactor[m.shell.settings.speed]} />
      {doors !== null && signed.filter((t) => t.x.uid === doors.on).map((t) => <OwnDoor key="own-door" doors={doors} faint={doorsNew} him={t.box} tips={lifted === null} />)}
      <CagedIntents
        cage={l.cage}
        top={Math.min(l.cage.y - 6, ...l.things.flatMap((t) => (t.stand === "cage" ? [l.stands.get(t.figure)!.intent.y] : [])))}
        rows={l.things.flatMap((t) => {
          const e = t.stand === "cage" ? things.find((x) => (x.uid as unknown as number) === t.uid) : undefined;
          if (e === undefined) return [];
          // One the card in the air lets out has the sign it would have out there, as a phone's has; and what a card held changes of it,
          // as over a loose one: bars that would hold it leave it no hit.
          const sign = signAfter(m, enemyShown(e, v), aimedAt(t.uid)?.move, lostBy(lineOf(cage, t.uid)));
          return [{ figure: t.figure, intent: withTaken(intentOf(sign.enemy, caughtByEvery(shownTurn, t.uid), played, cage?.waiting, sign.lost), shownTurn, t.uid, preview), style: sign.style }];
        })}
      />
      {/* His line is read as the fight opens: no tooltip stands on it while it can stand elsewhere, nor a held card's at all. */}
      {captionBoxes(l, [hero, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], said).map((r, i) => (
        <div key={i} data-tip-clear="" data-line-clear="" aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />
      ))}
      {said.length > 0 && <Captions {...captionsAt(l, [hero, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], said)} />}
      {m.told?.opens !== undefined && <LastOpens which={m.told.opens.on} l={l} u={1} />}
      <ScriptOver m={m} cut={cut} {...talkRoom} />
      <RoomSays key={enc.case.id as string} m={m} {...talkRoom} />
      <GateSays m={m} l={l} px={20} w={420} />
      <Lamps m={m} l={l} />
      <Films m={m} />
      <Palm m={m} l={l} />
      <Tape m={m} kase={enc.case.id as string} />
      </div>
      <div
        data-region="band"
        style={{ position: "absolute", ...band, borderTop: "var(--stroke-hair) solid var(--line)", ...(dress === null ? {} : { borderBottomLeftRadius: dress.frame.radius, borderBottomRightRadius: dress.frame.radius }) }}
      >
        {/* Bare: a strip in its groove told the room's things as a video's chapters, and was one more thing to read (as asked, 2026-12-23). */}
        {dress !== null && <Rail w={band.width} h={20} />}
        {/* Its own stacking context: the fan's order and the peek over it stay under the page's panels, drawers and tips. */}
        <style>{HUNG_CSS + SLIPS_CSS}</style>
        <div ref={handRef} data-zone={ZONE.hand} style={{ position: "absolute", left: l.hand.x - l.window.x, top: l.hand.y - l.bandTop, width: l.hand.w, height: l.hand.h, isolation: "isolate" }}
          onPointerMove={(e) => {
            // A browser says a move, and a leave, of a mouse at rest too, where a card has moved from under it: only its own
            // moves are read, and the next one elsewhere ends the reading (`watchPointed`).
            if (e.pointerType !== "mouse" || !moved(e)) return;
            const { x, y } = designPoint(e.clientX, e.clientY);
            pointerAt(x - l.hand.x, y - l.hand.y);
          }}
          onClickCapture={(e) => {
            // The card that goes with the mouse is laid where it is over the row, whoever lies there (BRIEF 5.182, 2026-12-25).
            const c = drags.get(), to = c?.carried !== true || e.detail === 0 ? null : overRow.current(c);
            if (to === null) return;
            e.preventDefault();
            e.stopPropagation();
            own.lay(movedTo(own.laid, c!.uid, to));
            putDown();
          }}
          onPointerLeave={(e) => e.pointerType === "mouse" && (row.on === null || moved(e)) && pointerAt(null)}>
          {inHand.length > 0 && <div {...{ [TIP_SPARE]: "" }} aria-hidden="true" style={{ position: "absolute", left: inHand[0]!.x, top: inHand[0]!.y, width: inHand.at(-1)!.x + inHand.at(-1)!.w - inHand[0]!.x, height: inHand[0]!.h, pointerEvents: "none" }} />}
          {his !== null && keeper !== null && <Deeds spot={his} arm={l.hand.x - l.window.x + his.x - TRAY.rim} u={1} card={own.tray === (inAir ?? back)?.uid ? null : own.tray} says={trayTip(keeper.name, own.tray !== null, own.ordered)} />}
          {onPage.map((i) => {
            const r = slots[i]!;
            const h = inSlot[i];
            const isUp = i === upAt;
            const stands = his !== null && i === 0;
            // A card that came where the row had little room for it stands narrower at the row's end (hand/row.ts `stays`).
            const covered = !isUp && (r.inSight < r.w || r.w < Math.min(lies.spots[0]!.w, CARD_WHOLE_LEAST));
            // It is drawn whole at a card's size, and larger by `up`; the others make room for it on both sides.
            const size = isUp ? upCard : { w: r.w, h: r.h };
            const seen = covered ? r.inSight : size.w;
            const spot = { position: "absolute", left: r.x, top: r.y, width: size.w, height: size.h, zIndex: isUp ? 100 : i + 1, translate: `${asideBy(i)}px 0`, transition: motionOff(m) || (aiming === null && (inAir ?? back)?.uid === h?.uid) ? "none" : `translate ${MOVES}, left ${MOVES}, top ${MOVES}` } as const;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS } as const;
            // An empty slot draws nothing: a dashed well where a card was played read as a missing card.
            if (h === undefined) return null;
            const chosen = choice === null ? null : chosenBy(h.uid);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const playable = choice === null ? h.playable : chosen !== null;
            const says = choice === null ? playSays(h, plays, enc, nowTurn) : choiceSays(h.uid, chosen);
            // What it costs him, and what it gives SCP-2303, if it is still here as the turn ends (signs.tsx `CutStamp`, `BlankSheet`), and what it is costing him now.
            const cut = cutOf(ends, h.uid), blank = cutOf(ends, h.uid, "blanks");
            // SCP-1471's last step, and SCP-173 where the card can't be aimed at it: what each card would bring down on him, less what his Block takes, as asked (2026-12-24).
            const blow = card !== h.uid && staysFor(nowTurn?.cage ?? null, preview) ? null : blowOf(plays.map((k) => nowTurn?.previews[k.key] ?? null));
            // While the card held would put away whoever minds; once it is in the cage nothing is minded, and no card has a mark (2026-12-25: a pale 0 stood on every card till the fight was over).
            const spared = cut === null && card !== null && clerksCaught && !clerksIn(cage) && card !== h.uid;
            const wasCut = m.cuts?.find((x) => x.card === h.uid);
            const wish = wishOf(card === h.uid && preview !== null ? [preview] : plays.map((k) => nowTurn?.previews[k.key] ?? null), h.uid);
            const rot = rots.get(h.uid);
            const would = plays.map((k) => nowTurn?.previews[k.key] ?? null);
            const draws = hatOf(would), again = overAgain(would), spare = spareOf(plays.map((k, at) => ({ target: k.target, does: would[at]! })).filter((k) => card !== h.uid || preview === null || k.does === preview));
            const whole = faceOf(h, h.uid, onIt);
            const down = plays.length > 0 || (own.ordered && choice === null) ? startCardDrag(h.uid) : undefined;
            const drawn = covered ? (
              <StripCard face={whole} inSight={r.inSight} w={r.w} h={r.h} playable={playable} selected={aim === h.uid} says={says} onPointerDown={down} />
            ) : (
              <Card face={whole} w={size.w} h={size.h} zone={ZONE.hand} playable={playable} tips read {...(isUp ? { among: [whole] } : { reads: handRead.current?.sizes ?? sizesAt(size.w, size.h, readAs) })} selected={aim === h.uid} says={says} onPointerDown={down} />
            );
            // A card that cannot be played now (A Hundred Days with the cage empty) is drawn faded, and
            // says why when pointed at (round 1's lookers, 2026-12-11; T3-noise-count (3)).
            const dead = choice === null && !h.playable && plays.length === 0;
            const pale = !dead && choice === null && palesNow(h, takesThing(plays));
            const lostBet = covered ? null : noWinOf(betOf(o, h), dare, enc.enemies);
            const noWin = lostBet === null ? null : <DareNoWin of={lostBet} />;
            const face = dead ? (
              <DeadCard name={cardLabel(h)} card={h} g={played} raise={taught ? raisedOf(h, h.uid, o) : null}>
                {drawn}
              </DeadCard>
            ) : pale ? (
              <span data-pale="" style={{ display: "block", width: "100%", height: "100%", ...DEAD_FADE }}>{drawn}</span>
            ) : noWin === null ? (
              drawn
            ) : (
              <span style={{ position: "relative", display: "block", width: "100%", height: "100%" }}>
                {drawn}
                {noWin}
              </span>
            );
            const fan = { "data-fan": "hand" };
            // A dead card is no control: a disabled button takes no hover in some browsers, and its words are its hover.
            const control = dead ? (
              <span data-fan="hand" style={{ position: "absolute", inset: 0 }}>
                {face}
              </span>
            ) : choice !== null ? (
              <PickCard actionKey={chosen} all={m.obs?.byName?.[h.uid]} name={cardLabel(h)} style={style} attrs={fan}>
                {face}
              </PickCard>
            ) : plays.length === 1 ? (
              // The keyboard's one step (LN503, 2026-12-19): Enter plays a card with one play at once, a card that takes
              // a thing with one thing to go to among them. A card with a choice of things is picked up by Enter.
              <ActionButton actionKey={plays[0]!.key} tip={null} style={style} attrs={fan}>
                {face}
              </ActionButton>
            ) : (
              <UiButton control="aim" label={cardLabel(h)} disabled={plays.length === 0} selected={aim === h.uid} onClick={() => (aim === h.uid ? goToPlace(0) : pickCard(h.uid))} style={style} attrs={fan}>
                {face}
              </UiButton>
            );
            return (
              <div
                key={h.uid}
                ref={(el) => {
                  if (el !== null) cardEls.current.set(h.uid, el);
                  else cardEls.current.delete(h.uid);
                }}
                // A card carried is under the pointer, so its place stands empty, as in Delve! (a first-time player, 2026-12-22), until it is home.
                style={{ ...spot, ...(down === undefined ? {} : { touchAction: "none" }), ...(aiming === null && (inAir ?? back)?.uid === h.uid ? { opacity: 0 } : {}) }}
                {...(takesThing(plays) ? { [TAKES_THING]: "" } : {})}
                // With words open, the press that closes them is the card's too, which it only lifts (phone/play.tsx).
                {...(choice === null ? { "data-tip-through": "" } : {})}
                // What is drawn over a covered card flies with it.
                {...(covered ? { "data-flies": "" } : {})}
                {...(isUp ? { "data-up": "", "data-tip-clear": "" } : {})}
                // The whole face is the handle: a press on a mark drawn over the card (its Loud, a spine's numbers) picks it
                // up too. A press on the card itself is the card's own. Regression (the fresh player, 2026-12-22): a drag
                // that began on the Loud mark in the picture's corner lifted nothing.
                onPointerDown={(e) => (down === undefined ? startCardDrag(h.uid)(e) : !ownPress(e.target) && down(e))}
                // The keyboard's focus points at a card; a focus the page moves as a clicked card leaves does not.
                onFocus={(e) => (e.target as Element).matches(":focus-visible") && setPeek(h.uid)}
                onBlur={() => setPeek((p) => (p === h.uid ? null : p))}
                onClickCapture={(e) => {
                  // The release of a long press that opened the card's raised face picks and plays nothing.
                  if (tookPress()) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                  }
                  // One the page makes for a press (`clickFor`) does not say what made it.
                  const uid = e.detail === 0 ? h.uid : meant(h.uid, (e.nativeEvent as Partial<globalThis.PointerEvent> | undefined)?.pointerType || (inputKind() === "touch" ? "touch" : "mouse"), e);
                  // With a card in the air a click on another takes that one up in its place (2026-12-23).
                  const does = cardClick({ keyboard: e.detail === 0, choosing: choice !== null, plays: choice === null ? playsOf(m.legal, uid) : [], picked: aim === uid });
                  if (does === "pass" && uid === h.uid) return;
                  e.preventDefault();
                  e.stopPropagation();
                  const picks = choice === null ? null : chosenBy(uid);
                  if (does === "drop") putDown();
                  else if (does === "aim") takeUp(uid, e);
                  else if (picks !== null) act(picks);
                }}
              >
                {!isUp && !stands && <Peg plays={!dead} w={seen} drop={UNDER_RAIL + 5} bite={7} />}
                <div {...(isUp ? {} : stands ? { [STANDS_ON]: "" } : { [HANGS]: "" })} style={{ ...standsUp(astray && aim === h.uid), ...(isUp ? heldUp(aside.w / upCard.w, up.y - r.y) : stands ? heldUp(1, 0) : r.narrow ? liesUnder(r.inSight) : hangs(h.uid, r.w)) }}>
                  {rot !== undefined && <Rot uid={h.uid} so={rot} w={seen} h={size.h} turn={i} />}
                  <RaisedFace card={h} uid={h.uid} o={o} w={size.w} h={size.h} side="above">
                    {control}
                  </RaisedFace>
                  {isUp && !stands && <Peg plays={!dead} w={size.w} drop={6} bite={6} />}
                  {rot !== undefined && <Fingers uid={h.uid} so={rot} w={size.w} u={covered ? 0.5 : 1} name={cardLabel(h)} />}
                  {cage?.better?.includes(h.uid) === true && <BetterMark name={h.name} />}
                  {/* While he picks, a press there is for the card under it. */}
                  <span {...(isUp && choice === null ? { "data-slips-reach": "" } : {})} style={{ ...slipsOnCard(seen), ...(isUp ? slipsReach(aside.w / upCard.w, r.y - up.y, (aside.w - Math.min(r.inSight, r.w)) / 2) : {}) }}>
                    {wish !== null && <WishMark wish={wish} name={cardLabel(h)} />}
                    {again !== null && wish === null && <TimesOver kind={again} name={cardLabel(h)} />}
                    {spare !== null && wish === null && again === null && <SpareMark spare={spare} name={cardLabel(h)} />}
                    {draws !== null && <HatMark n={draws} name={cardLabel(h)} />}
                    {cage?.seen?.includes(h.uid) === true && <SeenMark />}
                    {o.video?.marked === h.uid && choice === null && <Marked name={cardLabel(h)} goes={card !== null && card !== h.uid} />}
                    {m.obs?.byName?.[h.uid] !== undefined && <AllGone all={m.obs.byName[h.uid]!} name={cardLabel(h)} />}
                  </span>
                  {fitsSlip(would) && <FitsMark name={cardLabel(h)} />}
                  {types?.card === h.uid && <TypedKey n={types.n} times={types.times} who={playsBack(o, types.foe)} size={covered ? 28 : 44} style={{ left: covered ? 0 : 6, top: covered ? size.h * 0.5 : size.h * 0.51 - 46 }} />}
                  {wasCut !== undefined ? (
                    <CutStamp key="was" n={wasCut.n} w={seen} h={size.h} spine={covered} was={levelOf(m.shell.settings.motion) === "off" ? "lies" : "comes"} />
                  ) : (cut !== null || spared || blow !== null) && <CutStamp n={blow?.left ?? cut?.n ?? 0} who={whoMinds(cage, "price")} beside={blank !== null} w={seen} h={size.h} spine={covered} brings={blow?.kind} />}
                  {blank !== null && wasCut === undefined && <BlankSheet n={blank.n ?? 0} who={whoMinds(cage, "blank")} w={seen} h={size.h} spine={covered} beside={cut !== null || spared || blow !== null} />}
                  {input === "keys" && i < HAND_KEYS.length && <KeyOf n={HAND_KEYS[i]!} at={seen / 2} />}
                </div>
              </div>
            );
          })}
          {cage?.next !== undefined && choice === null && <NextUp next={cage.next} risks={cage.push > 0} box={slots[nextPlace(kept, ONE_AT)]!} />}
        </div>
      </div>
      {/* The piles at the band's left (2.2): drawn from, discarded to, played this turn, used up this fight. */}
      {toPlay !== null ? (
        <PlaysLeft {...toPlay} rect={l.piles.draw} />
      ) : (
        <Pile pile="draw" words={fewerSaid(pileTip("draw", played), cage?.fewer)} n={held.draw} rect={l.piles.draw} send={() => send({ kind: "drawer", open: DRAWER.draw })} over={<NextFewer now={cage?.fewer ?? 0} then={preview?.fewer} />} />
      )}
      <Pile pile="discard" words={pileTip("discard", played)} n={held.discard} rect={l.piles.discard} send={() => send({ kind: "drawer", open: DRAWER.discard })} also={held.out.length + (held.exhausted ?? 0) > 0} style={unlessCome(come, "discard")} />
      <OutCards cards={held.out.filter((c) => c.uid !== m.told?.made?.card)} rect={l.piles.played} style={unlessCome(come, "played")} send={on?.cards === true ? undefined : () => send({ kind: "drawer", open: DRAWER.discard })} opens={Math.min(l.hand.w, ...(his === null ? inHand : [his]).map((x) => x.x)) + l.hand.x - l.piles.played.x - 12} o={o} most={toPlay?.limit ?? null} types={types} back={preview?.comesBack} picks={preview?.picks} held={on?.cards === true ? { over: overRoom } : null} better={m.told?.better === undefined || levelOf(m.shell.settings.motion) === "off" ? null : { uid: m.told.better, rate: speedFactor[m.shell.settings.speed] }} />
      <Pile pile="exhausted" words={pileTip("exhausted", played)} n={held.exhausted} rect={l.exhausted} style={unlessCome(come, "exhausted")} />
      {/* The ends of the turn, or the pending choice in their place: never over the hand, never drawn as the turn's end (L100). */}
      {choice !== null ? (
        <>
          <ChoicePrompt choice={choice} none={m.obs?.withNone ?? null} spot={l.choice} />
          {done !== null && (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" attrs={MAIN_KEY} style={{ ...at(l.done), fontSize: LOUD_FS.xl }}>
              DONE
            </ActionButton>
          )}
        </>
      ) : null}
      {choice === null && (
        <Ends ends={offers} hp={hp} point={setOnEnd} then={thenEnds} waits={endWaits} free={one ? null : freeNow(held.hand, m.shell.replayKind === "other", toPlay)} lit={nothingLeft(held.hand, m.shell.replayKind === "other", offers)} box={l.ends} send={send} disabled={false} />
      )}
      {/* At END TURN's right hand (asked 2026-12-23: "UNDO beside it"; it stood far off in the corner, small and grey). */}
      {listAsked(m.obs) === null && <UndoButton style={{ ...at(l.undo), ...unlessCome(come, "undo"), fontSize: READ, letterSpacing: 0, padding: 0, minHeight: 0, minWidth: 0 }} />}
      <DragLayer
        // Over a thing it is seen through, so the thing it is about to be played on stands behind it (2026-12-23); over a key that
        // ends the turn far more so, for the key and its price are read there and the press plays no card.
        draw={(f, w, h) => (
          <InAir dead={choice === null && playsOf(m.legal, f.uid).length === 0 && held.hand.find((x) => x.uid === f.uid)?.playable === false}>
            <Card face={f} w={w} h={h} among={[f]} />
          </InAir>
        )}
        clear={(over) => (onEnd !== null ? 0.2 : over !== null && over !== DROP.stage ? 0.72 : false)}
        foot={(held) => (pressed === null ? null : plateUnder(l, pressed, held, on))}
        faceOf={(uid) => {
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined || uid === aiming ? null : faceOf(h, h.uid, onIt);
        }}
      />
    </div>
    </FightPage>
  );
}

/** Whether it is won, on its page: from the blow that decides it, or from the slam of the door where that is what does. */
const isWon = (m: Model): boolean => m.shell.decided?.how === "won" || fightWon(m);

/**
 * The fight's keys: E presses the next-video disc, H holds the door while the pack offers it; each key is named in its
 * control's tooltip (cage.tsx `Ends`). Never while the run's introduction stands over the fight.
 */
export const fightKeys: Keys = (e, m, send) => {
  if (m.shell.intro) return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const k = e.key.toLowerCase();
  const key = k === "e" ? endTurnKey(m.legal) : k === "h" ? holdKey(m.legal) : null;
  if (key === null) return false;
  if (isWon(m)) {
    send({ kind: "skip" });
    return true;
  }
  // A key pressed again while the turn was ending ends no second turn (cage.tsx `endTaken`).
  if (endKeyStale(e.timeStamp)) return true;
  send({ kind: "act", key: endSends(m.obs, key) });
  endKeyTaken();
  return true;
};
