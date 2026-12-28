// The fight's table (packages/shell/src/game.ts `Views.fight`), drawn over the stage scene.tsx stands: the run bar,
// Daisy's plate under the engine, each foe's plate and its intent over its head, the train's parts over its cars (each
// card coupled there as a small face of its card, each card marked to lay there as a small face that takes it back,
// the next car to fire ringed), the engine's Heat and the caboose's Drag, and the hand's band: the energy as the
// boiler's pressure gauge, the piles, the Cinders, the hand, UNDO and the lever that ends the turn (lever.tsx).
//
// The hand is the shell's (ui/hand/Hand.tsx), on a phone too; this page says which cards it holds and where each can go:
// a foe, the open ground, or a free flatcar, where it is laid at the whistle. A card is laid only by letting it go right
// on a flatcar or by a press there: let go on the open ground, a card is played. With no card held, a press on a foe sets
// the train's sight on it. Words at rest are few (the owner, BRIEF
// 5.4): numbers and glyphs, their words in tooltips. Every rule of what may be laid is the engine's (its legal
// actions); the page keeps none of its own (B5.29-page-says).

import type { CSSProperties, PointerEvent as Press, ReactNode } from "react";
import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ActionKey, CardFace, Rect, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { HandCard } from "../../../packages/shell/src/ui/hand/plays.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { useFlying } from "../../../packages/shell/src/ui/card/Card.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow, UNREAD_GLYPH, UNREAD_TIP, chipNumber } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { PresenceContext } from "../../../packages/shell/src/ui/presence.ts";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { rowFit, usePlateText } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { METRICS, PHONE } from "../../../packages/shell/src/theme/css.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TIP_SPARE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import type { Point } from "./come.ts";
import { usePointerMoves, wasThere } from "./come.ts";
import { fightFirst } from "./next.ts";
import { CarriageCard, StageWords, foePage, placed, refusal, whyNot } from "./wiki.tsx";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { CardFaceView, EnemyId, EnemyView, IntentView, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { foeDataOf } from "../mechanics/train/data.ts";
import { CINDER, HIRED } from "../content/keys.ts";
import { cindersThrown } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { TrainCount } from "../mechanics/train/carriages.ts";
import { workLine } from "../mechanics/train/leaves.ts";
import type { Marks } from "../mechanics/train/marks.ts";
import type { LineNow } from "../mechanics/train/lines-now.ts";
import { NO_MARKS } from "../mechanics/train/marks.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { boardedSaid } from "../mechanics/train/words.ts";
import { halfOf } from "../mechanics/train/foe-words/beside.ts";
import type { Act, Hires } from "../mechanics/types.ts";
import type { Held as HeldOver, LeverThen, Moves, Rest } from "./ahead.tsx";
import { LAYS_MS, PLATE_FALLS_MS, PLATE_STAYS_MS } from "./blow.ts";
import { paceOf } from "./going.ts";
import type { PlayAhead } from "../mechanics/train/forecast.ts";
import { round, withCount } from "./train-said.tsx";
import { BurntAfter, CHIP_W, footTop, behindLine, CarriageWork, Comes, CowsMark, FoeBadge, GoneMark, EnergyLeft, LineMark, NextTurn, NowBlock, NowHit, PlainFire, SIGHT, Sight, SightHere, WorkLines, aheadObs, asItFalls, fallsInRow, badgeRect, badgeWide, chipsAt, chipsRoom, comesOf, comesPlace, countAfter, cowsSaid, fells, givesInAll, goneAt, energyWith, idleOf, marksWith, meantAt, meantOnPhone, nowHitRect, playsIn, shownAhead, shutBy, sightOn, sightRect, sightX, workOf, leverWith, linesWith, MarkOnBar, StartsWith, movesWith, MoveMark, movesSaid, hitU, chipsBy, CHIPS_MOST, grownChips, rowWide, widerBy, COMES_PHONE, WORK_ROW, WORK_WIDE } from "./ahead.tsx";
import { aspectOf, hasOwnCar, risesAtWork } from "./art.tsx";
import { useAtWork } from "./at-work.ts";
import type { Whose } from "./whose.tsx";
import { CardSign, EmptySign, HeldSays, LightOf, emptyOwn, ownSaid, signCovers, withOwn } from "./whose.tsx";
import { Purse } from "./clopper.tsx";
import { BAR_LAYER, DAYS, FittingsHeld } from "./chart.tsx";
import { BesideLight } from "./beside.tsx";
import { CopySaid, NoCopySaid, casterOf, copyRect } from "./copied.tsx";
import { HiredFace, hiredBox } from "./hired-face.tsx";
import { CLAIMED_GREY, ClaimedBy, ClaimedCar, claimsOf, hatRect } from "./claimed.tsx";
import { StruckSigns, TORN, movedOff, struckOf } from "./struck.tsx";
import { over as sceneOver } from "./pages.tsx";
import type { LeverPlace } from "./layout.tsx";
import { BAR_H, EDGE, INTENT, NUMBER, PLATE, RACK, UNDO, captionRoom, chipClears, crateRect, firstClear, intentRect, leverPlace, leverRect, leverRows, meets, plateRow, undoPlace } from "./layout.tsx";
import { punched } from "./lesson.ts";
import type { LessonSees, Taken } from "./lesson.tsx";
import { LessonOn } from "./lesson.tsx";
import { LeaveTutorial, useTutorialEnds } from "./tutorial.tsx";
import { carDrop, markOf, onPointer, stageDrop } from "./held.ts";
import { PlusAlone } from "./plus.tsx";
import type { LaidPlace } from "./laid.tsx";
import { usePileAir } from "./pile-air.ts";
import { ComesToPointer, LaidGhost, laidHeld as laidOver, liftCoupled, liftLaid, useLaidHeld } from "./laid.tsx";
import type { NotchFace } from "./lever.tsx";
import { BILL, ridersOn, trainInFight } from "./road.tsx";
import { BILL_IS_ON, BILL_WORDS } from "./marks.tsx";
import { Lever } from "./lever.tsx";
import { givesOf, layPrice } from "./gives.ts";
import { CanCouple, HandRests, PlaysNow, firstWide } from "./ticket.tsx";
import { Bodies } from "./numbers.tsx";
import { AboutMark, PlaceMark } from "./place-mark.tsx";
import { usePlacesWorth } from "./worth.ts";
import { GroundCount, HandTab, PhoneBandGround, PhoneChoice, PhoneDone, PhoneNotch, PhoneSheet, tabGhost } from "./phone/band.tsx";
import { BAR_PARTS, INTENT as PHONE_INTENT, PHONE_CAPTION, captionNamePx, isPhoneLayout, phoneCaptionRoom, phoneIdleRoom, phoneTipRoom, PLATE_GAP, PLATE_ROW, TAB_SIGN, wordsBy, TAB_REACH, phoneTaken } from "./phone/fight.tsx";
import { CHOOSE_LINE, TAKE_BACK, freeFlatcarLine, heldTabLine, touchHandLine } from "./phone/words.tsx";
import { pressed } from "./phone/rect.tsx";
import { NameBoard } from "./board.tsx";
import { BOSSES, openingOf } from "./said.ts";
import { SaidOver, useOpeningOver } from "./said-over.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { useSeats } from "./seats.ts";
import type { FightObs, FoePlace, FoeSpot, GlyphName, Lever as Notch, Lost, Shape, TrainLayout, TurnAhead } from "./shape.tsx";
import { HINT_SIGN, Hint, PLAYS_BY, useHurry, useTaught } from "./taught.tsx";
import type { TextPx } from "./text.ts";
import { DRAWN_PX, asTextTo, fitPx, grown } from "./text.ts";
import { pullsByKey, takesNone } from "./touch.ts";
import { AIM_HERE, ALIGHT_ALREADY, HEAT_LINE, SIGHT_LESSON, SIGHT_LINE, burnsLine, endTurnLine, fellsLine, firstLine, givesLine, highballLine, joinsLine, throwsLine, wideLine } from "./words.tsx";
import { CONTROL, DROP, FIG, VALUE, ZONE, faceOf, isHouse, pageObs, paintToken, placeRung, troubleOf } from "./shape.tsx";
import type { FlatcarCards, HandCard as HeldCard, Holds, StaysFor, TrainCard } from "./table.tsx";
import type { PhoneTrainLayout } from "./phone/fight.tsx";
import { comingExtra } from "./coming.tsx";
import { aimsOf, badgeOf, becomes, carsNumbered, deadCar, encounterOf, endsOf, enemyPlate, fellsOf, firstOf, flatcarCards, foeNow, foesOf, heroPlate, holdsFor, hookedBy, hookedLine, houseCalls, laidAs, intentOf, isDark, isUp, laysOf, layoutInputOf, layoutOfModel, movesOf, placesOf, playsOf, presentedHand, stageAim, takenBy, waysOf, barMarkOf, madeFace, waitsForHerTurn } from "./table.tsx";

type Props = ViewProps<Shape>;

/**
 * What a hand card's cost mark says its play takes (page.ts `Says`): its cost, of the `energy` there is, on each of its
 * plays; all of the energy for one that takes health for the rest. A lay's cost is the engine's, so the mark claims no
 * lay. None for a card with no play now or no cost.
 */
function costSays(h: { readonly cost: number | null; readonly health?: number | undefined }, plays: readonly { readonly key: ActionKey }[], energy: number): Says | null {
  if (h.cost === null || plays.length === 0) return null;
  return { what: "costs", of: "energy", n: h.health === undefined ? h.cost : energy, on: plays.map((p) => p.key) };
}

/** What a hand card says that takes health for the energy she is short of. */
export const owesLine = (health: number): string => `You're short of energy: playing it takes ${health} health too.`;

/** What a laid card's chip says its lift does: the card leaves its flatcar (back to the hand). None with no lift now. */
export function liftSays(uid: number, lift: ActionKey | null): Says | null {
  return lift === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [lift] };
}

/** What a hand card says while the engine waits on a choice from the hand: the card picked leaves the hand. */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/**
 * A count's name under it while Settings > Names is on, as the shell writes an intent's or a status's. Regression (T7
 * r1 p1, looker-screen 9): with Names on only the foes' chips were named; the Heat, the gauge, the piles, the Cinders,
 * the Drag and the highball kept none.
 */
function NameUnder(props: { readonly of: string; readonly name: string }) {
  if (!useSnap().shell.settings.labels) return null;
  return (
    <span className="small" data-label-of={props.of} style={{ fontSize: asText(11), lineHeight: 1.1, whiteSpace: "nowrap", fontFamily: "var(--font-body)" }}>
      {props.name}
    </span>
  );
}

/** A phone's count: its glyph's size, its number's, what parts them (`near`: where larger words need the room) and its box's edge. */
const COUNT = { glyph: 18, px: 20, gap: 4, near: 1, edge: 2 } as const;
/**
 * How a count's two figures stand beside its glyph in a box `w` wide: as large as the player has them, as far as they fit.
 * Regression (a stranger's look, 2026-12-24): at Largest the piles' numbers ran over their boxes' edges.
 */
function countIn(w: number, tx: TextPx): { readonly gap: number; readonly px: number } {
  const at = (gap: number) => ({ gap, px: fitPx(2, COUNT.px, w - 2 * COUNT.edge - COUNT.glyph - gap, tx, "digits") });
  const apart = at(COUNT.gap);
  return apart.px < tx(COUNT.px) ? at(COUNT.near) : apart;
}

/**
 * How large the plates of `rows` are drawn, `u` at Normal: all as the player has the words, as far as each row holds what it
 * ever may (`rowFit`) in the arrangement it has at Normal. `fs`: a plate's own least size (`usePlateText`).
 * Regression (a stranger's look, 2026-12-24): at Largest the most of a health grew, and what is left of it did not.
 */
function platesU(rows: readonly { readonly w: number; readonly h: number; readonly max: number }[], u: number, tx: TextPx, fs: (px: number) => number): number {
  const holds = (r: (typeof rows)[number], at: number): boolean => {
    const [was, fit] = [rowFit(r.w, r.max, u, fs), rowFit(r.w, r.max, at, fs)];
    // As high as its numbers on their back, or the low bar under them (ui/plate/Plate.tsx).
    return fit.u === at && fit.low === was.low && fit.tight === was.tight && (fit.low ? 25 * at + 1 : 24 * at) <= r.h - 2 * METRICS.stroke.base;
  };
  for (let at = (u * tx(HEALTH * u)) / (HEALTH * u); at > u; at -= 0.01) if (rows.every((r) => holds(r, at))) return at;
  return u;
}
/** A health's size on a plate drawn at 1, px. */
const HEALTH = 22;

/** A glyph and its number, its name under it with Names on; a number not known yet (null) is left blank, never 0. */
function Counter(props: { readonly glyph: string; readonly glyphInk?: string; readonly n: number | null; readonly title: string; readonly name?: string; readonly line: string; readonly valueOf: string; readonly zone?: string; readonly style?: CSSProperties; readonly room?: number }) {
  const tip = useTip({ title: props.title, line: props.line });
  // On a phone the glyph and two figures stand whole in the count's place, a finger's size: `room` is how wide that is.
  const phone = useForm() === "phone";
  const { gap, px } = countIn(props.room ?? Infinity, useTextPx());
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", ...props.style }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: phone ? gap : 6, fontSize: phone ? px : "var(--fs-xl)" }}>
        <Glyph name={props.glyph} size={phone ? COUNT.glyph : 24} {...(props.glyphInk === undefined ? {} : { style: { color: props.glyphInk } })} />
        {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.valueOf}>{props.n}</span>}
      </span>
      <NameUnder of={props.glyph} name={props.name ?? props.title} />
    </span>
  );
}

/**
 * The piles' names under their counts with Names on: one word each, so the band's left column holds both. Regression
 * (T7 r2 looker-screen 4): "DISCARD PILE" ran under the first hand card at 1024 by 768.
 */
export const PILE_NAMES = { draw: "Draw", discard: "Discard" } as const;

/** The gauge's dial: a half circle from 210 to -30 degrees, its needle at the share of a full boiler. */
const DIAL = { r: 24, from: 210, to: -30 } as const;

/**
 * On a phone, the gauge's name with Names on stands on the dial's face under the needle's pin, in the needle's ink, as a
 * gauge's maker prints it: the gauge keeps its place's width. Regression (last-train-phone verify r2, labels.mjs at 844,
 * 800 and 750 in Chromium and WebKit): beside the count the name made the gauge 138 px wide in its 92, so it ran 11 px
 * off the window's left edge and over the draw pile, and the name was cut to "ENER".
 */
const DIAL_NAME: CSSProperties = { position: "absolute", left: 0, right: 0, top: 32, display: "flex", justifyContent: "center", color: "var(--game-needle)", pointerEvents: "none" };

/**
 * The energy as the boiler's pressure gauge (packet section 5, L61): a dial whose needle stands at the energy left of a
 * full boiler, and the count beside it. Blank until the fight's first turn has folded in.
 *
 * The needle is drawn once, pointing right, in a layer of its own that a CSS rotation turns (T7 r1 integrator): when
 * the needle's line was drawn again at each energy, the browser painted the dial's edges a few pixels differently on a
 * replay than on the first play (pnpm gfx:input stage-contract.spec, "the stage's picture at frame 0 differs"), with the
 * page's markup the same; the dial now is never painted again, and a turned layer draws the same every time.
 */
function Gauge(props: { readonly n: number | null; readonly full: number }) {
  const tip = useTip({ title: props.n === null ? "Energy" : `Energy ${props.n}`, line: "What you have left this turn to play and couple cards." });
  const form = useForm();
  const labels = useSnap().shell.settings.labels;
  const phoneNamed = form === "phone" && labels;
  const share = props.n === null ? 0 : Math.max(0, Math.min(1, props.n / Math.max(1, props.full)));
  const deg = DIAL.from + (DIAL.to - DIAL.from) * share;
  const c = 28;
  const arc = (d: number) => `${c + Math.cos((d * Math.PI) / 180) * DIAL.r} ${c - Math.sin((d * Math.PI) / 180) * DIAL.r}`;
  return (
    <span {...tip} role="img" aria-label={props.n === null ? "Energy" : `Energy ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: form === "phone" ? asText(22) : "var(--fs-xl)" }}>
      <span style={{ position: "relative", flex: "none", width: 56, height: 44 }}>
        {/* On a phone the whole dial stands inside its plate; with its name on it, as large as the name needs. */}
        <span style={{ position: "absolute", left: 0, top: 0, width: 56, height: 56, ...(form === "phone" && !phoneNamed ? { transformOrigin: `${c}px ${c}px`, transform: "translateY(-6px) scale(0.71)" } : {}) }}>
          <svg width={56} height={44} viewBox="0 0 56 44" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <circle cx={c} cy={c} r={DIAL.r + 3} style={{ fill: "var(--game-gauge)", stroke: "var(--game-gauge-rim)", strokeWidth: 3 }} />
            <path d={`M ${arc(DIAL.from)} A ${DIAL.r} ${DIAL.r} 0 1 1 ${arc(DIAL.to)}`} style={{ fill: "none", stroke: "var(--game-needle)", strokeWidth: 2, opacity: 0.45 }} />
          </svg>
          {phoneNamed && (
            <span data-dial-name="" style={DIAL_NAME}>
              <NameUnder of="energy" name="Energy" />
            </span>
          )}
          <svg data-needle="" width={56} height={56} viewBox="0 0 56 56" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: `${c}px ${c}px`, transform: `rotate(${-deg}deg)`, willChange: "transform" }}>
            <line x1={c} y1={c} x2={c + DIAL.r - 6} y2={c} style={{ stroke: "var(--game-needle)", strokeWidth: 3, strokeLinecap: "round" }} />
            <circle cx={c} cy={c} r={3.5} style={{ fill: "var(--game-needle)" }} />
          </svg>
        </span>
      </span>
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={VALUE.energy}>{props.n}</span>}
      {!phoneNamed && <NameUnder of="energy" name="Energy" />}
    </span>
  );
}

/** The pending choice's prompt, drawn in the band over DONE and never over the hand: what to pick and how many are left. */
function ChoicePrompt(props: { readonly choice: { readonly choice: string; readonly remaining: number } }) {
  const what = props.choice.choice === "topdeck" ? "ON TOP" : "EXHAUST";
  return (
    <span data-region="choice" data-words="prompt" className="display" style={{ position: "absolute", right: 20, bottom: 118, fontSize: "var(--fs-lg)" }}>
      {what} <span data-value-of={VALUE.choiceLeft}>{props.choice.remaining}</span>
    </span>
  );
}

/** The fittings the run holds, in the run bar: each a small picture that says its name and what it does when pointed at. */
export function Held(props: { readonly o: Observation; /** Those that have answered in this step (shape.tsx `Local`). */ readonly rung?: Readonly<Record<string, string>> | undefined; readonly still: boolean }) {
  return <FittingsHeld still={props.still} lit={Object.fromEntries(Object.entries(props.rung ?? {}).map(([key, told]) => [`relic/${key}`, told]))} things={props.o.run.relics.map((r) => ({ picture: `relic/${r.relic}`, name: r.name, text: r.text }))} />;
}

/**
 * Where the fight stands on the line, behind the run bar's day: the act's place, the day (a row of the chart, one a
 * day), today's fight. Regression (early slice, verifier r1 finding 5): a row with one stop goes straight into it (core
 * days.ts `startDay`), so the chart is never shown that day, and nothing on the fight said where the player was.
 */
function whereTip(act: number, day: number, fight: string): { readonly title: string; readonly line: string } {
  const place = game.content.acts[act - 1]?.name ?? "";
  return { title: `Day ${day} of ${DAYS}${place === "" ? "" : `, ${place}`}`, line: `Today: ${fight}. The end of the line is day ${DAYS}.` };
}

/** A card's played face at its tier. */
function playedFace(card: string, tier: number): readonly Act[] {
  const kind = (KINDS as Readonly<Record<string, (typeof KINDS)[keyof typeof KINDS] | undefined>>)[card];
  return kind?.played[Math.min(tier, kind.played.length - 1)] ?? [];
}

/**
 * Whether a card needs a foe, by the card and not by what stands: such a card is aimed with the arrow the whole way, at a
 * foe and at a carriage alike, and never carried (the owner, 2026-12-24).
 */
const needsFoe = (card: string, tier: number): boolean => {
  const kind = (KINDS as Readonly<Record<string, (typeof KINDS)[keyof typeof KINDS] | undefined>>)[card];
  return kind?.aimed[Math.min(tier, 1)] === true;
};

/** Whether a card's played face, at its tier, is a highball from the hand (Open Her Up's "Highball now"). */
const playsHighball = (card: string, tier: number): boolean => playedFace(card, tier).some((a) => a.do === "highball");

/** The Cinders a card's own highball drops with `ran` carriages in it, `fewer` taken off by the fittings: none from a face that says so. */
const handCinders = (card: string, tier: number, ran: number, fewer: number): number =>
  playedFace(card, tier).some((a) => a.do === "highball" && a.clean !== true) ? cindersThrown(ran, fewer) : 0;

/**
 * What a hand card says when pointed at: how it is played (a drag onto its foe, or up onto the open ground for a card
 * with no foe to aim at; or a press on it, then a press there) and laid (the same onto a free flatcar), and once it is
 * picked up, where to press. A highball from the hand says how many cars it runs now. Regressions: early slice, verifier
 * r1 finding 2, the tooltip said only "Play Headbutt on Yard Bull" and nothing on the screen said how a card is laid;
 * finding 3, Open Her Up played with two cards laid that turn ran no car (they couple at the whistle, after it), and
 * nothing said so; T7 r1 p1, first-timer 3, a card with one play ignored a press with one foe and was picked up by it
 * with two.
 */
function handLine(p: { readonly plays: number; readonly target: string | null; readonly lays: number; readonly over?: number; readonly highball: boolean; readonly cinders?: number; readonly coupled: number; readonly aimed: boolean; readonly dead?: boolean; readonly touch?: boolean; readonly health?: number; /** Why it would do nothing played now (mechanics/train/idle.ts). */ readonly idle?: string | null; /** He has played cards before: only what this one does that its face does not say. */ readonly known?: boolean }): string {
  const over = p.over ?? 0;
  const onlyOver = over > 0 && over === p.lays;
  const place = onlyOver ? "a loaded carriage" : over > 0 ? "a carriage" : "an empty carriage";
  // Regression (the kit, 2026-12-22): with Swing Coupling and no carriage empty, the tooltip sent the card to "an empty carriage".
  const back = over === 0 ? "" : onlyOver ? " The old card comes back to your hand." : " On a loaded one, the old card comes back to your hand.";
  // Regression (T7 r2 first-timer 10): a Cinder's and the Ear Tag's tooltips promised a car that fires every turn. Their own faces say it does nothing.
  const dead = p.dead === true ? " Coupled, it stays out of your draw for the rest of the fight." : "";
  // Regression (T7 r2 looker-rules 3): Open Her Up's tooltip never said the Cinders its highball drops.
  const cars = p.coupled === 0 ? "no carriage: none holds a card yet" : p.coupled === 1 ? "1 carriage" : `${p.coupled} carriages`;
  const highball = p.highball ? ` Its Highball activates ${cars}.${p.coupled === 0 ? "" : throwsLine(p.cinders ?? 0)} Cards you coupled ${over > 0 ? "on empty carriages " : ""}this turn come after it, as you end the turn.` : "";
  // A finger's words name a tap (phone/words.tsx); a mouse's and the keys' are the desk's as they were.
  const owes = `${p.health === undefined ? "" : ` ${owesLine(p.health)}`}${p.idle == null ? "" : ` ${p.idle}`}`;
  if (p.known === true && p.plays + p.lays > 0) return `${p.lays === 0 ? "" : dead}${owes}${highball}`.trim();
  const more = `${p.lays === 0 ? "" : `${back}${dead}`}${owes}${highball}`;
  if (p.touch === true) return touchHandLine({ ...p, place }, more);
  if (p.plays === 0 && p.lays === 0) return "It can't be played or coupled now.";
  const at = p.plays === 0 ? null : p.target ?? "the open ground";
  if (p.aimed) return `Now press ${at ?? place}${at !== null && p.lays > 0 ? ` or ${place}` : ""}, or press it again to put it back.`;
  const ways = [...(at === null ? [] : [p.target === null ? "up to play it" : `onto ${at} to play it`]), ...(p.lays === 0 ? [] : [`onto ${place} to couple it`])];
  return `Drag it ${ways.join(", or ")}.${more}`;
}

/**
 * A free flatcar: what it is for when pointed at, or what took the card it bore in the last step (`lost`), and how many
 * carriages she has. A ring round it is a held card's alone, the hand's own. Regression (a player's look, 2026-12-22): a
 * card only read ringed the carriages, so one put back by Escape looked still held.
 *
 * No sign stands on one that was lost. Regression (a stranger's look, 2026-12-24): it bore the sign of the foe's move that
 * had taken it, which is the sign of a blow to come, and she kept her cards off that carriage for nothing.
 */
function FreeFlatcar(props: { readonly flatcar: number; readonly whose: Whose | null; readonly rect: Rect; readonly count: TrainCount | undefined; readonly lost: TipWords | null }) {
  const { flatcar, whose } = props;
  const kind = useInputKind();
  const free = whose === null ? { title: `Carriage ${flatcar}: empty`, line: freeFlatcarLine(kind) } : emptyOwn(whose, flatcar, kind);
  const tip = useTip(withCount(props.lost === null ? free : withOwn(props.lost, whose), props.count), { focusable: false });
  return <span {...tip} data-free-flatcar={props.flatcar} {...(props.lost === null ? {} : { role: "img", "aria-label": props.lost.title })} style={at(props.rect)} />;
}

/**
 * What a car taken off says until the next step: how it went, by whom, and where its card is now. Regression (early slice,
 * verifier r1 finding 7): the Brand Inspector's car and the Hangman's hooked car went, and the page said no cause.
 * `onHook`: a hooked card is still on the hook. Regression (T7 r2 looker-screen 10): the hook car fell in the step that
 * hooked the car, and its words still said the card rode with the hook.
 */
function lostLine(l: Lost, card: string, onHook = true): { readonly title: string; readonly line: string } {
  const who = l.by ?? "";
  // Regression (a player's run, 2026-12-23): Dead Man's Switch, played, destroyed her back carriage, and its mark said a hit got past her Block.
  const [did, where] = l.by === null && l.how === "loose" ? (["one of your own cards destroyed it", ""] as const) : LOST_SAYS[l.how];
  // Regression (a player's run on Hard, 2026-12-23): Salvage Hook had put Double-Header in the hand, and its carriage's mark sent her to the discard pile for it.
  const then = l.back === true ? `${card} came back to your hand.` : l.how !== "hook" ? `${card} went to your discard pile.` : onHook ? `${card} rides with that foe until it falls.` : `That foe fell, and ${card} dropped into your discard pile.`;
  return { title: `Carriage ${l.flatcar}: destroyed`, line: `${who === "" ? did.charAt(0).toUpperCase() + did.slice(1) : `${who} ${did} it`}${where}. ${then}` };
}

/** What a foe did to a car it took off, and where that left it. */
const LOST_SAYS: Readonly<Record<Lost["how"], readonly [did: string, where: string]>> = {
  loose: ["destroyed", ": a hit got past your Block"],
  pull: ["pulled", " off the train"],
  hook: ["hooked", " off the train"],
  tip: ["tipped", " off the rails"],
  cut: ["dropped", " into the canyon"],
  kick: ["kicked", " off the train"],
};

/** The hook load's size: the hook's glyph and a small picture of each card on the hook, over the hook car's plate. */
export const HOOK_LOAD = { h: 40, card: 34, gap: 4, over: 4 } as const;

/**
 * Where the cards on the hook stand: over the hook car's plate, at its left end; `h` tall (on a phone a finger's size:
 * regression, last-train-phone verify r1, frames.mjs: it was 40 px tall, a tooltip a finger opens).
 */
function hookLoadRect(plate: Rect, cards: number, h: number = HOOK_LOAD.h): Rect {
  const w = HOOK_LOAD.gap + 22 + cards * (HOOK_LOAD.card + HOOK_LOAD.gap);
  return { x: plate.x, y: plate.y - h - HOOK_LOAD.over, w: Math.min(plate.w, w), h };
}

/** On a phone, where what the hook car means to do stands over its plate, its cards hang from its hook instead, over the figure's front. Regression (a picture at 667 by 375, 2026-12-23): they hid the sign of its blow. */
function phoneHookRect(f: FoeSpot, cards: number): Rect {
  const over = hookLoadRect(f.plate, cards, PHONE.tap);
  return f.intent.y <= f.box.y ? over : { ...over, x: f.box.x, y: Math.min(f.box.y, f.intent.y - PHONE_INTENT.h - over.h) };
}

/**
 * The cards a hook holds (the Hangman's, his widow's), on the foe that holds them: the hook's glyph and each card's picture, what
 * they do behind a hover. Regression (T7 r2 first-timer 4): the hooked card vanished, its flatcar read "free", and the
 * Strength it gave the engine was never said (LN286: the count of cards on the hook, with a sentence).
 */
function HookLoad(props: { readonly names: readonly string[]; readonly kinds: readonly (string | null)[]; readonly by: Holds; readonly rect: Rect }) {
  const tip = useTip(hookedLine(props.names, props.by), { focusable: false });
  return (
    <span {...tip} data-hook-load={props.names.length} role="img" aria-label={hookedLine(props.names).title} className="plate" style={{ ...at(props.rect), zIndex: "var(--z-live)", display: "inline-flex", alignItems: "center", gap: HOOK_LOAD.gap, padding: `0 ${HOOK_LOAD.gap}px`, borderRadius: 6, overflow: "hidden", boxSizing: "border-box" }}>
      <Glyph name="hook" size={22} />
      {props.kinds.map((k, i) => (
        <span key={i} style={{ flex: "none", width: HOOK_LOAD.card, height: HOOK_LOAD.card - 6, borderRadius: 3, overflow: "hidden", border: "1px solid var(--line)" }}>
          {k !== null && <Art artKey={`card/${k}`} w={HOOK_LOAD.card} h={HOOK_LOAD.card - 6} fit="cover" alt="" />}
        </span>
      ))}
    </span>
  );
}

/** The line said on the open ground, over the rings a held card lights there. Regression (played, 2026-12-22): the ring between two foes ran through Clinker's words. */
const OVER_RINGS = "calc(var(--z-live) + 2)";

/** A hand card's face, with the health playing it now takes for the energy she is short of, and the Devil's bill of sale if one is on it. */
const faceNow = (h: HeldCard, billed: boolean): CardFace => ({ ...faceOf(h), ...(h.health === undefined ? {} : { also: { glyph: "health", text: String(h.health) } }), ...(billed ? { pinned: BILL } : {}) });

/**
 * Each plate on a layer of its own for good. Its arrival fades its opacity (ui/presence.ts), and a hit that moves its
 * figure fades it again, so the browser lifted it onto a layer for some replays and not others, and painted the health
 * bar's rounded corners a few levels apart: two replays of one play drew different pictures (LN405, pnpm gfx:input
 * stage-contract.spec, "the stage's picture at frame 8 differs"; the T7 r2 fixer's probe: 6 pixels, the corners of the
 * Yard Bull's bar, 4 levels apart from frame 8 to rest).
 */
export const PLATE_LAYER = { willChange: "opacity" } as const;

/**
 * On a phone, a foe's plate a picked-up card can be played at takes a tap anywhere on it: the hand rings the foe and its
 * plate as one place, and a plate its statuses make taller than that is played by itself. The explainers inside it (its
 * Strength, its block, its health) let the tap through to the plate's play while the card is held, and explain again once
 * it is put down. Regression (last-train-phone verify r1, plate3.mjs): with a card held for a foe aboard a flatcar, a tap
 * on the plate's lower half met its Strength chip and opened it; the card was not played.
 */
export const HELD_AT = "data-held-at";
const HELD_AT_RULE = `[${HELD_AT}] .plate [data-tip]:not([data-action-key]), [${HELD_AT}] .plate [data-tip]:not([data-action-key]) * { pointer-events: none; }`;
/** The control in it is a finger's size by itself: with the plate's own padding round it the plate grew over the hand. */
const PLATE_HELD_AT: CSSProperties = { ...PLATE_LAYER, padding: 0 };

/** A beaten foe's plate comes off its left nail and drops, once his health has run out on it. */
const PLATE_FALLS = "@keyframes lt-plate-falls { 55% { opacity: 1 } to { transform: translate(26px, 74px) rotate(-11deg); opacity: 0 } }";
/** `pace`: as `paceOf` says it, 0 with motion off: it stands there till he is gone. */
const plateFalls = (pace: number): CSSProperties => (pace === 0 ? {} : { transformOrigin: "100% 0", animation: `lt-plate-falls ${PLATE_FALLS_MS * pace}ms ease-in ${PLATE_STAYS_MS * pace}ms both`, pointerEvents: "none" });

// ---- the train's parts ---------------------------------------------------------------------------------------------

/** Where the shell shows a figure's numbers and stamps (page.ts `ATTR.numbersOf`), and the part of a foe they rise from. */
const NUMBERS_OF = "data-numbers-of";
export const numbersOn = (foe: Rect): Rect => ({ x: foe.x + foe.w / 2 - 32, y: foe.y + 0.34 * foe.h, w: 64, h: 64 });

/** What keeps a carriage out of a pass, this turn's (`now`) or next turn's (`then`): Drag, or being told to miss one (its own Couple line, a foe that freezes it). */
type HeldBack = { readonly by: "drag" | "rest"; readonly when: "now" | "then" };
const HELD_SIGN = { drag: { glyph: "drag", ink: "var(--game-drag)", then: "Drag will hold it from next turn." }, rest: { glyph: "freeze", ink: "var(--game-ink-white)", then: "It sits out as your next turn starts." } } as const;

/**
 * The flatcar's number on a square plate, as a car's number is painted, never in the round disc a card's cost wears.
 * Regression (T7 r2 first-timer 14): in the disc it read as the card's cost. `says`: what it says when pointed at.
 */
function ChipNumber(props: { readonly flatcar: number; readonly size: number; readonly says: TipWords | null }) {
  const { size: n } = props;
  const tip = useTip(props.says ?? { title: "", line: "" }, { focusable: false, page: "t:carriage" });
  return (
    <span {...(props.says === null ? {} : tip)} aria-hidden="true" data-flatcar-number={props.flatcar} className="display" style={{ position: "absolute", left: -NUMBER.over, bottom: -NUMBER.over, width: n, height: n, borderRadius: 2, display: "grid", placeItems: "center", fontSize: asTextTo(Math.max(11, n - 4.5), n - 1.5), lineHeight: 1, background: "var(--plate)", color: "var(--on-plate)", border: "1px solid var(--line)" }}>
      {props.flatcar}
    </span>
  );
}

/**
 * Stamped on the small card of a dead carriage, whose picture is gray under it: what stood there is still seen, and that it
 * is out. 2026-12-27, with Second Wind's seat ("one car on the train that is out, and what it was"): until then only a pointer
 * resting on it said so.
 */
function DeadMark(props: { readonly h: number }) {
  const size = Math.max(16, Math.round(props.h * 0.3));
  return (
    <span aria-hidden="true" data-dead="" className="display" style={{ position: "absolute", left: "50%", top: "46%", transform: "translate(-50%, -50%) rotate(-9deg)", padding: "1px 6px", borderRadius: 2, background: "var(--plate)", border: "1.5px solid var(--game-ink-white)", color: "var(--game-ink-white)", fontSize: size, lineHeight: 1.05, letterSpacing: "0.06em", pointerEvents: "none" }}>
      DEAD
    </span>
  );
}

/**
 * A card's small face over its car: its picture framed in its paint, its flatcar's number. `number`: what the number says.
 * `zone`: null for one that is only held there, and is still in the hand.
 *
 * Its frame says its paint and nothing else. Regression (a stranger's look, 2026-12-24): the one that activates first wore a
 * yellow frame and number, said nowhere; she took it for the one a foe goes for, the more as an Outrider shoots "your first
 * yellow carriage".
 */
function ChipFace(props: { readonly number?: TipWords; readonly card: TrainCard; readonly flatcar: number; readonly zone: string | null; readonly rect: Rect; readonly marked: boolean; readonly torn?: boolean; readonly says?: Says | null; readonly held?: HeldBack | null; readonly claimed?: boolean; /** How much of its right edge the sign of a rider's carriage lies on. */ readonly covered?: number }) {
  const { rect, card } = props;
  const n = Math.max(NUMBER.least, Math.min(NUMBER.most, Math.round(rect.h * NUMBER.share)));
  return (
    <span
      {...(props.says == null ? {} : saysAttrs(props.says))}
      {...(props.zone === null ? {} : { "data-card-uid": card.uid, "data-card-zone": props.zone })}
      style={{
        position: "relative",
        display: "block",
        width: rect.w,
        height: rect.h,
        boxSizing: "border-box",
        borderRadius: 4,
        overflow: "visible",
        opacity: isDark(card) && card.dead !== true ? 0.45 : 1,
      }}
    >
      {(props.torn === true ? [TORN.left, TORN.right] : [{}]).map((half, i) => (
        <span key={i} data-torn={props.torn === true ? card.uid : undefined} aria-hidden={i > 0 ? true : undefined} style={{ ...(card.dead === true ? { filter: "grayscale(1) brightness(.55)" } : {}), position: "absolute", inset: 0, boxSizing: "border-box", borderRadius: 4, overflow: "hidden", background: "var(--plate)", border: `2px ${props.marked ? "dashed" : "solid"} ${card.paint === null ? "var(--line)" : paintToken(card.paint)}`, ...half, ...(props.claimed === true ? { filter: CLAIMED_GREY } : {}) }}>
          {card.kind !== null && (card.hired !== null ? <HiredFace foe={card.hired} w={rect.w} h={rect.h} alt={i > 0 ? "" : card.name} /> : <Art artKey={`card/${card.does ?? card.kind}`} w={rect.w} h={rect.h} fit="cover" alt={i > 0 ? "" : card.name} />)}
        </span>
      ))}
      <ChipNumber flatcar={props.flatcar} size={n} says={props.number ?? null} />
      {card.dead === true ? <DeadMark h={rect.h} /> : card.upgraded && <PlusAlone h={rect.h} covered={props.covered ?? 0} />}
      {props.zone !== null && <CarriageCard uid={card.uid} kind={card.kind} />}
      {/* What holds the carriage back, or will once the foe's act lands: the foe's own glyph for it, so the eye joins the
          two. Regression (a player's look, 2026-12-21): the last carriage went dark with no word of why. */}
      {props.held != null && (
        <span aria-hidden="true" data-held-back={`${props.held.by} ${props.held.when}`} style={{ position: "absolute", right: -7, top: -9, width: 22, height: 22, borderRadius: "50%", display: "grid", placeItems: "center", background: "var(--plate)", color: HELD_SIGN[props.held.by].ink, border: `2px ${props.held.when === "now" ? "solid" : "dashed"} ${HELD_SIGN[props.held.by].ink}` }}>
          <Glyph name={HELD_SIGN[props.held.by].glyph} size={14} />
        </span>
      )}
    </span>
  );
}

/**
 * Says when the pointer, or the keys' focus, rests on what it holds: a finger's hold is one too, while it is down. What is
 * taken off the page while it is rested on is rested on no more. Regression (a player's run, 2026-12-22): HIGHBALL goes
 * as it is pressed, the browser tells no one the pointer has left it, and the turn after read as another highball would
 * leave it: 10 where 12 came, 3 where 6 came. A press gives a button the focus too, which is not resting on it.
 * `comes`: whether a pointer over it has come to it, where one may have been there before it.
 */
function Rests(props: { readonly onRest: (on: boolean) => void; readonly comes?: (e: Press) => boolean; readonly onLeave?: () => void; readonly children: ReactNode }) {
  const { onRest } = props;
  const tell = useRef(onRest);
  tell.current = onRest;
  useEffect(() => () => tell.current(false), []);
  return (
    <span style={{ display: "contents" }} onPointerEnter={(e) => props.comes?.(e) !== false && onRest(true)} onPointerLeave={() => (props.onLeave?.(), onRest(false))} onFocus={(e) => e.target.matches(":focus-visible") && onRest(true)} onBlur={() => onRest(false)}>
      {props.children}
    </span>
  );
}

/** What the train says of a carriage's fire (mechanics/train/words.ts `aflame`), on a line of its own after what the card does. */
const apart = (does: string): string => does.replace(/ (?=Alight: )/, "\n");
/** What a coupled carriage says: its card's name, what it does, and each thing it bears on a line of its own. */
function coupledWords(p: { readonly flatcar: number; readonly card: TrainCard; readonly boarder: string | null; readonly work: string; readonly held: HeldBack | null; readonly moves: Moves | null; readonly kind: InputKind }): TipWords {
  const { flatcar, card } = p;
  const on = p.boarder === null ? "" : `\n${boardedSaid(p.boarder)}`;
  const cows = card.herd === 0 ? "" : `\n${cowsSaid(card.cows, card.herd).title}: ${cowsSaid(card.cows, card.herd, card.gives).line}`;
  const then = p.held?.when === "then" ? `\n${HELD_SIGN[p.held.by].then}` : "";
  return { title: card.name, line: `${card.line === "" ? `Coupled on carriage ${flatcar}.` : apart(card.line)}${cows}${on}${then}${p.moves === null ? "" : `\n${movesSaid(p.moves, p.kind).line}`}${p.work}` };
}

/**
 * A coupled carriage as it stands on the rail, or the hired foe on it: pointed at, it says what the small card over it says.
 * Under every foe, plate and chip. Regressions: only the small card said it, and the carriage itself nothing (played,
 * 2026-12-22); of a hired foe his card and his carriage spoke, and he, the largest thing on the train, did not (a stranger's
 * look, 2026-12-24).
 */
function CarriageSaid(props: { readonly flatcar: number; readonly rect: Rect; readonly words: TipWords; readonly lift: Lift; readonly onRest: (on: boolean) => void }) {
  const tip = useTip(props.words, { focusable: false });
  const lifted = liftedBy(props.lift, tip.onPointerDown);
  return (
    <Rests onRest={props.onRest}>
      <span {...tip} {...lifted.on} data-carriage-said={props.flatcar} style={{ ...at(props.rect), ...lifted.style }} />
    </Rests>
  );
}

/** What a press on a coupled carriage begins, while it can be moved (laid.tsx `liftCoupled`); null while it can't. */
type Lift = ((e: Press) => void) | null;
/** The same as a part of the page has it, its words' own press first. */
const liftedBy = (lift: Lift, first: (e: Press<HTMLElement>) => void): { readonly on: { readonly onPointerDown?: (e: Press<HTMLElement>) => void }; readonly style: CSSProperties } =>
  lift === null ? { on: {}, style: {} } : { on: { onPointerDown: (e) => (first(e), lift(e)) }, style: { cursor: "grab", touchAction: "none" } };

/** A card's small face goes up out of the way of its carriage at work in so long, ms at Normal, and comes down again. */
const CLEARS_MS = 90;

/**
 * What stands on a carriage and over it: unseen until the train stands in its place. The train closes up as a card couples by
 * itself, and that card, seen to come in from its pile, stays where it landed meanwhile. `rung`: what last had the
 * carriage's sign light up, if anything has.
 */
function OnCarriage(props: { readonly card: number | null; readonly rung: string | undefined; readonly children: ReactNode }) {
  const arrived = useArrived(FIG.engine);
  const flying = useFlying(props.card ?? -1);
  const came = useRef(false);
  if (arrived) came.current = false;
  else if (flying) came.current = true;
  // One from before the page was drawn anew is over.
  const [shown, show] = useState(props.rung);
  return (
    <LightOf.Provider value={{ seen: !flying && (arrived || came.current), shown, show }}>
      <div style={came.current && !flying ? {} : arrivedStyle(arrived)}>{props.children}</div>
    </LightOf.Provider>
  );
}

/** A card coupled on its flatcar: its small face over its car, its name and what its car does as its tooltip. It is not seen while its copy flies in from its pile. `clears`: how far up it goes, px, while its carriage is seen at work. */
function CoupledChip(props: { readonly covered: number; readonly count: TrainCount | undefined; readonly f: FlatcarCards; readonly card: TrainCard; readonly rect: Rect; readonly clears: number; readonly words: TipWords; readonly torn: boolean; readonly held: HeldBack | null; readonly claimed: boolean; readonly marks: ReactNode; readonly lift: Lift; readonly aloft: boolean; readonly onRest: (on: boolean) => void }) {
  const { f, card } = props;
  const tip = useTip(props.words, { focusable: false });
  const lifted = liftedBy(props.lift, tip.onPointerDown);
  const store = useStore();
  const ms = CLEARS_MS * paceOf(store.getSnapshot().shell);
  const up = useAtWork(FIG.car(f.flatcar)) ? props.clears : 0;
  const flying = useFlying(card.uid);
  return (
    <Rests onRest={props.onRest}>
      <span {...tip} {...lifted.on} data-table="" data-moves={props.lift === null ? undefined : card.uid} data-clears={up > 0 ? "" : undefined} style={{ ...at(props.rect), ...lifted.style, zIndex: "var(--z-live)", ...(flying ? { visibility: "hidden" } : {}), ...(props.aloft ? { opacity: 0.35 } : {}), ...(up > 0 ? { transform: `translateY(${-up}px)` } : {}), ...(ms > 0 ? { transition: `transform ${ms}ms ease-out` } : {}) }}>
        <ChipFace card={card} flatcar={f.flatcar} zone={ZONE.car(f.flatcar)} rect={props.rect} marked={false} torn={props.torn} held={props.held} claimed={props.claimed} covered={props.covered} number={withCount(props.words, props.count)} />
        {props.marks}
      </span>
    </Rests>
  );
}

/**
 * A laid card's tooltip: what its car does there once the whistle has coupled every laid card (the
 * train's words read where it will stand: table.tsx `flatcarCards`), and how to take it back, or that it `stays`.
 * `waits`: it does nothing before the player's next turn (table.tsx `waitsForHerTurn`).
 * Regression (early slice, verifier r4 finding 1): Coupling Rod laid on flatcar 1 beside Brace on 2 said only where it
 * couples while its face said "Swap two carriages. Activate both."; at the whistle it swapped nothing and activated car 2
 * alone.
 */
function markedLine(does: string, kind: InputKind = "mouse", stays: StaysFor | null = null, waits = false): string {
  return `${does === "" ? "" : `${does}\n`}Coupled this turn. ${waits ? "It works from your next turn. " : ""}${stays === "foe" ? "It stays here now." : stays === "counted" ? "A card you played counted it, so it stays here." : stays === "full" ? "Your hand is full, so you can't take it back now." : kind === "touch" ? TAKE_BACK.touch : TAKE_BACK.mouse}`;
}

/**
 * What the carriage under a laid card says: the card's own words, whose small face alone takes it back. Regression (a
 * stranger's look, 2026-12-24): it stood there bare until the turn's end, and said nothing.
 */
const laidWords = (card: TrainCard, work: string): TipWords => ({ title: card.name, line: `${card.line === "" ? "" : `${card.line}\n`}Coupled this turn.${work}` });

/** A laid card comes down onto its flatcar, which gives under it (rail/scenery.ts "card"). */
const COMES_DOWN = "@keyframes lt-comes-down { from { transform: translateY(-34px) scale(2.1) rotate(-4deg); opacity: .8 } to { transform: none; opacity: 1 } }";

/** A card laid on its flatcar, to couple as the turn ends: its small face, which takes it back to the hand when pressed and moves it when dragged (laid.tsx). */
function MarkedChip(props: { readonly covered: number; readonly count: TrainCount | undefined; readonly f: FlatcarCards; readonly card: TrainCard & { readonly lift: ActionKey | null; readonly stays: StaysFor | null }; readonly rect: Rect; readonly work: string; readonly torn: boolean; readonly held: HeldBack | null; readonly claimed: boolean; readonly marks: ReactNode; readonly places: readonly LaidPlace[]; readonly aloft: boolean; readonly onRest: (on: boolean) => void }) {
  const { f, card } = props;
  const store = useStore();
  const lift = (e: Press): void => {
    if (card.lift !== null) liftLaid(e, { card: card.uid, flatcar: f.flatcar, rect: props.rect, places: props.places, blocked: () => store.getSnapshot().shell.replayKind === "other", act: (key) => void store.send({ kind: "act", key }) });
  };
  const ms = LAYS_MS * paceOf(store.getSnapshot().shell);
  // What a rider's own carriage does with the card may come before her next turn.
  const waits = f.whose === null && card.kind !== null && waitsForHerTurn(card.kind, card.upgraded ? 1 : 0);
  const words = withOwn({ title: card.name, line: `${markedLine(card.line, useInputKind(), card.stays, waits)}${props.work}` }, f.whose);
  const tip = useTip(words);
  return (
    <Rests onRest={props.onRest}>
      <span style={{ display: "contents" }} onPointerDown={lift}>
        <ActionButton actionKey={card.lift} tip={tip} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, border: "none", background: "transparent", zIndex: "var(--z-live)", touchAction: "none", ...(props.aloft ? { opacity: 0.35 } : {}) }}>
          {ms > 0 && <style>{COMES_DOWN}</style>}
          <span data-table="" style={{ display: "block", ...(ms > 0 ? { animation: `lt-comes-down ${ms}ms cubic-bezier(.6, 0, .9, .5)`, transformOrigin: "50% 100%" } : {}) }}>
            <ChipFace card={card} flatcar={f.flatcar} zone={ZONE.lay(f.flatcar)} rect={props.rect} marked torn={props.torn} says={liftSays(card.uid, card.lift)} held={props.held} claimed={props.claimed} covered={props.covered} number={withCount(words, props.count)} />
            {props.marks}
          </span>
        </ActionButton>
      </span>
    </Rests>
  );
}

/**
 * A junk card's load on its bare flatcar, while its car has no painted picture: the card's own picture as a crate on
 * the deck, framed in its paint, so a laid card never looks like a free flatcar. Regression (T7 r1 p1, looker-screen
 * 4): a Cinder coupled on drew a bare flatcar, only the chip over it saying otherwise. Gone once the art run paints
 * `char.car_<kind>.idle` (run/art-handoff.md, "Still to paint"). `leaps`: her train goes over the moon (rail/lamp.ts), and
 * the crate, which is the page's, would stay behind in the air.
 */
function CarLoad(props: { readonly flatcar: number; readonly card: TrainCard; readonly car: Rect; readonly leaps: boolean }) {
  const rect = crateRect(props.car);
  const { w, h } = rect;
  return (
    <span data-car-load={props.flatcar} aria-hidden="true" style={{ ...at(rect), ...(props.leaps ? { opacity: 0, transition: "opacity 140ms linear" } : {}), pointerEvents: "none", borderRadius: 3, overflow: "hidden", boxSizing: "border-box", border: `2px solid ${props.card.paint === null ? "var(--line)" : paintToken(props.card.paint)}` }}>
      <Art artKey={`card/${props.card.kind}`} w={w} h={h} fit="cover" alt="" />
    </span>
  );
}

/** Whether its car has no picture, so that its load is drawn on a bare one (`CarLoad`): a hired foe stands there itself (hired.ts). */
const isCrate = (card: TrainCard): boolean => card.kind !== null && card.kind !== HIRED && !hasOwnCar(card.kind);
/**
 * All that is drawn of a carriage with this card on it. Regression (a player's look, 2026-12-24): the crate of a boxcar
 * stands over its car's own box, and said nothing when it was pointed at; the wheels under it did.
 */
const drawnCar = (car: Rect, card: TrainCard): Rect => (isCrate(card) ? (round([car, crateRect(car)]) ?? car) : car);

/** The room over a small card where what its carriage does stands, in so many rows (ahead.tsx `CarriageWork`). */
const workOver = (chip: Rect, rows: number): Rect => ({ x: chip.x + chip.w / 2 - WORK_WIDE / 2, y: chip.y - 10 - rows * WORK_ROW, w: WORK_WIDE, h: 10 + rows * WORK_ROW });

/** Marks a car that sits out this pass, and is stopped by it (table.tsx `isDark`); the stage draws the car itself in the dark (scene.tsx `figuresOf`). */
function SitsOut(props: { readonly flatcar: number; readonly rect: Rect }) {
  return <span data-sits-out={props.flatcar} aria-hidden="true" style={{ ...at(props.rect), pointerEvents: "none" }} />;
}

/**
 * The mark on a foe the turn fells before it can act, stamped on the foe itself: who will be gone is seen before any number
 * is read. One that acts first has it behind its move (ahead.tsx `asItFalls`). No
 * tooltip stands on one where it can stand elsewhere. Regression (a player's run, 2026-12-23): the words of HIGHBALL and
 * WIDE OPEN lay over the third foe's while she decided on the pull.
 */
const FALLS_MARK = 62;
function FallsMark(props: { readonly uid: number; readonly rect: Rect }) {
  const s = Math.min(FALLS_MARK, props.rect.h * 0.5);
  return (
    <span data-falls={props.uid} {...{ [TIP_SPARE]: "falls" }} aria-hidden="true" style={{ position: "absolute", left: props.rect.x + props.rect.w / 2 - s / 2, top: props.rect.y + props.rect.h * 0.4 - s / 2, width: s, height: s, display: "grid", placeItems: "center", borderRadius: "50%", pointerEvents: "none", zIndex: "var(--z-live)", background: "var(--plate)", color: "var(--game-ring)", border: "3px solid var(--game-ring)" }}>
      <Glyph name="falls" size={s * 0.66} />
    </span>
  );
}

/**
 * The mark on a herd the turn spares: the cows that ride with her once the last of the others has fallen. Regression (a
 * player by hand, 28 December): it wore the skull of the felled, and "2 foes fall", where felling it costs her health.
 */
function SparedMark(props: { readonly uid: number; readonly cows: number; readonly rect: Rect }) {
  const { cows, rect } = props;
  const h = Math.min(FALLS_MARK, rect.h * 0.5) * 0.74;
  const says = `The last of the others falls this turn, and ${cows === 1 ? "1 cow rides" : `${cows} cows ride`} with you for the rest of the run.`;
  const tip = useTip({ title: "Spared", line: says }, { focusable: false });
  return (
    <span {...tip} data-spared={props.uid} role="img" aria-label={says} className="display" style={{ position: "absolute", left: rect.x + rect.w / 2, top: rect.y + rect.h * 0.4 - h / 2, transform: "translateX(-50%)", height: h, boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: h * 0.12, padding: `0 ${h * 0.28}px`, borderRadius: h / 2, zIndex: "var(--z-live)", background: "var(--game-ink-bone)", color: "var(--game-ink-plum)", border: "3px solid var(--game-ink-plum)", fontSize: h * 0.6, lineHeight: 1 }}>
      <Glyph name="cows" size={h * 0.66} />
      <span>{`+${cows}`}</span>
    </span>
  );
}

/** How tall that says it is, px. */
const BECOMES_H = 22;
/**
 * Under the mark of a foe that falls with another still to come: the carriage that one climbs aboard, and its health. Regression
 * (a look at the Devil, 2026-12-23): felled with one carriage coupled he came to stand on that one, and nothing had said so.
 * Under the skull of one of a pack: the next, which leaps into its place, and what the turn leaves that one.
 * `works`: that carriage activates under it all the same. `clear`: the foe's badge, which it steps right of where it would
 * lie under it, on a phone's low figure.
 */
function Becomes(props: { readonly comes: TurnAhead["arrives"][number]; readonly works: boolean; readonly rect: Rect; readonly clear: Rect | null }) {
  const { comes, rect, clear } = props;
  if (comes.inPlaceOf !== undefined) return <UnderFalls name={nameOf(comes.key)} says={`The next one leaps in here with ${comes.came} health${comes.sure && comes.hp < comes.came ? `, and has ${comes.hp} left after this turn` : ""}.`} first="behind" signs={[["health", comes.sure ? String(comes.hp) : "?"]]} rect={rect} clear={clear} mark={{ "data-next": comes.hp }} />;
  const says = isHouse(comes.key) ? `With ${comes.came} health. ${houseCalls(true)}` : `It climbs aboard ${comes.on === null ? "your train" : `carriage ${comes.on}, which ${props.works ? "still activates" : "then sits out"}`}, with ${comes.came} health. It makes its first move at the end of your next turn.`;
  return <UnderFalls name={nameOf(comes.key)} says={says} first="then" signs={[...(comes.on === null ? [] : [["board", String(comes.on)] as const]), ["health", String(comes.came)]]} rect={rect} clear={clear} mark={{ "data-becomes": comes.on ?? 0 }} />;
}

/** How many cows of a herd ride with her where it is spared (mechanics/types.ts `herd`). */
const sparedBy = (key: string): number => foeDataOf(game, key as EnemyId)?.herd?.spared ?? 0;
const nameOf = (key: string): string => String((game.content.enemies[key as never] as { readonly name: string } | undefined)?.name ?? key);

/**
 * On a foe that will fall by You're Hired: the carriage it takes on your train and what it will deal there each pass, "?"
 * where nobody can read its hit. With every carriage full it is a card for the hand.
 */
function HiredMark(props: { readonly hired: Hires; readonly name: string; readonly rect: Rect; readonly clear: Rect | null }) {
  const { flatcar, blow } = props.hired;
  const deals = `it deals ${blow === null ? "the damage it was about to deal" : `${blow} damage`} each time it activates`;
  const says = flatcar === null ? `It joins your train. Every carriage is full, so it goes to your hand; coupled, ${deals}.` : `It joins your train on carriage ${flatcar}, where ${deals}.`;
  return <UnderFalls name={props.name} says={says} first="hire" signs={[flatcar === null ? ["hand", ""] : ["board", String(flatcar)], ["hit", blow === null ? "?" : String(blow)]]} rect={props.rect} clear={props.clear} mark={{ "data-hired": flatcar ?? 0 }} />;
}

/** A small plate under the mark of a foe that falls: a sign for what comes of it, and its numbers. `clear` as `Becomes` says. */
function UnderFalls(props: { readonly name: string; readonly says: string; readonly first: GlyphName; readonly signs: readonly (readonly [GlyphName, string])[]; readonly rect: Rect; readonly clear: Rect | null; readonly mark: Readonly<Record<`data-${string}`, number>> }) {
  const { says, rect, clear } = props;
  const [x, y] = [rect.x + rect.w / 2, rect.y + rect.h * 0.4 + Math.min(FALLS_MARK, rect.h * 0.5) / 2 + 4];
  const from = clear !== null && clear.y < y + BECOMES_H && clear.y + clear.h > y ? clear.x + clear.w + 5 - x : null;
  const tip = useTip({ title: props.name, line: says }, { focusable: false });
  return (
    <span {...tip} {...props.mark} role="img" aria-label={says} style={{ position: "absolute", left: x, top: y, transform: from === null ? "translateX(-50%)" : `translateX(max(-50%, ${from}px))`, display: "inline-flex", alignItems: "center", gap: 6, fontSize: asText(14), lineHeight: `${BECOMES_H}px`, padding: "0 8px", borderRadius: 4, background: "var(--plate)", color: "var(--on-plate)", whiteSpace: "nowrap", zIndex: "calc(var(--z-flight) + 1)" }}>
      <Glyph name={props.first} size={15} />
      {props.signs.map(([glyph, n]) => (
        <span key={glyph} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <Glyph name={glyph} size={15} />
          {n}
        </span>
      ))}
    </span>
  );
}

/**
 * The Drag's words: what it does and what clears it, as the train's own step keeps it (run.ts, foes.ts): it counts the
 * cars coupled now, from the back. Regression (T7 r1 p1, first-timer 7): it said "your rearmost cars", and with one card
 * on flatcar 1 Drag 2 stopped that car, behind the tender, which read as a fault.
 */
const DRAG_LINE = "That many of your coupled carriages, counted from the back, sit out until a Highball clears it.";

/** What a count comes to by the player's next choice, after the count: "▸ 4". */
function Then(props: { readonly of: string; readonly text: string }) {
  return (
    <span data-after-of={props.of} data-after={props.text} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      <svg width={7} height={10} viewBox="0 0 9 13" aria-hidden="true" style={{ opacity: 0.8 }}>
        <path d="M1 1L8 6.5L1 12Z" style={{ fill: "currentColor" }} />
      </svg>
      {props.text}
    </span>
  );
}

/** A count the train keeps on its vehicle: the engine's Heat, the caboose's Drag. */
function TrainCount(props: { readonly glyph: string; readonly n: number; readonly valueOf: string; readonly rect: Rect; readonly title: string; readonly line: string; readonly ink: string; readonly after?: string | null; readonly style?: CSSProperties }) {
  const then = props.after ?? null;
  const tip = useTip({ title: `${props.title} ${props.n}`, line: then === null ? props.line : `${props.line}\nAfter this turn: ${then === "?" ? "it depends on what you draw." : `${then}.`}` }, { focusable: false });
  const wide = then === null ? 0 : 10 + 9 * then.length;
  return (
    <span {...tip} data-table="" role="img" aria-label={`${props.title} ${props.n}`} className="plate display" style={{ ...props.style, ...at({ ...props.rect, x: props.rect.x - wide / 2, w: props.rect.w + wide }), display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4, borderRadius: 13, fontSize: "var(--fs-md)", zIndex: "var(--z-live)" }}>
      <Glyph name={props.glyph} size={18} style={{ color: props.ink }} />
      <span data-value-of={props.valueOf}>{props.n}</span>
      {then !== null && <Then of={props.valueOf} text={then} />}
      <span style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)" }}>
        <NameUnder of={props.glyph} name={props.title} />
      </span>
    </span>
  );
}

// ---- the ends of the turn ------------------------------------------------------------------------------------------

/**
 * What each notch of the lever shows and does now, off the fight the plates' numbers are read off: its key while it can be
 * pulled, its price by the rules, why it can't be, what the boiler burns Daisy for there, what the pull gives in all, who
 * of the `foes` falls by it and how many carriages it sets alight. `then`: the lever those are read off
 * (ahead.tsx `leverWith`), with a card held or without. `shuts`: the notches the card pointed at would shut.
 */
function notchesOf(fight: FightObs | null, then: LeverThen | null, foes: readonly { readonly uid: number; readonly kind: string }[], ends: ReturnType<typeof endsOf>, live: boolean, shuts: readonly Notch[], named: (card: number) => string): Readonly<Record<Notch, NotchFace>> {
  const burns = (n: Notch): number => (n === "end" ? then?.end : fight?.[n] == null ? null : then?.pulls[n]?.would)?.daisy.boiler ?? 0;
  const makes = fight?.makes ?? { passes: 1, alight: 2, turns: 1 };
  // Where damage is asked about this turn (a bet on it, a moon that is dark), it is counted no further than the foe's move.
  const till = fight?.train.bets.some((b) => b.on === "damage") === true || Object.values(fight?.foes ?? {}).some((f) => f?.moon?.now === 0) ? "foes" : "next";
  const pull = (n: "highball" | "wide", name: string, does: string, hotkey: string): NotchFace => {
    const p = { ...(fight?.pulls[n] ?? { energy: 0, cinders: 0, why: null }), ...then?.pulls[n] };
    const would = then?.pulls[n]?.would ?? null;
    // A pull that can't be made whatever is paid has no number. Regression (a look, 2026-12-24; played, 2026-12-25): WIDE OPEN
    // said 0 damage on a full train, where a fitting says "You can't go Wide open." and where all of it was alight already.
    const gives = then?.end == null || then.pulls[n]?.barred === true ? [] : givesInAll(would, till);
    const fells = fellsOf(would, foes);
    const inAll = gives.length === 0 ? "" : `${givesLine(gives)}${fellsLine(fells, would?.won)}`.trim();
    return { key: live ? ends[n] : null, energy: p.energy, cinders: p.cinders, why: p.why, shuts: shuts.includes(n), burns: burns(n), gives, fells, lights: would?.lit ?? 0, title: `${name}: ${p.energy === 0 ? "no" : p.energy} energy`, line: p.why === ALIGHT_ALREADY ? "" : `${inAll === "" ? "" : `${inAll}\n`}${does}${p.cinders === 0 ? "" : throwsLine(p.cinders)}${burnsLine(burns(n))}`, hotkey };
  };
  const fells = fellsOf(then?.end ?? null, foes), first = firstOf(then?.pulls.highball?.would ?? null, foes);
  const burning = then?.end?.fire?.gone.filter((g) => g.at === "this").length ?? 0, standing = fight?.train.flatcars.filter((f) => f.card !== null || f.laid !== null).length ?? 0;
  // A player by hand, 28 December: END TURN was to fell the Devil with 1250 health, and nothing said by what.
  const endAll = `${then?.end == null ? "" : givesLine(givesInAll(then.end, "next"))}${fellsLine(fells, then?.end?.won)}`.trim();
  return {
    end: { key: live ? ends.endTurn : null, energy: 0, cinders: 0, why: null, shuts: false, burns: burns("end"), gives: [], fells, lights: 0, title: "End turn", line: `${endAll === "" ? "" : `${endAll}\n`}${endTurnLine(burning, standing)}${joinsLine((then?.end?.joins ?? []).map((j) => ({ name: named(j.card), flatcar: j.flatcar })))}${burnsLine(burns("end"))}`, hotkey: "E" },
    highball: pull("highball", "Highball", highballLine(makes.passes, fight?.train.drag ?? 0, first, foes.length > first.length), "H"),
    wide: pull("wide", "Wide open", `${firstLine(firstOf(then?.pulls.wide?.would ?? null, foes))}${wideLine(makes)}`, "O"),
  };
}

/** The toggle of the turn's working (ahead.tsx): what each carriage does, and how each hit on Daisy comes down. */
function Details(props: { readonly on: boolean; readonly onToggle: () => void; readonly style?: CSSProperties }) {
  const tip = useTip({ title: props.on ? "Hide the details" : "Show the details", line: "What each carriage does if it activates now, and in outline what it does as your next turn starts.\nWhat your Block and your carriages take of each hit." });
  return (
    <button type="button" {...tip} data-table="" data-control={CONTROL.details} aria-pressed={props.on} onClick={props.onToggle} style={{ minHeight: 34, padding: "2px 12px", fontSize: "var(--fs-md)", ...(props.on ? { boxShadow: "0 0 0 3px var(--game-ring)" } : {}), ...props.style }}>
      DETAILS
    </button>
  );
}

/**
 * Whether the page shows the turn the engine's legal actions are for: the replay has folded in the newest turn. A
 * control of the next turn waits for it. Regression (T7 r1 p1, looker-screen 10): after END TURN at 0 energy the next
 * turn's HIGHBALL (cost 2) stood beside a gauge that still read 0, while the foes' turn played.
 */
function onNewestTurn(m: Pick<Props["model"], "obs" | "view">): boolean {
  const newest = encounterOf(m.obs);
  const shown = m.view?.inner.encounter ?? null;
  return newest !== null && shown !== null && newest.turn === shown.turn;
}

/** A covered ticket read out of its row: its top stays under every plate on the ground and the chips that hang by it. */
const READ = { w: 236, h: 234 } as const;

/** Whether nothing is asked of the player now: a fight opening, a turn she has ended, the foes' answer. A card that wins the fight leaves its hand as it was. */
export function atRest(m: Pick<Props["model"], "obs" | "view" | "ending">): boolean {
  const newest = encounterOf(m.obs);
  return m.ending !== undefined || (m.view?.inner.encounter ?? null) === null || (newest !== null && !onNewestTurn(m));
}

/** What a press lands on that is not the open page: something to press, or a page that lies over it. */
const PRESSED = "button, a, [role=button], [data-action-key], [data-card-uid], [data-control], [data-tip-open], [data-region=wiki], [data-region=guide], [data-region=boards]";

/**
 * A click on the open page while the last of them falls hurries the fall on, as Space does. Regression (a film,
 * 2026-12-23): it did so in a fight END TURN won, and nothing in one a card won, whose replay is the player's own and
 * waits for the next thing she does; there is nothing more to do in it.
 */
function hurriesFall(m: Pick<Props["model"], "view" | "shell">, on: { closest(what: string): unknown } | null): boolean {
  const fight = m.view?.inner.encounter ?? null;
  return m.shell.busy && fight !== null && fight.enemies.every((e) => e.hp <= 0) && on?.closest(PRESSED) == null;
}

/** DONE, in the lever's place while the engine lets the player stop a choice. */
function Done(props: { readonly actionKey: ActionKey }) {
  const tip = useTip({ title: "Done", line: "Stop choosing and go on." });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} moveOn="done" control={CONTROL.done} style={{ minWidth: 120, minHeight: 64, fontSize: "var(--fs-xl)" }}>
      DONE
    </ActionButton>
  );
}

// ---- the page ------------------------------------------------------------------------------------------------------

export function Fight(props: Props) {
  const { model: m, send, box } = props;
  const store = useStore();
  const kind = useInputKind();
  const tx = useTextPx();
  const plateText = usePlateText();
  // The card of the hand read or picked up now. The hand says which card it reads once it is drawn; until then it is the card picked up.
  const handShows = useHandNow((n) => (n === null ? undefined : n.by === "drag" ? null : n.uid));
  // Regression (a player's look, 2026-12-24): a card put back with Escape kept its notch dim for as long as nothing else was pressed.
  const putBack = useHandNow((n) => n?.back === true);
  // The card held and the action it would make where it is now, a laid card held (laid.tsx), and what else the pointer rests on: the turn the page
  // shows follows them (ahead.tsx `shownAhead`).
  const dragged = useHandNow((n) => (n?.by === "drag" ? n.uid : null));
  const handKey = useHandNow((n) => n?.key ?? null);
  const laidHeld = useLaidHeld();
  const [rest, setRest] = useState<Rest | null>(null);
  const pointer = useRef<Point | null>(null);
  usePointerMoves((p) => void (pointer.current = p));
  const [reads, setReads] = useState<Notch | null>(null);
  /** Where the arrow of an aimed card is drawn, and the mark round a phone's ground: over whoever stands there, under every plate, number and sign, and behind the hand. */
  const [arrowIn, setArrowIn] = useState<HTMLElement | null>(null);
  /** How far the middle of the hand's card pressed last stood from the mouse. */
  const pressedOff = useRef<Point | null>(null);
  const sayingAt = useRef<{ readonly text: string; readonly at: Rect & { readonly px?: number; readonly lines?: readonly Said[] } } | null>(null);
  const present = useContext(PresenceContext);
  const taught = useTaught();
  /** The fight whose name board has gone by (board.tsx), by its day. */
  const [named, setNamed] = useState<number | null>(null);
  const hurry = useHurry(taught, m.shell.busy);
  const [knocks, setKnocks] = useState(0);
  /** The turns the sight's line has stood in. */
  const stood = useRef<readonly number[]>([]);
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = layoutOfModel(m, box, aspectOf);
  const beside = layoutInputOf(m)?.beside;
  const held = presentedHand(m);
  // The train's own parts wait, as a figure's plate does, until the train stands in its place (a fight opens with the
  // camera drawing back to it: rail/scenery.ts).
  const trainIn = arrivedStyle(useArrived(FIG.engine));
  // The sight's line is told if it still stood as its turn was ended; taken away before by a play, it comes again.
  const turnNow = m.view?.inner.encounter?.turn ?? null;
  const handSeats = useSeats<HeldCard>();
  useEffect(() => {
    if (turnNow !== null && stood.current.some((turn) => turn < turnNow)) taught.tell("sight");
    stood.current = stood.current.filter((turn) => turn === turnNow);
  }, [turnNow]);
  useEffect(() => () => void (stood.current.length > 0 && taught.tell("sight")), []);
  // How a card is played and laid stands on every card of the hand through the first turns fought on this device.
  const playsKnown = taught.told.includes("plays");
  useEffect(() => {
    if (!playsKnown && turnNow !== null && turnNow > PLAYS_BY) taught.tell("plays");
  }, [turnNow]);
  useTutorialEnds(m, send);
  useEffect(() => (o === null ? undefined : fightFirst(o)), []);
  // On the way down to what is clicked: the click that plays the last card finds them standing.
  useEffect(() => {
    const on = (e: MouseEvent): void => void (e.detail > 0 && !store.interceptsInput() && hurriesFall(store.getSnapshot().model as Props["model"], e.target instanceof Element ? e.target : null) && store.skip());
    addEventListener("click", on, true);
    return () => removeEventListener("click", on, true);
  }, []);
  const { near } = m;
  useLayoutEffect(() => {
    if (near === true) send({ kind: "local", msg: { t: "near" } });
  }, [near]);
  // Of the places what is picked up can go to, the ones that matter more than another are marked another way.
  const worth = usePlacesWorth(onNewestTurn(m) ? (aheadObs(m)?.fight ?? null) : null, laidHeld?.card ?? dragged ?? m.aim, m.legal);
  if (o === null || enc === null || l === null || held === null) return null;
  const phone = isPhoneLayout(l) ? l : null;
  const rowOf = (plate: Rect): Rect => plateRow(plate, phone === null ? PLATE.row : PLATE_ROW);
  const v = m.view?.inner.encounter ?? null;
  const run = o.inner.run;
  const alone = o.start !== undefined;
  const discarded = pileSays(enc.discard.map((c) => ({ card: String(c.card), name: c.name })));
  const fight = o.fight;
  const aim = m.aim;
  const heldUid = dragged ?? aim;
  const aimPlays = aim === null ? [] : playsOf(m.legal, aim);
  const ends = endsOf(m.legal);
  const hp = m.view?.inner.hp ?? run.hp;
  // A choice from the hand the engine waits on (a card to put on top, to exhaust): the hand's cards answer it.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  // On a phone a card's sheet stands over the bar from the money on (PhoneParts); the day's item, under it, is not drawn,
  // so no sliver of its flag shows at the sheet's edge.
  const sheetUp = phone !== null && ((choice === null && held.hand.some((h) => h.uid === (handShows === undefined ? aim : handShows))) || m.details === true);
  const done = m.legal.find((x) => x.action.t === "inner" && x.action.action.t === "doneChoosing")?.key ?? null;
  const cars = flatcarCards(m);
  const foes = new Map(foesOf(enc, m.brief).map((e) => [e.uid as unknown as number, e]));
  const energy = v === null || v.turn === 0 || fight === null ? null : v.energy;
  /** Who a card's plays aim at, by name: its one foe; "a foe" for several; null for a card with no foe to aim at. */
  const targetName = (plays: readonly { readonly target: number | null }[]): string | null => {
    const ts = [...new Set(plays.flatMap((p) => (p.target === null ? [] : [p.target])))];
    return ts.length === 0 ? null : ts.length === 1 ? (foes.get(ts[0]!)?.name ?? "the foe") : "a foe";
  };
  const foeNames = placedNames(foes, l);
  const laidPlaces = l.cars.map(({ flatcar }): LaidPlace => {
    const free = cars[flatcar - 1]?.coupled == null && cars[flatcar - 1]?.marked == null;
    return { flatcar, rect: carDrop(l, flatcar, free), free };
  });
  const coupledNow = cars.filter((f) => f.coupled !== null).length;
  const heldLay = heldUid === null ? undefined : laysOf(m.legal, heldUid).find((x) => x.key === handKey);
  const heldAt = heldLay?.flatcar ?? null;
  const heldPlay = heldUid === null ? null : (playsOf(m.legal, heldUid).find((x) => x.key === handKey)?.key ?? null);
  // The foes a press sets the train's sight on, while no card is held.
  const aims = heldUid === null && choice === null && onNewestTurn(m) ? aimsOf(m.legal) : new Map<number, ActionKey>();
  // The coupled carriages that can be moved now, and the act a release of the one in the air makes.
  const moves = choice === null && onNewestTurn(m) ? movesOf(m.legal) : new Map<number, ReadonlyMap<number, ActionKey>>();
  /** Whether this carriage can be moved now, and what it does as it is; null for one that can't. */
  const movesNow = (card: number): Moves | null => (!moves.has(card) ? null : fight?.train.flatcars.find((x) => x.card?.uid === card)?.movedActivates === true ? "activates" : "stands");
  const movedTo = laidHeld?.coupled === true ? (moves.get(laidHeld.card) ?? new Map<number, ActionKey>()) : null;
  const moveKey = movedTo !== null && laidHeld!.to.to === "carriage" ? (movedTo.get(laidHeld!.to.flatcar) ?? null) : null;
  /** The place it would change to. */
  const moveTo = moveKey === null ? null : (laidHeld!.to as { readonly flatcar: number }).flatcar;
  const heldOver: HeldOver | null = moveKey !== null ? { play: moveKey } : movedTo !== null ? null : laidHeld !== null ? laidOver(laidHeld.card, laidHeld.to) : heldLay !== undefined ? { lay: { card: heldUid!, flatcar: heldLay.flatcar } } : heldPlay === null ? null : { play: heldPlay };
  // A sight moved is the turn as it stands: the foe rested on is one like another again.
  const rests: Rest | null = rest?.on === "foe" && rest.sight === true && !aims.has(rest.uid) ? { on: "foe", uid: rest.uid } : rest;
  const turn = shownAhead(m, rests, heldOver);
  /** Who goes under her train with copies of it, and what each copy adds to its hit this turn; null on a turn they don't hit. */
  const caster = casterOf(l, (uid) => String(foes.get(uid)?.enemy));
  const copiesGive = turn?.acts.find((a) => a.foe === caster?.uid && Object.keys(a.gives).length > 0)?.gives ?? null;
  /** What the card held does at once, where it is held over a foe or the ground. */
  const now = (heldPlay ?? moveKey) !== null && turn !== null && "now" in turn ? (turn as PlayAhead).now : null;
  const newest = onNewestTurn(m);
  /** What letting go of the card pointed at, held or raised by a finger would do: over its place that one thing, else what it does played, and laid. */
  const pointed = dragged ?? (putBack ? null : handShows) ?? aim;
  // One a finger's tap has picked up is held by nobody, and the next tap may be the lever's: that pulls what can be paid as the
  // turn stands, and lays the card back. So the lever stands as it is. Regression (a player's look by finger, 2026-12-25): with a
  // Headbutt picked up WIDE OPEN stood dark, as if it could not be paid, and a tap on it ended the turn.
  const tapped = kind === "touch" && dragged === null && aim !== null && pointed === aim;
  const lets = !newest || choice !== null || tapped ? [] : handKey !== null ? [handKey] : pointed === null ? [] : [playsOf(m.legal, pointed)[0], laysOf(m.legal, pointed)[0]].flatMap((x) => x?.key ?? []);
  const ahead = aheadObs(m)?.fight ?? null;
  // A foe the card held fells itself falls by no notch.
  const facing = enc.enemies.map((e) => ({ uid: e.uid as unknown as number, kind: String(e.enemy) })).filter(({ uid }) => { const by = now?.foes[String(uid)]; return by === undefined || !by.sure || by.n > 0; });
  const notches = notchesOf(ahead, ahead === null ? null : leverWith(ahead, newest ? heldOver : null), facing, ends, newest, ahead === null ? [] : shutBy(ahead, lets), (card) => ((c) => (c === undefined ? "a card" : cardLabel(c)))(o.inner.run.deck.find((c) => (c.uid as unknown as number) === card)));
  const waiting = atRest(m);
  const heldCard = held.hand.find((h) => h.uid === heldUid);
  // Regression (looked at, 2026-12-23): a card of cost 0 held over a carriage left the gauge as it was, and took 1 as it was laid.
  const asks = handKey === null || heldCard === undefined ? null : heldLay === undefined ? heldCard.cost : Number(layPrice(heldCard.text) ?? heldCard.cost);
  /** The foe a card is held over. */
  const over = heldUid === null || heldPlay === null ? null : (playsOf(m.legal, heldUid).find((x) => x.key === heldPlay)?.target ?? null);
  /**
   * What the card held is about where it is: coupled on the carriage it is over, a carriage moved there, or played. In the
   * air it has marks only where letting go does something: one that is up by a press has those of its Play line until a place
   * is chosen. Regression (a stranger's look, 2026-12-24): over a full carriage the rings of the play stood
   * on, and let go there the card came home.
   */
  const about: Marks = !newest || choice !== null ? NO_MARKS
    : movedTo !== null ? (moveKey === null ? NO_MARKS : marksWith(ahead, { card: laidHeld!.card, on: moveTo, foe: null }))
    : laidHeld !== null ? (laidHeld.to.to === "carriage" ? marksWith(ahead, { card: laidHeld.card, on: laidHeld.to.flatcar, foe: null }) : NO_MARKS)
    : heldUid === null ? NO_MARKS
    : heldAt !== null ? marksWith(ahead, { card: heldUid, on: heldAt, foe: null })
    : dragged !== null && heldPlay === null ? NO_MARKS
    : playsOf(m.legal, heldUid).length > 0 ? marksWith(ahead, { card: heldUid, on: null, foe: over }) : NO_MARKS;
  /** The Play lines carriages do before the next turn, or would if a foe destroys them, with what is held let go where it is. */
  const playLines = !newest || choice !== null || m.shell.busy ? [] : linesWith(ahead, heldOver);
  /** The foes that will fall and join her train: with the card held that hires them, or as the turn is shown. */
  const hires = [...about.hires, ...(turn?.hires ?? [])];
  /** How her next turn starts: with the card held that changes it, or as the turn is shown. */
  const starts = about.next ?? (m.shell.busy ? null : (turn?.starts ?? null));
  /** The next turns' moves of the foes that do again what they do: with the card held that asks it of them, or as it was asked. */
  const nextMoves = about.again.length > 0 ? movesWith(ahead, playsOf(m.legal, heldUid!)[0]!.key) : movesWith(fight, null);
  /** What the energy would be with what is held let go where it is, over a place that takes it: a laid card gives back what it took. */
  const back = laidHeld?.to.to === "hand" ? (cars.find((f) => f.marked?.uid === laidHeld.card)?.marked?.paid ?? 0) : 0;
  // Regression (played on a phone, 2026-12-27): with a Dining Car held that costs 1 and gave 2, the gauge said 3 to 2, and had 4 as it was played.
  const paid = energy === null ? null : ((handKey === null ? null : energyWith(ahead, handKey)) ?? energy - (asks ?? 0) + back);
  const left = paid === energy && (asks ?? 0) - back === 0 ? null : paid;
  const nameOfFoe = (uid: number): string => foeNames.get(uid) ?? (turn?.arrives.some((x) => x.foe === uid) === true ? (game.content.enemies[turn.arrives.find((x) => x.foe === uid)!.key as never] as { readonly name: string } | undefined)?.name ?? "a foe" : "a foe");
  const resting = (r: Rest) => (on: boolean) => setRest((was) => (on ? r : was !== null && JSON.stringify(was) === JSON.stringify(r) ? null : was));
  const details = m.details === true;
  const still = levelOf(m.shell.settings.motion) === "off";
  const comes = turn !== null && details ? comesOf(turn, nameOfFoe) : [];
  /** A carriage Drag holds now, or will hold from next turn's pass; null for one it does not. */
  const heldBy = (f: FlatcarCards): HeldBack | null => {
    const sits = f.coupled?.sits;
    if (sits === "drag" || sits === "rest") return { by: sits, when: "now" };
    if (turn === null || (f.coupled === null && f.marked === null)) return null;
    return turn.rests.includes(f.flatcar) ? { by: "rest", when: "then" } : turn.sitsOut.includes(f.flatcar) ? { by: "drag", when: "then" } : null;
  };
  // Who stands on which car, and the cars the last step took off.
  const boarders = new Map(l.foes.flatMap((f) => (f.place.at === "aboard" ? [[f.place.flatcar, foes.get(f.uid)?.name ?? "A foe"] as const] : [])));
  const lostNow = new Map((m.lost ?? []).map((x) => [x.flatcar, x]));
  const cardName = (uid: number | null): string => {
    const c = o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid);
    return c === undefined ? "Its card" : cardLabel(c);
  };
  /** A card's words, as the deck it is in has them. */
  const faceByUid = (uid: number): CardFaceView | undefined => o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid) ?? madeFace(m.made?.[String(uid)]);
  /** What a carriage the last step took off says of it; null for any other. */
  const lostSays = (flatcar: number): TipWords | null => {
    const lost = lostNow.get(flatcar);
    if (lost === undefined) return null;
    const card = cardName(lost.card);
    return lostLine(lost, card, hook.includes(card));
  };
  // The cards on a hook, by name (the train's view), and one's kind for its picture.
  const hook = fight?.train.hook ?? [];
  const kindNamed = (name: string): string | null => (o.inner.run.deck.find((c) => cardLabel(c) === name)?.card as string | undefined) ?? null;
  // The foe who hits harder for each carriage held, while he stands.
  const holds = [...foes.values()].flatMap((x) => holdsFor(String(x.enemy)) ?? []).find((h) => [...foes.values()].some((x) => String(x.enemy) === h.kind)) ?? null;
  const bareOf = (e: EnemyView, place: FoePlace) => {
    const uid = e.uid as unknown as number;
    const now = fight?.struck?.[String(uid)];
    const p = placed(carsNumbered(enemyPlate(now === undefined ? e : { ...e, intent: now }, v, enc.intentsHidden || e.intentHidden === true, hook, turn, holds, fight?.train.bets, fight?.coming[String(uid)], fight?.foes[String(e.enemy)]), { ...fight, blocker: takenBy(turn, uid) }), place);
    const why = fight?.unreached[String(uid)];
    return { ...p, tip: `${p.tip ?? ""}${why === undefined ? "" : `\n${why}`}` };
  };
  // With what is held let go where it is, as the turn is read (`heldOver`): a blow stands at the place its carriage then has.
  const now0 = standsOn(cars), heldTo = laidHeld?.to.to === "carriage" ? laidHeld.to.flatcar : heldAt, heldOn = laidHeld?.card ?? heldUid;
  const standing = new Map(moveTo === null ? now0 : [...now0].map(([card, flatcar]) => [card, flatcar === moveTo ? now0.get(laidHeld!.card)! : flatcar]));
  if (heldOn !== null && heldTo !== null && (movedTo === null || moveTo !== null)) standing.set(heldOn, heldTo);
  // A blow that has taken its carriage does not go back over the foe while the turn plays on.
  const aboard = new Set([...standing.keys(), ...(m.shell.busy ? (m.lost ?? []).flatMap((x) => x.card ?? []) : [])]);
  /** What the foes do to the carriages, and the cards of those destroyed for it. */
  const struckAt = struckOf(turn, standing, (uid, again) => {
    const e = foes.get(uid), at = l.foes.find((f) => f.uid === uid);
    return e === undefined || at === undefined ? null : ((again !== null ? intentOf(again, false) : bareOf(e, at.place).intent)?.chips ?? []);
  });
  /** Where those stand at the carriages' feet, for a phone's words to keep clear of. */
  const struckOn = l.cars.flatMap((c, i): readonly Rect[] => {
    const n = struckAt.filter((x) => x.flatcar === i + 1).length;
    return n === 0 ? [] : [chipsAt({ x: c.box.x + c.box.w / 2, y: c.box.y + c.box.h }, n, PHONE.tap)];
  });
  // Regression (a stranger's look, 2026-12-24): one her own card laid beside it destroys as the turn ends stood whole.
  const loses = new Set(turn === null ? [] : [...turn.loses, ...turn.acts.flatMap((a) => a.loses)]);
  const plateOf = (e: EnemyView, place: FoePlace) => {
    const p = bareOf(e, place), uid = e.uid as unknown as number;
    if (p.intent === null) return p;
    // A move hidden in the smoke stands in the row as any other of one that falls: struck out where it won't come, the skull behind it where it will.
    if (p.intent.unread) return (turn?.foes[String(uid)]?.falls ?? null) === null ? p : { ...p, intent: { unread: false, chips: asItFalls([{ glyph: UNREAD_GLYPH, n: null, times: 1, tip: UNREAD_TIP.line }], turn, uid) } };
    return { ...p, intent: { ...p.intent, chips: asItFalls(movedOff(p.intent.chips, turn, uid, aboard), turn, uid) } };
  };
  const chipsOf = (e: EnemyView, place: FoePlace) => plateOf(e, place).intent?.chips ?? [];
  /** The plates a foe's moves stand clear of. */
  const otherPlates = (f: FoeSpot): readonly Rect[] => [l.hero.plate, ...l.foes.flatMap((x) => (x.uid === f.uid ? [] : [x.plate]))];
  /** How much larger that is drawn for the player's words; one joined plate has the room of its own size alone. */
  const byOf = (f: FoeSpot): number => {
    const e = foes.get(f.uid);
    if (e === undefined || f.intent.w !== undefined) return 1;
    const chips = chipsOf(e, f.place);
    if (phone !== null) return chipsBy(chips, PHONE_INTENT.w + PLATE_GAP, true, tx);
    // Over the rail the layout keeps clear of its room alone: the carriages' small cards stand by it.
    const room = f.intent.y - INTENT.h * CHIPS_MOST < l.rail ? 0 : chipsRoom(f.intent, l.foes.flatMap((x) => (x.uid === f.uid || !foes.has(x.uid) ? [] : [{ x: x.intent.x, y: x.intent.y, w: rowWide(chipsOf(foes.get(x.uid)!, x.place), 1, false) }])), otherPlates(f), l.stage.w);
    return chipsBy(chips, Math.max(INTENT.w, room), false, tx);
  };
  /** What a foe's card says, wherever on the foe the pointer rests: its health and what the turn leaves it, and its moves to come. */
  const foeSays = (e: EnemyView, place: FoePlace): TipWords => ({ title: e.name, line: [plateOf(e, place).tip ?? "", behindLine(e.uid as unknown as number, enc.enemies.filter((x) => x.hp > 0).map((x) => ({ uid: x.uid as unknown as number, name: x.name, kind: x.enemy }))) ?? ""].filter((x) => x !== "").join("\n"), extra: comingExtra(e, fight?.coming[String(e.uid)], run.difficulty === "hard") });
  /** Where what a foe means to do stands: over its point, whole inside the window, and clear of every other plate. */
  const pointOf = (f: FoeSpot): FoeSpot["intent"] => {
    const e = foes.get(f.uid);
    if (e === undefined || f.intent.w !== undefined) return f.intent;
    const [chips, plates] = [chipsOf(e, f.place), otherPlates(f)];
    return phone === null ? meantAt(f.intent, chips, plates, l.stage.w, byOf(f)) : meantOnPhone(f.intent, Math.max(1, chips.length), plates, l.stage.w, chips.length === 0 ? 0 : widerBy(chips, byOf(f), true));
  };
  /** Where that is drawn, by foe. */
  const meant = new Map(
    l.foes.flatMap((f) => {
      const e = foes.get(f.uid);
      if (e === undefined) return [];
      const chips = plateOf(e, f.place).intent?.chips;
      return [[f.uid, f.intent.w === undefined ? grownChips(chipsAt(pointOf(f), chips?.length ?? 1, phone === null ? CHIP_W : PHONE.tap), chips ?? [], byOf(f), phone !== null) : chipsAt(f.intent, 1, f.intent.w)] as const];
    }),
  );
  const plateU = phone === null ? 1 : PHONE.u;
  const heroU = platesU([{ ...rowOf(l.hero.plate), max: run.maxHp }], plateU, tx, plateText);
  const foesU = platesU(l.foes.flatMap((f) => (foes.has(f.uid) ? [{ ...rowOf(f.plate), max: foes.get(f.uid)!.maxHp }] : [])), plateU, tx, plateText);
  /** Why the card held would do nothing played now; null where it does something, or can't be played. */
  const heldIdle = heldUid === null || playsOf(m.legal, heldUid).length === 0 ? null : idleOf(ahead, heldUid);
  const canCouple = new Set<number>();
  const row = phone === null ? l.hand : phone.phone.tabs;
  const playsNow = playsIn(ahead);
  const seats = handSeats.at(`${o.inner.run.day} ${enc.case.id} ${turnNow}`, held.hand, row, phone === null ? null : (h) => ({ name: cardLabel(h), sign: firstWide(givesOf(h.text, playsNow.get(h.uid))[0], TAB_SIGN.least) }));
  const cards = seats.cards.map((h): HandCard => {
    const plays = choice === null ? playsOf(m.legal, h.uid) : [];
    const lays = choice === null ? laysOf(m.legal, h.uid) : [];
    const answer = m.legal.find((x) => x.action.t === "inner" && x.action.action.t === "chooseCard" && x.action.action.card === (h.uid as never))?.key ?? null;
    const ways = choice === null ? waysOf(m.legal, h.uid) : [];
    const idle = plays.length === 0 ? null : idleOf(ahead, h.uid);
    const line = phone !== null ? heldTabLine(h.text, ways.length > 0, kind, [...(h.health === undefined ? [] : [owesLine(h.health)]), ...(idle === null ? [] : [idle])].join(" "), playsKnown) : handLine({ plays: plays.length, target: targetName(plays), lays: lays.length, over: lays.filter((x) => x.over === true).length, highball: playsHighball(String(h.card), h.tier), cinders: handCinders(String(h.card), h.tier, coupledNow, fight?.fewerCinders ?? 0), coupled: coupledNow, aimed: aim === h.uid, dead: deadCar(String(h.card)), touch: kind === "touch", idle, known: playsKnown, ...(h.health === undefined ? {} : { health: h.health }) });
    const billed = o.billed?.includes(h.uid) === true;
    const words = { title: cardLabel(h), line: billed && phone === null ? `${line} ${BILL_IS_ON}. ${BILL_WORDS.line}` : line };
    const face = { uid: h.uid, face: faceNow(h, billed), ways, aims: needsFoe(String(h.card), h.tier) };
    if (choice === null) {
      const waits = ways.length === 0 && !onNewestTurn(m) && h.cost !== null && h.cost <= (energy ?? 0);
      if (lays.length > 0 || (waits && Number(layPrice(h.text) ?? 0) <= (energy ?? 0))) canCouple.add(h.uid);
      return { ...face, waits, says: costSays(h, plays, energy ?? 0), tip: whyNot(m, h, words), ...(ways.length > 0 ? {} : { why: refusal(m, h) }) };
    }
    // Regression (the kit, 2026-12-22): a card the game asked you to choose said it can't be played or laid now.
    return { ...face, answer, says: choiceSays(h.uid, answer), tip: { title: cardLabel(h), line: answer === null ? CHOOSE_LINE.no : CHOOSE_LINE[kind === "touch" ? "tap" : "press"] } };
  });
  /**
   * Whether a foe a held card hits wears the skull beside that hit's number: one that acts before it falls has it behind its
   * move, and there alone, as with no card up (`asItFalls`; found by the foretelling's test, 2026-12-28).
   */
  const skullOn = (plate: { readonly intent: { readonly chips: readonly { readonly glyph: string }[] } | null }, uid: number): boolean => fells(turn, uid) && !fallsInRow(plate.intent?.chips ?? []);
  /** How large the number of a blow is: of the size of what else is said of a foe there. */
  const hitOf = phone === null ? 1 : PHONE.u;
  /** The number a card up would do to a foe, where a key has chosen him: its arrow points at him from under it. */
  const told = (place: string): Rect | null => {
    const f = l.foes.find((x) => DROP.foe(x.uid) === place), e = f === undefined ? undefined : foes.get(f.uid);
    return f === undefined ? null : nowHitRect(f.box, now?.foes[String(f.uid)], e !== undefined && skullOn(plateOf(e, f.place), f.uid), hitU(hitOf, tx));
  };
  const inHand = held.hand.find((h) => h.uid === heldUid);
  const places = placesOf(l, { name: inHand === undefined ? "the card" : cardLabel(inHand), lays: heldUid === null ? [] : laysOf(m.legal, heldUid), ground: heldUid !== null && playsOf(m.legal, heldUid).some((x) => x.target === null) }, new Map(cars.flatMap((f) => { const on = f.coupled ?? f.marked; return on === null ? [] : [[f.flatcar, on.name] as const]; })), nameOfFoe, fight?.took).map((p) => { const at = told(p.name); return at === null ? p : { ...p, told: at }; });
  const { spots, tabs } = seats;
  const handFrom = row.x + Math.min(row.w, ...spots.map((s) => s.x));
  /** Where the hand's last place ends, for what stands between it and the lever. */
  const handTo = row.x + Math.max(0, ...spots.map((s) => s.x + s.w));
  // The fight's opening line, said over the open ground through its first turn (said.ts; T7 r1 verifier finding 1).
  // Nobody speaks over an empty line: it waits for the first foe to stand there, drawn, as the fight does.
  // A boss says his line as he stands beside her, the board with his name gone by, before the train runs (views.tsx `waits`);
  // with the motion off he stands there under his board, and says it once that is gone. It is over as the Company Town
  // gathers itself to throw: regression (a player's look, 2026-12-24), it stood where the house was to come down, and
  // jumped 330 px aside as that flew. A foe that falls with something to say says it over everything else.
  const caseId = enc.case.id as string;
  // The foe the sight stands on: where the player set it, else the weakest the train can reach.
  const shownFoes = v?.enemies.filter((e) => !isUp(m.view, e.uid as unknown as number)).map((e) => ({ uid: e.uid as unknown as number, hp: e.hp, kind: foes.get(e.uid as unknown as number)?.enemy, held: e.hp === 1 && fight?.train.songs[String(e.uid)] === true })) ?? null;
  const sighted = sightOn(fight?.aim ?? null, shownFoes);
  /** There is more than one to hit. */
  const several = (shownFoes?.filter((f) => f.hp > 0) ?? enc.enemies).length > 1;
  /** She is lost: whoever beat her goes on without her, and his plates with him. */
  const lost = m.land !== undefined && m.land.fell === null;
  /** What the turn leaves for the next one, which nobody has who is lost. */
  const next = lost ? null : (turn?.next ?? null);
  /** Whether it is on the ground, or a house on its way to it: its plate and its signs stand where that comes down. */
  const stands = (uid: number): boolean => present === null || present.has(FIG.foe(uid)) || isUp(m.view, uid);
  // What it has of its own stands on its plate's edge, but where a low phone has its intent there and neither over its
  // head nor under its plate. Regression (a stranger's look, 2026-12-24): over an intent under the plate of one aboard,
  // it lay on the number that says what the turn leaves him.
  const onPlate = (x: FoeSpot): boolean => phone === null || x.intent.y <= x.box.y || x.intent.y > x.plate.y + x.plate.h;
  const owesOf = (uid: number): boolean => fight?.train.parting.includes(uid) === true;
  const singsOf = (uid: number): boolean => fight?.train.songs[String(uid)] !== undefined;
  /** What each has of its own, by foe. */
  const badges = new Map(l.foes.flatMap(({ uid }) => { const e = foes.get(uid); return e === undefined ? [] : [[uid, badgeOf(foeNow(fight?.foes[String(e.enemy)], m.view, owesOf(uid), singsOf(uid)), isUp(m.view, uid), turn, uid)] as const]; }));
  /** Where a sight stands along each plate's edge, by foe: the one her carriages have first, then those of the foes it can be set on, each clear of the ones before it. */
  const sightsAt = new Map<number, number>();
  /** With a mouse, a press on a foe among several is for the sight, whether it can go there now or not. */
  const aiming = phone === null && several;
  for (const f of several ? [...l.foes].sort((a, b) => Number(b.uid === sighted) - Number(a.uid === sighted)) : []) {
    if (!stands(f.uid) || (f.uid !== sighted && !aims.has(f.uid))) continue;
    const others = l.foes.filter((x) => x.uid !== f.uid && stands(x.uid));
    const marks = [...meant.values(), ...others.flatMap((x) => (onPlate(x) ? (badgeRect(x.plate, badges.get(x.uid)?.signs ?? [], tx) ?? []) : [])), ...others.flatMap((x) => (sightsAt.has(x.uid) ? [sightRect(rowOf(x.plate), sightsAt.get(x.uid)!)] : []))];
    sightsAt.set(f.uid, sightX(rowOf(f.plate), marks, onPlate(f) ? badgeWide(badges.get(f.uid)?.signs ?? [], tx) : 0));
  }
  const openingOver = useOpeningOver(caseId, run.day, v, (uid) => foes.get(uid)?.name ?? "");
  const opening = m.saying !== undefined ? [m.saying] : v === null || openingOver || sceneOver(m) !== null || v.turn > 1 || m.view?.thrown != null || (BOSSES.has(caseId) && named !== run.day && levelOf(m.shell.settings.motion) === "off") || !v.enemies.some((e) => stands(e.uid as number)) ? [] : openingOf(caseId);
  const by = tx(14) / 14;
  const working = phone === null ? comesPlace(l, comes, undefined, undefined, by) : comesPlace(l, comes, COMES_PHONE, phoneTaken(phone), by);
  /** The rest of the train a foe rides beside hers, from the page's edge to his carriage (rail/diner.ts): nothing is written over it. */
  const kitchens: readonly Rect[] = beside === undefined ? [] : l.foes.map(({ box }) => ({ ...box, x: 0, w: Math.max(0, box.x) }));
  const room: (Rect & { readonly px?: number; readonly lines?: readonly Said[] }) | null = opening.length === 0 ? null : phone !== null ? phoneCaptionRoom(phone, opening, o.inner.run.relics.length, tx) : captionRoom(l, [...(working === null ? [] : [working.rect]), ...kitchens]);
  // What a foe says as it falls stays where it began to be said. Regression (a player's run, 2026-12-22): the Devil's last
  // line jumped across the screen as he left it, his place no longer being kept clear.
  if (m.saying === undefined) sayingAt.current = null;
  else if (room !== null && sayingAt.current?.text !== m.saying.text) sayingAt.current = { text: m.saying.text, at: room };
  // On a phone the hand and the finger hide what stands low: why a card in the air would do nothing is said on the bar, where
  // the sheet of one that is up says it, in the place of any other line. Regression (a stranger's look by finger,
  // 2026-12-24): there it was said of a card pressed and not of one dragged.
  /** The rider's own carriage that a card is held over, of the hand or of the train, and what stands of that card there. */
  const heldPlace = heldAt ?? moveTo;
  const ownAt = heldPlace === null || (dragged === null && moveTo === null) ? undefined : cars.find((f) => f.flatcar === heldPlace);
  const ownHeld = ownAt?.whose == null || l.cars[ownAt.flatcar - 1] === undefined ? null : { whose: ownAt.whose, over: workOver(l.cars[ownAt.flatcar - 1]!.chip, ownAt.coupled === null ? 2 : 5) };
  const barSays = dragged !== null && heldIdle !== null ? heldIdle : ownHeld !== null ? ownSaid(ownHeld.whose) : null;
  const idleSaid = phone === null || barSays === null ? null : phoneIdleRoom(phone, barSays, o.inner.run.relics.length, tx);
  const captionAt = idleSaid ?? (m.saying === undefined ? room : (sayingAt.current?.at ?? room));
  const onBar = captionAt !== null && captionAt.y < l.bar.h;
  const undos = useSnap().shell.undoDepth;
  // Lines from the carriage rested on to what it hits, or from every carriage that hits the foe rested on.
  const lines = turn === null || phone !== null ? [] : workLines(turn, rests, cars, l);
  const lever = phone === null ? leverPlace(box.size) : phone.phone.lever;
  /** The card on a carriage that is lost, and when; whether what stands there now is alight. */
  /** The cows in the cab and the card laid this turn that they will climb aboard: the first to be told of as the laid cards couple. */
  const boards = (fight?.train.cab ?? 0) === 0 ? undefined : turn?.cows.find((c) => c.when === "laid" && c.card !== null);
  const goneFrom = (f: FlatcarCards) => (f.marked !== null ? goneAt(turn, f.marked.uid, null) : f.coupled === null || f.coupled.goesOut ? null : goneAt(turn, f.coupled.uid, f.coupled.alight));
  const plates: readonly Rect[] = [l.hero.plate, ...l.foes.map((f) => f.plate)];
  const form = phone === null ? "desk" : "phone";
  /** `over`: the card is over one of its places, this one where it is `lit`. */
  const markFor = (place: string, lit: boolean, over: boolean): ReactNode => {
    const rect = markOf(l, { name: place });
    if (rect === null) return null;
    const mark = <PlaceMark rect={rect} lit={lit ? "lit" : over ? "quiet" : "rests"} ground={place === TABLE} more={worth.has(place)} form={form} />;
    // The frame round a phone's ground goes behind what stands at its edge: a plate, the counts, the lever.
    return phone !== null && place === TABLE && arrowIn !== null ? createPortal(mark, arrowIn) : mark;
  };
  /** The carriages the card of the train in the air can go to. */
  const takesHeld = (f: FlatcarCards): boolean => (movedTo !== null ? movedTo.has(f.flatcar) : laidHeld !== null && f.coupled === null && f.marked === null);
  /** The card on the carriage the one in the air would change places with stands where that came from. */
  const changesWith = moveTo === null ? null : (cars.find((f) => f.flatcar === moveTo) ?? null);
  const liftCar = (f: FlatcarCards, rect: Rect): ((e: Press) => void) | null => {
    const to = f.coupled === null || aim !== null ? undefined : moves.get(f.coupled.uid);
    return to === undefined ? null : (e) => liftCoupled(e, { card: f.coupled!.uid, flatcar: f.flatcar, rect, places: l.cars.flatMap((c) => { const key = to.get(c.flatcar); return key === undefined ? [] : [{ flatcar: c.flatcar, rect: carDrop(l, c.flatcar, true), key }]; }), blocked: () => store.getSnapshot().shell.replayKind === "other", act: (key) => void store.send({ kind: "act", key }) });
  };
  const alightNow = (f: FlatcarCards): boolean => f.marked === null && f.coupled?.alight != null;
  /** The carriages foes will climb onto as this turn ends; not while a turn plays, nor before the one that falls stands there. */
  const claims = claimsOf(m.shell.busy ? null : turn, [...foes.values()].filter((e) => stands(e.uid as unknown as number)));
  /** What a carriage does this turn, after who climbs onto it. */
  const worksAt = (flatcar: number, card: number): string => `${claims.has(flatcar) ? `\n${claims.get(flatcar)!.words.line}` : ""}${turn === null ? "" : workLine(turn.cars, card, nameOfFoe)}`;
  /** What each coupled carriage says of itself, on its small card and on the carriage, and what the rider's rule does whose it is. */
  const coupled = new Map(
    cars.flatMap((f) =>
      f.coupled === null
        ? []
        : [[f.flatcar, withOwn(coupledWords({ flatcar: f.flatcar, card: f.coupled, boarder: boarders.get(f.flatcar) ?? null, held: f.marked === null ? heldBy(f) : null, work: worksAt(f.flatcar, f.coupled.uid), moves: movesNow(f.coupled.uid), kind }), f.whose)] as const],
    ),
  );
  // On a desk, what the lever's words would stand over: the hand and UNDO. Regression (played, 2026-12-22): END TURN's
  // words lay over the last card's name and UNDO's edge.
  const besideLever: readonly Rect[] = phone !== null ? [] : [{ ...row, x: handFrom, w: Math.max(0, handTo - handFrom) }, { ...undoPlace(lever), w: UNDO.w, h: UNDO.h }];
  // What stands on the ground that a lesson's line may not cover.
  const drawn: readonly Rect[] = [l.hero.plate, l.hero.box, l.heat, l.drag, ...l.foes.flatMap((f) => [f.plate, intentRect(f.intent)]), ...l.cars.map((c) => c.chip), ...(captionAt === null ? [] : [captionAt]), ...(working === null ? [] : [working.rect])];
  // The sight's line waits for a carriage that hits: until then a press on a foe changes no number.
  const hits = fight?.end?.cars.some((w) => w.deals.length > 0) === true;
  const settled = m.ending === undefined && choice === null && onNewestTurn(m);
  // The tutorial's lesson comes first; the sight's line waits for the end of it.
  const lesson = m.lesson === undefined || m.lesson.over === true ? null : m.lesson;
  const sightLine = !settled || taught.off || lesson !== null || !hits || taught.told.includes("sight") ? null : sightLesson({ l, phone: phone !== null, lever, box: box.size, aims: [...aims.keys()], drawn, bar: phone === null ? null : phoneTipRoom(phone, o.inner.run.relics.length) }, tx);
  // While the turn plays out, the line gone with it, that it stood as the turn was ended still counts. Regression (a player by
  // finger, 2026-12-27): it never did, and the line lay over the foes turn after turn.
  if (settled) stood.current = [...stood.current.filter((turn) => turn !== turnNow), ...(turnNow !== null && sightLine !== null ? [turnNow] : [])];
  /** The step it speaks of: the one the last turn was ended without, else the one that stands. */
  const speaks = lesson?.missed ?? lesson?.step ?? null;
  const aimed = lesson === null ? [] : held.hand.flatMap((h) => playsOf(m.legal, h.uid).flatMap((p) => (p.target === null ? [] : [{ card: h.uid, foe: p.target }])));
  const sees: LessonSees = {
    foes: l.foes.flatMap((f) => (aimed.some((x) => x.foe === f.uid) ? [{ uid: f.uid, rect: figureRect(f) }] : [])),
    cards: speaks === "lay" ? held.hand.filter((h) => laysOf(m.legal, h.uid).some((x) => x.over !== true)).map((h) => h.uid) : [...new Set(aimed.map((x) => x.card))],
    free: cars.flatMap((f) => (f.coupled === null && f.marked === null && l.cars[f.flatcar - 1] !== undefined ? [{ deck: l.cars[f.flatcar - 1]!.box, room: l.cars[f.flatcar - 1]!.drop }] : [])),
    lever,
    after: afterRect(rowOf(l.hero.plate)),
  };
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar
        style={{ ...at(l.bar), zIndex: BAR_LAYER }}
        left={
          <>
            <LeaveTutorial />
            {/* One fight by itself (start.tsx, the tutorial) is on no chart and has no shop after it. */}
            {!alone && <Purse money={run.gold} line="Spent at a shop between fights." />}
            {!sheetUp && !alone && !(onBar && phone !== null && captionAt.x < BAR_PARTS.left) && <BarItem glyph="on" n={`${run.day}/${DAYS}`} valueOf={undefined} label={`Day ${run.day} of ${DAYS}`} tip={whereTip(run.act, run.day, enc.case.name)} />}
          </>
        }
        right={
          <>
            {/* A line said on the bar takes the room of both, for as long as there is nothing to undo. */}
            {phone !== null && turn !== null && !onBar && <Details on={details} onToggle={() => send({ kind: "local", msg: { t: "details", on: !details } })} style={{ minHeight: PHONE.tap, padding: "0 8px", fontSize: asText(13), flex: "none" }} />}
            {phone !== null && !(onBar && undos === 0) && <UndoButton style={{ minWidth: PHONE.tap, minHeight: PHONE.tap, fontSize: asText(12) }} />}
            {idleSaid?.alone !== true && <Held o={o.inner} rung={m.rung} still={levelOf(m.shell.settings.motion) === "off"} />}
          </>
        }
        // A line said on a phone's bar takes its room too.
        variant={onBar && phone !== null ? null : (run.tuning?.name ?? null)}
      />
      {v !== null && <NameBoard key={run.day} m={m} enc={enc} day={run.day} opens={v.turn === 0} at={{ left: -(box.bleed?.left ?? 0), right: box.size.w + (box.bleed?.right ?? 0), clear: Math.min(box.size.w, ...l.foes.flatMap((f) => [f.box.x, f.plate.x])), top: l.rail, foot: l.bandTop }} phone={phone !== null} onGone={() => setNamed(run.day)} />}
      <div data-aim="stage" aria-hidden="true" style={{ ...at(stageAim(l)), pointerEvents: "none" }} />
      {aim === null && choice === null && <StageWords l={l} foe={(uid) => foes.get(uid)} says={foeSays} aiming={aiming} count={o.count} riding={ridersOn(trainInFight(o, []).seated, { engine: l.engine, cars: [], caboose: l.caboose })} aboard={o.aboard ?? []} />}
      {/* A hired foe before any carriage: he stands over the ones beside his, whose own words they keep. */}
      {aim === null && choice === null && [...cars.flatMap((f) => { const he = f.coupled?.hired == null || f.marked !== null ? null : hiredBox(f.flatcar, f.coupled.hired, l, form); return he === null ? [] : [{ f, rect: he }]; }), ...cars.map((f) => ({ f, rect: null }))].map(({ f, rect }) => {
        const [car, words] = [l.cars[f.flatcar - 1]!, f.marked !== null ? withOwn(laidWords(f.marked, worksAt(f.flatcar, f.marked.uid)), f.whose) : coupled.get(f.flatcar)];
        return words === undefined ? null : <CarriageSaid key={`${f.flatcar}${rect === null ? "" : ":hired"}`} flatcar={f.flatcar} rect={rect ?? (f.marked === null ? drawnCar(car.box, f.coupled!) : car.box)} words={words} lift={f.marked === null ? liftCar(f, car.chip) : null} onRest={resting({ on: "carriage", flatcar: f.flatcar })} />;
      })}
      {caster !== null && aim === null && choice === null && cars.map((f) => (f.coupled === null || m.view?.riding.copies?.[String(f.coupled.uid)] === undefined ? <NoCopySaid key={f.flatcar} flatcar={f.flatcar} rect={copyRect(l.cars[f.flatcar - 1]!.box, caster)} /> : <CopySaid key={f.flatcar} flatcar={f.flatcar} name={cardName(f.coupled.uid)} rect={copyRect(l.cars[f.flatcar - 1]!.box, caster)} gives={copiesGive === null ? null : (copiesGive[String(f.coupled.uid)] ?? 0)} dealt={m.obs?.fight?.train.flatcars.find((x) => x.card?.uid === f.coupled!.uid)?.copied ?? 0} u={phone === null ? 1 : PHONE.u} />))}
      {/* The turn as it was laid out stands on the page while it plays, so once he has dropped back the light goes by where he is. */}
      {beside !== undefined && v !== null && v.turn > 0 && l.foes.length > 0 && <BesideLight l={l} now={beside} then={m.shell.busy && turn?.acts.some((a) => a.comesBack === beside) === true ? null : (turn?.beside ?? null)} drops={m.view?.drops === true ? paceOf(m.shell) : null} style={trainIn} />}
      {[...claims].map(([n, { works }]) => (works || l.cars[n - 1] === undefined ? null : <ClaimedCar key={n} flatcar={n} car={l.cars[n - 1]!} />))}
      {l.foes.map((f) => {
        const [e, key] = [foes.get(f.uid), aims.get(f.uid)];
        return e === undefined || key === undefined ? null : <AimSight key={f.uid} foe={e} says={foeSays(e, f.place)} actionKey={key} rect={phone === null ? f.box : pressed(f.box)} pointer={() => pointer.current} onRest={resting({ on: "foe", uid: f.uid, sight: true })} onAim={() => taught.tell("sight")} mark={(rect) => (sightsAt.has(f.uid) ? <SightHere plate={rowOf(f.plate)} x={sightsAt.get(f.uid)!} press={phone === null ? SIGHT : PHONE.tap} from={rect} eyed={rests?.on === "foe" && rests.uid === f.uid && rests.sight === true} /> : null)} />;
      })}
      {/* What the card held is about, under every small card, plate and sign: round a carriage, a foe, and where the small card
          of an empty place will stand. Each ring stays as it is while the card goes from one of its places to the next. */}
      <div data-region="about" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[...about.carriages.map((n) => [`carriage:${n}`, l.cars[n - 1]?.box] as const), ...[...new Set([...about.places, ...about.hires.flatMap((h) => h.flatcar ?? [])])].map((n) => [`place:${n}`, l.cars[n - 1]?.chip] as const), ...about.foes.map((uid) => [`foe:${uid}`, l.foes.find((f) => f.uid === uid)?.box] as const)].map(([of, rect]) => (rect === undefined ? null : <AboutMark key={of} of={of} rect={rect} form={form} />))}
      </div>
      <div ref={setArrowIn} data-arrow-in="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
      {/* What the turn leaves everyone with is on their plates: no tooltip stands over one (ui/Tip.tsx `placeTip`), nor, but for its own, over the hand and UNDO. Regression (2026-12-23): kept off the hand it stands in, a card's word had its explanation cards away. */}
      {[l.hero.plate, ...l.foes.map((f) => f.plate)].map((r, i) => <span key={i} data-tip-clear="" aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />)}
      {besideLever.map((r, i) => <span key={i} data-tip-clear="others" aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />)}
      <Plate plate={heroPlate(o.inner, enc, v, hp, turn)} name="Daisy" rect={rowOf(l.hero.plate)} hung style={{ ...PLATE_LAYER, ...trainIn }} u={heroU} />
      <SaidOver
        lines={captionAt === null ? [] : (captionAt.lines ?? opening)}
        still={levelOf(m.shell.settings.motion) === "off"}
        style={captionAt === null ? null : { position: "absolute", left: captionAt.x, top: captionAt.y, width: captionAt.w, alignItems: "flex-start", ...(captionAt.y < l.bar.h ? { minHeight: captionAt.h, justifyContent: "center", textWrap: "balance" } : {}), zIndex: captionAt.y >= l.bar.h ? OVER_RINGS : `calc(${BAR_LAYER} + 1)`, ...(phone === null ? { ["--fs-lg" as string]: m.saying !== undefined && !alone ? "var(--fs-xl)" : "var(--fs-md)" } : { ["--fs-lg" as string]: `${captionAt.px ?? PHONE_CAPTION.px}px`, ["--fs-sm" as string]: `${captionNamePx(captionAt.px ?? PHONE_CAPTION.px)}px` }) } as CSSProperties}
      />
      <Bodies l={l} />
      <style>{PLATE_FALLS}</style>
      {l.foes.map((f) => {
        const e = foes.get(f.uid);
        if (e === undefined) return null;
        const key = aimPlays.find((k) => k.target === f.uid)?.key ?? null;
        const plate = plateOf(e, f.place);
        const owes = owesOf(f.uid);
        const sings = singsOf(f.uid);
        const badge = badges.get(f.uid) ?? null;
        const bet = fight?.train.bets.find((b) => b.foe === f.uid);
        const mark = barMarkOf(fight?.foes[String(e.enemy)], e.maxHp, m.view, bet);
        // The turn as it is laid out brings it there; and it is there, as the blows land.
        const throws = fight?.foes[String(e.enemy)]?.throws !== undefined;
        const [brings, goes] = mark === null ? [false, false] : throws ? [turn?.arrives.some((x) => isHouse(x.key)) === true, m.view?.thrown != null] : [(plate.after?.hp ?? plate.hp) <= mark.hp, plate.hp <= mark.hp];
        // One that moves before it falls: the line it has to be at or under as your turn starts, or it does. One that is to
        // sing: the line its song brings it back to.
        const line = owes ? halfOf(e.maxHp) : sings ? fight!.foes[String(e.enemy)]!.sings!.health : null;
        const barred = mark === null ? (line === null ? plate : { ...plate, notch: { hp: line, drawn: null } }) : { ...plate, notch: { hp: mark.hp, drawn: <MarkOnBar mark={mark} lit={!m.shell.busy && brings} goes={goes} u={phone === null ? 1 : PHONE.u} /> } };
        // On a desk its plate takes the press too; on a phone a tap on the plate explains it.
        const sightKey = phone === null ? (aims.get(f.uid) ?? null) : null;
        const how = turn?.foes[String(f.uid)]?.falls ?? null, falls = how !== null;
        // Its second move in the turn as it is shown (foes.ts `movesAgain`), or the move of its next turn, where something lets the player see that.
        const again = turn?.acts.filter((a) => a.foe === f.uid && a.during !== "pass")[1]?.move ?? null;
        const after = fight?.after?.[String(f.uid)];
        // What comes after a plain end of the turn (`after`) is not what comes after this one, where only one of the two has the
        // Devil drop back in place of his move.
        const backs = (t: TurnAhead | null): boolean => t?.acts.some((a) => a.foe === f.uid && a.comesBack !== undefined) === true;
        const coming = nextMoves[String(f.uid)] ?? (again !== null || after === undefined || backs(turn) !== backs(fight?.end ?? null) ? [] : [after]);
        // One that is gone by then has no next turn to show.
        const then: readonly NextMove[] = [...(again === null ? [] : [{ turns: 0, move: again }]), ...(falls ? [] : coming.map((move, i) => ({ turns: i + 1, move })))];
        const comes = becomes(turn, f.uid, String(e.enemy));
        const hired = hires.find((h) => h.foe === f.uid);
        const struck = meant.get(f.uid)!;
        const struckNow = now?.foes[String(f.uid)];
        const hooked = fight === null || holdsFor(String(e.enemy)) === null ? [] : hookedBy(fight.train, f.uid, String(e.enemy));
        const plateAt = rowOf(f.plate);
        // The Devil gets up beside her train and climbs onto it: his plates wait for him there.
        const climbs = BOSSES.has(caseId) && m.shell.busy && f.place.at !== "aboard" && troubleOf(String(e.enemy)) === "aboard";
        // Beaten, he means nothing any more: what he meant to do goes as the blow lands, and his plate alone stays to be read.
        const beaten = plate.hp <= 0;
        const layer = phone !== null && key !== null ? PLATE_HELD_AT : PLATE_LAYER;
        return (
          <div key={f.uid} data-aimed={over === f.uid ? "" : undefined} {...(phone !== null && key !== null ? { [HELD_AT]: "" } : {})} {...(climbs ? { style: { opacity: 0 } } : lost ? { style: { opacity: 0, transition: "opacity 160ms ease-in" } } : {})} onPointerEnter={() => resting({ on: "foe", uid: f.uid })(true)} onPointerLeave={() => resting({ on: "foe", uid: f.uid })(false)}>
            {/* What it takes and gains is shown on its body, where the blow lands: over its plate it hid the health it is about. */}
            <span {...{ [NUMBERS_OF]: plate.figure }} aria-hidden="true" style={{ ...at(numbersOn(f.box)), pointerEvents: "none" }} />
            {/* The bottles he puts in her hand come out of his (beats.tsx). */}
            {fight?.train.shows.some((x) => x.foe === f.uid) === true && <span data-zone={ZONE.foe(f.uid)} aria-hidden="true" style={{ ...at(heldOut(f.box)), pointerEvents: "none" }} />}
            {falls && how !== "spared" && !fallsInRow(plate.intent?.chips ?? []) && !m.shell.busy && stands(f.uid) && struckNow === undefined && <FallsMark uid={f.uid} rect={f.box} />}
            {how === "spared" && !m.shell.busy && stands(f.uid) && struckNow === undefined && <SparedMark uid={f.uid} cows={sparedBy(String(e.enemy))} rect={f.box} />}
            {comes !== null && !m.shell.busy && stands(f.uid) && <Becomes comes={comes} works={turn?.worksBoarded === true} rect={f.box} clear={onPlate(f) ? badgeRect(plateAt, badge?.signs ?? [], tx) : null} />}
            {hired !== undefined && !m.shell.busy && stands(f.uid) && <HiredMark hired={hired} name={e.name} rect={f.box} clear={onPlate(f) ? badgeRect(plateAt, badge?.signs ?? [], tx) : null} />}
            {!beaten && <Meant later={e.justIn} name={e.name} figure={plate.figure} intent={plate.intent} at={pointOf(f)} u={phone === null ? 1 : PHONE.u} by={byOf(f)} then={then} words={phone === null ? null : (w, h) => wordsBy(phone, f.uid, struck.w, w, h, struckOn, PHONE_INTENT.h * byOf(f))} />}
            {!beaten && sighted === f.uid && sightsAt.has(f.uid) && <Sight fell={sighted !== fight?.aim} aiming={aiming} plate={plateAt} x={sightsAt.get(f.uid)!} line={SIGHT_LINE[phone === null ? "mouse" : "touch"]} leaves={rests?.on === "foe" && rests.sight === true} press={phone === null ? SIGHT : PHONE.tap} />}
            {!beaten && badge !== null && stands(f.uid) && <FoeBadge plate={plateAt} badge={badge} page={foePage(String(e.enemy))} press={phone === null ? SIGHT : PHONE.tap} {...(onPlate(f) ? {} : { over: { x: f.intent.x, y: f.intent.y - PHONE_INTENT.h * (byOf(f) - 1) }, tail: f.place.at === "ahead" ? "left" : "right", worded: e.justIn || then.length > 0 })} />}
            {!m.shell.busy && <BurntAfter uid={f.uid} plate={plateAt} a={turn} u={phone === null ? 1 : PHONE.u} />}
            {struckNow !== undefined && <NowHit n={struckNow.took} sure={struckNow.sure} falls={skullOn(plate, f.uid)} over={f.box} mark={markOf(l, { name: DROP.foe(f.uid) })!} aimed={over === f.uid} wide={l.stage.w} u={hitOf} />}
            {/* Its press moves the sight as the figure's does, so a rest on it says what the figure's does. */}
            <span style={{ display: "contents" }} {...(sightKey === null ? {} : { onPointerEnter: () => setRest({ on: "foe", uid: f.uid, sight: true }), onPointerLeave: () => setRest({ on: "foe", uid: f.uid }), onClick: () => taught.tell("sight") })}>
                <Plate plate={sightKey === null ? barred : { ...barred, tip: `${plate.tip}\n${AIM_HERE.mouse}` }} name={e.name} extra={foeSays(e, f.place).extra} rect={plateAt} hung actionKey={key ?? sightKey} acts={aiming && sightKey === null ? true : undefined} style={beaten ? { ...layer, ...plateFalls(paceOf(m.shell)) } : layer} u={foesU} />
            </span>
            {hooked.length > 0 && stands(f.uid) && <HookLoad names={hooked} kinds={hooked.map(kindNamed)} by={holdsFor(String(e.enemy))!} rect={phone !== null ? phoneHookRect({ ...f, plate: plateAt }, hooked.length) : hookLoadRect(badge !== null ? { ...plateAt, x: plateAt.x + 2 * SIGHT, w: plateAt.w - 2 * SIGHT } : plateAt, hooked.length)} />}
          </div>
        );
      })}
      {/* The train's parts: each card on its car; a picked card's flatcars, each a press that lays it. */}
      {cars.map((f) => {
        const spot = l.cars[f.flatcar - 1];
        if (spot === undefined) return null;
        // A card marked over a coupled one stands over its chip, its number clear of the chip under it.
        const top = f.marked ?? f.coupled;
        const gone = goneFrom(f);
        const alight = alightNow(f);
        const claim = claims.get(f.flatcar);
        /** The card of the hand that would take this place, with the train off (All Change!). */
        const comesTo = about.goes.find((x) => x.flatcar === f.flatcar);
        const comer = comesTo === undefined ? undefined : held.hand.find((h) => h.uid === comesTo.card);
        /** The card held over it lies on it already, as it will once it is let go (the owner, 2026-12-24). */
        const lies = heldAt === f.flatcar && heldCard !== undefined ? laidAs(heldCard) : comer !== undefined ? laidAs(comer) : null;
        const raised = f.coupled !== null && (f.marked !== null || lies !== null) ? { ...spot.chip, y: Math.max(l.bar.h + 2, spot.chip.y - spot.chip.h - NUMBER.over - 4) } : spot.chip;
        const hatAt = claim === undefined ? null : hatRect(claim, raised, l.bar.h, (f.coupled?.cows ?? 0) > 0 ? 12 : 0);
        const hat = hatAt === null ? null : <ClaimedBy flatcar={f.flatcar} claim={claim!} laid={f.marked !== null} rect={{ ...hatAt, x: hatAt.x - raised.x, y: hatAt.y - raised.y }} />;
        /** What the card held would upgrade stands upgraded, and what it does then stands over it. */
        const better = about.better.includes(f.flatcar);
        /** What the carriage does stands over its small card, and over a hat on that. */
        const workGap = phone !== null || hatAt === null ? 10 : Math.max(10, raised.y - hatAt.y + 4);
        const shown = laidHeld?.to.to === "carriage" && laidHeld.to.flatcar === f.flatcar ? { card: laidHeld.card as number, held: true }
          : heldAt === f.flatcar ? { card: heldUid!, held: true }
          : top !== null && laidHeld?.card !== top.uid && (details || better || (rest?.on === "carriage" && rest.flatcar === f.flatcar)) ? { card: top.uid, held: false }
          : null;
        const work = turn === null || shown === null ? null : { chips: workOf(turn, shown.card), held: shown.held };
        const signsHere = struckAt.filter((x) => x.flatcar === f.flatcar);
        const hung = phone !== null && spot.chip.y > l.rail ? spot.chip : null;
        // On a phone both stand at the carriage's foot: its own number on the left half, what comes at it on the right.
        // A finger that carries a card here hides the carriage's foot, so what the card will do stands over it then, where the sky
        // has room for it. Regression (by finger at 844 by 390, 2026-12-24): the number stood under the finger until it let go.
        // Only what of the working stands over this carriage takes that sky. Regression (a stranger's look by finger, 2026-12-24):
        // with DETAILS on its line stood over the engine, and the number of a card over the fourth carriage went under the finger.
        const overIt = { x: raised.x + raised.w / 2 - WORK_WIDE / 2, y: l.bar.h, w: WORK_WIDE, h: raised.y - l.bar.h };
        const skyFrom = working !== null && meets(working.rect, overIt) ? working.rect.y + working.rect.h : l.bar.h;
        const overHead = phone !== null && hung === null && hatAt === null && work?.held === true && raised.y - skyFrom >= WORK_ROW * work.chips.length + 6;
        const halves = phone !== null && hung === null && !overHead && work !== null && work.chips.length > 0 && signsHere.length > 0;
        /** By its card, or, of a carriage held to be moved, by the place it will have. */
        const lineOf = (card: number | undefined): readonly LineNow[] => playLines.filter((x) => (moveKey !== null ? x.flatcar === f.flatcar : (x.by ?? x.card) === card));
        const lineMarks = (card: number | undefined): ReactNode => lineOf(card).map((x, i) => <LineMark key={`${x.when}:${x.card}`} line={x} face={faceByUid(x.card)} hired={fight?.train.hired[String(x.card)]?.key ?? null} chip={raised} most={spot.drop.w - 4} under={i + (gone === null ? 0 : 1)} />);
        const covered = f.whose === null ? 0 : signCovers(spot.chip, spot.chip.y > l.rail);
        // It gives way to what stands at the card's foot, but not up into the mark of what holds the card back.
        const footed = heldBy(f) === null && (gone !== null || lineOf((lies ?? top)?.uid).length > 0);
        const signOn = (rect: Rect, acts: boolean, words?: TipWords): ReactNode => f.whose !== null && <CardSign flatcar={f.flatcar} whose={f.whose} chip={rect} inside={spot.chip.y > l.rail} acts={acts} foot={footed ? footTop(rect) : null} rung={m.rung?.[placeRung(f.flatcar)]} still={still} {...(words === undefined ? {} : { words })} />;
        const marks = (
          <>
            {signOn(raised, f.marked !== null, top === null ? undefined : { title: top.name, line: top.line })}
            {moveKey === null && lineMarks(top?.uid)}
            {gone !== null && <GoneMark gone={gone} now={alight} times={fight?.makes?.alight ?? 2} chip={spot.chip} />}
            {hat}
            {f.marked !== null && f.marked.uid === boards?.card ? <CowsMark n={boards.n} herd={boards.n} boards /> : <CowsMark n={f.coupled?.cows ?? 0} herd={f.coupled?.herd ?? 0} gives={f.coupled?.gives} />}
            {f.coupled !== null && f.marked === null && movesNow(f.coupled.uid) !== null && <MoveMark moves={movesNow(f.coupled.uid)!} under={heldBy(f) !== null} />}
          </>
        );
        return (
          <OnCarriage key={f.flatcar} card={f.coupled?.uid ?? null} rung={m.rung?.[placeRung(f.flatcar)]}>
            {/* On a phone a finger's size at least about its middle: ten flatcars at 750 by 340 stood 43.5 wide, 43 tall at 712 by 300 (last-train-phone verify r1). */}
            {f.coupled === null && f.marked === null && aim === null && <FreeFlatcar flatcar={f.flatcar} whose={f.whose} rect={phone === null ? spot.drop : pressed(spot.drop)} count={o.count} lost={lostSays(f.flatcar)} />}
            {f.coupled !== null && isCrate(f.coupled) && <CarLoad flatcar={f.flatcar} card={f.coupled} car={spot.box} leaps={l.moon !== undefined && v !== null && v.enemies.length === 0} />}
            {/* Where a card that burned up on it comes back from (beats.tsx), with nothing on it any more. */}
            <span data-zone={ZONE.car(f.flatcar)} aria-hidden="true" style={{ ...at(spot.chip), pointerEvents: "none" }} />
            {/* The carriage pointed at: its words stand clear of its small card and of what it does over that. */}
            {phone === null && top !== null && rest?.on === "carriage" && rest.flatcar === f.flatcar && <span data-tip-clear="" aria-hidden="true" style={{ ...at(raised), pointerEvents: "none" }} />}
            {top !== null && isDark(top) && <SitsOut flatcar={f.flatcar} rect={spot.box} />}
            {f.coupled !== null && <CoupledChip covered={covered} count={o.count} f={f} card={better ? { ...f.coupled, upgraded: true } : f.coupled} rect={spot.chip} clears={f.coupled.kind === null ? 0 : chipClears(spot.chip, spot.box, risesAtWork(f.coupled.kind), l.bar.h)} words={coupled.get(f.flatcar)!} torn={loses.has(f.coupled.uid)} held={f.marked === null ? heldBy(f) : null} claimed={claim?.works === false && f.marked === null} marks={f.marked === null ? marks : null} lift={liftCar(f, spot.chip)} aloft={laidHeld?.card === f.coupled.uid || changesWith === f} onRest={resting({ on: "carriage", flatcar: f.flatcar })} />}
            {f.whose !== null && top === null && lies === null && <EmptySign flatcar={f.flatcar} whose={f.whose} rect={spot.chip} deck={spot.box.y} rung={m.rung?.[placeRung(f.flatcar)]} still={still} />}
            {/* Over the light of the place it lies on, whose top edge it stands across where the carriage is loaded. */}
            {lies !== null && <span data-lies={f.flatcar} aria-hidden="true" style={{ ...at(raised), pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)" }}><ChipFace card={lies} flatcar={f.flatcar} zone={null} rect={raised} marked covered={top === null ? covered : 0} />{top === null && signOn(raised, false)}</span>}
            {f.marked !== null && <MarkedChip covered={covered} count={o.count} f={f} card={f.marked} rect={raised} work={worksAt(f.flatcar, f.marked.uid)} marks={marks} torn={loses.has(f.marked.uid)} held={heldBy(f)} claimed={claim?.works === false} places={laidPlaces} aloft={laidHeld?.card === f.marked.uid} onRest={resting({ on: "carriage", flatcar: f.flatcar })} />}
            {/* The Play line of the card held over it, and of whatever will stand here once the one in the air is let go: over
                the picture held, which is as wide as the place. Regression (a stranger's look, 2026-12-24): it lay on the line. */}
            {(lies !== null || moveKey !== null) && <span style={{ ...at(raised), pointerEvents: "none", zIndex: "calc(var(--z-flight) + 1)" }}>{lineMarks(lies?.uid)}</span>}
            {/* The hat of who climbs aboard, on the small card of one held over it as on one laid there. */}
            {top === null && hat !== null && <span style={{ ...at(raised), pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)" }}>{hat}</span>}
            {/* The one it changes places with, where it will stand. */}
            {changesWith?.coupled != null && laidHeld?.card === f.coupled?.uid && <span data-changes={changesWith.flatcar} aria-hidden="true" style={{ ...at(spot.chip), pointerEvents: "none", zIndex: "var(--z-live)" }}><ChipFace card={changesWith.coupled} flatcar={f.flatcar} zone={null} rect={spot.chip} marked={false} /></span>}
            {laidHeld !== null && takesHeld(f) && <span data-laid-mark="" style={{ position: "relative", zIndex: "calc(var(--z-live) + 1)" }}>{markFor(DROP.flatcar(f.flatcar), laidHeld.to.to === "carriage" && laidHeld.to.flatcar === f.flatcar, laidHeld.to.to !== "back")}</span>}
            {alight && <PlainFire car={spot.box} />}
            <StruckSigns signs={signsHere} car={spot.box} card={hung} phone={phone !== null} tx={tx} beside={halves} />
            {work !== null && work.chips.length > 0 && <CarriageWork flatcar={f.flatcar} chips={work.chips} over={raised} gap={overHead ? 6 : workGap} under={phone !== null && !overHead} held={work.held} beside={halves} most={details || about.better.length > 1 ? spot.drop.w : undefined} />}
          </OnCarriage>
        );
      })}
      {phone === null && ownHeld !== null && <HeldSays whose={ownHeld.whose} over={ownHeld.over} l={l} tx={tx} taken={[...(captionAt === null ? [] : [captionAt]), ...(working === null ? [] : [working.rect]), ...(sightLine === null ? [] : [sightLine.rect]), ...(details ? cars.flatMap((f) => (f.coupled === null && f.marked === null ? [] : [workOver(l.cars[f.flatcar - 1]!.chip, 3)])) : [])]} />}
      {starts !== null && <StartsWith starts={starts} l={l} />}
      {/* As he in the moon goes, her engine leaves its place (rail/lamp.ts), and its Heat would stand there alone. No number before Heat is anything to the run (mechanics/train/heat-here.ts). */}
      {fight !== null && fight.train.heats && v !== null && !(l.moon !== undefined && v.enemies.every((e) => e.hp <= 0)) && <TrainCount glyph="heat" n={v.turn === 0 ? 0 : fight.train.heat} valueOf={VALUE.heat} rect={l.heat} style={trainIn} after={turn === null ? null : countAfter(fight.train.heat, turn.heat)} ink="var(--game-heat)" title="Heat" line={HEAT_LINE} />}
      {phone !== null && aim !== null && aimPlays.some((x) => x.target !== null) && <style>{HELD_AT_RULE}</style>}
      {fight !== null && v !== null && (fight.train.drag > 0 || (turn !== null && turn.drag > 0)) && <TrainCount glyph="drag" n={fight.train.drag} valueOf={VALUE.drag} rect={l.drag} style={trainIn} after={turn === null ? null : countAfter(fight.train.drag, { n: turn.drag, sure: !turn.daisy.unseen })} ink="var(--game-drag)" title="Drag" line={DRAG_LINE} />}
      {phone !== null && (
        <PhoneParts
          l={phone}
          held={held}
          energy={energy}
          full={enc.energyPerTurn}
          left={left}
          discarded={discarded}
          choice={choice}
          done={done}
          next={next}
          over={heldUid !== null}
        />
      )}
      {phone === null && (
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0 }}>
        {/* The band's ground, out to the window's sides under the land (StageTable.bleeds). */}
        <div aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: -(props.box.bleed?.left ?? 0), right: -(props.box.bleed?.right ?? 0), background: "linear-gradient(color-mix(in srgb, var(--game-band) 80%, var(--game-ink-plum-deep)), var(--game-band) 25px)", borderTop: "3px solid var(--line)", boxShadow: "0 -3px 0 var(--game-ink-plum-deep), inset 0 3px 0 var(--game-ink-plum-deep)" }} />
        <div className="col" style={{ position: "absolute", left: 14, top: 4, gap: 0 }}>
          <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
            <Gauge n={energy} full={enc.energyPerTurn} />
            {left !== null ? <EnergyLeft n={left} /> : next !== null && <NextTurn of="energy" n={next.energy} />}
          </span>
          {/* What is kept for next turn stands under the draw pile, so that neither count ever moves. Regression (a stranger's fight,
              2026-12-24): beside it, it pushed the discard pile's number under a hand of six. */}
          <span className="row" style={{ position: "relative", marginTop: PILES_UNDER, gap: 8, alignItems: "center", flexWrap: "nowrap", lineHeight: 1 }}>
            <Counter glyph="draw" n={held.draw} title="Draw pile" name={PILE_NAMES.draw} line="Cards still to draw." valueOf={VALUE.draw} zone={ZONE.draw} />
            {next !== null && <span style={{ position: "absolute", left: 0, top: "calc(100% - 11px * var(--text-more, 0))", display: "flex" }}><NextTurn of="draw" n={next.draw} back={next.back} drawn={next.drawn} /></span>}
            <DiscardPile n={held.discard} holds={discarded} />
          </span>
        </div>
        {choice !== null && <ChoicePrompt choice={choice} />}
        <Details on={details} onToggle={() => send({ kind: "local", msg: { t: "details", on: !details } })} style={{ position: "absolute", left: 14, bottom: RACK.lip + 1 }} />
        {done !== null && <span style={{ position: "absolute", right: 20, bottom: 24 }}><Done actionKey={done} /></span>}
        <span style={{ position: "absolute", left: undoPlace(lever).x, top: undoPlace(lever).y - l.bandTop }}>
          <UndoButton style={{ minWidth: UNDO.w, minHeight: UNDO.h, padding: "2px 3px", fontSize: asTextTo(15.5, 18), ["--edge" as string]: `${UNDO.edge}px` }} />
        </span>
      </div>
      )}
      {/* The lever stands while no choice waits; its rim over the band's edge, under every plate and count; while a card is held, over
          the places the hand marks for it. Regression (the merge with the shell's hand, 2026-12-22): the open ground's mark
          took the presses meant for the rim. */}
      {choice === null && done === null && (
        <Lever
          at={lever}
          phone={phone !== null}
          notches={notches}
          pulled={m.ending ?? null}
          lit={rest?.on === "lever" && rest.turn === enc.turn ? rest.notch : null}
          onRest={(notch, on) => notch !== "on" && resting({ on: "lever", notch, turn: enc.turn })(on)}
          onRead={(notch) => setReads(notch === "on" ? null : notch)}
          hurry={hurry}
          offered={m.lesson?.missed !== undefined}
          onLost={() => setKnocks((n) => n + 1)}
          over={heldUid !== null}
          rest={waiting}
        />
      )}
      {phone !== null && reads !== null && <PhoneNotch face={notches[reads]} />}
      {sightLine !== null && <Hint {...sightLine} bar={sightLine.rect.y < l.bar.h} />}
      <LessonOn
        step={settled && !sheetUp ? speaks : null}
        missed={lesson?.missed !== undefined}
        done={m.lesson === undefined ? [] : punched(m.lesson)}
        see={sees}
        taken={takenOf({ l, phone, drawn, lever, beside: besideLever, box: box.size, pulls: speaks === "end" || speaks === "highball" || speaks === "wide" })}
        size={box.size}
        phone={phone !== null}
        still={levelOf(m.shell.settings.motion) === "off"}
        knocks={knocks}
        kind={kind}
        rides={cars.some((f) => f.marked !== null)}
        held={heldUid === null ? null : places.map((p) => p.rect)}
        onSkip={() => void store.leaveTutorial()}
        onAgain={() => send({ kind: "turnBack" })}
      />
      {phone === null && now !== null && <NowBlock gained={now.block.gained} plate={l.hero.plate} />}
      {working !== null && <Comes place={working} />}
      <WorkLines lines={lines} w={box.size.w} h={box.size.h} />
      {/* A laid card in the air goes back to the hand from everywhere but a carriage (laid.tsx): the hand is framed whole then, as
          any place under a card, and no card of it is read under the one in the air. Regression (a player's look, 2026-12-24): a
          card let go on the ground left the train, and only the corners round the hand had grown by a pixel. */}
      {laidHeld !== null && !laidHeld.coupled && <span data-laid-mark="hand" style={{ position: "relative", zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }}><PlaceMark rect={row} lit={laidHeld.to.to === "hand" ? "lit" : laidHeld.to.to === "carriage" ? "quiet" : "rests"} form={form} /><span style={{ ...at(row), pointerEvents: "auto" }} /></span>}
      <LaidGhost
        face={(uid, over) => {
          const f = cars.find((c) => c.marked?.uid === uid || c.coupled?.uid === uid);
          const card = f?.marked?.uid === uid ? f.marked : f?.coupled;
          return f === undefined || card == null ? null : <ChipFace card={card} flatcar={over ?? f.flatcar} zone={card === f.marked ? ZONE.lay(f.flatcar) : null} rect={l.cars[f.flatcar - 1]!.chip} marked={card === f.marked} held={null} />;
        }}
        on={(flatcar) => l.cars[flatcar - 1]!.chip}
      />
      {phone === null && heldIdle !== null && (
        <div role="status" data-idle-play="" style={{ position: "absolute", left: row.x, width: row.w, top: l.bandTop - 42, display: "grid", placeItems: "center", pointerEvents: "none", zIndex: "calc(var(--z-live) + 1)" }}>
          <span style={{ padding: "4px 11px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--paper)", borderRadius: "var(--radius)", fontSize: asText(16), lineHeight: 1.375 }}>{heldIdle}</span>
        </div>
      )}
      <HandRests.Provider value={waiting}>
        <CanCouple.Provider value={canCouple}>
        <PlaysNow.Provider value={playsNow}>
        <Hand
          cards={cards}
          keeps={seats.keeps}
          up={aim}
          onUp={(card) => send({ kind: "local", msg: card === null ? { t: "drop" } : { t: "aim", card } })}
          row={row}
          table={{ rect: stageDrop(l), says: "the open ground" }}
          places={places}
          mark={markFor}
          // Over a carriage it lies there already, small, and hangs nowhere else (the owner, 2026-12-24).
          heldOver={(place) => (heldUid !== null && laysOf(m.legal, heldUid).some((x) => DROP.flatcar(x.flatcar) === place) ? null : undefined)}
          arrow={{ ink: "var(--game-ink-bone)", on: "var(--game-ring)", in: arrowIn }}
          hintClear
          {...(tabs === null
            ? {
                spots,
                cantInk: "var(--game-devil)",
                look: READ,
                ghost: (card, press, seen) => {
                  pressedOff.current = { x: seen.x + seen.w / 2 - press.x, y: seen.y + seen.h / 2 - press.y };
                  return onPointer(press, spots[seats.keeps.at[cards.findIndex((c) => c.uid === card.uid)] ?? -1] ?? seen);
                },
              }
            : {
                spots,
                // The tab stands out of the row itself (`HandTab`).
                lift: 0,
                reach: TAB_REACH,
                ghost: (_, press) => tabGhost(press),
                draw: (c, s, on) => <HandTab card={c} spot={s} written={tabs} {...on} />,
                look: (c, on, close) => <PhoneSheet room={phone!.phone.sheet} card={held.hand.find((h) => h.uid === c.uid)!} held={on.up} idle={heldIdle} why={on.playable ? null : refusal(m, held.hand.find((h) => h.uid === c.uid)!)} close={close} />,
              })}
        />
        </PlaysNow.Provider>
        </CanCouple.Provider>
      </HandRests.Provider>
      {phone === null && <ComesToPointer off={pressedOff} still={levelOf(m.shell.settings.motion) === "off"} />}
      {phone === null && <RackLip left={-(props.box.bleed?.left ?? 0)} right={-(props.box.bleed?.right ?? 0)} />}
    </div>
  );
}

/** The lip along the front of the hand's rack, riveted iron: the tickets' feet stand behind it. */
function RackLip(props: { readonly left: number; readonly right: number }) {
  return <div data-rack-lip="" aria-hidden="true" style={{ ...props, position: "absolute", bottom: 0, height: RACK.lip, boxSizing: "border-box", borderTop: "2.5px solid var(--line)", boxShadow: "0 -2.5px 0 var(--game-ink-plum-deep)", background: "radial-gradient(circle at 50% 50%, var(--line) 0 2.3px, var(--game-ink-plum-deep) 2.8px 4.2px, transparent 4.6px) 58px 0 / 166px 100% repeat-x var(--game-ink-slate)", pointerEvents: "none" }} />;
}

/** How far the piles hang under the gauge at the desk, px: clear of its dial, and of the coal that falls into them. */
const PILES_UNDER = 30;
/** What lies in the discard pile, each kind once with how many there are of it, the Cinders first: many cards ask how many those are. */
function pileSays(cards: readonly { readonly card: string; readonly name: string }[]): string {
  const by = new Map<string, number>();
  for (const c of [...cards].sort((a, b) => Number(b.card === String(CINDER)) - Number(a.card === String(CINDER)))) by.set(c.name, (by.get(c.name) ?? 0) + 1);
  return [...by].map(([name, n]) => (n === 1 ? name : `${name} ×${n}`)).join(", ");
}

/** How far the pile gives under a lump that lands, px. */
const GIVES_PX = 3;
/** The discard pile's count: as a Highball's Cinders fall into it (thrown.tsx) it grows with each lump that lands. */
function DiscardPile(props: { readonly n: number | null; readonly holds: string; readonly style?: CSSProperties; readonly room?: number }) {
  const { n, holds, style, room } = props;
  const { falling, dip, most } = usePileAir();
  return (
    <span style={{ display: "inline-flex", transform: dip === 0 ? undefined : `translateY(${(dip * GIVES_PX).toFixed(1)}px)`, ...(room === undefined ? {} : { width: "100%", height: "100%" }) }}>
      <Counter glyph="discard" n={n === null ? null : Math.max(0, Math.min(most ?? Infinity, n - falling))} title="Discard pile" name={PILE_NAMES.discard} line={["Played and spent cards.", ...(holds === "" ? [] : [holds])].join("\n")} valueOf={VALUE.discard} zone={ZONE.discard} {...(style === undefined ? {} : { style })} {...(room === undefined ? {} : { room })} />
    </span>
  );
}

/** The flatcar each card of the train stands on, one laid over one coupled in its place. */
const standsOn = (cars: readonly FlatcarCards[]): ReadonlyMap<number, number> => new Map(cars.flatMap((f) => { const c = f.marked ?? f.coupled; return c === null ? [] : [[c.uid, f.flatcar] as const]; }));

/** The lines the working draws: from the carriage rested on to each foe it hits, or from each carriage that hits the foe rested on. */
export function workLines(turn: TurnAhead, rest: Rest | null, cars: readonly FlatcarCards[], l: TrainLayout): readonly { readonly from: { readonly x: number; readonly y: number }; readonly to: { readonly x: number; readonly y: number } }[] {
  if (rest === null || rest.on === "lever") return [];
  const at = standsOn(cars);
  const pairs = new Set<string>();
  for (const w of turn.cars) for (const d of w.deals) {
    const flatcar = at.get(w.card);
    if (flatcar === undefined || (rest.on === "carriage" ? flatcar !== rest.flatcar : d.foe !== rest.uid)) continue;
    pairs.add(`${flatcar}>${d.foe}`);
  }
  return [...pairs].flatMap((p) => {
    const [flatcar, uid] = p.split(">").map(Number) as [number, number];
    const from = l.cars[flatcar - 1];
    const to = l.foes.find((f) => f.uid === uid);
    return from === undefined || to === undefined ? [] : [{ from: { x: from.feet.x, y: from.box.y + from.box.h * 0.4 }, to: { x: to.feet.x, y: to.box.y + to.box.h * 0.45 } }];
  });
}

type EnemyPlate = ReturnType<typeof enemyPlate>;
/** How wide what stands over a foe's chips is drawn: the hourglass, and the move after it with its chips. */
const LATER_W = 25;
const thenWide = (moves: readonly NextMove[], by: number): number => moves.reduce((sum, { move }) => sum + (move === null ? 48 : intentOf(move, false)!.chips.reduce((w, c) => w + 21 + 7 * by * chipNumber(c).length, 32)), THEN_GAP * (moves.length - 1));
const THEN_GAP = 3;
/** The size of that move's numbers. */
const THEN_PX = { desk: 15.5, phone: 12 } as const;
/** A line of them, with the room under it. */
const WORDS_H = 20;

/**
 * What a foe means to do: its chips over their point; or, where the layout gives it a room of its own, one joined plate, a
 * press on it saying them all. `later`: it came in this turn and does it next turn. Regression: the Devil, felled by a card,
 * came back showing a hit that never came that turn. `then`: the moves after it, small over it. On a phone those words stand
 * where it is clear (`words`: the place of theirs `w` by `h` px).
 */
function Meant(props: { readonly then: readonly NextMove[]; readonly later: boolean; readonly name: string; readonly figure: EnemyPlate["figure"]; readonly intent: EnemyPlate["intent"]; readonly at: FoeSpot["intent"]; readonly u: number; /** How much larger its chips are drawn. */ readonly by: number; readonly words: ((w: number, h: number) => Point) | null }) {
  const { intent, at: point, then } = props;
  const tx = useTextPx();
  const drawnPx = THEN_PX[props.u === 1 ? "desk" : "phone"];
  const [wide, more] = [tx(drawnPx) / drawnPx, tx(drawnPx) - drawnPx];
  const tip = useTip({ title: props.name, line: [...new Set((intent?.chips ?? []).flatMap((c) => c.tip.split("\n")))].join("\n") }, { focusable: false });
  const column: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", gap: 2 };
  const worded = props.later || then.length > 0;
  const words = (
    <>
      {then.length > 0 && <span style={{ display: "flex", gap: THEN_GAP }}>{then.map((x, i) => <ThenMeant key={i} then={x} u={props.u} />)}</span>}
      {props.later && <Later u={props.u} />}
    </>
  );
  // Over the lit places too: a tall foe's next moves stand at the height of the carriages, and a place's frame ran through the numbers.
  const layer = then.length > 0 ? "calc(var(--z-flight) + 1)" : null;
  const own = worded && props.words !== null ? { w: Math.max(props.later ? LATER_W : 0, then.length === 0 ? 0 : thenWide(then, wide)), h: (props.later ? WORDS_H : 0) + (then.length === 0 ? 0 : WORDS_H + more) } : null;
  const place = own === null ? null : props.words!(own.w, own.h);
  // What stands over its chips stays under the bar. Regression (played, 2026-12-24): over one high up on a tall carriage the hourglass was cut by it.
  const foot = own !== null || !worded ? point.y : Math.max(point.y, BAR_H + 4 + INTENT.h * props.by + (WORDS_H + 2) * (Number(props.later) + Number(then.length > 0)) + (then.length > 0 ? more : 0));
  return (
    <>
      {/* Over a sign's press, which on a phone reaches past the sign itself and onto these. */}
      {own !== null && <div style={{ position: "absolute", left: place!.x, top: place!.y, width: own.w, zIndex: layer ?? "calc(var(--z-live) + 1)", ...column }}>{words}</div>}
      <div style={{ position: "absolute", left: point.x, top: foot, transform: "translate(-50%, -100%)", zIndex: layer ?? "var(--z-live)", ...(worded ? column : {}) }}>
        {own === null && words}
        <IntentRow figure={props.figure} intent={intent} u={props.u * props.by} {...(point.w === undefined ? {} : { joined: tip })} {...(props.later ? { style: { opacity: 0.6 } } : {})} />
      </div>
    </>
  );
}

/** The hourglass over the move of a foe that came in this turn: it is for the next one. */
function Later(props: { readonly u: number }) {
  const tip = useTip({ title: "Next turn", line: "It came in this turn, and makes this move next turn." }, { focusable: false, page: "t:intent" });
  const desk = props.u === 1;
  return (
    <span {...tip} data-later="" role="img" aria-label="Next turn" style={{ display: "inline-grid", placeItems: "center", width: LATER_W, height: desk ? 20 : 16, borderRadius: 4, background: "var(--plate)", color: "var(--on-plate)" }}>
      <Glyph name="later" size={desk ? 16 : 13} />
    </span>
  );
}

/** A move a foe makes after the one it shows: one it makes this turn too (`now`), or a coming turn's, `turns` from now; null for one nobody can read. */
type NextMove = { readonly turns: number; readonly move: IntentView | null };
const thenWhen = (turns: number): string => (turns === 0 ? "This turn too" : turns === 1 ? "Next turn" : `In ${turns} turns`);
/** Such a move as one small plate: a plus before one it makes the same turn, the hourglass before a coming turn's; the smoke in place of one nobody can read. */
function ThenMeant(props: { readonly then: NextMove; readonly u: number }) {
  const { turns, move } = props.then;
  const chips = move === null ? [] : intentOf(move, false)!.chips;
  const when = thenWhen(turns);
  const tip = useTip({ title: move === null ? when : `${when}: ${move.name}`, line: move === null ? UNREAD_TIP.line : chips.map((c) => c.tip).join("\n") }, { focusable: false });
  return (
    <span {...tip} data-then-act={turns} role="img" aria-label={`${when}: ${move === null ? UNREAD_TIP.title : move.text}`} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: asText(THEN_PX[props.u === 1 ? "desk" : "phone"]), lineHeight: grown(props.u === 1 ? 21 : 18, THEN_PX[props.u === 1 ? "desk" : "phone"]), padding: "0 6px", borderRadius: 4, background: "var(--plate)", color: "var(--on-plate)", whiteSpace: "nowrap", opacity: 0.85 }}>
      {turns === 0 ? "+" : <Glyph name="later" size={13} />}
      {move === null && <Glyph name={UNREAD_GLYPH} size={13} />}
      {chips.map((c, i) => (
        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <Glyph name={c.glyph} size={13} />
          {chipNumber(c)}
        </span>
      ))}
    </span>
  );
}

/**
 * A foe's figure while no card is held, and the empty sight on its plate (`mark`): a press sets the train's sight on it,
 * and a rest on it shows the turn with the sight there. `pointer`: where the mouse is now. Regression (a player's run on Hard, 2026-12-23): a card let go on the
 * Hangman left the mouse on him, and the plates went on with the turn as if the sight had moved there too: 73 for him,
 * who kept his 86, and nothing for the Hook Car, which fell.
 */
function AimSight(props: { readonly foe: EnemyView; readonly says: TipWords; readonly actionKey: ActionKey; readonly rect: Rect; readonly pointer: () => Point | null; readonly onRest: (on: boolean) => void; readonly onAim: () => void; readonly mark: (from: Rect) => ReactNode }) {
  const tip = useTip({ ...props.says, line: `${props.says.line}\n${AIM_HERE[useInputKind()]}` }, { focusable: true, page: foePage(String(props.foe.enemy)) });
  const [came] = useState(props.pointer);
  const there = useRef(true);
  const comesTo = (e: Press): boolean => {
    if (e.pointerType !== "mouse" || !there.current) return true;
    return !(there.current = wasThere(came, (e.target as Element).getBoundingClientRect()));
  };
  return (
    <Rests onRest={props.onRest} comes={comesTo} onLeave={() => void (there.current = false)}>
      <span style={{ display: "contents" }} onClick={props.onAim}>
        <ActionButton actionKey={props.actionKey} tip={tip} control="aim-sight" style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", boxShadow: "none" }}>{props.mark(props.rect)}</ActionButton>
      </span>
    </Rests>
  );
}

/** Where Daisy's health after the turn is written on her plate: at its right, under the bar on a desk, on its row on a phone. */
const afterRect = (row: Rect): Rect => ({ x: row.x + row.w - 46, y: row.y + 3, w: 42, h: row.h - 6 });

type LessonAt = { readonly line: string; readonly px: number; readonly rect: Rect };

/** The sight's line in one row in the run bar, where it covers nothing drawn there. */
function onBar(bar: Rect | null, drawn: readonly Rect[], line: string, px: number): { readonly rect: Rect } | null {
  // As wide as the row is drawn: a sentence of small letters is narrower than the measure of a card's words.
  const w = Math.ceil(line.length * px * 0.42 + px * HINT_SIGN) + 24, h = px * 1.28 + 18;
  const rect = bar === null ? null : { x: bar.x, y: bar.y + (bar.h - h) / 2, w, h };
  return rect === null || w > bar!.w || drawn.some((r) => meets(r, rect)) ? null : { rect };
}

/**
 * Where the sight's line stands, while there is another foe to set it on: by that foe, clear of what is drawn round it; on a
 * phone with no such place in the run bar (`bar`), where it covers nobody.
 */
function sightLesson(p: { readonly l: TrainLayout; readonly phone: boolean; readonly bar: Rect | null; readonly lever: LeverPlace; readonly box: { readonly w: number; readonly h: number }; readonly aims: readonly number[]; readonly drawn: readonly Rect[] }, tx: TextPx = DRAWN_PX): LessonAt | null {
  const drawnPx = p.phone ? 13 : 15;
  const px = tx(drawnPx);
  const line = p.phone ? SIGHT_LESSON.touch : SIGHT_LESSON.mouse;
  const w = ((p.phone ? 158 : 190) * px) / drawnPx;
  const h = Math.ceil(line.length / Math.floor((w - 24 - px * HINT_SIGN) / (px * 0.52))) * px * 1.28 + 18;
  const rowW = Math.ceil(line.length * px * 0.5 + px * HINT_SIGN) + 24, tall = px * 1.28 + 18;
  const taken = [...p.drawn, leverRect(p.lever)];
  for (const uid of p.aims) {
    const f = p.l.foes.find((x) => x.uid === uid);
    if (f === undefined) continue;
    const y = f.box.y + f.box.h * 0.3;
    const rowX = Math.max(EDGE, Math.min(p.box.w - EDGE - rowW, f.feet.x - rowW / 2));
    const others = p.l.foes.filter((x) => x.uid !== uid).map((x) => x.box);
    const found = firstClear([
      { rect: { x: f.box.x - w - 12, y, w, h } },
      { rect: { x: f.box.x + f.box.w + 12, y, w, h } },
      { rect: { x: f.feet.x - w / 2, y: f.intent.y - INTENT.h - 14 - h, w, h } },
    ], [...taken, ...others], p.box)
      ?? onBar(p.bar, p.drawn, line, px)
      // Over the foes themselves, in one row, where the ground round them is full: a press goes through the line.
      ?? firstClear([{ rect: { x: rowX, y: f.box.y + 2, w: rowW, h: tall } }], taken, p.box);
    if (found !== null) return { line, px, ...found };
  }
  return px > drawnPx ? sightLesson(p) : null;
}

/** The ground a foe's figure stands on: its box, and before it what it leans into or carries in its teeth. */
const figureRect = (f: FoeSpot): Rect => ({ ...f.box, x: f.box.x - f.box.w * 0.17, w: f.box.w * 1.17 });

/** What the lesson's ticket may not cover: every number, card and control, and what a step's own thing says where it is done. The figures and the train's ends only where there is no other room. */
function takenOf(p: { readonly l: TrainLayout; readonly phone: PhoneTrainLayout | null; readonly drawn: readonly Rect[]; readonly lever: LeverPlace; readonly beside: readonly Rect[]; readonly box: { readonly w: number; readonly h: number }; readonly pulls: boolean }): Taken {
  const { l, phone, box } = p;
  // The sight's mark stands over the edge of a foe's plate.
  const plates = [{ ...l.hero.plate, h: l.hero.plate.h + 4 }, ...l.foes.map((f) => ({ ...f.plate, y: f.plate.y - 24, h: f.plate.h + 24 }))];
  const [hand] = p.beside;
  const ground = phone === null
    // The band's room between the hand and the lever is for what is said of the lever.
    ? [{ x: 0, y: l.bandTop, w: (p.pulls ? hand?.x : undefined) ?? box.w, h: box.h - l.bandTop }, ...p.beside.map((r) => ({ x: r.x - 8, y: r.y - 26, w: r.w + 16, h: r.h + 60 }))]
    : [{ x: 0, y: phone.phone.band.y, w: box.w, h: box.h - phone.phone.band.y }, phone.phone.gauge, ...phone.phone.piles];
  return {
    never: [l.bar, ...p.drawn, ...plates, ...ground, ...l.cars.map((c) => c.box), ...leverRows(p.lever)],
    rather: [
      // By the lever there is little room on a phone: a figure's edge there before a ticket far off.
      ...l.foes.map((f) => ({ rect: figureRect(f), costs: !p.pulls ? 600 : phone === null ? 300 : 160 })),
      // The room a card is dropped in, over each carriage, is the ticket's while no card is held.
      ...l.cars.map((c) => ({ rect: c.drop, costs: 80 })),
      { rect: l.engine.box, costs: 140 },
      { rect: l.caboose.box, costs: p.pulls ? 40 : 140 },
    ],
  };
}

/** Where Doctor Sulfur holds a bottle out, by his picture at rest: a small card's size about it. */
const HELD_OUT = { u: 0.022, v: 0.53, h: 0.2 } as const;
function heldOut(box: Rect): Rect {
  const h = HELD_OUT.h * box.h, w = 0.72 * h;
  return { x: box.x + HELD_OUT.u * box.w - w / 2, y: box.y + HELD_OUT.v * box.h - h / 2, w, h };
}

/** The foes by name, two of one name told apart by where they stand: "Committee Man (left)". */
function placedNames(foes: ReadonlyMap<number, { readonly name: string }>, l: TrainLayout): ReadonlyMap<number, string> {
  const across = [...l.foes].sort((a, b) => a.feet.x - b.feet.x);
  return new Map([...foes].map(([uid, f]) => {
    const same = across.filter((x) => foes.get(x.uid)?.name === f.name);
    const i = same.findIndex((x) => x.uid === uid);
    return [uid, same.length < 2 || i < 0 ? f.name : `${f.name} (${i === 0 ? "left" : i === same.length - 1 ? "right" : "middle"})`];
  }));
}

/** A pile's count on a phone fills its box, a finger's size (phone/fight.tsx `PILE`): the tooltip's anchor is all of it. */
const PILE_FILL: CSSProperties = { width: "100%", height: "100%", minWidth: PHONE.tap, minHeight: PHONE.tap, alignItems: "center", justifyContent: "center" };

/**
 * The fight's band on a phone (phone/band.tsx), in the phone layout's rects: a choice's prompt over DONE in the lever's
 * place; the gauge (in the band where a crowded room leaves it no place there) and the piles on the ground's left corner.
 */
function PhoneParts(props: {
  readonly l: PhoneTrainLayout;
  readonly held: { readonly draw: number | null; readonly discard: number | null };
  readonly energy: number | null;
  readonly full: number;
  /** What a card held over a place would leave of it. */
  readonly left: number | null;
  /** What the discard pile holds (`pileSays`). */
  readonly discarded: string;
  readonly choice: { readonly choice: string; readonly remaining: number } | null;
  readonly done: ActionKey | null;
  /** The cards and the energy kept for next turn. */
  readonly next: TurnAhead["next"] | null;
  /** A card of the hand is held: the counts stand over the ground marked for it, as the lever does, so a press on one plays nothing. */
  readonly over: boolean;
}) {
  const { l, held, over } = props;
  const p = l.phone;
  return (
    <>
      <PhoneBandGround l={l} />
      <GroundCount r={p.piles[0]} over={over}>
        <Counter style={PILE_FILL} room={p.piles[0].w} glyph="draw" n={held.draw} title="Draw pile" name={PILE_NAMES.draw} line="Cards still to draw." valueOf={VALUE.draw} zone={ZONE.draw} />
        {props.next !== null && <NextTurn of="draw" n={props.next.draw} back={props.next.back} drawn={props.next.drawn} corner />}
      </GroundCount>
      <GroundCount r={p.piles[1]} over={over}>
        <DiscardPile style={PILE_FILL} room={p.piles[1].w} n={held.discard} holds={props.discarded} />
      </GroundCount>
      {/* After the piles over it, so that what a card would leave of it, on its corner, lies over their feet. */}
      <GroundCount r={p.gauge} over={over}>
        <Gauge n={props.energy} full={props.full} />
        {props.left !== null ? <EnergyLeft n={props.left} corner /> : props.next !== null && <NextTurn of="energy" n={props.next.energy} corner />}
      </GroundCount>
      {props.choice !== null && <PhoneChoice r={p.prompt} choice={props.choice} />}
      {props.done !== null && <PhoneDone r={p.done} actionKey={props.done} />}
    </>
  );
}

/**
 * Each notch of the lever has its key: E ends the turn (the cards laid couple on), H pulls a highball, O goes wide open. A
 * key held down pulls once, and one pressed in the still moment after the foes' turn (the shell's `INERT_MS`) takes
 * nothing, and is heard to. W, which it was, opens the wiki in every game (2026-12-24).
 */
export const fightKeys: Views<Shape>["keys"] = (e, m, send) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || encounterOf(pageObs(m)) === null) return false;
  const ends = endsOf(m.legal);
  const key = { e: ends.endTurn, h: ends.highball, o: ends.wide }[e.key.toLowerCase()] ?? null;
  if (key === null) return false;
  if (m.shell.inert) {
    takesNone();
    return true;
  }
  pullsByKey();
  send({ kind: "act", key });
  return true;
};
