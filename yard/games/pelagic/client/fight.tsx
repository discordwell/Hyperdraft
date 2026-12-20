// The fight's page (packages/shell/src/game.ts `Views.fight`; the T7 fight unit, round 1, 2026-12-20), drawn over the
// stage the shell stands from `stage` (table.tsx `sceneOf`): the run bar; Maren's plate; each follower at its place on
// the floor with its power, its toughness, its order and its marks; each foe's plate and its intent over its head; the
// guards and the kin's blocks as lines; the fall; the sources and the mana; the ink, the Bite and END TURN; what the
// turn's end will do (the outcome strip); the hand with its limit and its piles. Words at rest are few (BRIEF 5.4):
// numbers and marks, their words in tooltips.
//
// The turn by its gestures (gestures.tsx has the whole table): a card is dragged onto the stage, or onto its foe; one
// with a foe is also picked up by a press and then its foe pressed, every foe it can go to ringed while it is held
// (LN2061c). A follower is pressed to open its orders (its ring); an order in the ring, or a strike's guard chip, sets
// it. A follower dragged onto the fall eats, onto a strike's chip guards it. No control takes a right click or a hold
// (LN2064a: those show a card's upgrades, the shell's own).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import type { EncounterView, EnemyView } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Point, Rect, Views, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { PHONE, pressRoom } from "../../../packages/shell/src/theme/css.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { StatusRow, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { game } from "../content/index.ts";
import { RunBar } from "./bar.tsx";
import { faceOf, printedFaceOf } from "./cards.tsx";
import { packOf } from "./gestures.tsx";
import type { Colour, FallView, FollowerView, GlyphName, InkView, OrderChoice, OrderKind, PgObs, ScryView, Shape, StrikeRef, TurnView } from "./shape.tsx";
import { CONTROL, DROP, FIG, KEY, THING, VALUE, ZONE, mechOf, pageObs } from "./shape.tsx";
import type { HandCard } from "./table.tsx";
import { encounterOf, figureRect, foeIntent, foePlace, foePlate, followerChips, followerPlace, heroPlate, intentAt, isHunter, layoutFor, plateUnder, presentedHand, sizesOf, slotsOf, strikeOf } from "./table.tsx";

type Props = ViewProps<Shape>;
type Play = { readonly key: ActionKey; readonly target: number | null };

// ---- the plays of the hand ---------------------------------------------------------------------------------------------

/** The plays of a hand card now: each legal play's key and its foe (null: none). */
export function playsOf(legal: readonly Legal<Shape>[], uid: number): Play[] {
  return legal.flatMap((l) => {
    const a = packOf(l);
    return a?.t === "play" && (a.card as number) === uid ? [{ key: l.key, target: a.target === null ? null : (a.target as number) }] : [];
  });
}

/** Whether a card's plays are each at a foe: a press picks it up, and its foe is pressed next. */
export const aims = (plays: readonly { readonly target: number | null }[]): boolean => plays.length > 0 && plays.every((x) => x.target !== null);

/** A card with a foe, when one foe is all it can go to: its one play, which Enter makes at once and a drop on the stage makes. */
export function soleTargetPlay(plays: readonly Play[]): ActionKey | null {
  return plays.length === 1 && plays[0]!.target !== null ? plays[0]!.key : null;
}

/**
 * The play a card dropped on `target` (a `data-drop`) takes: a card with no foe wherever it is dropped; a card with one
 * on the foe it is dropped on, or anywhere on the stage when one foe is all it can go to. Null for a drop that plays
 * nothing.
 */
export function playAt(plays: readonly Play[], target: string | null): ActionKey | null {
  if (target === null) return null;
  const on = plays.find((x) => (x.target === null ? true : DROP.foe(x.target) === target));
  if (on !== undefined) return on.key;
  return target === DROP.stage ? soleTargetPlay(plays) : null;
}

/** A foe's plate while the card held can go to it. */
export const AIMED_LOOK = { outline: "3px solid var(--focus)", outlineOffset: 2 } as const;

/** What a hand card's play does that the facts can be held to (page.ts `Says`): the card leaves the hand. */
export function playSays(uid: number, plays: readonly Play[]): Says | null {
  return plays.length === 0 ? null : { what: "leaves", of: `card:${uid}`, n: null, on: plays.map((p) => p.key) };
}

/** A hand card picked in a choice from the hand leaves it, on the action that picks it. */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/** END TURN's key among the legal actions: the pack's end of the draft, or the door of the spend step. */
export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => packOf(l)?.t === "endTurn" || l.key === KEY.spendOpen)?.key ?? null;
}

// ---- the turn's end, said before it is pressed ---------------------------------------------------------------------------

/**
 * What the page says END TURN will do (the outcome strip), each a claim the sweep holds to the step: the hunter loses
 * what the turn's end takes from it; Maren loses what passes her guards, said only where nothing else of the turn's end
 * moves her health (no Bite, no ink, nothing of the hunt's turn unknown).
 */
export function outcomeSays(t: TurnView, hunter: number | null): { readonly hunter: Says | null; readonly maren: Says | null } {
  const o = t.outcome;
  const end = t.end.key;
  // In the spend step's door (`spend:open`) END TURN ends nothing yet: no claim.
  if (o === null || !end.startsWith("endTurn:")) return { hunter: null, maren: null };
  const quiet = !t.bite.on && !t.ink.on && !o.maren.unknown;
  return {
    hunter: hunter === null ? null : { what: "hits", of: valueField.hp(FIG.foe(hunter)), n: o.hunter, on: [end] },
    maren: quiet ? { what: "hits", of: valueField.hp(FIG.hero), n: o.maren.afterBlock, on: [end] } : null,
  };
}

// ---- the orders --------------------------------------------------------------------------------------------------------

/** Each order's mark (shape.tsx GLYPHS, one mark a thing) and its word, the tooltip's title. */
export const ORDER: Readonly<Record<OrderKind, { readonly glyph: GlyphName; readonly word: string; readonly line: string; readonly term: string }>> = {
  s: { glyph: "strike", word: "Strike", line: "It strikes the hunter for its power.", term: "strike" },
  g: { glyph: "guard", word: "Guard", line: "It stands against a strike.", term: "guard" },
  e: { glyph: "eat", word: "Eat", line: "It eats from the fall.", term: "eat" },
  t: { glyph: "tend", word: "Tend", line: "It tends the floor.", term: "tend-order" },
  w: { glyph: "wait", word: "Wait", line: "It waits.", term: "wait" },
};

/** A follower's order in the draft: the draft's while it is her turn, else the order the round shows. */
export function orderShown(t: TurnView | null, f: FollowerView): OrderChoice | null {
  const o = t?.draft.orders.find((x) => x.follower === f.id);
  if (o !== undefined) return o.kind === "g" && o.guards !== undefined ? { kind: "g", guards: o.guards } : { kind: o.kind };
  if (f.order === null) return null;
  return f.order === "g" && f.guards !== null ? { kind: "g", guards: f.guards } : { kind: f.order };
}

/** Every strike a guard may stand against now, by its ref: the hunter's and each kin's that the module shows. */
export function strikesShown(t: TurnView | null, fall: FallView): readonly StrikeRef[] {
  const out: StrikeRef[] = [];
  const add = (s: StrikeRef | undefined | null) => s !== undefined && s !== null && !out.includes(s) && out.push(s);
  for (const cs of Object.values(t?.choices ?? {})) for (const c of cs) if (c.order.kind === "g") add(c.order.guards);
  for (const f of fall.followers) add(orderShown(t, f)?.guards);
  return out;
}

// ---- small parts ---------------------------------------------------------------------------------------------------------

/** The hand card being dragged now, or null: read as its uid alone, so a move of the pointer draws nothing again. */
function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === ZONE.hand ? d.uid : null;
}

/** A mark and a number, its words in a tooltip; a number not known yet is left blank, never 0. */
function Count(props: { readonly glyph?: GlyphName; readonly n: number | null; readonly title: string; readonly line: string; readonly field?: string; readonly zone?: string; readonly thing?: string; readonly size: number; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} data-thing={props.thing} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: props.size, lineHeight: 1, ...props.style }}>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={Math.round(props.size * 1.15)} />}
      {props.children}
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.field}>{props.n}</span>}
    </span>
  );
}

/** A pile of cards, drawn as a small stack and its count. */
function Pile(props: { readonly zone: string; readonly n: number | null; readonly title: string; readonly line: string; readonly size: number; readonly thing?: string }) {
  const back: CSSProperties = { width: props.size * 0.8, height: props.size * 1.1, borderRadius: 3, border: "var(--stroke-hair) solid var(--line)", background: "var(--chip)", boxShadow: "2px -2px 0 var(--chip-frame)" };
  return (
    <Count n={props.n} title={props.title} line={props.line} zone={props.zone} size={props.size} {...(props.thing === undefined ? {} : { thing: props.thing })}>
      <span aria-hidden="true" style={back} />
    </Count>
  );
}

/** The wiki's pages for the fight's things (content/terms.ts), each part of the page with a meaning on its own (LN2064a). */
export const TERM = {
  fall: "the-fall",
  putDown: "put-down",
  ink: "ink",
  bite: "marens-bite",
  mana: "mana",
  source: "source",
  follower: "follower",
  guard: "guard",
  glowing: "glowing",
  kit: "kit",
  dealtAgain: "dealt-again",
  spent: "spent-pile",
  handLimit: "hand-limit",
} as const;

const CHIP: CSSProperties = { background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", borderRadius: 8 };

// ---- the floor -----------------------------------------------------------------------------------------------------------

/** A follower's plate under it: its power and its toughness (each part grown past the printed marked), its order, its marks. */
function FollowerPlate(props: { readonly f: FollowerView; readonly order: OrderChoice | null; readonly rect: Rect; readonly u: number; readonly blockedBy: string | null }) {
  const { f, u } = props;
  const grownP = f.now.power > f.printed.power;
  const grownT = f.now.toughness > f.printed.toughness;
  const line = [
    `Power ${f.now.power}${grownP ? ` (printed ${f.printed.power})` : ""}, toughness ${f.now.toughness}${grownT ? ` (printed ${f.printed.toughness})` : ""}.`,
    f.damage > 0 ? `${f.damage} damage on it this round.` : "",
    props.order === null ? "" : `${ORDER[props.order.kind].word}.`,
    props.blockedBy === null ? "" : `${props.blockedBy} blocks its strike.`,
  ].filter((s) => s !== "").join(" ");
  const tip = useTip({ title: f.name, line });
  const n = (grown: boolean): CSSProperties => ({ minWidth: 22 * u, height: 22 * u, padding: `0 ${3 * u}px`, borderRadius: 11 * u, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: Math.max(PHONE.text, 16 * u), background: "var(--paper)", color: "var(--on-paper)", ...(grown ? { boxShadow: "0 0 0 2px var(--focus)" } : {}) });
  return (
    <div {...tip} data-plate-of={FIG.follower(f.id)} style={{ ...at(props.rect), display: "flex", flexWrap: "wrap", alignContent: "center", alignItems: "center", gap: 3 * u, padding: 3 * u, boxSizing: "border-box", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke-hair) solid var(--plate-frame)", borderRadius: 8 * u, fontSize: Math.max(PHONE.text, 14 * u) }}>
      <span data-value-of={VALUE.power(f.id)} data-grown={grownP ? "" : undefined} style={n(grownP)}>
        {f.now.power}
      </span>
      <span data-value-of={VALUE.toughness(f.id)} data-grown={grownT ? "" : undefined} style={n(grownT)}>
        {f.now.toughness}
      </span>
      {f.damage > 0 && <span style={{ color: "var(--hot)" }}>−{f.damage}</span>}
      {props.order !== null && <Glyph name={ORDER[props.order.kind].glyph} size={Math.round(18 * u)} />}
      <StatusRow figure={FIG.follower(f.id)} statuses={followerChips(f)} u={u * 0.8} />
    </div>
  );
}

/**
 * A follower on the floor, pressed to open its orders (`ring:<id>`) and dragged onto the fall or a strike's chip. With
 * no order to change to, it is drawn with its tooltip alone: no control.
 */
function FollowerAnchor(props: { readonly f: FollowerView; readonly rect: Rect; readonly ringKey: ActionKey | null; readonly onPointerDown: ((e: PointerEvent<HTMLDivElement>) => void) | null }) {
  const { f } = props;
  const tip = useTip({ title: f.name, line: props.ringKey === null ? "A follower of the gang." : "Press for its orders, or drag it onto the fall to eat or onto a strike to guard." });
  const thing = { "data-thing": game.content.cards[f.kind as keyof typeof game.content.cards] === undefined ? THING.term(TERM.follower) : THING.card(f.kind) };
  // Its card stands on the floor (facts.tsx `where`): the anchor is where the page draws it (screen.installed-card-seen).
  const card: Record<string, string> = f.card === null ? {} : { "data-card-uid": String(f.card), "data-card-zone": ZONE.floor };
  if (props.ringKey === null) return <div {...tip} {...thing} {...card} role="img" aria-label={f.name} data-figure-of={FIG.follower(f.id)} style={at(props.rect)} />;
  // The drag starts on the box round the button; a press that never moves is the button's click (shell drag.ts).
  return (
    <div onPointerDown={props.onPointerDown ?? undefined} style={{ ...at(props.rect), touchAction: "none" }}>
      <ActionButton actionKey={props.ringKey} control={CONTROL.follower(f.id)} tip={tip} attrs={{ ...thing, ...card, "data-figure-of": FIG.follower(f.id) }} style={{ position: "absolute", inset: 0, padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>
        {null}
      </ActionButton>
    </div>
  );
}

/** The open ring: each order the follower may take but a guard (a strike's chip takes those), over its head. */
function Ring(props: { readonly t: TurnView; readonly f: FollowerView; readonly feet: Point; readonly height: number; readonly stage: Rect; readonly size: number }) {
  const choices = (props.t.choices[props.f.id] ?? []).filter((c) => c.key !== null && c.order.kind !== "g");
  const current = orderShown(props.t, props.f);
  const gap = 6;
  const w = choices.length * props.size + (choices.length - 1) * gap;
  const x = Math.max(props.stage.x + 2, Math.min(props.stage.x + props.stage.w - w - 2, props.feet.x - w / 2));
  const y = Math.max(props.stage.y + 2, props.feet.y - props.height - props.size - 8);
  return (
    <div data-region="ring" className="row" style={{ position: "absolute", left: x, top: y, gap, flexWrap: "nowrap", zIndex: 12 }}>
      {choices.map((c) => (
        <OrderButton key={c.order.kind} kind={c.order.kind} actionKey={c.key!} size={props.size} selected={current?.kind === c.order.kind} />
      ))}
    </div>
  );
}

function OrderButton(props: { readonly kind: OrderKind; readonly actionKey: ActionKey; readonly size: number; readonly selected: boolean }) {
  const o = ORDER[props.kind];
  const tip = useTip({ title: o.word, line: o.line });
  return (
    <ActionButton actionKey={props.actionKey} control={CONTROL.order(props.kind)} tip={tip} attrs={{ "data-thing": THING.term(o.term), ...(props.selected ? { "data-selected": "true" } : {}) }} style={{ ...CHIP, width: props.size, height: props.size, minWidth: props.size, minHeight: props.size, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", ...(props.selected ? { boxShadow: "0 0 0 3px var(--focus)" } : {}) }}>
      <Glyph name={o.glyph} size={Math.round(props.size * 0.6)} />
    </ActionButton>
  );
}

/**
 * A shown strike's guard chip beside its foe: pressed with a follower's ring open, it sets that follower to guard it;
 * with every ring shut, a follower dragged onto it does. Its count is the followers guarding it in the draft.
 */
function GuardChip(props: { readonly s: StrikeRef; readonly rect: Rect; readonly actionKey: ActionKey | null; readonly guards: number; readonly foe: string; readonly lit: boolean }) {
  const tip = useTip({ title: `Guard ${props.foe}`, line: props.actionKey === null ? `${props.guards} ${props.guards === 1 ? "follower stands" : "followers stand"} against this strike. Drag a follower here to guard it.` : "Press to set the open follower to guard this strike." });
  const face = (
    <>
      <Glyph name="guard" size={Math.round(props.rect.h * 0.55)} />
      {props.guards > 0 && <span>{props.guards}</span>}
    </>
  );
  const style: CSSProperties = { ...at(props.rect), ...CHIP, padding: 0, minWidth: 0, minHeight: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 2, fontSize: Math.max(PHONE.text, props.rect.h * 0.4), opacity: props.lit || props.guards > 0 ? 1 : 0.75, zIndex: 11, ...(props.lit ? { boxShadow: "0 0 0 3px var(--focus)" } : {}) };
  if (props.actionKey === null)
    return (
      <span {...tip} data-drop={DROP.guard(props.s)} data-thing={THING.term(TERM.guard)} role="img" aria-label={`Guard ${props.foe}`} style={style}>
        {face}
      </span>
    );
  return (
    <ActionButton actionKey={props.actionKey} control={CONTROL.guard(props.s)} tip={tip} attrs={{ "data-drop": DROP.guard(props.s), "data-thing": THING.term(TERM.guard) }} style={style}>
      {face}
    </ActionButton>
  );
}

/** The guards and the kin's blocks as lines over the stage: a guard's to the strike it stands against, a block's in red. */
function Lines(props: { readonly lines: readonly { readonly from: Point; readonly to: Point; readonly kind: "guard" | "block"; readonly id: string }[]; readonly box: { readonly w: number; readonly h: number } }) {
  if (props.lines.length === 0) return null;
  return (
    <svg aria-hidden="true" width={props.box.w} height={props.box.h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
      {props.lines.map((ln) => {
        const mx = (ln.from.x + ln.to.x) / 2;
        const my = Math.min(ln.from.y, ln.to.y) - 30;
        return <path key={ln.id} data-line={ln.kind} d={`M${ln.from.x},${ln.from.y} Q${mx},${my} ${ln.to.x},${ln.to.y}`} style={{ fill: "none", stroke: ln.kind === "block" ? "var(--hot)" : "var(--focus)", strokeWidth: ln.kind === "block" ? 5 : 3, strokeDasharray: ln.kind === "guard" ? "8 5" : undefined, strokeLinecap: "round", opacity: 0.9 }} />;
      })}
    </svg>
  );
}

// ---- the right column ------------------------------------------------------------------------------------------------------

const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];

/** The sources laid, each a round token of its colours (a rested one dim), and the mana: each colour's, and all she may spend now. */
function Sources(props: { readonly fall: FallView; readonly rect: Rect; readonly size: number; readonly big: number }) {
  const { fall } = props;
  const pool = COLOURS.filter((c) => fall.mana[c] > 0);
  return (
    <div data-zone={ZONE.sources} data-thing={THING.term(TERM.source)} className="col" style={{ ...at(props.rect), gap: 4, justifyContent: "center" }}>
      <div className="row" style={{ gap: 3, flexWrap: "wrap", alignItems: "center" }}>
        {fall.sources.map((s) => (
          <SourceToken key={s.card} card={s.card} colours={s.colours} rested={s.rested} size={props.size} />
        ))}
      </div>
      <div className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
        <Count n={fall.manaNow} title="Mana" line="What you may spend now: your sources' mana and each ready seam." field={VALUE.manaNow} thing={THING.term(TERM.mana)} size={props.big} />
        {pool.map((c) => (
          <Count key={c} glyph={c} n={fall.mana[c]} title={`${c[0]!.toUpperCase()}${c.slice(1)}`} line={`${c[0]!.toUpperCase()}${c.slice(1)} mana in the pool.`} field={VALUE.mana(c)} thing={THING.term(c)} size={Math.max(PHONE.text, props.big * 0.6)} />
        ))}
        {fall.mana.any > 0 && <Count glyph="generic" n={fall.mana.any} title="Any colour" line="Mana of any colour in the pool." size={Math.max(PHONE.text, props.big * 0.6)} />}
      </div>
    </div>
  );
}

function SourceToken(props: { readonly card: number; readonly colours: readonly Colour[]; readonly rested: boolean; readonly size: number }) {
  const tip = useTip({ title: "A source", line: `${props.colours.join(" or ")}${props.rested ? ", spent this turn" : ""}.` });
  return (
    <span {...tip} role="img" aria-label={`Source ${props.colours.join(" ")}`} data-card-uid={props.card} data-card-zone={ZONE.sources} data-rested={props.rested ? "" : undefined} style={{ ...CHIP, width: props.size, height: props.size, borderRadius: props.size / 2, display: "inline-flex", alignItems: "center", justifyContent: "center", opacity: props.rested ? 0.45 : 1 }}>
      {props.colours.map((c) => (
        <Glyph key={c} name={c} size={Math.round(props.size * (props.colours.length > 1 ? 0.45 : 0.7))} />
      ))}
    </span>
  );
}

/** The ink's or the Bite's toggle: a control when the module takes the change, else its state alone with why in its tooltip. */
function Toggle(props: { readonly control: string; readonly glyph: GlyphName; readonly on: boolean; readonly actionKey: ActionKey | null; readonly why: string | null; readonly rect: Rect; readonly title: string; readonly line: string; readonly n: number | null; readonly field: string; readonly thing: string }) {
  const tip = useTip({ title: props.title, line: props.actionKey === null && props.why !== null ? `${props.line} ${props.why}` : props.line });
  const style: CSSProperties = { ...at(props.rect), ...CHIP, padding: 0, minWidth: 0, minHeight: 0, display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, fontSize: Math.max(PHONE.text, props.rect.h * 0.28), ...(props.on ? { background: "var(--hot)", color: "var(--on-hot)" } : {}) };
  const face = (
    <>
      <Glyph name={props.glyph} size={Math.round(props.rect.h * 0.48)} />
      {props.n !== null && <span data-value-of={props.field}>{props.n}</span>}
    </>
  );
  if (props.actionKey === null)
    return (
      <span {...tip} role="img" aria-label={props.title} data-thing={props.thing} data-on={props.on ? "" : undefined} style={{ ...style, opacity: 0.6 }}>
        {face}
      </span>
    );
  return (
    <ActionButton actionKey={props.actionKey} control={props.control} tip={tip} attrs={{ "data-thing": props.thing, ...(props.on ? { "data-on": "" } : {}) }} style={style}>
      {face}
    </ActionButton>
  );
}

/** What the turn's end will do, before END TURN: what the hunter loses, and what reaches Maren (an unknown part marked). */
function OutcomeStrip(props: { readonly t: TurnView | null; readonly hunter: EnemyView | null; readonly rect: Rect; readonly size: number }) {
  const o = props.t?.outcome ?? null;
  const tip = useTip({ title: "If you end the turn now", line: o === null ? "Nothing is forecast yet." : `The hunter loses ${o.hunter}. ${o.maren.afterBlock} of the hunt's ${o.maren.total} reaches you past your guards${o.maren.unknown ? ", and some of its turn cannot be known yet" : ""}.` });
  if (props.t === null || o === null) return null;
  const says = outcomeSays(props.t, props.hunter === null ? null : (props.hunter.uid as number));
  return (
    <div {...tip} data-region="outcome" className="row display" style={{ ...at(props.rect), ...CHIP, gap: 10, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", fontSize: props.size }}>
      <span className="row" style={{ gap: 3, alignItems: "center", flexWrap: "nowrap" }} {...(says.hunter === null ? {} : saysAttrs(says.hunter))}>
        <Glyph name="strike" size={Math.round(props.size * 1.1)} />
        <span data-value-of={VALUE.hunterLoses}>{o.hunter}</span>
      </span>
      <span className="row" style={{ gap: 3, alignItems: "center", flexWrap: "nowrap" }} {...(says.maren === null ? {} : saysAttrs(says.maren))}>
        <Glyph name="health" size={Math.round(props.size * 1.1)} />
        <span data-value-of={VALUE.marenTakes}>{o.maren.afterBlock}</span>
        {o.maren.unknown && <Glyph name="hidden" size={Math.round(props.size * 0.9)} />}
      </span>
    </div>
  );
}

// ---- the pending choices ------------------------------------------------------------------------------------------------------

type Scry = Extract<NonNullable<EncounterView["pending"]>, { readonly choice: "scryPlace" }>;

/** A scry's answer in words: the cards kept on top in order, or none (to the bottom). */
export function scryLabel(key: string, cards: readonly { readonly uid: unknown; readonly name: string }[]): string {
  const kept = key.slice("scryPlace:".length).split(",").filter((s) => s !== "");
  if (kept.length === 0) return "BOTTOM";
  if (cards.length <= 1) return "TOP";
  return `TOP: ${kept.map((u) => cards.find((c) => String(c.uid) === u)?.name ?? u).join(", ")}`;
}

/**
 * What a scry's answer does to the unseen pile, as the pack's own step does it (`PgObs.scry`): the page's claim on its
 * press (`page.says-true`; the slice's integrator, 2026-12-20: no press claimed it, `page.says-unclaimed` on fight-scry).
 */
export function scrySays(key: string, scry: ScryView | null): Says | null {
  const after = scry?.after[key];
  if (scry === null || after === undefined || after === scry.unseen) return null;
  return after < scry.unseen ? { what: "costs", of: "draw", n: scry.unseen - after, on: [key] } : { what: "gains", of: "draw", n: after - scry.unseen, on: [key] };
}

/**
 * A scry the engine waits on (a follower's join looks at the top of the unseen pile, Whisk's): the cards it shows, and
 * one press for each answer the engine takes. Drawn over the stage, never over the hand.
 */
function ScryPanel(props: { readonly scry: Scry; readonly at: ScryView | null; readonly legal: readonly Legal<Shape>[]; readonly rect: Rect; readonly card: { readonly w: number; readonly h: number }; readonly phone: boolean }) {
  const cards = [...props.scry.window, ...props.scry.revealed].filter((c, i, all) => all.findIndex((x) => x.uid === c.uid) === i);
  const keys = props.legal.filter((l) => (l.key as string).startsWith("scryPlace:")).map((l) => l.key);
  const by = props.scry.by?.name ?? null;
  // On a phone the cards stand beside the prompt and its answers, so the panel keeps inside the stage's low height.
  return (
    <div data-region="choice" className={props.phone ? "row" : "col"} style={{ ...at(props.rect), ...CHIP, background: "var(--paper)", color: "var(--on-paper)", alignItems: "center", justifyContent: "center", gap: 6, padding: 6, boxSizing: "border-box", flexWrap: "nowrap", zIndex: 13 }}>
      <div className="row" style={{ gap: 6, flexWrap: "nowrap", order: props.phone ? 0 : 1 }}>
        {cards.map((c) => (
          <Card key={c.uid as number} face={faceOf(c, c.uid as number)} w={props.card.w} h={props.card.h} zone="scry" kindWord={false} tips />
        ))}
      </div>
      <span data-words="prompt" className="display" style={{ fontSize: props.phone ? 14 : 20, order: props.phone ? 1 : 0 }}>
        {by === null ? "The top of your pile" : `${by}: the top of your pile`}
      </span>
      <div className="row" style={{ gap: 8, flexWrap: "nowrap", justifyContent: "center", order: 2 }}>
        {keys.map((k) => (
          <ActionButton key={k} actionKey={k} attrs={scryAttrs(k, props.at)} style={{ minHeight: PHONE.tap, minWidth: props.phone ? 72 : 96 }}>
            {scryLabel(k, cards)}
          </ActionButton>
        ))}
      </div>
    </div>
  );
}

const scryAttrs = (key: string, scry: ScryView | null): Readonly<Record<string, string>> | undefined => {
  const says = scrySays(key, scry);
  return says === null ? undefined : saysAttrs(says);
};

/** Where a scry's panel stands: over the stage's middle, inside the stage, so the hand stays uncovered. */
export function scryRect(stage: Rect, phone: boolean): Rect {
  const w = Math.round(stage.w * (phone ? 0.8 : 0.5));
  const h = Math.min(stage.h - 16, phone ? 100 : 260);
  return { x: Math.round(stage.x + (stage.w - w) / 2), y: stage.y + 8, w, h };
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/** How far a fanned card's whole face is drawn above its spine when it is shown (the peek), as a share of its height. */
const PEEK_LIFT = 0.26;

/** A fanned card's whole face, drawn above its slot while it is pointed at, focused or picked; it takes no pointer. */
function Peek(props: { readonly card: HandCard; readonly slot: { readonly x: number; readonly y: number }; readonly room: number; readonly size: { readonly w: number; readonly h: number } }) {
  const left = Math.max(0, Math.min(props.room - props.size.w, props.slot.x));
  return (
    <div data-peek="" aria-hidden="true" style={{ position: "absolute", left, top: props.slot.y - props.size.h * PEEK_LIFT, width: props.size.w, height: props.size.h, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={faceOf(props.card, -1)} w={props.size.w} h={props.size.h} zone="peek" playable={props.card.playable} kindWord={false} />
    </div>
  );
}

/**
 * A card with a foe, picked up by a press and then played on its foe; with one foe to go to, Enter plays it at once. A
 * card no play takes is marked `aria-disabled`, never `disabled`: a disabled button takes no tap, so a finger never saw
 * its face, and the keys never reached it (the slice's integrator, 2026-12-20: the shell's hand.spec touched Bosun and no
 * peek opened). Its press picks nothing up (`pick` reads its plays).
 */
function AimButton(props: { readonly card: HandCard; readonly plays: number; readonly one: ActionKey | null; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip({ title: props.card.name, line: props.plays === 0 ? (props.card.why ?? "It can't be played now.") : props.aimed ? "Now pick its foe, or press it again to put it back." : "Drag it onto its foe, or pick it up and then pick its foe." });
  if (props.one !== null)
    return (
      <ActionButton keyboardOnly actionKey={props.one} control="aim" tip={tip} style={props.style} attrs={props.aimed ? { ...props.attrs, "data-selected": "true" } : props.attrs}>
        {props.children}
      </ActionButton>
    );
  return (
    <UiButton
      control="aim"
      label={props.card.name}
      selected={props.aimed}
      onClick={props.onPick}
      style={props.plays === 0 ? { ...props.style, cursor: "default" } : props.style}
      attrs={props.plays === 0 ? { ...props.attrs, "aria-disabled": "true" } : props.attrs}
      tip={tip}
    >
      {props.children}
    </UiButton>
  );
}

/** A picked-up card's play on a foe by a press on the foe's figure (its plate takes the same press). Out of the Tab order. */
function AimAt(props: { readonly card: string; readonly target: string; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: props.target, line: `Press to play ${props.card} on ${props.target}.` });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>{null}</ActionButton>;
}

export function Fight(props: Props) {
  const { model: m, send, box } = props;
  const [peek, setPeek] = useState<number | null>(null);
  const touched = useRef(false);
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const o = pageObs(m);
  const enc = encounterOf(o);
  const laid = layoutFor(m, box);
  const held = presentedHand(m);
  if (o === null || enc === null || laid === null || held === null) return null;
  const { l, fall, foes } = laid;
  const z = sizesOf(box);
  const phone = box.form === "phone";
  const u = phone ? PHONE.u : 1;
  const tap = phone ? PHONE.tap : 40;
  const v = m.view;
  // The turn the controls set: the newest observation's (the legal actions are its), drawn while it is her turn.
  const t = (m.obs as PgObs | null)?.turn ?? null;
  const ink: InkView | null = mechOf(o)?.ink ?? null;
  const legalKeys = new Set(m.legal.map((x) => x.key as string));
  const legalKey = (k: ActionKey | null | undefined): ActionKey | null => (k !== null && k !== undefined && legalKeys.has(k) ? k : null);
  const act = (key: ActionKey) => send({ kind: "act", key });
  const spending = t?.spend?.open === true;
  const aim = m.local.aim;
  const aimPlays = aim === null ? [] : playsOf(m.legal, aim);
  const aimName = aim === null ? "" : (held.hand.find((x) => x.uid === aim)?.name ?? "the card");
  // The card held now, by a drag or picked up by a press: every foe it can go to is ringed while it is (LN2061c).
  const heldUid = dragged ?? aim;
  const heldFor = heldUid === null ? [] : playsOf(m.legal, heldUid);
  const hunter = foes.find(isHunter) ?? null;

  // A card is played by a deliberate drop (on its foe, or on the stage) or by Enter once focused, never by a press alone:
  // a press picks up a card with a foe.
  const pick = (uid: number) => {
    if (aims(playsOf(m.legal, uid))) send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  };
  const dragCard = (uid: number) => (e: PointerEvent<HTMLDivElement>) => {
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => m.shell.replayKind === "other",
      onDrop: (card, target) => {
        const plays = playsOf(m.legal, card);
        const key = playAt(plays, target);
        if (key !== null) {
          act(key);
          return "taken";
        }
        // A card with several foes to go to, let go on the open stage: picked up, its foes ringed for a press.
        if (target === DROP.stage && aims(plays)) {
          send({ kind: "local", msg: { t: "aim", card } });
          return "taken";
        }
        return "none";
      },
    });
  };
  // A follower dragged onto the fall eats, onto a strike's chip guards it: the order's key, when the engine lists it.
  const dragFollower = (f: FollowerView) => (e: PointerEvent<HTMLDivElement>) => {
    startDrag({
      uid: f.id,
      from: ZONE.floor,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => m.shell.replayKind === "other",
      onDrop: (_id, target) => {
        const order: OrderChoice | null = target === DROP.fall ? { kind: "e" } : target?.startsWith("guard:") === true ? { kind: "g", guards: target.slice(6) === "h" ? "h" : Number(target.slice(6)) } : null;
        const key = order === null ? null : legalKey(KEY.order(f.id, order));
        if (key === null) return "none";
        act(key);
        return "taken";
      },
    });
  };

  // ---- the floor and the hunt
  const followerAt = (f: FollowerView) => followerPlace(l, f);
  const foeAt = (uid: number) => foePlace(l, foes, uid);
  const blocks = t?.outcome?.blocks ?? fall.blocks;
  const blockOf = (id: number) => {
    const b = blocks.find((x) => x.striker === id);
    return b === undefined ? null : (foes.find((e) => (e.uid as number) === b.kin)?.name ?? "A kin");
  };
  const strikes = strikesShown(t, fall);
  const foeOfStrike = (s: StrikeRef): EnemyView | null => foes.find((e) => strikeOf(e) === s) ?? null;
  // A strike's guard chip stands beside its intent, on the intent row's left: the strike it guards is the one beside it.
  const guardRect = (s: StrikeRef): Rect | null => {
    const e = foeOfStrike(s);
    if (e === null) return null;
    const p = foeAt(e.uid as number);
    const head = intentAt(p.feet, p.height);
    const half = (Math.max(1, foeIntent(e)?.chips.length ?? 1) * 54 * u) / 2;
    const x = Math.max(l.stage.x + 2, Math.round(head.x - half - tap - 4));
    const y = Math.max(l.stage.y + 2, Math.round(head.y - 15 * u - tap / 2));
    return { x, y, w: tap, h: tap };
  };
  const ringOpen = t === null || spending ? null : t.ring;
  const lines: { from: Point; to: Point; kind: "guard" | "block"; id: string }[] = [];
  for (const f of fall.followers) {
    const ord = orderShown(t, f);
    if (ord?.kind !== "g" || ord.guards === undefined) continue;
    const r = guardRect(ord.guards);
    if (r === null) continue;
    const p = followerAt(f);
    lines.push({ from: { x: p.feet.x, y: p.feet.y - p.height * 0.6 }, to: { x: r.x + r.w / 2, y: r.y + r.h }, kind: "guard", id: `g${f.id}` });
  }
  for (const b of blocks) {
    const f = fall.followers.find((x) => x.id === b.striker);
    if (f === undefined || !foes.some((e) => (e.uid as number) === b.kin)) continue;
    const p = followerAt(f);
    const k = foeAt(b.kin);
    lines.push({ from: { x: p.feet.x, y: p.feet.y - p.height * 0.5 }, to: { x: k.feet.x, y: k.feet.y - k.height * 0.5 }, kind: "block", id: `b${b.kin}-${b.striker}` });
  }

  // ---- the hand
  const slots = slotsOf(box, l, held.hand.length);
  const peekUid = peek ?? aim;
  const peekAt = peekUid === null ? -1 : held.hand.findIndex((x) => x.uid === peekUid);
  const peeked = peekAt < 0 || slots[peekAt]?.spine !== true ? null : { card: held.hand[peekAt]!, slot: slots[peekAt]! };
  const pending = enc.pending;
  const scry = pending !== null && pending.choice === "scryPlace" ? pending : null;
  const choice = pending !== null && pending.choice !== "scryPlace" ? pending : null;
  const done = m.legal.find((x) => packOf(x)?.t === "doneChoosing")?.key ?? null;
  const end = legalKey(t?.end.key) ?? endTurnKey(m.legal);
  const endName = (t?.end.name ?? "End turn").toUpperCase();
  const handFace = (uid: number) => {
    const h = held.hand.find((x) => x.uid === uid);
    if (h !== undefined) return faceOf(h, h.uid);
    const f = fall.followers.find((x) => x.id === uid);
    return f === undefined ? null : printedFaceOf(f.kind, f.tier);
  };
  // The piles and the limit: in the band's left column on a desk, at the rail's top on a phone.
  const piles: Rect = phone ? { x: l.sources.x, y: l.outcome.y + l.outcome.h + 4, w: l.sources.w, h: 26 } : { x: 12, y: l.bandTop + 16, w: z.left - 24, h: z.band - 32 };
  const sources: Rect = phone ? { ...l.sources, y: piles.y + piles.h + 4, h: Math.max(30, l.sources.h - piles.h - 8) } : l.sources;
  const big = phone ? 18 : 26;
  const exhausted = enc.exhausted.length;
  const intentU = u;
  const marenFeet = l.hero.feet;
  const heroRect = plateUnder(l, marenFeet, z.plate.hero, z.plateH);

  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar m={m} box={box} send={send} />
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)" }} />
      {phone && <div data-region="rail" style={{ position: "absolute", left: l.stage.x + l.stage.w, right: 0, top: l.stage.y, bottom: 0, background: "var(--ink)", borderLeft: "var(--stroke-hair) solid var(--line)" }} />}
      {/* The stage takes a card dropped on no foe: a play with no target. */}
      <div data-drop={DROP.stage} aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      {ringOpen !== null && legalKey(KEY.ringOff) !== null && (
        <ActionButton actionKey={KEY.ringOff} control={CONTROL.ringOff} attrs={{ tabIndex: "-1" }} style={{ ...at(l.stage), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "default" }}>
          {null}
        </ActionButton>
      )}
      <Lines lines={lines} box={box.size} />
      <Plate plate={heroPlate(o, enc, v)} name="Maren" rect={heroRect} u={u} />
      {fall.glowing && <Count glyph="glowing" thing={THING.term(TERM.glowing)} n={null} title="The floor glows" line="A dark hunter's strike can be read while your floor glows." size={big * 0.7} style={{ position: "absolute", left: heroRect.x, top: heroRect.y - tap * 0.6 }} />}
      {foes.map((e) => {
        const uid = e.uid as number;
        const p = foeAt(uid);
        const plate = foePlate(e, v);
        const isH = isHunter(e);
        const plateRect = plateUnder(l, p.feet, isH ? z.plate.hunter : z.plate.kin, z.plateH);
        const dropRect = figureRect(p.feet, p.height, Math.round(p.height * 0.6), plateRect);
        const key = aimPlays.find((k) => k.target === uid)?.key ?? null;
        const ringed = heldFor.some((k) => k.target === uid);
        const head = intentAt(p.feet, p.height);
        return (
          <div key={uid} data-thing={THING.foe(e.enemy as string)} style={{ display: "contents" }}>
            {/* Where a card is dropped on this foe: its figure down to its plate. */}
            <div data-drop={DROP.foe(uid)} aria-hidden="true" style={{ ...at(dropRect), pointerEvents: "none", ...(ringed ? { outline: "2px dashed var(--focus)", outlineOffset: 2, borderRadius: 12 } : {}) }} />
            {key !== null && <AimAt card={aimName} target={e.name} actionKey={key} rect={dropRect} />}
            <IntentRow figure={plate.figure} intent={plate.intent} u={intentU} style={{ position: "absolute", left: head.x, top: head.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }} />
            <Plate plate={plate} name={e.name} rect={plateRect} u={u} actionKey={key} style={ringed ? AIMED_LOOK : undefined} />
          </div>
        );
      })}
      {fall.followers.map((f) => {
        const p = followerAt(f);
        const plateRect = plateUnder(l, p.feet, z.plate.follower, z.plateH);
        const rect = figureRect(p.feet, p.height, Math.max(tap, Math.round(p.height * 0.55)), { ...plateRect, h: 0, y: p.feet.y });
        const ringKey = spending ? null : legalKey(KEY.ring(f.id));
        return (
          <div key={f.id} style={{ display: "contents" }}>
            <FollowerAnchor f={f} rect={rect} ringKey={ringKey} onPointerDown={ringKey === null ? null : dragFollower(f)} />
            <FollowerPlate f={f} order={orderShown(t, f)} rect={plateRect} u={u} blockedBy={blockOf(f.id)} />
          </div>
        );
      })}
      {fall.kitWaiting.length > 0 && <Count n={fall.kitWaiting.length} thing={THING.term(TERM.kit)} title="Waiting for a place" line={`${fall.kitWaiting.join(", ")}: the floor is full, so ${fall.kitWaiting.length === 1 ? "it waits" : "they wait"} for a place.`} size={big * 0.7} style={{ position: "absolute", left: l.floor[1]![0]!.x, top: l.stage.y + 4, ...CHIP, padding: "2px 6px" }}>+</Count>}
      {strikes.map((s) => {
        const r = guardRect(s);
        const e = foeOfStrike(s);
        if (r === null || e === null) return null;
        const choice = ringOpen === null ? null : (t!.choices[ringOpen] ?? []).find((c) => c.order.kind === "g" && c.order.guards === s);
        const key = legalKey(choice?.key);
        const guards = fall.followers.filter((f) => { const ord = orderShown(t, f); return ord?.kind === "g" && ord.guards === s; }).length;
        return <GuardChip key={String(s)} s={s} rect={r} actionKey={key} guards={guards} foe={e.name} lit={key !== null} />;
      })}
      {ringOpen !== null && t !== null && (() => {
        const f = fall.followers.find((x) => x.id === ringOpen);
        if (f === undefined) return null;
        const p = followerAt(f);
        return <Ring t={t} f={f} feet={p.feet} height={p.height} stage={l.stage} size={tap} />;
      })()}
      {/* The fall: what the hunt leaves on the floor, eaten by a follower dragged onto it. */}
      <div data-zone={ZONE.fall} data-drop={DROP.fall} data-thing={THING.term(TERM.fall)} style={{ ...at(l.fall), ...CHIP, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxSizing: "border-box" }}>
        <Count glyph="fall" n={fall.fall} title="The fall" line={`${fall.fall} food on the floor. A follower dragged here eats from it.${fall.putDown > 0 ? ` ${fall.putDown} put down this turn.` : ""}`} field={VALUE.fall} size={big} />
        {fall.putDown > 0 && <span data-thing={THING.term(TERM.putDown)} style={{ fontSize: Math.max(PHONE.text, big * 0.6) }}>+<span data-value-of={VALUE.putDown}>{fall.putDown}</span></span>}
      </div>
      {fall.rivalSources !== null && <Count glyph="source" n={fall.rivalSources} title="The rival's sources" line={`What it can pay each turn.${fall.rivalHand === null ? "" : ` Its hand: ${fall.rivalHand.join(", ")}.`}`} size={big * 0.7} style={{ position: "absolute", left: l.stage.x + l.stage.w - 70, top: l.stage.y + 6, ...CHIP, padding: "2px 6px" }} />}
      {fall.dealtAgain && v?.encounter?.turn === 1 && <Captions by={{ words: "screen", attrs: { "data-thing": THING.term(TERM.dealtAgain) } }} lines={[{ by: null, text: "Dealt again" }]} style={{ position: "absolute", left: l.stage.x + 16, top: l.stage.y + 8 }} />}
      {scry !== null && <ScryPanel scry={scry} at={o.scry} legal={m.legal} phone={phone} card={phone ? { w: 62, h: 86 } : { w: 96, h: 136 }} rect={scryRect(l.stage, phone)} />}
      {choice !== null && (
        <span data-region="choice" data-words="prompt" className="display" style={{ position: "absolute", left: l.hand.x, top: l.bandTop - 30, fontSize: "var(--fs-lg)" }}>
          {choice.choice === "topdeck" ? "ON TOP" : "SET ASIDE"} <span data-value-of="choice-left">{choice.remaining}</span>
        </span>
      )}
      {spending && t?.spend !== null && t?.spend !== undefined && (
        <div data-region="spend" className="row display" style={{ position: "absolute", left: l.hand.x, top: l.bandTop - tap - 6, gap: 10, alignItems: "center" }}>
          <span data-words="prompt" style={{ fontSize: "var(--fs-lg)" }}>
            SPEND {t.spend.extra}
          </span>
          <ActionButton actionKey={legalKey(KEY.spendBack)} control={CONTROL.spendBack} style={{ minHeight: tap, minWidth: tap }}>
            BACK
          </ActionButton>
        </div>
      )}

      {/* ---- the right column */}
      <OutcomeStrip t={t} hunter={hunter} rect={l.outcome} size={phone ? 14 : 18} />
      <Sources fall={fall} rect={sources} size={phone ? 22 : 28} big={big} />
      {t !== null && !spending && (
        <>
          <Toggle control={CONTROL.ink} glyph="ink" on={t.ink.on} actionKey={legalKey(t.ink.key)} why={t.ink.why} rect={l.ink} title="Ink" line={ink === null ? "Ink the water." : `Inked ${ink.inks} ${ink.inks === 1 ? "time" : "times"} this fight. The next costs ${ink.next.draw ? "a card and " : ""}${ink.next.health} health.`} n={ink?.inks ?? null} field={VALUE.inks} thing={THING.term(TERM.ink)} />
          <Toggle control={CONTROL.bite} glyph="bite" on={t.bite.on} actionKey={legalKey(t.bite.key)} why={t.bite.why} rect={l.bite} title="Bite" line={`Maren bites the hunter herself, for ${t.bite.price} health.`} n={t.bite.price} field={VALUE.bitePrice} thing={THING.term(TERM.bite)} />
        </>
      )}
      <div className="row" style={{ position: "absolute", left: l.endTurn.x, top: l.endTurn.y, width: l.endTurn.w, height: l.endTurn.h }}>
        {done !== null ? (
          <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ width: "100%", height: "100%", fontSize: phone ? 16 : "var(--fs-xl)" }}>
            DONE
          </ActionButton>
        ) : (
          <ActionButton actionKey={end} reason={end === null ? (scry !== null ? "Choose what stays on top of your pile first." : "Not now.") : undefined} moveOn="end-turn" control={CONTROL.endTurn} style={{ width: "100%", height: "100%", fontSize: phone ? 16 : "var(--fs-xl)" }}>
            {endName}
          </ActionButton>
        )}
      </div>
      <UndoButton style={phone ? { position: "absolute", left: l.stage.x + l.stage.w * 0.42, top: l.stage.y + 4, minWidth: tap, minHeight: tap } : { position: "absolute", left: 12, bottom: 12, minWidth: tap, minHeight: tap }} />

      {/* ---- the piles, the limit and the hand */}
      <div className={phone ? "row" : "col"} style={{ ...at(piles), gap: phone ? 8 : 12, alignItems: phone ? "center" : "flex-start", flexWrap: "nowrap" }}>
        <Pile zone={ZONE.draw} n={held.draw} title="Unseen" line="Cards still to draw." size={phone ? 14 : 20} />
        <Pile zone={ZONE.discard} n={held.discard} title="Spent" line="Played and spent cards." size={phone ? 14 : 20} thing={THING.term(TERM.spent)} />
        {exhausted > 0 && <Pile zone={ZONE.exhausted} n={exhausted} title="Out" line="Cards out of this fight: the followers standing, the sources laid." size={phone ? 14 : 20} />}
        <Count n={fall.handLimit} title="Hand limit" line={`You may end the turn holding ${fall.handLimit} cards; past that, you spend the rest.`} field={VALUE.handLimit} thing={THING.term(TERM.handLimit)} size={phone ? 14 : 20} style={CHIP}>
          <span aria-hidden="true">≤</span>
        </Count>
      </div>
      {/* Its own stacking context: the fan's order and the peek over it stay under the page's panels, drawers and tips. */}
      <div data-zone={ZONE.hand} style={{ ...at(l.hand), isolation: "isolate" }}>
        {slots.map((r, i) => {
          const h = held.hand[i];
          // An empty slot draws nothing, the cards keeping their places.
          if (h === undefined) return null;
          const place = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, zIndex: i + 1 } as const;
          const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
          const fan = { "data-fan": ZONE.hand };
          const chosen = choice === null ? null : (m.legal.find((x) => { const a = packOf(x); return a?.t === "chooseCard" && (a.card as number) === h.uid; })?.key ?? null);
          const spendKey = spending ? legalKey(KEY.spend(h.uid)) : null;
          const marked = spending && t?.spend?.marked.includes(h.uid) === true;
          const plays = choice === null && !spending ? playsOf(m.legal, h.uid) : [];
          const says = choice !== null ? choiceSays(h.uid, chosen) : playSays(h.uid, plays);
          const face = <Card face={faceOf(h, h.uid)} w={r.w} h={r.h} zone={ZONE.hand} playable={choice !== null ? chosen !== null : spending ? spendKey !== null : h.playable} kindWord={false} tips selected={aim === h.uid || marked} spine={r.spine} inSight={r.inSight} onPointerDown={plays.length > 0 ? dragCard(h.uid) : undefined} />;
          const one = soleTargetPlay(plays);
          const control = spending ? (
            <ActionButton actionKey={spendKey} control={CONTROL.spend(h.uid)} style={style} attrs={marked ? { ...fan, "data-selected": "true" } : fan}>
              {face}
            </ActionButton>
          ) : choice !== null ? (
            <ActionButton actionKey={chosen} style={style} attrs={fan}>
              {face}
            </ActionButton>
          ) : plays.length === 1 && plays[0]!.target === null ? (
            <ActionButton keyboardOnly actionKey={plays[0]!.key} style={style} attrs={fan}>
              {face}
            </ActionButton>
          ) : (
            <AimButton card={h} plays={plays.length} one={one} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style} attrs={fan}>
              {face}
            </AimButton>
          );
          // A fanned card shows its whole face when pointed at or focused (the peek); a touch picks it first, so a finger
          // sees the card; no touch plays it. A press on a card with one foe to go to picks it up here.
          return (
            <div
              key={h.uid}
              style={place}
              data-thing={THING.card(h.card)}
              {...(says === null ? {} : saysAttrs(says))}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(h.uid)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setPeek((q) => (q === h.uid ? null : q))}
              onFocus={() => setPeek(h.uid)}
              onBlur={() => setPeek((q) => (q === h.uid ? null : q))}
              onPointerDownCapture={(e) => (touched.current = e.pointerType === "touch")}
              onClickCapture={(e) => {
                if (spending || choice !== null) return;
                if (e.detail !== 0 && one !== null) {
                  e.preventDefault();
                  e.stopPropagation();
                  pick(h.uid);
                  return;
                }
                if (e.detail === 0 || !r.spine || !touched.current || aim === h.uid) return;
                e.preventDefault();
                e.stopPropagation();
                send({ kind: "local", msg: { t: "aim", card: h.uid } });
              }}
            >
              {control}
            </div>
          );
        })}
        {peeked !== null && <Peek card={peeked.card} slot={peeked.slot} room={l.hand.w} size={z.card} />}
      </div>
      <DragLayer faceOf={handFace} />
    </div>
  );
}

/** The fight's keys: E ends the turn (END TURN's key, or DONE's in the spend step) when it is legal. */
export const fightKeys: Views<Shape>["keys"] = (e, m, send) => {
  if (e.key !== "e" && e.key !== "E") return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const key = endTurnKey(m.legal);
  if (key === null) return false;
  send({ kind: "act", key });
  return true;
};
