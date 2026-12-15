// The fight's table (packages/shell/src/game.ts `Views.fight`), drawn over the stage scene.tsx stands: the run bar,
// Daisy's plate under the engine, each foe's plate and its intent over its head, the train's parts over its cars (each
// card coupled there as a small face of its card, each card marked to lay there as a small face that takes it back,
// the next car to fire ringed), the engine's Heat and the caboose's Drag, and the hand's band: the energy as the
// boiler's pressure gauge, the piles, the Cinders, the hand, UNDO, HIGHBALL and END TURN on the whistle's disc.
//
// A hand card is played or laid by the gesture table (gestures.tsx): a card with one way to play it is a button that
// plays it; a card is dragged onto a foe, onto the stage, or onto a flatcar to lay it there at the whistle; a card
// with several ways is picked up, and then a foe's plate or a flatcar takes it. Words at rest are few (the owner, BRIEF
// 5.4): numbers and glyphs, their words in tooltips. Every rule of what may be laid is the engine's (its legal
// actions); the page keeps none of its own (B5.29-page-says).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import type { ActionKey, Rect, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Observation } from "../../../packages/core/src/index.ts";
import { wordsOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { aspectOf } from "./art.tsx";
import { BAR_LAYER, FITTING } from "./chart.tsx";
import { NUMBER, SLOT } from "./layout.tsx";
import type { Lost, Shape } from "./shape.tsx";
import { CONTROL, DROP, VALUE, ZONE, faceOf, keptDeck, pageObs, paintToken } from "./shape.tsx";
import type { FlatcarCards, HandCard, TrainCard } from "./table.tsx";
import { dropKey, dropsOf, encounterOf, endsOf, enemyPlate, flatcarCards, heroPlate, laysOf, layoutOfModel, playsOf, presentedHand, stageAim } from "./table.tsx";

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

/** A glyph and its number; a number not known yet (null) is left blank, never 0. */
function Counter(props: { readonly glyph: string; readonly glyphInk?: string; readonly n: number | null; readonly title: string; readonly line: string; readonly valueOf: string; readonly zone?: string; readonly style?: CSSProperties }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)", ...props.style }}>
      <Glyph name={props.glyph} size={24} {...(props.glyphInk === undefined ? {} : { style: { color: props.glyphInk } })} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.valueOf}>{props.n}</span>}
    </span>
  );
}

/** The gauge's dial: a half circle from 210 to -30 degrees, its needle at the share of a full boiler. */
const DIAL = { r: 24, from: 210, to: -30 } as const;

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
  const tip = useTip({ title: props.n === null ? "Energy" : `Energy ${props.n}`, line: "The boiler's pressure: what you have left this turn to play cards and lay them on flatcars." });
  const share = props.n === null ? 0 : Math.max(0, Math.min(1, props.n / Math.max(1, props.full)));
  const deg = DIAL.from + (DIAL.to - DIAL.from) * share;
  const c = 28;
  const arc = (d: number) => `${c + Math.cos((d * Math.PI) / 180) * DIAL.r} ${c - Math.sin((d * Math.PI) / 180) * DIAL.r}`;
  return (
    <span {...tip} role="img" aria-label={props.n === null ? "Energy" : `Energy ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)" }}>
      <span style={{ position: "relative", flex: "none", width: 56, height: 44 }}>
        <svg width={56} height={44} viewBox="0 0 56 44" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <circle cx={c} cy={c} r={DIAL.r + 3} style={{ fill: "var(--game-gauge)", stroke: "var(--game-gauge-rim)", strokeWidth: 3 }} />
          <path d={`M ${arc(DIAL.from)} A ${DIAL.r} ${DIAL.r} 0 1 1 ${arc(DIAL.to)}`} style={{ fill: "none", stroke: "var(--game-needle)", strokeWidth: 2, opacity: 0.45 }} />
        </svg>
        <svg data-needle="" width={56} height={56} viewBox="0 0 56 56" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: `${c}px ${c}px`, transform: `rotate(${-deg}deg)`, willChange: "transform" }}>
          <line x1={c} y1={c} x2={c + DIAL.r - 6} y2={c} style={{ stroke: "var(--game-needle)", strokeWidth: 3, strokeLinecap: "round" }} />
          <circle cx={c} cy={c} r={3.5} style={{ fill: "var(--game-needle)" }} />
        </svg>
      </span>
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={VALUE.energy}>{props.n}</span>}
    </span>
  );
}

/** The pending choice's prompt, drawn in the band over END TURN and never over the hand: what to pick and how many are left. */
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

/** What a hand card's pick says: how it is played or laid once picked up. */
function aimLine(plays: number, lays: number, aimed: boolean): string {
  if (plays === 0 && lays === 0) return "It can't be played or laid now.";
  if (aimed) return plays > 0 ? (lays > 0 ? "Now pick a foe or a flatcar, or press it again to put it back." : "Now pick a foe, or press it again to put it back.") : "Now pick a flatcar, or press it again to put it back.";
  return plays > 0 ? (lays > 0 ? "Pick it up, then pick a foe or a flatcar. Or drag it there." : "Pick it up, then pick a foe. Or drag it there.") : "Lay it on a flatcar: drag it there, or pick it up and pick the flatcar.";
}

const W = wordsOf(game);
/** The run's money, in the game's word (scrip). */
const MONEY = W.money ?? "gold";
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
/** The days of an act: its last is the boss's. */
const DAYS = game.content.economy.daysPerAct;

/**
 * Where the fight stands on the line, behind the run bar's day: the act's place, the day, today's fight. Regression
 * (early slice, verifier r1 finding 5): a day with one way on goes straight into its fight (core days.ts `goStraightOn`),
 * so the chart is never shown that day, and nothing on the fight said where the player was.
 */
export function whereTip(act: number, day: number, fight: string): { readonly title: string; readonly line: string } {
  const place = game.content.acts[act - 1]?.name ?? "";
  return { title: `Day ${day} of ${DAYS}${place === "" ? "" : `, ${place}`}`, line: `Today: ${fight}. The act ends on day ${DAYS}; a day with one way on runs straight into its fight.` };
}

/** Whether a card's played face, at its tier, is a highball from the hand (Open Her Up's "Highball now"). */
export function playsHighball(card: string, tier: number): boolean {
  const kind = (KINDS as Readonly<Record<string, (typeof KINDS)[keyof typeof KINDS] | undefined>>)[card];
  const face = kind?.played[Math.min(tier, kind.played.length - 1)] ?? [];
  return face.some((a) => a.do === "highball");
}

/**
 * What a hand card with one play says when pointed at: a drag up onto the stage (or onto its foe) plays it, and a drag
 * onto a free flatcar lays it. A highball from the hand says how many cars it runs now. Regressions (early slice, verifier r1): finding 2,
 * the tooltip said only "Play Headbutt on Yard Bull" and nothing on the screen said how a card is laid; finding 3, Open
 * Her Up played with two cards laid that turn ran no car (they couple at the whistle, after it), and nothing said so.
 */
export function playLine(p: { readonly target: string | null; readonly lays: number; readonly highball: boolean; readonly coupled: number }): string {
  const play = p.target === null ? "Drag it up to play it." : `Drag it onto ${p.target} to play it.`;
  const lay = p.lays > 0 ? " Or drag it onto a free flatcar: it couples on when you end the turn and fires by itself every turn." : "";
  const cars = p.coupled === 0 ? "no car: none is coupled yet" : `the ${p.coupled === 1 ? "car" : `${p.coupled} cars`} coupled now`;
  const highball = p.highball ? ` Its highball runs ${cars}. Cards laid this turn couple on after it, when you end the turn.` : "";
  return `${play}${lay}${highball}`;
}

/** A hand card with one play: a drop plays it and Enter once focused, never a press (`keyboardOnly`); its tooltip says how it is played and laid. */
function PlayButton(props: { readonly name: string; readonly line: string; readonly actionKey: ActionKey; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip({ title: props.name, line: props.line });
  return (
    <ActionButton keyboardOnly actionKey={props.actionKey} tip={tip} style={props.style} attrs={props.attrs}>
      {props.children}
    </ActionButton>
  );
}

/**
 * A free flatcar: what it is for when pointed at, and ringed while a card that can be laid there is pointed at in the
 * hand (early slice, verifier r1 finding 2: a flatcar had no tooltip, and with one foe a card's flatcars were never shown).
 */
function FreeFlatcar(props: { readonly flatcar: number; readonly rect: Rect; readonly lit: boolean }) {
  const tip = useTip({ title: `Flatcar ${props.flatcar}: free`, line: "Drag a card from your hand onto it. The card couples on when you end the turn, then fires by itself as each turn starts, from the engine back." }, { focusable: false });
  return <span {...tip} data-free-flatcar={props.flatcar} data-lit={props.lit ? "true" : undefined} style={{ ...at(props.rect), borderRadius: 4, border: props.lit ? "2px dashed var(--game-ring)" : "2px solid transparent", boxShadow: props.lit ? "0 0 8px var(--game-ring)" : undefined }} />;
}

/** What a car taken off says: how it went, by whom, and where its card is now. */
export function lostLine(l: Lost, card: string): { readonly title: string; readonly line: string } {
  const who = l.by ?? "";
  const how = l.how === "hook" ? `${who === "" ? "Hooked" : `${who} hooked it`} off the back of the train. ${card} rides with the hook until it falls.` : l.how === "pull" ? `${who === "" ? "Pulled" : `${who} pulled it`} off the train. ${card} went to your discard pile.` : `${who === "" ? "Knocked" : `${who} knocked it`} loose: a hit got past your Block. ${card} went to your discard pile.`;
  return { title: `Flatcar ${l.flatcar}: car lost`, line: how };
}

/** The glyph a car taken off is marked with: the hook, the pull, or the blow that knocked it loose. */
const LOST_GLYPH: Readonly<Record<Lost["how"], string>> = { hook: "hook", pull: "pull", loose: "hit" };

/**
 * A car the last step took off, marked on its empty flatcar until the next step: the glyph of how it went, the words
 * behind a hover. Regression (early slice, verifier r1 finding 7): the Brand Inspector's car and the Hangman's hooked
 * car went with no cause on the screen.
 */
function LostCar(props: { readonly lost: Lost; readonly card: string; readonly rect: Rect }) {
  const tip = useTip(lostLine(props.lost, props.card), { focusable: false });
  return (
    <span {...tip} data-lost-car={props.lost.flatcar} role="img" aria-label={`Flatcar ${props.lost.flatcar}: car lost`} style={{ ...at(props.rect), zIndex: "var(--z-live)", display: "grid", placeItems: "center", borderRadius: 4, background: "var(--plate)", border: "2px dashed var(--line)", opacity: 0.9 }}>
      <Glyph name={LOST_GLYPH[props.lost.how]} size={Math.max(16, Math.round(props.rect.h * 0.6))} />
    </span>
  );
}

/** A card picked up by a press and then played on its foe or laid on its flatcar, with the tooltip that says so. */
function AimButton(props: { readonly card: HandCard; readonly plays: number; readonly lays: number; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip({ title: props.card.name, line: aimLine(props.plays, props.lays, props.aimed) });
  return (
    <UiButton control="aim" label={props.card.name} disabled={props.plays === 0 && props.lays === 0} selected={props.aimed} onClick={props.onPick} style={props.style} attrs={props.attrs} tip={tip}>
      {props.children}
    </UiButton>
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
function ChipFace(props: { readonly card: TrainCard; readonly flatcar: number; readonly zone: string; readonly rect: Rect; readonly next: boolean; readonly marked: boolean; readonly says?: Says | null }) {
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
      <span aria-hidden="true" className="display" style={{ position: "absolute", left: -NUMBER.over, bottom: -NUMBER.over, width: n, height: n, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: Math.max(11, n - 6), lineHeight: 1, background: props.next ? "var(--game-ring)" : "var(--plate)", color: props.next ? "var(--ink)" : "var(--on-plate)", border: "1px solid var(--line)" }}>
        {props.flatcar}
      </span>
    </span>
  );
}

/** A card coupled on its flatcar: its small face over its car, its name and what its car does as its tooltip. */
function CoupledChip(props: { readonly f: FlatcarCards; readonly card: TrainCard; readonly rect: Rect; readonly boarder: string | null }) {
  const { f, card } = props;
  const on = props.boarder === null ? "" : ` ${props.boarder} stands on it: a hit on this car that gets past your Block knocks it loose.`;
  const line = `${card.line === "" ? `Coupled on flatcar ${f.flatcar}.` : `Flatcar ${f.flatcar}. ${card.line}`}${on}`;
  const tip = useTip({ title: card.name, line: f.next ? `${line} It fires next.` : line }, { focusable: false });
  return (
    <span {...tip} style={{ ...at(props.rect), zIndex: "var(--z-live)" }}>
      <ChipFace card={card} flatcar={f.flatcar} zone={ZONE.car(f.flatcar)} rect={props.rect} next={f.next} marked={false} />
    </span>
  );
}

/**
 * A marked card's tooltip: where it couples, what its car does there once the whistle has coupled every marked card
 * (the train's words read where it will stand: table.tsx `flatcarCards`), and how to take it back. Regression (early
 * slice, verifier r4 finding 1): Coupling Rod marked on flatcar 1 beside Brace on 2 said only where it couples while
 * its face said "Swap two carriages. Activate both."; at the whistle it swapped nothing and activated car 2 alone.
 */
export function markedLine(flatcar: number, does: string): string {
  return `Couples on flatcar ${flatcar} when you end the turn.${does === "" ? "" : ` Once coupled: ${does}`} Press it to take it back.`;
}

/** A card marked to lay on its flatcar at the whistle: its small face, which takes it back to the hand when pressed. */
function MarkedChip(props: { readonly f: FlatcarCards; readonly card: TrainCard & { readonly lift: ActionKey | null }; readonly rect: Rect }) {
  const { f, card } = props;
  const tip = useTip({ title: card.name, line: markedLine(f.flatcar, card.line) });
  return (
    <ActionButton actionKey={card.lift} tip={tip} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, border: "none", background: "transparent", zIndex: "var(--z-live)" }}>
      <ChipFace card={card} flatcar={f.flatcar} zone={ZONE.lay(f.flatcar)} rect={props.rect} next={f.next} marked says={liftSays(card.uid, card.lift)} />
    </ActionButton>
  );
}

/** A picked-up card's lay on a flatcar, by a press on the flatcar: what a drag onto it does. */
function LayHere(props: { readonly name: string; readonly uid: number; readonly flatcar: number; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: `Flatcar ${props.flatcar}`, line: `Lay ${props.name} here. It couples on when you end the turn.` });
  // The press takes the card out of the hand onto its flatcar (page.says-true named this control with no claim).
  const says = saysAttrs({ what: "leaves", of: `card:${props.uid}`, n: null, on: [props.actionKey] });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="lay-here" attrs={says} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "2px dashed var(--game-ring)", borderRadius: 4 }}>{null}</ActionButton>;
}

/**
 * A picked-up card's play at a foe, by a press on the foe: its figure and its plate, its drop's whole box, ringed while
 * the card is picked. Regression (early slice, verifier r2 finding 3): the picked card's tip said "pick a foe", and a
 * press on the foe's figure did nothing; only its plate took the card.
 */
function AimAt(props: { readonly card: string; readonly foe: string; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: props.foe, line: `Play ${props.card} at ${props.foe}.` });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "2px dashed var(--game-ring)", borderRadius: 6 }}>{null}</ActionButton>;
}

/** The Drag's words: what it does and what clears it, as the train's own step keeps it (run.ts, foes.ts). */
export const DRAG_LINE = "That many of your rearmost cars sit out every pass, turn after turn, until a highball clears it.";

/** A count the train keeps on its vehicle: the engine's Heat, the caboose's Drag. */
function TrainCount(props: { readonly glyph: string; readonly n: number; readonly valueOf: string; readonly rect: Rect; readonly title: string; readonly line: string; readonly ink: string }) {
  const tip = useTip({ title: `${props.title} ${props.n}`, line: props.line }, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${props.title} ${props.n}`} className="plate display" style={{ ...at(props.rect), display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4, borderRadius: 13, fontSize: "var(--fs-md)", zIndex: "var(--z-live)" }}>
      <Glyph name={props.glyph} size={18} style={{ color: props.ink }} />
      <span data-value-of={props.valueOf}>{props.n}</span>
    </span>
  );
}

// ---- the ends of the turn ------------------------------------------------------------------------------------------

/** Whether a card coupled at the whistle fires there once (the train's tuning, whistle.ts step 2). */
const FIRES_AT_COUPLING = trainTuning(game).firesAtCoupling;

/**
 * What END TURN does, in the whistle's own order (whistle.ts; mechanic synthesis 3.3 and 3.4): the laid cards couple on
 * (and fire once), the foes act, and the whole train runs when the next turn starts, after the draw. Regression (early
 * slice, verifier r3 finding 2): it said the cars fire in order and then the foes act, so a Brace car's Block was looked
 * for before a hit that came first.
 */
export const END_TURN_LINE = `Blow the whistle: the cards you laid couple on${FIRES_AT_COUPLING ? " and fire once" : ""}, then the foes act. The whole train runs as your next turn starts, after the draw.`;

/** What HIGHBALL does, in the same order: the lays, then the whole train again now, ignoring the Drag and clearing it, then the foes. */
export const HIGHBALL_LINE = `End the turn flat out: the cards you laid couple on${FIRES_AT_COUPLING ? " and fire" : ""}, then the whole train runs again before the foes act, and the Drag is gone. It can throw Cinders onto your next draw.`;

/** END TURN: the engine's whistle on a flat disc, its plain words under it (L61). */
function EndTurn(props: { readonly actionKey: ActionKey | null }) {
  const tip = useTip({ title: "End turn", line: END_TURN_LINE, key: "E" });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} moveOn="end-turn" control={CONTROL.endTurn} style={{ minWidth: 120, minHeight: 104, padding: "6px 10px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 4, fontSize: "var(--fs-lg)" }}>
      <span aria-hidden="true" style={{ width: 58, height: 58, borderRadius: "50%", display: "grid", placeItems: "center", background: "var(--game-whistle)", color: "var(--paper)", border: "3px solid var(--game-whistle-rim)" }}>
        <Glyph name="whistle" size={36} />
      </span>
      <span>END TURN</span>
    </ActionButton>
  );
}

/** HIGHBALL beside END TURN while the engine offers it: its glyph and its cost in energy. */
function Highball(props: { readonly actionKey: ActionKey; readonly cost: number }) {
  const tip = useTip({ title: `Highball: ${props.cost} energy`, line: HIGHBALL_LINE });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} control={CONTROL.highball} style={{ minWidth: 96, minHeight: 52, padding: "4px 10px", display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)" }}>
      <Glyph name="highball" size={26} />
      <Glyph name="energy" size={18} />
      <span>{props.cost}</span>
    </ActionButton>
  );
}

/** DONE, in END TURN's place while the engine lets the player stop a choice. */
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
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = layoutOfModel(m, box, aspectOf);
  const held = presentedHand(m);
  if (o === null || enc === null || l === null || held === null) return null;
  const v = m.view?.inner.encounter ?? null;
  const run = o.inner.run;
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
  const drag = (uid: number) => (e: PointerEvent<HTMLElement>) => {
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => m.shell.replayKind === "other",
      onDrop: (card, target) => {
        const key = dropKey(m.legal, card, target);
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
  // A choice from the hand the engine waits on (a card to put on top, to exhaust): the hand's cards answer it.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "inner" && x.action.action.t === "doneChoosing")?.key ?? null;
  const cars = flatcarCards(m);
  const foes = new Map(enc.enemies.map((e) => [e.uid as unknown as number, e]));
  const drops = dropsOf(l);
  const energy = v === null || v.turn === 0 || fight === null ? null : Math.max(0, v.energy - fight.reserved);
  const aimedName = aim === null ? "" : (held.hand.find((h) => h.uid === aim)?.name ?? "the card");
  const coupledNow = cars.filter((f) => f.coupled !== null).length;
  // Who stands on which car, and the cars the last step took off.
  const boarders = new Map(l.foes.flatMap((f) => (f.place.at === "aboard" ? [[f.place.flatcar, foes.get(f.uid)?.name ?? "A foe"] as const] : [])));
  const lostNow = new Map((m.lost ?? []).map((x) => [x.flatcar, x]));
  const cardName = (uid: number | null): string => (uid === null ? "Its card" : (o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)?.name ?? "Its card"));
  // The flatcars a hand card pointed at could be laid on, ringed while it is pointed at (a picked card's are LAY HERE's).
  const pointed = aim === null && peek !== null && choice === null ? new Set(laysOf(m.legal, peek).map((x) => x.flatcar)) : new Set<number>();
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar
        style={{ ...at(l.bar), zIndex: BAR_LAYER }}
        left={
          <>
            <BarItem glyph="gold" n={run.gold} valueOf={VALUE.gold} label={`${cap(MONEY)} ${run.gold}`} tip={{ title: `${run.gold} ${MONEY}`, line: "Spent at the Cash Cow between fights." }} />
            <BarItem glyph="on" n={`${run.day}/${DAYS}`} valueOf={undefined} label={`Day ${run.day} of ${DAYS}`} tip={whereTip(run.act, run.day, enc.case.name)} />
          </>
        }
        right={
          <>
            <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck ${deck}`} control={CONTROL.deck} onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own." }} />
            <Held o={o.inner} />
          </>
        }
        variant={run.tuning?.name ?? null}
      />
      {/* Where a card is dropped: the stage (a play with no target), each flatcar (a lay), each foe (a play at it). Drawn in this order: the last drawn takes a point two share. */}
      {drops.map((d) => (
        <div key={d.name} data-drop={d.name} aria-hidden="true" style={{ ...at(d.rect), pointerEvents: "none" }} />
      ))}
      <div data-aim="stage" aria-hidden="true" style={{ ...at(stageAim(l)), pointerEvents: "none" }} />
      <Plate plate={heroPlate(o.inner, enc, v, hp)} name="Daisy" rect={l.hero.plate} />
      {l.foes.map((f) => {
        const e = foes.get(f.uid);
        if (e === undefined) return null;
        const key = aimPlays.find((k) => k.target === f.uid)?.key ?? null;
        const plate = enemyPlate(e, v, enc.intentsHidden || e.intentHidden === true);
        return (
          <div key={f.uid}>
            <IntentRow figure={plate.figure} intent={plate.intent} u={1} style={{ position: "absolute", left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }} />
            <Plate plate={plate} name={e.name} rect={f.plate} actionKey={key} />
          </div>
        );
      })}
      {/* The train's parts: each card on its car, the next to fire ringed; a picked card's flatcars, each a press that lays it. */}
      {cars.map((f) => {
        const spot = l.cars[f.flatcar - 1];
        if (spot === undefined) return null;
        // A card marked over a coupled one stands over its chip, its number clear of the chip under it.
        const over = f.coupled !== null && f.marked !== null ? { ...spot.chip, y: Math.max(l.bar.h + 2, spot.chip.y - spot.chip.h - NUMBER.over - 4) } : spot.chip;
        return (
          <div key={f.flatcar}>
            {f.coupled === null && f.marked === null && aim === null && <FreeFlatcar flatcar={f.flatcar} rect={spot.drop} lit={pointed.has(f.flatcar)} />}
            {f.coupled !== null && <CoupledChip f={f} card={f.coupled} rect={spot.chip} boarder={boarders.get(f.flatcar) ?? null} />}
            {f.coupled === null && f.marked === null && lostNow.get(f.flatcar) !== undefined && <LostCar lost={lostNow.get(f.flatcar)!} card={cardName(lostNow.get(f.flatcar)!.card)} rect={spot.chip} />}
            {f.marked !== null && <MarkedChip f={f} card={f.marked} rect={over} />}
          </div>
        );
      })}
      {aimLays.map((x) => {
        const spot = l.cars[x.flatcar - 1];
        return spot === undefined ? null : <LayHere key={x.flatcar} name={aimedName} uid={aim!} flatcar={x.flatcar} actionKey={x.key} rect={spot.drop} />;
      })}
      {fight !== null && v !== null && <TrainCount glyph="heat" n={fight.train.heat} valueOf={VALUE.heat} rect={l.heat} ink="var(--game-heat)" title="Heat" line="The firebox's heat. Some cars make it, and some spend it to hit harder." />}
      {/* A picked card's foes, each a press that plays it there. */}
      {aim !== null &&
        drops.flatMap((d) => {
          const p = aimPlays.find((x) => x.target !== null && DROP.foe(x.target) === d.name);
          return p === undefined ? [] : [<AimAt key={d.name} card={aimedName} foe={foes.get(p.target!)?.name ?? "the foe"} actionKey={p.key} rect={d.rect} />];
        })}
      {fight !== null && v !== null && fight.train.drag > 0 && <TrainCount glyph="drag" n={fight.train.drag} valueOf={VALUE.drag} rect={l.drag} ink="var(--game-drag)" title="Drag" line={DRAG_LINE} />}
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--game-band)", borderTop: "var(--stroke-hair) solid var(--line)" }}>
        <div className="col" style={{ position: "absolute", left: 14, top: 14, gap: 10 }}>
          <Gauge n={energy} full={enc.energyPerTurn} />
          <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
            <Counter glyph="draw" n={held.draw} title="Draw pile" line="Cards still to draw." valueOf={VALUE.draw} zone={ZONE.draw} />
            <Counter glyph="discard" n={held.discard} title="Discard pile" line="Played and spent cards." valueOf={VALUE.discard} zone={ZONE.discard} />
          </span>
          {fight !== null && fight.ash !== null && fight.ash.cinders > 0 && <Counter glyph="cinder" glyphInk="var(--game-cinder)" n={fight.ash.cinders} title="Cinders" line="Cinders thrown onto your draw. A Cinder can't be played; it can be laid as a dead car." valueOf={VALUE.cinders} />}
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
            const face = <Card face={faceOf(h)} w={r.w} h={r.h} zone={ZONE.hand} playable={choice === null ? h.playable || lays.length > 0 : chosen !== null} kindWord={false} tips selected={aim === h.uid} spine={r.spine} inSight={r.inSight} says={choice === null ? costSays(h, plays) : choiceSays(h.uid, chosen)} onPointerDown={plays.length + lays.length > 0 ? drag(h.uid) : undefined} />;
            const fan = { "data-fan": "hand" };
            const control =
              choice !== null ? (
                <ActionButton actionKey={chosen} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : plays.length === 1 ? (
                <PlayButton
                  name={h.name}
                  line={playLine({ target: plays[0]!.target === null ? null : (foes.get(plays[0]!.target)?.name ?? null), lays: lays.length, highball: playsHighball(String(h.card), h.tier), coupled: coupledNow })}
                  actionKey={plays[0]!.key}
                  style={style}
                  attrs={fan}
                >
                  {face}
                </PlayButton>
              ) : (
                <AimButton card={h} plays={plays.length} lays={lays.length} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style} attrs={fan}>
                  {face}
                </AimButton>
              );
            return (
              <div
                key={h.uid}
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
              </div>
            );
          })}
          {peeked !== null && <Peek card={peeked.card} slot={peeked.slot} room={l.hand.w} />}
        </div>
        {choice !== null && <ChoicePrompt choice={choice} />}
        <div style={{ position: "absolute", right: 16, top: 12 }}>{ends.highball !== null && fight !== null && done === null && <Highball actionKey={ends.highball} cost={fight.highballCost} />}</div>
        <div className="row" style={{ position: "absolute", right: 16, bottom: 16, alignItems: "flex-end", gap: 10 }}>
          <UndoButton />
          {done !== null ? <Done actionKey={done} /> : <EndTurn actionKey={ends.endTurn} />}
        </div>
      </div>
      <DragLayer
        faceOf={(uid) => {
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined ? null : faceOf(h);
        }}
      />
    </div>
  );
}

/** E ends the turn (the marked lays couple on); a page with no END TURN takes no key. */
export const fightKeys: Views<Shape>["keys"] = (e, m, send) => {
  if (e.key.toLowerCase() !== "e" || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (encounterOf(pageObs(m)) === null) return false;
  const end = endsOf(m.legal).endTurn;
  if (end === null) return false;
  send({ kind: "act", key: end });
  return true;
};
