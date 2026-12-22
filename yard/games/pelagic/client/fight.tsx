// The fight's page (packages/shell/src/game.ts `Views.fight`; the T7 fight unit, round 1, 2026-12-20), drawn over the
// stage the shell stands from `stage` (table.tsx `sceneOf`): the run bar; Maren's plate; each follower at its place on
// the floor with its power, its toughness, its order and its marks; each foe's plate and its intent over its head; the
// guards and the kin's blocks as lines; the fall; the sources and the mana; the ink and END TURN; what the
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
import { modulesOf, rulesOf } from "../../../packages/core/src/index.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { deckSaid, numberWord } from "../mechanics/fall/words.ts";
import type { ActionKey, Input, Legal, PlateModel, Point, Rect, StatusChip, Views, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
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
import { game } from "../content/index.ts";
import type { BlockWhy } from "../mechanics/types.ts";
import { COLOUR_WORD } from "../mechanics/types.ts";
import { BLOCK_WHY } from "../mechanics/fall/observe.ts";
import { cup, endTurnShell } from "../skin/ui.ts";
import { RunBar } from "./bar.tsx";
import { AfterMarks, fallLine, foeLine, followerLine, heroLine, reachLine, withLine } from "./after.tsx";
import { BodyNumbers, bodyLine, bodySize, followerChips } from "./body.tsx";
import { faceOf, printedFaceOf } from "./cards.tsx";
import { packOf } from "./gestures.tsx";
import { UndoControl } from "./undo.tsx";
import type { Colour, FallView, FightLayout, FollowerView, GlyphName, InkView, KinView, Msg, OrderChoice, OrderKind, PgObs, ScryView, Shape, Standing, StrikeRef, TurnView } from "./shape.tsx";
import { CONTROL, DROP, FIG, KEY, THING, VALUE, ZONE, mechOf, pageObs } from "./shape.tsx";
import type { HandCard } from "./table.tsx";
import { costRoom } from "./skin.tsx";
import { encounterOf, figureRect, foeIntent, foePlace, foePlate, followerPlace, heroPlate, intentAt, isHunter, layoutFor, nameInSight, presentedHand, sizesOf, slotsOf, strikeOf, termShort, wordWidth } from "./table.tsx";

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

/**
 * A card with no foe: the play a press on the stage makes once the card is picked up by a press (LN503, the architect's
 * gesture table: "drag onto the stage, or click the card and then the stage"), or null for a card with a foe.
 */
export function freePlay(plays: readonly Play[]): ActionKey | null {
  return plays.find((x) => x.target === null)?.key ?? null;
}

/**
 * What a press on a hand card does, a press and not a drag: it picks the card up (its foes ringed for the next press, or
 * the open stage its place, LN2061c, LN503), or puts it back when it is the card held; nothing for a card no play takes.
 */
export function pressCard(plays: readonly Play[], aim: number | null, uid: number): Msg | null {
  if (plays.length === 0) return null;
  return aim === uid ? { t: "drop" } : { t: "aim", card: uid };
}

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

/**
 * What a hand card let go over `target` (a `data-drop`) does: its play there (`playAt`); or, a card with several foes
 * to go to let go on the open stage, picked up, its foes ringed for a press. Null: it goes back to the hand.
 */
export function dropCard(plays: readonly Play[], card: number, target: string | null): Input<Msg> | null {
  const key = playAt(plays, target);
  if (key !== null) return { kind: "act", key };
  return target === DROP.stage && aims(plays) ? { kind: "local", msg: { t: "aim", card } } : null;
}

/** The order a follower let go over `target` gives: on the fall it eats, on a strike's chip it guards that strike. */
export function dropOrder(target: string | null): OrderChoice | null {
  if (target === DROP.fall) return { kind: "e" };
  if (target?.startsWith("guard:") !== true) return null;
  const s = target.slice("guard:".length);
  return { kind: "g", guards: s === "h" ? "h" : Number(s) };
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
 * moves her health (no ink, nothing of the hunt's turn unknown).
 */
export function outcomeSays(t: TurnView, hunter: number | null): { readonly hunter: Says | null; readonly maren: Says | null } {
  const o = t.outcome;
  const end = t.end.key;
  // In the spend step's door (`spend:open`) END TURN ends nothing yet: no claim.
  if (o === null || !end.startsWith("endTurn:")) return { hunter: null, maren: null };
  const quiet = !t.ink.on && !o.maren.unknown;
  return {
    hunter: hunter === null ? null : { what: "hits", of: valueField.hp(FIG.foe(hunter)), n: o.hunter, on: [end] },
    maren: quiet ? { what: "hits", of: valueField.hp(FIG.hero), n: o.maren.afterBlock, on: [end] } : null,
  };
}

// ---- the orders --------------------------------------------------------------------------------------------------------

/**
 * Each order's mark (shape.tsx GLYPHS, one mark a thing), its word (the tooltip's title) and its line, the order's term's
 * own sentence (LN2087): the client's lines said nothing past the word ("Wait. It waits.", "Strike. It strikes the
 * hunter", the first-timer's reading; the slice's p1 fixer, 2026-12-20).
 */
const order = (glyph: GlyphName, word: string, term: string) => ({ glyph, word, line: termShort(term), term });
export const ORDER: Readonly<Record<OrderKind, { readonly glyph: GlyphName; readonly word: string; readonly line: string; readonly term: string }>> = {
  s: order("strike", "Strike", "strike"),
  g: order("guard", "Guard", "guard"),
  e: order("eat", "Eat", "eat"),
  t: order("tend", "Tend", "tend-order"),
  w: order("wait", "Wait", "wait"),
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

/**
 * A mark and a number, its words in a tooltip; a number not known yet is left blank, never 0. `quiet`: a part of a
 * larger anchor of words (a phone's sources and mana, one anchor a finger can find), drawn with no tooltip of its own.
 * On a phone an anchor is never smaller than a tap (`PHONE.tap`, LN4011): its box grows round what it draws.
 */
function Count(props: { readonly glyph?: GlyphName; readonly n: number | null; readonly title: string; readonly line: string; readonly said?: string; readonly field?: string; readonly zone?: string; readonly thing?: string; readonly size: number; readonly quiet?: boolean; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  // Its page rides on its tooltip (LN2094); a quiet part of a larger anchor carries none, its anchor's is the one.
  const tip = useTip({ title: props.title, line: props.line }, props.thing === undefined ? {} : { page: props.thing });
  const phone = useForm() === "phone";
  const room: CSSProperties = phone && props.quiet !== true ? { minWidth: PHONE.tap, minHeight: PHONE.tap, justifyContent: "center", boxSizing: "border-box" } : {};
  return (
    <span {...(props.quiet === true ? {} : tip)} data-zone={props.zone} role="img" aria-label={props.said ?? (props.n === null ? props.title : `${props.title} ${props.n}`)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: props.size, lineHeight: 1, ...room, ...props.style }}>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={Math.round(props.size * 1.15)} />}
      {props.children}
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.field}>{props.n}</span>}
    </span>
  );
}

/** Which pile a pile is: the cards still to draw, the cards played and spent, the cards laid on the floor (`out`). */
type PileKind = "unseen" | "spent" | "out";

/**
 * Each pile's own mark (LN617, LN2088, L74; the slice's fixer, 2026-12-20: the three drew one card back, told apart by
 * their tooltips alone): the unseen pile a stack of backs, the spent pile two faces thrown down askew, the cards out of
 * the fight a card struck through.
 */
export function PileMark(props: { readonly kind: PileKind; readonly size: number }) {
  const card = (x: number, y: number, turn: number, fill: string, stroke: string, dash?: string) => (
    <rect x={x} y={y} width={11} height={15} rx={2} transform={`rotate(${turn} ${x + 5.5} ${y + 7.5})`} style={{ fill, stroke, strokeWidth: 1.4, ...(dash === undefined ? {} : { strokeDasharray: dash }) }} />
  );
  return (
    <svg data-pile-mark={props.kind} aria-hidden="true" width={props.size} height={props.size} viewBox="0 0 24 24" style={{ flex: "none", overflow: "visible" }}>
      {props.kind === "unseen" && (
        <>
          {card(8, 6, 0, "var(--chip-frame)", "var(--line)")}
          {card(5, 3, 0, "var(--chip)", "var(--line)")}
          <circle cx={10.5} cy={10.5} r={3} style={{ fill: "none", stroke: "var(--line)", strokeWidth: 1.2 }} />
        </>
      )}
      {props.kind === "spent" && (
        <>
          {card(4, 5, -16, "var(--paper)", "var(--line)")}
          {card(9, 4, 12, "var(--paper)", "var(--line)")}
        </>
      )}
      {props.kind === "out" && (
        <>
          {/* A card laid on the floor's line, never struck through: these cards stand in the fight. */}
          {card(6.5, 2, 0, "var(--paper)", "var(--line)")}
          <path d="M2 21 H22" style={{ stroke: "var(--hot)", strokeWidth: 2.4, strokeLinecap: "round" }} />
        </>
      )}
    </svg>
  );
}

/**
 * How each pile says its count, as a person says it: "7 cards still to draw" (the cold read: "Still to draw 7" was said
 * by nobody). The cards laid this fight are said to be on the floor, where they stand: named "out of the fight", the
 * pile read as cards gone from it, and a Magic player read it as exile (the slice's p1 lookers, 2026-12-20; LN2003).
 */
const PILE_SAID: Record<PileKind, string> = { unseen: "still to draw", spent: "in the spent pile", out: "on the floor" };

/** A pile of cards, drawn as its own mark and its count. */
function Pile(props: { readonly kind: PileKind; readonly zone: string; readonly n: number | null; readonly title: string; readonly line: string; readonly size: number; readonly thing?: string }) {
  const said = props.n === null ? {} : { said: `${props.n} ${props.n === 1 ? "card" : "cards"} ${PILE_SAID[props.kind]}` };
  return (
    <Count n={props.n} title={props.title} line={props.line} zone={props.zone} size={props.size} {...said} {...(props.thing === undefined ? {} : { thing: props.thing })}>
      <PileMark kind={props.kind} size={Math.round(props.size * 1.3)} />
    </Count>
  );
}

/** The wiki's pages for the fight's things (content/terms.ts), each part of the page with a meaning on its own (LN2064a). */
export const TERM = {
  fall: "the-fall",
  putDown: "put-down",
  ink: "ink",
  mana: "mana",
  source: "source",
  follower: "follower",
  guard: "guard",
  glowing: "glowing",
  kit: "kit",
  draw: "the-draw",
  spent: "spent-pile",
  handLimit: "hand-limit",
  round: "round",
  floor: "floor",
  hunter: "hunter",
  kin: "kin",
} as const;

const CHIP: CSSProperties = { background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", borderRadius: 8 };

// ---- the floor -----------------------------------------------------------------------------------------------------------

/** A follower's page: its card's, or the follower's term for one that is no card of the pack (a kit piece). */
const followerPage = (f: FollowerView): string => (game.content.cards[f.kind as keyof typeof game.content.cards] === undefined ? THING.term(TERM.follower) : THING.card(f.kind));

/**
 * Names said as a list, each once with its count ("Flashlight Fish and two Fry", never "Flashlight Fish and Fry and Fry",
 * T7 r2's first-timer 14): a fish's name is its own plural, any other takes an s.
 */
export function namesSaid(names: readonly string[]): string {
  const counts = new Map<string, number>();
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  const plural = (n: string): string => (/(fish|fry|shrimp|s)$/i.test(n) ? n : `${n}s`);
  const parts = [...counts].map(([n, k]) => (k === 1 ? n : `${numberWord(k)} ${plural(n)}`));
  return parts.length <= 1 ? (parts[0] ?? "") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]!}`;
}

/**
 * Who blocks, in the fall's own rules, both halves (the module's words, as the wiki's rule pages say them).
 */
export const BLOCK_RULE: string = ["fall.block", "fall.block-saves"]
  .map((id) => modulesOf(game).flatMap((m) => rulesOf(game, m)).find((r) => r.id === id)?.text ?? "")
  .filter((x) => x !== "")
  .join(" ");

/** A follower's plate under it: its power and toughness now (body.tsx, the one form for a creature), its order, its marks. */
function FollowerPlate(props: { readonly f: FollowerView; readonly order: OrderChoice | null; readonly rect: Rect; readonly u: number; readonly blockedBy: { readonly name: string; readonly why: BlockWhy } | null; readonly dies: boolean; readonly ahead?: string | null }) {
  const { f, u } = props;
  const phone = useForm() === "phone";
  const line = [
    bodyLine(f),
    props.order === null ? "" : `${ORDER[props.order.kind].word}.`,
    props.blockedBy === null ? "" : `${props.blockedBy.name} blocks its strike: ${BLOCK_WHY[props.blockedBy.why]}. ${BLOCK_RULE}`,
    // The preview's word on it (synthesis 3.2 step 5; the slice's p1 fixer, 2026-12-20), and its numbers (2026-12-21).
    props.ahead ?? (props.dies ? "It dies if you end the turn now." : ""),
    // On a phone its marks are drawn with no tooltip of their own (a mark's tap inside the plate's is under a finger's
    // size), so the plate's says them.
    ...(phone ? followerChips(f).map(statusWords) : []),
  ].filter((s) => s !== "").join(" ");
  const tip = useTip({ title: f.name, line }, { page: followerPage(f) });
  return (
    <div {...tip} data-plate-of={FIG.follower(f.id)} data-dies={props.dies ? "" : undefined} style={{ ...at(props.rect), display: "flex", flexWrap: "wrap", alignContent: "center", alignItems: "center", gap: 3 * u, padding: 3 * u, boxSizing: "border-box", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke-hair) solid var(--plate-frame)", borderRadius: 8 * u, fontSize: Math.max(PHONE.text, 14 * u), ...(props.dies ? { outline: "3px solid var(--hot)", outlineOffset: 1 } : {}) }}>
      <BodyNumbers n={f.plate} size={bodySize(u)} fields={{ power: VALUE.power(f.id), toughness: VALUE.toughness(f.id) }} />
      {props.order !== null && <Glyph name={ORDER[props.order.kind].glyph} size={Math.round(18 * u)} />}
      {phone ? followerChips(f).map((c) => <Glyph key={c.glyph} name={c.glyph} size={16} />) : <StatusRow figure={FIG.follower(f.id)} statuses={followerChips(f)} u={u * 0.8} />}
    </div>
  );
}

/**
 * A follower on the floor, pressed to open its orders (`ring:<id>`) and dragged onto the fall or a strike's chip. With
 * no order to change to, it is drawn with its tooltip alone: no control.
 */
function FollowerAnchor(props: { readonly f: FollowerView; readonly rect: Rect; readonly ringKey: ActionKey | null; readonly onPointerDown: ((e: PointerEvent<HTMLDivElement>) => void) | null }) {
  const { f } = props;
  // Its order stands as the game proposes it each turn until it is changed (the first-timer: "a follower's order
  // changes by itself"), so the tip says so.
  const tip = useTip({ title: f.name, line: props.ringKey === null ? "A follower of the gang." : "Each turn the game sets its order for you. Press it to change the order, or drag it onto the fall to eat or onto a strike to guard." }, { page: followerPage(f) });
  // Its card stands on the floor (facts.tsx `where`): the anchor is where the page draws it (screen.installed-card-seen).
  const card: Record<string, string> = f.card === null ? {} : { "data-card-uid": String(f.card), "data-card-zone": ZONE.floor };
  if (props.ringKey === null) return <div {...tip} {...card} role="img" aria-label={f.name} data-figure-of={FIG.follower(f.id)} style={at(props.rect)} />;
  // The drag starts on the box round the button; a press that never moves is the button's click (shell drag.ts).
  return (
    <div onPointerDown={props.onPointerDown ?? undefined} style={{ ...at(props.rect), touchAction: "none" }}>
      <ActionButton actionKey={props.ringKey} control={CONTROL.follower(f.id)} tip={tip} attrs={{ ...card, "data-figure-of": FIG.follower(f.id) }} style={{ position: "absolute", inset: 0, padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>
        {null}
      </ActionButton>
    </div>
  );
}

/**
 * A foe's drawing as the anchor of its words: its name, what it is (the hunter or a kin) and its wiki page (T7 r2's
 * first-timer 11: a figure's body showed nothing, only its plate did). `through`: a held card with no foe, or an open
 * ring, takes the press there (the stage plays the card, the floor shuts the ring).
 */
function FoeAnchor(props: { readonly e: EnemyView; readonly rect: Rect; readonly through: boolean }) {
  const tip = useTip({ title: props.e.name, line: termShort(isHunter(props.e) ? TERM.hunter : TERM.kin) }, { page: THING.foe(props.e.enemy as string) });
  return <div {...tip} role="img" aria-label={props.e.name} data-figure-of={FIG.foe(props.e.uid as number)} style={{ ...at(props.rect), ...(props.through ? { pointerEvents: "none" } : {}) }} />;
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
  const tip = useTip({ title: o.word, line: o.line }, { page: THING.term(o.term) });
  return (
    <ActionButton actionKey={props.actionKey} control={CONTROL.order(props.kind)} tip={tip} attrs={props.selected ? { "data-selected": "true" } : {}} style={{ ...CHIP, width: props.size, height: props.size, minWidth: props.size, minHeight: props.size, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", ...(props.selected ? { boxShadow: "0 0 0 3px var(--focus)" } : {}) }}>
      <Glyph name={o.glyph} size={Math.round(props.size * 0.6)} />
    </ActionButton>
  );
}

/**
 * A shown strike's guard chip beside its foe: pressed with a follower's ring open, it sets that follower to guard it;
 * with every ring shut, a follower dragged onto it does. Its count is the followers guarding it in the draft.
 */
function GuardChip(props: { readonly s: StrikeRef; readonly rect: Rect; readonly actionKey: ActionKey | null; readonly guards: number; readonly foe: string; readonly lit: boolean; readonly ahead?: string | null }) {
  const tip = useTip({ title: `Guard ${props.foe}`, line: withLine(props.actionKey === null ? `${props.guards} ${props.guards === 1 ? "follower stands" : "followers stand"} against this strike. Drag a follower here to guard it.` : "Press to set the open follower to guard this strike.", props.ahead ?? null) }, { page: THING.term(TERM.guard) });
  const face = (
    <>
      <Glyph name="guard" size={Math.round(props.rect.h * 0.55)} />
      {props.guards > 0 && <span>{props.guards}</span>}
    </>
  );
  const style: CSSProperties = { ...at(props.rect), ...CHIP, padding: 0, minWidth: 0, minHeight: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 2, fontSize: Math.max(PHONE.text, props.rect.h * 0.4), opacity: props.lit || props.guards > 0 ? 1 : 0.75, zIndex: 11, ...(props.lit ? { boxShadow: "0 0 0 3px var(--focus)" } : {}) };
  if (props.actionKey === null)
    return (
      <span {...tip} data-drop={DROP.guard(props.s)} role="img" aria-label={`Guard ${props.foe}`} style={style}>
        {face}
      </span>
    );
  return (
    <ActionButton actionKey={props.actionKey} control={CONTROL.guard(props.s)} tip={tip} attrs={{ "data-drop": DROP.guard(props.s) }} style={style}>
      {face}
    </ActionButton>
  );
}

/**
 * The orders and the kin's blocks as lines over the stage (synthesis 3.1): a guard's, solid, to the strike it stands
 * against; an eater's or a tender's, dotted, to the fall; a block's, thick and red. The guard's line was dashed and an
 * eater drew none (the slice's p1 looker-rules, 2026-12-20).
 */
type LineKind = "guard" | "block" | "fall";
/** One line; a guard's carries the strike it is on and its place among that strike's guards, which it takes in order. */
interface OrderLine {
  readonly from: Point;
  readonly to: Point;
  readonly kind: LineKind;
  readonly id: string;
  readonly on?: string;
  readonly nth?: number;
}
function Lines(props: { readonly lines: readonly OrderLine[]; readonly box: { readonly w: number; readonly h: number } }) {
  if (props.lines.length === 0) return null;
  const look: Record<LineKind, CSSProperties> = {
    guard: { stroke: "var(--focus)", strokeWidth: 3 },
    block: { stroke: "var(--hot)", strokeWidth: 5 },
    fall: { stroke: "var(--focus)", strokeWidth: 3, strokeDasharray: "1 7" },
  };
  return (
    <svg aria-hidden="true" width={props.box.w} height={props.box.h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
      {props.lines.map((ln) => {
        const mx = (ln.from.x + ln.to.x) / 2;
        const my = Math.min(ln.from.y, ln.to.y) - 30;
        const path = <path data-line={ln.kind} d={`M${ln.from.x},${ln.from.y} Q${mx},${my} ${ln.to.x},${ln.to.y}`} style={{ fill: "none", strokeLinecap: "round", opacity: 0.9, ...look[ln.kind] }} />;
        // The guards on one strike are numbered in the order they take it, when there is more than one (3.1).
        const many = ln.on !== undefined && props.lines.some((o) => o.on === ln.on && o.id !== ln.id);
        if (!many || ln.nth === undefined) return <g key={ln.id}>{path}</g>;
        const nx = ln.from.x + (mx - ln.from.x) * 0.35;
        const ny = ln.from.y + (my - ln.from.y) * 0.35;
        return (
          <g key={ln.id}>
            {path}
            <circle cx={nx} cy={ny} r={9} style={{ fill: "var(--paper)", stroke: "var(--focus)", strokeWidth: 2 }} />
            <text data-guard-nth={ln.nth} x={nx} y={ny + 4} textAnchor="middle" style={{ fill: "var(--on-paper)", fontSize: 12, fontWeight: 700 }}>{ln.nth}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ---- the right column ------------------------------------------------------------------------------------------------------

const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];

const word = (c: string): string => `${c[0]!.toUpperCase()}${c.slice(1)}`;

/** The mana's words: all she may spend now, and what each colour holds. */
export function manaLine(fall: Pick<FallView, "manaNow" | "mana">): string {
  const each = [...COLOURS.filter((c) => fall.mana[c] > 0).map((c) => `${fall.mana[c]} ${c}`), ...(fall.mana.any > 0 ? [`${fall.mana.any} of any colour`] : [])];
  // No "seam" (the module's word for a two-colour source, which no player is told; the first-timer's reading).
  return `${fall.manaNow} to spend now, from your sources; a source of two colours gives either.${each.length === 0 ? "" : ` In the pool: ${each.join(", ")}.`}`;
}

/** The skin's shell cup (skin/ui.ts `cup`), the mana's ground (L61). */
const CUP_SVG = cup();
/** END TURN's whorled shell roundel (skin/ui.ts `endTurnShell`, L61). */
const SHELL_SVG = endTurnShell();

/**
 * The mana as the packet draws it (L61; packet-lime-mat.md sections 3 and 5, the table's "Mana" row): lit beads in a
 * shell's cup, all she may spend now as the big number at its rim, each colour's bead with its count and a pearl for mana
 * of any colour with the amount beside it.
 */
function ManaCup(props: { readonly fall: FallView; readonly w: number; readonly h: number; readonly quiet: boolean }) {
  const { fall } = props;
  const pool = COLOURS.filter((c) => fall.mana[c] > 0);
  const big = Math.round(Math.min(props.h * 0.42, 30));
  const bead = Math.max(PHONE.text, Math.round(props.h * 0.2));
  return (
    <div data-region="mana" style={{ position: "relative", width: props.w, height: props.h, flex: "none" }}>
      <svg aria-hidden="true" viewBox="-76 -54 152 108" preserveAspectRatio="none" width={props.w} height={props.h} style={{ position: "absolute", inset: 0 }} dangerouslySetInnerHTML={{ __html: CUP_SVG }} />
      <Count n={fall.manaNow} title="Mana" line={manaLine(fall)} field={VALUE.manaNow} thing={THING.term(TERM.mana)} size={big} quiet={props.quiet} style={{ position: "absolute", right: "17%", top: "12%", color: "var(--game-glow)", minWidth: 0, minHeight: 0 }} />
      <div className="row" style={{ position: "absolute", left: "12%", right: "12%", top: "52%", gap: 4, justifyContent: "center", alignItems: "center", flexWrap: "nowrap" }}>
        {pool.map((c) => (
          <Count key={c} glyph={c} n={fall.mana[c]} title={word(c)} line={`${word(c)} mana in the pool.`} field={VALUE.mana(c)} thing={THING.term(c)} size={bead} quiet={props.quiet} style={{ color: "var(--paper)", minWidth: 0, minHeight: 0 }} />
        ))}
        {fall.mana.any > 0 && <Count glyph="generic" n={fall.mana.any} title="Any colour" line="Mana of any colour in the pool." size={bead} quiet={props.quiet} style={{ color: "var(--paper)", minWidth: 0, minHeight: 0 }} />}
      </div>
    </div>
  );
}

/**
 * The sources laid, each a round token of its colours (a rested one dim), over the mana's cup. On a phone the sources
 * and the mana are one anchor of words a finger finds (LN4011: each token and each count was under a tap), its line
 * saying each source and the pool; on a desk each part has its own.
 */
function Sources(props: { readonly fall: FallView; readonly rect: Rect; readonly size: number }) {
  const { fall } = props;
  const phone = useForm() === "phone";
  const laid = fall.sources.length === 0 ? "No source laid." : `${fall.sources.length} ${fall.sources.length === 1 ? "source" : "sources"} laid: ${fall.sources.map((s) => `${s.colours.join(" or ")}${s.rested ? " (spent)" : ""}`).join(", ")}.`;
  const tip = useTip({ title: "Sources and mana", line: `${laid} ${manaLine(fall)}` }, { page: THING.term(TERM.source) });
  const perRow = Math.max(1, Math.floor((props.rect.w + 3) / (props.size + 3)));
  const rows = Math.ceil(fall.sources.length / perRow);
  const cupH = Math.max(36, Math.min(Math.round(props.rect.w * 0.6), props.rect.h - rows * (props.size + 3) - 4));
  return (
    <div {...(phone ? tip : {})} data-zone={ZONE.sources} className="col" style={{ ...at(props.rect), gap: 4, justifyContent: "flex-end", alignItems: "center" }}>
      <div className="row" style={{ gap: 3, flexWrap: "wrap", alignItems: "center", justifyContent: "center" }}>
        {fall.sources.map((s) => (
          <SourceToken key={s.card} card={s.card} colours={s.colours} rested={s.rested} size={props.size} quiet={phone} />
        ))}
      </div>
      <ManaCup fall={fall} w={Math.min(props.rect.w, Math.round(cupH * 1.4))} h={cupH} quiet={phone} />
    </div>
  );
}

/** A source laid: a round token of its colours. `quiet`: a part of the phone's one anchor, no card a finger presses. */
function SourceToken(props: { readonly card: number; readonly colours: readonly Colour[]; readonly rested: boolean; readonly size: number; readonly quiet: boolean }) {
  // Named by its colour, as a player says it (the cold read read "Source drift"); it gives one mana of its colour a turn.
  const name = `${props.colours.map((c) => COLOUR_WORD[c]).join(" or ")} source`;
  const tip = useTip({ title: name, line: `It gives one ${props.colours.map((c) => COLOUR_WORD[c]).join(" or ")} mana a turn${props.rested ? "; spent this turn" : ""}.` }, { page: THING.term(TERM.source) });
  const card = props.quiet ? {} : { "data-card-uid": props.card, "data-card-zone": ZONE.sources };
  return (
    <span {...(props.quiet ? {} : tip)} {...card} role="img" aria-label={name} data-rested={props.rested ? "" : undefined} style={{ ...CHIP, width: props.size, height: props.size, borderRadius: props.size / 2, display: "inline-flex", alignItems: "center", justifyContent: "center", opacity: props.rested ? 0.45 : 1, boxSizing: "border-box" }}>
      {props.colours.map((c) => (
        <Glyph key={c} name={c} size={Math.round(props.size * (props.colours.length > 1 ? 0.45 : 0.7))} />
      ))}
    </span>
  );
}

/** What the next ink does and costs, in the toggle's words: "halves the hunt's strikes and costs your next draw". */
export function nextInkSaid(ink: InkView): string {
  const does = !ink.cut.side ? "halves what reaches you" : ink.cut.stop ? "stops the hunt's strikes" : "halves the hunt's strikes";
  const b = ink.next;
  const cost = !b.draw && b.health <= 0 ? "costs nothing" : b.draw ? `costs your next draw${b.health > 0 ? ` and ${b.health} health` : ""}` : `costs ${b.health} health`;
  return `${does} and ${cost}`;
}

/** The ink's toggle: a control when the module takes the change, else its state alone with why in its tooltip. */
function Toggle(props: { readonly control: string; readonly glyph: GlyphName; readonly on: boolean; readonly actionKey: ActionKey | null; readonly why: string | null; readonly rect: Rect; readonly title: string; readonly line: string; readonly price: number | null; readonly field: string; readonly thing: string }) {
  const tip = useTip({ title: props.title, line: props.actionKey === null && props.why !== null ? `${props.line} ${props.why}` : props.line }, { page: props.thing });
  const style: CSSProperties = { ...at(props.rect), ...CHIP, padding: 0, minWidth: 0, minHeight: 0, display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, fontSize: Math.max(PHONE.text, props.rect.h * 0.28), ...(props.on ? { background: "var(--hot)", color: "var(--on-hot)" } : {}) };
  const face = (
    <>
      <Glyph name={props.glyph} size={Math.round(props.rect.h * 0.48)} />
      {/* What a press costs her, seen before it (the owner, 2026-12-21: an ability of hers shows its price). */}
      {props.price === 0 && <span data-words="ink-free">FREE</span>}
      {props.price !== null && props.price > 0 && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
          −<span data-value-of={props.field}>{props.price}</span>
          <Glyph name="health" size={Math.round(props.rect.h * 0.24)} />
        </span>
      )}
    </>
  );
  if (props.actionKey === null)
    return (
      <span {...tip} role="img" aria-label={props.title} data-on={props.on ? "" : undefined} style={{ ...style, opacity: 0.6 }}>
        {face}
      </span>
    );
  return (
    <ActionButton actionKey={props.actionKey} control={props.control} tip={tip} attrs={props.on ? { "data-on": "" } : {}} style={style}>
      {face}
    </ActionButton>
  );
}

/**
 * The rest of what the turn's end will do, past the hunter's loss and the hunt's strikes on Maren (synthesis 3.2 step 5,
 * 3.4; LN2061d, LN502; the slice's p1 fixer, 2026-12-20: the strip said two numbers, and guards died and the kin grew
 * with no word before END TURN): the ink's bill in health, the followers that die and what the hunt eats from the fall,
 * each a mark and a number, in that order, only where it is not 0.
 */
export type OutcomeMark = { readonly glyph: GlyphName; readonly n: number; readonly part: "bill" | "dies" | "eats" };

export function outcomeMarks(t: TurnView, ink: InkView | null): readonly OutcomeMark[] {
  const o = t.outcome;
  if (o === null) return [];
  const bill = t.ink.on && ink !== null ? ink.next : null;
  const marks: OutcomeMark[] = [];
  if (bill !== null && bill.health > 0) marks.push({ glyph: "ink", n: bill.health, part: "bill" });
  if (o.dies.followers.length > 0) marks.push({ glyph: "dies", n: o.dies.followers.length, part: "dies" });
  if (o.huntEats > 0) marks.push({ glyph: "eat", n: o.huntEats, part: "eats" });
  return marks;
}

/** The outcome strip's words: everything its marks say, in a player's words, the followers that die by name. */
export function outcomeLine(t: TurnView, ink: InkView | null, names: (id: number) => string): string {
  const o = t.outcome;
  if (o === null) return "Nothing is forecast yet.";
  const said = (part: OutcomeMark["part"], n: number): string => {
    switch (part) {
      case "bill":
        return `The ink's bill comes as your next turn starts: ${n} health${ink?.next.draw === true ? (ink.one ? ", and you draw one card fewer" : ", and you draw no card") : ""}.`;
      case "dies": {
        const who = o.dies.followers.map(names);
        return `${namesSaid(who)} ${who.length === 1 ? "dies" : "die"}.`;
      }
      case "eats":
        return `The hunt eats ${n} from the fall, and each bite makes a kin bigger.`;
    }
  };
  // What stops the rest is named as it is: the guards, the ink's cloud (it halves what reaches her), or both. It said
  // "your guards" on an inked turn with no guard (looker-first-timer 5, 2026-12-20).
  const guards = t.draft.orders.some((x) => x.kind === "g");
  const stop = t.ink.on ? (guards ? "your guards and the ink stop the rest" : "the ink stops the rest") : "your guards stop the rest";
  // The hunt's strikes as one sum: all of it reaches her, or a part (T7 r2's first-timer 14: "6 of the hunt's strikes
  // reaches you").
  // An ink that stops them all is said to stop them, with no word of guards that took nothing (the ink's check, 2026-12-21).
  const reach = t.ink.on && ink?.cut.stop === true ? "The ink stops every strike of the hunt's." : o.maren.total === 0 ? "No strike of the hunt's reaches you." : o.maren.afterBlock === o.maren.total ? `All of the hunt's ${o.maren.total} reaches you.` : `${o.maren.afterBlock} of the hunt's ${o.maren.total} reaches you; ${stop}.`;
  const marks = outcomeMarks(t, ink);
  // A bill of no health still costs the next turn's card: said, with no mark.
  const card = t.ink.on && ink !== null && ink.next.health === 0 && ink.next.draw ? [`The ink's bill comes as your next turn starts: you draw ${ink.one ? "one card fewer" : "no card"}.`] : [];
  // A Beckon strike nobody guards pulls a follower in front of it: said by name (T7 r2's looker-rules 12).
  const pulled = o.pulled.length === 0 ? [] : [`A Beckon strike pulls ${namesSaid(o.pulled.map(names))} in front of it.`];
  return [`The hunter loses ${o.hunter}.`, reach, ...pulled, ...marks.map((m) => said(m.part, m.n)), ...card, ...(o.maren.unknown ? ["Some of the hunt's turn cannot be known yet."] : [])].join(" ");
}

/**
 * What the turn's end will do, before END TURN: what the hunter loses, what reaches Maren (an unknown part marked), and
 * every other cost of it (`outcomeMarks`): the ink's bill, the followers that die, the hunt's meal. Its words say each.
 */
function OutcomeStrip(props: { readonly t: TurnView | null; readonly ink: InkView | null; readonly hunter: EnemyView | null; readonly names: (id: number) => string; readonly rect: Rect; readonly size: number }) {
  const o = props.t?.outcome ?? null;
  const tip = useTip({ title: "If you end the turn now", line: props.t === null ? "Nothing is forecast yet." : outcomeLine(props.t, props.ink, props.names) });
  if (props.t === null || o === null) return null;
  const says = outcomeSays(props.t, props.hunter === null ? null : (props.hunter.uid as number));
  const g = Math.round(props.size * 1.1);
  const part: CSSProperties = { gap: 3, alignItems: "center", flexWrap: "nowrap" };
  return (
    <div {...tip} data-region="outcome" className="row display" style={{ ...at(props.rect), ...CHIP, columnGap: props.size * 0.5, rowGap: 2, alignItems: "center", alignContent: "center", justifyContent: "center", flexWrap: "wrap", fontSize: props.size, lineHeight: 1, boxSizing: "border-box" }}>
      <span className="row" style={part} {...(says.hunter === null ? {} : saysAttrs(says.hunter))}>
        <Glyph name="strike" size={g} />
        <span data-value-of={VALUE.hunterLoses}>{o.hunter}</span>
      </span>
      <span className="row" style={part} {...(says.maren === null ? {} : saysAttrs(says.maren))}>
        <Glyph name="health" size={g} />
        <span data-value-of={VALUE.marenTakes}>{o.maren.afterBlock}</span>
        {o.maren.unknown && <Glyph name="hidden" size={Math.round(props.size * 0.9)} />}
      </span>
      {outcomeMarks(props.t, props.ink).map((mk) => (
        <span key={mk.part} data-outcome={mk.part} className="row" style={part}>
          <Glyph name={mk.glyph} size={g} />
          <span>{mk.n}</span>
        </span>
      ))}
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
 * What a scry's answer does, for its tooltip, as the pack's own step does it: the cards kept stay on top in that order,
 * and the rest go to the bottom of the pile (mechanics/fall/cardop.ts). The shell's spoken name for the answer said
 * "discard" (the protocol's word for core's scry), where Pelagic puts the card at the bottom (the slice's p1 fixer,
 * 2026-12-20; B5.29-page-says).
 */
export function scryLine(key: string, cards: readonly { readonly uid: unknown; readonly name: string }[]): string {
  const kept = key.slice("scryPlace:".length).split(",").filter((s) => s !== "");
  const name = (u: unknown) => cards.find((c) => String(c.uid) === String(u))?.name ?? "the card";
  const rest = cards.filter((c) => !kept.includes(String(c.uid))).map((c) => c.name);
  const top = kept.length === 0 ? "" : `Keep ${kept.map(name).join(", then ")} on top of your pile.`;
  const bottom = rest.length === 0 ? "" : `Put ${rest.join(" and ")} at the bottom of your pile.`;
  return [top, bottom].filter((x) => x !== "").join(" ");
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
  const prompt = (
    <span data-words="prompt" className="display" style={{ fontSize: props.phone ? 14 : SCRY.prompt, lineHeight: 1.2, textAlign: "center" }}>
      {/* What the scry asks, in a player's words (the cold read: "Whisk: the top of your pile" said nothing of the choice). */}
      {`${by === null ? "The top of your pile" : `${by} shows you the top of your pile`}. ${cards.length <= 1 ? "Keep it on top, or put it at the bottom?" : "Keep which on top? The rest go to the bottom."}`}
    </span>
  );
  const answers = (
    <div className="row" style={{ gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
      {keys.map((k) => (
        <ScryAnswer key={k} actionKey={k} label={scryLabel(k, cards)} line={scryLine(k, cards)} attrs={scryAttrs(k, props.at)} phone={props.phone} />
      ))}
    </div>
  );
  // On a phone the cards, whole, stand beside the prompt and its answers, so the panel keeps inside the stage's low
  // height; their words are read on their faces, so a tap on one opens no keyword inside it (LN4012).
  return (
    <div data-region="choice" className={props.phone ? "row" : "col"} style={{ ...at(props.rect), ...CHIP, background: "var(--paper)", color: "var(--on-paper)", alignItems: "center", justifyContent: "center", gap: props.phone ? 10 : SCRY.gap, padding: SCRY.pad, boxSizing: "border-box", flexWrap: "nowrap", zIndex: 13 }}>
      {!props.phone && prompt}
      <div className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
        {cards.map((c) => (
          <Card key={c.uid as number} face={faceOf(c, c.uid as number)} w={props.card.w} h={props.card.h} zone="scry" kindWord={false} tips={!props.phone} />
        ))}
      </div>
      {props.phone ? (
        <div className="col" style={{ gap: 8, alignItems: "center", minWidth: 0 }}>
          {prompt}
          {answers}
        </div>
      ) : (
        answers
      )}
    </div>
  );
}

/**
 * The turn's pick (F15 `pick`, 2026-12-21: the owner asked to "always show them the next 3 cards and then let them pick
 * one"): the top cards of her pile, each over a press that takes it into the hand; the others go to the bottom. It is
 * the one panel drawn for the pick: the shell's shared look is not drawn for it (index.tsx `sort`), so LN2100's two
 * panels are not copied. Drawn over the stage, never over the hand.
 */
function TakePanel(props: { readonly scry: Scry; readonly at: ScryView | null; readonly legal: readonly Legal<Shape>[]; readonly rect: Rect; readonly phone: boolean }) {
  const cards = [...props.scry.window, ...props.scry.revealed].filter((c, i, all) => all.findIndex((x) => x.uid === c.uid) === i);
  const keyOf = (uid: unknown): ActionKey | null => props.legal.find((l) => (l.key as string) === `scryPlace:${String(uid)}`)?.key ?? null;
  const card = takeCard(props.rect, cards.length, props.phone);
  const rest = cards.length - 1;
  return (
    <div data-region="choice" className="col" style={{ ...at(props.rect), ...CHIP, background: "var(--paper)", color: "var(--on-paper)", alignItems: "center", justifyContent: "center", gap: TAKE.gap, padding: TAKE.pad, boxSizing: "border-box", flexWrap: "nowrap", zIndex: 13 }}>
      <span data-words="prompt" className="display" style={{ fontSize: props.phone ? 14 : SCRY.prompt, lineHeight: 1.2, textAlign: "center" }}>
        {rest <= 0 ? "Take this card." : `Take one card. The ${rest === 1 ? "other goes" : `other ${numberWord(rest)} go`} to the bottom of your pile.`}
      </span>
      <div className="row" style={{ gap: TAKE.gap, flexWrap: "nowrap", alignItems: "flex-start" }}>
        {cards.map((c) => (
          <div key={c.uid as number} className={props.phone ? "row" : "col"} style={{ gap: TAKE.gap, alignItems: "center", flexWrap: "nowrap", width: card.w + (props.phone ? TAKE.gap + TAKE.beside : 0) }}>
            <Card face={faceOf(c, c.uid as number)} w={card.w} h={card.h} zone="scry" kindWord={false} tips={!props.phone} />
            <TakeAnswer actionKey={keyOf(c.uid)} name={c.name} rest={rest} attrs={(() => { const k = keyOf(c.uid); return k === null ? undefined : scryAttrs(k, props.at); })()} />
          </div>
        ))}
      </div>
    </div>
  );
}

function TakeAnswer(props: { readonly actionKey: ActionKey | null; readonly name: string; readonly rest: number; readonly attrs: Readonly<Record<string, string>> | undefined }) {
  const tip = useTip({ title: "Take", line: `${props.name} goes into your hand${props.rest > 0 ? "; the others go to the bottom of your pile" : ""}.` });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} attrs={props.attrs} style={{ minHeight: PHONE.tap, minWidth: PHONE.tap, flex: "1 1 0", alignSelf: "stretch", padding: 0 }}>
      TAKE
    </ActionButton>
  );
}

/** A pick panel's parts, in px: its padding, the gaps, a press's height, and a press's width where it stands beside its card. */
export const TAKE = { pad: 6, gap: 6, press: PHONE.tap, beside: 64 } as const;

/**
 * A pick's card: as tall as the panel leaves under its prompt and narrow enough that `n` fit across. On a desk its press
 * stands under it; on a phone, beside it, since a card over its press was too short to hold its words.
 */
export function takeCard(panel: Rect, n: number, phone: boolean): { readonly w: number; readonly h: number } {
  // The prompt is one line on a phone, two at most on a desk.
  const prompt = Math.ceil(phone ? 14 * 1.2 : SCRY.prompt * 1.2 * 2);
  const byH = panel.h - 2 * TAKE.pad - prompt - (phone ? TAKE.gap : TAKE.press + 2 * TAKE.gap) - 4;
  const byW = (panel.w - 2 * TAKE.pad - (Math.max(1, n) - 1) * TAKE.gap) / Math.max(1, n) - (phone ? TAKE.gap + TAKE.beside : 0);
  const h = Math.max(0, Math.floor(Math.min(SCRY.card.h, byH, byW / 0.71)));
  return { w: Math.max(PHONE.tap, Math.floor(h * 0.71)), h };
}

function ScryAnswer(props: { readonly actionKey: ActionKey; readonly label: string; readonly line: string; readonly attrs: Readonly<Record<string, string>> | undefined; readonly phone: boolean }) {
  const tip = useTip({ title: props.label === "BOTTOM" ? "Bottom" : "Top", line: props.line });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} attrs={props.attrs} style={{ minHeight: PHONE.tap, minWidth: props.phone ? 72 : 96 }}>
      {props.label}
    </ActionButton>
  );
}

const scryAttrs = (key: string, scry: ScryView | null): Readonly<Record<string, string>> | undefined => {
  const says = scrySays(key, scry);
  return says === null ? undefined : saysAttrs(says);
};

/**
 * A desk scry panel's parts, in px: the prompt's size (two lines at most), the answers' row, the gaps and the padding.
 * Its card is sized to what they leave (`scryDeskCard`): at a fixed 170 px card in a 260 px panel the prompt rode the
 * panel's top edge and the answers its foot (the slice's p1 fixer, 2026-12-20).
 */
export const SCRY = { prompt: 18, promptLines: 2, answers: PHONE.tap, gap: 6, pad: 6, card: { w: 120, h: 170 } } as const;

/** What a desk panel's prompt, answers, gaps and padding take of its height. */
const scryChrome = (): number => Math.ceil(SCRY.prompt * 1.2 * SCRY.promptLines) + SCRY.answers + 2 * SCRY.gap + 2 * SCRY.pad + 4;

/** Where a scry's panel stands: over the stage's middle, inside the stage, so the hand stays uncovered. */
export function scryRect(stage: Rect, phone: boolean): Rect {
  const w = Math.round(phone ? stage.w - 16 : stage.w * 0.5);
  const h = phone ? stage.h - 12 : Math.min(stage.h - 16, scryChrome() + SCRY.card.h);
  return { x: Math.round(stage.x + (stage.w - w) / 2), y: stage.y + (phone ? 6 : 8), w, h };
}

/** A desk scry's card: the printed size where the panel holds it beside its prompt and answers, else as tall as they leave. */
export function scryDeskCard(panel: Rect): { readonly w: number; readonly h: number } {
  const h = Math.max(0, Math.min(SCRY.card.h, panel.h - scryChrome()));
  return { w: Math.round((h * SCRY.card.w) / SCRY.card.h), h };
}

/** A scry's cards on a phone: whole, as tall as its panel leaves them (at 62 by 86 their words ran past them). */
export const scryCard = (panel: Rect): { readonly w: number; readonly h: number } => {
  const h = Math.max(0, panel.h - 12);
  return { w: Math.round(h * 0.71), h };
};

// ---- the page --------------------------------------------------------------------------------------------------------------

/** How far a fanned card's whole face is drawn above its spine when it is shown (the peek), as a share of its height. */
const PEEK_LIFT = 0.26;

/**
 * A card's whole face while it is pointed at, focused or picked (the peek); it takes no pointer. On a desk it stands over
 * a fanned card's spine. On a phone, where every card rests as its spine (its cost and its name), it stands at the
 * stage's left, over Maren's side and clear of the foes a picked card goes to, large enough for its rules at a phone's
 * least size (the slice's fixer, 2026-12-20: an 80 by 92 face held neither its name nor its words, LN4013).
 */
function Peek(props: { readonly card: HandCard; readonly at: Point; readonly size: { readonly w: number; readonly h: number } }) {
  return (
    <div data-peek="" aria-hidden="true" style={{ position: "absolute", left: props.at.x, top: props.at.y, width: props.size.w, height: props.size.h, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={faceOf(props.card, -1)} w={props.size.w} h={props.size.h} zone="peek" playable={props.card.playable} kindWord={false} />
    </div>
  );
}

/** The peek's size on a phone: a printed card's proportions, as tall as the stage and the hand leave it. */
export function phonePeek(l: Pick<FightLayout, "stage" | "hand">): { readonly w: number; readonly h: number } {
  const h = Math.min(220, l.hand.y + l.hand.h - l.stage.y - 4);
  return { w: Math.round(h * 0.71), h };
}

/**
 * A card with a foe, picked up by a press and then played on its foe; with one foe to go to, Enter plays it at once. A
 * card no play takes is marked `aria-disabled`, never `disabled`: a disabled button takes no tap, so a finger never saw
 * its face, and the keys never reached it (the slice's integrator, 2026-12-20: the shell's hand.spec touched Bosun and no
 * peek opened). Its press picks nothing up (`pick` reads its plays).
 */
function AimButton(props: { readonly card: HandCard; readonly plays: number; readonly one: ActionKey | null; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip({ title: props.card.name, line: props.plays === 0 ? (props.card.why ?? "It can't be played now.") : props.aimed ? "Now pick its foe, or press it again to put it back." : "Drag it onto its foe, or pick it up and then pick its foe." }, { page: THING.card(props.card.card) });
  if (props.one !== null)
    return (
      <ActionButton keyboardOnly actionKey={props.one} control="aim" tip={tip} style={props.style} attrs={props.aimed ? { ...props.attrs, "data-selected": "true" } : props.attrs}>
        {props.children}
      </ActionButton>
    );
  // A card no play takes is no aim: its press picks nothing up, so it names no gesture (T7 r2's fixer: the shell's
  // explain.spec took a Rockfish the fall could not pay for as a card to pick up by a word, and nothing was picked).
  return (
    <UiButton
      {...(props.plays === 0 ? {} : { control: "aim" })}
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

/**
 * A picked-up card's play by a press: on a foe's figure (its plate takes the same press), or, for a card with no foe, on
 * the open stage (LN503). Out of the Tab order: the keys play a card from the hand.
 */
function AimAt(props: { readonly title: string; readonly line: string; readonly control: string; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: props.title, line: props.line });
  return <ActionButton actionKey={props.actionKey} tip={tip} control={props.control} attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>{null}</ActionButton>;
}

/**
 * END TURN as the packet draws it (L61; packet-lime-mat.md section 3 and the table's "End turn" row): the whorled shell
 * roundel, its two words on a band across its foot. The words are the page's own, so every reader finds them.
 */
function EndTurnFace(props: { readonly words: string; readonly phone: boolean }) {
  const fs = props.phone ? 14 : 20;
  return (
    <span style={{ position: "relative", display: "flex", width: "100%", height: "100%", alignItems: "flex-end", justifyContent: "center" }}>
      <svg aria-hidden="true" viewBox="-58 -58 116 116" style={{ position: "absolute", left: "50%", top: 0, height: props.phone ? "100%" : "92%", aspectRatio: "1", transform: "translateX(-50%)" }} dangerouslySetInnerHTML={{ __html: SHELL_SVG }} />
      <span className="display" data-words="end-turn" style={{ position: "relative", width: "100%", padding: props.phone ? "3px 0" : "6px 0", borderRadius: 999, background: "var(--ink)", color: "var(--paper)", fontSize: fs, lineHeight: 1, textAlign: "center", whiteSpace: "nowrap", border: "var(--stroke-hair) solid var(--line)" }}>
        {props.words}
      </span>
    </span>
  );
}

/**
 * The stage's top left corner, clear of the intents over the hunt: a prompt and the "Dealt again" caption stand beside it.
 * The undo stood here, and the owner never found it (2026-12-21): it stands by the hand and END TURN now (undo.tsx).
 */
export function cornerRect(l: Pick<FightLayout, "stage">, phone: boolean): Rect {
  const tap = phone ? PHONE.tap : 40;
  const pad = phone ? 4 : 8;
  return { x: l.stage.x + pad, y: l.stage.y + pad, w: tap, h: tap };
}

/**
 * Where a prompt of the hand stands (the spend step's, a choice's): at the top of the stage, clear of every plate and of
 * the hand (L100). It stood just over the hand's band, where Maren's plate stands, and read "SP" or "RDS" under it (the
 * slice's p1 fixer, 2026-12-20). On a desk it stands at the stage's middle, over the hunt's water. On a phone's low stage
 * the foes' intents reach the top, and a prompt at the middle covered the hunter's strike chips (the gate's
 * screen.phone-press-size on fight-spend), so it stands at the left, beside the corner, over Maren, who has no intent.
 */
export function promptPlace(l: Pick<FightLayout, "stage">, phone: boolean): CSSProperties {
  if (phone) {
    const corner = cornerRect(l, true);
    return { position: "absolute", left: corner.x + corner.w + 8, top: l.stage.y + 4, whiteSpace: "nowrap", zIndex: 13 };
  }
  return { position: "absolute", left: l.stage.x + l.stage.w / 2, top: l.stage.y + 8, transform: "translateX(-50%)", whiteSpace: "nowrap", zIndex: 13 };
}

/**
 * END TURN, with words of its own for its tooltip: what ending the turn does (the first-timer's reading: its tip named
 * itself, the shell's spoken name; the slice's p1 fixer, 2026-12-20), or, past the hand's limit, that the cards over it
 * are spent first.
 */
export const END_TURN_LINE = { end: "Your followers act on their orders, then the hunt takes its turn.", spend: "You hold more cards than your hand's limit: pick the ones to spend first." } as const;

function EndTurnButton(props: { readonly actionKey: ActionKey | null; readonly reason: string | undefined; readonly spend: boolean; readonly words: string; readonly phone: boolean }) {
  const tip = useTip({ title: "End turn", line: props.spend ? END_TURN_LINE.spend : END_TURN_LINE.end }, { page: THING.term(TERM.round) });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} reason={props.reason} moveOn="end-turn" control={CONTROL.endTurn} style={{ width: "100%", height: "100%", padding: 0, background: "transparent", border: "none", boxShadow: "none" }}>
      <EndTurnFace words={props.words} phone={props.phone} />
    </ActionButton>
  );
}

/** A figure's body on the stage as the stage draws it (table.tsx `layoutFor` fits it): its feet to its head, its drawing's width. */
export const bodyOf = (p: Standing): Rect => ({ x: Math.round(p.feet.x - p.w / 2), y: p.feet.y - p.height, w: p.w, h: p.height });

/** A rect cut to another's bounds. */
const within = (r: Rect, b: Rect): Rect => {
  const x = Math.max(r.x, b.x);
  const y = Math.max(r.y, b.y);
  return { x, y, w: Math.max(0, Math.min(r.x + r.w, b.x + b.w) - x), h: Math.max(0, Math.min(r.y + r.h, b.y + b.h) - y) };
};

/** A rect's overlap with another, or none. */
const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where each foe's intent stands: over its head, and above any row it would cover (L74, the verifier's crowded fight: a
 * near kin's chips stood over a far one's), with its strike's guard chip at its left. Placed left to right, inside the
 * stage. `chipW` is a chip's room along the row, `h` the row's height, `guard` the guard chip's side or 0.
 */
export function intentRows(stage: Rect, rows: readonly { readonly uid: number; readonly head: Point; readonly chips: number; readonly guard: number; readonly body?: Rect }[], chipW: number, h: number, keepOff: readonly Rect[] = []): ReadonlyMap<number, { readonly cx: number; readonly bottom: number; readonly guard: Rect | null }> {
  const placed: Rect[] = [];
  const out = new Map<number, { readonly cx: number; readonly bottom: number; readonly guard: Rect | null }>();
  for (const r of [...rows].sort((a, b) => a.head.x - b.head.x)) {
    const rowW = r.chips * chipW;
    const gw = r.guard > 0 ? r.guard + 4 : 0;
    const w = rowW + gw;
    const x = Math.max(stage.x + 2, Math.min(stage.x + stage.w - w - 2, Math.round(r.head.x - rowW / 2 - gw)));
    const at0: Rect = { x, y: Math.max(stage.y + 2, r.head.y - h), w, h };
    // Every other foe's figure is in the way too: moved off a row, a row stood on another foe's body (the slice's p1
    // fixer, 2026-12-20: the near squid's intent over the far one, a near row's over a far figure).
    // So is each thing `keepOff` names (a phone's fall box and followers).
    const bodies = [...rows.flatMap((q) => (q.uid === r.uid || q.body === undefined ? [] : [q.body])), ...keepOff];
    const inWay = (b: Rect): Rect | undefined => placed.find((q) => overlaps(b, q)) ?? bodies.find((q) => overlaps(b, q));
    const free = (b: Rect) => inWay(b) === undefined;
    const clearOfRows = (b: Rect) => placed.every((q) => !overlaps(b, q));
    const inside = (b: Rect) => b.y >= stage.y + 2 && b.x >= stage.x + 2 && b.x + b.w <= stage.x + stage.w - 2;
    let box = at0;
    if (!free(box)) {
      // Up over each row and figure it meets; where the stage's top stops that (a phone's low stage), beside one,
      // nearest first; where neither is clear of the figures, the first clear of the other rows, as before.
      const upFrom = (start: Rect, blocks: (b: Rect) => Rect | undefined): Rect => {
        let up = start;
        for (let n = 0; n < 16; n++) {
          const q = blocks(up);
          if (q === undefined) break;
          up = { ...up, y: q.y - h - 4 };
        }
        return up;
      };
      const rowIn = (b: Rect): Rect | undefined => placed.find((p) => overlaps(b, p));
      // Clear of the other rows and of what `keepOff` names, where no place is clear of the figures too (a phone's low
      // stage, T7 r2's gate: the hunter's row stood over the fall's box and over a follower's anchor).
      const keptIn = (b: Rect): Rect | undefined => rowIn(b) ?? keepOff.find((q) => overlaps(b, q));
      // Of the places clear of both, the nearest its own head: up first only where it is as near as beside (T7 r2's
      // looker-screen: lifted over a far squid's tail, the hunter's row stood over that squid's head).
      const up = upFrom(at0, inWay);
      const upKept = upFrom(at0, keptIn);
      const upRows = upFrom(at0, rowIn);
      const away = (b: Rect): number => Math.abs(b.x - at0.x) + Math.abs(b.y - at0.y);
      const beside = [...placed, ...bodies].flatMap((q) => [{ ...at0, x: q.x + q.w + 4 }, { ...at0, x: q.x - w - 4 }]);
      const nearest = (bs: readonly Rect[], ok: (b: Rect) => boolean): Rect | undefined => bs.filter((b) => inside(b) && ok(b)).sort((a, b) => away(a) - away(b))[0];
      // Those places are sought over each row and each kept thing too, and beside each (the gate's compose-fight-blue at
      // 800x360: above the follower's anchor stood another row, and the hunter's row came down on the anchor again).
      const ys = [at0.y, ...[...placed, ...keepOff].map((q) => q.y - h - 4)];
      const xs = [at0.x, ...[...placed, ...bodies].flatMap((q) => [q.x + q.w + 4, q.x - w - 4])];
      const around = keepOff.length === 0 ? [] : ys.flatMap((y) => xs.map((x) => ({ ...at0, x, y })));
      box = nearest([up, ...beside], free) ?? nearest([upKept, ...around], (b) => keptIn(b) === undefined) ?? nearest([upRows, ...beside], clearOfRows) ?? { ...upRows, y: Math.max(stage.y + 2, upRows.y) };
    }
    placed.push(box);
    const bottom = box.y + h;
    out.set(r.uid, { cx: box.x + gw + rowW / 2, bottom, guard: r.guard > 0 ? { x: box.x, y: Math.round(bottom - h / 2 - r.guard / 2), w: r.guard, h: r.guard } : null });
  }
  return out;
}

/**
 * A spine's name at its foot, under the cost, word by word, where the name does not fit beside the cost (table.tsx
 * `nameInSight`) and its widest word fits the spine's width at the title's least size; else none, the peek showing it.
 */
function spineName(title: string, inSight: number, w: number): ReactNode {
  const pad = w < 136 ? 5 : 7;
  const room = inSight - 2 * pad;
  if (Math.max(...title.split(/\s+/).map(wordWidth)) > room) return null;
  return (
    <span className="display" data-spine-name="" aria-hidden="true" style={{ position: "absolute", left: pad, bottom: pad + 4, width: room, fontSize: 11, lineHeight: 1.15, color: "var(--on-card)", pointerEvents: "none", zIndex: 1, overflowWrap: "normal" }}>
      {title}
    </span>
  );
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
  const { l, fall, foes, placed } = laid;
  const z = sizesOf(box);
  const phone = box.form === "phone";
  const u = phone ? PHONE.u : 1;
  const tap = phone ? PHONE.tap : 40;
  const v = m.view;
  // The turn the controls set: the newest observation's (the legal actions are its), drawn while it is her turn.
  const t = (m.obs as PgObs | null)?.turn ?? null;
  // What END TURN does to each figure, drawn on it (after.tsx; the owner's precise numbers, 2026-12-21).
  const after = t?.outcome?.after ?? null;
  const ink: InkView | null = mechOf(o)?.ink ?? null;
  const legalKeys = new Set(m.legal.map((x) => x.key as string));
  const legalKey = (k: ActionKey | null | undefined): ActionKey | null => (k !== null && k !== undefined && legalKeys.has(k) ? k : null);
  const act = (key: ActionKey) => send({ kind: "act", key });
  const spending = t?.spend?.open === true;
  const aim = m.local.aim;
  const aimPlays = aim === null ? [] : playsOf(m.legal, aim);
  const aimName = aim === null ? "" : (held.hand.find((x) => x.uid === aim)?.name ?? "the card");
  // A card with no foe, picked up by a press: the stage plays it (LN503).
  const aimFree = aims(aimPlays) ? null : freePlay(aimPlays);
  // The card held now, by a drag or picked up by a press: every foe it can go to is ringed while it is (LN2061c).
  const heldUid = dragged ?? aim;
  const heldFor = heldUid === null ? [] : playsOf(m.legal, heldUid);
  const hunter = foes.find(isHunter) ?? null;

  // A card is played by a deliberate drop (on its foe, or on the stage), by a press on its foe or the stage once it is
  // picked up, or by Enter once focused, never by a press alone: a press picks a card up, and a second puts it back.
  const pick = (uid: number) => {
    const msg = pressCard(playsOf(m.legal, uid), aim, uid);
    if (msg !== null) send({ kind: "local", msg });
  };
  const dragCard = (uid: number) => (e: PointerEvent<HTMLDivElement>) => {
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => m.shell.replayKind === "other",
      onDrop: (card, target) => {
        const input = dropCard(playsOf(m.legal, card), card, target);
        if (input === null) return "none";
        send(input);
        return "taken";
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
        const order = dropOrder(target);
        const key = order === null ? null : legalKey(KEY.order(f.id, order));
        if (key === null) return "none";
        act(key);
        return "taken";
      },
    });
  };

  // ---- the floor and the hunt
  const followerAt = (f: FollowerView) => followerPlace(l, f);
  const followerPlateRect = (f: FollowerView, p: { readonly feet: Point }): Rect => l.plates.floor[f.id] ?? { x: p.feet.x - z.plate.follower / 2, y: l.plates.hero.y, w: z.plate.follower, h: z.plateH };
  // A follower's anchor is its drawing, a finger's size at the least (a small follower is drawn 36 px tall at 1024x768).
  const followerRect = (f: FollowerView): Rect => {
    const p = followerAt(f);
    return figureRect(p.feet, Math.max(tap, p.height), Math.max(tap, Math.round(p.height * 0.55)), { ...followerPlateRect(f, p), h: 0, y: p.feet.y });
  };
  const foeAt = (uid: number) => foePlace(l, placed, uid);
  // Each plate in its slot on the plate line (table.tsx `layoutOf`): the hunter's, each kin's by its place among the foes.
  const foePlateRect = (uid: number): Rect => {
    const i = placed.findIndex((e) => (e.uid as number) === uid);
    return i <= 0 ? l.plates.hunter : (l.plates.kin[i - 1] ?? l.plates.hunter);
  };
  // On a phone the top of a foe's press column: its drawn head, or a tap and a gap over its plate where the drawing is
  // lower. Its intent row stands over that, not over the head: at the head a row lay over the column's top and left a
  // finger 37 px of it (the gate's screen.phone-press-size, fight-aim, T7 r2).
  const reachTop = (uid: number, p: Standing): number => Math.min(p.feet.y - p.height, foePlateRect(uid).y - tap - 8);
  const blocks = t?.blocks ?? fall.blocks;
  const blockOf = (id: number) => {
    const b = blocks.find((x) => x.striker === id);
    return b === undefined ? null : { name: foes.find((e) => (e.uid as number) === b.kin)?.name ?? "A kin", why: b.why };
  };
  /** A kin as the module shows it, with the block it makes for the draft; undefined for the hunter. */
  const kinOf = (uid: number): KinView | undefined => {
    const k = fall.kin.find((x) => x.uid === uid);
    const b = blocks.find((x) => x.kin === uid);
    return k === undefined ? undefined : { ...k, blocks: b === undefined ? null : { striker: b.striker, why: b.why } };
  };
  const nameOf = (id: number): string => fall.followers.find((f) => f.id === id)?.name ?? "a follower";
  const pending = enc.pending;
  const scry = pending !== null && pending.choice === "scryPlace" ? pending : null;
  const choice = pending !== null && pending.choice !== "scryPlace" ? pending : null;
  // While a scry waits, its panel stands over the stage and no guard is set: the strikes' chips wait under it.
  const strikes = scry === null ? strikesShown(t, fall) : [];
  const foeOfStrike = (s: StrikeRef): EnemyView | null => foes.find((e) => strikeOf(e) === s) ?? null;
  // Each foe's intent row over its head, kept off the others', a strike's guard chip at its left.
  const rows = intentRows(
    l.stage,
    foes.map((e) => {
      const p = foeAt(e.uid as number);
      const i = foeIntent(e);
      // On a desk a row keeps off the other foes' heads too (the upper half of each drawing: a near row may stand over a
      // far figure's tentacles, behind it, and stays over its own head; kept off the whole of each far drawing, a near
      // row was lifted over the far row's heads, T7 r2's looker-screen). A phone's stage is too low for that: a row moved
      // off a figure went far from its foe, onto the fall's box and the order ring (the gate's screen.phone-press-size).
      const b = bodyOf(p);
      return { uid: e.uid as number, head: phone ? { x: p.feet.x, y: reachTop(e.uid as number, p) - 6 } : intentAt(p.feet, p.height), chips: i === null ? 0 : i.unread ? 1 : i.chips.length, guard: strikes.includes(strikeOf(e)) ? tap : 0, ...(phone ? {} : { body: { ...b, h: Math.round(b.h / 2) } }) };
    }),
    phone ? 56 : 54,
    phone ? PHONE.tap : 34,
    // On a phone a row standing at its foe's drawn head met the fall's box and a follower's anchor on the low stage (the
    // gate's screen.phone-press-size, compose-fight-blue, T7 r2): it keeps off both.
    phone ? [l.fall, ...fall.followers.map(followerRect)] : [],
  );
  const guardRect = (s: StrikeRef): Rect | null => {
    const e = foeOfStrike(s);
    return e === null ? null : (rows.get(e.uid as number)?.guard ?? null);
  };
  const ringOpen = t === null || spending ? null : t.ring;
  const lines: OrderLine[] = [];
  for (const f of fall.followers) {
    const ord = orderShown(t, f);
    if (ord?.kind === "e" || ord?.kind === "t") {
      const p = followerAt(f);
      lines.push({ from: { x: p.feet.x, y: p.feet.y - p.height * 0.5 }, to: { x: l.fall.x + l.fall.w / 2, y: l.fall.y + l.fall.h / 2 }, kind: "fall", id: `f${f.id}` });
      continue;
    }
    if (ord?.kind !== "g" || ord.guards === undefined) continue;
    const r = guardRect(ord.guards);
    if (r === null) continue;
    const p = followerAt(f);
    const on = JSON.stringify(ord.guards);
    const nth = lines.filter((x) => x.on === on).length + 1;
    lines.push({ from: { x: p.feet.x, y: p.feet.y - p.height * 0.6 }, to: { x: r.x + r.w / 2, y: r.y + r.h }, kind: "guard", id: `g${f.id}`, on, nth });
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
  // On a desk a fanned card's whole face is shown over its spine; on a phone every card's, at the stage's left.
  const peeked = peekAt < 0 || (!phone && slots[peekAt]?.spine !== true) ? null : { card: held.hand[peekAt]!, slot: slots[peekAt]! };
  const peekSize = phone ? phonePeek(l) : z.card;
  const handScrolls = slots.length > 0 && slots[slots.length - 1]!.x + slots[slots.length - 1]!.w > l.hand.w + 1;
  const done = m.legal.find((x) => packOf(x)?.t === "doneChoosing")?.key ?? null;
  const end = legalKey(t?.end.key) ?? endTurnKey(m.legal);
  const endName = (t?.end.name ?? "End turn").toUpperCase();
  const handFace = (uid: number) => {
    const h = held.hand.find((x) => x.uid === uid);
    if (h !== undefined) return faceOf(h, h.uid);
    const f = fall.followers.find((x) => x.id === uid);
    return f === undefined ? null : printedFaceOf(f.kind, f.tier);
  };
  const big = phone ? 18 : 26;
  const exhausted = enc.exhausted.length;
  const heroRect = l.plates.hero;
  const heroBare = heroPlate(o, enc, v, u);
  const heroP = after === null ? heroBare : { ...heroBare, tip: withLine(heroBare.tip ?? `Health ${heroBare.hp} of ${heroBare.maxHp}.`, heroLine(after, o.run.hp, t?.ink.on === true && ink !== null ? ink.next.health : 0)) };
  // The piles and the hand's limit, each with its own mark: in the band's left column on a desk; in the run bar's middle
  // on a phone, each a tap's size (the slice's fixer, 2026-12-20: in the rail each was under a tap, LN4011).
  const pileSize = phone ? 16 : 20;
  const piles = (
    <div data-region="piles" className={phone ? "row" : "col"} style={{ ...(phone ? {} : at({ x: 12, y: l.bandTop + 16, w: z.left - 24, h: z.band - 32 })), gap: phone ? 4 : 12, alignItems: phone ? "center" : "flex-start", flexWrap: "nowrap" }}>
      <Pile kind="unseen" zone={ZONE.draw} n={held.draw} title="Still to draw" line={`The cards you have not drawn yet, face down. ${deckSaid(fallTuning(game))}`} size={pileSize} thing={THING.term(TERM.draw)} />
      <Pile kind="spent" zone={ZONE.discard} n={held.discard} title="Spent pile" line="The cards you have played or spent this fight." size={pileSize} thing={THING.term(TERM.spent)} />
      {exhausted > 0 && <Pile kind="out" zone={ZONE.exhausted} n={exhausted} title="On the floor" line="The cards you have laid this fight: the followers standing and the sources." size={pileSize} thing={THING.term(TERM.floor)} />}
      <Count n={fall.handLimit} title="Hand limit" line={`You may end the turn holding ${fall.handLimit} cards; past that, you spend the rest.`} field={VALUE.handLimit} thing={THING.term(TERM.handLimit)} size={pileSize} style={{ ...CHIP, padding: "2px 6px" }}>
        <span aria-hidden="true">≤</span>
      </Count>
    </div>
  );

  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar m={m} box={box} send={send} {...(phone ? { middle: piles } : {})} />
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)" }} />
      {phone && <div data-region="rail" style={{ position: "absolute", left: l.stage.x + l.stage.w, right: 0, top: l.stage.y, bottom: 0, background: "var(--ink)", borderLeft: "var(--stroke-hair) solid var(--line)" }} />}
      {/* The stage takes a card dropped on no foe: a play with no target. */}
      <div data-drop={DROP.stage} aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      {ringOpen !== null && legalKey(KEY.ringOff) !== null && (
        <ActionButton actionKey={KEY.ringOff} control={CONTROL.ringOff} attrs={{ tabIndex: "-1" }} style={{ ...at(l.stage), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "default" }}>
          {null}
        </ActionButton>
      )}
      {/* A card with no foe, picked up: a press on the open stage plays it; the figures and their plates stand over it. */}
      {aimFree !== null && <AimAt title={aimName} line={`Press the stage to play ${aimName}, or press the card again to put it back.`} control="aim-stage" actionKey={aimFree} rect={l.stage} />}
      {/* While a scry waits, its panel stands over the stage: what lies under it takes no press (inert) until it is answered. */}
      <div inert={scry !== null} style={{ display: "contents" }}>
      <Lines lines={lines} box={box.size} />
      <Plate plate={phone ? phonePlate(heroP) : heroP} name="Maren" rect={heroRect} u={u} />
      {phone && <PhoneStatuses figure={heroP.figure} chips={heroP.statuses} rect={heroRect} boxH={box.size.h} />}
      {/* On a phone a follower's open ring can stand over the count (fight-ring at 750 by 340: its Wait over 8 px of it):
          while a ring is open the count rests under it, inert, and a finger reads it again once the ring shuts. So it does
          under a prompt, which stands beside the undo on a phone (`promptPlace`). */}
      {fall.glowing && (
        <span inert={phone && (ringOpen !== null || spending || choice !== null)} style={{ display: "contents" }}>
          <Count glyph="glowing" thing={THING.term(TERM.glowing)} n={null} title="The floor glows" line="A dark hunter's strike can be read while your floor glows." size={big * 0.7} style={phone ? { position: "absolute", left: l.stage.x + 2 * tap + 12, top: l.stage.y + 4 } : { position: "absolute", left: heroRect.x, top: heroRect.y - tap - 4 }} />
        </span>
      )}
      {/* The far row first and the near row after, as the stage stands them: where a near figure stands over a far one's
          tail, a drop and a press there go to the near one, the one drawn in front (T7 r2's looker-screen: a press on a
          far squid's tail played Nip on the hunter in front of it). */}
      {[...foes].sort((a, b) => foeAt(a.uid as number).feet.y - foeAt(b.uid as number).feet.y).map((e) => {
        const uid = e.uid as number;
        const p = foeAt(uid);
        const bare = foePlate(e, v, u, kinOf(uid), nameOf);
        const plate = after === null ? bare : { ...bare, tip: withLine(withLine(bare.tip ?? `Health ${bare.hp} of ${bare.maxHp}.`, reachLine(after, uid, (id) => fall.followers.find((f) => f.id === id)?.name ?? "A follower")), foeLine(after, uid, isHunter(e))) };
        const plateRect = foePlateRect(uid);
        // A card dropped on this foe lands on its drawing (its body as the stage fits it) or on its plate, never on the
        // room between, where another foe's plate may stand in a crowd; while a card that can go to it is held, its
        // drawing is ringed and its plate lit, and a press on either plays it there.
        // Inside the stage: a boss is fitted to a little past the stage's edge (skin/theatre.ts `fitRow`), and its anchor
        // stood off the window (the drawing loop's frames, encounter-boss_1 at 1440x900).
        // On a phone a finger presses a foe where its column stands, its plate's width, from its head (and a finger's
        // height over its plate at the least) down to its plate, and reads it on its plate: a squid fitted 47 px high,
        // under its intent, gave a finger 41, and columns as wide as the squids lay over each other (the gate's
        // screen.phone-press-size, T7 r2).
        const column = (): Rect => {
          const c = figureRect(p.feet, p.height, Math.round(p.height * 0.6), plateRect);
          const top = reachTop(uid, p);
          return { ...c, y: top, h: c.y + c.h - top };
        };
        const body = within(phone ? column() : bodyOf(p), l.stage);
        const key = aimPlays.find((k) => k.target === uid)?.key ?? null;
        const ringed = heldFor.some((k) => k.target === uid);
        const row = rows.get(uid);
        const head = row === undefined ? intentAt(p.feet, p.height) : { x: row.cx, y: row.bottom };
        return (
          <div key={uid} style={{ display: "contents" }}>
            {/* Where a card is dropped on this foe: its drawing and its plate. */}
            <div data-drop={DROP.foe(uid)} aria-hidden="true" style={{ ...at(body), pointerEvents: "none" }} />
            <div data-drop={DROP.foe(uid)} aria-hidden="true" style={{ ...at(plateRect), pointerEvents: "none" }} />
            {ringed && <div data-ring-of={FIG.foe(uid)} aria-hidden="true" style={{ ...at(body), pointerEvents: "none", outline: "2px dashed var(--focus)", outlineOffset: 2, borderRadius: 12 }} />}
            {/* The drawing's words on a desk, where no press to play a card stands over it (that press has words of its
                own); on a phone a foe's words are its plate's, a finger's size. */}
            {!phone && key === null && <FoeAnchor e={e} rect={body} through={aimFree !== null || ringOpen !== null} />}
            {key !== null && <AimAt title={e.name} line={`Press to play ${aimName} on ${e.name}.`} control="aim-at" actionKey={key} rect={body} />}
            {/* Its own layer: a row standing at its foe's head lies over the stage where the last turn's numbers and
                drawings changed, and Chromium rasterised its corners there by what that shared layer held before, so the
                same moment loaded twice drew two pictures (T7 r2's fixer: stage-contract.spec, a replay drawn twice). */}
            {/* On a phone its chips are drawn 21 px high in a tap's press room each, so the row stands centred in the tap
                high place `intentRows` kept for it: its bottom at that place's foot, its chips' rooms ran 12 px under it,
                over a follower's anchor (the gate's screen.phone-press-size, T7 r2). */}
            <IntentRow figure={plate.figure} intent={plate.intent} u={u} style={{ position: "absolute", left: head.x, top: phone ? head.y - PHONE.tap / 2 : head.y, transform: phone ? "translate(-50%, -50%)" : "translate(-50%, -100%)", willChange: "transform", zIndex: "var(--z-live)", ...(phone ? { gap: 18 } : {}) }} />
            <Plate plate={phone ? phonePlate(plate) : plate} name={e.name} rect={plateRect} u={u} actionKey={key} style={ringed ? AIMED_LOOK : undefined} />
            {phone && <PhoneStatuses figure={plate.figure} chips={plate.statuses} rect={plateRect} boxH={box.size.h} />}
          </div>
        );
      })}
      {fall.followers.map((f) => {
        const plateRect = followerPlateRect(f, followerAt(f));
        const rect = followerRect(f);
        const ringKey = spending ? null : legalKey(KEY.ring(f.id));
        return (
          <div key={f.id} style={{ display: "contents" }}>
            <FollowerAnchor f={f} rect={rect} ringKey={ringKey} onPointerDown={ringKey === null ? null : dragFollower(f)} />
            <FollowerPlate f={f} order={orderShown(t, f)} rect={plateRect} u={u} blockedBy={blockOf(f.id)} dies={t?.outcome?.dies.followers.includes(f.id) === true} ahead={after === null ? null : followerLine(after, f.id, (uid) => foes.find((x) => (x.uid as number) === uid)?.name ?? "a kin")} />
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
        return <GuardChip key={String(s)} s={s} rect={r} actionKey={key} guards={guards} foe={e.name} lit={key !== null} ahead={after === null ? null : reachLine(after, e.uid as number, (id) => fall.followers.find((f) => f.id === id)?.name ?? "A follower")} />;
      })}
      {ringOpen !== null && t !== null && (() => {
        const f = fall.followers.find((x) => x.id === ringOpen);
        if (f === undefined) return null;
        const p = followerAt(f);
        // Over its anchor, a finger's height at the least: a follower fitted 25 px high left its ring over 11 px of the
        // anchor and the card under it (the gate's screen.phone-press-size, fight-ring at 750x340, T7 r2).
        return <Ring t={t} f={f} feet={p.feet} height={Math.max(tap, p.height)} stage={l.stage} size={tap} />;
      })()}
      {/* The fall: what the hunt leaves on the floor, eaten by a follower dragged onto it. Its box is the anchor of its words. */}
      <FallBox fall={fall} rect={l.fall} size={big} through={aimFree !== null} ahead={after === null ? null : fallLine(after, fall.fall)} />
      {fall.rivalSources !== null && <Count glyph="source" n={fall.rivalSources} title="The rival's sources" line={`What it can pay each turn.${fall.rivalHand === null ? "" : ` Its hand: ${fall.rivalHand.join(", ")}.`}`} size={big * 0.7} style={{ position: "absolute", left: l.stage.x + l.stage.w - 70, top: l.stage.y + 6, ...CHIP, padding: "2px 6px" }} />}
      {fall.dealtAgain && v?.encounter?.turn === 1 && <Captions by={{ words: "screen" }} lines={[{ by: null, text: "Dealt again" }]} style={phone ? { position: "absolute", left: cornerRect(l, phone).x, top: cornerRect(l, phone).y + cornerRect(l, phone).h + 4 } : { position: "absolute", left: cornerRect(l, phone).x + cornerRect(l, phone).w + 12, top: l.stage.y + 8 }} />}
      {after !== null && (
        <AfterMarks
          after={after}
          hpNow={o.run.hp}
          fallNow={fall.fall}
          at={{
            // On a phone a figure's statuses stand over its plate (`PhoneStatuses`): its marks stand over them.
            hero: { plate: heroRect, lift: phone && heroP.statuses.length > 0 ? 22 : 0 },
            followers: fall.followers.map((f) => ({ id: f.id, plate: followerPlateRect(f, followerAt(f)) })),
            foes: foes.map((e) => ({ uid: e.uid as number, hunter: isHunter(e), plate: foePlateRect(e.uid as number), lift: phone && foePlate(e, v, u, kinOf(e.uid as number)).statuses.length > 0 ? 22 : 0 })),
            fall: l.fall,
          }}
        />
      )}
      </div>
      {scry !== null && scry.take === 1 && <TakePanel scry={scry} at={o.scry} legal={m.legal} phone={phone} rect={scryRect(l.stage, phone)} />}
      {scry !== null && scry.take !== 1 && <ScryPanel scry={scry} at={o.scry} legal={m.legal} phone={phone} card={phone ? scryCard(scryRect(l.stage, phone)) : scryDeskCard(scryRect(l.stage, phone))} rect={scryRect(l.stage, phone)} />}
      {choice !== null && (
        <span data-region="choice" data-words="prompt" className="display" style={{ ...promptPlace(l, phone), ...CHIP, background: "var(--paper)", color: "var(--on-paper)", padding: "6px 12px", fontSize: "var(--fs-lg)" }}>
          {choice.choice === "topdeck" ? "ON TOP" : "SET ASIDE"} <span data-value-of="choice-left">{choice.remaining}</span>
        </span>
      )}
      {spending && t?.spend !== null && t?.spend !== undefined && (
        <div data-region="spend" className="row display" style={{ ...promptPlace(l, phone), ...CHIP, background: "var(--paper)", color: "var(--on-paper)", padding: "4px 6px 4px 12px", gap: 10, alignItems: "center", flexWrap: "nowrap" }}>
          <span data-words="prompt" style={{ fontSize: "var(--fs-lg)" }}>
            {/* The cards to spend, said as cards (the cold read read "SPEND" alone as a price). */}
            SPEND {t.spend.extra} {t.spend.extra === 1 ? "CARD" : "CARDS"}
          </span>
          <ActionButton actionKey={legalKey(KEY.spendBack)} control={CONTROL.spendBack} style={{ minHeight: tap, minWidth: tap }}>
            BACK
          </ActionButton>
        </div>
      )}

      {/* ---- the right column */}
      <OutcomeStrip t={t} ink={ink} hunter={hunter} names={(id) => fall.followers.find((f) => f.id === id)?.name ?? "A follower"} rect={l.outcome} size={phone ? 14 : 18} />
      <Sources fall={fall} rect={l.sources} size={phone ? 18 : 28} />
      {t !== null && !spending && (
        <>
          <Toggle control={CONTROL.ink} glyph="ink" on={t.ink.on} actionKey={legalKey(t.ink.key)} why={t.ink.why} rect={l.ink} title="Ink" line={`${termShort(TERM.ink)}${ink === null ? "" : ` Inked ${ink.inks} ${ink.inks === 1 ? "time" : "times"} this fight; the next ink ${nextInkSaid(ink)}.`}`} price={ink?.next.health ?? null} field={VALUE.inkPrice} thing={THING.term(TERM.ink)} />
        </>
      )}
      <UndoControl rect={l.undo} phone={phone} kept={m.local.kept ?? null} />
      <div className="row" style={{ position: "absolute", left: l.endTurn.x, top: l.endTurn.y, width: l.endTurn.w, height: l.endTurn.h }}>
        {done !== null ? (
          <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ width: "100%", height: "100%", fontSize: phone ? 16 : "var(--fs-xl)" }}>
            DONE
          </ActionButton>
        ) : (
          <EndTurnButton actionKey={end} reason={end === null ? (scry !== null ? "Choose what stays on top of your pile first." : "Not now.") : undefined} spend={end !== null && (end as string) === KEY.spendOpen} words={endName} phone={phone} />
        )}
      </div>

      {/* ---- the piles, the limit and the hand */}
      {!phone && piles}
      {/* Its own stacking context: the fan's order and the peek over it stay under the page's panels, drawers and tips. A
          phone's hand too long for a finger's step on each card scrolls along. */}
      <div data-zone={ZONE.hand} style={{ ...at(l.hand), isolation: "isolate", ...(handScrolls ? { overflowX: "auto", overflowY: "hidden" } : {}) }}>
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
          // On a phone every card rests as its spine, its cost and its name (no rules at a finger's size); its whole
          // face is the peek's, on a tap.
          const spine = phone || r.spine;
          const cf = faceOf(h, h.uid);
          // A spine keeps its name in sight only where the name fits there whole (`nameInSight`); else the peek shows it.
          const sight = spine ? nameInSight(cf.title, costRoom(cf), r.spine ? r.inSight : r.w, r.w) : r.inSight;
          // Where the name does not fit beside the cost, it stands under it, at the spine's foot, word by word, where its
          // widest word fits the spine's width (T7 r2's looker-screen: at 1024x768 a hand of seven showed only costs, and
          // two Rockfish could not be told from a Bosun without lifting each).
          const underName = spine && sight === 0 ? spineName(cf.title, r.spine ? r.inSight : r.w, r.w) : null;
          const face = <Card face={cf} w={r.w} h={r.h} zone={ZONE.hand} playable={choice !== null ? chosen !== null : spending ? spendKey !== null : h.playable} kindWord={false} tips={!spine} selected={aim === h.uid || marked} spine={spine} inSight={sight} onPointerDown={plays.length > 0 ? dragCard(h.uid) : undefined} />;
          const one = soleTargetPlay(plays);
          const free = plays.length > 0 && !aims(plays) ? freePlay(plays) : null;
          const control = spending ? (
            <ActionButton actionKey={spendKey} control={CONTROL.spend(h.uid)} style={style} attrs={marked ? { ...fan, "data-selected": "true" } : fan}>
              {face}
            </ActionButton>
          ) : choice !== null ? (
            <ActionButton actionKey={chosen} style={style} attrs={fan}>
              {face}
            </ActionButton>
          ) : plays.length === 1 && plays[0]!.target === null ? (
            <ActionButton keyboardOnly actionKey={plays[0]!.key} style={style} attrs={aim === h.uid ? { ...fan, "data-selected": "true" } : fan}>
              {face}
            </ActionButton>
          ) : (
            <AimButton card={h} plays={plays.length} one={one} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style} attrs={fan}>
              {face}
            </AimButton>
          );
          // A fanned card shows its whole face when pointed at or focused (the peek); a touch picks it first, so a finger
          // sees the card; no touch plays it. A press on a card picks it up here: its foe, or the stage, is pressed next.
          return (
            <div
              key={h.uid}
              style={place}
              {...(says === null ? {} : saysAttrs(says))}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(h.uid)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setPeek((q) => (q === h.uid ? null : q))}
              onFocus={() => setPeek(h.uid)}
              onBlur={() => setPeek((q) => (q === h.uid ? null : q))}
              onPointerDownCapture={(e) => (touched.current = e.pointerType === "touch")}
              onClickCapture={(e) => {
                if (spending || choice !== null) return;
                if (e.detail !== 0 && (one !== null || free !== null)) {
                  e.preventDefault();
                  e.stopPropagation();
                  pick(h.uid);
                  return;
                }
                if (e.detail === 0 || !spine || !touched.current || aim === h.uid) return;
                e.preventDefault();
                e.stopPropagation();
                send({ kind: "local", msg: { t: "aim", card: h.uid } });
              }}
            >
              {control}
              {underName}
            </div>
          );
        })}
        {!phone && peeked !== null && <Peek card={peeked.card} at={{ x: Math.max(0, Math.min(l.hand.w - z.card.w, peeked.slot.x)), y: peeked.slot.y - z.card.h * PEEK_LIFT }} size={z.card} />}
      </div>
      {phone && peeked !== null && <Peek card={peeked.card} at={{ x: l.stage.x + 4, y: Math.max(l.stage.y + 2, l.hand.y + l.hand.h - peekSize.h) }} size={peekSize} />}
      <DragLayer faceOf={handFace} />
    </div>
  );
}

/** A status's words for a plate's tooltip: its name, its count as the chip draws it, and its line. */
const statusWords = (c: StatusChip): string => `${word(c.glyph)}${c.shown === "none" ? "" : ` ${c.shown === "adds" ? "+" : ""}${c.n}`}: ${c.tip}`;

/**
 * A plate as a phone draws it: its statuses taken out of it (`PhoneStatuses` draws them over it) and said in its
 * tooltip. In the plate a status's tap was under a finger's size, and a second row of them ran under the hand
 * (LN4011, the slice's fixer, 2026-12-20).
 */
function phonePlate(p: PlateModel): PlateModel {
  if (p.statuses.length === 0) return p;
  return { ...p, statuses: [], tip: `${p.tip ?? ""} ${p.statuses.map(statusWords).join(" ")}`.trim() };
}

/**
 * A figure's statuses on a phone, over its plate: each mark and its count, read by the plate's tooltip and taking no
 * press of their own; a row past the plate's width grows upward, over the figure's feet.
 */
function PhoneStatuses(props: { readonly figure: string; readonly chips: readonly StatusChip[]; readonly rect: Rect; readonly boxH: number }) {
  if (props.chips.length === 0) return null;
  return (
    <div data-status-row={props.figure} style={{ position: "absolute", left: props.rect.x, bottom: props.boxH - props.rect.y + 2, width: props.rect.w, display: "flex", flexWrap: "wrap-reverse", gap: 3, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {props.chips.map((c) => (
        <span key={c.glyph} data-status-of={props.figure} data-status={c.glyph} {...(c.shown === undefined ? {} : { "data-status-count": c.shown })} role="img" aria-label={statusWords(c)} className="display" style={{ ...CHIP, display: "inline-flex", alignItems: "center", gap: 1, padding: "1px 3px", fontSize: 12, lineHeight: 1 }}>
          <Glyph name={c.glyph} size={14} />
          {c.shown === "none" ? null : <span>{c.shown === "adds" ? `+${c.n}` : c.n}</span>}
        </span>
      ))}
    </div>
  );
}

/**
 * The fall's box: its count and what was put down this turn; the box itself is the anchor of its words, a tap's size on a
 * phone. `through`: a card with no foe is held, so a press on the box is a press on the stage under it, which plays the
 * card (the slice's p1 fixer, 2026-12-20: on a phone a tap on the stage's middle opened the fall's words and laid nothing).
 */
function FallBox(props: { readonly fall: FallView; readonly rect: Rect; readonly size: number; readonly through: boolean; readonly ahead?: string | null }) {
  const { fall } = props;
  const tip = useTip({ title: "The fall", line: withLine(`${fall.fall} food on the floor. A follower dragged here eats from it.${fall.putDown > 0 ? ` ${fall.putDown} put down this turn.` : ""}`, props.ahead ?? null) }, { page: THING.term(TERM.fall) });
  return (
    <div {...tip} data-zone={ZONE.fall} data-drop={DROP.fall} role="img" aria-label={`The fall: ${fall.fall} food`} className="display" style={{ ...at(props.rect), ...CHIP, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxSizing: "border-box", fontSize: props.size, lineHeight: 1, ...(props.through ? { pointerEvents: "none" } : {}) }}>
      <Glyph name="fall" size={Math.round(props.size * 1.15)} />
      <span data-value-of={VALUE.fall}>{fall.fall}</span>
      {fall.putDown > 0 && <span style={{ fontSize: Math.max(PHONE.text, props.size * 0.6) }}>+<span data-value-of={VALUE.putDown}>{fall.putDown}</span></span>}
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
