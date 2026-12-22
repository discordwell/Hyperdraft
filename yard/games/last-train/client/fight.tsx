// The fight's table (packages/shell/src/game.ts `Views.fight`), drawn over the stage scene.tsx stands: the run bar,
// Daisy's plate under the engine, each foe's plate and its intent over its head, the train's parts over its cars (each
// card coupled there as a small face of its card, each card marked to lay there as a small face that takes it back,
// the next car to fire ringed), the engine's Heat and the caboose's Drag, and the hand's band: the energy as the
// boiler's pressure gauge, the piles, the Cinders, the hand, UNDO and the lever that ends the turn (lever.tsx).
//
// A hand card is played or laid by the gesture table (gestures.tsx): a card with one way to play it is a button that
// plays it; a card is dragged onto a foe, onto the stage, or onto a flatcar to lay it there at the whistle; a card
// with several ways is picked up, and then a foe's plate or a flatcar takes it. With no card held, a press on a foe sets
// the train's sight on it. Words at rest are few (the owner, BRIEF
// 5.4): numbers and glyphs, their words in tooltips. Every rule of what may be laid is the engine's (its legal
// actions); the page keeps none of its own (B5.29-page-says).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ActionKey, Rect, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { WhereItGoes } from "../../../packages/shell/src/ui/PlayHere.tsx";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { PresenceContext } from "../../../packages/shell/src/ui/presence.ts";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CarriageCard, StageWords, foePage, placed, refusal, useWhyNot } from "./wiki.tsx";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { EnemyView, Observation } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { ashTuning, cindersThrown } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { foeDataOf } from "../mechanics/train/data.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { rulesAt } from "../mechanics/train/words.ts";
import type { Act } from "../mechanics/types.ts";
import type { ComesRow, Held as HeldOver, Rest } from "./ahead.tsx";
import type { PlayAhead } from "../mechanics/train/forecast.ts";
import { BurntAfter, CHIP_W, CarriageWork, Comes, CowsMark, GoneMark, InTheWay, NextTurn, NowBlock, NowHit, PlainFire, SIGHT, Sight, WorkLines, burntLine, chipsAt, comesHeight, comesOf, comesWidth, countAfter, cowsLine, goneAt, goneLine, neverActs, shownAhead, sightX, workLine, workOf } from "./ahead.tsx";
import { aspectOf, hasOwnCar } from "./art.tsx";
import { BAR_LAYER, FITTING } from "./chart.tsx";
import { over as sceneOver } from "./pages.tsx";
import type { LeverPlace } from "./layout.tsx";
import { EDGE, INTENT, NUMBER, SLOT, SLOT_WORDS, captionRoom, crateRect, firstClear, intentRect, leverPlace, leverRect, leverRim, meets, undoPlace } from "./layout.tsx";
import type { NotchFace } from "./lever.tsx";
import { Lever } from "./lever.tsx";
import { GroundCount, HeldRings, PhoneBandGround, PhoneChoice, PhoneDetails, PhoneDone, PhoneHand, PhoneNotch, PhoneSheet, heldDrops, phoneDrop, useDragged } from "./phone/band.tsx";
import type { TabCard } from "./phone/band.tsx";
import { PHONE_CAPTION, captionNamePx, isPhoneLayout, phoneCaptionRoom, plateOver } from "./phone/fight.tsx";
import { TAKE_BACK, freeFlatcarLine, heldTabLine, playHereLine, touchHandLine } from "./phone/words.tsx";
import { pressed } from "./phone/rect.tsx";
import { PhoneIntroRoom } from "./phone/intro.tsx";
import { answerOf, metBefore, openingOf } from "./said.ts";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import type { FightObs, FoePlace, FoeSpot, Lever as Notch, Lost, Shape, TrainLayout, TurnAhead } from "./shape.tsx";
import type { Lesson, Points, Spoken } from "./taught.tsx";
import { Ticket, useHurry, useTaught } from "./taught.tsx";
import { AIM_HERE, END_TURN_LINE, HEAT_LINE, HIGHBALL_LINE, LEVER_LESSON, LEVER_REMINDER, SIGHT_LESSON, WIDE_LINE, burnsLine, throwsLine } from "./words.tsx";
import { CONTROL, DROP, FIG, VALUE, ZONE, faceOf, keptDeck, pageObs, paintToken } from "./shape.tsx";
import type { FlatcarCards, HandCard, TrainCard } from "./table.tsx";
import type { PhoneTrainLayout } from "./phone/fight.tsx";
import { aimsOf, deadCar, dropKey, dropsOf, encounterOf, endsOf, enemyPlate, flatcarCards, foeRole, foesOf, heroPlate, hookedLine, layOf, laysOf, layoutOfModel, playsOf, presentedHand, stageAim, stageDrop } from "./table.tsx";

type Props = ViewProps<Shape>;

/** A hand card's whole face, as its peek draws it: the hand slot's size. */
const CARD = { w: SLOT.w, h: SLOT.h } as const;

/**
 * What a hand card's cost mark says its play takes (page.ts `Says`): its cost, of the energy the page counts, on each
 * of its plays. A lay's cost is the engine's and is shown in the energy it reserves, so the mark claims no lay. None
 * for a card with no play now or no cost.
 */
export function costSays(h: HandCard, plays: readonly { readonly key: ActionKey }[]): Says | null {
  if (h.cost === null || plays.length === 0) return null;
  return { what: "costs", of: "energy", n: h.cost, on: plays.map((p) => p.key) };
}

/** What a marked card's chip says its lift does: the card leaves its flatcar (back to the hand). None with no lift now. */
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
    <span className="small" data-label-of={props.of} style={{ fontSize: 11, lineHeight: 1.1, whiteSpace: "nowrap", fontFamily: "var(--font-body)" }}>
      {props.name}
    </span>
  );
}

/** A glyph and its number, its name under it with Names on; a number not known yet (null) is left blank, never 0. */
function Counter(props: { readonly glyph: string; readonly glyphInk?: string; readonly n: number | null; readonly title: string; readonly name?: string; readonly line: string; readonly valueOf: string; readonly zone?: string; readonly style?: CSSProperties }) {
  const tip = useTip({ title: props.title, line: props.line });
  // On a phone the glyph and two figures stand whole in the count's place, a finger's size.
  const phone = useForm() === "phone";
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", ...props.style }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: phone ? 4 : 6, fontSize: phone ? 20 : "var(--fs-xl)" }}>
        <Glyph name={props.glyph} size={phone ? 18 : 24} {...(props.glyphInk === undefined ? {} : { style: { color: props.glyphInk } })} />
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
  const tip = useTip({ title: props.n === null ? "Energy" : `Energy ${props.n}`, line: "The boiler's pressure: what you have left this turn to play cards and lay them on carriages." });
  const form = useForm();
  const labels = useSnap().shell.settings.labels;
  const phoneNamed = form === "phone" && labels;
  const share = props.n === null ? 0 : Math.max(0, Math.min(1, props.n / Math.max(1, props.full)));
  const deg = DIAL.from + (DIAL.to - DIAL.from) * share;
  const c = 28;
  const arc = (d: number) => `${c + Math.cos((d * Math.PI) / 180) * DIAL.r} ${c - Math.sin((d * Math.PI) / 180) * DIAL.r}`;
  return (
    <span {...tip} role="img" aria-label={props.n === null ? "Energy" : `Energy ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: form === "phone" ? 22 : "var(--fs-xl)" }}>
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
export function Held(props: { readonly o: Observation }) {
  if (props.o.run.relics.length === 0) return null;
  return (
    <span data-region="relics" className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
      {props.o.run.relics.map((r) => (
        <ThingHeld key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} size={FITTING} />
      ))}
    </span>
  );
}


/** The days of an act: its last is the boss's. */
const DAYS = game.content.economy.daysPerAct;

/**
 * Where the fight stands on the line, behind the run bar's day: the act's place, the day (a row of the chart, one a
 * day), today's fight. Regression (early slice, verifier r1 finding 5): a row with one stop goes straight into it (core
 * days.ts `startDay`), so the chart is never shown that day, and nothing on the fight said where the player was.
 */
export function whereTip(act: number, day: number, fight: string): { readonly title: string; readonly line: string } {
  const place = game.content.acts[act - 1]?.name ?? "";
  return { title: `Day ${day} of ${DAYS}${place === "" ? "" : `, ${place}`}`, line: `Today: ${fight}. The end of the line is day ${DAYS}.` };
}

/** A card's played face at its tier. */
function playedFace(card: string, tier: number): readonly Act[] {
  const kind = (KINDS as Readonly<Record<string, (typeof KINDS)[keyof typeof KINDS] | undefined>>)[card];
  return kind?.played[Math.min(tier, kind.played.length - 1)] ?? [];
}

/** Whether a card's played face, at its tier, is a highball from the hand (Open Her Up's "Highball now"). */
export const playsHighball = (card: string, tier: number): boolean => playedFace(card, tier).some((a) => a.do === "highball");

/** The Cinders a card's own highball throws with `ran` carriages in it: none from a face that says so. */
export const handCinders = (card: string, tier: number, ran: number, arrestor: boolean): number =>
  playedFace(card, tier).some((a) => a.do === "highball" && a.clean !== true) ? cindersThrown(ran, ashTuning(game), arrestor) : 0;

/**
 * What a hand card says when pointed at: how it is played (a drag onto its foe, or up onto the open ground for a card
 * with no foe to aim at; or a press on it, then a press there) and laid (the same onto a free flatcar), and once it is
 * picked up, where to press. A highball from the hand says how many cars it runs now. Regressions: early slice, verifier
 * r1 finding 2, the tooltip said only "Play Headbutt on Yard Bull" and nothing on the screen said how a card is laid;
 * finding 3, Open Her Up played with two cards laid that turn ran no car (they couple at the whistle, after it), and
 * nothing said so; T7 r1 p1, first-timer 3, a card with one play ignored a press with one foe and was picked up by it
 * with two.
 */
export function handLine(p: { readonly plays: number; readonly target: string | null; readonly lays: number; readonly over?: number; readonly highball: boolean; readonly cinders?: number; readonly coupled: number; readonly aimed: boolean; readonly dead?: boolean; readonly touch?: boolean }): string {
  // Regression (T7 r2 first-timer 10): a Cinder's and the Ear Tag's tooltips promised a car that fires every turn.
  const couples = p.dead === true ? "it couples on when you end the turn as a dead carriage. It activates nothing, and it stays out of your draw for the rest of the fight." : "it couples on when you end the turn and activates by itself every turn.";
  // Regression (the kit, 2026-12-22): with Swing Coupling and no carriage empty, the tooltip sent the card to "an empty
  // carriage", and said it couples when you end the turn; a card laid over a loaded carriage couples at once.
  const over = p.over ?? 0;
  const onlyOver = over > 0 && over === p.lays;
  const place = onlyOver ? "a loaded carriage" : "an empty carriage";
  const laid = onlyOver ? `the old card comes back to your hand, and this one couples on at once${p.dead === true ? ". It activates nothing." : ", then activates when you end the turn and every turn after."}` : over > 0 ? `${couples} On a loaded carriage it couples on at once, and the old card comes back to your hand.` : couples;
  // Regression (T7 r2 looker-rules 3): Open Her Up's tooltip never said the Cinders its highball throws.
  const thrown = p.cinders ?? 0;
  const cars = p.coupled === 0 ? "nothing: no card is coupled yet" : `the ${p.coupled === 1 ? "carriage" : `${p.coupled} carriages`} coupled now, and throws ${thrown === 0 ? "no Cinder" : thrown === 1 ? "1 Cinder" : `${thrown} Cinders`} onto your next draw`;
  const highball = p.highball ? ` Its highball runs ${cars}. Cards ${over > 0 ? "laid on an empty carriage" : "laid this turn"} couple on after it, when you end the turn.` : "";
  // A finger's words name a tap (phone/words.tsx); a mouse's and the keys' are the desk's as they were.
  if (p.touch === true) return touchHandLine({ ...p, place, any: over > 0 && !onlyOver }, laid, highball);
  if (p.plays === 0 && p.lays === 0) return "It can't be played or laid now.";
  const at = p.plays === 0 ? null : p.target ?? "the open ground";
  const there = over > 0 && !onlyOver ? "a carriage" : place;
  if (p.aimed) return `Now press ${at ?? there}${at !== null && p.lays > 0 ? ` or ${there}` : ""}, or press it again to put it back.`;
  const play = at === null ? "" : p.target === null ? "Drag it up, or press it and then the open ground, to play it." : `Drag it onto ${at}, or press it and then ${at}, to play it.`;
  const lay = p.lays === 0 ? "" : at === null ? `Drag it onto ${place}, or press it and then the carriage: ${laid}` : ` Or put it on ${place} the same way: ${laid}`;
  return `${play}${lay}${highball}`;
}

/**
 * A free flatcar: what it is for when pointed at, and ringed while a card that can be laid there is pointed at in the
 * hand (early slice, verifier r1 finding 2: a flatcar had no tooltip, and with one foe a card's flatcars were never shown).
 */
function FreeFlatcar(props: { readonly flatcar: number; readonly rect: Rect; readonly lit: boolean }) {
  const tip = useTip({ title: `Carriage ${props.flatcar}: empty`, line: freeFlatcarLine(useInputKind()) }, { focusable: false });
  return <span {...tip} data-free-flatcar={props.flatcar} data-lit={props.lit ? "true" : undefined} style={{ ...at(props.rect), borderRadius: 4, border: props.lit ? "2px dashed var(--game-ring)" : "2px solid transparent", boxShadow: props.lit ? "0 0 8px var(--game-ring)" : undefined }} />;
}

/**
 * What a car taken off says: how it went, by whom, and where its card is now. `onHook`: a hooked card is still on the
 * hook. Regression (T7 r2 looker-screen 10): the hook car fell in the step that hooked the car, and the mark still said
 * the card rode with the hook.
 */
export function lostLine(l: Lost, card: string, onHook = true): { readonly title: string; readonly line: string } {
  const who = l.by ?? "";
  const how = l.how === "hook" ? `${who === "" ? "Hooked" : `${who} hooked it`} off the back of the train. ${onHook ? `${card} rides with the hook until it falls.` : `The hook fell, and ${card} dropped into your discard pile.`}` : l.how === "pull" ? `${who === "" ? "Pulled" : `${who} pulled it`} off the train. ${card} went to your discard pile.` : `${who === "" ? "Destroyed" : `${who} destroyed it`}: a hit got past your Block. ${card} went to your discard pile.`;
  return { title: `Carriage ${l.flatcar}: carriage lost`, line: how };
}

/** The glyph a car taken off is marked with: the hook, the pull, or the blow that knocked it loose. */
const LOST_GLYPH: Readonly<Record<Lost["how"], string>> = { hook: "hook", pull: "pull", loose: "hit" };

/**
 * A car the last step took off, marked on its empty flatcar until the next step: the glyph of how it went, the words
 * behind a hover. Regression (early slice, verifier r1 finding 7): the Brand Inspector's car and the Hangman's hooked
 * car went with no cause on the screen.
 */
function LostCar(props: { readonly lost: Lost; readonly card: string; readonly onHook: boolean; readonly rect: Rect }) {
  const tip = useTip(lostLine(props.lost, props.card, props.onHook), { focusable: false });
  return (
    <span {...tip} data-lost-car={props.lost.flatcar} role="img" aria-label={`Carriage ${props.lost.flatcar}: carriage lost`} style={{ ...at(props.rect), zIndex: "var(--z-live)", display: "grid", placeItems: "center", borderRadius: 4, background: "var(--plate)", border: "2px dashed var(--line)", opacity: 0.9 }}>
      <Glyph name={LOST_GLYPH[props.lost.how]} size={Math.max(16, Math.round(props.rect.h * 0.6))} />
    </span>
  );
}

/** The hook load's size: the hook's glyph and a small picture of each card on the hook, over the hook car's plate. */
export const HOOK_LOAD = { h: 40, card: 34, gap: 4, over: 4 } as const;

/**
 * Where the cards on the hook stand: over the hook car's plate, at its left end; `h` tall (on a phone a finger's size:
 * regression, last-train-phone verify r1, frames.mjs: it was 40 px tall, a tooltip a finger opens).
 */
export function hookLoadRect(plate: Rect, cards: number, h: number = HOOK_LOAD.h): Rect {
  const w = HOOK_LOAD.gap + 22 + cards * (HOOK_LOAD.card + HOOK_LOAD.gap);
  return { x: plate.x, y: plate.y - h - HOOK_LOAD.over, w: Math.min(plate.w, w), h };
}

/**
 * The cards the Hangman's hook holds, on the hook car that holds them: the hook's glyph and each card's picture, what
 * they do behind a hover. Regression (T7 r2 first-timer 4): the hooked card vanished, its flatcar read "free", and the
 * Strength it gave the engine was never said (LN286: the count of cards on the hook, with a sentence).
 */
function HookLoad(props: { readonly names: readonly string[]; readonly kinds: readonly (string | null)[]; readonly rect: Rect }) {
  const tip = useTip(hookedLine(props.names), { focusable: false });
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

/** A hand card, picked up by a press and then played on its foe or the open ground or laid on its flatcar, or dragged there, with the tooltip that says so. */
function AimButton(props: { readonly card: HandCard; readonly plays: number; readonly lays: number; readonly aimed: boolean; readonly line: string; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip(useWhyNot(props.card, { title: props.card.name, line: props.line }));
  return (
    <UiButton control="aim" label={props.card.name} disabled={props.plays === 0 && props.lays === 0} selected={props.aimed} onClick={props.onPick} style={props.style} attrs={props.attrs} tip={tip}>
      {props.children}
    </UiButton>
  );
}

/**
 * A slash over the cost disc of a hand card that can be neither played nor laid now, so it reads apart from one that
 * can at a glance (the shell's Card only dashes the disc's ring). The disc's place is the shell's Card's (card/Card.tsx:
 * its padding and disc, narrower under 136 px). Regression (T7 r2 looker-screen 5): at 0 energy every card kept its
 * frame, picture and words at full strength, and only the tooltip said it could not be played.
 */
export function CantMark(props: { readonly w: number }) {
  const narrow = props.w < 136;
  const pad = narrow ? 5 : 7;
  const disc = narrow ? 22 : 26;
  return (
    <svg data-cant-play="" aria-hidden="true" width={disc} height={disc} viewBox="0 0 24 24" style={{ position: "absolute", left: pad, top: pad, pointerEvents: "none", overflow: "visible", zIndex: 1 }}>
      <line x1={3} y1={21} x2={21} y2={3} style={{ stroke: "var(--game-devil)", strokeWidth: 3.5, strokeLinecap: "round" }} />
    </svg>
  );
}

/**
 * Each plate on a layer of its own for good. Its arrival fades its opacity (ui/presence.ts), and a hit that moves its
 * figure fades it again, so the browser lifted it onto a layer for some replays and not others, and painted the health
 * bar's rounded corners a few levels apart: two replays of one play drew different pictures (LN405, pnpm gfx:input
 * stage-contract.spec, "the stage's picture at frame 8 differs"; the T7 r2 fixer's probe: 6 pixels, the corners of the
 * Yard Bull's bar, 4 levels apart from frame 8 to rest).
 */
export const PLATE_LAYER = { willChange: "opacity" } as const;

/**
 * On a phone, a foe's plate a picked-up card can be played at: ringed round the box it stands in, however tall its
 * statuses make it, and played by a tap anywhere on it. The explainers inside it (its Strength, its block, its health)
 * let the tap through to the plate's play while the card is held, and explain again once it is put down. Regression
 * (last-train-phone verify r1, plate3.mjs): with a card held for a foe aboard a flatcar, the sheet stood over most of
 * its ring, and a tap on the plate's lower half met its Strength chip and opened it; the card was not played (a ring
 * drawn from the plate's layout box fell short of the box its statuses wrap to: 64 px tall in Chromium, 50 in WebKit).
 */
export const HELD_AT = "data-held-at";
export const HELD_AT_RULE = `[${HELD_AT}] .plate [data-tip]:not([data-action-key]), [${HELD_AT}] .plate [data-tip]:not([data-action-key]) * { pointer-events: none; }`;
const PLATE_HELD_AT: CSSProperties = { ...PLATE_LAYER, outline: "2px dashed var(--game-ring)", outlineOffset: 2 };

/** Tells how tall what it holds is drawn, as it changes: a phone's plate takes a second line when its first is full. */
function Measured(props: { readonly onHeight: (h: number) => void; readonly children: ReactNode }) {
  const at = useRef<HTMLSpanElement | null>(null);
  const tell = useRef(props.onHeight);
  tell.current = props.onHeight;
  useLayoutEffect(() => {
    const el = at.current?.firstElementChild;
    if (!(el instanceof HTMLElement)) return;
    const read = () => tell.current(el.offsetHeight);
    read();
    const o = new ResizeObserver(read);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <span ref={at} style={{ display: "contents" }}>
      {props.children}
    </span>
  );
}

/** How far a fanned card's whole face is drawn above its spine, in design px, when it is shown (the peek). */
const PEEK_LIFT = 44;

/** A fanned card's whole face, drawn above its slot over the row while it is pointed at, focused or picked. */
export function Peek(props: { readonly card: HandCard; readonly slot: { readonly x: number; readonly y: number }; readonly room: number }) {
  const left = Math.max(0, Math.min(props.room - CARD.w, props.slot.x));
  return (
    <div data-peek="" aria-hidden="true" style={{ position: "absolute", left, top: props.slot.y - PEEK_LIFT, width: CARD.w, height: CARD.h, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={faceOf(props.card, -1)} w={CARD.w} h={CARD.h} zone="peek" playable={props.card.playable} kindWord={false} />
    </div>
  );
}

// ---- the train's parts ---------------------------------------------------------------------------------------------

/** A card's small face over its car: its picture framed in its paint, its flatcar's number, the ring of the next to fire. */
function ChipFace(props: { readonly card: TrainCard; readonly flatcar: number; readonly zone: string; readonly rect: Rect; readonly next: boolean; readonly marked: boolean; readonly says?: Says | null; readonly held?: "now" | "then" | null }) {
  const { rect, card } = props;
  const n = Math.max(NUMBER.least, Math.min(NUMBER.most, Math.round(rect.h * NUMBER.share)));
  return (
    <span
      {...(props.says == null ? {} : saysAttrs(props.says))}
      data-card-uid={card.uid}
      data-card-zone={props.zone}
      data-next-to-fire={props.next ? "true" : undefined}
      style={{
        position: "relative",
        display: "block",
        width: rect.w,
        height: rect.h,
        boxSizing: "border-box",
        borderRadius: 4,
        overflow: "visible",
        background: "var(--plate)",
        border: `2px ${props.marked ? "dashed" : "solid"} ${card.paint === null ? "var(--line)" : paintToken(card.paint)}`,
        boxShadow: props.next ? "0 0 0 2px var(--game-ring), 0 0 8px var(--game-ring)" : undefined,
        opacity: card.sits !== null ? 0.45 : 1,
      }}
    >
      <span style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 2 }}>
        {card.kind !== null && <Art artKey={`card/${card.kind}`} w={rect.w} h={rect.h} fit="cover" alt={card.name} />}
      </span>
      {/* The flatcar's number on a square plate, as a car's number is painted, never in the round disc a card's cost
          wears. Regression (T7 r2 first-timer 14): in the disc it read as the card's cost. */}
      <span aria-hidden="true" data-flatcar-number={props.flatcar} className="display" style={{ position: "absolute", left: -NUMBER.over, bottom: -NUMBER.over, width: n, height: n, borderRadius: 2, display: "grid", placeItems: "center", fontSize: Math.max(11, n - 6), lineHeight: 1, background: props.next ? "var(--game-ring)" : "var(--plate)", color: props.next ? "var(--ink)" : "var(--on-plate)", border: "1px solid var(--line)" }}>
        {props.flatcar}
      </span>
      <CarriageCard uid={card.uid} kind={card.kind} />
      {/* Drag on the carriage it holds, or will hold once the foe's act lands: the foe's own glyph for it, so the eye
          joins the two. Regression (a player's look, 2026-12-21): the last carriage went dark with no word of why. */}
      {props.held != null && (
        <span aria-hidden="true" data-drag-holds={props.held} style={{ position: "absolute", right: -7, top: -9, width: 22, height: 22, borderRadius: "50%", display: "grid", placeItems: "center", background: "var(--plate)", color: "var(--game-drag)", border: `2px ${props.held === "now" ? "solid" : "dashed"} var(--game-drag)` }}>
          <Glyph name="drag" size={14} />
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
 */
function Rests(props: { readonly onRest: (on: boolean) => void; readonly children: ReactNode }) {
  const { onRest } = props;
  const tell = useRef(onRest);
  tell.current = onRest;
  useEffect(() => () => tell.current(false), []);
  return (
    <span style={{ display: "contents" }} onPointerEnter={() => onRest(true)} onPointerLeave={() => onRest(false)} onFocus={(e) => e.target.matches(":focus-visible") && onRest(true)} onBlur={() => onRest(false)}>
      {props.children}
    </span>
  );
}

/** A card coupled on its flatcar: its small face over its car, its name and what its car does as its tooltip. */
function CoupledChip(props: { readonly f: FlatcarCards; readonly card: TrainCard; readonly rect: Rect; readonly boarder: string | null; readonly work: string; readonly held: "now" | "then" | null; readonly onRest: (on: boolean) => void }) {
  const { f, card } = props;
  const on = props.boarder === null ? "" : ` ${props.boarder} stands on it: a hit on this carriage that gets past your Block destroys it.`;
  const line = `${card.line === "" ? `Coupled on carriage ${f.flatcar}.` : `Carriage ${f.flatcar}. ${card.line}`}${cowsLine(card.cows)}${on}`;
  const then = props.held === "then" ? " Drag will hold it from next turn's pass." : "";
  const tip = useTip({ title: card.name, line: `${line}${then}${props.work}` }, { focusable: false });
  return (
    <Rests onRest={props.onRest}>
      <span {...tip} style={{ ...at(props.rect), zIndex: "var(--z-live)" }}>
        <ChipFace card={card} flatcar={f.flatcar} zone={ZONE.car(f.flatcar)} rect={props.rect} next={f.next} marked={false} held={props.held} />
      </span>
    </Rests>
  );
}

/**
 * A marked card's tooltip: where it couples, what its car does there once the whistle has coupled every marked card
 * (the train's words read where it will stand: table.tsx `flatcarCards`), and how to take it back. Regression (early
 * slice, verifier r4 finding 1): Coupling Rod marked on flatcar 1 beside Brace on 2 said only where it couples while
 * its face said "Swap two carriages. Activate both."; at the whistle it swapped nothing and activated car 2 alone.
 */
export function markedLine(flatcar: number, does: string, kind: InputKind = "mouse"): string {
  return `Couples on carriage ${flatcar} when you end the turn.${does === "" ? "" : ` Once coupled: ${does}`} ${kind === "touch" ? TAKE_BACK.touch : TAKE_BACK.mouse}`;
}

/** A card marked to lay on its flatcar at the whistle: its small face, which takes it back to the hand when pressed. */
function MarkedChip(props: { readonly f: FlatcarCards; readonly card: TrainCard & { readonly lift: ActionKey | null }; readonly rect: Rect; readonly work: string; readonly held: "now" | "then" | null; readonly onRest: (on: boolean) => void }) {
  const { f, card } = props;
  const tip = useTip({ title: card.name, line: `${markedLine(f.flatcar, card.line, useInputKind())}${props.work}` });
  return (
    <Rests onRest={props.onRest}>
      <ActionButton actionKey={card.lift} tip={tip} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, border: "none", background: "transparent", zIndex: "var(--z-live)" }}>
        <ChipFace card={card} flatcar={f.flatcar} zone={ZONE.lay(f.flatcar)} rect={props.rect} next={f.next} marked says={liftSays(card.uid, card.lift)} held={props.held} />
      </ActionButton>
    </Rests>
  );
}

/** A picked-up card's lay on a flatcar, by a press on the flatcar: what a drag onto it does. */
/**
 * On a phone, a foe and a flatcar a picked-up card can go to stand a layer over the foes' intents and the cars' chips,
 * which stand inside their rings there: a tap anywhere in a ring plays the card (a tap on a Heeler's middle met its
 * intent and opened its tooltip). The open ground's ring stays under the parts on the ground (a marked car's chip, a
 * count). The desk's stay as they were.
 */
const OVER_LIVE: CSSProperties = { zIndex: "calc(var(--z-live) + 1)" };

function LayHere(props: { readonly name: string; /** The card on the carriage already, which this one is laid over (Swing Coupling), or null. */ readonly on: string | null; readonly uid: number; readonly flatcar: number; readonly actionKey: ActionKey; readonly rect: Rect; readonly over?: boolean; readonly onRest: (on: boolean) => void }) {
  const tip = useTip({ title: `Carriage ${props.flatcar}`, line: props.on === null ? `Lay ${props.name} here. It couples on when you end the turn.` : `Lay ${props.name} here. It couples on at once, and ${props.on} comes back to your hand.` });
  // The press takes the card out of the hand onto its flatcar (page.says-true named this control with no claim).
  const says = saysAttrs({ what: "leaves", of: `card:${props.uid}`, n: null, on: [props.actionKey] });
  return (
    <Rests onRest={props.onRest}>
      <ActionButton actionKey={props.actionKey} tip={tip} control="lay-here" attrs={says} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "2px dashed var(--game-ring)", borderRadius: 4, ...(props.over === true ? OVER_LIVE : {}) }}>{null}</ActionButton>
    </Rests>
  );
}

/**
 * A picked-up card's play at a foe, by a press on the foe: its figure and its plate, its drop's whole box, ringed while
 * the card is picked. Regression (early slice, verifier r2 finding 3): the picked card's tip said "pick a foe", and a
 * press on the foe's figure did nothing; only its plate took the card.
 */
function AimAt(props: { readonly card: string; readonly foe: string; readonly actionKey: ActionKey; readonly rect: Rect; readonly over?: boolean; readonly onRest: (on: boolean) => void }) {
  const tip = useTip({ title: props.foe, line: `Play ${props.card} at ${props.foe}.` });
  return <Rests onRest={props.onRest}><ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "2px dashed var(--game-ring)", borderRadius: 6, ...(props.over === true ? OVER_LIVE : {}) }}>{null}</ActionButton></Rests>;
}

/** A picked-up card with no foe to aim at, played by a press on the open ground: what a drag up onto the stage does. */
function PlayHere(props: { readonly card: string; readonly actionKey: ActionKey; readonly rect: Rect; readonly onRest: (on: boolean) => void }) {
  const tip = useTip({ title: props.card, line: playHereLine(useInputKind(), props.card) }, { focusable: true });
  return <Rests onRest={props.onRest}><ActionButton actionKey={props.actionKey} tip={tip} control="play-here" style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "2px dashed var(--game-ring)", borderRadius: 6 }}>{null}</ActionButton></Rests>;
}

/**
 * The drop a dragged card would land on, ringed while the drag is over it and the drop takes the card: the flatcar it
 * would be laid on, or the foe it would be played at. Regression (T7 r1 p1, looker-screen 3): no plate, figure or
 * flatcar was marked under a drag, and with two Heelers overlapping no one could tell which a drop would hit.
 */
function DropRing(props: { readonly legal: Props["model"]["legal"]; readonly drops: readonly { readonly name: string; readonly rect: Rect }[]; readonly aboard: ReadonlyMap<number, number>; readonly loaded: ReadonlySet<number> }) {
  const over = useSyncExternalStore(drags.subscribe, overOf, overOf);
  if (over === null) return null;
  const [uid, name] = over;
  const flatcar = flatcarOfDrop(name);
  const key = dropKey(props.legal, uid, name, props.aboard);
  // A carriage that takes no lay but holds a foe: the card goes at him, so he is the one ringed.
  const to = flatcar !== null && key !== null && layOf(props.legal, uid, flatcar) === null ? DROP.foe(props.aboard.get(flatcar)!) : name;
  const d = props.drops.find((x) => x.name === to);
  if (d === undefined || name === DROP.stage) return null;
  if (key !== null) return <span data-drop-ring={to} aria-hidden="true" style={{ ...at(d.rect), pointerEvents: "none", zIndex: "var(--z-live)", borderRadius: 6, border: "3px solid var(--game-ring)", boxShadow: "0 0 10px var(--game-ring)" }} />;
  // A carriage with a card on it takes no other: said while the card is held there, not by the card going back.
  if (flatcar === null || !props.loaded.has(flatcar)) return null;
  return (
    <span data-drop-full={name} aria-hidden="true" style={{ ...at(d.rect), pointerEvents: "none", zIndex: "calc(var(--z-flight) + 1)", borderRadius: 6, border: "3px dashed var(--game-devil)", display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      <span className="display" style={{ marginTop: -14, padding: "1px 10px", borderRadius: 5, background: "var(--game-devil)", color: "var(--paper)", fontSize: "var(--fs-md)", whiteSpace: "nowrap" }}>FULL</span>
    </span>
  );
}

/** The drag now as a hand card's uid and the drop under it, one string apiece so a move that keeps both redraws nothing. */
let overKey = "";
let overVal: readonly [number, string] | null = null;
function overOf(): readonly [number, string] | null {
  const s = drags.get();
  const key = s === null || s.from !== ZONE.hand || s.over === null ? "" : `${s.uid}@${s.over}`;
  if (key !== overKey) {
    overKey = key;
    overVal = s === null || key === "" ? null : [s.uid, s.over!];
  }
  return overVal;
}

/**
 * A junk card's load on its bare flatcar, while its car has no painted picture: the card's own picture as a crate on
 * the deck, framed in its paint, so a laid card never looks like a free flatcar. Regression (T7 r1 p1, looker-screen
 * 4): a Cinder coupled on drew a bare flatcar, only the chip over it saying otherwise. Gone once the art run paints
 * `char.car_<kind>.idle` (run/art-handoff.md, "Still to paint").
 */
function CarLoad(props: { readonly flatcar: number; readonly card: TrainCard; readonly car: Rect }) {
  const rect = crateRect(props.car);
  const { w, h } = rect;
  return (
    <span data-car-load={props.flatcar} aria-hidden="true" style={{ ...at(rect), pointerEvents: "none", borderRadius: 3, overflow: "hidden", boxSizing: "border-box", border: `2px solid ${props.card.paint === null ? "var(--line)" : paintToken(props.card.paint)}` }}>
      <Art artKey={`card/${props.card.kind}`} w={w} h={h} fit="cover" alt="" />
    </span>
  );
}

/** Marks a car that sits out this pass; the stage draws the car itself in the dark (scene.tsx `figuresOf`). */
function SitsOut(props: { readonly flatcar: number; readonly rect: Rect }) {
  return <span data-sits-out={props.flatcar} aria-hidden="true" style={{ ...at(props.rect), pointerEvents: "none" }} />;
}

/** The mark on a foe the turn fells, stamped on the foe itself: who will be gone is seen before any number is read. */
const FALLS_MARK = 62;
function FallsMark(props: { readonly uid: number; readonly rect: Rect }) {
  const s = Math.min(FALLS_MARK, props.rect.h * 0.5);
  return (
    <span data-falls={props.uid} aria-hidden="true" style={{ position: "absolute", left: props.rect.x + props.rect.w / 2 - s / 2, top: props.rect.y + props.rect.h * 0.4 - s / 2, width: s, height: s, display: "grid", placeItems: "center", borderRadius: "50%", pointerEvents: "none", zIndex: "var(--z-live)", background: "var(--plate)", color: "var(--game-ring)", border: "3px solid var(--game-ring)" }}>
      <Glyph name="falls" size={s * 0.66} />
    </span>
  );
}

/**
 * The Drag's words: what it does and what clears it, as the train's own step keeps it (run.ts, foes.ts): it counts the
 * cars coupled now, from the back. Regression (T7 r1 p1, first-timer 7): it said "your rearmost cars", and with one card
 * on flatcar 1 Drag 2 stopped that car, behind the tender, which read as a fault.
 */
export const DRAG_LINE = "That many of your coupled carriages, counted from the back, sit out every pass, turn after turn, until a highball clears it.";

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
  const tip = useTip({ title: `${props.title} ${props.n}`, line: then === null ? props.line : `${props.line} After this turn: ${then === "?" ? "it depends on what you draw." : `${then}.`}` }, { focusable: false });
  const wide = then === null ? 0 : 10 + 9 * then.length;
  return (
    <span {...tip} role="img" aria-label={`${props.title} ${props.n}`} className="plate display" style={{ ...props.style, ...at({ ...props.rect, x: props.rect.x - wide / 2, w: props.rect.w + wide }), display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4, borderRadius: 13, fontSize: "var(--fs-md)", zIndex: "var(--z-live)" }}>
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

/** What each notch of the lever shows and does now: its key while it can be pulled, its price by the rules, why it can't be, and what the boiler burns Daisy for there. */
function notchesOf(fight: FightObs | null, ends: ReturnType<typeof endsOf>, live: boolean): Readonly<Record<Notch, NotchFace>> {
  const burns = (n: Notch): number => fight?.[n]?.daisy.boiler ?? 0;
  const pull = (n: "highball" | "wide", name: string, does: string, hotkey: string): NotchFace => {
    const p = fight?.pulls[n] ?? { energy: 0, cinders: 0, why: null };
    return { key: live ? ends[n] : null, energy: p.energy, cinders: p.cinders, why: p.why, burns: burns(n), title: `${name}: ${p.energy === 0 ? "no" : p.energy} energy`, line: `${does}${throwsLine(p.cinders)}${burnsLine(burns(n))}`, hotkey };
  };
  return {
    end: { key: live ? ends.endTurn : null, energy: 0, cinders: 0, why: null, burns: burns("end"), title: "End turn", line: `${END_TURN_LINE}${burnsLine(burns("end"))}`, hotkey: "E" },
    highball: pull("highball", "Highball", HIGHBALL_LINE, "H"),
    wide: pull("wide", "Wide open", WIDE_LINE, "W"),
  };
}

/** The toggle of the turn's working (ahead.tsx): what each carriage does, and how each hit on Daisy comes down. */
function Details(props: { readonly on: boolean; readonly onToggle: () => void; readonly style?: CSSProperties }) {
  const tip = useTip({ title: props.on ? "Hide the details" : "Show the details", line: "What each carriage will do this turn, and what your Block and your carriages take of each hit." });
  return (
    <button type="button" {...tip} data-control={CONTROL.details} aria-pressed={props.on} onClick={props.onToggle} style={{ minHeight: 34, padding: "2px 12px", fontSize: "var(--fs-md)", ...(props.on ? { boxShadow: "0 0 0 3px var(--game-ring)" } : {}), ...props.style }}>
      DETAILS
    </button>
  );
}

/**
 * Whether the page shows the turn the engine's legal actions are for: the replay has folded in the newest turn. A
 * control of the next turn waits for it. Regression (T7 r1 p1, looker-screen 10): after END TURN at 0 energy the next
 * turn's HIGHBALL (cost 2) stood beside a gauge that still read 0, while the foes' turn played.
 */
export function onNewestTurn(m: Pick<Props["model"], "obs" | "view">): boolean {
  const newest = encounterOf(m.obs);
  const shown = m.view?.inner.encounter ?? null;
  return newest !== null && shown !== null && newest.turn === shown.turn;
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
  const [peek, setPeek] = useState<number | null>(null);
  const touched = useRef(false);
  // On a phone: the card a tap only shows (one that can't go anywhere now), and the hand card being slid.
  const [read, setRead] = useState<number | null>(null);
  const kind = useInputKind();
  const dragged = useDragged();
  // What the pointer rests on, and the card held over a carriage (dragged there, or picked and pointed there): the turn
  // the page shows follows them (ahead.tsx `shownAhead`).
  const [rest, setRest] = useState<Rest | null>(null);
  /** How tall each foe's plate is drawn, by its uid. */
  const [tall, setTall] = useState<Readonly<Record<number, number>>>({});
  const [reads, setReads] = useState<Notch | null>(null);
  const [pointedLay, setPointedLay] = useState<number | null>(null);
  const [pointedPlay, setPointedPlay] = useState<ActionKey | null>(null);
  const sayingAt = useRef<{ readonly text: string; readonly at: Rect & { readonly px?: number; readonly lines?: readonly Said[] } } | null>(null);
  const over = useSyncExternalStore(drags.subscribe, overOf, overOf);
  const present = useContext(PresenceContext);
  const taught = useTaught();
  const hurry = useHurry(taught, m.shell.busy);
  const stood = useRef<readonly { readonly turn: number; readonly lessons: readonly Lesson[] }[]>([]);
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = layoutOfModel(m, box, aspectOf);
  const aboard = new Map((l?.foes ?? []).flatMap((f) => (f.place.at === "aboard" ? [[f.place.flatcar, f.uid] as const] : [])));
  const held = presentedHand(m);
  // The train's own parts wait, as a figure's plate does, until the train stands in its place (a fight opens with the
  // camera drawing back to it: rail/scenery.ts).
  const trainIn = arrivedStyle(useArrived(FIG.engine));
  // A lesson that still stood as its turn was ended is told; one a play took away before (the energy spent) comes again.
  const turnNow = m.view?.inner.encounter?.turn ?? null;
  useEffect(() => {
    for (const s of stood.current) if (turnNow !== null && s.turn < turnNow) s.lessons.forEach(taught.tell);
    stood.current = stood.current.filter((s) => s.turn === turnNow);
  }, [turnNow]);
  useEffect(() => () => stood.current.forEach((s) => s.lessons.forEach(taught.tell)), []);
  if (o === null || enc === null || l === null || held === null) return null;
  const phone = isPhoneLayout(l) ? l : null;
  const v = m.view?.inner.encounter ?? null;
  const run = o.inner.run;
  const alone = o.start !== undefined;
  /** The deck the run keeps: the Cinders a highball throws are gone when the fight ends. */
  const deck = keptDeck(run.deck).length;
  const fight = o.fight;
  const aim = m.aim;
  const aimPlays = aim === null ? [] : playsOf(m.legal, aim);
  const aimLays = aim === null ? [] : laysOf(m.legal, aim);
  const ends = endsOf(m.legal);
  const hp = m.view?.inner.hp ?? run.hp;
  const act = (key: ActionKey) => send({ kind: "act", key });
  const pick = (uid: number) => {
    const plays = playsOf(m.legal, uid);
    if (plays.length + laysOf(m.legal, uid).length > 0) send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  };
  // `ghost`: on a phone, the small card a slid tab carries (phone/band.tsx `TAB_GHOST`), and its drop's phone rule.
  const drag = (uid: number) => (e: PointerEvent<HTMLElement>, ghost?: Rect) => {
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: ghost ?? designRect(e.currentTarget),
      blocked: () => m.shell.replayKind === "other",
      onDrop: (card, target) => {
        if (phone !== null) {
          const d = phoneDrop(m.legal, card, target, aboard);
          if (d.t === "act") act(d.key);
          if (d.t === "aim") send({ kind: "local", msg: { t: "aim", card } });
          return d.t === "none" ? "none" : "taken";
        }
        const key = dropKey(m.legal, card, target, aboard);
        if (key === null) return "none";
        act(key);
        return "taken";
      },
    });
  };
  const slots = l.slots(held.hand.length);
  const peekUid = peek ?? aim;
  const peekAt = peekUid === null ? -1 : held.hand.findIndex((x) => x.uid === peekUid);
  const peeked = peekAt < 0 || slots[peekAt]?.spine !== true ? null : { card: held.hand[peekAt]!, slot: slots[peekAt]! };
  // Where the picked card stands, for its line (LN4015): lifted where its whole face is over a fanned row.
  const picked = aim === null ? undefined : slots[held.hand.findIndex((x) => x.uid === aim)];
  const aimSlot = picked === undefined ? null : { ...picked, y: picked.y - (peeked?.card.uid === aim ? PEEK_LIFT : 0) };
  // A choice from the hand the engine waits on (a card to put on top, to exhaust): the hand's cards answer it.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  // On a phone a card's sheet stands over the bar from the money on (PhoneParts); the day's item, under it, is not drawn,
  // so no sliver of its flag shows at the sheet's edge.
  const sheetUp = phone !== null && ((choice === null && held.hand.some((h) => h.uid === (aim ?? read))) || m.details === true);
  const done = m.legal.find((x) => x.action.t === "inner" && x.action.action.t === "doneChoosing")?.key ?? null;
  const cars = flatcarCards(m);
  const foes = new Map(foesOf(enc, m.brief).map((e) => [e.uid as unknown as number, e]));
  const drops = dropsOf(l);
  const energy = v === null || v.turn === 0 || fight === null ? null : Math.max(0, v.energy - fight.reserved);
  const aimedName = aim === null ? "" : (held.hand.find((h) => h.uid === aim)?.name ?? "the card");
  const aimGround = aimPlays.find((p) => p.target === null)?.key ?? null;
  /** Who a card's plays aim at, by name: its one foe; "a foe" for several; null for a card with no foe to aim at. */
  const targetName = (plays: readonly { readonly target: number | null }[]): string | null => {
    const ts = [...new Set(plays.flatMap((p) => (p.target === null ? [] : [p.target])))];
    return ts.length === 0 ? null : ts.length === 1 ? (foes.get(ts[0]!)?.name ?? "the foe") : "a foe";
  };
  const coupledNow = cars.filter((f) => f.coupled !== null).length;
  const arrestor = o.inner.run.relics.some((r) => String(r.relic) === "spark_arrestor");
  const heldAt = over !== null ? flatcarOfDrop(over[1]) : pointedLay;
  const heldCard = over !== null ? over[0] : aim;
  const heldPlay = over !== null ? playDropped(m.legal, over[0], over[1], aboard, phone !== null) : aimPlays.some((p) => p.key === pointedPlay) ? pointedPlay : null;
  // The foes a press sets the train's sight on, while no card is held.
  const aims = aim === null && dragged === null && choice === null && onNewestTurn(m) ? aimsOf(m.legal) : new Map<number, ActionKey>();
  const heldOver: HeldOver | null = heldAt !== null && heldCard !== null && layOf(m.legal, heldCard, heldAt) !== null ? { lay: { card: heldCard, flatcar: heldAt } } : heldPlay === null ? null : { play: heldPlay };
  // A sight moved is the turn as it stands: the foe rested on is one like another again.
  const rests: Rest | null = rest?.on === "foe" && rest.sight === true && !aims.has(rest.uid) ? { on: "foe", uid: rest.uid } : rest;
  const turn = shownAhead(m, rests, heldOver, (n) => cars[n - 1]?.coupled != null);
  /** What the card held does at once, where it is held over a foe or the ground. */
  const now = heldPlay !== null && turn !== null && "now" in turn ? (turn as PlayAhead).now : null;
  const notches = notchesOf(fight, ends, onNewestTurn(m));
  const foeNames = placedNames(foes, l);
  const nameOfFoe = (uid: number): string => foeNames.get(uid) ?? (turn?.arrives.some((x) => x.foe === uid) === true ? (game.content.enemies[turn.arrives.find((x) => x.foe === uid)!.key as never] as { readonly name: string } | undefined)?.name ?? "a foe" : "a foe");
  const pointing = (key: ActionKey) => (on: boolean) => setPointedPlay((was) => (on ? key : was === key ? null : was));
  const resting = (r: Rest) => (on: boolean) => setRest((was) => (on ? r : was !== null && JSON.stringify(was) === JSON.stringify(r) ? null : was));
  const details = m.details === true;
  const comes = turn !== null && details ? comesOf(turn, nameOfFoe) : [];
  /** A carriage Drag holds now, or will hold from next turn's pass; null for one it does not. */
  const heldBy = (f: FlatcarCards): "now" | "then" | null => (f.coupled?.sits === "drag" ? "now" : turn !== null && turn.sitsOut.includes(f.flatcar) && (f.coupled !== null || f.marked !== null) ? "then" : null);
  // Who stands on which car, and the cars the last step took off.
  const boarders = new Map(l.foes.flatMap((f) => (f.place.at === "aboard" ? [[f.place.flatcar, foes.get(f.uid)?.name ?? "A foe"] as const] : [])));
  const lostNow = new Map((m.lost ?? []).map((x) => [x.flatcar, x]));
  const cardName = (uid: number | null): string => (uid === null ? "Its card" : (o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)?.name ?? "Its card"));
  // The cards on the Hangman's hook, by name (the train's view), and each one's kind for its picture.
  const hook = fight?.train.hook ?? [];
  const hookKinds = hook.map((name) => (o.inner.run.deck.find((c) => c.name === name)?.card as string | undefined) ?? null);
  const hangman = [...foes.values()].some((x) => foeRole(String(x.enemy)) === "hangman");
  const plateOf = (e: EnemyView, place: FoePlace) => {
    const uid = e.uid as unknown as number;
    const p = placed(enemyPlate(e, v, enc.intentsHidden || e.intentHidden === true, hook, turn, hangman), place);
    const why = fight?.unreached[String(uid)];
    return { ...p, tip: `${p.tip ?? ""}${burntLine(turn, uid)}${why === undefined ? "" : ` ${why}`}` };
  };
  /** Where what each foe means to do is drawn, by foe. */
  const meant = new Map(
    l.foes.flatMap((f) => {
      const e = foes.get(f.uid);
      if (e === undefined) return [];
      return [[f.uid, f.intent.w === undefined ? chipsAt(f.intent, plateOf(e, f.place).intent?.chips.length ?? 1, phone === null ? CHIP_W : PHONE.tap) : chipsAt(f.intent, 1, f.intent.w)] as const];
    }),
  );
  // The flatcars a hand card pointed at could be laid on, ringed while it is pointed at (a picked card's are LAY HERE's).
  const pointed = aim === null && peek !== null && choice === null ? new Set(laysOf(m.legal, peek).map((x) => x.flatcar)) : new Set<number>();
  // The fight's opening line, said over the open ground through its first turn (said.ts; T7 r1 verifier finding 1).
  // Nobody speaks over an empty line: it waits for the first foe to stand there, drawn, as the fight does.
  // A boss says his line as he comes alongside, before the train runs (views.tsx `waits`), and the crew answer him on the
  // first turn. A foe that falls with something to say says it over everything else.
  const caseId = enc.case.id as string;
  const met = metBefore(o.inner, enc.case.name);
  // The foe the sight stands on: where the player set it, else the weakest the train can reach (mechanics/train/aim.ts).
  const sighted = fight?.aim ?? null;
  const stands = (uid: number): boolean => present === null || present.has(FIG.foe(uid));
  const answer = v?.turn === 1 ? answerOf(caseId) : [];
  // A phone has room for one of them at a time: the boss's line while the train waits on it, then what is said back.
  const opening = m.saying !== undefined ? [m.saying] : v === null || sceneOver(m) !== null || v.turn > 1 || !v.enemies.some((e) => stands(e.uid as number)) ? [] : phone !== null && answer.length > 0 ? answer : [...openingOf(caseId, met), ...answer];
  // Under her plate, and left of it as far as keeps it off the first foe right of her, never over one left of her; where
  // that has no room, past the last foe, if the ground has.
  const onGround = l.foes.filter((f) => f.place.at !== "aboard");
  const comesFrom = Math.max(16, ...onGround.filter((f) => f.feet.x < l.hero.plate.x).map((f) => f.box.x + f.box.w + 8));
  const comesTo = Math.min(...onGround.filter((f) => f.feet.x >= l.hero.plate.x).map((f) => f.box.x));
  const comesW = comesWidth(comes);
  const comesPast = Math.max(16, ...onGround.map((f) => f.box.x + f.box.w + 8));
  const comesAt = { x: comesTo - 8 - comesW < comesFrom && comesPast + comesW <= l.stage.w - 16 ? comesPast : Math.max(comesFrom, Math.min(l.hero.plate.x, comesTo - 8 - comesW)), y: l.hero.plate.y + l.hero.plate.h + 8, w: comesW };
  const room: (Rect & { readonly px?: number; readonly lines?: readonly Said[] }) | null = opening.length === 0 ? null : phone !== null ? phoneCaptionRoom(phone, opening, o.inner.run.relics.length) : captionRoom(l, comes.length === 0 ? [] : [{ ...comesAt, h: comesHeight(comes.length) }]);
  // What a foe says as it falls stays where it began to be said. Regression (a player's run, 2026-12-22): the Devil's last
  // line jumped across the screen as he left it, his place no longer being kept clear.
  if (m.saying === undefined) sayingAt.current = null;
  else if (room !== null && sayingAt.current?.text !== m.saying.text) sayingAt.current = { text: m.saying.text, at: room };
  const captionAt = m.saying === undefined ? room : (sayingAt.current?.at ?? room);
  const onBar = captionAt !== null && captionAt.y < l.bar.h;
  const undos = useSnap().shell.undoDepth;
  // Lines from the carriage rested on to what it hits, or from every carriage that hits the foe rested on.
  const lines = turn === null || phone !== null ? [] : workLines(turn, rests, cars, l);
  const lever = phone === null ? leverPlace(box.size) : phone.phone.lever;
  // What stands on the ground that a lesson's line may not cover.
  const drawn: readonly Rect[] = [l.hero.plate, l.hero.box, l.heat, l.drag, ...l.foes.flatMap((f) => [f.plate, intentRect(f.intent)]), ...l.cars.map((c) => c.chip), ...(captionAt === null ? [] : [captionAt]), ...(comes.length === 0 ? [] : [{ ...comesAt, h: comesHeight(comes.length) }])];
  // The sight's line waits for a carriage that hits: until then a press on a foe changes no number.
  const hits = fight?.end?.cars.some((w) => w.deals.length > 0) === true;
  const lessons = m.ending !== undefined || choice !== null || !onNewestTurn(m) || taught.off ? [] : lessonsOf({ told: taught.told, l, phone, lever: ends.highball === null ? null : lever, box: box.size, aims: hits ? [...aims.keys()] : [], drawn, handTo: phone === null ? l.hand.x + Math.max(0, ...slots.slice(0, held.hand.length).map((x) => x.x + x.w)) : null });
  if (turnNow !== null && m.ending === undefined && onNewestTurn(m)) stood.current = [...stood.current.filter((s) => s.turn !== turnNow), { turn: turnNow, lessons: lessons.map((x) => x.lesson) }];
  return (
    // No drag selects the page's text (T7 r1 p1, first-timer 18: a drag from the gap between two hand cards did).
    <div data-region="fight" style={{ position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none" }}>
      <RunBar
        style={{ ...at(l.bar), zIndex: BAR_LAYER }}
        left={
          <>
            {/* One fight by itself (start.tsx) is on no chart and has no shop after it. */}
            {!alone && <BarItem glyph="gold" n={run.gold} valueOf={VALUE.gold} label={`Money ${run.gold}`} tip={{ title: `Money: ${run.gold}`, line: "Spent at the Cash Cow between fights." }} />}
            {!sheetUp && !alone && <BarItem glyph="on" n={`${run.day}/${DAYS}`} valueOf={undefined} label={`Day ${run.day} of ${DAYS}`} tip={whereTip(run.act, run.day, enc.case.name)} />}
          </>
        }
        right={
          <>
            {/* A line said on the bar takes the room of both, for as long as there is nothing to undo. */}
            {phone !== null && turn !== null && !onBar && <Details on={details} onToggle={() => send({ kind: "local", msg: { t: "details", on: !details } })} style={{ minHeight: PHONE.tap, padding: "0 8px", fontSize: 13 }} />}
            {phone !== null && !(onBar && undos === 0) && <UndoButton style={{ minWidth: PHONE.tap, minHeight: PHONE.tap }} />}
            <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck ${deck}`} control={CONTROL.deck} onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own." }} />
            <Held o={o.inner} />
          </>
        }
        variant={run.tuning?.name ?? null}
      />
      {phone !== null && <PhoneIntroRoom />}
      {/* Where a card is dropped: the stage (a play with no target), each flatcar (a lay), each foe (a play at it). Drawn in this order: the last drawn takes a point two share. */}
      {drops.map((d) => (
        <div key={d.name} data-drop={d.name} aria-hidden="true" style={{ ...at(d.rect), pointerEvents: "none" }} />
      ))}
      <div data-aim="stage" aria-hidden="true" style={{ ...at(stageAim(l)), pointerEvents: "none" }} />
      {aim === null && choice === null && <StageWords l={l} foe={(uid) => foes.get(uid)} plateOf={plateOf} />}
      {l.foes.map((f) => {
        const [e, key] = [foes.get(f.uid), aims.get(f.uid)];
        return e === undefined || key === undefined ? null : <AimSight key={f.uid} foe={e} line={plateOf(e, f.place).tip} actionKey={key} rect={phone === null ? f.box : pressed(f.box)} onRest={resting({ on: "foe", uid: f.uid, sight: true })} onAim={() => taught.tell("sight")} />;
      })}
      {/* A picked card with no foe to aim at: a press on the open ground plays it, as a drop there does. */}
      {aimGround !== null && <PlayHere card={aimedName} actionKey={aimGround} rect={stageDrop(l)} onRest={pointing(aimGround)} />}
      {/* What the turn leaves everyone with is on their plates: no tooltip stands over one (ui/Tip.tsx `placeTip`). */}
      {[l.hero.plate, ...l.foes.map((f) => f.plate)].map((r, i) => <span key={i} data-tip-clear="" aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />)}
      <Plate plate={heroPlate(o.inner, enc, v, hp, turn)} name="Daisy" rect={l.hero.plate} style={PLATE_LAYER} {...(phone === null ? {} : { u: PHONE.u })} />
      {captionAt !== null && (
        <Captions
          lines={captionAt.lines ?? opening}
          words="line"
          style={{ position: "absolute", left: captionAt.x, top: captionAt.y, width: captionAt.w, alignItems: "flex-start", ...(captionAt.y < l.bar.h ? { minHeight: captionAt.h, justifyContent: "center" } : {}), zIndex: captionAt.y >= l.bar.h ? "var(--z-live)" : `calc(${BAR_LAYER} + 1)`, ...(phone === null ? { ["--fs-lg" as string]: m.saying !== undefined && !alone ? "var(--fs-xl)" : "var(--fs-md)" } : { ["--fs-lg" as string]: `${captionAt.px ?? PHONE_CAPTION.px}px`, ["--fs-sm" as string]: `${captionNamePx(captionAt.px ?? PHONE_CAPTION.px)}px` }) } as CSSProperties}
        />
      )}
      {l.foes.map((f) => {
        const e = foes.get(f.uid);
        if (e === undefined) return null;
        const key = aimPlays.find((k) => k.target === f.uid)?.key ?? null;
        const plate = plateOf(e, f.place);
        // On a desk its plate takes the press too; on a phone a tap on the plate explains it.
        const sightKey = phone === null ? (aims.get(f.uid) ?? null) : null;
        const eyed = rests?.on === "foe" && rests.uid === f.uid && rests.sight === true;
        const never = neverActs(turn, f.uid);
        const falls = turn?.foes[String(f.uid)]?.falls != null;
        const struck = meant.get(f.uid)!;
        const plateAt = phone === null ? f.plate : plateOver(f.plate, phone.phone.band, tall[f.uid] ?? f.plate.h);
        return (
          <div key={f.uid} {...(phone !== null && key !== null ? { [HELD_AT]: "" } : {})} onPointerEnter={() => resting({ on: "foe", uid: f.uid })(true)} onPointerLeave={() => resting({ on: "foe", uid: f.uid })(false)}>
            {falls && !m.shell.busy && stands(f.uid) && <FallsMark uid={f.uid} rect={f.box} />}
            {/* A foe that falls before it can act: what it meant to do is struck out. */}
            <span data-never-acts={never ? f.uid : undefined} style={{ opacity: never ? 0.4 : 1 }}>
              <Meant name={e.name} figure={plate.figure} intent={plate.intent} at={f.intent} u={phone === null ? 1 : PHONE.u} />
            </span>
            {never && <span aria-hidden="true" style={{ position: "absolute", left: struck.x - 4, top: struck.y + struck.h / 2 - 1, width: struck.w + 8, height: 4, borderRadius: 2, background: "var(--game-devil)", pointerEvents: "none", zIndex: "calc(var(--z-live) + 1)" }} />}
            {(eyed || sighted === f.uid) && enc.enemies.length > 1 && stands(f.uid) && <Sight plate={plateAt} x={sightX(plateAt, [...meant.values()], WAY.has(String(e.enemy)))} line={AIM_RULE} ghost={eyed ? "to" : rests?.on === "foe" && rests.sight === true ? "from" : null} press={phone === null ? SIGHT : PHONE.tap} />}
            {WAY.has(String(e.enemy)) && <InTheWay plate={plateAt} line={WAY_RULE} press={phone === null ? SIGHT : PHONE.tap} />}
            {!m.shell.busy && <BurntAfter uid={f.uid} plate={plateAt} a={turn} u={phone === null ? 1 : PHONE.u} />}
            {now?.foes[String(f.uid)] !== undefined && <NowHit n={now.foes[String(f.uid)]!.took} sure={now.foes[String(f.uid)]!.sure} over={f.box} />}
            {/* Its press moves the sight as the figure's does, so a rest on it says what the figure's does. */}
            <span style={{ display: "contents" }} {...(sightKey === null ? {} : { onPointerEnter: () => setRest({ on: "foe", uid: f.uid, sight: true }), onPointerLeave: () => setRest({ on: "foe", uid: f.uid }), onClick: () => taught.tell("sight") })}>
              <Measured onHeight={(h) => setTall((t) => (t[f.uid] === h ? t : { ...t, [f.uid]: h }))}>
                <Plate plate={sightKey === null ? plate : { ...plate, tip: `${plate.tip} ${AIM_HERE.mouse}` }} name={e.name} rect={plateAt} actionKey={key ?? sightKey} style={phone !== null && key !== null ? PLATE_HELD_AT : PLATE_LAYER} {...(phone === null ? {} : { u: PHONE.u })} />
              </Measured>
            </span>
            {hook.length > 0 && foeRole(String(e.enemy)) === "hook" && <HookLoad names={hook} kinds={hookKinds} rect={hookLoadRect(plateAt, hook.length, phone === null ? undefined : PHONE.tap)} />}
          </div>
        );
      })}
      {/* The train's parts: each card on its car, the next to fire ringed; a picked card's flatcars, each a press that lays it. */}
      {cars.map((f) => {
        const spot = l.cars[f.flatcar - 1];
        if (spot === undefined) return null;
        // A card marked over a coupled one stands over its chip, its number clear of the chip under it.
        const top = f.marked ?? f.coupled;
        const gone = top === null ? null : goneAt(turn, top.uid, f.marked === null ? f.coupled!.alight : null);
        const alight = f.marked === null && f.coupled?.alight != null;
        const raised = f.coupled !== null && f.marked !== null ? { ...spot.chip, y: Math.max(l.bar.h + 2, spot.chip.y - spot.chip.h - NUMBER.over - 4) } : spot.chip;
        return (
          <div key={f.flatcar} style={trainIn}>
            {/* On a phone a finger's size at least about its middle: ten flatcars at 750 by 340 stood 43.5 wide, 43 tall at 712 by 300 (last-train-phone verify r1). */}
            {f.coupled === null && f.marked === null && aim === null && <FreeFlatcar flatcar={f.flatcar} rect={phone === null ? spot.drop : pressed(spot.drop)} lit={pointed.has(f.flatcar)} />}
            {f.coupled !== null && f.coupled.kind !== null && !hasOwnCar(f.coupled.kind) && <CarLoad flatcar={f.flatcar} card={f.coupled} car={spot.box} />}
            {f.coupled !== null && f.coupled.sits !== null && <SitsOut flatcar={f.flatcar} rect={spot.box} />}
            {f.coupled !== null && <CoupledChip f={f} card={f.coupled} rect={spot.chip} boarder={boarders.get(f.flatcar) ?? null} work={`${f.marked === null ? goneLine(gone, alight) : ""}${turn === null ? "" : workLine(turn.cars, f.coupled.uid, nameOfFoe)}`} held={f.marked === null ? heldBy(f) : null} onRest={resting({ on: "carriage", flatcar: f.flatcar })} />}
            {f.coupled === null && f.marked === null && lostNow.get(f.flatcar) !== undefined && <LostCar lost={lostNow.get(f.flatcar)!} card={cardName(lostNow.get(f.flatcar)!.card)} onHook={hook.includes(cardName(lostNow.get(f.flatcar)!.card))} rect={spot.chip} />}
            {f.marked !== null && <MarkedChip f={f} card={f.marked} rect={raised} work={`${goneLine(gone, false)}${turn === null ? "" : workLine(turn.cars, f.marked.uid, nameOfFoe)}`} held={heldBy(f)} onRest={resting({ on: "carriage", flatcar: f.flatcar })} />}
            {gone !== null && <GoneMark at={gone} now={alight} chip={raised} length={spot.drop.w} />}
            {alight && <PlainFire car={spot.box} />}
            {top !== null && <CowsMark n={f.coupled?.cows ?? 0} chip={raised} />}
            {turn !== null && top !== null && (details || heldAt === f.flatcar || (rest?.on === "carriage" && rest.flatcar === f.flatcar)) && <CarriageWork chips={workOf(turn.cars, heldAt === f.flatcar && heldCard !== null ? heldCard : top.uid)} over={raised} gap={10} under={phone !== null} />}
            {turn !== null && top === null && heldAt === f.flatcar && heldCard !== null && <CarriageWork chips={workOf(turn.cars, heldCard)} over={raised} gap={10} under={phone !== null} />}
          </div>
        );
      })}
      {aimLays.map((x) => {
        const spot = l.cars[x.flatcar - 1];
        return spot === undefined ? null : <LayHere key={x.flatcar} name={aimedName} on={cars.find((f) => f.flatcar === x.flatcar)?.coupled?.name ?? null} uid={aim!} flatcar={x.flatcar} actionKey={x.key} rect={spot.drop} over={phone !== null} onRest={(on) => setPointedLay((n) => (on ? x.flatcar : n === x.flatcar ? null : n))} />;
      })}
      {fight !== null && v !== null && <TrainCount glyph="heat" n={v.turn === 0 ? 0 : fight.train.heat} valueOf={VALUE.heat} rect={l.heat} style={trainIn} after={turn === null ? null : countAfter(fight.train.heat, turn.heat)} ink="var(--game-heat)" title="Heat" line={HEAT_LINE} />}
      {/* A picked card's foes, each a press that plays it there (on a phone its plate too: HELD_AT_RULE). */}
      {aim !== null &&
        drops.flatMap((d) => {
          const p = aimPlays.find((x) => x.target !== null && DROP.foe(x.target) === d.name);
          return p === undefined ? [] : [<AimAt key={d.name} card={aimedName} foe={foes.get(p.target!)?.name ?? "the foe"} actionKey={p.key} rect={withCarriage(d.rect, l, p.target!, aimLays)} over={phone !== null} onRest={pointing(p.key)} />];
        })}
      {phone !== null && aim !== null && aimPlays.some((x) => x.target !== null) && <style>{HELD_AT_RULE}</style>}
      {fight !== null && v !== null && (fight.train.drag > 0 || (turn !== null && turn.drag > 0)) && <TrainCount glyph="drag" n={fight.train.drag} valueOf={VALUE.drag} rect={l.drag} style={trainIn} after={turn === null ? null : countAfter(fight.train.drag, { n: turn.drag, sure: !turn.daisy.unseen })} ink="var(--game-drag)" title="Drag" line={DRAG_LINE} />}
      {phone !== null && (
        <PhoneParts
          l={phone}
          m={m}
          held={held}
          energy={energy}
          full={enc.energyPerTurn}
          cinders={fight !== null && fight.ash !== null && fight.ash.cinders > 0 ? fight.ash.cinders : null}
          choice={choice}
          done={done}
          next={turn?.next ?? null}
          comes={details ? comes : null}
          onDetails={() => send({ kind: "local", msg: { t: "details", on: false } })}
          cards={held.hand.map((h): TabCard => {
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "inner" && x.action.action.t === "chooseCard" && x.action.action.card === (h.uid as never))?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const lays = choice === null ? laysOf(m.legal, h.uid) : [];
            return { card: h, can: plays.length + lays.length > 0, chosen, says: choice === null ? costSays(h, plays) : choiceSays(h.uid, chosen), line: heldTabLine(h.text, plays.length + lays.length > 0 || chosen !== null) };
          })}
          aim={aim}
          read={read}
          dragged={dragged}
          drops={drops}
          onTap={(uid) => {
            const can = playsOf(m.legal, uid).length + laysOf(m.legal, uid).length > 0;
            setRead(can || read === uid ? null : uid);
            if (can) pick(uid);
            else if (aim !== null) send({ kind: "local", msg: { t: "drop" } });
          }}
          onDown={(uid) => (playsOf(m.legal, uid).length + laysOf(m.legal, uid).length > 0 ? drag(uid) : undefined)}
          onClose={() => {
            setRead(null);
            if (aim !== null) send({ kind: "local", msg: { t: "drop" } });
          }}
        />
      )}
      {phone === null && (
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0 }}>
        {/* The band's ground, out to the window's sides under the land (StageTable.bleeds). */}
        <div aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: -(props.box.bleed?.left ?? 0), right: -(props.box.bleed?.right ?? 0), background: "var(--game-band)", borderTop: "var(--stroke-hair) solid var(--line)" }} />
        <div className="col" style={{ position: "absolute", left: 14, top: 14, gap: 10 }}>
          <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
            <Gauge n={energy} full={enc.energyPerTurn} />
            {turn !== null && <NextTurn of="energy" n={turn.next.energy} />}
          </span>
          <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
            <Counter glyph="draw" n={held.draw} title="Draw pile" name={PILE_NAMES.draw} line="Cards still to draw." valueOf={VALUE.draw} zone={ZONE.draw} />
            {turn !== null && <NextTurn of="draw" n={turn.next.draw} />}
            <Counter glyph="discard" n={held.discard} title="Discard pile" name={PILE_NAMES.discard} line="Played and spent cards." valueOf={VALUE.discard} zone={ZONE.discard} />
          </span>
          {/* The Cinders held and the ones coming on one row, clear of DETAILS under them. Regression (a player's run,
              2026-12-22): on two rows the second stood behind the button, only the top of its number showing. */}
          <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
            {fight !== null && fight.ash !== null && fight.ash.cinders > 0 && <Counter glyph="cinder" glyphInk="var(--game-cinder)" n={fight.ash.cinders} title="Cinders" line="Cinders thrown onto your draw. A Cinder can't be played; it can be laid as a dead carriage." valueOf={VALUE.cinders} />}
            {turn !== null && turn.cinders > 0 && <CindersComing n={turn.cinders} beside={fight !== null && fight.ash !== null && fight.ash.cinders > 0} />}
          </span>
        </div>
        {/* Its own stacking context: the fan's order and the peek over it stay under the page's panels, drawers and tips. */}
        <div data-zone={ZONE.hand} style={{ position: "absolute", left: l.hand.x, top: l.hand.y - l.bandTop, width: l.hand.w, height: l.hand.h, isolation: "isolate" }}>
          {slots.map((r, i) => {
            const h = held.hand[i];
            if (h === undefined) return null;
            const place = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, zIndex: i + 1 } as const;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "inner" && x.action.action.t === "chooseCard" && x.action.action.card === (h.uid as never))?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const lays = choice === null ? laysOf(m.legal, h.uid) : [];
            const face = <Card face={faceOf(h)} w={r.w} h={r.h} zone={ZONE.hand} playable={choice === null ? h.playable || lays.length > 0 : chosen !== null} kindWord={false} textLeast={r.w > SLOT.w ? SLOT_WORDS : undefined} tips selected={aim === h.uid} spine={r.spine} inSight={r.inSight} says={choice === null ? costSays(h, plays) : choiceSays(h.uid, chosen)} onPointerDown={plays.length + lays.length > 0 ? drag(h.uid) : undefined} />;
            const fan = { "data-fan": "hand" };
            const control =
              choice !== null ? (
                <ActionButton actionKey={chosen} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : (
                <AimButton card={h} plays={plays.length} lays={lays.length} aimed={aim === h.uid} line={handLine({ plays: plays.length, target: targetName(plays), lays: lays.length, over: lays.filter((x) => x.over === true).length, highball: playsHighball(String(h.card), h.tier), cinders: handCinders(String(h.card), h.tier, coupledNow, arrestor), coupled: coupledNow, aimed: aim === h.uid, dead: deadCar(String(h.card)), touch: kind === "touch" })} onPick={() => pick(h.uid)} style={style} attrs={fan}>
                  {face}
                </AimButton>
              );
            return (
              <div
                key={h.uid}
                data-cant={choice === null && plays.length + lays.length === 0 && h.cost !== null ? "true" : undefined}
                style={place}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(h.uid)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setPeek((p) => (p === h.uid ? null : p))}
                onFocus={() => setPeek(h.uid)}
                onBlur={() => setPeek((p) => (p === h.uid ? null : p))}
                onPointerDownCapture={(e) => (touched.current = e.pointerType === "touch")}
                onClickCapture={(e) => {
                  if (e.detail === 0 || !r.spine || !touched.current || aim === h.uid || choice !== null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  send({ kind: "local", msg: { t: "aim", card: h.uid } });
                }}
              >
                {control}
                {choice === null && plays.length + lays.length === 0 && h.cost !== null && <CantMark w={r.w} />}
              </div>
            );
          })}
          {peeked !== null && <Peek card={peeked.card} slot={peeked.slot} room={l.hand.w} />}
          {aimSlot !== null && <WhereItGoes card={aimSlot} room={l.hand.w} />}
        </div>
        {choice !== null && <ChoicePrompt choice={choice} />}
        <Details on={details} onToggle={() => send({ kind: "local", msg: { t: "details", on: !details } })} style={{ position: "absolute", left: 14, bottom: 14 }} />
        {done !== null && <span style={{ position: "absolute", right: 20, bottom: 24 }}><Done actionKey={done} /></span>}
        <span style={{ position: "absolute", left: undoPlace(lever).x, top: undoPlace(lever).y - l.bandTop }}>
          <UndoButton named style={{ minWidth: 44, minHeight: 40, padding: "2px 3px", fontSize: 13 }} />
        </span>
      </div>
      )}
      {/* The lever stands while no choice waits; its rim over the band's edge, under every plate and count. */}
      {choice === null && done === null && (
        <Lever
          at={lever}
          phone={phone !== null}
          notches={notches}
          pulled={m.ending ?? null}
          lit={rest?.on === "lever" && rest.turn === enc.turn ? rest.notch : null}
          onRest={(notch, on) => resting({ on: "lever", notch, turn: enc.turn })(on)}
          onRead={setReads}
          hurry={hurry}
        />
      )}
      {phone !== null && reads !== null && <PhoneNotch face={notches[reads]} />}
      {lessons.map((x) => <Ticket key={x.lesson} {...x} {...(phone === null ? {} : { px: 13 })} />)}
      {lessons.length === 0 && phone === null && taught.told.includes("lever") && choice === null && lever.hub.x - 201 * lever.k - (l.hand.x + Math.max(0, ...slots.slice(0, held.hand.length).map((x) => x.x + x.w))) >= REMINDER.w + 2 * REMINDER.gap && <Reminder right={box.size.w - (lever.hub.x - 201 * lever.k) + REMINDER.gap} bottom={34} />}
      {phone === null && now !== null && <NowBlock gained={now.block.gained} plate={l.hero.plate} />}
      {comes.length > 0 && phone === null && <Comes rows={comes} rect={comesAt} />}
      <WorkLines lines={lines} w={box.size.w} h={box.size.h} />
      <DropRing legal={m.legal} drops={drops} aboard={aboard} loaded={new Set(cars.flatMap((f) => (f.coupled !== null || f.marked !== null ? [f.flatcar] : [])))} />
      <DragLayer
        faceOf={(uid) => {
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined ? null : faceOf(h);
        }}
      />
    </div>
  );
}

/** The Cinders this turn throws, by the draw pile they land on. */
function CindersComing(props: { readonly n: number; readonly beside: boolean }) {
  const tip = useTip({ title: props.n === 1 ? "1 Cinder coming" : `${props.n} Cinders coming`, line: "They land on top of your draw pile at the end of this turn, so they are in your next hand." });
  return (
    <span {...tip} data-cinders-coming={props.n} role="img" aria-label={`${props.n} coming`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-lg)" }}>
      {!props.beside && <Glyph name="cinder" size={24} style={{ color: "var(--game-cinder)" }} />}
      <Then of={VALUE.cinders} text={`+${props.n}`} />
    </span>
  );
}

/** The lines the working draws: from the carriage rested on to each foe it hits, or from each carriage that hits the foe rested on. */
export function workLines(turn: TurnAhead, rest: Rest | null, cars: readonly FlatcarCards[], l: TrainLayout): readonly { readonly from: { readonly x: number; readonly y: number }; readonly to: { readonly x: number; readonly y: number } }[] {
  if (rest === null || rest.on === "lever") return [];
  const at = new Map(cars.flatMap((f) => { const c = f.marked ?? f.coupled; return c === null ? [] : [[c.uid, f.flatcar] as const]; }));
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

/** Which foe the carriages hit, in the train's own words (words.ts `train.aim`). */
const AIM_RULE = rulesAt(trainTuning(game)).find((r) => r.id === "train.aim")?.text ?? "";

/** The foes that stand in the way of the rest (their data's `inWay`), and the rule their badge says. */
const WAY: ReadonlySet<string> = new Set(Object.keys(game.content.enemies).filter((k) => foeDataOf(game, k as never)?.inWay === true));
const WAY_RULE = rulesAt(trainTuning(game)).find((r) => r.id === "train.in-the-way")?.text ?? "";

type EnemyPlate = ReturnType<typeof enemyPlate>;
/** What a foe means to do: its chips over their point; or, where the layout gives it a room of its own, one joined plate, a press on it saying them all. */
function Meant(props: { readonly name: string; readonly figure: EnemyPlate["figure"]; readonly intent: EnemyPlate["intent"]; readonly at: FoeSpot["intent"]; readonly u: number }) {
  const { intent, at: point } = props;
  const tip = useTip({ title: props.name, line: (intent?.chips ?? []).map((c) => c.tip).join(" ") }, { focusable: false });
  return (
    <div style={{ position: "absolute", left: point.x, top: point.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }}>
      <IntentRow figure={props.figure} intent={intent} u={props.u} {...(point.w === undefined ? {} : { joined: tip })} />
    </div>
  );
}

/** A foe's figure while no card is held: a press sets the train's sight on it. */
function AimSight(props: { readonly foe: EnemyView; readonly line: string; readonly actionKey: ActionKey; readonly rect: Rect; readonly onRest: (on: boolean) => void; readonly onAim: () => void }) {
  const tip = useTip({ title: props.foe.name, line: `${props.line} ${AIM_HERE[useInputKind()]}` }, { focusable: true, page: foePage(String(props.foe.enemy)) });
  return (
    <Rests onRest={props.onRest}>
      <span style={{ display: "contents" }} onClick={props.onAim}>
        <ActionButton actionKey={props.actionKey} tip={tip} control="aim-sight" style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", boxShadow: "none" }}>{null}</ActionButton>
      </span>
    </Rests>
  );
}

/** The two notches past End turn in a few words, left of the grip, once the first line has been said. */
const REMINDER = { w: 150, gap: 14 } as const;
function Reminder(props: { readonly right: number; readonly bottom: number }) {
  return (
    <span data-lever-reminder="" data-words="line" style={{ position: "absolute", right: props.right, bottom: props.bottom, width: REMINDER.w, textAlign: "right", fontSize: 13, lineHeight: 1.35, color: "var(--paper)", opacity: 0.8, pointerEvents: "none" }}>
      {LEVER_REMINDER.map((x) => (
        <span key={x} style={{ display: "block" }}>{x}</span>
      ))}
    </span>
  );
}

type LessonAt = { readonly lesson: Spoken; readonly line: string; readonly rect: Rect; readonly points: Points };

/**
 * The lessons the page says now and where their lines stand: the lever's while Highball can be paid, beside its grip
 * where the hand leaves the room, else over its rim; the sight's while there is another foe to set it on, by that foe,
 * clear of what is drawn round it. A phone has the room for one at a time.
 */
function lessonsOf(p: { readonly told: readonly Lesson[]; readonly l: TrainLayout; readonly phone: PhoneTrainLayout | null; readonly lever: LeverPlace | null; readonly box: { readonly w: number; readonly h: number }; readonly aims: readonly number[]; readonly drawn: readonly Rect[]; readonly handTo: number | null }): readonly LessonAt[] {
  const px = p.phone === null ? 15 : 13;
  /** The height a line takes in a ticket `w` wide. */
  const tall = (text: string, w: number): number => Math.ceil(text.length / Math.floor((w - 24) / (px * 0.52))) * px * 1.28 + 18;
  const out: LessonAt[] = [];
  if (p.lever !== null && !p.told.includes("lever")) {
    const at = leverRect(p.lever);
    const w = p.phone === null ? 186 : 150;
    const h = tall(LEVER_LESSON, w);
    if (p.handTo !== null && at.x - 14 - w >= p.handTo + 8) out.push({ lesson: "lever", line: LEVER_LESSON, rect: { x: at.x - 14 - w, y: p.box.h - 24 - h, w, h }, points: { side: "right", at: h - 30 } });
    else {
      const rim = leverRim(p.lever);
      const wide = Math.min(w + 40, p.box.w - rim.x + 34);
      const high = tall(LEVER_LESSON, wide);
      const over: Rect = { x: p.box.w - 10 - wide, y: rim.y - 14 - high, w: wide, h: high };
      // Higher, where a foe's intent or plate stands beside the rim.
      const under = p.l.foes.flatMap((f) => [f.plate, intentRect(f.intent)]).filter((r) => meets(r, over)).map((r) => r.y - 6 - high);
      out.push({ lesson: "lever", line: LEVER_LESSON, rect: { ...over, y: Math.min(over.y, ...under) }, points: { side: "down", at: wide - 64 } });
    }
    if (p.phone !== null) return out;
  }
  if (p.told.includes("sight")) return out;
  const line = p.phone === null ? SIGHT_LESSON.mouse : SIGHT_LESSON.touch;
  const w = p.phone === null ? 168 : 140;
  const h = tall(line, w);
  const rowW = Math.ceil(line.length * px * 0.5) + 24;
  const taken = [...p.drawn, ...out.map((x) => x.rect), ...(p.lever === null ? [] : [leverRect(p.lever)])];
  for (const uid of p.aims) {
    const f = p.l.foes.find((x) => x.uid === uid);
    if (f === undefined) continue;
    const y = f.box.y + f.box.h * 0.3;
    const rowX = Math.max(EDGE, Math.min(p.box.w - EDGE - rowW, f.feet.x - rowW / 2));
    const others = p.l.foes.filter((x) => x.uid !== uid).map((x) => x.box);
    const found = firstClear([
      { rect: { x: f.box.x - w - 12, y, w, h }, points: { side: "right", at: h / 2 - 8 } as Points },
      { rect: { x: f.box.x + f.box.w + 12, y, w, h }, points: { side: "left", at: h / 2 - 8 } as Points },
      { rect: { x: f.feet.x - w / 2, y: f.intent.y - INTENT.h - 14 - h, w, h }, points: { side: "down", at: w / 2 - 8 } as Points },
    ], [...taken, ...others], p.box)
      // Over the foes themselves, in one row, where the ground round them is full: a press goes through the line.
      ?? firstClear([{ rect: { x: rowX, y: f.box.y + 2, w: rowW, h: px * 1.28 + 18 }, points: { side: "down", at: f.feet.x - rowX - 8 } as Points }], taken, p.box);
    if (found !== null) return [...out, { lesson: "sight", line, ...found }];
  }
  return out;
}

/** The play a card let go on a drop would make, or null: a phone's open ground plays a card at its one foe (phone/band.tsx `phoneDrop`). */
function playDropped(legal: Props["model"]["legal"], card: number, drop: string, aboard: ReadonlyMap<number, number>, phone: boolean): ActionKey | null {
  const d = phone ? phoneDrop(legal, card, drop, aboard) : null;
  const key = d === null ? dropKey(legal, card, drop, aboard) : d.t === "act" ? d.key : null;
  return key !== null && playsOf(legal, card).some((p) => p.key === key) ? key : null;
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

/** A foe's drop with the carriage it stands on under it, where a picked card can go on no carriage there: a press on either plays at the foe. */
function withCarriage(r: Rect, l: TrainLayout, foe: number, lays: readonly { readonly flatcar: number }[]): Rect {
  const p = l.foes.find((f) => f.uid === foe)?.place;
  const car = p?.at === "aboard" && !lays.some((x) => x.flatcar === p.flatcar) ? l.cars[p.flatcar - 1]?.drop : undefined;
  if (car === undefined) return r;
  const x = Math.min(r.x, car.x);
  return { x, y: r.y, w: Math.max(r.x + r.w, car.x + car.w) - x, h: car.y + car.h - r.y };
}

/** The flatcar a drop names, or null. */
const flatcarOfDrop = (name: string): number | null => (/^flatcar:([1-9][0-9]*)$/.exec(name) === null ? null : Number(name.slice(name.indexOf(":") + 1)));

/** A pile's count on a phone fills its box, a finger's size (phone/fight.tsx `PILE`): the tooltip's anchor is all of it. */
const PILE_FILL: CSSProperties = { width: "100%", height: "100%", minWidth: PHONE.tap, minHeight: PHONE.tap, alignItems: "center", justifyContent: "center" };

/**
 * The fight's band and hand on a phone (phone/band.tsx), in the phone layout's rects: the hand's tabs on to the lever, or
 * to a choice's prompt over DONE in the lever's place; the gauge (in the band where a crowded room leaves it no place there), the piles and the Cinders on the ground's left
 * corner; the card picked up or shown in its sheet over the bar; every place a slid card can go ringed.
 */
function PhoneParts(props: {
  readonly l: PhoneTrainLayout;
  readonly m: Props["model"];
  readonly held: { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null };
  readonly energy: number | null;
  readonly full: number;
  readonly cinders: number | null;
  readonly choice: { readonly choice: string; readonly remaining: number } | null;
  readonly done: ActionKey | null;
  /** The cards and the energy kept for next turn. */
  readonly next: TurnAhead["next"] | null;
  /** What comes at Daisy, while the details are on; null while they are off. */
  readonly comes: readonly ComesRow[] | null;
  readonly onDetails: () => void;
  readonly cards: readonly TabCard[];
  readonly aim: number | null;
  readonly read: number | null;
  readonly dragged: number | null;
  readonly drops: readonly { readonly name: string; readonly rect: Rect }[];
  readonly onTap: (uid: number) => void;
  readonly onDown: (uid: number) => ((e: PointerEvent<HTMLElement>, ghost: Rect) => void) | undefined;
  readonly onClose: () => void;
}) {
  const { l, held } = props;
  const p = l.phone;
  const shown = props.choice !== null ? null : (props.aim ?? props.read);
  const sheetCard = shown === null ? undefined : held.hand.find((h) => h.uid === shown);
  return (
    <>
      <PhoneBandGround l={l} />
      <GroundCount r={p.gauge}>
        <Gauge n={props.energy} full={props.full} />
        {props.next !== null && <NextTurn of="energy" n={props.next.energy} corner />}
      </GroundCount>
      <GroundCount r={p.piles[0]}>
        <Counter style={PILE_FILL} glyph="draw" n={held.draw} title="Draw pile" name={PILE_NAMES.draw} line="Cards still to draw." valueOf={VALUE.draw} zone={ZONE.draw} />
        {props.next !== null && <NextTurn of="draw" n={props.next.draw} corner />}
      </GroundCount>
      <GroundCount r={p.piles[1]}>
        <Counter style={PILE_FILL} glyph="discard" n={held.discard} title="Discard pile" name={PILE_NAMES.discard} line="Played and spent cards." valueOf={VALUE.discard} zone={ZONE.discard} />
      </GroundCount>
      {props.cinders !== null && (
        <GroundCount r={p.piles[2]}>
          <Counter style={PILE_FILL} glyph="cinder" glyphInk="var(--game-cinder)" n={props.cinders} title="Cinders" line="Cinders thrown onto your draw. A Cinder can't be played; it can be laid as a dead carriage." valueOf={VALUE.cinders} />
        </GroundCount>
      )}
      <PhoneHand row={p.tabs} cards={props.cards} aim={props.aim} choosing={props.choice !== null} onTap={props.onTap} onDown={props.onDown} />
      {props.choice !== null && <PhoneChoice r={p.prompt} choice={props.choice} />}
      {props.done !== null && <PhoneDone r={p.done} actionKey={props.done} />}
      {props.comes !== null && sheetCard === undefined && <PhoneDetails room={p.sheet} rows={props.comes} close={props.onDetails} />}
      {props.dragged !== null && <HeldRings drops={heldDrops(props.m.legal, props.dragged, props.drops)} />}
      {sheetCard !== undefined && <PhoneSheet room={p.sheet} card={sheetCard} held={props.aim === shown} why={refusal(props.m, sheetCard)} close={props.onClose} />}
    </>
  );
}

/** Each notch of the lever has its key: E ends the turn (the marked lays couple on), H pulls a highball, W goes wide open. A key held down pulls once. */
export const fightKeys: Views<Shape>["keys"] = (e, m, send) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || encounterOf(pageObs(m)) === null) return false;
  const ends = endsOf(m.legal);
  const key = { e: ends.endTurn, h: ends.highball, w: ends.wide }[e.key.toLowerCase()] ?? null;
  if (key === null) return false;
  send({ kind: "act", key });
  return true;
};
