// The fight's page (packages/shell/src/game.ts `Views.fight`; T7 r1, the fight unit, 2026-12-14), over the stage the
// shell draws from table.tsx `sceneOf`. The packet's section 4 and the mechanic page's sections 2 to 4:
//
// - the run bar (bar.tsx), Scuff's plate under her feet with her marks and the debts' crack, each foe's plate with its
//   statuses and what it holds of hers, its intent over its head as glyph and number, and its landing under its health
//   (at the Last Park, Skate with her beside Velvet's while it is listed);
// - the line under her plate (line.tsx): the bar of four kinds, Grip and the counter; dragged onto a foe to land it, every
//   foe it can land on ringed while it is held (LN503);
// - the band: Energy as a skate wheel, the piles, the hand of taped cut-outs, UNDO and the kicktail sticker.
//
// A click never spends a card: it picks the card up, and the next click plays it. A card with no target is played by that
// next click on the stage, or dragged there (T7 r5, LN503, LN508: the gesture a person tries). A card with a target is dragged onto its foe, or onto the stage when one foe is all it can be for, or picked up
// by a click and then its foe clicked (its plate or its figure), however many foes stand. While such a card is held, by a
// drag or a click, it stands raised over the hand and every foe it can be played on is ringed, at its plate and at its
// feet; a click on it again or anywhere off a foe puts it back, as Escape does. A finger's tap on a fanned card's spine
// shows the card first and never plays it (the shell's hand, gfx/input/hand.spec.ts). Words at rest are the cards' names,
// "Energy" and the sticker's two (L60, L108); every sentence is behind a hover (L74). Nothing of the fight is drawn before
// the presented view holds it, and a number not dealt yet is blank, never 0.

import { HeldNote, heldSays } from "./held-note.tsx";
import { fightId, useFirstFights } from "./first-fights.ts";
import { RideSum, floorBeside, sumStands } from "./ride-sum.tsx";
import type { CSSProperties, MouseEvent, PointerEvent as ReactPointerEvent, ReactNode, Ref } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { FigureId, ActionKey, Intent, CardFace, Deal, Legal, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { CAPTION_WORDS } from "../../../packages/shell/src/page.ts";
import { asksToRead } from "../../../packages/shell/src/lesson/lead.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import type { DragState } from "../../../packages/shell/src/ui/drag.ts";
import { drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { refusals } from "../../../packages/shell/src/ui/refused.ts";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import type { Said as Line_ } from "../../../packages/shell/src/ui/Caption.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { InPlay } from "../../../packages/shell/src/ui/InPlay.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { TAKES_CLICKS, TIP_STANDS, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { EncounterView, EnemyView, View } from "../../../packages/core/src/index.ts";
import { capitalize, cardLabel, gameForRun } from "../../../packages/core/src/index.ts";
import { sceneOf } from "../content/act1.ts";
import { castName } from "../content/act2.ts";
import { game } from "../content/index.ts";
import { PARK } from "../content/park.ts";
import { OWNER_LINE } from "../mechanics/debt/said.ts";
import { countedFx } from "../mechanics/line/boards.ts";
import { TAKES_ALL_NEXT } from "../mechanics/line/park.ts";
import { setLinePoints } from "../mechanics/line/counts.ts";
import { cardFxOf, cardLineOf, isPlain, kindAt, symbolsAt } from "../mechanics/line/data.ts";
import type { Her } from "../mechanics/line/data.ts";
import { ONCE_DONE, clauseWords } from "../mechanics/line/effects.ts";
import { wornFx } from "../mechanics/line/stale.ts";
import { againFirst, againOf } from "./again.ts";
import { upSays } from "../mechanics/line/wheel.ts";
import { HandFace, cardTop, stampTop } from "./hand-face.tsx";
import { HandSlim } from "./hand-slim.tsx";
import type { Lifts } from "./hand-on.ts";
import { HAND_PLACE, liftedFrom, useHandOn } from "./hand-on.ts";
import { SCUFFED } from "./scuffed.tsx";
import type { Gets, LineChip } from "./kerb-line.tsx";
import { Line, LineHeld, splitOf } from "./kerb-line.tsx";
import { Carried, HerLight, inTheAir, stands, teaches } from "./hand-moves.tsx";
import { laidW } from "./hand-row.ts";
import { handCard, useHandKeys } from "./hand-keys.ts";
import { Chipper, REFUSES, feedOf, mealOf } from "./chipper.tsx";
import { BoardSign, noLanding } from "./board-sign.tsx";
import { bailSays } from "./bill-words.ts";
import { blowsOn, costsOf, leftsOf, struckBy } from "./costs.ts";
import type { OverHead } from "./does.tsx";
import { OverHim, overHigh, overWide, rowsApart } from "./does.tsx";
import { WholeMeals, asideOf, hangsOn } from "./his-deed.tsx";
import { Pile, Undo, Wheel } from "./grip.tsx";
import { Asked, LandComes, LandMark, NoLanding, SKATE_H, SkateMark, holdsOf, landLook } from "./land.tsx";
import { Board, RideOn } from "./tail.tsx";
import { tailW } from "./way-on.tsx";
import { useStrips } from "./under.ts";
import { u, unit } from "./unit.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { BossName, bossName } from "./boss-name.tsx";
import { HerHouse, isOver } from "./her-house.tsx";
import { ParkDark } from "./park-dark.tsx";
import { CrowdAsk, CrowdSign } from "./crowd.tsx";
import { OWES_BESIDE, OwesMark, PartPops, popsAt } from "./pops.tsx";
import { cannot } from "./stickers.ts";
import { Stopped } from "./stopped.tsx";
import { markGlyph } from "./place-marks.ts";
import { pointing, pointsAt, tillUp, useAnswered } from "./pointed.ts";
import { type SmallCard, smallCard } from "./card-plus.tsx";
import { Companion } from "./quits.tsx";
import { TurnedUp } from "./trace.tsx";
import { CarriedCard } from "./carried.tsx";
import { Brings } from "./brings.tsx";
import { broughtBy } from "./brought.ts";
import { LiftFlight } from "./lifted.tsx";
import { SignAnswers, goesOut } from "./answers.tsx";
import { LetOff, saidThen } from "./let-off.tsx";
import { NoBrakes } from "./brakes.tsx";
import { PayFlight, PaysHere, Pours, SpotMoves, SpotThing, WayUp, guardOf, liveThings, thingAt, wakes, wouldDo } from "./spot-board.tsx";
import { MarkHangs } from "./mark-hangs.tsx";
import { MarkSign } from "./mark-sign.tsx";
import { markFoot } from "./mark-size.ts";
import { PlaceSign, besideSign, costOf, endsBefore, onSign, openEnd, saidOn, signFoot, usePlaceAsked } from "./spot-sign.tsx";
import { HisName, himself } from "./his-name.tsx";
import { FallenWords, FoePlate, shortOf, walksOff } from "./fallen.tsx";
import { FightKerb } from "./kerb-fight.tsx";
import { kerbFalls } from "./kerb.tsx";
import { BlowMarks, FourLit, LandingCount, MakesRoom, WillHit, chestIn, willHit } from "./sum.tsx";
import { KIND_NAME, asksFirst, landingAt, landings, offSign, outOf, skateEnd, speaksOfGrip } from "./line.tsx";
import { cornerSizes } from "./margins.ts";
import { NEXT_FOOT, NextIn, letsIn, nextAs, nextAt, nextFrom, withWaiting } from "./next-in.tsx";
import type { Stamp } from "./line.tsx";
import { HandStamp, NOTHING, darkened, scoresNothing } from "./line.tsx";
import { KIND_INK } from "./skin.tsx";
import type { HeldTo } from "./takes.tsx";
import { CarriedSays, TakesRing, landingMatters, marksOf, placeMatters, sizeOver, styleLies, takesPlate } from "./takes.tsx";
import { deedGlyph, pileShuts, shutsNext, stampNext } from "./shut-out.tsx";
import { countingLess, pinnedOf, scoringNothing } from "./signs.tsx";
import { godName } from "./gods.ts";
import { Asks, Owes, asksSize, asksThen, debtOn, overHis, owedPx, owesBeside, pricesOver } from "./asks.tsx";
import { knowsPlaying } from "./played.ts";
import { Foretold, UNSURE, WOULD_FRAMES, wouldPace } from "./num.tsx";
import { endsOnTheCook } from "./stop-figure.tsx";
import type { Numbers, Ridden, Would } from "./would.ts";
import { goesBack, litTricks, coinOf, doesNothing, endThen, landsWith, ridden, standsWith, sureParts, thingNext, turnsTo, staysOut, useBrings, useOnEach, useOnHer, useKeeps, useWould } from "./would.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { FightLayout, FightMech, FightPlace, Keys, LineView, Said, Shape, SkateObs, Wiped, MarkDone } from "./shape.tsx";
import { BLOW_H, CONTROL, DRAWN_SHARE, DROP, END, VALUE, ZONE, mechOf, pageObs, foeOfFigure } from "./shape.tsx";
import type { PartKey } from "../content/keys.ts";
import { foe, wayOf, looksLike } from "../content/keys.ts";
import type { DesignBox } from "../../../packages/shell/src/layout/screens.ts";
import { toThird } from "../mechanics/line/cardop.ts";
import type { Bar, Clause, LineState } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { hammersOf } from "./hammers.ts";
import { Hung, dropsStamp, hangsHere, looseEnd } from "./hung.tsx";
import { dialIn } from "./hour.tsx";
import { Written } from "./written.tsx";
import { FightEnds } from "./last.tsx";
import { usePaceVars } from "./pace.ts";
import type { HandCard } from "./table.tsx";
import { IN_PLAY_H, asTheyStand, LINES, LOST_CHIP, SLOT_MOST, encounterOf, faceOf, foePlate, handRoom, handRules, handScale, heroPlate, hitsBackFor, inPlayRect, intentOf, laidFoes, layoutFor, overFallen, overFrom, overTo, pilesAt, placeIn, placeOf, placeSignRect, presentedHand, redrawn, risesAgain, upBy, saidRect, saidUnder, standing, stilledBy, stylesFoot, takesHealth, whoHeIs } from "./table.tsx";

type Props = ViewProps<Shape>;

/**
 * A part drawn over the stage on its own layer from the first frame: the plates and the line changed what they are
 * composited with during a fight's first replay and kept it, so a replay's picture differed from the next by an edge
 * pixel of a health bar and of the line (stage-contract.spec.ts, "a replay draws the same twice"; T7 r1 fixer,
 * 2026-12-15).
 */
export const OWN_LAYER = { willChange: "transform" } as const;
/** How large the signs of a debt's price are over the head of the daemon who came for it, and beside her. */
const ASKS_PX = { over: 24, beside: 20 } as const;
/** How high the row of them beside her is: what is told of a sign the first time stands over it. */
const OWES_HIGH = 40;
/** Where the last fight's debts lie, beside the health of whoever it is they give Block to: on the stone past the last of them. Null in any other fight, and where too many have walked in. */
function debtsLie(debt: FightMech["debt"], l: FightLayout, box: DesignBox): (Rect & { readonly px: number }) | null {
  const owed = debt.owed.filter((d) => d.ways.length > 0), x = Math.max(0, ...l.foes.map((f) => f.plate.x + f.plate.w)) + 24 * l.u, w = box.size.w - 16 * l.u - x, px = owedPx(owed, w, 34 * l.u);
  return owed.length === 0 || px < ASKS_PX.beside * l.u ? null : { x, y: l.kerb.y + l.kerb.iron, w, h: l.kerb.stone, px };
}

/** What the crowd wants and what her board does stand on the iron after the line, and the most each is wide there. */

/** The ring at a foe's feet while what is held can go on him (takes.tsx), in px of the page as drawn: a target mark, wider than a landing's ring. */
const AIM_RING = 72;
/** What stands over one of them, as it is drawn: its middle and its foot, how wide and how high. */
export type OverOne = { readonly uid: number; readonly x: number; readonly foot: number; readonly wide: number; readonly high: number };
/**
 * Where the daemons wear what their debts ask, over what they will do: on nobody's head and nothing over another, and under
 * nothing that stands along the page's top, the place's sign, who is next in and the signs at its corner. The others' is beside
 * her (asks.tsx `Owes`).
 */
function pricesWorn(over: readonly OverOne[], mech: Pick<FightMech, "debt"> | null, l: FightLayout, place: FightPlace, next: { readonly right: number; readonly room: number }, box: DesignBox): ReturnType<typeof pricesOver> {
  const signs = over.filter((s) => s.high > 0).map((s): Rect => ({ x: s.x - s.wide / 2, y: s.foot - s.high, w: s.wide, h: s.high }));
  const heads = l.foes.filter((f) => over.some((s) => s.uid === f.uid)).map((f): Rect => { const him = f.height * DRAWN_SHARE; return { x: f.feet.x - him * 0.1, y: f.intent.y, w: him * 0.2, h: him * 0.16 }; });
  const corner = cornerSizes(box.size.w, false), from = Math.min(corner.x, box.size.w - next.right - next.room);
  const top: Rect = { x: from, y: 0, w: box.size.w - from, h: Math.max(corner.foot, NEXT_FOOT * l.u) };
  return pricesOver(
    over.flatMap((s) => { const debt = debtOn(mech, s.uid); return debt === null ? [] : [{ uid: s.uid, x: s.x, top: s.foot - s.high, size: asksSize(debt, ASKS_PX.over) }]; }),
    [...signs, ...heads, placeSignRect(place, l.u), top],
    { to: [box.size.w - 8, top.x - 6], rows: 2, gap: 4 },
  );
}
/** From where to where on the stage's floor nobody stands: from her to the first of them. */
function roomBeside(l: Pick<FightLayout, "hero" | "stage" | "foes">, box: DesignBox): { readonly from: number; readonly to: number } {
  const said = saidRect(l, box);
  return { from: l.hero.feet.x + l.hero.height * 0.5, to: said.x + said.w };
}
/** How far over a foe's feet its landing mark's centre stands (table.tsx: half the mark). */
const LAND_OVER_FEET = 26;


/** Whether no card can be played now: what is left of the turn is how it ends. */
export const nothingToPlay = (legal: readonly Legal<Shape>[]): boolean => !legal.some((l) => (l.key as string).startsWith("play:"));

/** The plays of a card: its keys, each with its target (null: none). */
export function playsOf(legal: readonly Legal<Shape>[], uid: number): { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => (l.action.t === "play" && (l.action.card as number) === uid ? [{ key: l.key, target: l.action.target === null ? null : (l.action.target as number) }] : []));
}

/** A card's play with no foe to pick, which the stage takes; null for a card with a foe to pick or none to play. */
export const freePlay = (plays: readonly { readonly key: ActionKey; readonly target: number | null }[]): ActionKey | null => plays.find((x) => x.target === null)?.key ?? null;

/** What a pointer's click on a hand card does: picks it up or puts it back, shows a fanned card first, or nothing. */
export type CardClick = { readonly t: "pick" } | { readonly t: "show" } | { readonly t: "none" };

/**
 * A pointer's click on a hand card (`Fight`), from what the press was. A click or a tap never spends a card (the owner,
 * 2026-12-12, BRIEF 5.99: "sometimes I will click on a card and I don't actually want to play it"): it picks the card up,
 * or puts it back, and a second click on the foe or the stage plays it (`StageTake`), as a drag does. A press that dragged
 * the card brings no click here, and a quick one that only slipped does (the shell's ui/drag.ts). A finger's tap on a spine
 * shows its card. `feeds`: the Wood Chipper would take it, whether or not it can be played.
 */
function clickOnCard(c: { readonly touch: boolean; readonly spine: boolean; readonly aimed: boolean; readonly feeds?: boolean; readonly plays: readonly { readonly key: ActionKey; readonly target: number | null }[] }): CardClick {
  if (c.touch && c.spine && !c.aimed) return { t: "show" };
  return c.plays.length > 0 || c.feeds === true ? { t: "pick" } : { t: "none" };
}

/**
 * The stage while a card with no foe to pick is up: one place to press, and the press plays the card. It lies over the
 * landing marks, so the press that plays a card never lands the line.
 */
export function StageTake(props: { readonly card: string; readonly actionKey: ActionKey; readonly rect: Rect; readonly touch: boolean; /** It says so in words, while she is told how a card is played. */ readonly says: boolean }) {
  const tip = useTip({ title: `Play ${props.card}`, line: props.touch ? "Tap here to play it." : "Click here to play it." });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} control={CONTROL.playHere} attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", zIndex: "var(--z-live)" }}>
      {props.says && <span style={{ position: "absolute", /* Between her plate and the first foe's landing, which it would lie on. */ left: props.touch ? "43%" : "46%", top: "50%", transform: "translate(-50%, -50%)", padding: "6px 14px", borderRadius: "var(--radius)", background: "var(--ink)", color: "var(--paper)", whiteSpace: "nowrap" }}>{props.touch ? "TAP HERE TO PLAY" : "CLICK HERE TO PLAY"}</span>}
    </ActionButton>
  );
}

/**
 * What stands over `StageTake`: the place's sign, who is next in, the line. While a card with no foe to pick is up
 * (`takes`) the whole stage waits for it, so a press on any of these plays the card as one beside them does, and its words
 * open by a hold or the mouse's rest; a button among them keeps its own press. Regression (played by thumb, 2026-12-24): the
 * sign of The Great No's lay where every fight before took the tap, which opened twelve lines over her and played nothing.
 *
 * `onAsk`: the pointer is on one of them, and with the card up on the stage. The Wood Chipper stands in front of the stage and
 * takes no card for it: a press on it with one it won't have (`REFUSES`) plays nothing, as one let go there by a drag doesn't.
 */
export function OverStage(props: { readonly takes: ActionKey | null; readonly act: (key: ActionKey) => void; readonly onAsk?: (on: boolean) => void; readonly children: ReactNode }) {
  const { takes, act, onAsk } = props, refused = (e: { readonly target: EventTarget }) => (e.target as Element).closest(`[${REFUSES}]`) !== null;
  return (
    <div
      {...(takes === null ? {} : { [TAKES_CLICKS]: "" })}
      style={{ display: "contents" }}
      onPointerOver={(e) => {
        if (onAsk === undefined || !pointsAt(e)) return;
        onAsk(takes !== null && !refused(e));
        tillUp(e, () => onAsk(false));
      }}
      onPointerLeave={() => onAsk?.(false)}
      onClick={(e) => {
        if (takes === null || e.detail === 0 || refused(e) || (e.target as Element).closest("button, [data-action-key]") !== null) return;
        e.stopPropagation();
        act(takes);
      }}
    >
      {props.children}
    </div>
  );
}

/** What a click on the fight takes for itself: a control, a card, a plate (an aimed card's foe). */
const TAKES_A_CLICK = "button, [data-action-key], [data-card-uid], [data-control], [data-plate-of]";

/** Whether a pointer's click on the fight puts the card picked up back: one is held, and the click lands on nothing that takes it. */
const putsBack = (aim: number | null, detail: number, takenBySomething: boolean): boolean => aim !== null && detail !== 0 && !takenBySomething;
/** A press on the page beside all of that, by mouse or finger, with the card `aim` up. */
export const pressBeside = (aim: number | null, send: Props["send"]) => (e: MouseEvent<HTMLDivElement>): void => {
  if (putsBack(aim, e.detail, (e.target as Element).closest(TAKES_A_CLICK) !== null)) send({ kind: "local", msg: { t: "drop" } });
};

/**
 * While a line can be landed, a finger on a foe's body lands it on him whatever of his lies over him there: a sign on his body takes the tap for him, and opens its
 * words by a hold. A button keeps its own. Regression (a visitor's three fights by finger, 2027-01-02): a tap on the middle of a foe opened the words of what he had seized, and nothing landed.
 */
export function useBodies(act: (key: ActionKey) => void): { readonly onPointerDownCapture: (e: ReactPointerEvent<HTMLElement>) => void; readonly takes: (e: MouseEvent<HTMLElement>) => boolean } {
  const lands = useRef<ActionKey | null>(null);
  return {
    onPointerDownCapture: (e) => {
      const fight = e.currentTarget, { clientX: x, clientY: y } = e;
      const over = e.pointerType === "mouse" ? [] : [...fight.querySelectorAll<HTMLElement>('[data-control="land-at"]')].flatMap((el) => ((r) => (r !== undefined && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? [{ key: el.dataset["actionKey"] as ActionKey, off: Math.abs(x - (r.left + r.right) / 2) }] : []))(el.firstElementChild?.getBoundingClientRect()));
      lands.current = over.sort((a, b) => a.off - b.off)[0]?.key ?? null;
      fight.toggleAttribute(TAKES_CLICKS, lands.current !== null);
    },
    takes: (e) => {
      const key = lands.current;
      lands.current = null;
      e.currentTarget.removeAttribute(TAKES_CLICKS);
      if (key === null || e.detail === 0 || (e.target as Element).closest("button, [data-action-key]") !== null) return false;
      act(key);
      return true;
    },
  };
}

/**
 * The play a card dropped on `target` (a `data-drop`) takes: a card with no target wherever on the stage it is dropped,
 * a foe's place included; a card with one on the foe it is dropped on, or anywhere on the stage when one foe is all it
 * can be for. Null for a drop that plays nothing.
 *
 * The owner's play, 2026-12-19 ("I can't seem to play pressure flip!"): in a fight of one foe, Pressure Flip dragged up
 * onto the stage, as every card with no target is played, sprang back with no word of why.
 */
export function playAt(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], target: string | null): ActionKey | null {
  if (target === null) return null;
  const on = plays.find((x) => (x.target === null ? true : DROP.foe(x.target) === target));
  if (on !== undefined) return on.key;
  return target === DROP.stage ? soleFoePlay(plays) : null;
}

/**
 * Which of the places that are marked (takes.tsx) a card let go on `target` goes to: her who takes it, whatever of the stage
 * it is over, where it is for nobody; the foe it is for; the Wood Chipper, where that would have it (`feeds`). Null for a
 * place that takes it not: it goes home from there.
 */
export function cardGoes(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], feeds: boolean, target: string | null): string | null {
  if (target === DROP.chipper) return feeds ? DROP.chipper : null;
  const key = playAt(plays, target), on = plays.find((x) => x.key === key)?.target;
  return on === undefined ? null : on === null ? DROP.stage : DROP.foe(on);
}

/**
 * Which of the page's places a card held is over at all (ui/drag.ts `takes`): each that takes it, and each that stands in
 * front of the stage and does not. Let go on one of those it goes home, and is never played on somebody else past it.
 */
export const cardMeets = (plays: Parameters<typeof playAt>[0], target: string): boolean => target === DROP.chipper || playAt(plays, target) !== null || (foeOfFigure(target as FigureId) !== null && playAt(plays, DROP.stage) !== null);

/**
 * A card that has to be told which of them it is for, let go over the stage and over none of them: it is asked there, and
 * the card stays picked, as a click on it leaves it. Regression (played by mouse, 2026-12-28): Stomp let go on the empty
 * stage, where every other card had been played, lay in the hand again without a word.
 */
export function asksWhom(plays: Parameters<typeof playAt>[0], held: Pick<DragState, "x" | "y">, handTop: number): boolean {
  if (plays.length < 2 || held.y >= handTop) return false;
  refusals.say("On which one?", held);
  return true;
}

/** The face of the Style held, which goes among those in play; null for any other card, and with none held. */
export function styleOf(hand: readonly HandCard[], held: number | null): CardFace | null {
  const h = held === null ? undefined : hand.find((x) => x.uid === held);
  return h?.type === "habit" ? faceOf(h) : null;
}

/** Where her line goes, let go on `target`: the foe or the thing of the place it lands on there. */
export const lineGoes = (ends: ReturnType<typeof landings>, target: string | null): string | null => (landingAt(ends, target) === undefined ? null : target);

/**
 * A card that takes a foe, when one foe is all it can be for: its one play there, which Enter makes at once on the card
 * focused and a drop anywhere on the stage makes; null with several foes to pick from (Enter picks it up) or none. The
 * keys played such a card at once before a press picked it up, and keep doing so (asked 2026-12-19).
 */
export function soleFoePlay(plays: readonly { readonly key: ActionKey; readonly target: number | null }[]): ActionKey | null {
  return plays.length === 1 && plays[0]!.target !== null ? plays[0]!.key : null;
}

/** Where a card or the line is dropped on a foe, and where a press plays a card picked up on it: its figure down to its plate. */
const foeDropRect = (f: FightLayout["foes"][number]): Rect => ({ x: f.plate.x, y: f.intent.y, w: f.plate.w, h: f.plate.y + f.plate.h - f.intent.y });

/** The hand card being dragged now, or null: read as its uid alone, so a move of the pointer draws nothing again. */
function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === ZONE.hand ? d.uid : null;
}

/** The drop a card dragged now is over (ui/drag.ts `DragState.over`), or null. */
function dragOver(): string | null {
  return drags.get()?.over ?? null;
}

/** Whether the line is being dragged now (LN503: every foe it can land on is ringed while it is). */
function draggingLine(): boolean {
  const d = drags.get();
  return d !== null && d.from === ZONE.line;
}

/**
 * What a hand card's cost mark says its play takes (page.ts `Says`): the cost its face shows, of the energy the page counts, on each of
 * its plays. None for a card with no play now or no cost.
 */
export function costSays(face: Pick<CardFace, "cost">, plays: readonly { readonly key: ActionKey }[]): Says | null {
  if (face.cost === null || plays.length === 0) return null;
  return { what: "costs", of: VALUE.energy, n: face.cost, on: plays.map((p) => p.key) };
}

/** What is off the first card she plays this turn and off no other, by the wheel it saves on; gone once it is spent. */
export function OnceOff(props: { readonly line: LineView; readonly phone?: boolean }) {
  const { first, grind } = props.line.once;
  const tip = useTip({ title: "Once a turn", line: [first > 0 ? `The first card you play this turn costs ${first} less.` : "", grind ? "The first grind you play this turn costs nothing." : ""].filter((x) => x !== "").join(" ") }, { focusable: false });
  if (first === 0 && !grind) return null;
  const phone = props.phone === true;
  return (
    <span {...tip} data-once="" className="display" style={{ display: "inline-flex", alignItems: "center", gap: phone ? 5 : 10, fontSize: phone ? asText(11) : "var(--fs-sm)", lineHeight: 1.1, whiteSpace: "nowrap", color: "var(--game-spin)" }}>
      {/* A card, or a grind, with what the wheel then gives for it. */}
      {first > 0 && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          <Glyph name="plain" size={phone ? 13 : 20} /> −{first}
        </span>
      )}
      {grind && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          <Glyph name="grind" size={phone ? 13 : 20} /> 0
        </span>
      )}
    </span>
  );
}

/** What a hand card says while the engine waits on a choice from the hand: the card picked leaves the hand. */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/**
 * A card with a target, picked up by a click and then played on its target's plate or figure, with the tooltip that
 * says so. With one foe to be for (`one`, its play there), Enter plays it at once, as the keys did before a click
 * picked it up: its button takes the keys alone, and its slot in the hand takes a pointer's click (`Fight`).
 */
function AimButton(props: { readonly card: HandCard; readonly note: string | undefined; readonly plays: number; readonly feeds: boolean; readonly one: ActionKey | null; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  // A card nothing ever plays (Hard's Pebble) is not "can't be played now" (the first-timer's found 17).
  const never = props.card.type === "junk";
  const tip = useTip({ title: cardLabel(props.card), line: noted(props.note, props.plays === 0 && props.feeds ? FEED_LINE : props.plays === 0 ? (never ? "Nothing plays it. It only takes a place in your hand." : "It can't be played now.") : props.aimed ? "Now click the one it's for, or click it again to put it back." : AIM_LINE) });
  // One that can be played is its own word for it once she has played one; one that can't, or bears a stamp, says why.
  const says = !knowsPlaying() || (props.plays === 0 && !props.feeds) || props.feeds || props.note !== undefined ? tip : null;
  if (props.one !== null)
    return (
      <ActionButton keyboardOnly actionKey={props.one} control="aim" tip={says} style={props.style} attrs={props.aimed ? { ...props.attrs, "data-selected": "true" } : props.attrs}>
        {props.children}
      </ActionButton>
    );
  // A card that cannot be played now is no aim: `aim` names a card picked up for its foe, which the explanation walker
  // presses as one (explain.spec.ts; the integrator, T7 r5: a card too dear wore it and its click picked nothing up).
  return (
    <UiButton control={props.plays === 0 && !props.feeds ? "hand-card" : "aim"} label={cardLabel(props.card)} disabled={props.plays === 0 && !props.feeds} selected={props.aimed} onClick={props.onPick} style={props.style} attrs={props.attrs} tip={says ?? undefined}>
      {props.children}
    </UiButton>
  );
}

/** A card that can't be played now but may be fed to the Wood Chipper. */
export const FEED_LINE = "It can't be played now, but the Wood Chipper would eat it.";

/** What a card with a foe to pick says: the click that picks it up, and the drag. */
const AIM_LINE = "Click it, then click the one it's for. Or drag it onto them.";

/**
 * A card with one play and no foe to pick: picked up by a click on it (its slot takes the pointer's click: `Fight`) and
 * played by the next on the stage, by a drop there, or by Enter once focused. Its tooltip says so: "Play Ollie" alone invited a click that did nothing (T7 r1
 * p1 fixer, 2026-12-15; the first-timer's found 3), and the click it invited did nothing until T7 r5 (LN503, LN508). A
 * card with a foe is never one, even with one foe to pick: drawn so, Pressure Flip took no press and rang no foe, and
 * its foe's plate took no press after it (the owner's play, 2026-12-19).
 */
const PLAY_LINE = "Click it, then click the stage. Or drag it up there.";
/** A hand card's line with what its stamp means before it. */
export const noted = (note: string | undefined, line: string): string => (note === undefined ? line : `${note} ${line}`);
/** The same card once it is up. */
export const LIFTED_LINE = "Now click the stage to play it, or click the card again to put it back.";
function PlayButton(props: { readonly card: HandCard; /** Played now it would change nothing. */ readonly idle: boolean; /** What its stamp means, said first. */ readonly note: string | undefined; readonly k: ActionKey; readonly up: boolean; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  // How a card is played is told until she has played a few, and never of one that would do nothing; what its stamp means always is.
  const how = knowsPlaying() || props.idle ? "" : props.up ? LIFTED_LINE : PLAY_LINE;
  const tip = useTip({ title: how === "" ? cardLabel(props.card) : `Play ${cardLabel(props.card)}`, line: noted(props.note, how).trim() }, how === "" && props.note === undefined ? { hovers: false } : {});
  return (
    <ActionButton keyboardOnly actionKey={props.k} tip={tip} style={props.style} attrs={props.up ? { ...props.attrs, "data-selected": "true" } : props.attrs}>
      {props.children}
    </ActionButton>
  );
}

/**
 * A picked-up card's play on a foe by a click on the foe's figure, its drop's whole box under its plate (the plate,
 * drawn over it, takes the same click). Out of the Tab order: the plate is the keys' stop. A click on the figure did
 * nothing; only the plate took the card (the owner's play, 2026-12-19).
 */
function AimAt(props: { readonly card: string; readonly foe: string; readonly actionKey: ActionKey; readonly rect: Rect; readonly body: Rect }) {
  const him = useRef<HTMLSpanElement>(null), tip = useTip({ title: props.foe, line: `Click to play ${props.card} on ${props.foe}.` }, { anchor: () => him.current });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}><Body el={him} at={props.body} from={props.rect} /></ActionButton>;
}

/** The words of what lies on the stone or under it stand over that, their foot at the stone's edge (the owner's sheet, 2026-12-24: "it stands on y 552, upwards"). */
export const overIron = (l: Pick<FightLayout, "kerb" | "u">): number => Math.round(l.kerb.y + l.kerb.iron - 2 * l.u);
/** What is said of a foe stands beside his head, on her side (the same sheet). */
export const BESIDE_HIM = { [TIP_STANDS]: "side" } as const;
/** He himself in his column `from`: what is said of him stands beside this. */
export const Body = (props: { readonly el: Ref<HTMLSpanElement>; readonly at: Rect; readonly from: Rect }) => <span ref={props.el} {...BESIDE_HIM} aria-hidden="true" style={{ ...at({ ...props.at, x: props.at.x - props.from.x, y: props.at.y - props.from.y }), pointerEvents: "none" }} />;

/**
 * All of a foe's column over his stone while there is a line to land on him and nothing held for him: pressed, she lands on
 * him, as on his strip, and what stands under the pointer is who he is. Out of the Tab order: the strip is the keys' stop.
 */
function LandAt(props: { readonly actionKey: ActionKey; readonly name: string; readonly line: string; readonly rect: Rect; readonly body: Rect }) {
  const him = useRef<HTMLSpanElement>(null), tip = useTip({ title: props.name, line: props.line }, { anchor: () => him.current });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="land-at" attrs={{ tabIndex: "-1", "data-own-touch": "" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}><Body el={him} at={props.body} from={props.rect} /></ActionButton>;
}

/**
 * A figure on the stage as a thing with a meaning (LN496): over the figure, from its head to its feet, its plate's words
 * on a hover and its page on a click (a foe's `e:<id>`, her health's). The 3D stage draws figures the page cannot
 * point at: hovering or clicking a Sister, the daemon or Scuff did nothing, and only the plates answered (T7 r5 p1,
 * first-timer 2, looker-rules 1). It stands under the plates, the intents and the landing marks, and takes no drop: a
 * drop is read by place (ui/drag.ts). While a card held can be played on the foe, `AimAt` stands there instead.
 */
export function figureRect(feet: { readonly x: number; readonly y: number }, height: number, plateTop: number): Rect {
  const w = Math.round(height * FIGURE_W);
  const bottom = Math.min(feet.y, plateTop);
  return { x: Math.round(feet.x - w / 2), y: Math.round(feet.y - height), w, h: Math.max(0, Math.round(bottom - (feet.y - height))) };
}
/** A figure's width over its height, for its anchor: the body, not the reach of what it holds. */
const FIGURE_W = 0.5;

export function FigureAnchor(props: { readonly name: string; readonly line: string; readonly page: string | undefined; readonly rect: Rect; readonly figure: string }) {
  const tip = useTip({ title: props.name, line: props.line }, { focusable: false, acts: false, ...(props.page === undefined ? {} : { page: props.page }) });
  return <span {...tip} {...BESIDE_HIM} data-figure-anchor={props.figure} role="img" aria-label={props.name} style={{ ...at(props.rect), position: "absolute", cursor: props.page === undefined ? "default" : "pointer" }} />;
}

/** What her line comes to after the ride she is about to take (would.ts `ridden`), worked out once for a page; null while she isn't. */
export const rideLeaves = (o: SkateObs, asked: boolean): Ridden | null => {
  if (!asked) return null;
  if (!LEFT.has(o)) LEFT.set(o, ridden(o));
  return LEFT.get(o)!;
};
const LEFT = new WeakMap<SkateObs, Ridden | null>();
/**
 * Who loses his turn by a ride, of those over whom no blow says it (costs.ts `Over`). `lost`: he does not have it by any
 * landing either, so nothing of his move is left to say. It hangs on no end she points at: his sign would go from under her pointer.
 */
function stopsOf(turn: SkateObs["turn"], blows: ReadonlyMap<number, unknown>): { readonly lost: ReadonlySet<number>; readonly stops: ReadonlySet<number> } {
  const by = (turn?.ends.find((e) => e.key === turn.sticker)?.stops ?? []).filter((uid) => !blows.has(uid));
  const keeps = (uid: number): boolean => turn!.ends.some((e) => (e.kind === "land" || e.kind === "thing") && !e.wins && e.goesOn !== true && e.stops?.includes(uid) !== true && !e.took.some((t) => t.uid === uid && outOf(t)));
  return { lost: new Set(by.filter((uid) => !keeps(uid))), stops: new Set(by.filter(keeps)) };
}

/** Whether she holds this part. */
export const holdsPart = (o: Pick<SkateObs, "run">, k: PartKey): boolean => o.run.relics.some((r) => r.relic === (k as string));

/** Whom a trick of the line sticks to, by the name the fight shows it. */
const framerOf = (o: SkateObs, uid: number): string => (o.screen.view === "encounter" ? o.screen.enemies.find((e) => (e.uid as number) === uid)?.name : undefined) ?? "One of them";

/**
 * What a card in hand is stamped with now, or null. A trick that would score nothing: of the last one's kind on a turn
 * that pays nothing for that (`LineView.stale`), or the one the undercity hushes. A trick of the kind a sign forbids, or the
 * Huntsman's net hangs over: what it costs her. The same trick again in one line, once it counts for nothing (`line/stale.ts`). The card that is eaten if she ends her turn with it. And what whoever came up with her does to it: how
 * often it goes off for having waited, that it will wait if she ends her turn now, eaten for good if she plays it now, or hatched under the Limpet. And what came out of the Wood Chipper: free, once.
 */
export function stampOf(h: Pick<HandCard, "card" | "tier" | "uid" | "health">, mech: FightMech | null, locals = false): Stamp | null {
  const stamp = countedUp(h, mech, stampBesides(h, mech, locals)), bail = mech?.line.brings[String(h.uid)]?.now?.bail;
  // Regression (dealt, 2026-12-28): at 3 health Walk It Off said that it takes 3, and all her coin went, 337.
  if (bail !== undefined && stamp?.barred !== true) return { glyph: "gold", says: `\u2212${bail.coin}`, coin: bail.coin, line: `Play it and it takes all your health: ${bailSays(bail.coin, bail.to)}.`, ...(scoresNothing(stamp) ? { nothing: true } : {}) };
  if (h.health === undefined || stamp?.barred === true) return stamp;
  // Blood Tape: what it takes of her health, since her energy is short; whatever else is so of the card is said after it.
  const costs = `You are short of energy: it costs you ${h.health} health.`;
  return { glyph: "health", says: `\u2212${h.health + (stamp?.takes ?? 0)}`, line: stamp === null ? costs : `${costs} ${stamp.line}`, ...(scoresNothing(stamp) ? { nothing: true } : {}) };
}
/** The small wheel on a card that counts more than once under No Brakes, by itself or beside what its stamp says already. */
function countedUp(h: Pick<HandCard, "uid">, mech: FightMech | null, stamp: Stamp | null): Stamp | null {
  const n = mech?.line.countsUp[String(h.uid)], kind = mech?.line.wheel?.kind ?? null;
  if (n === undefined || kind === null || stamp?.barred === true || scoresNothing(stamp)) return stamp;
  const wheel = { glyph: "wheel", says: `\u00d7${n}`, ink: KIND_INK[kind] } as const;
  return stamp === null ? { ...wheel, line: upSays(mech!.line.wheel, n) } : stamp.also === undefined ? { ...stamp, also: wheel } : stamp;
}
function stampBesides(h: Pick<HandCard, "card" | "tier" | "uid">, mech: FightMech | null, locals: boolean): Stamp | null {
  if (mech === null) return null;
  const { stale, management: m } = mech.line;
  const brought = mech.line.brings[String(h.uid)];
  // A card that goes more than once says so beside whatever else its stamp says that it brings on her: how many tricks it is. Every number on it is for all of them, so none
  // of them is to be multiplied by this.
  const often = brought?.again == null ? null : mech.line.company.waits?.uid === (h.uid as number) ? { glyph: "put_by", says: null } as const : { glyph: "trick", says: String(brought.goes) } as const;
  const oftenToo = (x: Stamp): Stamp => (often === null ? x : { ...x, also: often });
  const def = game.content.cards[h.card as keyof typeof game.content.cards];
  const d = def === undefined ? null : cardLineOf(game, def);
  // The kind it is a trick of here: a plain card is one of the spot's under Locals Only.
  const kind = d === null ? null : isPlain(d, h.tier) ? (locals ? (mech.line.spot.kinds[0] ?? null) : null) : kindAt(d, h.tier);
  // Done so often that no symbol of it is left, it is no trick to a sign, to the room or to the place; only No. still refuses it (cardop.ts `join`).
  const bare = mech.line.brings[String(h.uid)]?.bare === true;
  if (d !== null && (kind !== null || !isPlain(d, h.tier))) {
    const { roped, ropedOff = "grind" } = mech.line.marks;
    if (roped && (kind === ropedOff || (d.symbols[h.tier > 0 ? 1 : 0]?.[ropedOff] ?? 0) > 0)) return { glyph: `no-${ropedOff}`, says: null, line: `${KIND_NAME[ropedOff].title}s are roped off this turn.`, barred: true };
    // A trick No. refuses is none to a sign, to the hush or to whoever counts them (cardop.ts `join`).
    if (mech.line.board?.on === "no" && kind !== null && kind === mech.line.board.refused) return { glyph: `no-${kind}`, says: NOTHING, line: `This fight takes no ${KIND_NAME[kind].many}: they score nothing.`, out: true };
    // Every sign up against a kind the card puts on the bar: a trick of two kinds is both of them to a sign.
    const put = symbolsAt(d, h.tier), against = KINDS.filter((k) => (k === kind || put[k] > 0) && m.bans.some((b) => b.kind === k));
    // What all of it hits her for, however many tricks it is (`mechanics/line/tried.ts`).
    const net = mech.line.brings[String(h.uid)]?.netted, priced = mech.line.brings[String(h.uid)]?.priced, hit = mech.line.brings[String(h.uid)]?.now?.hits ?? 0;
    const hits: Stamp | null = bare ? null
      : net !== undefined ? { glyph: `net-${net.kind}`, says: `\u2212${net.costs}`, takes: net.costs, line: `His net hangs over ${KIND_NAME[net.kind].many} this turn: play it and you lose ${net.costs} health.` }
      // One sum for all its kinds: a card of two pays for both, and once for each however often it goes off.
      : priced !== undefined ? { glyph: "health", says: `\u2212${priced.costs}`, takes: priced.costs, ...(priced.fatal ? { fatal: true } : {}), line: `Your first ${priced.kinds.map((k) => KIND_NAME[k].one).join(" and your first ")} this turn: play it and you lose ${priced.costs} health${priced.fatal ? ", all you have" : ""}.` }
      : hit === 0 ? null
      : against.length > 0 ? { glyph: `no-${against[0]!}`, says: `\u2212${hit}`, takes: hit, line: `${against.length === 1 ? "A sign here says" : "Signs here say"} no ${against.map((k) => KIND_NAME[k].many).join(" and no ")}: play it and you are hit for ${hit}.` }
      : m.long !== null ? { glyph: "penance", says: `\u2212${hit}`, takes: hit, line: `Each trick more this turn hits you for ${m.long.hits}${hit === m.long.hits ? "." : `: play it and you are hit for ${hit}.`}` } : null;
    const nothing: Stamp | null = bare ? null
      // Done twice, it is only the first time that scores nothing (`brings.ts`).
      : m.hush?.next === true && (mech.line.brings[String(h.uid)]?.goes ?? 1) === 1 ? { glyph: "hush", says: NOTHING, line: "Your next trick scores nothing." }
      : stale !== null && kind === stale ? { glyph: mech.line.marks.heckled ? "heckled" : `no-${kind}`, says: NOTHING, line: mech.line.marks.heckled ? `Your last trick was a ${KIND_NAME[kind].one} too: right after it this one scores nothing.` : `Your next ${KIND_NAME[kind].one} scores nothing here.`, out: true } : null;
    if (hits !== null && nothing !== null) return { ...hits, line: `${hits.line} ${nothing.line}`, nothing: true, ...(nothing.out === true ? { out: true } : {}) };
    if (hits !== null) return oftenToo(hits);
    if (nothing !== null) return nothing;
  }
  const now = brought, blow = now?.now?.hits ?? 0;
  // Whatever else hits her for playing it: a pot that boils over, those who close in.
  if (blow > 0) return oftenToo({ glyph: "hit", says: `\u2212${blow}`, takes: blow, line: `Play it and you are hit for ${blow}.`, ...(now!.times === 0 ? { nothing: true } : {}) });
  if (now?.times === 0) return { glyph: "no-trick", says: NOTHING, line: now.from ?? "" };
  const falls = d === null || bare ? null : dropsStamp(mech.line.spot.trick, isPlain(d, h.tier) && kind !== null ? { [kind]: 1 } : (d.symbols[h.tier > 0 ? 1 : 0] ?? {}));
  if (falls !== null) return oftenToo(falls);
  if (mech.line.worn[String(h.uid)] === 0) return { glyph: "stale", says: NOTHING, line: againOf(h, mech)! };
  if (m.eats === (h.uid as number)) return { glyph: "eaten", says: null, line: "In your hand as your turn ends, it is taken." };
  if (mech.line.chipper?.chips.includes(h.uid as number) === true) return { glyph: "chip", says: "Free", line: "Out of the Wood Chipper: you play it once for nothing, then it's gone." };
  const with_ = mech.line.company;
  if (often !== null) return { ...often, line: now!.again! };
  if (with_.takes === (h.uid as number)) return { glyph: "put_by", says: null, line: "Left in your hand it waits, and goes off once more for every turn it does." };
  if (with_.feeds) return { glyph: "worm", says: null, line: "Eaten for good if you play it first." };
  if (with_.stamped.includes(h.uid as number) && def?.type !== "junk") return { glyph: "stamped", says: "Free", line: "It hatched into this. It costs nothing." };
  // Where the place counts tricks, one it would not count (`LineView.skipped`): the picture alone.
  const skipped = mech.line.skipped[String(h.uid)];
  return skipped === undefined ? null : { glyph: "no-trick", says: null, line: skipped };
}

/** A card's face as its stamp has it: one that would score nothing says so where its points are, and those of one that counts for less (`again`, `againOf`) are paler. */
export const stamped = (face: CardFace, stamp: Stamp | null, again: string | null = null): CardFace => (scoresNothing(stamp) ? redrawn(face, scoringNothing(face)) : again !== null ? redrawn(face, countingLess(face, again)) : face);

/** The mark a card's narrow face has for what it does (`cardMarks`), for what may come to nothing. */
const MARK_OF: Readonly<Record<string, string>> = { block: "guard", draw: "draw", energy: "energy" };
/** A card of her hand with what comes to nothing now faint on it: in its words, and in the marks of its narrow face. */
export function withIdle(face: CardFace, mech: FightMech | null): CardFace {
  const idle = mech?.line.idle[String(face.uid)] ?? [], gives = mech?.line.brings[String(face.uid)]?.now?.gives;
  // The sign has all of it, so a clause that comes to nothing makes it faint only where nothing else on the card gives any.
  const faint = new Set([...idle.flatMap((x) => x.acts.flatMap((a) => (((gives as Readonly<Record<string, number>> | undefined)?.[a] ?? 0) > 0 ? [] : [MARK_OF[a]]))), ...(["draw", "energy"] as const).flatMap((k) => (gives?.[k] === 0 ? [MARK_OF[k]] : []))]);
  if (idle.length === 0 && face.marks?.some((row) => row.some((m) => m.glyph !== undefined && faint.has(m.glyph))) !== true) return face;
  return redrawn(face, { ...face, idle: idle.map((x) => x.says), ...(face.marks === undefined ? {} : { marks: face.marks.map((row) => row.map((m) => (m.glyph !== undefined && faint.has(m.glyph) ? { ...m, faint: true as const } : m))) }) });
}

/**
 * What is said of a card of her hand under the pointer: what its stamp means, how often it happens, why it counts for less,
 * what raises its points now, and that the place would not count it. A card has one stamp: over a grind that brings the rail down at the Collector's nothing
 * said that it had waited and would go off twice (2026-12-24).
 */
export function handNote(h: Pick<HandCard, "uid">, mech: FightMech | null, stamp: Stamp | null): string | undefined {
  const now = mech?.line.brings[String(h.uid)];
  const again = againOf(h, mech), up = mech?.line.countsUp[String(h.uid)];
  const more = [again, ...(up === undefined || scoresNothing(stamp) ? [] : [upSays(mech!.line.wheel, up)]), ...(scoresNothing(stamp) ? [] : [now?.again, now?.times === 0 ? null : now?.from]), mech?.line.skipped[String(h.uid)]].filter((x) => x != null && x !== "" && stamp?.line.includes(x) !== true);
  const idle = (mech?.line.idle[String(h.uid)] ?? []).flatMap((x) => (x.why === "" ? [] : [x.why]));
  const says = [...(stamp === null || stamp.line === "" ? [] : [stamp.line]), ...more, ...new Set(idle)];
  return says.length === 0 ? undefined : says.join(" ");
}

/** Whether nothing has been done in this fight yet: the place's rule is said large until something is (spot-sign.tsx). */
export const nothingDone = (enc: EncounterView, line: Pick<LineView, "cards">, held: { readonly discard: number | null; readonly inPlay: readonly unknown[] }): boolean => enc.turn <= 1 && line.cards.length === 0 && (held.discard ?? 0) === 0 && held.inPlay.length === 0;
/** A god's mark hangs here and says its rule on the first turn: no small sign is told beside her until the next (the phone had three of them over her). */
export const ruleFirst = (line: Pick<LineView, "mark">, enc: Pick<EncounterView, "turn">): boolean => line.mark !== null && enc.turn <= 1;
/** The picture of a card of hers. */
export const cardSeen = (o: Pick<SkateObs, "run">, uid: number): SmallCard | null => smallCard(o.run.deck.find((d) => (d.uid as number) === uid));

/** What the parts she holds, on this fight's ground, change of a card in her hand. */
export const herOf = (o: Pick<SkateObs, "run" | "screen">, mech: FightMech | null): Her => ({ relics: o.run.relics.map((r) => r.relic as string), spot: mech?.line.spot.kinds[0] ?? null, notches: mech?.line.notches ?? {}, ...(mech === null ? {} : { worn: mech.line.worn, countsUp: mech.line.countsUp, outlasts: mech.line.outlasts }), brings: mech?.line.brings ?? {}, ...(o.screen.view === "encounter" ? { energy: o.screen.energy, coin: o.run.gold } : {}), ...(mech === null ? {} : { bar: mech.line.bar, flipsThisTurn: mech.line.flipsThisTurn }) });

/** A picture on a chip of the line. */
const lies = (c: SmallCard | null): Pick<LineChip, "art" | "fixed"> => ({ art: c?.art ?? null, ...(c?.fixed === true ? { fixed: true as const } : {}) });

/** The cards of the line as they are drawn, each with what it does from the line; `wiped`: those a foe has taken off it by now, whichever of a card lies there last. */
export function lineChips(v: LineView, o: SkateObs, wiped: Wiped = []): LineChip[] {
  const played = gameForRun(game, o.run.tuning === null ? {} : { tuning: o.run.tuning.name });
  // What a ride took off the bar is no card's in the rules, which only count each kind: the first in the line that put one there has lost it.
  const gone: Bar = { ...v.bar };
  for (const k of KINDS) gone[k] = Math.max(0, v.cards.reduce((n, c) => n + (c.put[k] ?? 0), 0) - v.bar[k]);
  // What the landing would cost her of one of them, until he falls who takes it (line/arrives.ts `hangsBest`).
  const d = v.nextDoes, goes = d?.does === "frame" && d.card !== undefined && d.n > 0 ? { uid: d.card, loses: { glyph: deedGlyph(d), says: d.says } } : null;
  const { by } = broughtBy(v.times), turns = new Set(v.stamps?.firsts.map((f) => f.uid));
  // The last trick of it, whatever card she looks at would make that: the Fine Print goes by it (mechanics/line/effects.ts `lastTrick`).
  const reads = v.daemons.find((x) => x.times !== undefined)?.times, last = v.cards.findLastIndex((c) => !c.plain);
  return v.cards.map((c, i) => {
    const held = o.run.deck.find((d) => (d.uid as number) === c.uid);
    const def = held === undefined ? undefined : game.content.cards[held.card as keyof typeof game.content.cards];
    const does = def === undefined ? null : cardFxOf(def);
    const fx = countedFx(played, (does === null ? [] : wornFx(does.fx, { n: c.countsUp ?? c.stale ?? 1, lasts: c.outlasts ?? c.countsUp ?? c.stale ?? 1 })[held!.tier > 0 ? 1 : 0]), !c.plain), says = fx.filter((x) => x.on !== "play").map((x) => (x.if === "once" && v.onceDone.includes(c.uid) ? ONCE_DONE : clauseWords(x, false)));
    const closes = fx.flatMap((x) => (x.on === "while" ? x.do : [])).reduce((n, d) => n + (d.act === "closingTimes" ? d.n : 0), 0);
    const off = Object.fromEntries(KINDS.flatMap((k) => {
      const n = Math.min(gone[k], c.put[k] ?? 0);
      gone[k] -= n;
      return n === 0 ? [] : [[k, n]];
    }));
    return { uid: c.uid, name: c.name, points: c.points, plain: c.plain, off, ...(reads === undefined || i !== last ? {} : { finger: reads }), ...(c.into === undefined ? {} : { into: c.into }), put: c.put, ...(by[i] === undefined || by[i]!.adds === 0 ? {} : { brings: by[i]! }), ...lies(smallCard(held)), ...(says.length === 0 ? {} : { says: says.join(" ") }), ...(closes === 0 ? {} : { closes: { n: v.times.parts.find((p) => p.what === "closing")?.n ?? 0, by: closes } }), ...(fx.some((x) => x.on === "ride") ? { rides: true as const } : {}), ...asksOf(fx, v), ...(c.stale === undefined ? {} : { stale: c.stale }), ...(c.framed === undefined ? {} : { framed: framerOf(o, c.framed) }), ...(goes?.uid === c.uid && !c.plain ? { loses: goes.loses } : {}), ...(turns.has(c.uid) ? { turns: v.stamps!.last! } : {}), ...(wiped.includes(c.uid) && !v.cards.slice(i + 1).some((x) => x.uid === c.uid) ? { wiped: true as const } : {}) };
  });
}

/** What a card of the line waits for before it does what it says: a turn's third trick, or the Grip it spends as she lands or rides on, while that is short. */
function asksOf(fx: readonly Clause[], v: Pick<LineView, "grip" | "tricksThisTurn">): Pick<LineChip, "asks"> {
  const third = toThird(fx, v.tricksThisTurn);
  if (third !== null) return { asks: { of: "third", ...third } };
  const spends = fx.find((x) => (x.on === "land" || x.on === "ride") && typeof x.spend === "number" && (x.purse ?? "grip") === "grip")?.spend;
  return typeof spends === "number" && v.grip < spends ? { asks: { of: "grip", has: v.grip, asks: spends } } : {};
}

/** Whether a card of her hand makes what her line says of a ride happen (Lap of Honour). */
export function goesRound(o: Pick<SkateObs, "run">, uid: number | null): boolean {
  const held = o.run.deck.find((d) => (d.uid as number) === uid), def = held === undefined ? undefined : game.content.cards[held.card as keyof typeof game.content.cards];
  return def !== undefined && (cardFxOf(def)?.fx[held!.tier > 0 ? 1 : 0] ?? []).some((x) => x.do.some((d) => d.act === "lap"));
}

/** The signs of a card of the line that what she points at takes off the bar. */
function goingOf(c: LineChip, was: LineChip): Pick<LineChip, "going"> {
  const going = Object.fromEntries(KINDS.flatMap((k) => { const n = (c.off?.[k] ?? 0) - (was.off?.[k] ?? 0); return n > 0 ? [[k, n]] : []; }));
  return Object.keys(going).length === 0 ? {} : { going };
}

/** What the multiplier is made of before each card and after them all with a card played; where some of that can't be known nothing of what they brought is told. */
function timesThen(v: LineView, then: Numbers["line"]): LineView["times"] {
  const parts = sureParts(then.parts), was = sureParts(then.was);
  return parts === null || was === null ? { ...v.times, parts: parts ?? v.times.parts, was: [] } : { ...v.times, parts, was };
}
/**
 * Those cards as what she looks at would leave them (`then`; would.ts): what each would give there, one it takes off the
 * line as going, one it brings as coming, and in the place of one nobody can know yet a card with nothing said of it. One
 * that counts for more by it is lit; so is one that says Ride, where she asks after a ride or a lap (`round`), and one
 * that comes back to her draw pile (`back`; would.ts `litTricks`). One that loses points by it says how many it had, and one that loses a sign has that struck out (`going`).
 */
export function laidChips(v: LineView, o: SkateObs, wiped: Wiped, then: Numbers["line"] | null, round = false, back: ReadonlySet<number> = NONE_BACK): readonly LineChip[] {
  const now = lineChips(v, o, wiped), lit = (c: LineChip, was: LineChip): boolean => (round && c.rides === true) || back.has(c.uid) || splitOf(c).line > splitOf(was).line;
  const lights = (c: LineChip, was: LineChip): LineChip => ({ ...c, ...(lit(c, was) ? { lit: true as const } : {}), ...(c.points < was.points ? { had: was.points } : {}), ...goingOf(c, was) });
  if (then === null || then.cards === UNSURE) return round || back.size > 0 ? now.map((c) => lights(c, c)) : now;
  const known = then.cards.flatMap((c) => (c === UNSURE ? [] : [c])), bar = KINDS.some((k) => then.bar[k] === UNSURE) ? v.bar : (then.bar as Bar);
  const chips = lineChips({ ...v, cards: known, bar, ...(then.grip === UNSURE ? {} : { grip: then.grip }), ...(then.tricks === UNSURE ? {} : { tricksThisTurn: then.tricks }), times: timesThen(v, then) }, o), laid: LineChip[] = [];
  let next = 0;
  for (const c of now) {
    // What the long hand gives back as she rides on lies where it lay before.
    if (chips[next] !== undefined && chips[next]!.uid === v.mark?.has?.uid && c.uid !== chips[next]!.uid) laid.push({ ...chips[next++]!, comes: true });
    laid.push(chips[next]?.uid === c.uid ? lights(chips[next++]!, c) : { ...c, goes: true });
  }
  const unknown = then.cards.length - known.length;
  return [...laid, ...chips.slice(next).map((c) => ({ ...c, comes: true as const })), ...Array.from({ length: unknown }, (_, i): LineChip => ({ uid: -2 - i, name: "", points: 0, plain: false, put: {}, comes: true, unsure: true }))];
}

/** The trick the long hand has taken out of it, or would with the card looked at, as it lies there; `hung`: what becomes of it in the step that plays. */
export function hisChip(v: LineView, o: SkateObs, then: Numbers["line"] | null, hung: MarkDone | null = null): LineChip | null {
  if (hung?.does === "keeps") return null;
  const now = v.mark?.has ?? null, has = then === null || then.his === UNSURE ? now : then.his;
  if (has === null) return null;
  const held = o.run.deck.find((d) => (d.uid as number) === has.uid);
  return { uid: has.uid, name: has.name, points: has.points, plain: false, put: has.bar, ...lies(smallCard(held)), ...(now === null ? { comes: true as const } : {}), ...(hung?.does === "gives" ? { lit: true as const, points: 2 * has.points } : {}) };
}

/** The fight's line with the points off it that their hits have taken by now (slice.tsx `crumpledAt`): each card's share as the rules take it, hit by hit. */
export function lessOff(mech: FightMech | null, hits: readonly number[] = []): FightMech | null {
  if (mech === null || hits.length === 0) return mech;
  const v = mech.line, s = { cards: [...v.cards] as unknown as LineState["cards"], trickPoints: v.points.tricks, plainPoints: v.points.plain };
  for (const off of hits) setLinePoints(s, Math.max(0, s.trickPoints + s.plainPoints - off));
  return { ...mech, line: { ...v, cards: s.cards as unknown as LineView["cards"], points: { tricks: s.trickPoints, plain: s.plainPoints } } };
}

const NONE_BACK: ReadonlySet<number> = new Set();

/**
 * The card that goes on the line next: the one held, or the one on its way there while its play is shown, whose place
 * stands open at the line's end; else the one looked at. Null for one that goes elsewhere.
 */
export function getsNext(o: SkateObs, hand: readonly HandCard[], held: number | null, looked: number | null, playing: boolean): Gets | null {
  const was = o.screen.view === "encounter" ? o.screen.hand : [];
  const going = playing ? (was.find((h) => !hand.some((x) => x.uid === (h.uid as number)))?.uid as number | undefined) : undefined;
  const uid = going ?? held ?? looked;
  const h = was.find((x) => (x.uid as number) === uid);
  const def = h === undefined ? undefined : game.content.cards[h.card as keyof typeof game.content.cards];
  if (h === undefined || def === undefined || cardLineOf(game, def) === null) return null;
  return { uid: h.uid as number, open: uid !== looked || held === uid };
}

/** Who says the gods' moments: the dark gods say their own lines; the rest is the telling's own. */
export const GODS = "The dark gods";

/**
 * A moment of the gods as a line said over the stage, in a person's words (T7 r1 p1 fixer, 2026-12-15; the lookers'
 * found 1, 2 and 7). A debt let go is answered by its god (mechanics/debt/said.ts), the first of a run with the owner's line
 * to the letter (LN264, 2026-12-13); one of the gods' come in is named by the rules; most health cut says how much.
 */
export function saidLines(said: Said, mech: FightMech | null): readonly Line_[] {
  switch (said.ev) {
    case "letGo":
      return [{ by: said.who ?? GODS, text: said.told ?? OWNER_LINE }];
    case "beaten":
      return said.told === undefined ? [] : [{ by: null, text: said.told }];
    case "daemon":
      return [{ by: null, text: said.told ?? "A god's daemon comes for what you owe." }];
    case "hangs":
      return [...lastWords("villain"), { by: null, text: PARK_RULE.hangs }];
    case "receiver":
      return [...lastWords("holder"), { by: null, text: PARK_RULE.receiver }];
    case "takesAll":
      return [{ by: null, text: TAKES_ALL_NEXT }];
    case "enough":
      return (said.told ?? "").split(/(?<=\.) /).map((text) => ({ by: null, text }));
  }
}

/** The Last Park's odd rules, each in one short line as it begins to matter: at the fight's start, with Velvet held up at 1, and with Her Highness out. */
export const PARK_RULE = {
  start: "At 1 health she stops. Then land on her again.",
  hangs: "That arm hits harder every turn. Land on her again.",
  receiver: "If you ride, her first move takes all your Block before it hits.",
} as const;

/** What one of the Last Park's two says in the fight (the bible's `a4-boss`), as captions under their name. */
const lastWords = (by: "villain" | "holder"): readonly Line_[] =>
  spokenLines({ name: castName(by), says: (sceneOf(PARK).lines ?? []).filter((l) => l.by === by).map((l) => l.text).join(" ") });

/** The board she has taken, said once, over the run's first fight. */
export const boardLine = (o: Pick<SkateObs, "run">, deal: Deal | null): Line_ | null => (deal !== null && o.run.act === 1 && o.run.day === 1 ? { by: deal.name, text: deal.face } : null);

/** What is said over the stage until her first action: on the first fight the board she has taken; else the fight's own line; in the Last Park, once she has answered the crowd (who say that line over their question), its odd rule, while nobody has landed on her. */
export const openingLines = (enc: Pick<EncounterView, "stage" | "case" | "turn" | "enemies">, line: Pick<LineView, "crowd" | "cards"> | null, board: Line_ | null = null): readonly Line_[] => {
  if (board !== null) return [board];
  const crowd = line?.crowd ?? null;
  if (crowd === null) return spokenLines(enc.stage.line);
  // Her rule is what she is about to do: once a landing has been on her, turn 1 or not, the page shows where she stands.
  const whole = enc.enemies.some((e) => e.enemy === foe("velvet") && e.hp === e.maxHp);
  return crowd.asks === null && enc.turn === 1 && line!.cards.length === 0 && whole ? [{ by: null, text: PARK_RULE.start }] : [];
};

/** Which of those who stand here a line is said by, by the name it has him under ("a trooper"); null for hers, for one who isn't in the fight, and for nobody's. */
export function saidBy(lines: readonly Line_[], foes: readonly Pick<EnemyView, "uid" | "name" | "cast">[]): number | null {
  const plain = (name: string): string => name.toLowerCase().replace(/^(an?|the) /, ""), by = lines[0]?.by ?? null;
  return by === null ? null : ((foes.find((e) => [e.cast ?? e.name, e.name].some((n) => plain(n) === plain(by)))?.uid as number | undefined) ?? null);
}
/**
 * Where a line stands that one of them says: over his own signs, whose head is `foot`, about his middle `x`, and as far from
 * the place's sentence (`from`) and the page's end as that leaves it. Null where there is no room for it: it stands where hers do.
 * Regression (played by somebody new, 2026-12-24): a Trooper's line stood over Scuff's head, 700 px from him, and was read as her answer.
 * `alone`: nobody is to come after them, so the page's top row is free up to the signs at its corner. `signs`: how far each
 * one's reach, his own among them. Where he is so tall that not all of it has room over him, it stands from the page's top down beside his signs.
 * Regression (seen on a page of the last fight, 2026-12-28): Her Highness's first words, who it is, were cut off at the page's top;
 * and where he stands far to the right, the signs at the page's corner lay over them: they begin under those.
 * `sign`: how far the place's own sign goes in that row; with no room between it and his signs it stands on their other side.
 * Regression (played by mouse, 2026-12-28): what Velvet says lay over the tags of the Last Park for as long as it stood.
 */
export function overSpeaker(lines: readonly Line_[], at: { readonly x: number; readonly foot: number; readonly from: number; readonly sign?: number; readonly alone?: boolean; readonly signs: readonly Pick<OverOne, "x" | "wide">[] }, u: number, box: DesignBox): CSSProperties | null {
  const { wide, two, least, gap } = SPOKEN, foot = at.foot - gap * u;
  // One as tall as the page's top row has his line beside what stands in that row.
  const corner = at.alone === true ? cornerSizes(box.size.w, false).x - 2 * gap * u : nextFrom(box), to = foot - two * u >= TOP_ROW * u ? box.size.w - gap * u : corner, w = Math.min(wide * u, to - at.from), left = Math.max(at.from, Math.min(at.x - w / 2, to - w));
  if (w >= least * u && saidHigh(lines, w / u) * u <= foot) return { position: "absolute", left, width: w, bottom: box.size.h - foot };
  const end = Math.min(...at.signs.filter((s) => s.x === at.x).map((s) => s.x - s.wide / 2)) - gap * u, clear = Math.max(at.from, at.sign ?? 0, ...at.signs.filter((s) => s.x < at.x).map((s) => s.x + s.wide / 2 + gap * u)), beside = Math.min(wide * u, end - clear);
  const above = cornerSizes(box.size.w, false), top = end + gap * u > above.x ? above.foot + gap * u : gap * u;
  if (beside >= least * u && Number.isFinite(end)) return { position: "absolute", left: end - beside, width: beside, top };
  const begins = Math.max(...at.signs.filter((s) => s.x === at.x).map((s) => s.x + s.wide / 2)) + gap * u, beyond = Math.min(wide * u, Math.min(corner, ...at.signs.filter((s) => s.x > at.x).map((s) => s.x - s.wide / 2 - gap * u)) - begins);
  return beyond < least * u || !Number.isFinite(begins) ? null : { position: "absolute", left: begins, width: beyond, top: gap * u };
}
/**
 * Where a line of his stands when there is no room for it at his signs: under the place's sentence, as hers do, and as near him
 * as whoever stands before him lets it. `begins`: how far to the left he reaches.
 * Regression (2026-12-31): at the Deep End and in the Collection what The Collector says first stood over Scuff's head, 700 px from him.
 */
const nearHim = (lines: readonly Line_[], words: Rect, him: { readonly x: number; readonly begins: number }, signs: readonly Pick<OverOne, "x" | "wide">[], u: number): CSSProperties => {
  const { near, least, gap } = SPOKEN, end = him.begins - gap * u, w = Math.min(near * u, Math.max(least, saidWide(lines)) * u, end - Math.max(words.x, ...signs.filter((s) => s.x < him.x).map((s) => s.x + s.wide / 2 + gap * u)));
  return w < least * u ? at(words) : { ...at({ ...words, x: end - w, w }), justifyContent: "flex-end" };
};
/** How wide these lines are in one row each, a little more than less, in px of the page as drawn. */
const saidWide = (lines: readonly Line_[]): number => Math.max(...lines.map(({ by, text }) => 36 + text.length * 9.5 + (by?.length ?? 0) * 8.5));
/** How high these lines stand in a box so wide, in px of the page as drawn (the shell's ui/Caption.tsx): a letter of it, what is round a line and beside its name, a row, and what is between two lines. */
const saidHigh = (lines: readonly Line_[], w: number): number =>
  lines.reduce((high, { by, text }) => high + 6 + 26 * Math.ceil((text.length * 8) / (w - 24 - (by === null ? 0 : Math.min(by.length * 8, w * 0.4) + 8))), (lines.length - 1) * 6);
/** In px of the page as drawn: the widest a line stands over him, and beside him, and the narrowest, two rows of it, what is between it and his signs; and how far down the page its top row goes, with the signs at the corner. */
const SPOKEN = { wide: 420, near: 560, least: 230, two: 66, gap: 10 } as const, TOP_ROW = 64;
/** What is said over the stage as a fight begins is said by one who is there: not before the first of them has come in and stands. */
export const saidAsHeStands = (presented: { readonly turn: number; readonly enemies: readonly unknown[] } | null): CSSProperties =>
  presented === null || presented.turn > 0 ? {} : presented.enemies.length === 0 ? { visibility: "hidden" } : { animation: "yard-comes var(--short) ease-out calc(var(--way) * 1.8) backwards" };

/** A word count as the frames count a caption's: its runs of letters and numbers. */
const tokensOf = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/**
 * The fight's own line (core rule 175: the case's opening line, shown until her first action; the observation's
 * `stage.line`), as captions said over the stage: who says it by the name the stage gives them, and its words, a
 * sentence or more a caption so no caption with its speaker holds more than CAPTION_WORDS words (the dress check's).
 * Narration (a zine's note) is said by no one. T7 r6 (first-timer 2): every fight's spoken line lived only in the screen
 * reader's region, so a sighted player never heard who was after her or why.
 */
function spokenLines(line: { readonly name: string; readonly says: string; readonly narrated?: true } | null): readonly Line_[] {
  if (line === null || line.says.trim() === "") return [];
  const by = line.narrated === true || line.name.trim() === "" ? null : `${line.name.charAt(0).toUpperCase()}${line.name.slice(1)}`;
  const room = CAPTION_WORDS - (by === null ? 0 : tokensOf(by));
  // Sentences, a sentence too long for a caption at its commas, and a clause still too long at the caption's last word.
  const byWords = (x: string): string[] => {
    const ws = x.split(/\s+/);
    const out: string[] = [];
    for (let i = 0; i < ws.length; i += Math.max(1, room)) out.push(ws.slice(i, i + Math.max(1, room)).join(" "));
    return out;
  };
  const parts = line.says
    .trim()
    .split(/(?<=[.!?])\s+/)
    .flatMap((x) => (tokensOf(x) <= room ? [x] : x.split(/(?<=,)\s+/)))
    .flatMap((x) => (tokensOf(x) <= room ? [x] : byWords(x)));
  const out: string[] = [];
  for (const x of parts) {
    const last = out.at(-1);
    if (last !== undefined && tokensOf(`${last} ${x}`) <= room) out[out.length - 1] = `${last} ${x}`;
    else out.push(x);
  }
  return out.map((text) => ({ by, text }));
}

/** The fight's own line unbroken, where there is the stage's whole width for it. */
export const wholeLine = (line: Parameters<typeof spokenLines>[0]): Line_ | null => {
  const said = spokenLines(line);
  return said.length === 0 ? null : { by: said[0]!.by, text: said.map((x) => x.text).join(" ") };
};

/**
 * What a fight's page says of how the turn may end. `asked`: the end she points at, by its key: the line held over one of
 * them, the way on, the place's thing, or a foe wherever she points at him (none while a card is held: he is what that is
 * played on). What each end costs her stands as costs.ts has it, and what it does to them on their bars (`lefts`); `lost`
 * and `stops`: whose turn riding takes (`stopsOf`). `theirs`: their turn plays out, and none of it is to be had.
 */
export function endsOn(o: SkateObs, enc: EncounterView, would: Would | null, at: { readonly theirs: boolean; readonly line: { readonly over: string | null } | null; readonly ride: boolean; readonly thing: boolean; readonly foe: number | null; /** What a card held for one of them would do on each, and the place of the one it is over. */ readonly held?: { readonly each: ReadonlyMap<string, Would>; readonly on: string | null } }) {
  const turn = o.turn, trick = mechOf(o)?.line.spot.trick ?? null, lands = landings(turn), rides = turn?.sticker ?? null;
  const asked = at.theirs ? null : at.line !== null ? (landingAt(lands, at.line.over)?.key ?? null) : at.ride ? rides : at.thing ? (turn?.ends.find((e) => e.kind === "thing")?.key ?? null) : at.foe === null ? null : (lands.get(at.foe)?.key ?? null);
  const her = { hp: o.run.hp, block: enc.block }, all = costsOf(turn, would, asked, her, trick?.sign.tags === undefined ? costOf((trick?.sign.marks ?? []).filter(onSign)) : "tags");
  // What stands over the Gatehouse Clock and on both ends stands no fourth time in the place's sign (somebody new, 2026-12-24).
  const priced = enc.enemies.some(takesHealth) ? { ...all, place: null } : all;
  const each = at.held?.each ?? new Map<string, Would>(), on = at.held?.on != null && each.has(at.held.on) ? at.held.on : null;
  const costs = each.size === 0 ? priced : { ...priced, blows: blowsOn(priced, turn, each, on, her) };
  const moves = new Map(enc.enemies.map((e): [number, ThenOverHim] => {
    const uid = e.uid as number, his = DROP.foe(uid), w = on === null || on === his ? each.get(his) : undefined, to = w === undefined ? null : turnsTo(w, uid);
    // What the place has on him goes on with the card whoever that is for: the Gatehouse Clock's hour.
    const any = would ?? each.get(on ?? his), stands = any === undefined ? null : standsWith(any, uid);
    return [uid, { ...(to === null ? {} : { intent: to }), ...(stands === null ? {} : { traits: stands }) }];
  }).filter(([, then]) => Object.keys(then).length > 0));
  const thing = trick === null ? null : (rowOf(trick.key)?.thing ?? null), them = enc.enemies.map((e) => ({ uid: e.uid as number, hp: e.hp, max: e.maxHp })), { lost, stops } = stopsOf(at.theirs ? null : turn, costs.blows);
  return {
    asked,
    costs,
    /** What a card looked at would have over them, by uid: another move, or another number of the place's. */
    moves,
    lefts: leftsOf(at.theirs ? null : turn, would, asked, them, on === null ? each : undefined, thing),
    // Whoever the card looked at puts down does nothing any more either.
    lost: would === null ? lost : new Set([...lost, ...them.filter((f) => struckBy(would, f)?.falls === true).map((f) => f.uid)]),
    stops,
    thing,
  };
}

/**
 * The ends, with whose turn riding takes as it was known before a card asked her something in the middle of its play: the turn
 * has no ends for as long, and nobody's move has come back for it. Regression (played by thumb, 2026-12-28): while the cards
 * of a Scry lay open two Crawlers whose turn the ride takes showed their 8 again. `known`: the turn has its ends, and she looks at
 * no card, whose own would stand in the place of what is so.
 */
export function stillStopped<E extends Pick<ReturnType<typeof endsOn>, "costs" | "lost" | "stops">>(was: { current: Pick<E, "costs" | "lost" | "stops"> | null }, ends: E, known: boolean, asked: boolean): E {
  if (known) was.current = ends;
  return !asked || was.current === null ? ends : { ...ends, lost: was.current.lost, stops: was.current.stops, costs: { ...ends.costs, blows: was.current.costs.blows } };
}

/** The foe an end lands on, by its key. */
export const landedOn = (turn: SkateObs["turn"], key: ActionKey | null): number | null => turn?.ends.find((e) => e.key === key)?.foe ?? null;
/** What a card would change of what stands over one of them. */
type ThenOverHim = Partial<Pick<EnemyView, "intent" | "traits">>;
/**
 * What one of them does, as it stands over him: nothing any more for one whose turn no end leaves him, and with a card looked at as
 * that leaves it. Regression (2026-12-24, somebody new to the Gatehouse Clock): a card held up had LAND and RIDE ON at -10 and the
 * sign over the clock at -9.
 */
export function overHead(e: EnemyView, enc: EncounterView, ends: Pick<ReturnType<typeof endsOn>, "costs" | "lost" | "moves">, mech: FightMech | null = null, then?: Numbers["deeds"]): OverHead | null {
  const is = meansTo(e, enc, ends), hangs = is === null || is.unread || mech === null || ends.lost.has(e.uid as number) ? null : hangsOn(mech.line.daemons, e.uid as number, then);
  return hangs === null ? is : { ...is!, hangs };
}
function meansTo(e: EnemyView, enc: EncounterView, ends: Pick<ReturnType<typeof endsOn>, "costs" | "lost" | "moves">): Intent | null {
  const uid = e.uid as number, then = ends.moves.get(uid), over = ends.costs.blows.get(uid);
  if (ends.lost.has(uid)) return { chips: [stilledBy(e, enc, true) ?? LOST_CHIP], unread: false };
  const now = intentOf(e, enc, over);
  if (then === undefined) return now;
  const is = intentOf({ ...e, ...then }, enc, over), was = new Map((now?.chips ?? []).map((c) => [c.glyph, c.n]));
  return is === null || then.traits === undefined ? is : { ...is, chips: is.chips.map((c) => (was.get(c.glyph) === c.n ? c : { ...c, would: true as const })) };
}

/** What she is asked to choose cards of her hand for. */
export const choiceWords = (c: { readonly choice: string; readonly own?: { readonly pick: string } }): string => (c.own !== undefined ? capitalize(c.own.pick) : c.choice === "topdeck" ? "On top" : "Snap");
/** UNDO ends so far past the middle of the pile it stands under, in the drawn page's px. */
const UNDO_REACH = 38;

/** Somebody stands there by now who did not as the step began. */
export const newcomers = (enc: EncounterView, v: View | null | undefined): boolean => v?.encounter?.enemies.some((x) => !enc.enemies.some((e) => e.uid === x.uid)) === true;

export function Fight(props: Props) {
  const { model: m, send, box } = props;
  const underStory = useStrips(m.shell.intro, box.size.w);
  const on = useHandOn(), text = useTextFactor();
  const touched = useRef(false);
  /** The card the press under way went down on: its click is that card's, whatever has come under the pointer by then. */
  const pressed = useRef<number | null>(null);
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const lineHeld = useSyncExternalStore(drags.subscribe, draggingLine, draggingLine);
  const over = useSyncExternalStore(drags.subscribe, dragOver, dragOver);
  const air = useSyncExternalStore(drags.subscribe, inTheAir, inTheAir);
  const [overFoe, setOverFoe] = useState<number | null>(null);
  /** She points at riding on, or at landing on the place's thing. */
  const [asksRide, setAsksRide] = useState(false), [asksThing, setAsksThing] = useState(false);
  /** The pointer is on the stage while a card picked up waits to go there. */
  const [asksStage, setAsksStage] = useState(false);
  /** The pointer is on the Wood Chipper. */
  const [asksFeed, setAsksFeed] = useState(false);
  // The card she looks at: the one carried, the one under the pointer, or the one picked up.
  const looksAt = dragged ?? on.looked ?? m.aim;
  /** Whom the card held is over: a drag over him, or the pointer on him with one picked up. */
  const onWhom = dragged !== null ? over : overFoe === null ? null : DROP.foe(overFoe);
  // Over the Wood Chipper nothing of it is played.
  const feeding = dragged !== null ? over === DROP.chipper : m.aim !== null && asksFeed;
  const { would, said } = useWould(m, feeding ? null : looksAt, onWhom), brings = useBrings(m, feeding ? null : looksAt, onWhom), onEach = useOnEach(m, dragged ?? m.aim), foreseen = useOnHer(m, feeding ? looksAt : null), keeps = useKeeps(m, would), firstFight = useFirstFights(fightId(m.obs));
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  usePaceVars();
  const store = useStore(), deal = store.deal(), toRead = asksToRead(store.lesson());
  const o = pageObs(m);
  const enc = encounterOf(o);
  const trick = mechOf(o)?.line.spot.trick ?? null;
  const cooks = endsOnTheCook(o?.run.map);
  const handLies = useHandKeys();
  useAnswered(enc?.turn ?? null, () => (setOverFoe(null), setAsksRide(false), setAsksThing(false)));
  const knewStops = useRef<Pick<ReturnType<typeof endsOn>, "costs" | "lost" | "stops"> | null>(null);
  if (o === null || enc === null) return null;
  const v = m.view;
  const presented = v?.encounter ?? null;
  const dealt = presented !== null && presented.turn > 0;
  // Every foe of the page, and each that has come in as the replay folded it (table.tsx `laidFoes`).
  const laid = laidFoes(m) ?? enc;
  const foes = standing(laid, v);
  const l = layoutFor(box, laid), place = placeIn(laid);
  const boss = bossName(laid);
  const mech = lessOff(mechOf(o), m.crumpled);
  const crowd = mech?.line.crowd ?? null;
  const chipper = mech?.line.chipper ?? null;
  const name = (uid: number): string => ((e) => e?.cast ?? e?.name ?? "one of them")(laid.enemies.find((e) => (e.uid as number) === uid));
  const act = (key: ActionKey) => send({ kind: "act", key });
  const openPile = (drawer: string) => send({ kind: "drawer", open: drawer });
  const blocked = () => m.shell.replayKind === "other";
  // The landing marks are the page's turn, drawn while their keys are legal now; the sticker is the newest turn's.
  const legal = new Set(m.legal.map((x) => x.key as string));
  const lands = landings(o.turn);
  const skate = skateEnd(o.turn);
  const theirs = m.shell.replayKind === "other", rides = rideLeaves(o, asksRide && !theirs);
  // Gone as they set out: whoever comes over to her passes where it hangs.
  const opening = theirs ? [] : openingLines(enc, mech?.line ?? null, boardLine(o, deal));
  const aim = m.aim;
  const { asked, costs, moves, lefts, lost, stops, thing } = stillStopped(knewStops, endsOn(o, enc, would, { theirs, line: lineHeld ? { over } : null, ride: asksRide, thing: asksThing, foe: dragged !== null || aim !== null ? null : overFoe, held: { each: onEach, on: onWhom } }), o.turn !== null && would === null, enc.pending !== null);
  const back = litTricks(o, would, asked);
  const pointed = asked === null ? undefined : o.turn?.ends.find((e) => e.key === asked);
  const hits = lineHeld ? [] : willHit(l, box.size.w, 1, pointed);
  const look = landLook(l, { phone: false, w: box.size.w, to: box.size.w - tailW(box) }, holdsOf([...lands.values()], costs, would), text);
  // What each will do, over his head: nobody's over another's, nor under the place's sign.
  const deed = look.size === "wide" ? 42 : 34, does = new Map(foes.map((e) => [e.uid as number, overHead(e, enc, { costs, lost, moves }, mech, would?.then.deeds)]));
  const rows = rowsApart(foes.map((e) => ({ f: placeOf(l, e.uid as number), uid: e.uid as number })).map(({ f, uid }) => ({ uid, x: f.intent.x - asideOf(mech?.line.daemons, uid) * f.height, foot: f.intent.y, wide: overWide(does.get(uid)!, costs.blows.get(uid), stops.has(uid), BLOW_H, deed) * l.u, high: BLOW_H * l.u, from: overFrom(l, f, place), to: overTo(f.intent.y - BLOW_H * l.u, box) })), box.size.w - 8, 8 * l.u);
  const landsAt = (f: FightLayout["foes"][number]) => ({ x: Math.round(f.plate.x + f.plate.w / 2), y: Math.round(LINES.land * l.u) });
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  const picked = aim === null ? undefined : presentedHand(m)?.hand.find((x) => x.uid === aim), aimName = aim === null ? "" : picked === undefined ? "the card" : cardLabel(picked);
  // The card held now, by a drag or picked up by a click: every foe it can be played on is ringed while it is.
  const heldUid = dragged ?? aim;
  const heldFor = heldUid === null ? [] : playsOf(m.legal, heldUid);
  // What is held, and where it goes from each place: the places that take it are marked, and the one it is over shines.
  const heldTo: HeldTo = (target) => (lineHeld ? lineGoes(lands, target) : heldUid === null ? null : cardGoes(heldFor, feedOf(m.legal, heldUid) !== null, target));
  const mark = marksOf(heldTo, lineHeld ? over : feeding ? DROP.chipper : dragged === null && asksStage ? DROP.stage : onWhom, (place) => (lineHeld ? landingMatters(landingAt(lands, place)!) : placeMatters(place, onEach, would ?? foreseen)));
  // A card held that plays with no foe can go anywhere on the stage, and the stage says so while it is held.
  const stageLit = playAt(heldFor, DROP.stage) !== null;
  const onHer = mark(DROP.stage);
  const takes = dragged === null && !blocked() ? freePlay(aimKeys) : null;
  const held = presentedHand(m)!;
  const looks = held.hand.find((h) => (h.uid as number) === looksAt) ?? null;
  // A choice from the hand the engine waits on: the hand's cards answer it, and DONE takes the sticker's place.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  // A card is played by a drop (on its foe, or on the stage), by a click on it and a second there, or by Enter once
  // focused. No finger's tap on a fanned card's spine plays it (the shell's hand,
  // gfx/input/hand.spec.ts): the first shows it.
  const pick = (uid: number) => {
    if (playsOf(m.legal, uid).length > 0 || feedOf(m.legal, uid) !== null) send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  };
  handLies({ cards: held.hand.map((h) => h.uid), aim, playsOf: (uid) => playsOf(m.legal, uid), choosing: choice !== null, blocked: blocked(), pick, play: act });
  /** Lifts a card of the hand: a mouse's press once it moves, a finger's out of the row by its top, at that move (`now`). */
  const lift = (uid: number, event: Lifts, now?: PointerEvent) => {
    const el = handCard(uid);
    if (el === null || choice !== null || (playsOf(m.legal, uid).length === 0 && feedOf(m.legal, uid) === null)) return;
    startDrag({
      uid,
      from: ZONE.hand,
      event,
      card: liftedFrom(el, event),
      ...(now === undefined ? {} : { now }),
      blocked,
      takes: (target) => cardMeets(playsOf(m.legal, uid), target),
      away: true,
      onDrop: (card, target, drag) => {
        if (target === DROP.chipper) {
          const feed = feedOf(m.legal, card);
          if (feed !== null) act(feed);
          return feed === null ? "none" : "taken";
        }
        const key = playAt(playsOf(m.legal, card), target);
        if (key === null) {
          if (target === null && asksWhom(playsOf(m.legal, card), drag, l.hand.y) && aim !== card) send({ kind: "local", msg: { t: "aim", card } });
          return "none";
        }
        act(key);
        return "taken";
      },
    });
  };
  // The card she looks at comes up large, unless one is in the air: a card carried over the others points at none of them.
  const lies = on.lay(held.hand.map((x) => x.uid), handRoom(l), handRules(l), aim, air !== null);
  const looked = lies.at < 0 ? null : held.hand[lies.at]!.uid;
  /** A pointer's click on the hand picks the card it is on up, or puts it back; the keys' press is the button's own (Enter), and so is a choice from the hand. */
  const clicked = (e: MouseEvent<HTMLDivElement>) => {
    if (e.detail === 0) return;
    const uid = pressed.current ?? lies.under(e, touched.current);
    if (uid === null) return;
    pressed.current = null;
    const h = held.hand.find((x) => x.uid === uid), button = handCard(uid)?.closest("button");
    if (choice !== null && button?.contains(e.target as Node) === true) return;
    e.preventDefault();
    e.stopPropagation();
    // The card pressed has left the hand since: the press is no other's.
    if (h === undefined) return;
    if (choice !== null) return button?.click();
    // A finger's tap on a card that shows no words brings it up first, and no tap on one plays it (the shell's hand).
    const did = clickOnCard({ touch: touched.current, spine: lies.row.spots[0]!.narrow, aimed: aim === h.uid, plays: playsOf(m.legal, h.uid), feeds: feedOf(m.legal, h.uid) !== null });
    if (touched.current && did.t !== "none") on.finger(e);
    if (did.t === "pick") pick(h.uid);
    else if (did.t === "show") send({ kind: "local", msg: { t: "aim", card: h.uid } });
  };
  const bodies = useBodies(act), teach = teaches(o, enc.turn, mech?.line ?? null);
  const shut = shutsNext(mech?.line, pointed);
  /**
   * What a card of hers shows, in the hand and carried alike: its coin (would.ts `coinOf`) and its numbers as they are now.
   */
  const shows = (h: HandCard) => {
    const stamp = stampOf(h, mech, holdsPart(o, "locals_only")) ?? stampNext(shut, h.uid), cost = coinOf(h, mech?.line, would, h.uid === looksAt);
    return { stamp, drawn: withIdle(stamped(faceOf(cost === h.cost ? h : { ...h, cost }, h.uid, herOf(o, mech)), stamp, againOf(h, mech)), mech) };
  };
  const styleHeld = styleOf(held.hand, onHer === null ? null : heldUid);
  const gets = getsNext(o, held.hand, heldUid, looked, m.shell.replayKind === "own");
  const piles = pilesAt(box.size.w / l.u);
  const band = { top: l.bandTop, left: 0, right: 0, bottom: 0 } as const;
  const herPlate = heroPlate(o, enc, v, mech), lineThen = would?.then.line ?? rides;
  const falls = kerbFalls(l.kerb, box);
  // Her landing's count climbs over where it begins: lower where pieces hang over her, clear of what each will hit her for.
  const counted = { landed: m.landed ?? null, obs: o, dial: dialIn(l, enc.enemies), at: { x: l.hero.feet.x + l.hero.height * 0.46, y: l.hero.feet.y - l.hero.height * (looseEnd(trick, l.stage) > 0 ? 0.46 : 0.72) }, on: (uid: number) => chestIn(l, uid), thing: trick === null ? null : thingAt(l, trick.key).at, wide: box.size.w, until: Math.min(box.size.w, ...l.foes.map((f) => f.feet.x - f.height * 0.5)) };
  // Under the place's sign, or under its sentence while that may stand: the Styles in play, and then what is said.
  // Her lesson may ask for it to be read with a line up.
  const fresh = mech !== null && (nothingDone(enc, mech.line, held) || toRead);
  // How far across the page the place's sentence goes while it stands, with the plate beside it. Regression (2026-12-25, yard playable, the Deep End): what the Collector said began under that plate.
  const opens = fresh && trick !== null ? openEnd(mech!.line, box, l).end : undefined, comes = mech === null ? null : withWaiting(m.next ?? mech.line, mech.debt, o.run.act, newcomers(enc, v));
  const nextIn = nextAt(box, l.foes, comes, opens);
  const signs = foes.map((e): OverOne => { const uid = e.uid as number, is = [does.get(uid)!, costs.blows.get(uid), stops.has(uid), BLOW_H, deed] as const; return { uid, x: rows.get(uid)!, foot: placeOf(l, uid).intent.y, wide: overWide(...is) * l.u, high: overHigh(...is) * l.u }; });
  // Where two rows stand closer than that it stands on all of them (film, 2027-01-02: four foes, and what three of them owed her lay on the numbers before).
  const inRow = [...signs].sort((a, b) => a.x - b.x), owesAbove = inRow.some((s, i) => i > 0 && s.x - s.wide / 2 - (inRow[i - 1]!.x + inRow[i - 1]!.wide / 2) < OWES_BESIDE.wide + OWES_BESIDE.gap);
  const prices = pricesWorn(signs, mech, l, place, comes === null || comes.next.length === 0 ? { ...nextIn, room: 0 } : nextIn, box);
  const besideHer = roomBeside(l, box);
  const debts = mech === null ? null : debtsLie(mech.debt, l, box);
  const owesThere = mech !== null && debts === null && owesBeside(mech.debt, (uid) => rows.has(uid) && !prices.has(uid)).length > 0 ? OWES_HIGH * l.u : 0;
  // RIDE ON says nothing of its price meanwhile.
  const plays = theirs || (enc.pending !== null && choice === null) || (store.lesson() !== null && !legal.has(m.obs?.turn?.sticker ?? "")), sticker = m.obs?.turn?.sticker ?? null;
  const sum = sumStands(costs.tail, (firstFight || asksRide) && !plays && choice === null && sticker !== null && m.obs?.screen.view === "encounter");
  const noteFloor = floorBeside({ x: besideHer.from, w: besideHer.to - besideHer.from, foot: l.kerb.y - 8 * l.u - owesThere }, sum, l, "desk");
  const heldNote = theirs ? null : heldSays(o, heldUid, heldFor.map((x) => x.target), l.foes.find((f) => DROP.foe(f.uid) === onWhom)?.uid ?? null);
  const placeSaid = usePlaceAsked() || fresh;
  const under = inPlayRect(l, box, false, mech === null ? 0 : placeSaid && trick !== null ? markFoot(mech.line, box, saidOn(trick, box, l).foot, fresh) : signFoot(mech.line, box)), hung = hangsHere(trick);
  const styles = hung ? endsBefore(besideSign(mech!.line, costs.place, box, IN_PLAY_H), signs) : under;
  const styled = hung ? 0 : stylesFoot(under, held.inPlay), words = saidUnder(under, styled, saidRect(l, box).h);
  const spoken = (lines: readonly Line_[]): CSSProperties => {
    const who = saidBy(lines, foes), over = who === null ? null : overSpeaker(lines, { x: rows.get(who)!, signs, foot: placeOf(l, who).intent.y - BLOW_H * l.u, from: opens === undefined ? saidRect(l, box).x : opens + SPOKEN.gap * l.u, sign: mech === null ? 0 : besideSign(mech.line, costs.place, box, IN_PLAY_H).x, alone: comes === null || comes.next.length === 0 }, l.u, box);
    const him = l.foes.find((f) => f.uid === who);
    return over ?? (him === undefined ? at(words) : nearHim(lines, words, { x: rows.get(who!)!, begins: him.feet.x - him.height * 0.5 }, signs, l.u));
  };
  return (
    // No text is selected by a drag that misses a card (T7 r2, first-timer 14: the numbers painted blue, and drags after it did not play).
    // A card picked up is put back by a click anywhere off a foe, a card or a control (packet section 6; Escape too).
    <div
      ref={underStory}
      data-region="fight"
      {...(still ? {} : { "data-ends": "own" })}
      {...{ [TIP_STANDS]: `foot ${overIron(l)}` }}
      {...(m.landed == null && m.lineOff !== true ? {} : { "data-lands": "" })} {...(m.theirs === true ? { "data-theirs": "" } : {})}
      style={{ position: "absolute", inset: 0, userSelect: "none", ...unit(l.u), ...wouldPace(still) }}
      onPointerDownCapture={bodies.onPointerDownCapture}
      onClick={(e) => void (bodies.takes(e) || pressBeside(aim, send)(e))}
    >
      <Foretold.Provider value={said}>
      <style>{WOULD_FRAMES}</style>
      {mech !== null && Object.keys(mech.line.worn).length > 0 && <style>{SCUFFED}</style>}
      {mech !== null && <WholeMeals line={mech.line} />}
      {/* The stage takes a card dropped on no one: a play with no target. Lit while such a card is held (LN503). */}
      {crowd !== null && <ParkDark foes={enc.enemies} rect={l.stage} />}
      {crowd !== null && <HerHouse n={crowd.n} foes={enc.enemies} line={mech!.line.herLine} draws={m.draws ?? null} over={isOver(enc.enemies, foes, encounterOf(m.obs) === null)} l={l} />}
      <div data-drop={DROP.stage} aria-hidden="true" {...(stageLit ? { "data-drop-lit": "true" } : {})} style={{ ...at(l.stage), pointerEvents: "none" }} />
      <HerLight on={onHer !== null} hero={l.hero} />
      {/* A card that goes neither into her line nor among her Styles is for herself. */}
      {onHer !== null && gets === null && styleHeld === null && <TakesRing place={DROP.stage} at={l.hero.feet} wide={AIM_RING * l.u} takes={onHer} />}
      <FigureAnchor name={game.words?.hero ?? "You"} line={herPlate.tip ?? ""} page={herPlate.page} rect={figureRect(l.hero.feet, l.hero.height, l.kerb.y)} figure={herPlate.figure} />
      <FightKerb {...props} o={o} l={l} plate={herPlate} then={would?.then ?? null} hand={held.hand} name={game.words?.hero ?? "You"} signs={mech !== null && dealt && (
        <>
          {crowd !== null && <CrowdSign crowd={crowd} />}
          <BoardSign line={mech.line} />
        </>
      )} />
      {foes.map((e, nth) => {
        const uid = e.uid as number;
        const f = placeOf(l, uid);
        const end = lands.get(uid);
        // Nothing of hers held: a press anywhere on him lands on him, as one on the strip does.
        const presses = end !== undefined && legal.has(end.key) && !theirs && heldUid === null && !lineHeld ? end : null;
        const plate = foePlate(e, enc, v, upBy(mech, mechOf(m.obs), m.fallen ?? null), o.gods, o.seized, false, costs.blows.get(uid), lefts.get(uid) ?? null, hitsBackFor(o.turn, uid, presses));
        const dropRect = foeDropRect(f);
        // A card picked up marks every foe it can be played on, and each one's tooltip says the press plays it there
        // (T7 r1 p1 fixer, 2026-12-15; the screen looker's found 2: the targets were drawn as at rest); a card dragged
        // marks them too, since nothing said where Pressure Flip could go while it was held (the owner's play, 2026-12-19).
        const k = aimKeys.find((x) => x.target === uid)?.key ?? null;
        const taking = mark(DROP.foe(uid));
        const then = end === undefined ? undefined : endThen(would, end.key), strip = landsAt(f);
        const comes = landsWith(would, `endTurn:land:${uid}`), none = mech === null ? null : noLanding(mech.line, uid);
        const aimed = k === null ? plate : { ...plate, tip: `Click to play ${aimName} on ${name(uid)}. ${plate.tip ?? ""}`.trim() };
        return (
          <div key={uid} {...pointing(() => setOverFoe(uid), () => setOverFoe((x) => (x === uid ? null : x)))}>
            {/* Where a card or the line is dropped on this foe: its figure on the stage down to its plate. */}
            <div data-drop={DROP.foe(uid)} aria-hidden="true" style={{ ...at(dropRect), pointerEvents: "none" }} />
            <Written f={f} enemy={e.enemy as string} trick={trick} />
            {hammersOf(f, e.enemy as string).map((r) => <span key={r.x} data-tip-clear="" aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />)}
            {k === null && presses === null && <FigureAnchor name={whoHeIs(e, cooks)} line={plate.tip ?? ""} page={plate.page} rect={figureRect(f.feet, f.height, l.kerb.y)} figure={plate.figure} />}
            {k !== null && <AimAt card={aimName} foe={name(uid)} actionKey={k} rect={dropRect} body={figureRect(f.feet, f.height, l.kerb.y)} />}
            {presses !== null && <LandAt actionKey={presses.key} name={whoHeIs(e, cooks)} line={plate.tip ?? ""} rect={{ ...dropRect, h: strip.y - dropRect.y }} body={figureRect(f.feet, f.height, l.kerb.y)} />}
            {/* LN503: where what is held can go, a target ring at the foe's feet beside its plate's. */}
            {taking !== null && <TakesRing place={DROP.foe(uid)} at={{ x: f.land.x, y: f.land.y + LAND_OVER_FEET }} wide={AIM_RING * l.u} takes={taking} />}
            {/* What he meant to do is over on the frame that fells him, or pays him. */}
            {plate.hp > 0 && !walksOff(m.said, uid) && (
              <span data-goes="out" {...BESIDE_HIM} data-tip-clear="others" style={{ position: "absolute", left: rows.get(uid)!, top: f.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...goesOut(m.draws, uid) }}>
                {mech !== null && <OwesMark line={mech.line} foe={uid} relics={o.run.relics} above={owesAbove} />}
                <OverHim figure={plate.figure} uid={uid} intent={does.get(uid)!} over={costs.blows.get(uid)} stops={stops.has(uid)} h={BLOW_H} deed={deed} />
                <PaysHere traits={e.traits} />
                {prices.has(uid) && <Asks debt={debtOn(mech, uid)!} then={asksThen(would?.then.debts, debtOn(mech, uid)!)} px={ASKS_PX.over} style={overHis(prices.get(uid)!)} />}
              </span>
            )}
            <FoePlate leaves={walksOff(m.said, uid)} fallen={m.fallen ?? null} rising={risesAgain(mech, uid)} left={lefts.get(uid) ?? null} plate={aimed} name={whoHeIs(e, cooks)} rect={f.plate} k={l.u} aimed={k !== null} clear actionKey={k ?? presses?.key ?? null} style={taking !== null ? { ...OWN_LAYER, ...takesPlate(taking) } : OWN_LAYER} />
            {skate !== null && skate.foe === uid && legal.has(skate.key) && !theirs && <SkateMark end={skate} style={{ position: "absolute", left: f.feet.x, top: Math.min(f.feet.y + 12 * l.u, l.kerb.y - (SKATE_H + 6) * l.u), transform: "translateX(-50%)", zIndex: "var(--z-live)" }} />}
            {/* Not while their turn replays: the next turn's marks stood at a foe's place as he lunged at her (T7 r2, looker-screen 7). */}
            {end !== undefined && legal.has(end.key) && !theirs && <LandMark end={end} aimed={k !== null} taken={takes !== null} points={asked === end.key || (lineHeld && over === DROP.foe(uid))} then={then === undefined ? undefined : then.then} at={strip} look={look} name={name} his={e.hp} hp={m.obs?.run.hp ?? null} block={enc.block} price={costs.prices.get(end.key)!} parts={costs.strips.get(end.key) ?? []} thing={thing} />}
            {end === undefined && (comes !== null ? <LandComes then={comes} at={strip} look={look} uid={uid} price={costs.prices.get(`endTurn:land:${uid}`)!} /> : none !== null && plate.hp > 0 && !theirs && <NoLanding why={none} at={strip} look={look} taken={takes !== null} />)}
          </div>
        );
      })}
      {takes !== null && <Asked onAsk={setAsksStage}><StageTake card={aimName} actionKey={takes} rect={l.stage} touch={false} says={teach} /></Asked>}
      <OverStage takes={takes} act={act} onAsk={setAsksStage}>
      {mech !== null && <Line line={mech.line} lies={l.line} k={l.u} his={hisChip(mech.line, o, dealt ? lineThen : null, m.hung ?? null)} then={lineThen} gets={gets} same={looksAt} on={landedOn(o.turn, asked)} cards={laidChips(mech.line, o, m.wiped ?? [], dealt ? lineThen : null, dealt && !theirs && (asksRide || goesRound(o, looksAt)), dealt && !theirs ? back : undefined)} turn={o.turn} dealt={dealt} land={act} blocked={blocked} takes={onHer} counted={counted} />}
      <RideSum sum={sum} l={l} form="desk" lift={owesThere} />
      {heldNote !== null && noteFloor !== null && <HeldNote says={heldNote} form="desk" on={noteFloor} />}
      {mech !== null && <Owes debt={mech.debt} then={would?.then.debts ?? null} {...(debts === null ? { px: Math.min(ASKS_PX.beside, owedPx(mech.debt.owed, besideHer.to - besideHer.from, ASKS_PX.beside)), bare: (uid: number) => rows.has(uid) && !prices.has(uid), at: { left: besideHer.from, maxWidth: besideHer.to - besideHer.from, bottom: box.size.h - l.kerb.y + 6 * l.u, flexWrap: "wrap" } } : { px: debts.px, at: { left: debts.x, width: debts.w, top: debts.y, height: debts.h } })} />}
      <HisName who={himself(mech, o.run.act)} at={{ x: l.stage.x + 30 * l.u, y: l.stage.y + 26 * l.u, w: Math.min(...l.foes.map((f) => f.feet.x - f.height * (0.5 + asideOf(mech?.line.daemons, f.uid))), l.stage.w * 0.62) - 60 * l.u, h: 190 * l.u }} />
      {mech !== null && mech.line.mark !== null && <MarkHangs mark={mech.line.mark} l={l} hung={m.hung ?? null} />}
      {mech !== null && <MarkSign line={mech.line} box={box} l={l} price={costs.place} fresh={fresh} />}
      {mech !== null && <PlaceSign key={trick?.key ?? "none"} line={mech.line} place={wayOf(String(enc.case.id)) ?? enc.case.name} lit={trick !== null && wouldDo(o.turn, trick)} then={would?.then.spot} price={costs.place} paid={m.paid ?? null} struck={m.struck === true || pointed?.loses === true} box={box} l={l} fresh={fresh} plays={m.shell.replayKind !== null} card={(uid) => cardSeen(o, uid)} />}
      <div data-goes="all-out" style={{ display: "contents" }}>
      {trick !== null && <SpotMoves trick={trick} turn={enc.turn} lit={m.shell.replayKind !== "other" && wakes(o.turn, trick, would?.then.spot)} next={mechOf(m.obs)?.line.spot.trick ?? null} paid={m.paid ?? null} landed={m.landed ?? null} guard={guardOf(trick.key, enc.enemies, v?.encounter?.enemies)} live={liveThings(trick, enc.enemies, v?.encounter?.enemies, pointed)} l={l} />}
      {trick !== null && trick.state === "open" && <SpotThing line={mech!.line} next={rides === null ? null : thingNext(o)} paid={m.paid ?? null} turn={o.turn} under={hits.map((x) => x.rect)} then={would === null ? undefined : { spot: would.then.spot, end: endThen(would, END.thing)?.then, total: would.then.line.total }} l={l} legal={legal} name={name} hp={m.obs?.run.hp ?? null} block={enc.block} price={costs.prices.get(END.thing)} parts={costs.strips.get(END.thing) ?? []} onAsk={setAsksThing} live={!theirs} taken={takes !== null} takes={mark(DROP.thing)} />}
      {trick !== null && <MakesRoom whole landed={counted.landed} obs={counted.obs}><Hung trick={trick} then={would?.then.spot} l={l} paid={m.paid ?? null} named={(m.comes ?? null) !== null} hard={o.run.difficulty === "hard"} /></MakesRoom>}
      {mech !== null && dealt && <NextIn line={nextAs(comes!, pointed)} out={staysOut(o, would, asked)} comes={letsIn(pointed)} room={nextIn.room / l.u} at={{ right: nextIn.right }} />}
      {mech !== null && <Companion line={mech.line} relics={o.run.relics} pops={m.pops ?? []} hero={l.hero} looks={looks} />}
      {chipper !== null && dealt && <Asked onAsk={setAsksFeed}><Chipper view={chipper} layout={l} pops={m.pops ?? []} takes={heldUid === null ? null : feedOf(m.legal, heldUid)} mark={mark(DROP.chipper)} picked={dragged === null && aim !== null ? aimName : null} over={feeding} meal={mealOf(held.hand, heldUid)} /></Asked>}
      </div>
      {(m.ends ?? null) === null && <PartPops pops={m.pops ?? []} relics={o.run.relics} at={popsAt(l.hero, false, looseEnd(trick, l.stage), styled)} />}
      <BossName comes={m.comes ?? null} name={boss} his={boss.uid === null ? 0 : figureRect(placeOf(l, boss.uid).feet, placeOf(l, boss.uid).height, l.kerb.y).x} y={l.stage.y + l.stage.h * (crowd !== null ? 0.58 : 0.49)} size={96} />
      <FourLit {...counted} />
      <LandingCount {...counted} />
      {counted.thing !== null && <Pours landed={counted.landed} paid={m.paid ?? null} at={counted.thing} />}
      <WayUp landed={counted.landed} obs={counted.obs} />
      <FightEnds ends={m.ends ?? null} layout={asTheyStand(l, m)} falls={falls} />
      <BlowMarks layout={l} wide={box.size.w} landed={counted.landed} obs={o} />
      <WillHit hits={hits} />
      <PayFlight paid={m.paid ?? null} />
      <LiftFlight lifted={m.lifted ?? null} at={(uid) => chestIn(l, uid)} />
      <CarriedCard taken={m.taken ?? null} layout={l} />
      <SignAnswers draws={m.draws ?? null} />
      <FallenWords sends={enc.enemies.some((e) => (e.uid as number) === m.fallen?.uid && looksLike(e.enemy as string) === "lord")} fallen={m.fallen ?? null} short={shortOf(trick)} at={overFallen(l, m.fallen ?? null)} size={34} wide={box.size.w} />
      <div data-goes="all-out" style={{ display: "contents" }}>
      <Stopped fired={m.fired ?? null} faces={held.inPlay} />
      {(held.inPlay.length > 0 || styleHeld !== null) && <MakesRoom whole landed={counted.landed} obs={counted.obs}><InPlay faces={held.inPlay} fired={m.fired ?? null} phone={false} zone={ZONE.inPlay} style={{ ...at(styles), ...(hung ? { justifyContent: "flex-end" } : {}) }} {...styleLies(styleHeld, onHer)} /></MakesRoom>}
      <LetOff said={m.said} on="desk" stage={l.stage} wide={box.size.w} top={0.115} />
      <NoBrakes round={m.round} stage={l.stage} wide={0.6} top={0.14} />
      {m.said != null && (
        <div data-said={m.said.ev} style={{ justifyContent: "center", ...saidThen(m.said, "desk"), ...spoken(saidLines(m.said, mech)), display: "flex", alignItems: "flex-start", pointerEvents: "none", zIndex: "var(--z-live)" }}>
          <Captions lines={saidLines(m.said, mech)} />
        </div>
      )}
      {m.said == null && m.greeted !== true && opening.length > 0 && (
        <div data-spoken="" style={{ justifyContent: "center", ...saidAsHeStands(presented), ...spoken(opening), display: "flex", alignItems: "flex-start", pointerEvents: "none", zIndex: "var(--z-live)" }}>
          <Captions lines={opening} />
        </div>
      )}
      {crowd !== null && dealt && <CrowdAsk crowd={crowd} says={wholeLine(enc.stage.line)} rect={l.stage} />}
      {crowd !== null && dealt && (
        <div style={{ ...at(l.stage), zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }}>
          <TurnedUp o={o} w={l.stage.w} h={l.stage.h} side="right" />
        </div>
      )}
      </div>
      </OverStage>
      <div data-region="band" style={{ position: "absolute", ...band, color: "var(--game-bone)" }}>
        <Board form="desk" />
      </div>
      <Wheel form="desk" n={dealt ? (presented?.energy ?? null) : null} of={enc.energyPerTurn + (mech?.line.energyOver ?? 0)} then={would?.then.energy}>
        {mech !== null && dealt && <span style={{ position: "absolute", left: "50%", top: `calc(100% + ${u(5)})`, transform: "translateX(-50%)" }}><OnceOff line={mech.line} /></span>}
      </Wheel>
      <Pile form="desk" x={piles.draw} of="draw" n={held.draw} then={would?.then.draw} lit={goesBack(o, would, asked).size > 0} shuts={pileShuts(shut, "draw")} onOpen={openPile} />
      <Pile form="desk" x={piles.played} of="discard" top={held.last} n={held.discard} shuts={pileShuts(shut, "discard")} onOpen={openPile} />
      <Undo form="desk" right={piles.draw + UNDO_REACH} />
      <div data-goes="" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Its own stacking context: the row's order, and the card looked at over it, stay under the page's panels, drawers and tips. */}
        <div
          data-zone={ZONE.hand}
          {...on.zone}
          onPointerDownCapture={(e) => {
            touched.current = e.pointerType === "touch";
            pressed.current = touched.current ? on.meant(e) : lies.under(e, false);
            if (!touched.current || lies.row.spots[0]?.narrow === true) on.pressing();
          }}
          onPointerDown={(e) => {
            const uid = pressed.current;
            if (uid === null) return;
            if (!touched.current) lift(uid, e.nativeEvent);
            else if (e.isPrimary) {
              on.finger(e);
              on.along(e.nativeEvent, uid, lift);
            }
          }}
          onClickCapture={clicked}
          style={{ position: "absolute", left: l.hand.x, top: l.hand.y, width: handRoom(l), height: l.hand.h / handScale(l), ...(handScale(l) === 1 ? {} : { transform: `scale(${handScale(l)})`, transformOrigin: "0 0" }), isolation: "isolate", touchAction: "none", pointerEvents: "auto" }}
        >
          {/* The pointer is on a card in the gaps too, and in the strips over and under the row. */}
          {held.hand.length > 0 && <div aria-hidden="true" style={{ position: "absolute", left: lies.row.spots[0]!.x, width: lies.row.spots.at(-1)!.x + lies.row.spots.at(-1)!.w - lies.row.spots[0]!.x, top: (l.bandTop - l.hand.y) / handScale(l), bottom: 0 }} />}
          {held.hand.map((h, i) => {
            const p = lies.row.spots[i]!, large = i === lies.at;
            // A card stands where its own top says (hand-face.tsx `cardTop`): a button by itself puts a low one in its middle, under the line the others stand on.
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "flex-start" } as const;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as number) === h.uid)?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const feeds = choice === null && feedOf(m.legal, h.uid) !== null;
            const { stamp, drawn } = shows(h);
            // A place too narrow for its words shows none of them; looked at, the card is whole.
            const slim = p.narrow && !large;
            const card = { face: drawn, w: slim ? p.w : laidW(p), h: SLOT_MOST.h, zone: ZONE.hand, playable: choice === null ? h.playable : chosen !== null, kindWord: false, tips: true, selected: aim === h.uid, says: choice !== null ? choiceSays(h.uid, chosen) : drawn.cost === h.cost ? costSays(drawn, plays) : null };
            const face = (
              <>
                {slim ? <HandSlim {...card} inSight={p.inSight} counts={mech?.line.worn[String(h.uid)]} /> : <HandFace {...card} upright={large} counts={mech?.line.worn[String(h.uid)]} />}
                <Brings bring={brings.get(h.uid)} w={card.w} inSight={slim ? p.inSight : undefined} top={cardTop(SLOT_MOST.h, drawn.cost, large)} cut={pinnedOf(drawn.pinned ?? "").symbols} />
                {stamp !== null && (slim ? <HandStamp stamp={stamp} brief left={3} top={cardTop(SLOT_MOST.h, drawn.cost) + 4} /> : <HandStamp stamp={stamp} left={4} top={stampTop(SLOT_MOST.h, drawn.cost, large)} />)}
              </>
            );
            // Every card of the row is one of a fan of like controls (the covered check reads `data-fan`).
            // A press on one she may lift goes through any words that are open, as on a phone.
            const fan: Readonly<Record<string, string>> = choice === null ? { "data-fan": "hand", "data-tip-through": "" } : { "data-fan": "hand" };
            const one = soleFoePlay(plays);
            const control =
              choice !== null ? (
                <ActionButton actionKey={chosen} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : plays.length === 1 && plays[0]!.target === null ? (
                <PlayButton card={h} idle={would !== null && looksAt === h.uid && doesNothing(would)} note={handNote(h, mech, stamp)} k={plays[0]!.key} up={aim === h.uid} style={style} attrs={fan}>
                  {face}
                </PlayButton>
              ) : (
                <AimButton card={h} note={handNote(h, mech, stamp)} plays={plays.length} feeds={feeds} one={one} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style} attrs={fan}>
                  {face}
                </AimButton>
              );
            return (
              <div
                key={h.uid}
                {...{ [HAND_PLACE]: h.uid }}
                {...darkened(stamp)}
                {...cannot(card.playable)}
                data-stands=""
                // What one card says lies over the others only where nothing else is left (shell `placeSparing`).
                data-tip-spare="cards"
                style={stands({ lies, i, h: SLOT_MOST.h, up: aim === h.uid && air === null, away: air === h.uid })}
                onFocus={(e) => on.focused(h.uid, e)}
                onBlur={() => on.blurred(h.uid)}
              >
                {control}
              </div>
            );
          })}
        </div>
      </div>
      {/* The newest turn's: the control is what is legal now. Drawn from the page's turn while a landing replays, it stood
          disabled with no reason on the screen (screen.pending-choice, 110 faults; the fixer, 2026-12-15). */}
      <Asked onAsk={setAsksRide}>
        <RideOn form="desk" floor={heldNote !== null ? null : mech !== null && ruleFirst(mech.line, enc) ? null : noteFloor} turn={m.obs?.turn ?? null} name={name} price={m.obs?.turn?.sticker == null ? undefined : costs.prices.get(m.obs.turn.sticker)} keeps={keeps} again={againFirst(m.obs)} parts={costs.tail} thing={thing} block={enc.block} open={(mech?.line.cards.length ?? 0) > 0} noGrip={mech?.line.grip === 0 && mech.line.marks.grabbedBy === null} offSign={offSign(mech?.line ?? null, false)} choosing={choice === null ? null : { says: choiceWords(choice), left: choice.remaining, done }} asked={asksFirst(mech?.line ?? null)} over={m.obs?.screen.view !== "encounter"} playing={plays} hp={m.obs?.run.hp ?? null} />
      </Asked>
      {mech !== null && <LineHeld line={mech.line} cards={() => laidChips(mech.line, o, [], null)} l={l} wide={box.size.w} strong={over !== null && mark(over)?.strong === true} />}
      <DragLayer
        faceOf={(uid) => {
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined ? null : shows(h).drawn;
        }}
        sizeAt={sizeOver(onEach, heldTo(DROP.chipper) !== null)}
        draw={(face, w, h) => {
          const p = lies.row.spots[0];
          const own = p === undefined ? { w, h } : { w: laidW(p), h: SLOT_MOST.h };
          return (
            <Carried w={w} h={h} own={own}>
              <HandFace face={face} w={own.w} h={own.h} kindWord={false} upright counts={mech?.line.worn[String(inTheAir())]} />
              {dragged !== null && would !== null && <CarriedSays now={would.now} then={would.then} strong={(mark(over ?? "") ?? onHer)?.strong === true} phone={false} large={(drags.get()?.w ?? w) / w} />}
            </Carried>
          );
        }}
      />
      </Foretold.Provider>
    </div>
  );
}

/** E presses the sticker: the end of the turn the newest turn's sticker carries, while it is legal. */
export const fightKeys: Keys = (e, m, send) => {
  if (e.key.toLowerCase() !== "e" || pageObs(m)?.screen.view !== "encounter") return false;
  const key = m.obs?.turn?.sticker ?? null;
  if (key === null || !m.legal.some((x) => x.key === key)) return false;
  send({ kind: "act", key });
  return true;
};

