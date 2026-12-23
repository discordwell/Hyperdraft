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

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Game, Observation } from "../../../packages/core/src/index.ts";
import { goldText } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, FigureId, Intent, Legal, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { GLYPH_WINDOW } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Card, useCardPicture } from "./pictured.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { OVER_FINGER, REFUSES, refusals, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { StatusRow } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TAKES_CLICKS, TIP_OVER, TIP_SPARE, focusQuietly, tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { inputKind, useInputKind } from "../../../packages/shell/src/app/input.ts";
import type { HandKey } from "../../../packages/shell/src/ui/hand/now.ts";
import { HAND_KEYS, takeHandKeys } from "../../../packages/shell/src/ui/hand/now.ts";
import { keyDoes } from "../../../packages/shell/src/ui/hand/keys.ts";
import { wornBy } from "./plate-signs.ts";
import { CAGE_BODY } from "./shares.ts";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { openWhy } from "../../../packages/shell/src/wiki/store.ts";
import { foePage } from "./wiki.tsx";
import { game } from "../content/index.ts";
import { eatsPorridge, holdsOne, holdsWholeDeck } from "../mechanics/cage/deals.ts";
import { NOT_TWICE } from "../mechanics/cage/foes/head.ts";
import { REFUSED, nameList, numberWord } from "../mechanics/cage/words.ts";
import { signText } from "../mechanics/cage/foes/words.ts";
import { slotsOf } from "../mechanics/cage/row.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import { behindCount, behindTip, lastCaseOf, moreAhead } from "./behind.ts";
import { lensGrown, look } from "./art.tsx";
import { CageCounts, CagePairs, CagePlate, Count, DareChips, ForfeitFlies, DoorWay, Ends, NextUp, ThingLine, aimSays, asksOf, breakPreview, cardSays, endKeyStale, endKeyTaken, freeNow, nothingLeft, picksOn, playNow, shutInSays, signMarks, WARN, barsMore } from "./cage.tsx";
import { OfferFan } from "./offer.tsx";
import type { Door, HisCell, Inside } from "./door.tsx";
import { CageBars, CellGoes, CellLeft, Slammed, useCounted } from "./door.tsx";
import type { Tally } from "./pay.tsx";
import { CagePay, CellPay, CountPay } from "./pay.tsx";
import { Mores, RungTag, idleSign, sleeps } from "./one-hand.tsx";
import { Twice } from "./twice.tsx";
import type { Dress, Said } from "./dress.tsx";
import { DRESS, INKS, MARK, TIMELINE_H, givenBack } from "./dress.tsx";
import { FallenSpots } from "./fallen.tsx";
import { BOSSES_LATER, gameAt } from "./acts.ts";
import { lastDoor, slamFor } from "./last-door.ts";
import { DeckItem, deckCount, deckSays } from "./bag.tsx";
import { DeskBar } from "./desk-bar.tsx";
import { Finder, Shade } from "./finder.tsx";
import { UNDER_RAIL } from "./hang.ts";
import { HEAD, LOOK } from "./look.ts";
import { HANGS, HUNG_CSS, Peg, Rail, comesForward, hangs, useSwings } from "./rail.tsx";
import type { Raised } from "./raised.tsx";
import { Fingers, Rot, behindAt } from "./behind.tsx";
import { FitsMark, fitsSlip } from "./slip.tsx";
import { RaisedFace, raiseLine, raisedOf, tookPress } from "./raised.tsx";
import type { CageTold, BeastObs, CageThing, CageView, CageTurn, GlyphName, Healed, Healer, Keys, Model, Over, PlayPreview, Shape, ThingStand } from "./shape.tsx";
import { CONTROL, DRAWER, DROP, HERO, SIGN_GLYPH, TAKES_THING, VALUE, ZONE, lostBy, thingFigure, barsDrawn } from "./shape.tsx";
import { BarOff, StripEnd } from "./black-bar.tsx";
import type { Signed, SignsProps } from "./signs.tsx";
import { OnLens } from "./on-lens.tsx";
import { OwnDoor, doorsHeld } from "./own-door.tsx";
import { CLERKS_IN, ComesBack, CutStamp, OVER_IT, StaysNote, TimesOver, TypedKey, WishMark, clerksIn, cutOf, endsHeld, landsOn, missedBy, overAgain, Signs, sureOf, typedCard, wishOf } from "./signs.tsx";
import { CHALK, Loud, PALETTE, TAG_ABOVE, TAG_OVER } from "./skin.tsx";
import { floorOf, litBy } from "./skin/brush.ts";
import { inFront } from "./skin/front.ts";
import { chapterAct } from "./seam.ts";
import { asWho } from "./who.ts";
import type { HandSlot } from "../../../packages/shell/src/ui/hand.ts";
import type { CardNumber, Comer, FightLayout, HandCard, Stand } from "./table.tsx";
import { INTENT_REACH, INTENT_ROOM, atTheDoor, OUT_CARD, SLOT, HAND_WORDS, hoverSays, betOf, cageOf, cagedOf, cellGroups, cameIn, caughtByEvery, chipNumber, comersOf, comingOf, dialOf, encounterOf, enemyShown, faceOf, fallenOf, fightCut, fightLayout, framedOf, handNumbers, heroPlate, intentOf, keeperOf, lineOf, loudBesideTitle, loudFace, signAfter, withTaken, pageObs, pickOf, presentedHand, revealed, roomNow, sizeOf, stageDress, standing, thingNow, turnShown, slotOf, cardNumbers, cardGlyph, carriedOff, wonByThisStep, changing, hisCell, ownKey, unfolding, cellBox, figureWidth } from "./table.tsx";
import { FRESH_GROUND, NOW_MARK } from "./phone/marks.tsx";
import { useSaid } from "./phone/words.tsx";
import { RoomLight } from "./room-light.tsx";
import { comesInDark } from "./all-along.ts";
import { Lamps } from "./lamps.tsx";
import { awaited } from "./quiet.ts";
import { staysUp } from "./skin/no.ts";
import { Tape } from "./tape.tsx";
import { ScriptOver, inCut, GateSays } from "./script-stage.tsx";
import { Fear, lowPlate } from "./low-health.tsx";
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

/** An end of the turn the pack offers now, by its payload (`press`, `hold`): its key, or null while it is not legal. */
export function endKey(legal: readonly Legal<Shape>[], payload: "press" | "hold"): ActionKey | null {
  return legal.find((l) => l.action.t === "endTurn" && l.action.payload === payload)?.key ?? null;
}

/** The next-video disc's end of the turn: the press (`endTurn:press`), legal in every turn of a fight. */
export const endTurnKey = (legal: readonly Legal<Shape>[]): ActionKey | null => endKey(legal, "press");

/**
 * The ends of the turn the page draws: those of the turn it shows that the player can take now. Regression
 * (screen.pending-choice, T7 r10, 2026-12-14): while a held door or a burst played out, the turn shown still offered
 * HOLD DOOR, which the turn after no longer did, so it stood disabled with nothing on the screen saying why.
 */
export const endsNow = (turn: Pick<CageTurn, "ends">, legal: readonly Legal<Shape>[]): CageTurn["ends"] => turn.ends.filter((e) => legal.some((l) => l.key === e.key));

/** The held door's end of the turn (`endTurn:hold`): legal only while the cage is short and holding would not end the run. */
export const holdKey = (legal: readonly Legal<Shape>[]): ActionKey | null => endKey(legal, "hold");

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
  // Regression (2026-12-22): the Thing in Gold hands his first card of the turn back, and the card was said to leave the
  // hand all the same. Where only some of a card's plays come back, it says what the others do.
  const back = (key: ActionKey): boolean => {
    const wish = wishOf(turn?.previews[key]?.does ?? [], h.uid);
    return wish !== null && "back" in wish;
  };
  const gone = plays.filter((p) => !back(p.key));
  return costSays(h, plays, enc) ?? { what: gone.length === 0 ? "stays" : "leaves", of: `card:${h.uid}`, n: null, on: (gone.length === 0 ? plays : gone).map((p) => p.key) };
}

/**
 * What a hand card says while the engine waits on a choice from the hand (Give It Away's card put back on top): the
 * card picked leaves the hand, on the action that picks it, which the generated sweep holds to the step. None when it is
 * no answer to the choice.
 */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/**
 * The play a card dropped on a figure (or on the stage) makes: a card with no target plays wherever it lands on the stage,
 * and so does a card that needs a target with one thing to go to. With a choice of things, dropped on the floor it stays
 * picked up (`up`), its places shown, as the shell's hand does (the coordinator, 2026-12-22); on a thing it can't go to it
 * says why. Regression (ADDENDUM 11, 2026-12-19): with one thing standing, a card that takes it dropped on the
 * floor beside it was refused, with words about the cage.
 */
export function dropKey(legal: readonly Legal<Shape>[], card: number, target: string | null): { readonly key: ActionKey } | { readonly up: true } | { readonly why: string } | null {
  const plays = playsOf(legal, card);
  if (plays.length === 0 || target === null) return null;
  const free = plays.find((p) => p.target === null);
  if (free !== undefined) return { key: free.key };
  const aimed = plays.find((p) => p.target !== null && DROP.thing(p.target) === target);
  if (aimed !== undefined) return { key: aimed.key };
  // LN503 (the owner's rule, 2026-12-19): a card that takes a thing, with one thing to go to, dropped anywhere on the
  // stage is played on it.
  if (target === DROP.stage) return plays.length === 1 ? { key: plays[0]!.key } : { up: true };
  return { why: "Drop it on a thing that's loose: one in the cage can't be picked." };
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
export const PRIZE_LINE = `A won fight pays each cell the square of what it holds: three in one pay 9. A Hard fight pays ${goldText(game.content.economy.gold.elite)} more, and the boss of each floor but the last ${goldText(game.content.economy.gold.boss)} more. A dare won pays what it names. Spend it at a shop.`;
export const MAP_LINE = "Every room on this floor, and the ways between them.";

/** A trophy's room on the bar: its picture (the shell's ThingHeld, 24) and the gap after it. */
const TROPHY_GAP = 4;
export const TROPHY_SLOT = 24 + TROPHY_GAP;

/**
 * How many trophies the bar draws one by one in `room` px, the rest folded into one chip that takes a trophy's room:
 * every one where all fit, else as many as leave the chip its room. Regression (G2 r1 p1, the looker-screen,
 * 2026-12-17): the trophies stood in one row that never wrapped, so at 1024 by 768 a seventh pushed Settings off the
 * window's edge, a tenth the map, and fifteen the deck and the cells.
 */
export function trophiesShown(total: number, room: number, slot = TROPHY_SLOT): number {
  // k pictures stand k slots less the last one's gap.
  if (total * slot - TROPHY_GAP <= room) return total;
  return Math.max(0, Math.min(total - 1, Math.floor((room + TROPHY_GAP) / slot) - 1));
}

/**
 * How many the bar goes on drawing where it draws `shown` now: as many while that is right for its `room` to half a px.
 * A count is drawn, measured and drawn again, so one that a rounding could turn back would never come to rest.
 */
export function trophiesKept(shown: number, total: number, room: number): number {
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
 * before the page is painted, and again when the bar's width changes. The bar keeps the chip its room (desk-bar.tsx).
 */
export function Held(props: { readonly o: Observation }) {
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
    <span ref={ref} data-region="relics" className="row" style={{ gap: TROPHY_GAP, alignItems: "center", flexWrap: "nowrap", flex: "none" }}>
      {relics.slice(0, n).map((r) => (
        <ThingHeld key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} />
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
export function moreTrophiesTip(rest: readonly { readonly relic: string; readonly name: string; readonly text: string }[], all: number): TipWords {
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
    <span {...tip} role="img" aria-label={`${props.rest.length} more trophies`} data-held-more={props.rest.length} className="display" style={{ display: "inline-grid", placeItems: "center", width: 24, height: 24, flex: "none", borderRadius: 12, fontSize: "var(--fs-sm)", border: "var(--stroke-hair) solid var(--line)", whiteSpace: "nowrap" }}>
      +{props.rest.length}
    </span>
  );
}

/** The hard rooms walked past (behind.ts): their count in the run bar, with what it means behind a hover. */
export function LeftBehind(props: { readonly o: Observation }) {
  const g = gameAt(props.o);
  const n = behindCount(g, props.o);
  if (n === null) return null;
  return <BarItem glyph="left" n={n} valueOf={VALUE.left} label={`Hard rooms walked past: ${n}`} tip={behindTip(n, moreAhead(g, props.o))} />;
}

// ---- small parts -------------------------------------------------------------------------------------------------------

/** Where his plate's row of statuses stands, under its health row (the shell's Plate: 3 padding, a 22 row, a 5 gap, 27 tall). */
export const plateRowOf = (plate: Rect): Rect => ({ x: plate.x + 6, y: plate.y + 30, w: plate.w - 12, h: 27 });

/**
 * Where his dares stand: one dare, while he has no status, on his plate's row of statuses, which is his and stood empty;
 * else over his plate, as before. Regression (G2 r1 p1, the looker-screen, 2026-12-17): the dare's chip stood on his feet,
 * over his figure, above a plate whose row of statuses stood empty in every fight.
 */
export function daresAt(l: Pick<FightLayout, "heroPlate" | "dares">, statuses: number, chips: number): Rect {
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

/**
 * A count's glyph name written under it while the NAMES setting is on, as the shell's intent and status chips do: the
 * piles, the cards played, a hand card's numbers. Regression (round 1's looker-screen and first-timer, 2026-12-11): with
 * NAMES on, the piles stayed unnamed.
 */
export function NamedUnder(props: { readonly glyph: GlyphName; readonly name?: string; readonly children: ReactNode }) {
  const labels = useSnap().shell.settings.labels;
  const title = useGlyphTitle(props.glyph);
  if (!labels) return <>{props.children}</>;
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
      {props.children}
      <span className="small" data-label-of={props.glyph} style={{ fontSize: 11, whiteSpace: "nowrap" }}>
        {props.name ?? title}
      </span>
    </span>
  );
}

/** What a card held or pointed at would make a number (`PlayPreview`): drawn after it, dashed, and never read as the number. */
export function Ghost(props: { readonly n: number; readonly style?: CSSProperties }) {
  return (
    <span data-preview="" style={{ fontSize: "0.8em", padding: "0 3px", border: `1.5px dashed ${CHALK}`, borderRadius: 4, color: "inherit", ...props.style }}>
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

/** A pile's words behind its hover (2.2: five a turn, no energy; a card played stays out until the turn ends). */
export const PILE_TIPS = {
  draw: { title: "Draw pile", line: "Cards still to draw. You draw five each turn." },
  discard: { title: "Discard pile", line: "Cards from earlier turns. It's shuffled into a new draw pile when that runs out." },
  played: { title: "Cards played this turn", line: "A card you play stays out until the turn ends, then goes to the discard pile. No card is played twice in a turn, unless something gives it back to you." },
  exhausted: { title: "Used up", line: "Cards used up this fight. They come back for the next one." },
  box: { title: "In the box", line: "They come back to your hand as your next turn starts, besides your five.", open: "The cards left in your hand go in it as your turn ends. They come back as your next turn starts, besides your five." },
} as const;

/** A pile's words in this run (mechanics/cage/deals.ts): a deal that changes when a pile's cards come back says so here. */
export function pileTip(pile: keyof typeof PILE_TIPS, g: Game): TipWords {
  const words = PILE_TIPS[pile];
  if (pile === "discard" && holdsWholeDeck(g)) return { ...words, line: "What you have played. It comes back once nothing you hold can be played, even if that is in the next fight." };
  if (pile === "exhausted" && holdsWholeDeck(g)) return { ...words, line: "Cards used up this fight. They start the next one in the discard pile." };
  if (pile === "draw" && holdsOne(g)) return { ...words, line: "Cards still to come up. The next one does as you play the card you hold." };
  if (pile === "exhausted" && eatsPorridge(g)) return { ...words, line: "Cards used up this fight. The ones you played are out of your deck for good." };
  return words;
}

/** What a press on a pile that opens says after its words. */
export const PILE_OPENS = "Click it to see its cards.";

/** The cards he can still play this turn, of how many, where his deck is his hand and the pack says how many (`playsPerTurn`); null in any other run. */
export function playsLeft(g: Game, enc: { readonly plays: { readonly played: number; readonly limit: number } | null } | null): { readonly left: number; readonly limit: number } | null {
  return enc?.plays == null || !holdsWholeDeck(g) ? null : { left: Math.max(0, enc.plays.limit - enc.plays.played), limit: enc.plays.limit };
}

/** Its words behind its hover. */
export const playsLeftTip = (left: number, limit: number): TipWords => ({ title: left === 0 ? "No more cards this turn" : `${left} more ${left === 1 ? "card" : "cards"} this turn`, line: `You can play ${limit} cards a turn, and what you do not play stays in your hand.` });

/** The cards left to play this turn, in the draw pile's place: his whole deck is in his hand, so there is nothing to draw. */
function PlaysLeft(props: { readonly left: number; readonly limit: number; readonly rect: Rect }) {
  const words = playsLeftTip(props.left, props.limit);
  const tip = useSaid(words);
  return (
    <span {...tip} data-zone={ZONE.draw} role="img" aria-label={words.title} className="display" style={{ ...at(props.rect), display: "inline-flex", alignItems: "center", fontSize: "var(--fs-xl)" }}>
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
 * blank. The draw and discard piles open a drawer of their cards while they hold one (`send`). Regression (G2 r1 p1, the
 * looker-rules, 2026-12-17): a click on either did nothing, so what was left to draw or had gone by was never seen.
 */
function Pile(props: { readonly pile: keyof typeof PILE_NAMES; readonly words: TipWords; readonly n: number | null; readonly rect: Rect; readonly send?: (() => void) | undefined }) {
  const opens = props.send !== undefined && props.n !== null && props.n > 0 ? props.send : undefined;
  const words = { title: props.words.title, line: opens === undefined ? props.words.line : `${props.words.line} ${PILE_OPENS}` };
  const tip = useSaid(words);
  const field = VALUE[props.pile];
  const style: CSSProperties = { ...at(props.rect), display: "inline-flex", alignItems: "center", fontSize: "var(--fs-xl)", ...(props.pile === "played" || props.pile === "exhausted" ? { opacity: 0.85, fontSize: "var(--fs-lg)" } : {}) };
  const label = props.n === null ? words.title : `${words.title}: ${props.n}`;
  const body = (
    // The name stands under the glyph and its count together, so it never pushes the count out of the piles' column.
    <NamedUnder glyph={props.pile} name={PILE_NAMES[props.pile]}>
      <span data-pile-count="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <Glyph name={props.pile} size={props.pile === "draw" || props.pile === "discard" ? 26 : 22} />
        {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={field}>{props.n}</span>}
      </span>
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

/** How far up the picture its floor goes into the dark under the hand, in design px. */
const FLOOR_MELTS = 44;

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
  trade: { asks: "DISCARD", under: "Then draw that and one", title: "Trade cards in", line: "Pick a card from your hand to discard it, as many as the count, or DONE to stop. Then you draw as many as you discarded, and one more." },
  box: { asks: "IN THE BOX", under: "Back next turn", title: "Put a card in the box", line: "Pick a card from your hand, or DONE to stop. It comes back to your hand as your next turn starts, besides your five." },
};

/**
 * The pending choice's prompt (Give It Away's card back on top of the draw pile, core's topdeck pause; the cards Read Me
 * the Rules trades in), drawn where the ends of the turn stand and never over the hand, and never drawn as the end of the
 * turn (L100): what to pick, how many are left, and where the card goes (T3-noise-count (2)).
 */
export function ChoicePrompt(props: { readonly choice: HandChoice; readonly spot: Rect; readonly giving?: CageView["giving"] | undefined; readonly oneRow?: boolean }) {
  const oneRow = props.oneRow === true;
  return (
    <>
      {/* On a phone it stands over the room's picture, whose lamps and signs showed through its letters. */}
      {oneRow && <span aria-hidden="true" style={{ ...at(props.spot), pointerEvents: "none", background: `linear-gradient(90deg, transparent 12%, ${PALETTE.caption} 34%, ${PALETTE.caption} 66%, transparent 88%)` }} />}
      {props.giving === undefined ? <PickPrompt choice={props.choice} spot={props.spot} oneRow={oneRow} /> : <GivingPrompt giving={props.giving} left={props.choice.remaining} spot={props.spot} oneRow={oneRow} />}
    </>
  );
}

/** Regression (2026-12-23): a choice he may stop early said "USE UP 2", which reads as a must where the card says "as many as 2". */
function PickPrompt(props: { readonly choice: HandChoice; readonly spot: Rect; readonly oneRow: boolean }) {
  const upTo = props.choice.choice === "exhaustFromHand" && props.choice.must !== true;
  const says = CHOICE_SAYS[props.choice.own?.ev ?? props.choice.choice]!;
  const tip = useTip({ title: says.title, line: says.line }, { focusable: false });
  return (
    <span {...tip} data-region="choice" className="display" style={{ ...at(props.spot, { height: undefined }), display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center" }}>
      <span data-words="prompt" style={{ display: "flex", flexDirection: props.oneRow ? "row" : "column", columnGap: 10, fontSize: "var(--fs-lg)", lineHeight: 1.15 }}>
        {upTo && <span>{says.asks}</span>}
        <span>
          {upTo ? "UP TO" : says.asks} <span data-value-of="choice-left">{props.choice.remaining}</span>
        </span>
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
 * The prompt of a card that takes as many cards as he likes and is as loud as he gives (Down the Chute; the cards round,
 * 2026-12-22): its Loud and the cards it draws, as they would be were he to stop here, so each card given is seen to
 * raise both. `oneRow`: on a phone, whose things' moves stand under the prompt.
 */
function GivingPrompt(props: { readonly giving: NonNullable<CageView["giving"]>; readonly left: number; readonly spot: Rect; readonly oneRow: boolean }) {
  const { loud, draw } = props.giving;
  const said = `Stop now and this card is ${loud === 0 ? "quiet" : `Loud ${loud}`} and draws you ${draw === 1 ? "a card" : `${draw} cards`}.`;
  const tip = useTip({ title: "Use up any cards", line: `Pick as many cards from your hand as you like to use up for this fight. ${said}` }, { focusable: false });
  return (
    <span {...tip} data-region="choice" aria-label={said} className="display" style={{ ...at(props.spot, { height: undefined }), display: "flex", flexDirection: props.oneRow ? "row" : "column", alignItems: "center", justifyContent: "center", gap: props.oneRow ? 14 : 4, textAlign: "center" }}>
      <span data-words="prompt" style={{ fontSize: "var(--fs-lg)" }}>
        USE UP ANY OF <span data-value-of="choice-left">{props.left}</span>
      </span>
      <span data-giving={`${loud}/${draw}`} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-lg)", lineHeight: 1 }}>
        <Glyph name={loud === 0 ? "quiet" : "loud"} size={22} />
        {loud > 0 && loud}
        <span style={{ width: 6 }} />
        <Glyph name="draw" size={22} />
        {draw}
      </span>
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
  if (by === "rest") return { glyph: "rest", said: "Rest", label: (n) => `Healed ${n}. Go on`, line: (n) => `You healed ${n}.`, chip: (n) => `Healed ${n}`, note: "Rest", noteLine: (n) => `A Rest room on the way healed ${n}.` };
  if (by === "acts") return { glyph: "health", said: "You healed between acts.", label: (n) => `You healed ${n} between acts. Go on`, line: (n) => `You healed ${n} between acts.`, chip: (n) => `Healed ${n} between acts`, note: "Between acts", noteLine: (n) => `You healed ${n} between acts.` };
  if (by === "other") return { glyph: "health", said: "You healed.", label: (n) => `You healed ${n}. Go on`, line: (n) => `You healed ${n}.`, chip: (n) => `Healed ${n}`, note: "Healed", noteLine: (n) => `You healed ${n}.` };
  const name = by.bonus;
  return { glyph: "liked", said: `Bonus: ${name}`, label: (n) => `${name}: you healed ${n}. Go on`, line: (n) => `You took the bonus, ${name}, and healed ${n}.`, chip: (n) => `${name}: healed ${n}`, note: `Bonus: ${name}`, noteLine: (n) => `You took the bonus and healed ${n}.` };
}

/**
 * A heal the step took on its way to this page (slice.tsx `healedOf`): what healed him and how much. The run page draws
 * its own; a reward, a shop, or a fight the core went on to through a one-way Rest draws this. Regression (round 1's looker-screen,
 * 2026-12-11): a Rest passed on the way into a fight healed 45 to 66 with no word on any page.
 */
export function RestedNote(props: { readonly heal: Healed | null; readonly style?: CSSProperties }) {
  const words = healedWords(props.heal?.by ?? "other");
  const n = props.heal?.heal ?? 0;
  const tip = useTip({ title: words.note, line: words.noteLine(n) });
  if (props.heal === null) return null;
  return (
    <span {...tip} data-rested={String(n)} role="img" aria-label={words.chip(n)} className="display" style={{ ...RESTED_CHIP, gap: 8, fontSize: "var(--fs-lg)", ...props.style }}>
      <Glyph name={words.glyph} size={26} />
      <span>+{n}</span>
    </span>
  );
}

/**
 * The forfeits owed from the last fight that landed as this one began (the run's `owed`), on the fight's first turn, on
 * a chip of paper by his plate: what each took, or that the Stunt Mat took the first. Regression (round 1's first-timer,
 * 2026-12-12): a forfeit owed from a dare lost as a room cleared landed at the next fight's first turn, 55 health became
 * 48, and nothing on the screen said why.
 */
export function forfeitLanded(o: Pick<BeastObs, "owed">, dare: Pick<DareView, "mat"> | null, turn: number): { readonly n: number; readonly line: string } | null {
  const owed = o.owed ?? [];
  if (turn !== 1 || owed.length === 0) return null;
  const matTook = dare?.mat === false;
  const took = matTook ? owed.slice(1) : owed;
  const n = took.reduce((a, b) => a + b, 0);
  const what = owed.length === 1 ? "The forfeit of the dare you lost last fight" : "The forfeits of the dares you lost last fight";
  if (matTook) return { n, line: n === 0 ? `${what} landed as this fight began, and the Stunt Mat took it.` : `${what} landed as this fight began. The Stunt Mat took the first, and the rest cost ${n} health.` };
  return { n, line: `${what} landed as this fight began: ${n} health.` };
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
      {/* The Stunt Mat took it all: its trophy, never "−0" (round 1's looker-screen, 2026-12-12). */}
      {props.landed.n === 0 ? <Glyph name="trophy" size={20} /> : <span>−{props.landed.n}</span>}
    </span>
  );
}

/**
 * The bars the last fight's won dares put up as this one began (the run's `ahead`; the cards round, 2026-12-22), on the
 * fight's first turn, on the note a landed forfeit has: the bars stand on the cage's plate, and this says whose they are.
 */
export function aheadUp(o: Pick<BeastObs, "ahead">, turn: number): { readonly n: number; readonly line: string } | null {
  const n = o.ahead ?? 0;
  return turn !== 1 || n === 0 ? null : { n, line: `A dare you won last fight put up ${n} bars as this one began.` };
}

export function AheadNote(props: { readonly up: { readonly n: number; readonly line: string } | null; readonly style?: CSSProperties }) {
  const tip = useTip({ title: "Dare won last fight", line: props.up?.line ?? "" });
  if (props.up === null) return null;
  return (
    <span {...tip} data-bars-ahead={String(props.up.n)} role="img" aria-label={props.up.line} className="display" style={{ ...RESTED_CHIP, gap: 6, fontSize: "var(--fs-lg)", ...props.style }}>
      <Glyph name="dare" size={20} />
      <Glyph name="bars" size={22} />
      <span>+{props.up.n}</span>
    </span>
  );
}

// ---- the hand's faces ------------------------------------------------------------------------------------------------------

/** The least size a hand card's words are drawn at: `HAND_WORDS` on a card larger than `SLOT`, else the face's own steps. */
const wordsLeast = (w: number): number | undefined => (w > SLOT.w ? HAND_WORDS : undefined);

/** How far a fanned card's whole face is drawn above its spine, in design px, when it is shown (the peek). */
const PEEK_LIFT = 44;

/**
 * How far a spine picked to aim rises out of the fan, in design px (`liftOf`): its title stands above its neighbours,
 * and its top stays under the row of lines under the figures' feet, whose marks (the pick, the Fright it would make)
 * are what the player reads while aiming it.
 */
export const PICK_LIFT = 24;

/**
 * Which hand card shows its whole face above its slot (`Peek`), by its slot in the row, or -1: the card pointed at or
 * focused, where its slot draws it by its spine or narrower than a card's size. A card picked to aim and no longer
 * pointed at draws no peek: a spine picked rises in its own slot (`liftOf`), and a card drawn whole stays as it is,
 * drawn picked. Regressions (screen.hand-veiled): at 1024 by 768 A Hundred Days, picked, lay under its own peek, none of
 * it in sight on a play turn at rest (T7 r10, 2026-12-15, for a narrow card); and a spine picked did the same, the peek
 * over its neighbours too (LN400, G2 r1, 2026-12-17: Duck 7% in sight).
 */
export function peekOf(pointed: number | null, aim: number | null, slots: readonly HandSlot[], inSlot: readonly ({ readonly uid: number } | undefined)[]): number {
  void aim;
  if (pointed === null) return -1;
  const i = inSlot.findIndex((x) => x?.uid === pointed);
  return i >= 0 && (slots[i]?.spine === true || (slots[i]?.w ?? SLOT.w) < SLOT.w) ? i : -1;
}

/** How far a whole card of the hand comes up off the table, design px: under the pointer, and picked up by a click. */
const UP = { pointed: 10, picked: 18 } as const;
/**
 * A card that is up, within 100 ms (asked 2026-12-23). Its place keeps the pointer, so it never sinks from under one at its
 * foot. `astray`: picked, and the pointer is on what it can't go to, so it stands grey.
 */
const standsUp = (px: number, astray = false): CSSProperties => ({ position: "absolute", inset: 0, transition: "transform 90ms ease-out, filter 90ms ease-out", ...(astray ? { filter: "grayscale(1) brightness(0.72)" } : {}), ...(px === 0 ? {} : { transform: `translateY(${-px}px)` }) });

/**
 * The slot of a card picked to aim that the fan draws by its spine, or -1: it rises out of the fan by `PICK_LIFT`, so its
 * name and the top of its face stand above its neighbours, which keep their own places and stay in sight (LN400).
 */
export function liftOf(aim: number | null, slots: readonly HandSlot[], inSlot: readonly ({ readonly uid: number } | undefined)[]): number {
  if (aim === null) return -1;
  const i = inSlot.findIndex((x) => x?.uid === aim);
  return i >= 0 && slots[i]?.spine === true ? i : -1;
}

/**
 * A fanned card's whole face, drawn above its slot while it is pointed at or focused, or picked while drawn by its spine.
 * It takes no pointer, and every tooltip stands clear of it (`data-tip-clear`, the shell's Tip.tsx `placeTip`).
 * Regression (T7 r10 p1, looker-screen 4, 2026-12-15): at 1024 a narrow Jump Scare's own tooltip opened over its peek's
 * words, so the card could not be read while pointed at.
 */
export function Peek(props: { readonly card: HandCard; readonly slot: { readonly x: number; readonly y: number }; readonly room: number; readonly size?: { readonly w: number; readonly h: number }; readonly o: Observation | null }) {
  const { w, h } = props.size ?? CARD;
  const left = Math.max(0, Math.min(props.room - w, props.slot.x));
  return (
    <div data-peek="" data-tip-clear="" aria-hidden="true" style={{ position: "absolute", left, top: props.slot.y - PEEK_LIFT, width: w, height: h, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--shadow))" }}>
      <LoudOver face={faceOf(props.card, -1, props.o)} w={w} h={h}>
        <Card face={faceOf(props.card, -1, props.o)} w={w} h={h} zone="peek" playable={props.card.playable} kindWord={false} textLeast={wordsLeast(w)} />
      </LoudOver>
    </div>
  );
}

/** Whether a card is in flight on the effects overlay (the shell hides the card in its place while its copy flies). */
function useFlyingCard(uid: number): boolean {
  const fx = useStore().fx;
  const flying = () => fx.flying(uid);
  return useSyncExternalStore(fx.subscribe, flying, flying);
}

/**
 * A Loud chip drawn beside its card hides with it while the card flies. Regression (round 1's first-timer, 2026-12-12):
 * as the turn's cards went to the discard pile, their Loud chips hung in the empty hand band and read as cards to play.
 */
export const chipWhileFlying = (flying: boolean): CSSProperties => (flying ? { visibility: "hidden" } : {});

/**
 * Whether a narrow face's chips (its numbers, then its Loud chip) are drawn small to stand in one row: a row of them at
 * full size is wider than the face. Regression (round 1's looker-screen, 2026-12-12): at 1024 a card's bars, scare and
 * Loud chips wrapped to a second row, up over its glyph's foot.
 */
export function narrowChipsSmall(numbers: readonly CardNumber[], loud: number | null, w: number): boolean {
  const digits = (n: number | null): number => (n === null ? 0 : String(n).length);
  const chips = numbers.map((x) => 28 + chipNumber(x).length * 10 + (x.per !== undefined ? 15 : 0));
  if (loud !== null) chips.push(loud <= 0 ? 26 : 30 + digits(loud) * 11);
  return chips.reduce((a, c) => a + c, 0) + NARROW_CHIP_GAP * Math.max(0, chips.length - 1) > w - 4;
}

/**
 * The numbers a card shows in a machine's booth, `w` wide: all of them, or where they would stand over its name, none, and
 * its Loud alone. Regression (played under One More Crisp, 2026-12-22): The Unboxing's three chips covered half its name.
 */
export function boothNumbers(title: string, numbers: readonly CardNumber[], loud: number | null, w: number): readonly CardNumber[] {
  const wide = [...numbers.map((x) => 24 + chipNumber(x).length * 8 + (x.per !== undefined ? 13 : 0)), ...(loud === null ? [] : [26 + String(loud).length * 8])];
  let [rows, left] = [0, 0];
  for (const c of wide) {
    if (c > left) [rows, left] = [rows + 1, w - 4];
    left -= c + 2;
  }
  return rows + (title.length * 7 > w ? 2 : 1) <= 3 ? numbers : [];
}

/** The gap between a narrow face's chips. */
const NARROW_CHIP_GAP = 4;

/** A chip's height on a face, whole and small (`NumberChip`, skin.tsx `Loud`). */
const CHIP_H = { whole: 24, small: 20 } as const;
/** The room a bare face keeps under its marks, between their rows, and between them and its name's foot. */
// The foot keeps the marks above the next row's rarity tag, which hangs 14 px over a card from a row 6 below (skin.tsx
// `TAG_ABOVE`; views.tsx `deckFit`).
const MARKS_FOOT = 8;
const MARKS_GAP = 3;
const MARKS_CLEAR = 2;

/** A mark at a bare face's foot: one of its numbers, its Loud chip, or how many copies of it a drawer's face stands for. */
export type FaceMark = CardNumber | { readonly loud: number } | { readonly copies: number };

/** A chip's width on a face, whole or small: a number's glyph, what it writes and what it counts; the Loud chip's; the copies'. */
function chipWidth(x: FaceMark, small: boolean): number {
  const whole = "loud" in x ? (x.loud <= 0 ? 26 : 30 + String(x.loud).length * 11) : "copies" in x ? 22 + String(x.copies).length * 11 : 28 + chipNumber(x).length * 10 + (x.per !== undefined ? 15 : 0);
  return small ? Math.round(whole * 0.8) : whole;
}

/**
 * A bare face's marks (its numbers, its Loud chip, its copies) packed into rows across `w`, each in the first row with room for
 * it, at one size: the rows, and how tall they stand. A chip wider than the face alone still takes a row of its own.
 */
export function packMarks(marks: readonly FaceMark[], w: number, small: boolean): { readonly rows: readonly (readonly FaceMark[])[]; readonly tall: number } {
  const room = w - 4;
  const gap = small ? 2 : NARROW_CHIP_GAP;
  const rows: FaceMark[][] = [];
  const at: number[] = [];
  for (const x of marks) {
    const cw = chipWidth(x, small);
    const r = at.findIndex((was) => was + gap + cw <= room);
    if (r >= 0) {
      rows[r]!.push(x);
      at[r]! += gap + cw;
    } else {
      rows.push([x]);
      at.push(cw);
    }
  }
  const tall = rows.length === 0 ? 0 : rows.length * (small ? CHIP_H.small : CHIP_H.whole) + (rows.length - 1) * MARKS_GAP;
  return { rows, tall };
}

/** Where a bare face's picture stands, uncut, in px down the face. */
export type PictureAt = { readonly top: number; readonly foot: number };

/**
 * How a bare face draws its marks under its name, whose box ends `nameFoot` px down the face `h` tall: all of them whole,
 * then small; then without the Loud chip; then its copies alone; else none. What is left off is behind the face's hover,
 * as its rules are. The name is what a row of the deck is picked by, so it is never covered.
 *
 * Nor is the picture (`pic`): the marks go small to stand clear of it, then it gives them its foot (`window`, how tall it
 * is left), and where that leaves too little to tell it by, it is not drawn. Regression (the player of whole runs,
 * 2026-12-22): "4" and "5" lay over the pictures of the deck list.
 */
export function bareMarks(marks: readonly FaceMark[], w: number, h: number, nameFoot: number, pic: PictureAt | null = null): { readonly small: boolean; readonly rows: ReturnType<typeof packMarks>["rows"]; readonly window: number } | null {
  const foot = (tall: number): number => h - MARKS_FOOT - tall - MARKS_CLEAR;
  const clear = Math.max(nameFoot, pic?.foot ?? 0);
  for (const small of [false, true]) {
    const p = packMarks(marks, w, small);
    if (foot(p.tall) >= clear) return { small, rows: p.rows, window: clear - (pic?.top ?? 0) };
  }
  if (pic !== null) {
    const p = packMarks(marks, w, true);
    const window = foot(p.tall) - pic.top;
    if (window >= GLYPH_WINDOW) return { small: true, rows: p.rows, window };
  }
  const quiet = marks.filter((x) => !("loud" in x));
  const copies = marks.filter((x) => "copies" in x);
  for (const set of [marks, quiet, copies]) {
    if (set.length === 0) continue;
    for (const small of [false, true]) {
      const p = packMarks(set, w, small);
      if (foot(p.tall) >= nameFoot) return { small, rows: p.rows, window: 0 };
    }
  }
  return null;
}

/**
 * What a face drawn without its rules does, as the glyphs and numbers its rules print (`cardNumbers`), then its Loud
 * chip (`loud`, a face whose title has no room for it), packed in rows at its foot under its name (`bareMarks`), as a
 * narrow hand card shows them. Regression (G2 r1 p1, the looker-screen, 2026-12-17): the deck drawer, the Shop's deck row and
 * a crowded Ruth's page drew each card as its name, its glyph and an empty words box, which read as a card whose words
 * failed to draw. Regression (G2 r2 p0, the looker-screen 1, 2026-12-17): the numbers stood at a fixed place over a
 * Loud chip of their own, and on a face whose name took three lines they covered it ("Jump Scare" and "Hello,
 * Everybody!" on the Shop's deck row at 1280 by 720; most names with a deck of 30 at 1024 by 768).
 */
export function FaceNumbers(props: { readonly marks: NonNullable<ReturnType<typeof bareMarks>>; readonly loud: CardFace | null }) {
  const { marks } = props;
  if (marks.rows.length === 0) return null;
  return (
    <span data-face-numbers="" data-marks-small={marks.small ? "" : undefined} style={{ position: "absolute", left: 0, right: 0, bottom: MARKS_FOOT, display: "flex", flexDirection: "column", alignItems: "center", gap: MARKS_GAP, pointerEvents: "none", color: "var(--on-card)" }}>
      {marks.rows.map((row, r) => (
        <span key={r} style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: marks.small ? 2 : NARROW_CHIP_GAP, flexWrap: "nowrap" }}>
          {row.map((x, i) =>
            "copies" in x ? (
              <Copies key={i} n={x.copies} small={marks.small} />
            ) : "loud" in x ? (
              <span key={i} style={{ pointerEvents: "auto" }}>
                <NamedUnder glyph="loud">
                  <Loud face={props.loud!} small={marks.small} />
                </NamedUnder>
              </span>
            ) : (
              <span key={i} aria-hidden="true" style={{ display: "contents" }}>
                <NumberChip x={x} small={marks.small} />
              </span>
            ),
          )}
        </span>
      ))}
    </span>
  );
}

/**
 * How many copies of a card a drawer's face stands for, among its marks at its foot. Regression (G2 r2 p0, the
 * looker-screen 2, 2026-12-17): a badge on the face's corner stood under the next row's rarity tag ("×3" read as a tag
 * and a 3) and over the face's own last chip.
 */
export function Copies(props: { readonly n: number; readonly small?: boolean }) {
  const small = props.small === true;
  return (
    <span className="display" data-copies-chip={props.n} aria-label={`${props.n} copies`} style={{ display: "inline-flex", alignItems: "center", height: small ? CHIP_H.small : CHIP_H.whole, padding: small ? "0 5px" : "0 7px", boxSizing: "border-box", borderRadius: 12, background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", fontSize: small ? 14 : 17, lineHeight: 1 }}>
      ×{props.n}
    </span>
  );
}

/** One of a narrow face's or a spine's numbers: its glyph, its number, and what a scaler counts. A number its count makes now (`now`) is underlined, on the phone's tab too (phone/marks.tsx), so the ones that move are told from the printed. */
function NumberChip(props: { readonly x: CardNumber; readonly small: boolean }) {
  const { x, small } = props;
  return (
    <span data-card-number={x.glyph} data-now={x.now} data-fresh={x.fresh} className="display" style={{ display: "inline-flex", alignItems: "center", gap: small ? 1 : 2, height: small ? 20 : 24, padding: small ? "0 4px 0 2px" : "0 5px 0 3px", borderRadius: 12, background: x.fresh ? FRESH_GROUND : "var(--chip)", color: "var(--on-chip)", border: "var(--stroke-hair) solid var(--chip-frame)", fontSize: small ? 14 : 17, lineHeight: 1 }}>
      <Glyph name={x.glyph} size={small ? 13 : 16} />
      {x.now ? <span style={NOW_MARK}>{chipNumber(x)}</span> : chipNumber(x)}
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
  const f = loudFace(props.face);
  const flying = useFlyingCard(f.uid);
  const small = narrowChipsSmall(props.numbers, f.cost, props.w);
  return (
    <span data-narrow-card="" data-flies="" style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      <Card face={{ ...f, text: "", cost: null }} w={props.w} h={props.h} zone={props.zone ?? ZONE.hand} playable={props.playable} kindWord={false} tips={props.zone === undefined} selected={props.selected} says={props.says} onPointerDown={props.onPointerDown} />
      {(f.cost !== null || props.numbers.length > 0) && (
        <span data-narrow-loud="" data-narrow-small={small ? "" : undefined} style={{ position: "absolute", left: 0, right: 0, bottom: Math.round(props.h * 0.1), display: "flex", justifyContent: "center", alignItems: "flex-start", gap: small ? 2 : NARROW_CHIP_GAP, flexWrap: "wrap", pointerEvents: "none", color: "var(--on-card)", ...chipWhileFlying(flying) }}>
          {props.numbers.map((x, i) => (
            <NamedUnder key={i} glyph={x.glyph}>
              <NumberChip x={x} small={small} />
            </NamedUnder>
          ))}
          {f.cost !== null && (
            <span style={{ pointerEvents: "auto" }}>
              <NamedUnder glyph="loud">
                <Loud face={f} small={small} />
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
    <span style={{ display: "grid", placeItems: "center", boxSizing: "border-box", width: w, height: h, overflow: "hidden", borderRadius: 4, border: "2px solid var(--card, var(--paper))", background: "var(--card, var(--paper))", color: "var(--on-card, var(--ink))" }}>
      {art !== null ? <Art artKey={art} w={w - 4} h={h - 4} fit="cover" /> : face.glyph !== null && <Glyph name={face.glyph} size={w - 8} />}
    </span>
  );
}

/** A spine's room, as the shell's Card lays it (`Card.tsx`): its padding, and the Loud chip's and the glyph's size. */
const spineRoom = (w: number): { readonly pad: number; readonly disc: number } => (w < 136 ? { pad: 5, disc: 22 } : { pad: 7, disc: 26 });
/** The display face's widest capital, as a share of its size: what a word's letters are measured by before the page is. */
const CAP_W = 0.66;
/** The steps a spine's name is drawn at, largest first: none under the smallest text a screen holds (screen.text-size). */
const SPINE_NAME_PX = [12, 11, 10, 9] as const;

/**
 * The size a spine's name stands whole at across `room` and down `tall`, word by word, or null where no size holds its
 * longest word: the name is then left to the peek, never cut. `under`, the size the page has measured as too large: the
 * largest smaller one.
 */
export function spineName(title: string, room: number, tall: number, under = Number.POSITIVE_INFINITY): { readonly px: number; readonly lines: number } | null {
  const words = title.trim().split(/\s+/);
  for (const px of SPINE_NAME_PX) {
    if (px >= under) continue;
    const wide = (x: string) => x.length * CAP_W * px;
    if (words.some((x) => wide(x) > room)) continue;
    let lines = 1;
    let at = 0;
    for (const x of words) {
      const add = at === 0 ? wide(x) : wide(` ${x}`);
      if (at > 0 && at + add > room) {
        lines++;
        at = wide(x);
      } else at += add;
    }
    if (lines * px * 1.15 <= tall) return { px, lines };
  }
  return null;
}

/**
 * What a spine shows under its glyph, in what the fan leaves in sight: the card's numbers, so two spines alike in glyph
 * and Loud differ by what they do; and its name across the strip, where a size holds its every word whole. Regression
 * (round 1's lookers, 2026-12-12): at 1024 by 768 a hand of seven cut "SURPRISE!" to "SURPRI", and in a hand of nine two
 * cards of bars wore one spine, read only by hovering.
 */
export function SpineMarks(props: { readonly face: CardFace; readonly numbers: readonly CardNumber[]; readonly inSight: number; readonly w: number; readonly h: number }) {
  const flying = useFlyingCard(props.face.uid);
  const { pad, disc } = spineRoom(props.w);
  const top = pad + 2 * disc + 16;
  const room = Math.max(0, Math.min(props.inSight, props.w) - 2 * pad);
  const chipRows = props.numbers.length === 0 ? 0 : Math.ceil(props.numbers.length / Math.max(1, Math.floor((room + 3) / 40)));
  const nameTall = props.h - top - pad - chipRows * 22 - 6;
  // The page's own measure: a name its letters cut after all takes the next smaller size, and past the least is left to
  // the peek. Regression (the fresh player's hand of eleven at 1280 by 800, 2026-12-22): "Over Your Shoulder" took a line
  // more than its letters were reckoned at, and its spine had no name though the strip had room for the line.
  const strip = `${props.face.title}|${room}|${nameTall}`;
  const [cut, setCut] = useState<{ readonly strip: string; readonly px: number } | null>(null);
  const name = spineName(props.face.title, room, nameTall, cut?.strip === strip ? cut.px : undefined);
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    if (name !== null && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) setCut({ strip, px: name.px });
  }, [strip, name?.px]);
  if (room < 18 || (name === null && props.numbers.length === 0)) return null;
  return (
    <span aria-hidden="true" data-spine-marks="" style={{ position: "absolute", left: pad, top, width: room, color: "var(--on-card)", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, pointerEvents: "none", ...chipWhileFlying(flying) }}>
      {props.numbers.length > 0 && (
        <span style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {props.numbers.map((x, i) => (
            <NumberChip key={i} x={x} small />
          ))}
        </span>
      )}
      {name !== null && (
        <span ref={ref} data-spine-name="" className="display" style={{ width: room, maxHeight: nameTall, overflow: "hidden", fontSize: name.px, lineHeight: 1.15, overflowWrap: "normal", wordBreak: "keep-all" }}>
          {props.face.title}
        </span>
      )}
    </span>
  );
}

/**
 * Where a Loud chip off the title stands, as a share of the card's height: low in the picture, clear of a title of two
 * lines. Regression (round 1's lookers, 2026-12-12): at a fifth of the height its tab covered the foot of a title.
 */
export const LOUD_OFF_TOP = 0.44;

/** The Loud chip's height (skin.tsx `Loud`). */
const LOUD_CHIP_H = 24;

/**
 * How far in from the card's edge the chip over the picture stands, and how far over the picture's foot: whole inside the
 * picture, an edge of the card's own paper round it. Regression (a first-time player, 2026-12-22): it hung over the
 * picture's corner, ink on ink, and read as cut there.
 */
const LOUD_OFF_IN = 15;
const LOUD_OFF_FOOT = 5;
/** What a card's sign keeps from the chip over its picture, where the picture is too narrow for the two with the sign in its middle. */
const LOUD_OFF_SIGN = 3;

/**
 * How far left of a picture's middle a sign `sign` wide stands so that it is clear of the chip, whose left edge is `chip`
 * from the picture's. Regression (2026-12-22): at 1280 the chip lay over the edge of Thumbnail Face's and Speaker Stack's.
 */
export const besideLoud = (picture: number, sign: number, chip: number): number => Math.max(0, Math.min((picture - sign) / 2 - LOUD_OFF_SIGN, (picture + sign) / 2 + LOUD_OFF_SIGN - chip));

/**
 * A card (`children`, drawn from `face`) whose face carries no Loud chip beside its title, its title too long or its face
 * too narrow for one: its Loud chip over the picture's corner, low in it (`LOUD_OFF_TOP`), when it has a Loud number
 * (table.tsx `loudFace`). A face with its chip beside its title is drawn as it is. A face whose rules are its hover's
 * (a deck row, a drawer) draws its Loud chip among its marks (`FaceNumbers`).
 */
export function LoudOver(props: { readonly face: CardFace; readonly w: number; readonly h: number; readonly children: ReactNode }) {
  const lf = loudFace(props.face);
  const flying = useFlyingCard(props.face.uid);
  const box = useRef<HTMLSpanElement | null>(null);
  // Where the face's picture window stands once drawn: the chip sits at its foot, and a face whose words took the whole
  // window wears none, its Loud number in its words (round 1's fixer, 2026-12-12).
  const [spot, setSpot] = useState<number | null>(Math.round(props.h * LOUD_OFF_TOP));
  const [aside, setAside] = useState(0);
  const place = (): void => {
    const el = box.current;
    const win = el?.querySelector<HTMLElement>(".card-window");
    if (el === null || el === undefined || win === null || win === undefined) return;
    // In design px: the page may stand scaled, so read both boxes and divide by the scale.
    const b = el.getBoundingClientRect();
    const r = win.getBoundingClientRect();
    const k = b.height > 0 ? b.height / props.h : 1;
    const hgt = r.height / k;
    const next = hgt >= LOUD_CHIP_H + 2 * LOUD_OFF_FOOT ? Math.round((r.top - b.top) / k + hgt - LOUD_CHIP_H - LOUD_OFF_FOOT) : null;
    setSpot((was) => (was === next ? was : next));
    const sign = win.querySelector(":scope > svg")?.getBoundingClientRect().width;
    const chip = el.querySelector("[data-narrow-loud]")?.getBoundingClientRect().left;
    setAside(sign === undefined || chip === undefined ? 0 : Math.round(besideLoud(r.width / k, sign / k, (chip - r.left) / k)));
  };
  useLayoutEffect(place);
  // The face fits its own words, and may take more draws of its own to do it, which do not come by here: its bar and its
  // window say when they have changed. Regression (2026-12-22): Thumbnail Face+ in a hand of ten kept the chip of its
  // first draw, over the end of its name.
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const o = new ResizeObserver(place);
    for (const x of box.current?.querySelectorAll(".card-bar, .card-window") ?? []) o.observe(x);
    return () => o.disconnect();
  }, [props.face.uid, props.w, props.h, lf.cost === null]);
  if (props.face.cost !== null || lf.cost === null) return <>{props.children}</>;
  return (
    <span ref={box} data-loud-off="" data-flies="" style={{ position: "relative", display: "block", width: props.w, height: props.h, "--beside-loud": `${-aside}px` } as CSSProperties}>
      {props.children}
      {spot !== null && (
        <span data-narrow-loud="" style={{ position: "absolute", right: LOUD_OFF_IN, top: spot, pointerEvents: "auto", color: "var(--on-card)", ...chipWhileFlying(flying) }}>
          <NamedUnder glyph="loud">
            <Loud face={lf} edged />
          </NamedUnder>
        </span>
      )}
    </span>
  );
}

/** Whether a face `w` wide has a Loud chip with no room for it beside its title: it stands over the picture (`LoudOver`). */
const loudOff = (f: CardFace, w: number): boolean => loudFace(f).cost !== null && (f.cost === null || !loudBesideTitle(f.title, w, f.upgraded));

/** A card in the air, drawn as it lies in the hand. Regression (2026-12-23): its Loud chip stood by its title in the air, and jumped to its picture as it landed. */
const inTheAir = (f: CardFace, w: number, h: number): ReactNode => {
  const face = loudOff(f, w) ? { ...f, cost: null } : f;
  return (
    <LoudOver face={face} w={w} h={h}>
      <Card face={face} w={w} h={h} kindWord={false} textLeast={wordsLeast(w)} />
    </LoudOver>
  );
};

/** A hand card at a card's size whose title does not stand beside its Loud chip: its rules kept, its Loud chip over the picture. */
export function LoudOffCard(props: { readonly face: CardFace; readonly w: number; readonly h: number; readonly playable: boolean; readonly selected: boolean; readonly spine: boolean | undefined; readonly says?: Says | null; readonly onPointerDown: ((e: PointerEvent<HTMLDivElement>) => void) | undefined }) {
  const f = props.face;
  return (
    <LoudOver face={{ ...f, cost: null }} w={props.w} h={props.h}>
      <Card face={{ ...f, cost: null }} w={props.w} h={props.h} zone={ZONE.hand} playable={props.playable} kindWord={false} tips selected={props.selected} spine={props.spine} says={props.says} textLeast={wordsLeast(props.w)} onPointerDown={props.onPointerDown} />
    </LoudOver>
  );
}

/**
 * Why a hand card cannot be played now, in a player's words: a junk card never can; a card that is aimed has nothing loose
 * to aim at; A Hundred Days and Last One In with no thing to take say the pack's own reason (T3-noise-count (3)), and so
 * does a second aimed card in a row before the Head of the Table; else plainly not now. Regression (round 1's first-timer, 2026-12-11): with nothing loose, a scare said Dead Air's "This card
 * can't be played", though it only lacked a loose thing that turn.
 */
export function deadLine(h: Pick<HandCard, "type" | "why">, g: Game = game): { readonly never: boolean; readonly line: string } {
  if (h.type === "junk" && holdsOne(g)) return { never: true, line: "It came up, so you can play no more cards this turn." };
  if (h.type === "junk") return { never: true, line: "This card can't be played. It does nothing in your hand." };
  const why = h.why ?? "";
  const own = [REFUSED.lockEmpty(), REFUSED.runNone(), NOT_TWICE].find((x) => why.includes(x));
  if (own !== undefined) return { never: false, line: own };
  if (/target|aim/i.test(why)) return { never: false, line: "Nothing is loose to aim it at right now." };
  if (/played \d+ cards? this turn|already played/i.test(why)) return { never: false, line: "You can't play another card this turn." };
  return { never: false, line: "You can't play it right now." };
}

/**
 * The reason a refused play's Why opens the wiki on: the engine's own, unchanged (the ask endpoint picks its pages by it),
 * but for a card that is never played, whose engine reason is the pack's fragment "nothing plays it": its whole line.
 * Regression (beast-wiki verify r1, 2026-12-20): the Why of Creeped Out read "WHY NOT? nothing plays it".
 */
export function whyReason(card: Pick<HandCard, "type" | "why">, g: Game = game): string {
  const dead = deadLine(card, g);
  return dead.never ? dead.line : (card.why ?? dead.line);
}

/**
 * How a hand card that cannot be played is faded: washed out and grey, and never see-through. Regression (round 1's
 * first-timer, 2026-12-12): drawn at 0.55 opacity in a fanned hand, a dead card let its neighbour's edge show through.
 */
export const DEAD_FADE = { filter: "grayscale(0.7) contrast(0.6) brightness(1.12)" } as const;

/**
 * Whether a hand card's note says how to click, and how to see it made better: in a run's first fight only (as asked,
 * 2026-12-23). After it the note holds what the card would do now and why it can't be played; with neither, none opens.
 */
export const handTaught = (o: Pick<Observation, "run"> | null): boolean => o !== null && o.run.act === 1 && (o.run.map?.stops ?? []).filter((x) => x.been === "taken").length <= 1;

/** A hand card's note as its control wears it: with nothing to say, the pointer and the focus open none. */
const orNone = (tip: ReturnType<typeof useTip>): ReturnType<typeof useTip> => (tip["data-tip-line"] === "" ? { ...tip, onPointerEnter: () => {}, onPointerMove: () => {}, onFocus: () => {} } : tip);

/** A hand card that cannot be played: faded, with why behind its hover. */
function DeadCard(props: { readonly name: string; readonly card: Pick<HandCard, "type" | "why">; readonly g: Game; readonly raise: Raised | null; readonly children: ReactNode }) {
  const dead = deadLine(props.card, props.g);
  // Its more opens the wiki on the engine's own reason (the YARD kit's design 2.3: a refused action's Why).
  const tip = useSaid({ title: props.name, line: raiseLine(dead.line, props.raise), more: { label: "Why?", go: () => openWhy(whyReason(props.card, props.g), `Play ${props.name}`) } }, { anchor: () => handTipAnchor() });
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

/** How many things are still in the room, as a person says it. */
const leftWords = (left: number): string => (left <= 0 ? "Nothing is left in the room" : left === 1 ? "Only one thing is left in the room" : `Only ${numberWord(left)} things are left in the room`);

/**
 * A dare card in the hand whose bet the room can no longer meet, marked on its corner with why behind a hover: playing it
 * takes a dare that cannot be won (round 1's first-timer, 2026-12-12). It stands above the card, as the punched tag does at
 * its other end. Regression (the fresh player, 2026-12-22): on the card it lay over the Loud number, or the name.
 */
function DareNoWin(props: { readonly bet: number; readonly left: number }) {
  const tip = useTip({ title: "This dare can't be won", line: `It bets on shutting the door on ${numberWord(props.bet)}. ${leftWords(props.left)}.` }, { focusable: false });
  return (
    <span {...tip} data-dare-no-win={String(props.bet)} role="img" aria-label="This dare can't be won" style={{ position: "absolute", left: 8, top: -TAG_ABOVE, display: "inline-flex", alignItems: "center", gap: 2, height: TAG_ABOVE + TAG_OVER, borderRadius: 9, padding: "0 6px", background: "var(--hot)", color: "var(--on-hot)", pointerEvents: "auto", zIndex: 1 }}>
      <Glyph name="dare" size={14} />
      <Glyph name="forfeit" size={13} />
    </span>
  );
}

/**
 * A card aimed at one of several things: a click picks it and a click on a thing plays it there, or it is dragged onto
 * the thing; its tooltip says so. Regression (screen.tip-every-control, round 1, 2026-12-12): it anchored no tooltip.
 */
function AimCard(props: { readonly name: string; /** `handTaught`. */ readonly taught: boolean; readonly now: string | null; readonly disabled: boolean; readonly selected: boolean; readonly onClick: () => void; readonly raise: Raised | null; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useSaid({ title: `Play ${props.name}`, line: props.taught ? raiseLine(`${props.now === null ? "" : `${props.now} `}${props.selected ? "Now click the thing to play it on." : "Drag it onto a loose thing, or click it and then the thing."}`, props.raise) : (props.now ?? "") }, { anchor: () => handTipAnchor() });
  return (
    <UiButton control="aim" label={props.name} tip={orNone(tip)} disabled={props.disabled} selected={props.selected} onClick={props.onClick} style={props.style} attrs={props.attrs}>
      {props.children}
    </UiButton>
  );
}

/**
 * What a hand card's tooltip stands by: the peek while one is drawn (it is the card pointed at's, `peekOf`), so the
 * tooltip stands above the whole face and never on it; else the card itself. Regression (T7 r10 p1, looker-screen 4,
 * 2026-12-15): at 1024 a narrow Jump Scare's tooltip opened over its own peek's words.
 */
export const handTipAnchor = (doc: Pick<Document, "querySelector"> | null = typeof document === "undefined" ? null : document): HTMLElement | null => doc?.querySelector<HTMLElement>("[data-peek]") ?? null;

/**
 * The cage's view the page draws: the page's observation's, and once the replay has told a burst, the newest
 * observation's, after the burst emptied the cage. Regression (T7 r10 p1, looker-screen 6, 2026-12-15): after a burst
 * the cage's plate kept "6 / 8, 2 bars short" over an empty cage for up to 1.5 s, until the replay settled.
 */
export function cageNow(m: Pick<Model, "obs" | "shown" | "view" | "told">): CageTurn["cage"] | null {
  const page = cageOf(pageObs(m));
  const newest = cageOf(m.obs);
  if (m.told?.burst === true) return newest ?? page;
  const taken = m.told?.shut;
  // What went up before the door shut is there for its cell to take.
  const stood = page === null || m.told == null ? page : countedSoFar(page, m.told, newest);
  const cage = stood === null || taken === undefined ? stood : atDoor(m) ? { ...shutOn(stood, taken), bars: stood.bars, ...(stood.counted === undefined ? {} : { counted: stood.counted }), pays: stood.pays, ...(stood.offer === undefined ? {} : { offer: stood.offer }) } : shutOn(stood, taken);
  // Who has come in this step has its line from the moment it stands there.
  const came = cameIn(m).flatMap((e) => lineOf(newest, e.uid as unknown as number) ?? []);
  return cage === null || came.length === 0 ? cage : { ...cage, things: [...cage.things, ...came] };
}

/**
 * The cage's counts as far as the replay has told: its bars and its Hype as they went up and down, and its push as each
 * runs in or gets out. Regression (seen in the Site Director's room, 2026-12-23): the counts stood still until the replay was
 * over, so new bars were heard at 0.7 s and counted at 2 s.
 */
function countedSoFar(c: CageTurn["cage"], told: CageTold, newest: CageTurn["cage"] | null): CageTurn["cage"] {
  const pushes = (uid: number): number => (newest?.things.find((x) => x.uid === uid) ?? c.things.find((x) => x.uid === uid))?.push ?? 0;
  const inside = (uid: number): boolean => c.things.some((x) => x.uid === uid && x.inCage);
  const came = told.shut !== undefined ? [] : told.ran.filter((uid) => !inside(uid));
  const went = told.shut !== undefined ? [] : (told.out ?? []).filter(inside);
  if (came.length + went.length === 0 && (told.bars ?? 0) === 0 && (told.hype ?? 0) === 0) return c;
  const sum = (uids: readonly number[]): number => uids.reduce((n, uid) => n + pushes(uid), 0);
  const up = told.bars ?? 0;
  const bars = Math.max(0, c.bars + up);
  const counted = c.counted === undefined ? undefined : { ...c.counted, bars: Math.max(0, c.counted.bars + up) };
  const push = Math.max(0, c.push + sum(came) - sum(went));
  return {
    ...c, bars, push, ...(counted === undefined ? {} : { counted }),
    door: { ...c.door, short: push === 0 ? 0 : Math.max(0, push - (counted?.inside === true ? counted.bars : bars)) },
    ...(c.hype === null ? {} : { hype: Math.max(0, c.hype + (told.hype ?? 0)) }),
  };
}

/**
 * He is on his way to the door: it is told, and nothing is shut in yet, so the cage's tag still says what it stands at, and its bars stand until its cell has them.
 * Regression (2026-12-22): the price went off the tag as he set out, and what the cage paid was nowhere for half a second.
 */
const atDoor = (m: Pick<Model, "obs" | "shown" | "view" | "told">): boolean => m.told?.shut !== undefined && justShut(m) === null;

/**
 * The cage after a door the replay has told (`CageTold.shut`): it shut on everything in the cage, whose cell took
 * `taken` bars, so nothing is in it, nothing pushes and nothing is short. Regression (G2 r2 p0, the first-timer 1,
 * 2026-12-17): through the door's beat the plate kept its bars, its push and its short chip over a cage the door had shut.
 */
export function shutOn(c: CageTurn["cage"], taken: number): CageTurn["cage"] {
  const { at: heads, rungs, shut } = c.pays;
  const price = rungs[heads - 1];
  // What it stood at is what its cell pays, and the cards it would have given are the cell's (2026-12-22): they show as the
  // things in it go down, not as the next turn is dealt.
  const pays = price === undefined ? c.pays : { at: 0, rungs: rungs.every((p) => p.least === p.most) ? rungs.slice(0, rungs.length - heads) : [], shut: price.least === price.most ? [...shut, price.least] : shut };
  const offer = c.offer?.on === "cage" && price !== undefined ? { ...c.offer, on: shut.length } : c.offer;
  const none = { heads: 0, short: 0, press: "none", hold: null, holdOff: null, takes: 0 } as const;
  // Nothing is in it that lets only some of the bars count.
  const { counted: _counted, ...rest } = c;
  return { ...rest, pays, ...(offer === undefined ? {} : { offer }), bars: Math.max(0, c.bars - taken), push: 0, door: none, things: c.things.map((x) => (x.inCage ? { ...x, inCage: false } : x)) };
}

/** What a door has shut in the step that is playing: how many, and the prices up to the one their cell pays. Null for none. */
export function justShut(m: Pick<Model, "obs" | "shown" | "view">): { readonly heads: number; readonly prices: readonly number[] } | null {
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
    <span data-hand-key={props.n} aria-hidden="true" className="display" style={{ position: "absolute", left: props.at - 11, top: -13, width: 22, height: 22, display: "grid", placeItems: "center", borderRadius: 11, background: "var(--ink)", color: "var(--paper)", border: "1.5px solid var(--paper)", fontSize: 14, lineHeight: 1, pointerEvents: "none" }}>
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

/** A card with one play: its tooltip says how it is played (`cardClick`), and on what (`on`, a thing's name). */
export function oneWayTip(name: string, picked: boolean, on: string | null): { readonly title: string; readonly line: string } {
  const where = on ?? "the room";
  if (picked) return { title: `Play ${name}`, line: `Click ${where} to play it, or the card to put it back.` };
  return { title: `Play ${name}`, line: `Drag it ${on === null ? "into" : "onto"} ${where}, or click it and then ${where}.` };
}

/** A card with one play: Enter plays it, and a click only picks it up or puts it back (`cardClick`, the hand's click capture). `now`: what it would do now (cage.tsx `playNow`). */
function OneWayCard(props: { readonly name: string; /** `handTaught`. */ readonly taught: boolean; readonly actionKey: ActionKey; readonly picked: boolean; readonly on: string | null; readonly now: string | null; readonly raise: Raised | null; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const words = oneWayTip(props.name, props.picked, props.on);
  const tip = useSaid({ ...words, line: props.taught ? raiseLine(props.now === null ? words.line : `${props.now} ${words.line}`, props.raise) : (props.now ?? "") }, { anchor: () => handTipAnchor() });
  return (
    <ActionButton actionKey={props.actionKey} tip={orNone(tip)} style={props.style} attrs={props.attrs}>
      {props.children}
    </ActionButton>
  );
}

// ---- the stage's hovers ------------------------------------------------------------------------------------------------------

/**
 * What a thing's figure says on hover: where it stands, and what takes it into the cage (2.4). Regression (round 1's
 * looker-screen, 2026-12-12): a thing past its nerve said "Loose. Frighten it to its nerve".
 */
export function figureLine(stand: ThingStand, x: CageThing | null, name = x?.name ?? ""): string {
  return asWho(name, standLine(stand, x));
}

/** What the dark figure of a thing still to come says, and the hit its sign shows: null for one that waits for the room to be shut in (mechanics/cage/words.ts `CageView.coming`). */
export function comingLine(cage: Pick<CageView, "coming"> | null, next: { readonly enemy: string; readonly name: string }): { readonly line: string; readonly hit: number | null } {
  const told = cage?.coming?.find((c) => c.enemy === next.enemy);
  if (told === undefined) return { line: figureLine("coming", null, next.name), hit: null };
  const hits = told.hit > 0 ? ` It hits for ${told.hit} as that turn ends.` : "";
  return { line: asWho(next.name, `Not in the fight yet. It comes in as your next turn starts, or once everything here is shut in.${hits}`), hit: told.hit > 0 ? told.hit : null };
}

function standLine(stand: ThingStand, x: CageThing | null): string {
  if (stand === "coming") return "Not in the fight yet. It comes in when everything here is shut in.";
  if (stand === "shut") return "Caught. It's shut in a cell for the rest of the fight.";
  // What it asks of him comes first (mechanics/cage/foes; 2026-12-22).
  if (stand === "cage") return `${asksOf(x)}In the cage. No card can aim at it now. When you end the turn, the door shuts on it if the bars hold.`;
  if (x === null) return "Loose.";
  if (x.waits === true) return `${asksOf(x)}Loose. Fright ${x.fright} of ${x.nerve}.${x.keptBy === undefined ? "" : ` ${x.keptBy} keeps it out of the cage.`}`;
  return `${asksOf(x)}Loose. Fright ${x.fright} of ${x.nerve}: at ${x.nerve} it runs into the cage.`;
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

/**
 * On what a card held is over: its words stand over its head or at the stage's edge, clear of every plate, sign and END
 * TURN, or wait until the card is let go (the shell's Tip.tsx `placeOver`); what he weighs then is the forecast.
 */
export const OVER_IT_ATTRS = { [TIP_OVER]: "" } as const;

export function FigureTip(props: { readonly box: Rect; /** A card is held (`OVER_IT_ATTRS`). */ readonly held?: boolean; readonly id: string; readonly title: string; readonly line: string; readonly actionKey?: ActionKey | null; readonly onOver?: (over: boolean) => void; readonly thing?: string; /** A card is picked that can't go to it. */ readonly wrong?: boolean }) {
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
  const box = { ...at(props.box), ...arrivedStyle(arrived) } as const;
  const held = props.held === true ? OVER_IT_ATTRS : {};
  if (props.actionKey !== undefined && props.actionKey !== null)
    return (
      <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-figure-tip": props.id, [ATTR.points]: props.id, ...held, ...(props.thing === undefined ? {} : { "data-thing": props.thing }) }} style={{ ...box, padding: 0, minHeight: 0, minWidth: 0, background: "transparent", border: "none", zIndex: 2 }}>
        <span />
      </ActionButton>
    );
  return <div {...tip} data-figure-tip={props.id} {...{ [ATTR.points]: props.id }} {...held} {...(props.thing === undefined ? {} : { "data-thing": props.thing })} aria-hidden="true" style={props.wrong === true ? { ...box, cursor: "not-allowed" } : box} />;
}

/** What the bar over the hand says: a part for each thing of the fight, and how each stands. */
export function roomWords(total: number, shut: number, held: number, coming: number): TipWords {
  const loose = total - shut - held - coming;
  const said = [[shut, "shut in (pink)"], [held, "in the cage (pale)"], [loose, "loose"], [coming, "still to come (dark)"]].flatMap(([n, w]) => ((n as number) > 0 ? [`${n} ${w}`] : []));
  return { title: "The room", line: `A part for each thing: ${nameList(said)}. Shut them all in and the fight is won.` };
}

/** The bar's hover, over the dress's drawing of it, which takes no pointer. */
function RoomSpot(props: { readonly width: number; readonly words: TipWords }) {
  const tip = useTip(props.words, { focusable: false });
  return <div {...tip} data-room-bar="" aria-hidden="true" style={{ position: "absolute", left: 0, top: -TIMELINE_H, width: props.width, height: 2 * TIMELINE_H }} />;
}

/** How long whoever waited at the side door takes to its place, as the stage walks it there (ms at Normal speed). */
const STEPS_IN_MS = 350;

type ComerSigns = { readonly comer: Comer; readonly says: ReturnType<typeof comingLine>; /** Where the signs' foot stands, in the middle. */ readonly over: { readonly x: number; readonly y: number }; readonly size?: number };
const nextTip = (props: Pick<ComerSigns, "comer" | "says">): TipWords => ({ title: `Next: ${props.comer.name}`, line: props.says.line });

/**
 * The signs over a thing still to come, the phone's too: that it is next, and by the hourglass, as over a thing that winds up,
 * what it hits for next turn. As it steps in by the side door they go over with it, and give way to its move once it stands in its place.
 */
export function ComingSigns(props: ComerSigns) {
  const { comer, over } = props;
  const { settings } = useSnap().shell;
  const stands = useArrived(thingFigure(comer.uid));
  const isIn = useArrived(thingFigure(comer.into ?? comer.uid));
  const tip = nextTip(props);
  const size = props.size === undefined ? {} : { size: props.size };
  const ms = levelOf(settings.motion) === "off" ? 0 : STEPS_IN_MS * speedFactor[settings.speed];
  return (
    <span style={{ position: "absolute", left: over.x, top: over.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...(comer.door ? { transition: `left ${ms}ms ease-in-out, top ${ms}ms ease-in-out` } : {}) }}>
      <span style={{ display: "inline-flex", gap: 2, ...arrivedStyle(comer.into === null ? stands : !isIn) }}>
        <Count glyph="waits" chip n={null} {...size} attrs={{ "data-coming-of": thingFigure(comer.uid) }} tip={tip} />
        {props.says.hit !== null && <Count glyph="winds" chip n={props.says.hit} {...size} attrs={{ "data-coming-hit": thingFigure(comer.uid) }} tip={tip} />}
      </span>
    </span>
  );
}

/** A thing still to come (table.tsx `comersOf`): the hover over its dark figure, and the signs over its head, one tip on both. */
function ComingSpot(props: ComerSigns & { readonly box: Rect }) {
  const figure = thingFigure(props.comer.uid);
  const arrived = useArrived(figure);
  const words = useTip(nextTip(props), { focusable: false });
  return (
    <>
      {props.comer.into === null && <div {...words} data-coming={figure} aria-hidden="true" style={{ ...at(props.box), ...arrivedStyle(arrived) }} />}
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
 * The ring round a thing a card held or dragged can go to, its figure and its plate in one, in his chalk: dashed, and
 * whole and lit while a click or a card let go there would be played on it (right, wrong and no target look different,
 * asked 2026-12-23). A picture, never a control. LN503 (the owner's rule, 2026-12-19): the screen shows where a card can
 * go while it is held.
 */
export function AimRing(props: { readonly figure: FigureId; readonly box: Rect; readonly over: boolean }) {
  return <div data-aim-at={props.figure} data-aim-over={props.over ? "true" : undefined} aria-hidden="true" style={{ ...at(props.box), boxSizing: "border-box", borderRadius: "var(--radius)", border: props.over ? "var(--stroke-heavy) solid var(--focus)" : "var(--stroke) dashed var(--focus)", pointerEvents: "none", zIndex: "var(--z-live)", transition: "background-color 90ms ease-out, box-shadow 90ms ease-out", ...(props.over ? { background: "color-mix(in srgb, var(--focus) 7%, transparent)", boxShadow: "0 0 26px 4px color-mix(in srgb, var(--focus) 60%, transparent), inset 0 0 40px color-mix(in srgb, var(--focus) 30%, transparent)" } : {}) }} />;
}

/** Him, as what the pointer is on (`setOverThing`): a card that goes to a thing can't go to him. */
const HIM = -2;

/**
 * The room above the hand while a card that aims at no thing is held or dragged, lit in his chalk to its edges: a click
 * anywhere in it plays the card held (`roomClick`), and a drag let go in it plays the card dragged. A light, never a
 * control of its own: he and the cage carry the play for a key.
 */
export function RoomLit(props: { readonly rect: Rect; readonly over: boolean; readonly onClick?: () => void }) {
  return <div data-room-lit={String(props.over)} aria-hidden="true" onClick={props.onClick} style={{ ...at(props.rect), boxSizing: "border-box", border: `var(--stroke) ${props.over ? "solid" : "dashed"} var(--focus)`, background: `color-mix(in srgb, var(--focus) ${props.over ? 14 : 7}%, transparent)`, boxShadow: `inset 0 0 ${props.over ? 120 : 90}px color-mix(in srgb, var(--focus) ${props.over ? 70 : 55}%, transparent)`, borderRadius: "var(--radius)" }} />;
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

/** The open door of SCP-3125's room as it is drawn, or null where it does not stand (cage.tsx `DoorWay`). */
export function openDoorBox(things: readonly { readonly uid: unknown; readonly enemy: unknown }[], l: Pick<FightLayout, "stands">, g: Game): Rect | null {
  const door = things.find((e) => e.enemy === BOSSES_LATER.enemies.door);
  const s = door === undefined ? undefined : l.stands.get(thingFigure(door.uid as number));
  return s === undefined ? null : figureBox(s, door!.enemy as string, g);
}

/**
 * Whether a shut thing has a cell drawn over it: always on the 3D stage, which sets a shut thing down at its home as its
 * own figure with no cage round it; on the 2D stage, only where its caged pose is not painted (a painted one stands in
 * its own bars). Regression (T7 r10 p1, the three lookers, 2026-12-15): on the 3D stage a shut Hall Moth, Night Guard or
 * Drain Hands lay at its home with no cell, read as knocked down like the fallen staff, while a shut Office Chair stood
 * in a cell.
 */
export const cellDrawn = (painted: boolean, theatre: boolean): boolean => theatre || !painted;

/**
 * A shut cell over a shut thing (`cellDrawn`; skin/cage.ts `cell`), at its figure's box with a margin round it: a
 * stand-in leans its idle for the caged pose, so without it the thing stood in the room like a fighter (round 1's
 * lookers, 2026-12-11: the Office Chair shut in).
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
 * The fight's shut cells: each drawn round what stands in it (`cellDrawn`), and what it pays (`cage`, null before the
 * hand is dealt). `door`: where the one just shut is on its way (door.tsx), which carries its cards with it. `tally`: the
 * counting of what the last of them pays, as it shuts.
 */
export function ShutCells(props: { readonly m: Model; readonly l: Pick<FightLayout, "cells" | "things" | "stands" | "cage" | "stage" | "stood">; readonly enemyOf: (uid: number) => string; readonly g: Game; readonly theatre: boolean; readonly cage: CageTurn["cage"] | null; readonly door: Door; readonly onDoor: (door: Door) => void; readonly onHeard: (what: "goes" | "sits") => void; readonly tally: Tally | null }) {
  const { l, cage, door } = props;
  const groups = cellGroups(props.m);
  const own = ownKey(props.m);
  return l.cells.map((cell) => {
    const enemies = cell.map((f) => props.enemyOf(l.things.find((t) => t.figure === f)?.uid ?? -1));
    // A cell of more than one is drawn round them all, a painted caged pose or not: one door, one cell.
    const drawn = cell.length > 1 || enemies.some((enemy) => cellDrawn(look.cagePainted(look.figureArt(enemy)), props.theatre));
    const inside = { stands: cell.map((f) => l.stands.get(f)!), enemies, g: props.g };
    const b = cellBox(inside);
    const his = own?.loose === true && !own.out && cell.includes(thingFigure(own.uid)) ? hisCell(props.m) : null;
    const i = groups.findIndex((g) => g.some((uid) => cell.includes(thingFigure(uid))));
    const pays = cage?.pays.shut[i];
    const carried = carriedOff(props.m);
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
        cage={l.stood ?? l.cage}
        onDoor={props.onDoor}
        onHeard={props.onHeard}
        big={tally?.big ?? 0}
        of={tally?.prices.length ?? 1}
        stood={carried}
        shut={<DrawnBox svg={look.cell({ w: (l.stood ?? l.cage).w, h: (l.stood ?? l.cage).h })} w={(l.stood ?? l.cage).w} h={(l.stood ?? l.cage).h} />}
        cell={
          his !== null ? (
            <div style={{ ...at(b), zIndex: 1 }}>
              <Slammed size={b} big={0} keys={his}>
                {his !== "open" && <DrawnBox svg={look.cell({ w: b.w, h: b.h })} w={b.w} h={b.h} attrs={{ "data-cell-drawn": cell[0]!, "data-cell-heads": "1" }} />}
              </Slammed>
            </div>
          ) : (
            drawn && <CellOver {...inside} />
          )
        }
        tag={
          <>
            {pays !== undefined && (tally === null ? <CellPay i={i} pays={pays} at={{ x: b.x + b.w / 2, y: b.y + b.h * 0.05 }} /> : <CountPay tally={tally} at={{ x: b.x + b.w / 2, y: b.y + b.h * 0.05 }} />)}
            {door !== null && (tally === null || tally.counted >= tally.prices.length) && cage?.offer?.on === i && <OfferFan offer={cage.offer} preview={null} boxOf={() => b} />}
          </>
        }
      />
    );
  });
}

/** How far a row of the caged things' intents may reach past the cage's sides, each side. */
const CAGED_INTENTS_OVER = 40;

/**
 * The intents of the things in the cage, in one row over the cage's top in the order they stand in it, so two that
 * huddle never cover each other's chips; a row too wide for the cage goes on above it. Regression (T7 r10 p1,
 * looker-first-timer 8, 2026-12-15): at 1280 by 720 two guards in the cage read "✸13 |x| ✸13 |x|2", the first's cut
 * under the second's hit.
 */
export function CagedIntents(props: { readonly cage: Rect; readonly top: number; readonly rows: readonly { readonly figure: FigureId; readonly intent: Intent | null }[] }) {
  if (props.rows.length === 0) return null;
  const w = props.cage.w * CAGE_BODY + 2 * CAGED_INTENTS_OVER;
  return (
    <div data-caged-intents="" style={{ position: "absolute", left: props.cage.x - CAGED_INTENTS_OVER, top: props.top, width: w, transform: "translateY(-100%)", display: "flex", flexWrap: "wrap-reverse", justifyContent: "center", alignItems: "flex-end", columnGap: 10, rowGap: 4, zIndex: "var(--z-live)", pointerEvents: "none" }}>
      {props.rows.map((r) => (
        <span key={r.figure} style={{ pointerEvents: "auto" }}>
          <IntentRow figure={r.figure} intent={r.intent} u={1} />
        </span>
      ))}
    </div>
  );
}

/** The things in the open cage, each with its place in there across the stage. */
export const insideOf = (l: Pick<FightLayout, "things" | "stands" | "stage">): readonly Inside[] => l.things.flatMap((t) => (t.stand === "cage" && l.stands.has(t.figure) ? [{ figure: t.figure, x: l.stands.get(t.figure)!.feet.x - l.stage.x }] : []));

/**
 * Whoever goes out over the stage to strike him, drawn once more over the cage and the cells (skin/front.ts): those are
 * laid over the stage's picture, so everybody passed behind the bars, the cage's and the cells' (2026-12-23).
 */
export function InFront(props: { readonly stage: Rect }) {
  return <canvas ref={inFront} data-in-front="" aria-hidden="true" style={{ ...at(props.stage), zIndex: 1, pointerEvents: "none" }} />;
}

/**
 * The open cage (2.4; packet 9: a steel base and top, four thick bars, his pink tag), drawn over what stands in it. While
 * a card with one play and no thing to aim at is picked up (`play`), a click on the cage plays it. `under`: a cell just
 * shut still stands in its place (door.tsx).
 */
function OpenCage(props: { readonly keys: HisCell | null; readonly rect: Rect; readonly inside: readonly Inside[]; readonly onLands: () => void; readonly onStands: () => void; readonly heads: number; readonly play: FreePlay | null; readonly shut: boolean; readonly under: boolean; readonly tight: boolean; readonly burst: boolean; readonly tally: Tally | null; readonly up: number; readonly more: number; readonly onRod: (step: number) => void }) {
  const bars = <CageBars size={{ w: props.rect.w, h: props.rect.h }} under={props.under} onStands={props.onStands} inside={props.inside} onLands={props.onLands} tight={props.tight} burst={props.burst} up={props.up} more={props.more} onRod={props.onRod} />;
  const tip = useSaid(props.shut && props.keys === null ? { title: "The door shuts", line: "The door shuts on the last of them, and the fight is won." } : props.play === null ? { title: "The cage", line: "A thing runs in the moment its Fright reaches its nerve, and no card can aim at it in here. When you end the turn, the door shuts on everything in it if the bars hold." } : { title: `Play ${props.play.name}`, line: "Click to play it." }, { focusable: false });
  // The door that wins the fight, shut on what stands in the cage: the same cage with its gate to (skin/cage.ts `cell`).
  if (props.shut)
    return (
      <div {...tip} data-open-cage={String(props.heads)} data-cage-shut="" aria-hidden="true" style={{ ...at(props.rect), zIndex: 1 }}>
        <Slammed size={props.rect} big={props.tally?.big ?? 0} keys={props.keys}>
          {props.keys !== "open" && <DrawnBox svg={look.cell({ w: props.rect.w, h: props.rect.h })} w={props.rect.w} h={props.rect.h} />}
        </Slammed>
        {props.tally !== null && <CountPay tally={props.tally} at={{ x: props.rect.w / 2, y: props.rect.h * 0.05 }} />}
      </div>
    );
  if (props.play !== null)
    return (
      <ActionButton actionKey={props.play.key} tip={tip} attrs={{ "data-open-cage": String(props.heads), ...OVER_IT_ATTRS }} style={{ ...at(props.rect), zIndex: 1, padding: 0, minHeight: 0, minWidth: 0, background: "transparent", border: "none" }}>
        {bars}
      </ActionButton>
    );
  return (
    <div {...tip} data-open-cage={String(props.heads)} aria-hidden="true" style={{ ...at(props.rect), zIndex: 1, ...(props.under ? { opacity: 0 } : {}) }}>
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

/** The first place of a hand of one card (`turnOver`): with the one beside it, as near the middle of the row's five as two go. */
const ONE_AT = 1;

/** How many cards the turn's hand is being dealt to: the newest observation's hand, while it is on the turn shown; else 0. */
export function dealtTo(newest: Pick<Observation, "screen"> | null, turn: number): number {
  const e = encounterOf(newest as BeastObs | null);
  return e !== null && e.turn === turn ? e.hand.length : 0;
}

/** Each hand card's slot (mechanics/cage/row.ts `slotsOf`), kept through the turn; a new turn lays the hand out afresh. */
export const keepPlaces = (prev: Places | null, turn: string, hand: readonly number[], just: number | null = null): Places => ({ turn, at: slotsOf(prev !== null && prev.turn === turn ? prev.at : new Map(), hand, just) });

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

/** Reads a pointed card again at each move of the pointer, once the browser has moved its hover (`later`): `clear` when it is no longer pointed at. Returns the stop. */
export function watchPointed(win: Pick<EventTarget, "addEventListener" | "removeEventListener">, pointedNow: () => boolean, clear: () => void, later: (f: () => void) => () => void): () => void {
  let cancel = (): void => {};
  const read = (): void => {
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
  // In the look being tried (look.ts) they stand in the free middle between the two top corners.
  const left = l.window.x + (LOOK === null ? 16 : 390);
  const top = l.window.y + 12;
  const things = figures.filter((f) => f.id !== HERO);
  // Clear of his channel's mark in the picture's top right corner (dress.tsx `ChannelMark`).
  const wide = LOOK === null ? l.window.w - 32 - MARK_ROOM : l.window.w - 390 - 520;
  const rows = captionRows(said, wide);
  const clear = (box: Rect): boolean =>
    rows.every((w, i) => {
      const r = { x: left + (wide - w) / 2, y: top + i * (CAPTION_H + CAPTION_GAP), w, h: CAPTION_H };
      return r.x + r.w <= box.x || box.x + box.w <= r.x || r.y + r.h <= box.y || box.y + box.h <= r.y;
    });
  const keep = [...things.map((f) => ({ x: f.intent.x - INTENT_REACH, y: f.intent.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM })), ...figures.filter((f) => f.id === HERO).map(headOf)];
  if (said.length > 0 && keep.every(clear)) return { position: "absolute", left, width: wide, top, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start", textWrap: "balance" };
  const right = Math.min(l.window.x + l.window.w - 16 - MARK_ROOM, ...things.map((f) => f.intent.x - CAPTION_CLEAR));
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
export function captionsAt(l: Pick<FightLayout, "window">, figures: readonly Stand[], said: readonly Said[]): { readonly lines: readonly Said[]; readonly style: CSSProperties } {
  const style = captionSpot(l, figures, said);
  return { lines: fitLines(said, Number(style.width)), style };
}

/** Where SCP-3125 sits on his lens in a fight, and how far it has grown. */
export type LensSpot = Rect & { readonly grown: number };
/** SCP-3125 on his lens: the most it is drawn wide at the last (a card in the hand) and on its first day, and the least where there is no more room. */
export const LENS = { most: SLOT.w, first: SLOT.w * 0.5, least: 36 } as const;

/**
 * Where SCP-3125 sits on his lens over a fight's picture (packet, "It keeps its place": the picture's upper left, over the
 * wall behind him, about as wide as a card in the hand, and never on a figure, a plate, an intent, a caption or a card):
 * in the stage's top left corner, at the width it has `grown` to by today (art.tsx `lensGrown`) or the widest under it
 * that stands clear of every figure, intent and caption, else under the captions; null where it stands clear nowhere at its least size. Regression (the G2 integrator, 2026-12-17): it was
 * drawn in the scenes alone, and the packet puts it in every shot, fights among them.
 */
export function lensSpot(l: Pick<FightLayout, "window" | "stage">, figures: readonly Stand[], said: readonly Said[], grown: number): LensSpot | null {
  const captions = captionBoxes(l, figures, said);
  const bodies = figures.map((f) => ({ x: f.feet.x - f.height * 0.32, y: f.feet.y - f.height, w: f.height * 0.64, h: f.height }));
  const intents = figures.filter((f) => f.id !== HERO).map((f) => ({ x: f.intent.x - INTENT_REACH, y: f.intent.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM }));
  const keep = [...captions, ...bodies, ...intents];
  const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
  const x = l.stage.x + MARK.inset;
  const tops = [l.stage.y + (LOOK === null ? MARK.inset : HEAD), ...captions.map((c) => c.y + c.h + CAPTION_GAP)];
  for (const y of tops)
    for (let w = Math.round(LENS.first + (LENS.most - LENS.first) * grown); w >= LENS.least; w -= 4) {
      const box = { x, y, w, h: w, grown };
      if (box.y + box.h <= l.stage.y + l.stage.h / 2 && keep.every((k) => apart(box, k))) return box;
    }
  return null;
}

/**
 * How far SCP-3125 has grown on his lens in this fight, or null: from Act 2 on (art.tsx `lensGrown`), but not in the
 * run's last fight, where it has left the lens and stands in the yard (packet, "The thing at the gate").
 */
export function lensOn(o: Observation, g: Game = gameAt(o)): number | null {
  if (o.screen.view !== "encounter") return null;
  const runsLast = o.run.act === Math.max(...g.content.acts.map((a) => a.act));
  return runsLast && o.screen.case.id === lastCaseOf(g, o)?.id ? null : lensGrown(o.run.act, o.run.day);
}

/** The room the channel mark takes from the captions' right: the mark, its inset, and a gap. */
const MARK_ROOM = MARK.size + MARK.inset - 16 + 8;

/** How far left of a thing's intent the captions keep (its chips stand centred on it), and the least room on his side. */
export const CAPTION_CLEAR = 90;
const CAPTION_LEAST = 320;

/** A caption as drawn (the shell's `Captions`): its line at the large size, 1.3 lines high, 3 px above and below, rows 6 apart. */
const CAPTION_FS = 20;
export const CAPTION_H = Math.round(CAPTION_FS * 1.3) + 6;
export const CAPTION_GAP = 6;
/** A body face's widest mean advance, as a share of its size, and a speaker's capitals at the small size. */
const ADVANCE = 0.52;
const SPEAKER = 0.66 * 14;
/** His head, as a share of his height (an intent's chips: table.tsx `INTENT_REACH`, `INTENT_ROOM`). */
const headOf = (f: Stand): Rect => ({ x: f.feet.x - f.height * 0.32, y: f.feet.y - f.height, w: f.height * 0.64, h: f.height * 0.3 });

/** A caption's width on one line: its words at the large size (at `advance`), its speaker's name at the small, and its padding. */
const lineWidth = (c: Said, advance = ADVANCE): number => Math.ceil(c.text.length * advance * CAPTION_FS + (c.by === null ? 0 : c.by.length * SPEAKER + 8) + 24);
/**
 * The body face's mean advance, as a share of its size, measured on the captions as drawn (G2 r2 p0, the looker-screen's
 * 1024 frames: "with her coat on and her key in her hand." stood on one line 385 px wide): whether a line wraps is read at
 * it, so a line that stands on one line is never cut; where it stands is read at the widest (`ADVANCE`).
 */
const MEAN_ADVANCE = 0.46;

/**
 * The lines said over the stage, each that would wrap across `w` cut at its words into as few pieces, as even as they
 * can be, as each stand on one line, its speaker on the first: the shell's caption keeps the room it is offered once its
 * words wrap, so a wrapped line stood in a box up to twice its width. Regression (G2 r2 p0, the looker-screen 3,
 * 2026-12-17): at 1024 by 768 the Director's first beat broke onto two short lines in a box twice their width, a ragged
 * block over the second, on her fight and on `marks`.
 */
export function fitLines(said: readonly Said[], w: number): readonly Said[] {
  return said.flatMap((c) => {
    if (lineWidth(c, MEAN_ADVANCE) <= w) return [c];
    const words = c.text.split(" ");
    for (let k = 2; k <= words.length; k++) {
      const lines = evenPieces(words, k).map((text, i) => ({ by: i === 0 ? c.by : null, text }));
      if (lines.every((x) => lineWidth(x, MEAN_ADVANCE) <= w)) return lines;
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

/**
 * The cards played this turn, out and face up until the turn ends (2.2; core `playedStaysOut`), in the piles' column:
 * each by its spine (its glyph and its Loud), fanned in the order played, the last on top, their names and words
 * behind the hover. The zone a card flies to as it is played (beats.tsx) and from as the turn ends. Regression (the
 * fight unit, T7 r10, 2026-12-15): the page drew only their count, while the facts place each at "played" and
 * `screen.installed-card-seen` holds every card placed off the chassis's piles to be drawn where it is.
 */
export function OutCards(props: { readonly cards: readonly HandCard[]; readonly rect: Rect; readonly o: Observation | null; readonly most?: number | null; readonly types?: ReturnType<typeof typedCard>; /** The one that has just been made better as it was played, and how much of its length it takes at the replay's speed. */ readonly better?: { readonly uid: number; readonly rate: number } | null }) {
  const n = props.cards.length;
  const words = PILE_TIPS.played;
  const raise = props.cards.map((c) => raisedOf(c, c.uid, props.o)).find((r) => r !== null) ?? null;
  const tip = useSaid({ title: words.title, line: n === 0 ? words.line : raiseLine(`${props.cards.map((c) => c.name).join(", ")}. ${words.line}`, raise) });
  // Where the run's deal says how many cards a turn (`playsLeft`), a place for each stands empty until it is played.
  const places = Math.max(n, props.most ?? 0);
  const step = places <= 1 ? 0 : Math.min(OUT_CARD.w * 0.5, (props.rect.w - OUT_CARD.w) / (places - 1));
  // Its bar comes off to the end, also where the replay is over before.
  const bared = useRef(props.better ?? null);
  if (props.better != null) bared.current = props.better;
  else if (!props.cards.some((c) => c.uid === bared.current?.uid)) bared.current = null;
  const lies = (c: HandCard): ReactNode => <Card face={faceOf(c, c.uid, props.o)} w={OUT_CARD.w} h={OUT_CARD.h} zone={ZONE.played} kindWord={false} spine />;
  return (
    <div {...tip} data-zone={ZONE.played} role="img" aria-label={n === 0 ? words.title : `${words.title}: ${n}`} style={{ ...at(props.rect), isolation: "isolate" }}>
      {Array.from({ length: Math.max(0, (props.most ?? 0) - n) }, (_, i) => (
        <span key={`left:${i}`} aria-hidden="true" data-play-left="" style={{ position: "absolute", left: Math.round((n + i) * step), top: 0, width: OUT_CARD.w, height: OUT_CARD.h, boxSizing: "border-box", borderRadius: "var(--radius)", border: "var(--stroke-hair) dashed var(--ink)", background: "var(--ground)" }} />
      ))}
      {props.most != null && n === 0 ? null : n === 0 ? (
        <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: OUT_CARD.w, height: OUT_CARD.h, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "var(--radius)", border: "var(--stroke-hair) dashed var(--line)", opacity: 0.6 }}>
          <Glyph name="played" size={22} />
        </span>
      ) : (
        props.cards.map((c, i) => (
          <span key={c.uid} style={{ position: "absolute", left: Math.round(i * step), top: 0, width: OUT_CARD.w, height: OUT_CARD.h, zIndex: i + 1 }}>
            {/* Made better on a right-click or a long press, at a card's size beside the piles (raised.tsx). */}
            <RaisedFace card={c} uid={c.uid} o={props.o} w={OUT_CARD.w} h={OUT_CARD.h} side="right" face={CARD}>
              <span style={{ display: "block", pointerEvents: "none" }}>
                {bared.current?.uid === c.uid ? <BarOff w={OUT_CARD.w} h={OUT_CARD.h} after={0} rate={bared.current.rate} flies={c.uid}>{lies(c)}</BarOff> : lies(c)}
              </span>
            </RaisedFace>
            {props.types?.card === c.uid && <TypedKey n={props.types.n} times={props.types.times} size={26} style={{ left: (OUT_CARD.w - 26) / 2, top: OUT_CARD.h - 31 }} />}
          </span>
        ))
      )}
    </div>
  );
}

/**
 * Where what a figure loses and gains is born (the shell's effects): over its chest, and up from there. At its plate his
 * was born under the bonus at his feet (2026-12-22), and a thing's stood on the plate's edge, white on its paper (2026-12-23).
 * As tall as a plate, or the shell keeps a heavy blow's number small.
 */
export function NumbersOf(props: { readonly figure: string; readonly box: Rect }) {
  const b = props.box;
  return <span data-numbers-of={props.figure} aria-hidden="true" style={{ position: "absolute", left: b.x, top: b.y + b.h * 0.62, width: b.w, height: Math.min(64, b.h / 2), pointerEvents: "none" }} />;
}

/** Where the Cardboard Box stands: on the floor at his feet, between him and the cage. */
export function boxSpot(l: Pick<FightLayout, "heroPlate" | "ground">, phone: boolean): Rect {
  const { w, h } = phone ? { w: 36, h: 36 } : { w: 62, h: 60 };
  return { x: l.heroPlate.x + l.heroPlate.w - w, y: l.ground + 2 - h, w, h };
}

/** The counts' row, clear of the box where both stand on the floor. */
export function countsBeside(counts: Rect, spot: Rect, stands: boolean): Rect {
  return !stands || counts.y + counts.h <= spot.y ? counts : { ...counts, w: spot.x - 4 - counts.x };
}

/**
 * The Cardboard Box (2026-12-22): the cards in it stand out of it by his feet until they fly back to his hand. Wait For It
 * sets it down open before anything is in it, and while cards wait to come back it says how many he starts his next turn
 * with (`next`, the cage's `nextHand`). With neither, only its place is there, for the first card to fly to.
 */
export function CardBox(props: { readonly cards: readonly HandCard[]; readonly next: number | null; readonly spot: Rect; readonly o: Observation | null }) {
  const n = props.cards.length;
  const s = props.spot;
  const next = props.next;
  const tip = useSaid({
    title: n === 0 ? "The box" : `${PILE_TIPS.box.title}: ${n}`,
    line: `${n === 0 ? PILE_TIPS.box.open : `${props.cards.map((c) => c.name).join(", ")}. ${PILE_TIPS.box.line}`}${next === null ? "" : ` Your next hand: ${next} cards.`}`,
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
        <span data-value-of={VALUE.box} className="display" style={{ position: "absolute", left: 0, right: 0, bottom: Math.round(front * 0.1), zIndex: 2, textAlign: "center", lineHeight: 1, fontSize: Math.max(13, Math.round(s.w * 0.29)), color: "var(--on-chip)", pointerEvents: "none" }}>
          {n}
        </span>
      )}
      {next !== null && (
        <span className="display" style={{ position: "absolute", right: 0, bottom: n > 0 ? s.h + 3 : front + 5, zIndex: 2, padding: "2px 7px", borderRadius: 10, lineHeight: 1, fontSize: 13, whiteSpace: "nowrap", background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)" }}>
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
 * His Block and his health after a card held or pointed at (`PlayPreview`), drawn by his plate, each while it differs
 * from what he has now. The health is what Final Round's door costs him, seen before the play (2026-12-22).
 */
export function HeroAfter(props: { readonly preview: PlayPreview; readonly block: number; readonly hp: number; readonly plate: Rect }) {
  const { preview: pv, plate } = props;
  const parts = [
    { glyph: "health", now: props.hp, then: pv.hp },
    { glyph: "block", now: props.block, then: pv.block },
  ] as const;
  const shown = parts.filter((p) => p.then !== p.now);
  // One over the other, clear of the Hype and the turn's chips, which stand in a row to their left.
  return shown.map(({ glyph, then }, i) => (
    <span key={glyph} data-preview-of={HERO} data-preview-what={glyph} data-tip-clear="" className="display" style={{ position: "absolute", left: plate.x + plate.w - 70, top: plate.y - 30 - 24 * (shown.length - 1 - i), display: "inline-flex", alignItems: "center", gap: 3, zIndex: "var(--z-live)" }}>
      <Glyph name={glyph} size={18} />
      <Ghost n={then} />
    </span>
  ));
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  const [pointed, setPeek] = useState<number | null>(null);
  const peek = livePeek(pointed, presentedHand(m)?.hand ?? []);
  useEffect(() => {
    if (pointed !== null && peek === null) setPeek(null);
  }, [pointed, peek]);
  const cardEls = useRef(new Map<number, HTMLElement>());
  const handRef = useRef<HTMLDivElement>(null);
  useSwings(handRef);
  const handSig = (presentedHand(m)?.hand ?? []).map((h) => h.uid).join(",");
  useLayoutEffect(() => {
    if (pointed !== null && !stillPointed(cardEls.current.get(pointed))) setPeek(null);
  }, [handSig]);
  // While a card is pointed at, each move of the pointer reads it again once the browser has moved its hover.
  useEffect(() => {
    if (pointed === null || typeof window === "undefined") return;
    const nextFrame = (f: () => void) => {
      const id = requestAnimationFrame(f);
      return () => cancelAnimationFrame(id);
    };
    return watchPointed(window, () => stillPointed(cardEls.current.get(pointed)), () => setPeek((p) => (p === pointed ? null : p)), nextFrame);
  }, [pointed]);
  const [overThing, setOverThing] = useState<number | null>(null);
  // Whether the 3D stage draws: it draws no cell round a shut thing, and hangs the Doorman's keys on him.
  const theatre = useOwnStage();
  // Where a cell just shut is on its way from the cage's place to its own.
  const [door, setDoor] = useState<Door>(null);
  const shutNow = justShut(m);
  const counted = useCounted(shutNow?.prices.length ?? 0, (n) => send({ kind: "local", msg: { t: "heard", what: "counts", step: n - 1 } }));
  const places = useRef<Places | null>(null);
  const latest = useRef(m);
  latest.current = m;
  // The keys that play a card of the row (hand-keys.ts), as the row stands below.
  const input = useInputKind();
  const handKeys = useRef<(e: HandKey) => boolean>(() => false);
  handKeys.current = () => false;
  useLayoutEffect(() => takeHandKeys((e) => handKeys.current(e)), []);
  const drag = useSyncExternalStore(drags.subscribe, drags.get, drags.get);
  const back = useSyncExternalStore(drags.subscribe, drags.getBack, drags.getBack);
  // Kept with the page's own state, whose changes the shell voices (audio.ts `model`).
  const playsOn = overOf(m.legal, drag, m.aim, overThing);
  useEffect(() => props.send({ kind: "local", msg: { t: "over", on: playsOn } }), [playsOn]);
  const dress = props.dress ?? null;
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = fightLayout(dress, m, box);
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
  // What a card held, dragged or pointed at would make the numbers.
  const dragOver = drag === null ? null : drag.over !== null && drag.over.startsWith("e") ? Number(drag.over.slice(1)) : null;
  const pvKey = drag !== null ? previewKey(m.legal, drag.uid, dragOver) : previewKey(m.legal, aim ?? peek, aim !== null ? overThing : null);
  const preview: PlayPreview | null = pvKey === null ? null : (nowTurn?.previews[pvKey] ?? null);
  const card = drag?.uid ?? aim ?? peek;
  const burst = m.told?.burst === true;
  const he = changing(m);
  const things = comesInDark(m) ? [] : standing(m).filter((e) => !unfolding(m) || (e.enemy as string) !== BOSSES_LATER.enemies.scp3125);
  const caged = cagedOf(m);
  const said = dress?.captions?.(m) ?? [];
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  // A card picked up whose one play aims at no thing: a click anywhere in the room plays it (`RoomLit`, `roomClick`).
  const aimName = aim === null ? null : (presentedHand(m)?.hand.find((h) => h.uid === aim)?.name ?? null);
  const freeAim: FreePlay | null = aimKeys.length === 1 && aimKeys[0]!.target === null && aimName !== null ? { key: aimKeys[0]!.key, name: aimName } : null;
  const hp = m.view?.hp ?? o.run.hp;
  const held = presentedHand(m)!;
  const nextHand = dealt ? (cage?.nextHand ?? null) : null;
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
  // The card a Typewriter would type as the turn ends: with the card held played, or as the turn stands (signs.tsx).
  const heldPlays = preview !== null ? [preview] : card === null ? [] : playsOf(m.legal, card).map((k) => nowTurn?.previews[k.key] ?? null);
  // More in the cage than its bars hold, with the card held played: seen while it is still in his hand (the coordinator,
  // 2026-12-22). Held over no thing yet, the cage strains where one of the card's plays is too many.
  const tight = (heldPlays.length === 0 ? [cage] : heldPlays).some((p) => (p ?? cage)?.door.press === "burst");
  // Held over no thing yet, it is read off a play that leaves one to type.
  const typing = heldPlays.length === 0 ? shownTurn : (heldPlays.find((p) => p !== null && typedCard(p.signs) !== null) ?? null);
  const types = typedCard(typing?.signs ?? []);
  const typed = typing?.typed ?? {};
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
  const startCardDrag = (uid: number) => (e: PointerEvent<HTMLDivElement>) => {
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: designRect(cardOf(e.currentTarget)),
      blocked: () => latest.current.shell.replayKind === "other",
      onDrop: (c, target, at) => {
        const r = dropKey(latest.current.legal, c, target);
        if (r === null) return "none";
        // It goes back to its place in the hand, and stands picked there: no No of his.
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
  // A card with a choice of things (`AimCard`): Enter picks it up, and Enter again goes to the first of them.
  const pickCard = (uid: number) => send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  // The card held or dragged, and the things it can go to, each outlined (`AimRing`). LN503 (the owner's rule, 2026-12-19).
  const lifted = drag?.uid ?? aim;
  const goesTo = lifted === null ? [] : targetsOf(playsOf(m.legal, lifted));
  // A card picked that goes to a thing, and the pointer on what it can't go to.
  const aims = aim !== null && freeAim === null && drag === null;
  const astray = aims && overThing !== null && playsOn === null;
  // Picked, it is put down by a click where it can't go or a right click, as by Escape, and is not spent (asked 2026-12-23).
  const putDown = () => send({ kind: "local", msg: { t: "drop" } });
  const lit = drag !== null ? playsOf(m.legal, drag.uid).some((p) => p.target === null) : freeAim !== null;
  const hero = l.stands.get(HERO)!;
  // The hand's places this turn (`keepPlaces`): a played card's slot stays empty, so nothing slides under the pointer.
  const turnKey = placesKey(m.shell.session, enc.case.id as string, v?.turn ?? 0);
  // A hand of one card has two places by turns, in the middle of the row (`turnOver`).
  const one = holdsOne(played);
  const uids = held.hand.map((x) => x.uid);
  const kept = one ? turnOver(places.current, turnKey, uids, ONE_AT) : keepPlaces(places.current, turnKey, uids, (m.obs as BeastObs | null)?.turn?.played.at(-1) ?? null);
  places.current = kept;
  // The row is as long as the turn's hand was, so a card played at its end does not re-centre the rest; and while the
  // turn's hand is dealt, as long as the hand it is dealt to, so the row is laid once and nothing slides as each card
  // lands. Regression (gfx:input tip-open at 1024 by 768, round 1, 2026-12-12).
  const slotCount = Math.max(one ? ONE_AT + 2 : 0, held.hand.length, dealtTo(m.obs, v?.turn ?? enc.turn), ...[...kept.at.values()].map((i) => i + 1));
  const inSlot: (HandCard | undefined)[] = Array.from({ length: slotCount }, () => undefined);
  for (const h of held.hand) inSlot[kept.at.get(h.uid)!] = h;
  handKeys.current = (e) => {
    if (m.shell.intro) return false;
    // Enter on a control is that control's.
    if (e.key === "Enter" && e.target instanceof Element && e.target.closest("button, a[href], [role=button]") !== null) return false;
    const does = keyDoes(e.key, { at: inSlot.map((x) => x?.uid), aim, playsOf: (uid) => playsOf(m.legal, uid), choosing: choice !== null });
    if (does === null) return false;
    if (does.t === "play") act(does.key);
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
  const slots = revealed(l.slots(slotCount), inSlot.map((x) => x !== undefined));
  const inHand = slots.filter((_, i) => inSlot[i] !== undefined);
  const peekAt = peekOf(peek, aim, slots, inSlot);
  const peeked = peekAt < 0 || drag !== null ? null : { card: inSlot[peekAt]!, slot: slots[peekAt]! };
  const liftAt = liftOf(aim, slots, inSlot);
  // A choice from the hand the engine waits on (Give It Away's put-back, Cardboard Box's card): the hand's cards answer it.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const enemyOf = (uid: number): string => ([...enc.enemies, ...things].find((e) => (e.uid as unknown as number) === uid)?.enemy as string | undefined) ?? caged.find((c) => c.uid === uid)?.enemy ?? "";
  const band = { left: l.window.x, top: l.bandTop, width: l.window.w, height: l.window.y + l.window.h - l.bandTop };
  const inCage = l.things.filter((t) => t.stand === "cage").length;
  const coming = comingOf(m);
  const comers = comersOf(m);
  const total = (cage?.caged ?? caged.length) + enc.enemies.length + cameIn(m).length + coming.length;
  const over = (uid: number) => (on: boolean) => setOverThing((x) => (on ? uid : x === uid ? null : x));
  // The card that would stay in his hand, after the card held where one is.
  const keeper = keeperOf(o);
  const keeps = (preview ?? shownTurn)?.kept ?? [];
  const landed = forfeitLanded(o, dare, v?.turn ?? enc.turn);
  const ahead = aheadUp(o, v?.turn ?? enc.turn);
  const heroModel = heroPlate(o, enc, v, hp);
  const owed = owedStill(o, v?.turn ?? enc.turn);
  const dareChips = !dealt || dare === null ? 0 : dare.open.length + dare.due.length + owed.length + (dare.ahead === undefined ? 0 : 1);
  const grown = lensOn(o, played);
  const lens = grown === null ? null : lensSpot(l, [hero, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], said, grown);
  // The first fight it is in, in its first turn, by his deck and the case: a page has no other name for the run.
  const firstOn = grown === 0 && (v?.turn ?? enc.turn) <= 1 && o.screen.view === "encounter" ? `${o.screen.case.id} ${o.run.deck.map((c) => c.uid).join()}` : null;
  // What the things' own rules do, drawn where it happens (signs.tsx; 2026-12-22).
  const signed: readonly Signed[] = l.things.flatMap((t) => {
    const e = things.find((y) => (y.uid as unknown as number) === t.uid);
    const x = lineOf(cage, t.uid);
    const s = l.stands.get(t.figure);
    return e === undefined || x === null || s === undefined || t.stand === "shut" || t.uid === he ? [] : [{ x: thingNow(x, enemyShown(e, v)), after: aimedAt(t.uid), box: figureBox(s, e.enemy as string, played), head: s.intent, dial: dialOf(e), strikes: e.intent !== null && !e.intent.hesitate && e.intent.parts.some((p) => p.part === "hit" && p.perHit * p.hits > 0) }];
  });
  // A card a machine worked on is drawn as the step leaves it: what it has become, once it is out.
  const smallCard: SignsProps["small"] = (uid, booth) => {
    const then = booth?.out === true && m.obs !== null && encounterOf(m.obs) !== null ? m.obs : o;
    const c = [...then.run.deck, ...o.run.deck].find((x) => (x.uid as unknown as number) === uid);
    if (c === undefined) return null;
    const w = booth?.w ?? Math.round(OUT_CARD.w * 1.3);
    const h = Math.round((w * OUT_CARD.h) / OUT_CARD.w);
    const face = faceOf(c, uid, then);
    return { name: c.name, w, h, drawn: booth === undefined ? <Card face={face} w={w} h={h} zone="net" kindWord={false} spine /> : w < WORDLESS_UNDER ? <PictureCard face={face} w={w} h={h} /> : <NarrowCard face={face} numbers={boothNumbers(c.name, cardNumbers(then, c), face.loud ?? null, w)} w={w} h={h} playable selected={false} zone="booth" /> };
  };
  // A door shut pays: its price is counted out one thing at a time, and more tune in with each (the coordinator, 2026-12-22).
  const tally: Tally | null = shutNow === null || shutNow.prices.length === 0 ? null : { prices: shutNow.prices, counted, big: slamFor(wonByThisStep(m) ? lastDoor(o) : null, shutNow.heads) };
  const barObs: BeastObs = shutNow === null ? o : { ...o, inCells: o.inCells + (tally === null ? shutNow.heads : Math.round((shutNow.heads * counted) / tally.prices.length)) };
  // On a phone the same fight, laid out and played for a finger (phone/play.tsx).
  if ("phone" in l)
    return <PhoneFight bits={{ m, room, send, dress, l: l as PhoneFightLayout, o, enc, dealt, cage, dare, shownTurn, aimKeys, freeAim, preview, doors: doors === null ? null : { ...doors, faint: doorsNew }, barsThen, places: kept, missed: missedBy(preview?.does ?? sureOf(heldPlays)), heldPlays, aimedAt, tight, burst, tally, barObs, calming, pick, pickOn, things, caged, said, held, heroModel, landed, ahead, choice, done, enemyOf, inCage, coming, comers, total, played, theatre, lens, firstOn, lit, turnKey, machines: signed.filter((t) => t.dial !== undefined && !t.x.inCage), signed, small: smallCard, lineOf: (uid) => lineOf(cage, uid), over, overThing: drag === null ? overThing : dragOver, goesTo }} />;
  const cut = fightCut(m, l);
  const backdrop = look.backdrop(enc.case.id as string, cage?.gate?.stage);
  // The door that wins the fight is shutting on what stands in the cage.
  const shutting = l.things.some((t) => t.stand === "cage" && caged.some((c) => c.uid === t.uid));
  return (
    <div
      data-region="fight"
      style={{ ...PAGE, ...litBy(backdrop) }}
      onClick={(e) => {
        // The room takes the click for a card that goes anywhere in it.
        if (aim !== null && choice === null && !e.defaultPrevented && roomClick(e.target)) putDown();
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
      {LOOK !== null ? (
        <Finder
          o={barObs}
          dress={dress}
          act={chapterAct(m)}
          size={l.size}
          live={hp > 0}
          plate={{ ...heroModel, statuses: [] }}
          money={{ gold: o.run.gold, tip: { title: `${o.run.gold} prize money`, line: PRIZE_LINE } }}
          deck={{ ...deckSays(o, true), open: () => send({ kind: "drawer", open: "deck" }) }}
          held={<Held o={o} />}
          counts={<LeftBehind o={o} />}
          map={o.run.map === undefined ? null : { tip: { title: "The map", line: MAP_LINE }, here: false, open: () => send({ kind: "drawer", open: "map" }) }}
        />
      ) : <DeskBar
        o={barObs}
        dress={dress}
        act={chapterAct(m)}
        w={l.bar.w}
        style={{ ...at(l.bar) }}
        counts={[o.run.gold, behindCount(gameAt(o), o)]}
        deck={deckCount(o, true)}
        left={<BarItem glyph="prize" n={o.run.gold} valueOf={VALUE.prize} label={`Prize money ${o.run.gold}`} tip={{ title: `${o.run.gold} prize money`, line: PRIZE_LINE }} />}
        right={
          <>
            <DeckItem o={o} open={() => send({ kind: "drawer", open: "deck" })} fight />
            <Held o={o} />
            <LeftBehind o={o} />
            {o.run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: MAP_LINE }} />}
          </>
        }
      />}
      {/* The picture darkened toward its foot, as a player's is (LN26): dress, under every line and intent. */}
      {dress?.foot !== undefined && <div aria-hidden="true" style={{ position: "absolute", left: l.stage.x, top: l.stage.y + l.stage.h, width: l.stage.w, height: 0, pointerEvents: "none" }}>{dress.foot(l.stage.w)}</div>}
      <FloorOn backdrop={backdrop} stage={l.stage} window={l.window} radius={dress?.frame.radius ?? 0} />
      {LOOK !== null && <Shade ground={floorOf(backdrop).far} w={l.size.w} words={HEAD} />}
      <div data-room="" data-at-once="" {...(aim === null ? {} : { [TAKES_CLICKS]: "" })} style={{ display: "contents", ...inCut(cut) }} onClick={(e) => {
        if (freeAim === null || !roomClick(e.target)) return;
        e.preventDefault();
        act(freeAim.key);
      }}>
      <Fear hp={hp} max={o.run.maxHp} bars={cage?.bars ?? 0} />
      {lit && <RoomLit rect={{ x: l.stage.x, y: l.stage.y, w: l.stage.w, h: l.bandTop - l.stage.y }} over={drag !== null && drag.over !== null} />}
      {/* The stage takes a card with no target dropped on it. */}
      <div data-drop={DROP.stage} aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      {/* His channel's mark in the picture's top corner, faint: the fight is his video (LN18, LN26). A picture, never a control. */}
      {LOOK === null && dress?.mark !== undefined && <div aria-hidden="true" style={{ position: "absolute", left: l.stage.x + l.stage.w - MARK.size - MARK.inset, top: l.stage.y + MARK.inset, pointerEvents: "none" }}>{dress.mark(MARK.size)}</div>}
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
        const key = t.stand === "loose" ? (aimKeys.find((k) => k.target === t.uid)?.key ?? null) : null;
        // Its moves in order follow where it stands (G2: every enemy's hover shows its pattern), and its traits, as far as
        // ten lines hold (table.tsx `hoverSays`).
        const also = key === null ? "" : aimSays(shownTurn, nowTurn?.previews[key] ?? null, t.uid, (c) => cardNamed(o, c)).line;
        const line = hoverSays({ enemy: e.enemy as string, also, stands: figureLine(t.stand, x === null ? null : thingNow(x, enemyShown(e, v))), asks: asksOf(x) !== "", next: e }, played);
        return <FigureTip key={`tip-${t.uid}`} box={figureBox(s, enemyOf(t.uid), played)} held={lifted !== null} id={t.figure} {...pageOf(e.enemy as string)} actionKey={key} onOver={over(t.uid)} wrong={aims} title={e.name} line={line} />;
      })}
      {comers.map((c) => {
        const s = l.stands.get(thingFigure(c.into ?? c.uid));
        return s === undefined ? null : <ComingSpot key={`next-${c.uid}`} comer={c} says={comingLine(cageOf(o), c)} box={figureBox(s, c.enemy, played)} over={s.intent} />;
      })}
      {/* One row high while its second would stand empty: it was seen as a white half from every fight's first second (the coordinator, 2026-12-23). */}
      {LOOK === null ? (
        <Plate plate={heroModel} name="You" rect={l.heroPlate} emptyRow={dareOnPlate(heroModel.statuses.length, dareChips)} style={lowPlate(hp, o.run.maxHp)} />
      ) : (
        heroModel.statuses.length > 0 && <div className="plate" style={{ ...at(l.heroPlate), height: undefined, width: undefined, padding: 4, zIndex: "var(--z-live)" }}><StatusRow figure={HERO} statuses={heroModel.statuses} u={1} /></div>
      )}
      <div data-tip-clear="" aria-hidden="true" style={{ ...at(l.heroPlate), pointerEvents: "none" }} />
      {/* A hand card's note lies clear of the cage it changes (asked 2026-12-23). */}
      {peek !== null && <div data-tip-clear="" aria-hidden="true" style={{ ...at(l.cage), pointerEvents: "none" }} />}
      <div {...{ [lifted === null ? TIP_SPARE : "data-tip-clear"]: "" }} data-ends-clear="" aria-hidden="true" style={{ ...at(l.ends), pointerEvents: "none" }} />
      {(m.rest !== null || landed !== null || ahead !== null) && (
        <div style={{ ...at(l.notes), display: "flex", alignItems: "flex-end", gap: 8, zIndex: "var(--z-live)", pointerEvents: "none" }}>
          <span style={{ pointerEvents: "auto", display: "inline-flex", gap: 8 }}>
            <RestedNote heal={m.rest} />
            <ForfeitNote landed={landed} />
            <AheadNote up={ahead} />
          </span>
        </div>
      )}
      {preview !== null && <HeroAfter preview={preview} block={v?.block ?? enc.block} hp={hp} plate={LOOK !== null && l.battery !== undefined ? { ...l.battery, y: l.battery.y + l.battery.h + 62 } : l.heroPlate} />}
      {/* No number of the fight before the replay has dealt it (the recipe, step 6: a step that cuts to a fight through
          another cut draws its page before the fight's start folds in). */}
      <CardBox cards={held.box} next={nextHand} spot={boxSpot(l, false)} o={o} />
      {dealt && cage !== null && <CageCounts cage={cage} chalk={shownTurn?.chalk ?? 0} box={countsBeside(l.counts, boxSpot(l, false), held.box.length > 0 || nextHand !== null)} preview={preview} held={pageObs(m)?.hype} />}
      {dealt && dare !== null && <DareChips dare={dare} owed={owed} box={daresAt(l, heroModel.statuses.length, dareChips)} told={m.told?.dares ?? []} landed={m.told?.forfeits?.length ?? 0} />}
      <ForfeitFlies landed={m.told?.forfeits ?? []} to={{ x: hero.feet.x, y: hero.feet.y - hero.height * 0.45 }} />
      {/* Each shut thing down in its cell, what the cell pays on its tag; the open cage over what stands in it, bars in front (2.4; packet 9). */}
      <ShutCells m={m} l={l} enemyOf={enemyOf} g={played} theatre={theatre} cage={dealt ? cage : null} door={door} onDoor={setDoor} onHeard={(what) => send({ kind: "local", msg: { t: "heard", what } })} tally={tally} />
      <OpenCage keys={hisCell(m)} rect={l.cage} inside={insideOf(l)} onLands={() => send({ kind: "local", msg: { t: "heard", what: "lands" } })} onStands={() => send({ kind: "local", msg: { t: "heard", what: "sits" } })} heads={inCage} play={freeAim} shut={shutting} under={door === "there"} tight={tight} burst={burst} tally={tally} up={cage === null ? 0 : barsDrawn(cage)} more={cage === null ? 0 : barsMore(cage, preview)} onRod={(step) => send({ kind: "local", msg: { t: "heard", what: "rod", step } })} />
      {theatre && <InFront stage={l.stage} />}
      {dealt && cage !== null && !shutting && door === null && <CagePay pays={cage.pays} preview={preview} rect={l.cage} tight={tight} burst={burst} clear={lifted !== null} />}
      {dealt && cage?.pairs !== undefined && !shutting && door === null && <CagePairs cage={cage} preview={preview} rect={l.cage} things={l.things} />}
      {dealt && cage?.oneHand !== undefined && !shutting && door === null && <RungTag room={cage.oneHand} plays={heldPlays} rect={l.cage} />}
      {dealt && cage?.oneHand !== undefined && <Mores cage={cage} turn={shownTurn} plays={heldPlays} feetOf={(uid) => l.signs.get(uid) ?? null} drawn={(uid) => <Twice uid={uid} o={o} />} />}
      {dealt && <OfferFan offer={cage?.offer} preview={preview} boxOf={(on) => (on === "cage" ? l.cage : door !== null ? null : cellBoxOf({ m, l, enemyOf, g: played }, on))} />}
      {dealt && cage !== null && <CagePlate cage={cage} box={l.plate} preview={preview} />}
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
        const sign = signAfter(shown, aimedAt(uid)?.move, lostBy(x));
        // The card held's play on this thing: a click on its plate plays it, as a click on its figure does.
        const plateKey = t.stand === "loose" ? (aimKeys.find((k) => k.target === uid)?.key ?? null) : null;
        // The button takes the hover over the whole plate. Its tip describes this target even before the pointer moves.
        const thing = x === null ? null : thingNow(x, shown);
        const playsAs = plateKey === null ? null : (nowTurn?.previews[plateKey] ?? null);
        // A card another takes for this one says so first: what little it does here is his noise.
        const steps = landsOn(playsAs) === null ? undefined : signMarks(shownTurn, playsAs, uid, (c) => cardNamed(o, c)).find((s) => s.glyph === SIGN_GLYPH.stepsIn);
        const also = aimSays(shownTurn, playsAs, uid, (c) => cardNamed(o, c));
        const outcome = also.misses ? { title: "It misses", line: "" } : thing === null ? null : playsAs?.shutsIn.includes(uid) === true ? shutInSays(thing) : breakPreview(thing, playsAs?.things[String(uid)] ?? null);
        const play = plateKey === null || aimName === null || thing === null ? undefined : (
          <PlatePlay figure={t.figure} actionKey={plateKey} card={aimName} thing={e.name} outcome={steps === undefined ? outcome : { title: "Lands on another", line: steps.tip.line }} also={steps === undefined ? also.line : ""} onOver={over(uid)} />
        );
        return (
          <div key={uid}>
            {t.stand === "loose" && <div data-drop={DROP.thing(uid)} aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, pointerEvents: "none" }} />}
            {/* The thing as drawn takes a card dropped on it too, however wide it reaches (the Rat Swarm's heap). */}
            {t.stand === "loose" && <div data-drop={DROP.thing(uid)} aria-hidden="true" style={{ ...at(figureBox(s, e.enemy as string, played)), pointerEvents: "none" }} />}
            {t.stand === "loose" && <NumbersOf figure={t.figure} box={figureBox(s, e.enemy as string, played)} />}
            {/* Its own hover keeps off its sign (`data-tip-clear`), which a card held changes as he points at it. */}
            {t.stand !== "cage" && uid !== he && (
              <div data-tip-clear="" {...(lifted === null ? {} : OVER_IT_ATTRS)} style={{ position: "absolute", left: s.intent.x, top: s.intent.y + (sleeps(room, uid) ? s.height * 0.18 : 0), transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }}>
                <IntentRow figure={t.figure} intent={idleSign(room, uid, preview?.oneHand, aimedAt(uid)?.move) ?? withTaken(intentOf(sign.enemy, caught, played, cage?.waiting, sign.lost), shownTurn, uid, preview)} u={1} style={sign.style} />
              </div>
            )}
            {thing !== null && <ThingLine thing={thing} rises={uid === he} onBody={wornBy(thing, { in3D: theatre })} turn={v?.turn ?? enc.turn} enemy={shown} box={rect} held={lifted !== null} preview={aimedAt(uid)} gives={doors?.on === uid ? doors.gives : 0} calming={calming} pick={pickOn.includes(uid) ? pick : null} signs={signMarks(shownTurn, preview, uid, (c) => cardNamed(o, c), OVER_IT)} play={play} />}
            {t.stand === "loose" && goesTo.includes(uid) && <AimRing figure={t.figure} box={ringAround(figureBox(s, e.enemy as string, played), rect)} over={playsOn !== null && uid === (landsOn(preview)?.to ?? playsOn)} />}
          </div>
        );
      })}
      <Signs things={signed} atDoor={atTheDoor(cage, m)} door={cage?.door ?? null} cage={l.cage} stage={l.stage} preview={preview} typed={typed} sure={sureOf(heldPlays)} ends={ends} endsNow={signsNow} bars={barsThen} him={{ x: hero.feet.x - hero.height * 0.3, y: hero.feet.y - hero.height, w: hero.height * 0.6, h: hero.height }} block={{ now: v?.block ?? enc.block, end: preview?.block ?? v?.block ?? enc.block }} small={smallCard} made={m.told?.made} told={m.told ?? null} pile={l.piles.discard} still={levelOf(m.shell.settings.motion) === "off"} mouth={{ x: hero.feet.x + hero.height * 0.14, y: hero.feet.y - hero.height * 0.82 }} hand={{ x: hero.feet.x + hero.height * 0.5, y: hero.feet.y - hero.height * 0.58 }} />
      <ComesBack cards={givenBack(m)} from={{ x: l.cage.x + l.cage.w / 2, y: l.cage.y + l.cage.h * 0.55 }} pile={l.piles.discard} small={smallCard} stage={l.stage} rate={levelOf(m.shell.settings.motion) === "off" ? 0 : speedFactor[m.shell.settings.speed]} />
      {doors !== null && signed.filter((t) => t.x.uid === doors.on).map((t) => <OwnDoor key="own-door" doors={doors} faint={doorsNew} him={t.box} tips={lifted === null} />)}
      <CagedIntents
        cage={l.cage}
        top={Math.min(l.cage.y - 6, ...l.things.flatMap((t) => (t.stand === "cage" ? [l.stands.get(t.figure)!.intent.y] : [])))}
        rows={l.things.flatMap((t) => {
          const e = t.stand === "cage" ? things.find((x) => (x.uid as unknown as number) === t.uid) : undefined;
          return e === undefined ? [] : [{ figure: t.figure, intent: withTaken(intentOf(enemyShown(e, v), caughtByEvery(shownTurn, t.uid), played, cage?.waiting, lostBy(lineOf(cage, t.uid))), shownTurn, t.uid, preview) }];
        })}
      />
      {/* His line is read as the fight opens: no tooltip stands on it while it can stand elsewhere, nor a held card's at all. */}
      {captionBoxes(l, [hero, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], said).map((r, i) => (
        <div key={i} data-tip-clear="" data-line-clear="" aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />
      ))}
      {said.length > 0 && <Captions {...captionsAt(l, [hero, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], said)} />}
      <ScriptOver m={m} cut={cut} l={l} things={things} room={l.window} />
      <GateSays m={m} l={l} px={20} w={420} />
      <RoomLight m={m} l={l} />
      <Lamps m={m} l={l} />
      <Tape m={m} kase={enc.case.id as string} />
      </div>
      <div
        data-region="band"
        style={{ position: "absolute", ...band, borderTop: "var(--stroke-hair) solid var(--line)", ...(dress === null ? {} : { borderBottomLeftRadius: dress.frame.radius, borderBottomRightRadius: dress.frame.radius }) }}
      >
        {/* The video's timeline: played as far as the room is caged, loaded as far as the open cage holds (LN18, LN26). */}
        {dress?.timeline !== undefined && <Rail w={band.width} h={20}>{dress.timeline((cage?.caged ?? caged.length) / Math.max(1, total), band.width, inCage / Math.max(1, total), total, coming.length)}</Rail>}
        <RoomSpot width={band.width} words={roomWords(total, cage?.caged ?? caged.length, inCage, coming.length)} />
        {/* Its own stacking context: the fan's order and the peek over it stay under the page's panels, drawers and tips. */}
        <style>{HUNG_CSS}</style>
        <div ref={handRef} data-zone={ZONE.hand} style={{ position: "absolute", left: l.hand.x - l.window.x, top: l.hand.y - l.bandTop, width: l.hand.w, height: l.hand.h, isolation: "isolate" }}>
          {inHand.length > 0 && <div {...{ [TIP_SPARE]: "" }} aria-hidden="true" style={{ position: "absolute", left: inHand[0]!.x, top: inHand[0]!.y, width: inHand.at(-1)!.x + inHand.at(-1)!.w - inHand[0]!.x, height: inHand[0]!.h, pointerEvents: "none" }} />}
          {slots.map((r, i) => {
            const h = inSlot[i];
            const spot = { position: "absolute", left: r.x, top: r.y - (i === liftAt ? PICK_LIFT : 0), width: r.w, height: r.h, zIndex: i + 1 } as const;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            // An empty slot draws nothing: a dashed well where a card was played read as a missing card.
            if (h === undefined) return null;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as unknown as number) === h.uid)?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const playable = choice === null ? h.playable : chosen !== null;
            const says = choice === null ? playSays(h, plays, enc, nowTurn) : choiceSays(h.uid, chosen);
            // What a Clerk cuts him for it if it is still here as the turn ends (signs.tsx `CutStamp`), and what one is cutting him for it now.
            const cut = cutOf(ends, h.uid);
            const spared = cut === null && clerksCaught && card !== h.uid && !deadLine(h).never;
            const wasCut = m.cuts?.find((x) => x.card === h.uid);
            const own = cardSays(shownTurn, sureOf(plays.map((k) => nowTurn?.previews[k.key] ?? null)), () => h.name);
            const does = cut === null ? `${spared ? CLERKS_IN : ""} ${own}`.trim() || null : `${signText(cut, (u) => things.find((x) => (x.uid as unknown as number) === u)?.name ?? "It", () => h.name)} ${own}`.trim();
            const wish = wishOf(sureOf(card === h.uid && preview !== null ? [preview] : plays.map((k) => nowTurn?.previews[k.key] ?? null)), h.uid);
            const rot = rots.get(h.uid);
            const would = plays.map((k) => nowTurn?.previews[k.key] ?? null);
            const again = overAgain(would);
            const narrowCard = r.w < SLOT.w && !r.spine;
            const whole = faceOf(h, h.uid, o);
            const down = plays.length > 0 ? startCardDrag(h.uid) : undefined;
            const drawn = narrowCard ? (
              <NarrowCard face={whole} numbers={handNumbers(o, h)} w={r.w} h={r.h} playable={playable} selected={aim === h.uid} says={says} onPointerDown={down} />
            ) : !r.spine && loudOff(whole, r.w) ? (
              <LoudOffCard face={whole} w={r.w} h={r.h} playable={playable} selected={aim === h.uid} spine={r.spine} says={says} onPointerDown={down} />
            ) : (
              // A spine's name and numbers are drawn by `SpineMarks`, so the shell's own spine name is not asked for (no
              // `inSight`): a spine named twice read its name twice.
              <Card face={whole} w={r.w} h={r.h} zone={ZONE.hand} playable={playable} kindWord={false} tips selected={aim === h.uid} spine={r.spine} says={says} textLeast={wordsLeast(r.w)} onPointerDown={down} />
            );
            // A card that cannot be played now (Hard's junk; A Hundred Days with the cage empty) is drawn faded, and
            // says why when pointed at (round 1's lookers, 2026-12-11; T3-noise-count (3)).
            const dead = choice === null && !h.playable && plays.length === 0;
            const up = r.spine || choice !== null || plays.length === 0 || drag !== null || back?.uid === h.uid ? 0 : aim === h.uid ? UP.picked : peek === h.uid ? UP.pointed : 0;
            const rests = !r.spine && up === 0 && peek !== h.uid && aim !== h.uid;
            const bet = betOf(o, h);
            const noWin = bet !== null && bet > enc.enemies.length && !r.spine ? <DareNoWin bet={bet} left={enc.enemies.length} /> : null;
            // The card made better, on a right-click or a long press (raised.tsx); its tooltip says so.
            const raise = raisedOf(h, h.uid, o);
            const face = dead ? (
              <DeadCard name={h.name} card={h} g={played} raise={taught ? raise : null}>
                {drawn}
              </DeadCard>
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
              <ActionButton actionKey={chosen} style={style} attrs={fan}>
                {face}
              </ActionButton>
            ) : plays.length === 1 ? (
              // The keyboard's one step (LN503, 2026-12-19): Enter plays a card with one play at once, a card that takes
              // a thing with one thing to go to among them. A card with a choice of things is picked up by Enter
              // (`AimCard`).
              <OneWayCard name={h.name} taught={taught} actionKey={plays[0]!.key} picked={aim === h.uid} on={plays[0]!.target === null ? null : (enc.enemies.find((e) => (e.uid as unknown as number) === plays[0]!.target)?.name ?? null)} now={[does, plays[0]!.target === null ? playNow(cage, pickOf(o, h), nowTurn?.previews[plays[0]!.key] ?? null) : null].filter((x) => x !== null).join(" ") || null} raise={raise} style={style} attrs={fan}>
                {face}
              </OneWayCard>
            ) : (
              <AimCard name={h.name} taught={taught} now={does} disabled={plays.length === 0} selected={aim === h.uid} onClick={() => (aim === h.uid ? goToPlace(0) : pickCard(h.uid))} raise={raise} style={style} attrs={fan}>
                {face}
              </AimCard>
            );
            return (
              <div
                key={h.uid}
                ref={(el) => {
                  if (el !== null) cardEls.current.set(h.uid, el);
                  else cardEls.current.delete(h.uid);
                }}
                // A card dragged is under the pointer, so its place stands empty, as in Delve! (a first-time player, 2026-12-22), until it is home.
                style={{ ...spot, ...(down === undefined ? {} : { touchAction: "none" }), ...((drag ?? back)?.uid === h.uid ? { opacity: 0 } : {}) }}
                {...(takesThing(plays) ? { [TAKES_THING]: "" } : {})}
                // With words open, the press that closes them is the card's too, which it only lifts (phone/play.tsx).
                {...(choice === null ? { "data-tip-through": "" } : {})}
                // A spine's name and numbers are drawn beside its card, and fly with it.
                {...(r.spine ? { "data-flies": "" } : {})}
                // The whole face is the handle: a press on a mark drawn over the card (its Loud, a spine's numbers) picks it
                // up too. A press on the card itself is the card's own. Regression (the fresh player, 2026-12-22): a drag
                // that began on the Loud mark in the picture's corner lifted nothing.
                onPointerDown={(e) => down !== undefined && !ownPress(e.target) && down(e)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(h.uid)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setPeek((p) => (p === h.uid ? null : p))}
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
                  const does = cardClick({ keyboard: e.detail === 0, choosing: choice !== null, plays, picked: aim === h.uid });
                  if (does === "pass") return;
                  e.preventDefault();
                  e.stopPropagation();
                  send({ kind: "local", msg: does === "drop" ? { t: "drop" } : { t: "aim", card: h.uid } });
                }}
              >
                {!r.spine && up === 0 && aim !== h.uid && <Peg plays={!dead} w={r.w} drop={UNDER_RAIL + 5} bite={7} />}
                <div {...(rests ? { [HANGS]: "" } : {})} style={{ ...standsUp(up, astray && aim === h.uid), ...(r.spine ? {} : rests ? hangs(h.uid, r.w) : comesForward(up)) }}>
                  {rot !== undefined && <Rot uid={h.uid} so={rot} w={r.spine ? r.inSight : r.w} h={r.h} turn={i} />}
                  <RaisedFace card={h} uid={h.uid} o={o} w={r.w} h={r.h} side="above">
                    {control}
                  </RaisedFace>
                  {rot !== undefined && <Fingers uid={h.uid} so={rot} w={r.w} u={r.spine ? 0.5 : 1} name={h.name} />}
                  {cage?.better?.includes(h.uid) === true && <BetterMark name={h.name} />}
                  {wish !== null && <WishMark wish={wish} name={h.name} />}
                  {again !== null && wish === null && <TimesOver kind={again} name={h.name} />}
                  {fitsSlip(would) && <FitsMark name={h.name} />}
                  {types?.card === h.uid && <TypedKey n={types.n} times={types.times} size={r.spine ? 28 : 44} style={{ left: r.spine ? 0 : 6, top: r.spine ? r.h * 0.5 : r.h * 0.51 - 46 }} />}
                  {keeper !== null && keeps.includes(h.uid) && <StaysNote by={keeper} w={r.spine ? r.inSight : r.w} size={28} />}
                  {wasCut !== undefined ? (
                    <CutStamp key="was" n={wasCut.n} w={r.spine ? r.inSight : r.w} h={r.h} spine={r.spine} was={levelOf(m.shell.settings.motion) === "off" ? "lies" : "comes"} />
                  ) : (cut !== null || spared) && <CutStamp n={cut?.n ?? 0} w={r.spine ? r.inSight : r.w} h={r.h} spine={r.spine} />}
                  {r.spine && <SpineMarks face={whole} numbers={handNumbers(o, h)} inSight={r.inSight} w={r.w} h={r.h} />}
                  {input === "keys" && i < HAND_KEYS.length && <KeyOf n={HAND_KEYS[i]!} at={(r.spine ? r.inSight : r.w) / 2} />}
                </div>
              </div>
            );
          })}
          {cage?.next !== undefined && choice === null && <NextUp next={cage.next} risks={cage.push > 0} box={slots[nextPlace(kept, ONE_AT)]!} />}
          {peeked !== null && <Peek card={peeked.card} slot={peeked.slot} room={l.hand.w} size={slotOf(l.size)} o={o} />}
        </div>
      </div>
      {/* The piles at the band's left (2.2): drawn from, discarded to, played this turn, used up this fight. */}
      {toPlay !== null ? (
        <PlaysLeft {...toPlay} rect={l.piles.draw} />
      ) : (
        <Pile pile="draw" words={pileTip("draw", played)} n={held.draw} rect={l.piles.draw} send={() => send({ kind: "drawer", open: DRAWER.draw })} />
      )}
      <Pile pile="discard" words={pileTip("discard", played)} n={held.discard} rect={l.piles.discard} send={() => send({ kind: "drawer", open: DRAWER.discard })} />
      <OutCards cards={held.out.filter((c) => c.uid !== m.told?.made?.card)} rect={l.piles.played} o={o} most={toPlay?.limit ?? null} types={types} better={m.told?.better === undefined || levelOf(m.shell.settings.motion) === "off" ? null : { uid: m.told.better, rate: speedFactor[m.shell.settings.speed] }} />
      <Pile pile="exhausted" words={pileTip("exhausted", played)} n={held.exhausted} rect={l.exhausted} />
      {/* The ends of the turn, or the pending choice in their place: never over the hand, never drawn as the turn's end (L100). */}
      {choice !== null ? (
        <>
          <ChoicePrompt choice={choice} spot={l.choice} giving={cage?.giving} />
          {done !== null && (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ ...at(l.done), fontSize: "var(--fs-xl)" }}>
              DONE
            </ActionButton>
          )}
        </>
      ) : (
        dealt && shownTurn !== null && aim === null && <DoorWay ends={endsNow(shownTurn, m.legal)} box={openDoorBox(things, l, played)} />
      )}
      {choice === null && (
        dealt && shownTurn !== null && <Ends ends={endsNow(shownTurn, m.legal)} waits={awaited(m, enc.case.id as string, things)} free={one ? 0 : freeNow(held.hand, toPlay)} lit={nothingLeft(held.hand, m.shell.replayKind === "other")} box={l.ends} send={send} disabled={false} />
      )}
      {/* At END TURN's right hand, a disc of its make (asked 2026-12-23: "UNDO beside it"; it stood far off in the corner, small and grey). */}
      <UndoButton style={{ ...at(l.undo), padding: 0, minHeight: 0, borderRadius: "50%", background: INKS.steel, color: "var(--chip)", border: "3px solid var(--chip)" }} />
      <DragLayer
        // Over a thing it is seen through, so the thing it is about to be played on stands behind it (2026-12-23).
        draw={inTheAir}
        clear={(over) => (over !== null && over !== DROP.stage ? 0.72 : false)}
        faceOf={(uid) => {
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined ? null : faceOf(h, h.uid, o);
        }}
      />
    </div>
  );
}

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
  // A key pressed again while the turn was ending ends no second turn (cage.tsx `endTaken`).
  if (endKeyStale(e.timeStamp)) return true;
  send({ kind: "act", key });
  endKeyTaken();
  return true;
};
